"""Checked buyer wording, version 1. Confirmed quantities stay outside the public schema."""
import product_scope
from phrasing_words import WORDS
from office_data import is_code, is_day, is_version, valid_standard

PROOF = {'shop': ('shoe-demo', 'demo'), 'film': ('film-demo', 'concept')}
_PUBLIC = ('kind currency tax_basis main requested required supplied declined options '
           'lines totals option_totals proof terms')


def _check(condition):
    if not condition:
        raise ValueError('inconsistent projection')


def _fields(obj, names):
    _check(type(obj) is dict and obj.keys() == set(names.split()))


def _item(value):
    _check(type(value) is str and value in product_scope.ITEMS)
    return value


def _items(values):
    _check(type(values) is list)
    items = set(map(_item, values))
    _check(len(items) == len(values))
    return items


def _scope(customer, details):
    """Match each sold item to exactly one line and one role."""
    lines, owner = {}, {}
    _check(type(customer['lines']) is list)
    for line in customer['lines']:
        _fields(line, 'id price period includes')
        code = _item(line['id'])
        _check(is_version(line['price']) and line['price'] <= 10**12)
        included = _items(line['includes'])
        _check(all(product_scope.valid_period(item, line['period']) for item in included | {code}))
        _check(code not in included and code not in owner and included.isdisjoint(owner))
        lines[code] = line
        owner[code] = code
        owner.update(dict.fromkeys(included, code))

    main = _item(customer['main'])
    requested = _items(customer['requested'])
    options = _items(customer['options'])
    supplied, declined = _items(customer['supplied']), _items(customer['declined'])
    _check(supplied.isdisjoint(declined) and (supplied | declined).isdisjoint(owner))
    _check(main in lines and main not in requested and requested <= owner.keys())
    explicit = requested | {main}
    _check(product_scope.valid_details(details, explicit))
    _check(options <= lines.keys() and options.isdisjoint(explicit))
    _check(customer['kind'] != 'selected' or not options)
    _check(all(owner[code] in explicit for code in requested))

    _check(type(customer['required']) is list)
    parents = {}
    for requirement in customer['required']:
        _fields(requirement, 'id for')
        child, parent = _item(requirement['id']), _item(requirement['for'])
        _check(parent in explicit and child not in explicit | options and child not in parents)
        _check(child in owner and owner[child] in (child, owner[parent]))
        parents[child] = parent
    _check(lines.keys() <= explicit | options | parents.keys())
    if product_scope.multiple_readers(details):
        bundled = ('rights' not in lines and 'rights' not in parents
                   and owner.get('rights') == owner['guide'])
        _check(parents.get('rights') == 'guide' or bundled)
    return lines, owner, parents


def _sum(lines, codes):
    totals = dict(once=0, month=0)
    for code in codes:
        line = lines[code]
        totals[line['period']] += line['price']
    return totals


def _verify_totals(customer, lines):
    options = set(customer['options'])
    base = lines.keys() - options
    totals, singles = customer['totals'], customer['option_totals']
    _fields(totals, 'requested with_options')
    _check(type(singles) is dict and singles.keys() == options)

    def verify(amounts, codes):
        _fields(amounts, 'once month')
        _check(all(type(n) is int for n in amounts.values()) and amounts == _sum(lines, codes))

    verify(totals['requested'], base)
    verify(totals['with_options'], lines)
    for code in options:
        verify(singles[code], base | {code})


def _verify_terms(customer, owner):
    terms = customer['terms']
    if customer['kind'] == 'price':
        _check(terms is None)
        return
    _fields(terms, 'seller version until delivery_days payment renewal standard')
    _check(is_code(terms['seller']) and is_version(terms['version']) and is_day(terms['until']))
    _check(is_version(terms['delivery_days']) and terms['delivery_days'] <= 365)
    monthly = customer['totals']['with_options']['month']
    renewal = 'monthly-cancel-before-renewal' if monthly else 'none'
    _check(terms['payment'] == 'on-delivery' and terms['renewal'] == renewal)
    _check(valid_standard(terms['standard']))
    _check('ads' not in owner or 'media-spend' in terms['standard']['exclusions'])


def _verify_proof(records, lines):
    _check(type(records) is list)
    seen = set()
    for record in records:
        _fields(record, 'item id kind')
        code = _item(record['item'])
        _check(code in lines and code not in seen)
        _check(PROOF.get(code) == (record['id'], record['kind']))
        seen.add(code)


def _amount(words, amounts):
    def money(period):
        euros, cents = divmod(amounts[period], 100)
        return f"{euros}{words['decimal']}{cents:02d} EUR {words[period]}"

    return ' + '.join(money(period) for period in ('once', 'month') if amounts.get(period))


