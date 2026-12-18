"""Strict shapes for the isolated office. All inputs are plain JSON values."""
from datetime import date
import hashlib
import json
import re


def digest(value):
    encoded = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'),
                         allow_nan=False).encode('utf-8')
    return hashlib.sha256(encoded).hexdigest()


def offer_ref(record, customer):
    fields = ('binding company client contact owner channel language scope intent '
              'directory_hash catalog_hash terms').split()
    return digest({**{key: record[key] for key in fields}, 'customer': customer, 'phrasing_version': 1})


def is_code(value):
    return type(value) is str and re.fullmatch('[a-z][a-z0-9-]{0,47}', value) is not None


def is_day(value):
    if type(value) is not str or not re.fullmatch('[0-9]{4}-[0-9]{2}-[0-9]{2}', value):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True


def is_version(value):
    if type(value) is not int or value <= 0:
        return False
    # Imported integers can exceed the interpreter's JSON decimal digit limit.
    try:
        str(value)
    except ValueError:
        return False
    return True


def _fields(value, names, *, optional=''):
    if type(value) is not dict:
        return False
    expected = set(names.split())
    expected.update(value.keys() & optional.split())
    return value.keys() == expected


def valid_codes(values):
    return (type(values) is list and all(map(is_code, values))
            and len(set(values)) == len(values))


def _vocabulary(values, allowed):
    return valid_codes(values) and bool(values) and set(values) <= allowed


def valid_standard(value):
    return (_fields(value, 'revisions acceptance_days prerequisites exclusions buyer_inputs')
            and type(value['revisions']) is int and 0 <= value['revisions'] <= 10
            and is_version(value['acceptance_days']) and value['acceptance_days'] <= 365
            and _vocabulary(value['prerequisites'], {'scope-confirmed', 'rights-confirmed'})
            and _vocabulary(value['exclusions'], {'external-fees', 'hosting', 'media-spend'})
            and _vocabulary(value['buyer_inputs'], {'materials', 'feedback'}))


def _hash(value):
    return type(value) is str and re.fullmatch('[a-f0-9]{64}', value) is not None


def _language(value):
    return type(value) is str and re.fullmatch('[a-z]{2}', value) is not None


def valid_message(message):
    if not _fields(message, 'source key revision kind language body'):
        return False
    body = message['body']
    return (is_code(message['source']) and is_code(message['key'])
            and is_version(message['revision']) and message['kind'] in ('text', 'voice')
            and _language(message['language']) and type(body) is str
            and len(body) <= 8000 and bool(body.strip())
            and not re.search('[\ud800-\udfff]', body))


def scope_items(scope):
    return [scope['main'], *scope['requested'], *(line['id'] for line in scope['required'])]


def valid_details_shape(details, parents):
    """Only explicit work can carry private quantities or a storefront language."""
    allowed = {'shop', 'guide'}.intersection(parents)
    if type(details) is not dict or not details or not details.keys() <= allowed:
        return False
    if 'shop' in details:
        shop = details['shop']
        if not (_fields(shop, 'styles language') and is_version(shop['styles'])
                and _language(shop['language'])):
            return False
    if 'guide' in details:
        guide = details['guide']
        if not (_fields(guide, 'readers') and is_version(guide['readers'])):
            return False
    return True


def _scope(scope):
    if not (_fields(scope, 'origin source_binding main requested required conditions extras '
                           'needs supplied declined reference gap ask', optional='details proposed')
            and scope['origin'] in ('text', 'voice') and _hash(scope['source_binding'])
            and is_code(scope['main']) and type(scope['extras']) is bool
            and all(valid_codes(scope[k]) for k in ('requested', 'conditions', 'needs', 'supplied', 'declined'))
            and ('proposed' not in scope or valid_codes(scope['proposed']))
            and type(scope['required']) is list
            and scope['reference'] in ('supplied', 'declined', 'missing', 'na')
            and scope['gap'] in ('none', 'buyer', 'office')):
        return False
    parents = {scope['main'], *scope['requested']}
    if 'details' in scope and not valid_details_shape(scope['details'], parents):
        return False
    for line in scope['required']:
        if not (_fields(line, 'id for') and is_code(line['id'])
                and is_code(line['for']) and line['for'] in parents):
            return False
    work = scope_items(scope)
    roles = work + scope['supplied'] + scope['declined']
    if len(roles) != len(set(roles)):
        return False
    if scope['gap'] == 'office':
        return is_code(scope['ask']) and scope['ask'] in work
    return scope['ask'] is None


