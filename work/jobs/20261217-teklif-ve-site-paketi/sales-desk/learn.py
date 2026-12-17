"""Aggregate an anonymous, single-currency snapshot without changing any record.

Use one numeric ID per opportunity and public catalogue codes only. No raw messages.
Use one YYYY-MM reporting horizon per batch. A forecast is a signed amount
for that horizon by once or month, never a lifetime extrapolation. Only enter signed net results reconciled by
finance, including pursuit costs and losses. Model costs are a separate observation,
never deducted again. Trial figures are fictional. Counts show associations only.
"""
import json
from pathlib import Path
import re
import sys


STATES = ('win', 'loss', 'open')
REASONS = {'price', 'fit', 'scope', 'timing', 'proof', 'no-reply', 'other', 'unknown'}
REQUIRED = {'id', 'state', 'reason', 'offered', 'sold', 'optional', 'proof', 'proof_kind', 'reconciled', 'net_profit'}
EXTRA = {'forecast_profit', 'model_calls', 'model_cost'}


def check(condition):
    if not condition:
        raise ValueError('invalid anonymous outcome batch')


def code(value):
    return isinstance(value, str) and re.fullmatch('[a-z][a-z0-9_-]{0,47}', value)


def codes(values):
    check(isinstance(values, list) and all(map(code, values)))
    check(len(set(values)) == len(values))
    return set(values)


def report(batch):
    check(isinstance(batch, dict) and set(batch) == {'source', 'currency', 'horizon', 'records'})
    check(batch['source'] in ('trial', 'ledger'))
    check(isinstance(batch['currency'], str) and re.fullmatch('[A-Z]{3}', batch['currency']))
    check(isinstance(batch['horizon'], str) and
          re.fullmatch('[1-9][0-9]{3}-(0[1-9]|1[0-2])', batch['horizon']))
    check(isinstance(batch['records'], list))
    forecasts = {group: {period: dict(records=0, total=None) for period in ('once', 'month')}
                 for group in ('open', 'closed')}
    outcomes = dict.fromkeys(STATES, 0)
    reasons = {k: {} for k in STATES}
    proof, options, seen = {}, {}, set()
    totals = {k: dict(records=0, total=None)
              for k in ('net_profit', 'model_calls', 'model_cost')}
    for row in batch['records']:
        check(isinstance(row, dict) and REQUIRED <= row.keys() <= REQUIRED | EXTRA)
        key = row['id']
        check(type(key) is int and key > 0 and key not in seen)
        seen.add(key)
        state, reason, ref = row['state'], row['reason'], row['proof']
        check(state in STATES and isinstance(reason, str) and reason in REASONS)
        kind = row['proof_kind']
        check((ref is None and kind is None) or
              (code(ref) and kind in ('concept', 'demo', 'client')))
        optional = codes(row['optional'])
        offered, sold = codes(row['offered']), codes(row['sold'])
        check(optional <= offered)
        check(sold <= offered and (not sold or state == 'win'))
        check(type(row['reconciled']) is bool)
        check(row['reconciled'] == (row['net_profit'] is not None))
        check(not row['reconciled'] or state != 'open')
        forecast = row.get('forecast_profit', {})
        group = forecasts['open' if state == 'open' else 'closed']
        check(isinstance(forecast, dict) and forecast.keys() <= group.keys())
        for period, amount in forecast.items():
            check(type(amount) is int)
            stats = group[period]
            stats['records'] += 1
            stats['total'] = (stats['total'] or 0) + amount
        outcomes[state] += 1
        reasons[state][reason] = reasons[state].get(reason, 0) + 1
        if ref is not None:
            proof.setdefault(kind, {}).setdefault(ref, dict.fromkeys(STATES, 0))[state] += 1
        for service in sorted(optional):
            stats = options.setdefault(service, dict(offered=0, sold=0))
            stats['offered'] += 1
            stats['sold'] += int(service in sold)
        for label, stats in totals.items():
            value = row.get(label)
            if value is not None:
                check(type(value) is int and (not label.startswith('model_') or value >= 0))
                stats['total'] = (stats['total'] or 0) + value
                stats['records'] += 1
    return dict(source=batch['source'], currency=batch['currency'], unit='minor',
                horizon=batch['horizon'], forecast_profit=forecasts,
                outcomes=outcomes, reasons=reasons, proof=proof, options=options, **totals)


def unique(pairs):
    check(len(dict(pairs)) == len(pairs))
    return dict(pairs)


if __name__ == '__main__':
    try:
        check(len(sys.argv) == 2)
        data = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'), object_pairs_hook=unique)
        print(json.dumps(report(data), indent=2))
    except (OSError, ValueError, RecursionError):
        print('Invalid outcome batch.', file=sys.stderr)
        raise SystemExit(2)
