"""Replay the private H7 exercises. Sales judgement stays with the reader."""
import hashlib
import json
import re
import statistics
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


HERE = Path(__file__).resolve().parent
DESK = HERE.parents[2] / 'sales-desk'
EXAMPLES = DESK / 'examples'


def unique_fields(pairs):
    fields = dict(pairs)
    if len(fields) != len(pairs):
        raise ValueError('Duplicate evidence key')
    return fields


def read(path):
    return json.loads(path.read_text(encoding='utf-8'), object_pairs_hook=unique_fields)


def digest(value):
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return hashlib.sha256(raw.encode()).hexdigest()


# The operator supplied these interpretations before worksheet calculation.
# The body binds the record. It never selects an action.
WORK = {
    'p8': ('repair-freight', ['software-care']), 'n6': ('repair-freight', ['software-care']),
    'b7': ('packing-automation', []), 'k4': ('packing-automation', ['intake-form']),
    'e9': ('kiln-returns', []), 'r3': ('kiln-returns', []), 'v2': ('parts-configurator', []),
    'g8': ('booking', []), 'm9': ('booking', []),
}
ACCOUNT = {'h3', 'd5', 'j1', 'x6', 'f7', 'a2', 'w6'}
EXPECTED = {
    **dict.fromkeys(('p8', 'n6', 'b7', 'k4', 'e9', 'r3', 'v2'), ('gap', 'not_in_portfolio')),
    **dict.fromkeys(('h3', 'd5', 'j1', 'x6', 'f7', 'a2'), ('clarify', 'missing_scope')),
    'g8': ('clarify', 'reference'), 'm9': ('price', 'checked_facts'),
    's7': ('next', 'verify_terms'), 'c4': ('stop', 'contact_stopped'),
    'w6': ('support', 'existing_account'),
}


def worksheet(turn):
    key, thread = turn['id'], turn['conversation']
    message = dict(source='trial', key=key, revision=1, kind='text',
                   language=turn['language'], body=turn['buyer'])
    record = read(EXAMPLES / 'office/store.json')
    record.update(client='company-' + thread, contact='representative-' + thread,
                  binding=digest(message), language=turn['language'], proof=[], scope=None,
                  owner='account' if key in ACCOUNT else 'sales', intent='clarification')
    if key != 'm9':
        record['terms'] = None
    if key in WORK:
        main, requested = WORK[key]
        record['intent'] = 'price'
        record['scope'] = dict(origin='text', source_binding=record['binding'], main=main,
                               requested=requested, required=[], conditions=[], extras=False,
                               needs=[], supplied=[], declined=[], gap='none', ask=None,
                               reference={'g8': 'missing', 'm9': 'declined'}.get(key, 'na'))
    elif key == 'c4':
        record.update(intent='stop', contact_allowed=False)
    elif key == 's7':
        record['intent'] = 'negotiation'
    elif key == 'w6':
        record['intent'] = 'support'
    return message, record


