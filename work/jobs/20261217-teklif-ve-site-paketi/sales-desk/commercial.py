"""Private H7 trial. Discover first, price one seller, project only checked facts."""
from copy import deepcopy
import re

import offer
import phrasing
import portfolio
import product_scope
from office_data import digest, is_code, is_day, is_version, offer_ref, valid_codes, valid_standard


def _check(condition):
    if not condition:
        raise ValueError('commercial_check')


def _source(document, fields, expected_hash, day):
    _check(type(document) is dict and document.keys() == set(fields.split()))
    _check(document['source'] == 'trial' and digest(document) == expected_hash)
    _check(is_day(document['valid_until']) and day <= document['valid_until'])


def _directory(record, directory):
    day = record['as_of']
    _source(directory, 'source valid_from valid_until rows', record['directory_hash'], day)
    _check(is_day(directory['valid_from']) and directory['valid_from'] <= day)
    _check(type(directory['rows']) is list)
    index = {}
    for row in directory['rows']:
        _check(type(row) is dict and row.keys() == portfolio.FIELDS)
        _check(all(is_code(row[k]) for k in ('id', 'seller', 'kind')))
        _check(offer.text(row['office']) and row['office'] == row['office'].strip())
        _check(type(row['ready']) is bool and row['id'] not in index and valid_codes(row['tags']))
        markets = row['markets']
        _check(type(markets) is list and len(set(markets)) == len(markets)
               and all(re.fullmatch('[A-Z]{2}', m) for m in markets))
        index[row['id']] = row
    return index


def _request(record):
    scope = record['scope']
    explicit = [scope['main'], *scope['requested']]
    required = [line['id'] for line in scope['required']]
    excluded = scope['supplied'] + scope['declined']
    _check(valid_codes(explicit + required + excluded))
    _check(all(line['for'] in explicit for line in scope['required']))
    request = {key: record[key] for key in ('company', 'market', 'currency', 'channel', 'as_of', 'screen')}
    if 'proposed' in scope:
        request['proposed'] = scope['proposed']
    return dict(request, main=scope['main'], required=scope['requested'] + required,
                scope='Confirmed trial scope', extras=scope['extras'], needs=scope['needs'], exclude=excluded)


def _catalog(record, request, rows, catalog):
    """Validate the source independently of whether it prices the requested work."""
    _source(catalog, 'source company market currency tax_basis valid_until items',
            record['catalog_hash'], record['as_of'])
    items = offer.validate_catalog(request, catalog)
    fields = set('id title office price cost floor period triggers includes available proof proof_kind'.split())
    for key, item in items.items():
        _check(item.keys() == fields and rows[key]['seller'] == request['company'])
        # Discovery can see new products. _selection limits the whole offer to reviewed ids.
        if key in product_scope.ITEMS:
            _check(product_scope.valid_product(item))
        _check(0 < item['price'] <= 10**12 and valid_codes(item['includes']) and valid_codes(item['triggers']))
        _check(item['proof'] is None or is_code(item['proof']))
        # A bundle has one billing period. Independent lines can differ.
        _check(all(items[part]['period'] == item['period'] for part in item['includes']))
    return items, offer.bundles(items)


def _local_items(request, rows, items, candidates):
    """Match the worksheet's eligibility before pricing, preserving input data."""
    for key, item in items.items():
        row = rows[key]
        ready = row['ready'] and request['market'] in row['markets']
        matching = key in candidates and set(item['triggers']) == set(row['tags'])
        # Distribution rights can be explicit or essential, never an upsell.
        triggers = item['triggers'] if matching and key != 'rights' else []
        items[key] = dict(item, available=ready and item['available'], triggers=triggers)
    priority = {tag: index for index, tag in enumerate(request['needs'])}

    def rank(key):
        ranks = (priority[tag] for tag in items[key]['triggers'] if tag in priority)
        return min(ranks, default=len(priority)), key

    return {key: items[key] for key in sorted(items, key=rank)}


