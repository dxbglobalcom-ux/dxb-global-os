"""Replay the published fictional examples as a local operator, using only the CLI."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

DESK = Path(__file__).resolve().parents[2] / 'sales-desk'
DATA = DESK / 'examples'
CASES = DATA / 'office'


def read(name):
    return json.loads((CASES / name).read_text(encoding='utf-8'))


class Walkthrough(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.record = Path(folder.name) / 'record.json'

    def run_office(self, case, record, decision, reason):
        self.record.write_text(json.dumps(record), encoding='utf-8')
        args = [sys.executable, '-I', '-B', 'office.py', CASES / f'{case}-message.json',
                self.record, DATA / 'directory.json', DATA / 'catalog.json']
        flags = dict(sendable=False, effects=0, rehearsal=True)

        def invoke(*extra):
            result = subprocess.run([*args, *extra], cwd=DESK, timeout=5,
                                    capture_output=True, stdin=subprocess.DEVNULL)
            self.assertEqual((result.returncode, result.stderr), (0, b''))
            return json.loads(result.stdout)

        private = invoke()
        self.assertEqual((private['decision'], private['reason']), (decision, reason))
        for key, value in flags.items():
            self.assertIs(type(private[key]), type(value))
            self.assertEqual(private[key], value)
        buyer = private['customer']
        self.assertEqual(invoke('--customer'), dict(flags, customer=buyer))
        if decision not in ('offer', 'selected'):
            self.assertIsNone(buyer)
        return private

    def test_store_film_and_proof(self):
        record = read('store.json')
        result = self.run_office('store', record, 'offer', 'checked_facts')
        buyer = result['customer']
        self.assertRegex(buyer['draft'], r'\b8\b')
        self.assertIn('German', buyer['draft'])
        self.assertEqual(buyer['requested'], [])
        self.assertEqual(buyer['options'], ['film'])
        self.assertEqual(buyer['supplied'], ['photos'])
        self.assertEqual(buyer['totals'], dict(requested=dict(once=310000, month=0),
                                              with_options=dict(once=390000, month=0)))
        self.assertEqual({p['kind'] for p in buyer['proof']}, {'demo', 'concept'})
        self.assertEqual(result['internal']['totals']['requested']['once'],
                         dict(price=310000, cost=145000, estimated_contribution=165000))
        record['proof'][1]['permitted'] = False
        restricted = self.run_office('store', record, 'offer', 'checked_facts')
        self.assertEqual(restricted['customer']['proof'], [buyer['proof'][0]])
        self.assertNotEqual(restricted['ref'], result['ref'])

    def test_nine_readers_need_the_licence_even_without_extras(self):
        record = read('guide.json')
        buyer = self.run_office('guide', record, 'offer', 'checked_facts')['customer']
        self.assertRegex(buyer['draft'], r'\b9\b')
        self.assertIn('Required for', buyer['draft'])
        self.assertEqual(buyer['options'], [])
        self.assertEqual({line['id']: line['price'] for line in buyer['lines']},
                         {'guide': 4000, 'rights': 14000})
        self.assertEqual(buyer['totals']['requested'], dict(once=18000, month=0))
        record['scope']['required'] = []
        self.run_office('guide', record, 'hold', 'unresolved_requirement')

    def test_store_alone_from_check_to_one_owner(self):
        record = read('store.json')
        events = read('store-history.json')
        expected = [('wait', 'checked'), ('reconcile', 'outcome_unknown'), ('wait', 'sent'),
                    ('wait', 'followed'), ('selected', 'buyer_choice'), ('handover', 'signed'),
                    ('transferred', 'assigned')]
        self.assertEqual(len(events), len(expected))
        for event, (decision, reason) in zip(events, expected):
            record['as_of'] = event['day']
            record['events'].append(event)
            step = self.run_office('store', record, decision, reason)
            if reason == 'followed':
                self.assertEqual(event['window'], record['follow_up'])
                record['follow_up'] = None
                self.run_office('store', record, 'wait', 'followed')
            if decision == 'selected':
                self.assertEqual([x['id'] for x in step['customer']['lines']], ['shop'])
                self.assertEqual(step['internal']['selected_totals'], dict(once=310000, month=0))
                self.assertEqual(step['ref'], events[-2]['ref'])
            if reason == 'sent':
                record['as_of'] = record['follow_up']['due']
                self.run_office('store', record, 'follow_up', 'useful_update')
                stopped = self.run_office('store', dict(record, contact_allowed=False),
                                          'stop', 'contact_stopped')
                self.assertEqual(stopped['internal']['privacy'], 'review')
            if decision == 'handover':
                self.assertNotIn('assigned_owner', step['internal'])
            if decision == 'transferred':
                self.assertEqual(step['internal']['assigned_owner'], 'account')
        record['as_of'] = '2027-01-03'
        record['events'].append(events[-1])
        replay = self.run_office('store', record, 'transferred', 'assigned')
        self.assertEqual(replay, step)
        record['events'][-1] = dict(events[-1], id='second-assignment')
        self.run_office('store', record, 'hold', 'history_conflict')


if __name__ == '__main__':
    unittest.main()
