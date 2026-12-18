"""Private H7 rehearsal. The message binds evidence but never directs the office."""
import json
import os
import stat
import sys

if __name__ == '__main__':
    # Isolated Python omits the script directory. Load its trusted siblings only.
    sys.path.insert(0, os.path.dirname(os.path.realpath(__file__)))

import commercial
from office_data import digest, scope_items, valid_message, valid_record
from office_history import needs_reconciliation, offer_ref, replay
from product_scope import LANGUAGES

_FLAGS = dict(rehearsal=True, sendable=False, effects=0)
_LIMIT = 1024 * 1024


def _invalid():
    return dict(_FLAGS, decision='invalid', reason='invalid_input', customer=None, ref=None, internal={})


def _restriction(message, record):
    if record['intent'] == 'stop' or not record['contact_allowed']:
        service = any(e['kind'] in ('signed', 'assigned') for e in record['events'])
        return dict(decision='stop', reason='contact_stopped',
                    internal=dict(privacy='review', service_review=service))
    if digest(message) != record['binding']:
        return dict(decision='hold', reason='history_other_message' if record['events'] else 'stale_message')
    if not record['authorized']:
        return dict(decision='hold', reason='unauthorized')
    if record['screen'] == 'refused':
        return dict(decision='refuse', reason='screened')
    if record['screen'] == 'uncertain':
        return dict(decision='ceo', reason='screening')
    if record['screen'] == 'missing':
        return dict(decision='hold', reason='screening_missing')
    if record['channel'] == 'platform':
        return dict(decision='ceo', reason='reserved_channel')
    if record['language'] != message['language'] or record['language'] not in LANGUAGES:
        return dict(decision='clarify', reason='confirm_language')

    scope = record['scope']
    if message['kind'] == 'voice':
        if scope and (scope['origin'] != 'voice' or scope['source_binding'] != record['binding']):
            return dict(decision='hold', reason='stale_message')
        return dict(decision='clarify', reason='confirm_voice')
    if scope and scope['origin'] == 'voice':
        voice = record['voice']
        evidence = [scope['source_binding'], record['binding'], record['client'], record['contact'], scope]
        if (scope['source_binding'] == record['binding'] or not voice
                or not voice['qualified'] or not voice['restated']
                or voice['confirmation'] != digest(evidence)):
            return dict(decision='clarify', reason='confirm_voice')
    elif scope and scope['source_binding'] != record['binding']:
        return dict(decision='hold', reason='stale_message')

    if record['intent'] == 'support':
        return dict(decision='support', reason='existing_account')
    if record['intent'] == 'order':
        return dict(decision='order', reason='store')
    if record['intent'] == 'negotiation':
        return dict(decision='next', reason='verify_terms')
    if record['events'] and record['intent'] != 'offer':
        return dict(decision='hold', reason='history_conflict')
    if record['intent'] in ('unknown', 'clarification') or not scope or scope['gap'] == 'buyer':
        return dict(decision='clarify', reason='missing_scope')
    if {'shop', 'site', 'booking'}.intersection(scope_items(scope)):
        if scope['reference'] not in ('supplied', 'declined'):
            return dict(decision='clarify', reason='reference')
    elif scope['reference'] != 'na':
        return _invalid()
    return None


def evaluate(message, record, directory, catalog):
    """Return one deterministic result using only these four supplied values."""
    if not valid_message(message) or not valid_record(record):
        return _invalid()
    result = _restriction(message, record)
    restricted = result is not None
    if not restricted:
        if record['events']:
            result = replay(record, directory, catalog)
        else:
            result = commercial.prepare(record, directory, catalog)
            if result['customer'] is not None:
                result['ref'] = offer_ref(record, result['customer'])
    if result['decision'] == 'invalid':
        return result
    internal = result.get('internal', {}).copy()
    internal['owner'] = 'account' if result['decision'] == 'support' else record['owner']
    if record['events'] and (restricted or result['decision'] == 'hold'):
        if needs_reconciliation(record):
            internal['needs_reconciliation'] = True
    return {**_FLAGS, 'customer': None, 'ref': None, **result, 'internal': internal}


def _unique_object(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError
    return obj


def _read(path):
    if path == '-' or '://' in path or not stat.S_ISREG(os.lstat(path).st_mode):
        raise ValueError
    fd = os.open(path, os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW)
    with os.fdopen(fd, 'rb') as stream:
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            raise ValueError
        raw = stream.read(_LIMIT + 1)
    if len(raw) > _LIMIT:
        raise ValueError
    value = json.loads(raw.decode('utf-8'), object_pairs_hook=_unique_object)
    # Reject non-finite numbers and escaped surrogates, including in unused files.
    json.dumps(value, ensure_ascii=False, allow_nan=False).encode('utf-8')
    return value


def _main(args):
    customer_only = '--customer' in args
    if args[-1:] == ['--customer']:
        args = args[:-1]
    result = _invalid()
    if len(args) == 4 and not any(arg.startswith('--') for arg in args):
        try:
            result = evaluate(*map(_read, args))
        except (ValueError, OSError, RecursionError):
            result = _invalid()
    output = dict(_FLAGS, customer=result['customer']) if customer_only else result
    print(json.dumps(output, sort_keys=True, allow_nan=False))
    return 2 if result['decision'] == 'invalid' else 0


if __name__ == '__main__':
    sys.exit(_main(sys.argv[1:]))