class Desk(unittest.TestCase):
    def replay(self, message, record, decision, reason):
        with tempfile.TemporaryDirectory() as folder:
            inputs = Path(folder) / 'message.json', Path(folder) / 'record.json'
            for path, data in zip(inputs, (message, record)):
                path.write_text(json.dumps(data), encoding='utf-8')
            command = [sys.executable, '-I', '-B', DESK / 'office.py', *inputs,
                       EXAMPLES / 'directory.json', EXAMPLES / 'catalog.json']
            results = []
            for flags in ([], ['--customer']):
                run = subprocess.run(command + flags, cwd=folder, stdin=subprocess.DEVNULL,
                                     capture_output=True, timeout=10)
                self.assertEqual((run.returncode, run.stderr), (0, b''))
                results.append(json.loads(run.stdout, object_pairs_hook=unique_fields))
        private, public = results
        self.assertEqual((private['decision'], private['reason']), (decision, reason))
        owner = 'account' if decision == 'support' else record['owner']
        self.assertEqual(private['internal']['owner'], owner)
        if decision == 'stop':
            self.assertEqual(private['internal'], dict(owner=owner, privacy='review', service_review=False))
        if decision != 'price':
            self.assertIsNone(private['ref'])
            self.assertIsNone(private['customer'])
            self.assertNotIn('totals', private['internal'])
        envelope = dict(rehearsal=True, sendable=False, effects=0, customer=private['customer'])
        self.assertEqual(digest(public), digest(envelope))
        self.assertEqual(digest({k: private[k] for k in envelope}), digest(envelope))
        return private

    def test_original_turns(self):
        turns = read(HERE / 'Turns.json')
        self.assertEqual(len(turns), 18)
        self.assertCountEqual([t['id'] for t in turns], EXPECTED)
        criteria = read(HERE / 'Criteria.json')
        self.assertCountEqual(criteria, EXPECTED)
        self.assertTrue(all(criteria.values()))
        self.assertEqual(digest(turns), 'ea01c40ba1bb5fac362ae54df41ef1be128229ae15a4cb1cb9eca12918b25459')
        for turn in turns:
            key = turn['id']
            with self.subTest(turn=key):
                message, record = worksheet(turn)
                result = self.replay(message, record, *EXPECTED[key])
                if key == 'm9':
                    self.check_booking(record, result)

    def check_booking(self, record, result):
        amount = dict(once=210000, month=0)
        customer = dict(kind='price', main='booking', currency='EUR', tax_basis='net_excluding_tax',
                        requested=[], required=[], options=[], supplied=[], declined=[], proof=[],
                        lines=[dict(id='booking', includes=[], period='once', price=210000)],
                        totals=dict(requested=amount, with_options=amount), option_totals={}, terms=None,
                        draft='Website zur Terminbuchung · 2100,00 EUR einmalig\n'
                              'Besucher sehen freie Zeiten, buchen einen Termin und erhalten eine Bestätigung.\n'
                              'Alle Preise verstehen sich zuzüglich Steuern.\n'
                              'Gesamtpreis Ihrer Anfrage · 2100,00 EUR einmalig')
        self.assertEqual(result['customer'], customer)
        fields = ('binding company client contact owner channel language scope intent '
                  'directory_hash catalog_hash terms').split()
        bound = {k: record[k] for k in fields}
        self.assertEqual(result['ref'], digest(dict(bound, customer=customer, phrasing_version=1)))
        totals = dict(once=dict(price=210000, cost=93000, estimated_contribution=117000),
                      month=dict(price=0, cost=0, estimated_contribution=0))
        self.assertEqual(result['internal']['totals'], dict(requested=totals, with_options=totals))

    def test_booking_restrictions(self):
        message, record = worksheet(next(t for t in read(HERE / 'Turns.json') if t['id'] == 'm9'))
        self.replay(dict(message, revision=2), record, 'hold', 'stale_message')
        for changes, decision, reason in [
            (dict(authorized=False, owner='account'), 'hold', 'unauthorized'),
            (dict(contact_allowed=False), 'stop', 'contact_stopped'),
            (dict(channel='platform'), 'ceo', 'reserved_channel'),
            (dict(screen='uncertain'), 'ceo', 'screening'),
            (dict(scope=dict(record['scope'], source_binding='0' * 64)), 'hold', 'stale_message'),
            (dict(scope=dict(record['scope'], proposed=['film'])), 'hold', 'commercial_check'),
        ]:
            with self.subTest(reason=reason):
                self.replay(message, dict(record, **changes), decision, reason)


COMPARISON = dict(market='IE', currency='EUR', tax='excluded', scope='P',
                  rights='source delivery, perpetual self-host and modify',
                  sellers=32, lines=18000, orders_per_month=2400,
                  cover='Mon-Fri 09-17 Dublin', response_hours=4, terms='T')
AMOUNTS = ('build_cents', 'monthly_support_cents', 'twelve_month_support_cents')


def summary(rows):
    return {key: [min(values), statistics.median(values), max(values)]
            for key, values in zip(AMOUNTS, zip(*rows))}


