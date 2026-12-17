"""Rehearsal checks for aggregate opportunity outcomes."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

DESK = Path(__file__).resolve().parents[1] / 'sales-desk'
sys.path.insert(0, str(DESK))
from learn import report


class OutcomeTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads((DESK / 'examples/outcomes.json').read_text())

    def test_summary(self):
        p = subprocess.run([sys.executable, '-B', 'learn.py', 'examples/outcomes.json'],
                           cwd=DESK, check=True, capture_output=True, text=True)
        result = json.loads(p.stdout)
        self.assertEqual(result['source'], 'trial')
        self.assertEqual(result['outcomes'], {'win': 1, 'loss': 1, 'open': 1})
        self.assertEqual(result['reasons']['loss'], {'price': 1})
        self.assertEqual(result['proof']['demo']['shoe-demo']['win'], 1)
        self.assertEqual(result['options']['film'], {'offered': 2, 'sold': 1})
        self.assertEqual(result['net_profit'], {'records': 2, 'total': 9900})
        self.assertEqual(result['horizon'], '2026-12')
        self.assertEqual(result['proof']['concept']['film-demo']['loss'], 1)
        self.assertNotIn('shop', result['options'])
        self.assertEqual(result['forecast_profit']['closed']['once'], {'records': 2, 'total': 25000})
        self.assertEqual(result['forecast_profit']['open']['month'], {'records': 1, 'total': 8000})
        self.assertEqual(result['forecast_profit']['closed']['month'], {'records': 0, 'total': None})
        self.assertEqual(result['model_calls'], {'records': 2, 'total': 4})
        self.assertEqual(result['model_cost'], {'records': 1, 'total': 0})

    def test_no_observations(self):
        self.data['records'] = []
        result = report(self.data)
        for key in ('model_cost', 'model_calls', 'net_profit'):
            self.assertEqual(result[key], {'records': 0, 'total': None})

    def test_horizon_and_optional_uptake(self):
        for horizon in ('', '2026-13', 12, '2026-00', '2026'):
            with self.assertRaises(ValueError):
                report(dict(self.data, horizon=horizon))
        self.data['records'][0]['optional'] = []
        self.assertEqual(report(self.data)['options']['film'], {'offered': 1, 'sold': 0})

    def test_bad_rows(self):
        for index, patch in [(0, {'optional': ['ads']}), (0, {'proof_kind': None}),
                             (2, {'proof_kind': 'demo'}), (1, {'proof_kind': 'video'}),
                             (0, {'forecast_profit': {'once': False}}),
                             (2, {'forecast_profit': {'annual': 1}}),
                             (1, {'forecast_profit': 42}), (0, {'sold': ['ads']}), (0, {'currency': 'GBP'}),
                             (0, {'offered': ['film', 'film']}), (0, {'model_cost': -1}),
                             (0, {'name': 'Private'}), (0, {'proof': 'someone@example.org'}),
                             (1, {'sold': ['film']}), (1, {'id': 1}),
                             (1, {'reason': 'free text'}), (1, {'model_calls': True}),
                             (2, {'reconciled': True, 'net_profit': 42}),
                             (2, {'net_profit': 0}), (2, {'reconciled': 0})]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                self.setUp()
                self.data['records'][index].update(patch)
                report(self.data)

    def test_no_claim_of_actual_profit_before_reconciliation(self):
        row = self.data['records'][0]
        row.update(reconciled=False, net_profit=None)
        self.data['records'] = [row]
        self.assertIsNone(report(self.data)['net_profit']['total'])
