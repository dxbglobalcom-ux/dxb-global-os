"""Holding-wide discovery, seller-specific economics."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

DESK = Path(__file__).resolve().parents[1] / 'sales-desk'
sys.path.insert(0, str(DESK))
from portfolio import worksheet, discover


class PortfolioPricing(unittest.TestCase):
    def setUp(self):
        self.req, self.rows, self.catalog = [
            json.loads((DESK / 'examples' / (name + '.json')).read_text())
            for name in ('publishing', 'directory', 'catalog')]
        self.rows = self.rows['rows']

    def quote(self):
        return worksheet(self.req, self.rows, self.catalog)

    def test_publishing(self):
        result = self.quote()
        self.assertEqual(result['customer']['required'], ['rights'])
        self.assertEqual(result['customer']['options'], ['dub'])
        self.assertEqual(result['internal']['discovery']['held'], ['office', 'course'])
        self.assertEqual(result['internal']['totals']['with_options']['once']['price'], 42000)

    def test_seller_conflict(self):
        self.req['needs'].append('bags')
        result = self.quote()
        self.assertIn('bags', discover(self.req, self.rows)['candidates'])
        self.assertNotIn('bags', str(result['internal']['discovery']))
        self.assertEqual(result['internal']['other_seller_matches'], 1)
        self.assertNotIn('bags', str(result['customer']))
        self.req['required'].append('bags')
        self.assertEqual(self.quote()['status'], 'hold')

    def test_embargo_and_unavailable_bundle(self):
        next(i for i in self.rows if i['id'] == 'dub')['ready'] = False
        self.assertEqual(self.quote()['customer']['options'], [])
        next(i for i in self.catalog['items'] if i['id']=='guide')['includes'] = ['dub']
        self.assertEqual(self.quote()['status'], 'hold')

    def test_unknown_earning_method(self):
        self.rows.append(dict(id='future', seller='demo', office='New', kind='new-kind',
                              markets=['DE'], tags=['future-request'], ready=True))
        self.req.update(main='future', required=[], needs=[], extras=False)
        self.assertEqual(self.quote()['status'], 'hold')
        self.catalog['items'].append(dict(self.catalog['items'][0], id='future',
            office='New', title='Trial', price=190000))
        self.assertEqual(self.quote()['customer']['lines'][0]['price'], 190000)

    def test_bad_catalogue(self):
        for field, value in [('period', 'year'), ('id', 'bags')]:
            self.setUp()
            self.catalog['items'][0][field] = value
            self.assertEqual(self.quote()['status'], 'hold')
        self.setUp()
        self.catalog['source'] = 'verified'
        self.assertEqual(self.quote()['status'], 'hold')

    def test_trial_cli(self):
        result = subprocess.run([sys.executable, '-I', '-B', 'portfolio.py',
            'examples/publishing.json', 'examples/directory.json', 'examples/catalog.json',
            '--customer'], cwd=DESK, capture_output=True, text=True, check=True)
        data = json.loads(result.stdout)
        self.assertNotIn('internal', data)
        self.assertEqual(data['customer']['options'], ['dub'])
        self.assertFalse(data['sendable'])
        self.assertTrue(data['rehearsal'])

    def test_entire_trial_directory_as_main(self):
        for row in self.rows:
            req = dict(self.req, main=row['id'], market=row['markets'][0],
                       needs=[], required=[], extras=False)
            result = discover(req, self.rows)
            self.assertEqual(result['candidates' if row['ready'] else 'held'], [row['id']])

    def test_private_review_missing_or_disagreeing_terms(self):
        dub = next(item for item in self.catalog['items'] if item['id'] == 'dub')
        dub['triggers'] = ['different-service']
        self.assertEqual(self.quote()['internal']['conflicting_tags'], ['dub'])
        self.assertEqual(self.quote()['customer']['options'], [])
        self.catalog['items'].remove(dub)
        self.assertIn('dub', self.quote()['internal']['missing_prices'])

    def test_only_dated_trial_directory(self):
        from portfolio import run
        import tempfile
        with tempfile.TemporaryDirectory() as folder:
            p = Path(folder) / 'test.json'
            directory = json.loads((DESK / 'examples/directory.json').read_text())
            for patch in [{'source':'live'}, {'valid_until':'2026-12-17'},
                          {'valid_from':'2026-12-19'}]:
                p.write_text(json.dumps({**directory, **patch}))
                with self.assertRaises(ValueError):
                    run([DESK / 'examples/publishing.json', p])