def _resolved(record, rows, contents, offered):
    """A condition must survive every choice that retains its parent."""
    scope = record['scope']
    tags = set(scope['conditions'])
    if 'team-rights' in scope['needs'] or product_scope.multiple_readers(scope.get('details')):
        tags.add('team-rights')
    matches = {}
    for key, row in rows.items():
        if row['seller'] == record['company'] and row['ready'] and record['market'] in row['markets']:
            for tag in tags.intersection(row['tags']):
                if tag in matches:
                    return False
                matches[tag] = key
    if tags != matches.keys():
        return False
    parents = {line['id']: line['for'] for line in scope['required']}
    if 'team-rights' in tags and matches['team-rights'] != 'rights':
        return False
    if 'team-rights' in tags and 'guide' in offered:
        # The guide is the known parent, even when requested alongside the main work.
        confirmed = {scope['main'], *scope['requested'], *parents}
        if not any('guide' in contents[item] for item in confirmed):
            return False
        if 'rights' in parents:
            if parents['rights'] != 'guide':
                return False
        elif 'rights' not in contents['guide']:
            return False
        del matches['team-rights']
    return set(matches.values()) <= contents[scope['main']].union(parents)


def _selection(scope, request, items, contents, historical):
    """Preflight the worksheet's selection without computing any amounts."""
    selection = dict(request, exclude=[k for k in request['exclude'] if k in items])
    if historical:
        options = offer.historical_options(selection, items)
        selection['proposed'] = options[:2] if historical == 'first_two' else options
        request = dict(request, proposed=selection['proposed'])
    chosen, _, _, included, _ = offer.select(selection, items)
    # An independent request cannot disappear inside another line's prerequisite.
    explicit = {scope['main'], *scope['requested']}
    _check(all(included.get(key, key) in explicit for key in explicit))
    for line in scope['required']:
        if line['id'] in included:
            _check(line['id'] in contents[line['for']])
    billed = [key for key, _ in chosen]
    covered = set().union(*(contents[key] for key in billed))
    _check(covered.union(request['exclude']) <= product_scope.ITEMS)
    return request, billed, covered


def _terms(record, directory, catalog, billed, covered):
    terms = record['terms']
    _check(terms and terms['seller'] == record['company'] and terms['capacity'] is True)
    _check(valid_standard(terms['standard']) and is_version(terms['version']))
    _check(is_day(terms['until']) and record['as_of'] <= terms['until']
           <= min(directory['valid_until'], catalog['valid_until']))
    monthly = any(line['period'] == 'month' for line in billed)
    _check(terms['renewal'] == ('monthly-cancel-before-renewal' if monthly else 'none'))
    _check('ads' not in covered or 'media-spend' in terms['standard']['exclusions'])


def _proof(record, items, billed):
    result = []
    for evidence in record['proof']:
        key = evidence['item']
        pair = evidence['id'], evidence['kind']
        if (key in billed and phrasing.PROOF.get(key) == pair
                and (items[key]['proof'], items[key]['proof_kind']) == pair
                and evidence['permitted'] is True and record['as_of'] <= evidence['until']
                and all(record[k] == evidence[k] for k in ('company', 'client', 'channel'))):
            result.append(dict(item=key, id=evidence['id'], kind=evidence['kind']))
    return result


def _render(customer, language, details):
    draft = phrasing.render(customer, language, details=details)
    _check(type(draft) is str and draft.strip())
    return dict(customer, draft=draft)


def _project(record, sheet, items, contents):
    public = sheet['customer']
    lines = [dict(id=line['id'], price=line['price'], period=line['period'],
                  includes=sorted(contents[line['id']] - {line['id']})) for line in public['lines']]
    totals = {choice: {period: values['price'] for period, values in amounts.items()}
              for choice, amounts in sheet['internal']['totals'].items()}
    options = {}
    for key in public['options']:
        options[key] = totals['requested'].copy()
        options[key][items[key]['period']] += items[key]['price']
    terms = None
    if record['intent'] == 'offer':
        fields = ('seller', 'version', 'until', 'delivery_days', 'payment', 'renewal', 'standard')
        terms = {key: deepcopy(record['terms'][key]) for key in fields}
    scope = {k: deepcopy(record['scope'][k]) for k in ('main', 'requested', 'required', 'supplied', 'declined')}
    customer = dict(scope, kind=record['intent'], currency=public['currency'], tax_basis=sheet['tax_basis'],
                    options=public['options'], lines=lines, totals=totals, option_totals=options,
                    proof=_proof(record, items, {line['id'] for line in lines}), terms=terms)
    return _render(customer, record['language'], record['scope'].get('details'))


def _stop(decision='hold', reason='commercial_check', **internal):
    return dict(decision=decision, reason=reason, customer=None, internal=internal)


