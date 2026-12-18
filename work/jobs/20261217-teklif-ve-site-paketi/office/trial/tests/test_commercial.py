"""Portfolio discovery, controlled conditions, exact cents and buyer choices."""
from copy import deepcopy
import json
from unittest.mock import patch

from office_fixtures import DAY, OfficeCase, no_pricing


class CommercialCase(OfficeCase):
    def prepare(self, decision='offer', reason='checked_facts'):
        import commercial
        result = commercial.prepare(self.record, self.directory, self.catalog)
        self.assertEqual((result['decision'], result['reason']), (decision, reason))
        if decision not in ('offer', 'price'):
            self.assertIsNone(result['customer'])
        return result

    def hold(self):
        self.prepare('hold', 'commercial_check')


class Discovery(CommercialCase):
    def test_decide_before_pricing(self):
        with no_pricing(allow_preparation=True):
            for slot in ('main', 'requested', 'required'):
                for code in ('unlisted', 'bags', 'office', 'course', 'reception'):
                    fields = {'main': code, 'requested': [code], 'required': [{'id': code, 'for': 'shop'}]}
                    with self.subTest(slot=slot, code=code), patch.dict(self.scope, {slot: fields[slot]}):
                        if slot == 'main':
                            self.scope['reference'] = 'na'
                        if code == 'unlisted':
                            self.prepare('gap', 'not_in_portfolio')
                        else:
                            self.hold()

    def test_only_one_material_consultation(self):
        with no_pricing(allow_preparation=True):
            self.scope.update(gap='office', ask='ads')
            result = self.prepare('consult', 'office_question')
            self.assertEqual(result['internal']['ask'], 'ads')
            self.row('ads')['ready'] = False
            self.bind_data()
            self.hold()

    def test_integrity_of_both_sources(self):
        for doc in (self.directory, self.catalog):
            with patch.dict(doc, valid_until='2026-12-30'):
                self.hold()
        for doc, key, value in [
            (self.directory, 'source', 'live'), (self.directory, 'valid_from', '2026-12-19'),
            (self.directory, 'valid_until', '2026-12-17'), (self.directory, 'extra', True),
            (self.directory, 'rows', self.directory['rows']+[self.row('shop')]),
            (self.row('shop'), 'ready', 1), (self.row('shop'), 'markets', ['DE', 'DE']),
            (self.row('shop'), 'tags', ['a', 'a']), (self.row('shop'), 'seller', 'other'),
            (self.catalog, 'items', self.catalog['items']+[self.item('shop')]),
            (self.catalog, 'currency', 'USD'), (self.catalog, 'market', 'FR'),
            (self.catalog, 'tax_basis', 'gross'), (self.catalog, 'source', 'external'),
            (self.catalog, 'company', 'other'), (self.catalog, 'valid_until', '2026-12-17'),
        ]:
            with self.subTest(key=key), patch.dict(doc, {key: value}):
                self.bind_data()
                self.hold()

    def test_invalid_prices_and_availability(self):
        for key, values in [('price', [True, 1.5, 0, 10**12+1, 219999]),
                            ('cost', [-1, 310001, False]), ('floor', [-1, 310001, '0']),
                            ('available', [False, 1]), ('period', ['year']),
                            ('includes', [['shop'], ['imaginary'], ['film', 'film']])]:
            for value in values:
                with self.subTest(key=key, value=value), patch.dict(self.item('shop'), {key: value}):
                    self.bind_data()
                    self.hold()
        self.item('shop')['price'] = 10**12
        self.bind_data()
        self.assertEqual(self.prepare()['customer']['totals']['requested']['once'], 10**12)

    def test_cycles_and_shared_charge(self):
        self.scope.update(supplied=[], needs=[])
        self.item('shop')['includes'] = ['photos']
        self.item('photos')['includes'] = ['shop']
        self.bind_data()
        self.hold()
        self.item('photos')['includes'] = []
        self.item('ads')['includes'] = ['photos']
        self.bind_data()
        self.hold()

    def test_ranking_ties_exclusions_and_privacy(self):
        self.scope.update(needs=['bags', 'ongoing-search', 'launch-video', 'missing-product-images',
                                 'ongoing-care', 'paid-campaign', 'local-voice', 'unknown'])
        result = self.prepare()
        self.assertEqual(result['customer']['options'], ['search', 'film', 'dub'])
        self.assertNotIn('outlet-example', json.dumps(result))
        self.assertNotIn('bags', json.dumps(result['internal']['discovery']))
        self.assertIn('skipped', result['internal'])
        self.scope['needs'] = ['missing-product-images', 'ongoing-care', 'unknown']
        self.assertEqual(self.prepare()['customer']['options'], [])
        for code in ('film', 'dub'):
            self.item(code)['triggers'] = self.row(code)['tags'] = ['same']
        self.bind_data()
        self.scope.update(needs=['same'], proposed=['film', 'dub'])
        self.assertEqual(self.prepare()['customer']['options'], ['dub', 'film'])

    def test_disagreeing_trigger_never_offered(self):
        import commercial
        self.item('film')['triggers'] = ['different']
        self.bind_data()
        result = commercial.prepare(self.record, self.directory, self.catalog)
        if result['customer'] is not None:
            self.assertNotIn('film', result['customer']['options'])
        else:
            self.assertEqual(result['decision'], 'hold')

    def test_no_cap_on_explicit_requests(self):
        self.scope.update(requested=['film', 'ads', 'search'], extras=False)
        customer = self.prepare()['customer']
        self.assertEqual(customer['requested'], self.scope['requested'])
        self.assertEqual(customer['options'], [])
        self.assertEqual(customer['totals']['requested'], {'once': 390000, 'month': 88000})