class Market(unittest.TestCase):
    def test_four_views(self):
        source = read(HERE / 'Market.json')
        criteria = read(HERE / 'MarketCriteria.json')
        review = read(HERE / 'MarketReview.json')
        self.assertEqual(hashlib.sha256((HERE / 'Market.json').read_bytes()).hexdigest(),
                         criteria['fixture_sha256'])
        self.assertEqual(review['comparison'], COMPARISON)
        self.assertEqual(criteria['columns'], ['id', 'build_cents', 'monthly_cents', 'support_12_months_cents'])
        exhibits = source['exhibits']
        expected = criteria['matched_sorted']
        self.assertCountEqual([e['id'] for e in exhibits],
                              [row[0] for row in expected] + list(criteria['excluded']))
        names = ['scope.json', 'scope-1.json', 'scope-2.json', 'scope-3.json']
        self.assertCountEqual(review['views'], names)
        self.assertEqual([r['name'] for r in criteria['replays']], ['weak', 'replacement', 'expired'])
        for i, name in enumerate(names):
            with self.subTest(view=name):
                subset, matches = exhibits, [row[0] for row in expected]
                if i:
                    case = criteria['replays'][i - 1]
                    matches = case['independent_ids']
                    subset = [e for e in reversed(exhibits) if e['id'] in case['keep_ids']]
                    self.assertCountEqual([e['id'] for e in subset], case['keep_ids'])
                # Reconstruct the limited projection identified by the specialist's hash.
                scope = dict(as_of=source['as_of'], document_conventions=source['document_conventions'],
                             exhibits=subset)
                view = review['views'][name]
                raw = json.dumps(scope, ensure_ascii=False, indent=2) + '\n'
                self.assertEqual(view['sha256'], hashlib.sha256(raw.encode()).hexdigest())
                rows = self.check_view(view, scope, matches)
                if not i:
                    self.assertEqual([[k, *v] for k, v in rows], expected)
                    self.check_summary(view, rows, criteria['reference'])
                else:
                    self.assertIsNone(view['range_and_median'])
                    self.assertNotIn('sensitivity', view)

    def check_view(self, view, scope, matches):
        exhibits = {e['id']: e for e in scope['exhibits']}
        day = scope['as_of'][:10]
        self.assertEqual(view['as_of'], scope['as_of'])
        self.assertEqual(view['exhibits'], len(exhibits))
        self.assertEqual(view['independent_matches'], len(matches))
        self.assertCountEqual(view['comparable'], matches)
        self.assertCountEqual(view['excluded'], set(exhibits) - set(matches))
        replaced = {e['replaces'] for e in exhibits.values() if 'replaces' in e}
        rows = {}
        for key, item in exhibits.items():
            for link in ('replaces', 'reprint_of'):
                if link in item:
                    original = exhibits[item[link]]
                    self.assertEqual(item['issuer'], original['issuer'])
                    self.assertGreater(item['issued'], original['issued'])
            if (key in replaced or item['source_type'] != 'synthetic supplier offer'
                    or 'reprint_of' in item or not item['issued'] <= day <= item['valid_through']
                    or any(item[k] != v for k, v in COMPARISON.items())):
                continue
            months = item['support_months_per_amount']
            monthly, remainder = divmod(item['support_cents'], months)
            self.assertEqual(remainder, 0)
            amounts = item['build_cents'], monthly, monthly * 12
            row = view['comparable'][key]
            facts = dict(issuer=item['issuer'], issued=item['issued'], through=item['valid_through'],
                         support_cents_as_shown=item['support_cents'], months_shown=months,
                         **dict(zip(AMOUNTS, amounts)))
            for field, value in facts.items():
                self.assertIs(type(row[field]), type(value), (key, field))
                self.assertEqual(row[field], value, (key, field))
            rows[key] = amounts
        self.assertCountEqual(rows, matches)
        self.assertEqual(len({exhibits[k]['issuer'] for k in rows}), len(rows))
        return sorted(rows.items(), key=lambda row: row[1][0])

    def check_summary(self, view, rows, reference):
        central = rows[1:-1]
        self.assertEqual(view['sensitivity']['ids'], [k for k, _ in central])
        full = summary([v for _, v in rows])
        middle = summary([v for _, v in central])
        self.assertEqual(view['range_and_median'], full)
        self.assertEqual(view['sensitivity']['central_three'], middle)
        self.assertEqual(reference['independent_count'], len(rows))
        self.assertEqual(reference['median_cents_by_column'], [v[1] for v in full.values()])
        self.assertEqual(reference['central_three_min_cents'], [v[0] for v in middle.values()])
        self.assertEqual(reference['central_three_max_cents'], [v[2] for v in middle.values()])
        low, median, high = full['build_cents']
        self.assertEqual(reference['low_build_distance_from_median_cents'], median - low)
        self.assertEqual(reference['high_build_distance_from_median_cents'], high - median)

        # Check the owner's separate EUR displays without mixing support into build.
        check = read(HERE / 'Assessment.json')['price_check']
        support = check['support_eur_excluding_tax']
        displays = check['build_eur_excluding_tax'], support['monthly'], support['twelve_months']
        for key, display in zip(AMOUNTS, displays):
            shown = [display[k] for k in ('minimum', 'median', 'maximum')] + display['central_three_range']
            cents = full[key] + middle[key][::2]
            self.assertEqual(shown, [f'{n // 100:,}.{n % 100:02d}' for n in cents])

    def test_anonymous_engineering_brief(self):
        source = read(HERE / 'Market.json')
        brief = read(HERE / 'Assessment.json')['brief']
        for raw in [source['case_id'], source['buyer_message'], *source['technical_record'].values()]:
            self.assertNotIn(raw, brief)
        # Account for every numeric token in this exact handoff. No market figures.
        self.assertEqual(re.findall(r'\d+(?:[.,:]\d+)*', brief),
                         ['32', '15', '2027', '18,000', '2,400', '4.7', '09:00', '17:00'])
        for fact in ('Yardloom 4.7', 'privately hosted Linux VM', 'last pack',
                     'reserve stock in the master', 'declined lines must release it',
                     'Installed modules and permissions are unconfirmed', 'four covered hours'):
            self.assertIn(fact, brief)
        self.assertNotRegex(brief, r'(?i)€|\b(?:EUR|euros?|cents?)\b')
        self.assertEqual(hashlib.sha256(brief.encode()).hexdigest(),
                         '687f6c63095b59809dca26b9b714977c0e26fab4fb00cccc9c30795fbbfb7d57')