def _conditions(words, terms):
    standard = terms['standard']

    def listing(field):
        labels = [words[code] for code in standard[field]]
        return words['and'].join(labels) if len(labels) == 2 else words['comma'].join(labels)

    def days(n):
        return f"{n} {words['day' if n == 1 else 'days']}".rstrip()

    yield words['seller'].format(**terms)
    yield words['before'].format(listing('prerequisites'))
    yield words['delivery'].format(listing('buyer_inputs'), days(terms['delivery_days']))
    yield words['review'].format(days(standard['acceptance_days']), standard['revisions'])
    yield words['excluded'].format(listing('exclusions'))
    yield words['payment']
    if terms['renewal'] != 'none':
        yield words['renewal']


def _description(words, code, details):
    scope = words['products'][code][1]
    if code == 'shop':
        if code not in details:
            return scope.format(words['shop_limit'])
        shop = details[code]
        language = words['languages'][shop['language']]
        return scope.format(words['shop_size'].format(language, shop['styles']))
    if code == 'guide' and code in details:
        readers = details[code]['readers']
        return words['guide_one' if readers == 1 else 'guide_many'].format(readers)
    return scope


def _draft(words, customer, lines, owner, parents, details):
    products = words['products']
    selected = customer['kind'] == 'selected'

    def describe(code):
        name = products[code][0]
        if code in lines:
            line = lines[code]
            price = _amount(words, {line['period']: line['price']})
            yield f'{name} · {price}'
        else:
            role = 'included_request' if code in customer['requested'] else 'included'
            yield f"{words[role]} · {name}"
        yield _description(words, code, details)
        if code == 'rights' and (parents.get(code) == 'guide' or product_scope.multiple_readers(details)):
            yield words['guide_requirement']
        elif code in parents:
            yield words['required'].format(products[parents[code]][0])

    def bundle(code):
        yield from describe(code)
        for part in lines[code]['includes']:
            yield from describe(part)

    def group(code):
        yield from bundle(code)
        for child, parent in parents.items():
            if child in lines and owner[parent] == code:
                yield from bundle(child)

    main = customer['main']
    yield from group(main)
    yield words['tax']
    for role in ('supplied', 'declined'):
        if customer[role]:
            labels = words['comma'].join(products[code][0] for code in customer[role])
            yield f'{words[role]} · {labels}'

    separate = [code for code in customer['requested'] if code in lines]
    options = customer['options']
    if not selected and (separate or options):
        required = [child for child, parent in parents.items() if owner[parent] == main]
        base = [main] + [child for child in required if child in lines]
        alone = words['essential' if required else 'alone']
        yield alone.format(products[main][0], _amount(words, _sum(lines, base)))
    if separate:
        yield ''
        yield words['chosen' if selected else 'requested']
        for code in separate:
            yield from group(code)
    totals = customer['totals']
    if separate or not options:
        label = words['selected_total' if selected else 'requested_total']
        yield f"{label} · {_amount(words, totals['requested'])}"
    for code in options:
        yield ''
        yield words['optional']
        yield from bundle(code)
        if code == 'film' and 'shop' in owner and owner['shop'] not in options:
            yield words['launch']
        yield f"{words['option_total']} · {_amount(words, customer['option_totals'][code])}"
    if len(options) > 1:
        label = words['both' if len(options) == 2 else 'all_options']
        yield f"{label} · {_amount(words, totals['with_options'])}"
    if customer['proof']:
        yield ''
        for proof in customer['proof']:
            yield words[proof['id']]
    if customer['terms'] is not None:
        yield ''
        yield from _conditions(words, customer['terms'])
        if selected:
            yield words['selected_next']
        elif main == 'shop' and not separate and options == ['film'] and not parents:
            yield words['film_next']
        else:
            yield words['offer_next' if separate or options else 'package_next']
    elif 'ads' in owner:
        yield words['excluded'].format(words['media-spend'])


def render(customer, language, *, details=None):
    """Return a checked draft or None. Only explicit products can carry details."""
    try:
        _check(type(language) is str and language in product_scope.LANGUAGES)
        _fields(customer, _PUBLIC)
        _check(customer['kind'] in ('price', 'offer', 'selected'))
        _check(customer['currency'] == 'EUR' and customer['tax_basis'] == 'net_excluding_tax')
        lines, owner, parents = _scope(customer, details)
        _verify_totals(customer, lines)
        _verify_terms(customer, owner)
        _verify_proof(customer['proof'], lines)
        return '\n'.join(_draft(WORDS[language], customer, lines, owner, parents, details or {}))
    except (ValueError, KeyError, TypeError):
        return None