class Requirements(CommercialCase):
    def setUp(self):
        super().setUp()
        self.bind_message(body='We need a guide for nine readers. Narration might help.')
        self.scope.update(main='guide', requested=[], required=[{'id': 'rights', 'for': 'guide'}],
                          conditions=['team-rights'], needs=['local-voice'], reference='na')
        self.terms['renewal'] = 'none'

    def test_essential_with_or_without_extras(self):
        for enabled in (False, True):
            with self.subTest(extras=enabled):
                self.scope['extras'] = enabled
                customer = self.prepare()['customer']
                self.assertEqual(customer['required'], self.scope['required'])
                self.assertEqual(customer['options'], ['dub'] if enabled else [])
                self.assertEqual(customer['totals']['requested'], {'once': 18000, 'month': 0})
                self.assertEqual(customer['totals']['with_options']['once'], 42000 if enabled else 18000)

    def test_missing_ambiguous_misplaced_or_only_in_needs(self):
        for fields in [
            dict(conditions=['unmatched']), dict(required=[]), dict(required=[], extras=False),
            dict(required=[], conditions=[], needs=['team-rights']),
            dict(required=[], conditions=[], needs=['team-rights'], extras=False),
            dict(requested=['film'], required=[{'id': 'rights', 'for': 'film'}]),
        ]:
            with self.subTest(fields=fields), patch.dict(self.scope, fields):
                self.prepare('hold', 'unresolved_requirement')
        self.row('film')['tags'] = self.item('film')['triggers'] = ['team-rights']
        self.bind_data()
        self.prepare('hold', 'unresolved_requirement')

    def test_included_rights_billed_once(self):
        import commercial
        self.item('guide')['includes'] = ['rights']
        self.bind_data()
        for requirement in (self.scope['required'], []):
            self.scope['required'] = requirement
            customer = self.prepare()['customer']
            lines = {x['id']: x for x in customer['lines']}
            self.assertEqual(lines['guide']['includes'], ['rights'])
            self.assertNotIn('rights', lines)
            self.assertEqual(customer['totals']['requested']['once'], 4000)
            self.assertIsNotNone(commercial.select(customer, ['guide'], 'en'))
            self.assertIsNone(commercial.select(customer, ['guide', 'rights'], 'en'))

    def test_no_orphan_or_lost_prerequisite(self):
        import commercial
        self.scope.update(main='film', requested=['guide'])
        customer = self.prepare()['customer']
        for items in (['film', 'guide'], ['film', 'rights'], ['guide', 'rights']):
            self.assertIsNone(commercial.select(customer, items, 'en'))
        base = commercial.select(customer, ['film'], 'en')
        self.assertEqual(base['required'], [])
        self.assertEqual(base['totals']['requested']['once'], 80000)
        full = commercial.select(customer, ['film', 'rights', 'guide'], 'en')
        self.assertEqual(full['required'], self.scope['required'])
        self.assertEqual(full['totals']['requested']['once'], 98000)