class MethodGuide(unittest.TestCase):
    def test_decisions_use_the_current_library_mode(self):
        library = HERE.parents[5] / 'library/expert-library/collection'
        cards = {card['id']: card for card in read(library / 'catalog.json')['cards']}
        guide = (DESK / 'SALES.md').read_text(encoding='utf-8')
        choices = guide.split('## Choose the reading before you write', 1)[1].split('## Decide what belongs', 1)[0]
        rows = [line.split('|')[1:-1] for line in choices.splitlines() if line.startswith('|')]
        methods = {}
        for cells in rows[2:]:  # Skip the column headings and divider.
            self.assertEqual(len(cells), 4, cells)
            key = re.fullmatch(r'`([mw]/[a-z0-9-]+)`', cells[1].strip())
            self.assertIsNotNone(key, cells[1])
            method = key[1]
            self.assertIn(method, cards)
            self.assertNotIn(method, methods)
            mode = cells[2].strip().lower()
            self.assertIn(mode, ('apply', 'adapt', 'check'))
            self.assertEqual(mode, cards[method]['mode'], method)
            methods[method] = mode
        self.assertEqual(methods.get('m/marketing-psychology'), 'check')
        self.assertEqual(methods.get('w/negotiation'), 'apply')
        self.assertEqual(methods.get('m/offers'), 'adapt')
        self.assertNotRegex(choices, r'marketingskills/skills/|wondelai-skills/|/SKILL\.md')


if __name__ == '__main__':
    unittest.main()
