"""Replay a single offer from trusted fictional events, without taking any action."""
import commercial
from office_data import digest


def offer_ref(record, customer):
    fields = ('binding company client contact owner channel language scope intent '
              'directory_hash catalog_hash terms').split()
    return digest({**{key: record[key] for key in fields}, 'customer': customer, 'phrasing_version': 1})


def _ordered_events(record):
    seen = {}
    day = ''
    for event in record['events']:
        identifier = event['id']
        if identifier in seen:
            if event != seen[identifier]:
                return None
            continue
        if not day <= event['day'] <= record['as_of']:
            return None
        seen[identifier] = event
        day = event['day']
    return list(seen.values())


def needs_reconciliation(record):
    """Preserve a warning even when the current permissions prevent commercial checks."""
    events = _ordered_events(record)
    if events is None:
        return any(event['kind'] == 'unknown' for event in record['events'])
    pending = None
    for event in events:
        if pending is not None:
            if event['kind'] != 'reconciled' or event['ref'] != pending:
                return True
            pending = None
        elif event['kind'] == 'unknown':
            pending = event['ref']
    return pending is not None


def _due(window, day):
    return (window is not None and window['permitted'] and window['useful']
            and window['due'] <= day <= window['until'])


# Reconciliation ends in sent or failed. All other states use the last event kind.
_ALLOWED_FROM = {
    'checked': ('new', 'failed'),
    'sent': ('checked',), 'unknown': ('checked',), 'failed': ('checked',),
    'reconciled': ('unknown',), 'followed': ('sent',),
    'choice': ('sent', 'followed', 'choice'), 'declined': ('sent', 'followed', 'choice'),
    'signed': ('choice',), 'assigned': ('signed',),
}
_DISPOSITIONS = {
    'checked': ('wait', 'checked'), 'sent': ('wait', 'sent'), 'followed': ('wait', 'followed'),
    'unknown': ('reconcile', 'outcome_unknown'), 'failed': ('hold', 'not_sent'),
    'declined': ('closed', 'declined'), 'signed': ('handover', 'signed'),
}


def replay(record, directory, catalog):
    conflict = dict(decision='hold', reason='history_conflict')
    events = _ordered_events(record)
    if not events or events[0]['kind'] != 'checked':
        return conflict

    # Rebuild once. All later events use the same immutable evidence. Terms already
    # expire no later than either price source, and only published proof can lapse.
    original = commercial.prepare(dict(record, as_of=events[0]['day']), directory, catalog)
    if original['decision'] != 'offer':
        return conflict
    customer = original['customer']
    ref = offer_ref(record, customer)
    terms_until = customer['terms']['until']
    published = {p['id'] for p in customer['proof']}
    proof_dates = {p['id']: p['until'] for p in record['proof'] if p['id'] in published}
    draft_until = min([terms_until, *proof_dates.values()])
    # Keep one stable choice and signature even if an illustration lapses first.
    selection_proof = {key for key, until in proof_dates.items() if until >= terms_until}

    state = 'new'
    checks = 0
    receipt = selection = selection_ref = deal = None
    for event in events:
        kind, day = event['kind'], event['day']
        expected = selection_ref if kind in ('signed', 'assigned') else ref
        if state not in _ALLOWED_FROM[kind] or event['ref'] != expected:
            return conflict
        if receipt is not None and event.get('receipt') != receipt:
            return conflict
        if kind in ('checked', 'sent', 'unknown', 'followed') and day > draft_until:
            return conflict
        if kind in ('choice', 'signed') and day > terms_until:
            return conflict

        if kind == 'checked':
            checks += 1
            if checks > 2:
                return conflict
        elif kind in ('sent', 'reconciled'):
            receipt = event['receipt']
            kind = 'sent' if receipt is not None else 'failed'
        elif kind == 'followed':
            if not _due(event.get('window', record['follow_up']), day):
                return conflict
        elif kind == 'choice':
            selection = commercial.select(customer, event['items'], record['language'],
                                          details=record['scope'].get('details'), proof_ids=selection_proof)
            if selection is None:
                return conflict
            selection_ref = digest([ref, receipt, sorted(event['items']), selection])
        elif kind == 'signed':
            if not event['verified'] or any(event[k] != record[k] for k in ('company', 'client', 'contact')):
                return conflict
            deal = event['deal']
        elif kind == 'assigned':
            if event['deal'] != deal or event['owner'] != 'account':
                return conflict
        state = kind

    today = record['as_of']
    if (state == 'checked' and today > draft_until) or (state == 'choice' and today > terms_until):
        return dict(decision='hold', reason='expired')
    if state == 'choice':
        return dict(decision='selected', reason='buyer_choice', customer=selection, ref=selection_ref,
                    internal=dict(selection_ref=selection_ref, selected_totals=selection['totals']['requested']))
    if state == 'sent' and today <= draft_until and _due(record['follow_up'], today):
        return dict(decision='follow_up', reason='useful_update')
    if state == 'assigned':
        return dict(decision='transferred', reason='assigned', internal=dict(assigned_owner=events[-1]['owner']))
    decision, reason = _DISPOSITIONS[state]
    return dict(decision=decision, reason=reason)