class Offer(CommercialCase):
    def test_terms_precede_calculation(self):
        with no_pricing(allow_preparation=True):
            with patch.dict(self.record, terms=None):
                self.hold()
            for fields in (dict(seller=None), dict(seller='other'), dict(capacity=False),
                           dict(until='2026-12-17'), dict(until='2027-01-01'),
                           dict(standard=None), dict(renewal='none')):
                with self.subTest(fields=fields), patch.dict(self.terms, fields):
                    self.hold()
            with patch.dict(self.terms['standard'], exclusions=['hosting']):
                self.hold()
            self.terms['policy'] = False
            self.prepare('ceo', 'price_exception')

    def test_dates_are_inclusive(self):
        self.directory.update(valid_from=DAY, valid_until=DAY)
        self.catalog.update(valid_until=DAY)
        self.terms.update(until=DAY)
        self.bind_data()
        self.prepare()

    def test_monthly_option_requires_renewal_and_exclusion(self):
        self.scope.update(requested=[], needs=['paid-campaign'])
        self.assertEqual(self.prepare()['customer']['options'], ['ads'])
        with patch.dict(self.terms, renewal='none'):
            self.hold()
        self.terms['standard']['exclusions'] = ['external-fees']
        self.hold()

    def test_public_allowlist_and_internal_economics(self):
        result = self.prepare()
        buyer = result['customer']
        self.assertEqual(set(buyer), set(('kind currency tax_basis main requested required supplied '
                                         'declined options lines totals option_totals proof terms draft').split()))
        self.assertEqual((buyer['kind'], buyer['currency'], buyer['tax_basis']),
                         ('offer', 'EUR', 'net_excluding_tax'))
        for key in ('main', 'requested', 'required', 'supplied', 'declined'):
            self.assertEqual(buyer[key], self.scope[key])
        self.assertEqual(buyer['terms'], {k: v for k, v in self.terms.items()
                                          if k not in ('policy', 'capacity')})
        self.assertEqual(buyer['options'], ['film'])
        self.assertCountEqual(buyer['lines'], [
            dict(id='shop', period='once', price=310000, includes=[]),
            dict(id='ads', period='month', price=42000, includes=[]),
            dict(id='film', period='once', price=80000, includes=[])])
        self.assertEqual(buyer['totals'], dict(requested=dict(once=310000, month=42000),
                                               with_options=dict(once=390000, month=42000)))
        self.assertEqual(buyer['option_totals'], {'film': dict(once=390000, month=42000)})
        private = result['internal']['totals']
        self.assertEqual(private['requested']['once'],
                         dict(price=310000, cost=145000, estimated_contribution=165000))
        self.assertEqual(private['with_options']['once'],
                         dict(price=390000, cost=186000, estimated_contribution=204000))
        self.assertEqual(private['requested']['month'],
                         dict(price=42000, cost=20500, estimated_contribution=21500))

    def test_proof_exact_match_and_permission(self):
        shop, film = self.record['proof']
        self.assertCountEqual(self.prepare()['customer']['proof'], [
            dict(item='shop', id='shoe-demo', kind='demo'), dict(item='film', id='film-demo', kind='concept')])
        self.record['proof'] = [shop]
        for field, value in [('company', 'other'), ('channel', 'platform'), ('client', 'other'),
                             ('item', 'site'), ('id', 'unknown'), ('kind', 'client'),
                             ('until', '2026-12-17'), ('permitted', False)]:
            with self.subTest(field=field), patch.dict(shop, {field: value}):
                self.assertEqual(self.prepare()['customer']['proof'], [])
        self.record['proof'] = [film]
        self.scope['extras'] = False
        self.assertEqual(self.prepare()['customer']['proof'], [])

    def test_no_proof_without_catalogue_match(self):
        self.item('shop').update(proof=None, proof_kind=None)
        self.bind_data()
        self.assertEqual(self.prepare()['customer']['proof'],
                         [dict(item='film', id='film-demo', kind='concept')])

    def test_fresh_selection_and_one_option(self):
        import commercial
        self.scope['needs'].append('ongoing-search')
        customer = self.prepare()['customer']
        before = deepcopy(customer)
        self.assertEqual(customer['option_totals'], dict(film=dict(once=390000, month=42000),
                                                        search=dict(once=310000, month=88000)))
        self.assertEqual(customer['totals']['with_options'], dict(once=390000, month=88000))
        chosen = commercial.select(customer, ['film', 'shop'], 'en')
        self.assertEqual(customer, before)
        self.assertEqual(chosen['kind'], 'selected')
        self.assertEqual(chosen['options'], [])
        self.assertEqual(chosen['option_totals'], {})
        self.assertEqual(chosen['requested'], ['film'])
        self.assertEqual(chosen['terms']['renewal'], 'none')
        self.assertEqual([x['id'] for x in chosen['lines'] if x['id'] != 'shop'], ['film'])
        self.assertEqual(chosen['totals'], dict(requested=dict(once=390000, month=0),
                                                with_options=dict(once=390000, month=0)))
        self.assertNotEqual(chosen['draft'], before['draft'])
        self.assertCountEqual(chosen['lines'], [
            dict(id='shop', period='once', price=310000, includes=[]),
            dict(id='film', period='once', price=80000, includes=[])])
        self.assertCountEqual(chosen['proof'], before['proof'])
        alternative = commercial.select(customer, ['shop', 'search'], 'en')
        self.assertCountEqual(alternative['lines'], [
            dict(id='shop', period='once', price=310000, includes=[]),
            dict(id='search', period='month', price=46000, includes=[])])
        self.assertEqual(alternative['totals'], dict(requested=dict(once=310000, month=46000),
                                                     with_options=dict(once=310000, month=46000)))
        self.assertEqual(alternative['terms']['renewal'], 'monthly-cancel-before-renewal')
        self.assertEqual(alternative['proof'], [dict(item='shop', id='shoe-demo', kind='demo')])
        self.assertEqual(customer, before)
        base = commercial.select(customer, ['shop'], 'en')
        self.assertEqual(base['proof'], [dict(item='shop', id='shoe-demo', kind='demo')])

    def test_late_options_and_prerequisite_survive_selection(self):
        import commercial
        self.scope.update(requested=['ads', 'guide'], conditions=['team-rights'],
                          required=[{'id': 'rights', 'for': 'guide'}],
                          needs=['launch-video', 'ongoing-search', 'local-voice',
                                 'missing-product-images', 'ongoing-care', 'paid-campaign'])
        customer = self.prepare()['customer']
        self.assertEqual(customer['options'], ['film', 'search', 'dub'])
        self.assertEqual(customer['totals'], dict(requested=dict(once=328000, month=42000),
                                                  with_options=dict(once=432000, month=88000)))
        self.assertEqual(customer['option_totals'], dict(film=dict(once=408000, month=42000),
                                                        search=dict(once=328000, month=88000),
                                                        dub=dict(once=352000, month=42000)))
        chosen = ['dub', 'shop', 'guide', 'search', 'rights']
        self.assertIsNone(commercial.select(customer, chosen[:-1], 'en'))
        selected = commercial.select(customer, chosen, 'en')
        self.assertEqual(selected['requested'], ['guide', 'search', 'dub'])
        self.assertEqual(selected['required'], self.scope['required'])
        self.assertEqual(selected['options'], [])
        self.assertEqual(selected['option_totals'], {})
        self.assertEqual(selected['totals'], dict(requested=dict(once=352000, month=46000),
                                                  with_options=dict(once=352000, month=46000)))
        self.assertEqual([p['item'] for p in selected['proof']], ['shop'])

    def test_reject_invalid_selection(self):
        import commercial
        customer = self.prepare()['customer']
        for items in ([], ['ads'], ['shop', 'shop'], ['shop', 'unknown'], ['shop', 'photos'],
                      ['shop', 'care'], 'shop', None, [True], [{}]):
            with self.subTest(items=items):
                self.assertIsNone(commercial.select(customer, items, 'en'))
        self.assertIsNone(commercial.select(customer, ['shop'], 'zz'))