def prepare(record, directory, catalog):
    """Receive a shape-checked operator record after the entry decisions."""
    return _prepare(record, directory, catalog, historical=None)


def reconstruct(record, directory, catalog):
    """Only return the projection bound to the first historical check."""
    if not record['events'] or record['events'][0]['kind'] != 'checked':
        return None
    checked = record['events'][0]
    original = dict(record, as_of=checked['day'])
    versions = [None] if 'proposed' in record['scope'] else [None, 'automatic', 'first_two']
    for version in versions:
        result = _prepare(original, directory, catalog, historical=version)
        if result['decision'] == 'offer' and offer_ref(record, result['customer']) == checked['ref']:
            return result['customer']
    return None


def _prepare(record, directory, catalog, *, historical):
    try:
        _check(record['intent'] in ('price', 'offer') and record['currency'] == 'EUR')
        scope = record['scope']
        request = _request(record)
        rows = _directory(record, directory)
        items, contents = _catalog(record, request, rows, catalog)
        needed = {request['main'], *request['required']}
        if not needed <= rows.keys():
            return _stop('gap', 'not_in_portfolio')
        discovery = portfolio.discover(request, directory['rows'])
        _check(discovery['status'] == 'review' and needed <= set(discovery['candidates']))
        _check(needed <= items.keys())
        _check(product_scope.valid_details(scope.get('details'), {scope['main'], *scope['requested']}))
        candidates = set(discovery['candidates'])
        if not historical:
            # Keep future work discoverable, but never offer an undescribed component.
            candidates = {key for key in candidates if key in contents and contents[key] <= product_scope.ITEMS}
        items = _local_items(request, rows, items, candidates)
        request, billed, all_covered = _selection(scope, request, items, contents, historical)
        if not _resolved(record, rows, contents, all_covered):
            return _stop('hold', 'unresolved_requirement')

        if scope['gap'] == 'office':
            return _stop('consult', 'office_question', ask=scope['ask'])
        _terms(record, directory, catalog, [items[key] for key in billed], all_covered)
        if not record['terms']['policy']:
            return _stop('ceo', 'price_exception')

        sheet = portfolio.worksheet(request, directory['rows'], dict(catalog, items=list(items.values())))
        _check(sheet['status'] == 'draft' and [line['id'] for line in sheet['customer']['lines']] == billed)
        customer = _project(record, sheet, items, contents)
        internal = {k: sheet['internal'][k] for k in ('totals', 'discovery', 'skipped')}
        return dict(decision=record['intent'], reason='checked_facts', customer=customer, internal=internal)
    except (ValueError, KeyError, TypeError, RecursionError, OverflowError):
        return _stop()


def select(customer, items, language, *, details=None, proof_ids=None):
    """Keep offer order and prices, regardless of the order in the buyer's choice."""
    try:
        _check(valid_codes(items) and type(customer) is dict and customer['kind'] == 'offer')
        selected = deepcopy(customer)
        draft = selected.pop('draft')
        _check(product_scope.valid_details(details, {selected['main'], *selected['requested']}))
        _check(type(draft) is str and _render(selected, language, details)['draft'] == draft)
        chosen = set(items)
        lines = [line for line in selected['lines'] if line['id'] in chosen]
        _check(len(lines) == len(chosen) and selected['main'] in chosen)
        covered = chosen.union(*(line['includes'] for line in lines))
        for line in selected['required']:
            _check((line['id'] in covered) == (line['for'] in covered))
        requested = [key for key in selected['requested'] + selected['options'] if key in covered]
        required = [line for line in selected['required'] if line['for'] in covered]
        _check(proof_ids is None or isinstance(proof_ids, (set, frozenset)))
        proof = [entry for entry in selected['proof'] if entry['item'] in chosen
                 and (proof_ids is None or entry['id'] in proof_ids)]
        amounts = dict(once=0, month=0)
        for line in lines:
            amounts[line['period']] += line['price']
        if not amounts['month']:
            selected['terms']['renewal'] = 'none'
        selected.update(kind='selected', lines=lines, requested=requested, required=required,
                        options=[], proof=proof, totals=dict(requested=amounts, with_options=amounts.copy()),
                        option_totals={})
        retained = {key: value for key, value in (details or {}).items() if key in covered}
        return _render(selected, language, retained or None)
    except (ValueError, KeyError, TypeError, RecursionError, OverflowError):
        return None