def _voice(voice, scope):
    return ((scope is None or scope['origin'] == 'voice')
            and _fields(voice, 'qualified restated confirmation')
            and type(voice['qualified']) is bool and type(voice['restated']) is bool
            and (voice['confirmation'] is None or _hash(voice['confirmation'])))


def _terms(terms):
    return (_fields(terms, 'seller policy standard capacity until delivery_days payment renewal version')
            and (terms['seller'] is None or is_code(terms['seller']))
            and type(terms['capacity']) is bool and type(terms['policy']) is bool
            and (terms['standard'] is None or valid_standard(terms['standard']))
            and is_day(terms['until']) and is_version(terms['version'])
            and is_version(terms['delivery_days']) and terms['delivery_days'] <= 365
            and terms['payment'] == 'on-delivery'
            and terms['renewal'] in ('none', 'monthly-cancel-before-renewal'))


def _proof(proof):
    return (_fields(proof, 'item id kind company client channel until permitted')
            and all(is_code(proof[k]) for k in ('item', 'id', 'company', 'client'))
            and proof['kind'] in ('demo', 'concept', 'client')
            and proof['channel'] in ('direct', 'platform')
            and is_day(proof['until']) and type(proof['permitted']) is bool)


def _window(window):
    return (_fields(window, 'permitted due until useful')
            and type(window['permitted']) is bool and type(window['useful']) is bool
            and is_day(window['due']) and is_day(window['until']) and window['due'] <= window['until'])


_EVENT_FIELDS = {
    'checked': '', 'unknown': '', 'failed': '',
    'sent': 'receipt', 'followed': 'receipt', 'declined': 'receipt',
    'reconciled': 'outcome receipt', 'choice': 'receipt items',
    'signed': 'receipt deal company client contact verified', 'assigned': 'receipt deal owner',
}


def _event(event):
    if type(event) is not dict or not is_code(event.get('kind')):
        return False
    kind = event['kind']
    optional = 'window' if kind == 'followed' else ''
    if not (kind in _EVENT_FIELDS
            and _fields(event, 'id kind ref day ' + _EVENT_FIELDS[kind], optional=optional)
            and is_code(event['id']) and _hash(event['ref']) and is_day(event['day'])):
        return False
    if kind == 'reconciled':
        return ((event['outcome'] == 'sent' and is_code(event['receipt']))
                or (event['outcome'] == 'not_sent' and event['receipt'] is None))
    if 'receipt' in event and not is_code(event['receipt']):
        return False
    if 'window' in event:
        return _window(event['window'])
    if kind == 'choice':
        return valid_codes(event['items'])
    if kind == 'signed':
        return (all(is_code(event[k]) for k in ('deal', 'company', 'client', 'contact'))
                and type(event['verified']) is bool)
    if kind == 'assigned':
        return is_code(event['deal']) and event['owner'] in ('sales', 'account')
    return True


def valid_record(record):
    return (_fields(record, 'source as_of binding company client contact channel market currency language '
                            'owner authorized contact_allowed screen intent voice scope directory_hash '
                            'catalog_hash terms proof events follow_up')
            and record['source'] == 'trial' and is_day(record['as_of'])
            and all(_hash(record[k]) for k in ('binding', 'directory_hash', 'catalog_hash'))
            and all(is_code(record[k]) for k in ('company', 'client', 'contact'))
            and record['channel'] in ('direct', 'platform')
            and type(record['market']) is str and re.fullmatch('[A-Z]{2}', record['market']) is not None
            and record['currency'] == 'EUR' and (record['language'] is None or _language(record['language']))
            and record['owner'] in ('sales', 'account')
            and type(record['authorized']) is bool and type(record['contact_allowed']) is bool
            and record['screen'] in ('clear', 'uncertain', 'refused', 'missing')
            and record['intent'] in ('price', 'offer', 'clarification', 'support', 'order',
                                     'stop', 'negotiation', 'unknown')
            and (record['scope'] is None or _scope(record['scope']))
            and (record['voice'] is None or _voice(record['voice'], record['scope']))
            and (record['terms'] is None or _terms(record['terms']))
            and type(record['proof']) is list and all(map(_proof, record['proof']))
            and len({p['id'] for p in record['proof']}) == len(record['proof'])
            and type(record['events']) is list and all(map(_event, record['events']))
            and (record['follow_up'] is None or _window(record['follow_up'])))
