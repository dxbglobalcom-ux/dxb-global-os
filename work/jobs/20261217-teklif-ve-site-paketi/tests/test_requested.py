"""Explicit requests remain part of the order when extras are declined."""
from test_offer import fixture, prepare
import unittest


class RequestedTests(unittest.TestCase):
    def test_direct_requests_before_any_cross_sell(self):
        r, c = fixture()
        r.update(required=['film', 'ads'], extras=False, needs=[])
        result = prepare(r, c)
        buyer = result['customer']
        self.assertEqual(buyer['required'], ['film', 'ads'])
        self.assertEqual(buyer['options'], [])
        self.assertEqual([x['id'] for x in buyer['lines']], ['shop', 'film', 'ads'])
        self.assertEqual(result['internal']['totals']['with_options']['once']['price'], 16100)
        self.assertEqual(result['internal']['totals']['with_options']['month']['price'], 4017)

    def test_conflict_blocks_the_whole_draft(self):
        for required in (['ads'], ['unknown'], ['shop'], ['film','film'], 'film', None):
            r, c = fixture()
            r.update(required=required, exclude=['ads'])
            self.assertEqual(prepare(r, c)['status'], 'hold')
        r, c = fixture()
        r.update(required=['film'])
        c['items'][-1]['available'] = False
        self.assertEqual(prepare(r, c)['status'], 'hold')

    def test_included_requests_cost_nothing_extra(self):
        r, c = fixture()
        r.update(required=['checkout', 'ads'], needs=['photos'])
        customer = prepare(r, c)['customer']
        self.assertEqual(customer['required'], ['ads'])
        self.assertEqual(customer['covered_by'], {'checkout': 'shop'})
        self.assertEqual(customer['options'], ['photos'])
        self.assertEqual([x['id'] for x in customer['lines']], ['shop','ads','photos'])

    def test_two_required_services_share_a_component(self):
        r, c = fixture()
        r.update(required=['ads'])
        c['items'][3]['includes'] = ['checkout']
        self.assertEqual(prepare(r, c)['status'], 'hold')

    def test_one_offer_and_explicit_rehearsal_label(self):
        r, c = fixture()
        r.update(required=['ads','film','photos'], needs=['launch'])
        result = prepare(r, c)
        self.assertEqual(result['customer']['required'], ['ads','film','photos'])
        self.assertEqual(result['customer']['options'], [])
        self.assertTrue(result['rehearsal'])


class WorksheetChecks(unittest.TestCase):
    def test_internal(self):
        r, c = fixture()
        r['needs'].append('unsupported')
        info = prepare(r,c)['internal']
        self.assertEqual(info['totals']['requested']['once']['estimated_contribution'], 5592)
        self.assertEqual(info['totals']['requested']['month']['price'], 0)
        self.assertEqual(info['unmatched_needs'], ['unsupported'])
        self.assertEqual(info['lines'][0]['proof_kind'], 'client')

    def test_invalid_basis_or_unsupported_proof(self):
        r, c = fixture()
        for basis in [None, 'gross', '', 'unknown']:
            self.assertEqual(prepare(r, dict(c,tax_basis=basis))['status'], 'hold')
        for proof, kind in [(None,'client'), ('story', None), ('story','unverified')]:
            c['items'][0].update(proof=proof,proof_kind=kind)
            self.assertEqual(prepare(r,c)['status'], 'hold')

    def test_customer_cli(self):
        import json
        import subprocess
        import sys
        import tempfile
        from pathlib import Path
        root = Path(__file__).resolve().parents[1] / 'sales-desk'
        def run(path):
            return subprocess.run([sys.executable,'-I','-B','offer.py',path,
                'examples/catalog.json','--customer'],cwd=root,capture_output=True,text=True)
        p = run('examples/request.json')
        self.assertEqual(p.returncode,0)
        result = json.loads(p.stdout)
        self.assertEqual(result['customer']['required'], ['ads'])
        self.assertEqual(result['customer']['options'], ['film'])
        self.assertEqual(result['tax_basis'], 'net_excluding_tax')
        self.assertNotIn('internal', result)
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)/'r.json'
            valid = (root / 'examples/request.json').read_text()
            path.write_text(valid.replace('{', '{"main":"shop",', 1))
            self.assertEqual(run(path).returncode,2)
            self.assertIsNone(json.loads(run(path).stdout)['customer'])
