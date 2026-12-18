"""Fictional H7 proposals, private discovery and the exact options a buyer saw."""
from unittest.mock import patch

from office_fixtures import DAY, OfficeCase, digest, no_pricing, offer_ref


class BuyerChoice(OfficeCase):
    def choose(self, ref, *items):
        self.record['events'] = [
            dict(id='checked', kind='checked', ref=ref, day=DAY),
            dict(id='sent', kind='sent', ref=ref, day=DAY, receipt='delivery'),
            dict(id='choice', kind='choice', ref=ref, day=DAY, receipt='delivery', items=list(items)),
        ]

    def sign(self, ref):
        self.record['events'].append(dict(
            id='signed', kind='signed', ref=ref, day=DAY, receipt='delivery', deal='deal',
            client='sample', contact='contact-one', company='demo', verified=True))

    def transfer(self, ref):
        self.record['events'].append(dict(
            id='assigned', kind='assigned', ref=ref, day=DAY, receipt='delivery',
            deal='deal', owner='account'))


class IssuedOffers(BuyerChoice):
    # Captured with H7 at 1640f48d. Both offered film and dub. Neither offered search.
    CAMPAIGN = '4854dc26faa42b61619a9fd2ac3c3ef0cf215b82b7fe380bc30b59b85e2d444f'
    CAMPAIGN_CHOICE = 'e1fce1249894f669f587fc4d3d75cabce3715755bfddf9c4ad9c839c636d3282'
    STORE = 'aa0c438ef2df7d836bfeb25eeb88935122afb89e47764d41bfd2457621620732'
    STORE_CHOICE = '6692fba498e48cd65e2a06a63d5c5b7df05e67128a9210d649cc879f7368e310'

    def setUp(self):
        super().setUp()
        self.bind_message(body='Quote a store and campaign. Consider a film, narration and search.')
        self.scope['needs'] = ['launch-video', 'local-voice', 'ongoing-search']

    def check_history(self, issued, choice):
        self.choose(issued, 'shop', 'dub')
        result = self.expect('selected', 'buyer_choice')
        self.assertEqual(result['ref'], choice)
        self.assertEqual(result['internal']['selection_ref'], choice)
        self.assertEqual(result['internal']['selected_totals'], dict(once=334000, month=0))
        self.assertEqual([x['id'] for x in result['customer']['lines']], ['shop', 'dub'])
        self.sign(choice)
        self.expect('handover', 'signed')
        self.transfer(choice)
        self.record['as_of'] = '2027-01-03'
        self.expect('transferred', 'assigned')

    def test_original_selection_signature_and_assignment_survive(self):
        self.check_history(self.CAMPAIGN, self.CAMPAIGN_CHOICE)

    def test_omitted_monthly_option_cannot_retroactively_require_renewal(self):
        self.bind_message(body='Quote a store. Consider a film, narration and search.')
        self.scope['requested'] = []
        self.terms['renewal'] = 'none'
        # No historical fallback on a new quote with missing renewal terms.
        self.expect('hold', 'commercial_check')
        self.check_history(self.STORE, self.STORE_CHOICE)

    def test_new_and_earlier_refs_cannot_share_choices_or_signatures(self):
        quote = self.expect('offer', 'checked_facts')
        self.assertEqual(quote['customer']['options'], ['film', 'dub', 'search'])
        current = offer_ref(self.record, quote['customer'])
        self.assertEqual(quote['ref'], current)
        self.assertNotEqual(current, self.CAMPAIGN)
        self.choose(current, 'shop', 'search')
        selected = self.expect('selected', 'buyer_choice')
        self.assertEqual(selected['internal']['selected_totals'], dict(once=310000, month=46000))
        self.sign(selected['ref'])
        self.expect('handover', 'signed')
        self.choose(self.CAMPAIGN, 'shop', 'search')
        self.expect('hold', 'history_conflict')
        self.choose(current, 'shop', 'dub')
        new_choice = self.expect('selected', 'buyer_choice')['ref']
        self.assertNotEqual(new_choice, self.CAMPAIGN_CHOICE)
        self.sign(self.CAMPAIGN_CHOICE)
        self.expect('hold', 'history_conflict')
        self.choose(self.CAMPAIGN, 'shop', 'dub')
        self.sign(new_choice)
        self.expect('hold', 'history_conflict')

    def test_earlier_ref_still_requires_exact_evidence_and_permissions(self):
        self.choose(self.CAMPAIGN, 'shop', 'dub')
        self.sign(self.CAMPAIGN_CHOICE)
        self.record['as_of'] = '2026-12-24'
        checked, sent, choice, signed = self.record['events']
        for target, change in [
            (checked, dict(ref='a' * 64)), (checked, dict(day='2026-11-30')),
            (sent, dict(receipt='other')), (choice, dict(items=['shop'])),
            (signed, dict(ref='b' * 64)), (signed, dict(day='2026-12-24')),
            (signed, dict(verified=False)), (signed, dict(contact='other')),
            (self.record, dict(client='other')), (self.terms, dict(version=2)),
            (self.record['proof'][0], dict(permitted=False)),
            (self.scope, dict(proposed=['film', 'dub'])),
        ]:
            with self.subTest(change=change), patch.dict(target, change):
                self.expect('hold', 'history_conflict')
        with patch.dict(self.record, binding='c' * 64):
            self.expect('hold', 'history_other_message')
        with patch.dict(self.record, contact_allowed=False):
            self.expect('stop', 'contact_stopped')
        with patch.dict(self.record, authorized=False):
            self.expect('hold', 'unauthorized')
        self.expect('handover', 'signed')


class PrivateDiscovery(OfficeCase):
    def setUp(self):
        super().setUp()
        # This local service has a valid price but no reviewed customer wording.
        self.directory['rows'].append(dict(self.row('site'), id='archive', tags=['launch-video']))
        self.catalog['items'].append(dict(self.item('site'), id='archive', triggers=['launch-video'],
                                          title='Private archiving service'))
        self.scope['needs'] += ['missed-calls', 'hosted-office', 'sponsor-placement']
        self.bind_data()

    def check_private(self, options):
        result = self.expect('offer', 'checked_facts')
        discovery = result['internal']['discovery']
        self.assertIn('archive', discovery['candidates'])
        self.assertIn('reception', discovery['candidates'])  # Missing price.
        self.assertIn('office', discovery['held'])
        self.assertNotIn('sponsor', str(discovery))
        self.assertNotIn('publisher', str(result))
        customer = result['customer']
        self.assertEqual(customer['options'], options)
        self.assertEqual([x['id'] for x in customer['lines']], ['shop', 'ads', *options])
        for private in ('archive', 'Private archiving', 'reception', 'hosted-office', 'sponsor'):
            self.assertNotIn(private, str(customer))

    def test_unreviewed_match_does_not_hide_a_supported_offer(self):
        self.check_private(['film'])

    def test_unreviewed_bundle_content_keeps_only_the_bundle_private(self):
        self.item('film')['includes'] = ['archive']
        self.scope['needs'].append('local-voice')
        self.bind_data()
        self.check_private(['dub'])

    def test_unreviewed_work_or_corrupt_rows_cannot_be_priced(self):
        for change in (dict(requested=['archive']), dict(required=[{'id': 'archive', 'for': 'shop'}]),
                       dict(proposed=['archive']), dict(proposed=['film', 'archive'])):
            with self.subTest(change=change), patch.dict(self.scope, change), no_pricing(allow_preparation=True):
                self.expect('hold', 'commercial_check')
        self.item('film')['includes'] = ['archive']
        self.bind_data()
        with no_pricing(allow_preparation=True):
            with patch.dict(self.scope, proposed=['film']):
                self.expect('hold', 'commercial_check')
            with patch.dict(self.scope, requested=['film']):
                self.expect('hold', 'commercial_check')
            self.item('archive')['cost'] = -1
            self.bind_data()
            self.expect('hold', 'commercial_check')


class Proposals(BuyerChoice):
    def setUp(self):
        super().setUp()
        self.item('dub')['triggers'] = self.row('dub')['tags'] = ['launch-video']
        self.bind_data()

    def test_exact_automatic_offer_survives_without_choosing_for_a_new_buyer(self):
        # The unbounded automatic worksheet at d7456438 exposed both matches.
        self.scope['needs'].append('ongoing-search')
        issued = 'f1452d22c971ade767aa5a459e2287014291d6bf9303ae99ae3818e4b7930316'
        self.choose(issued, 'shop', 'search')
        selected = self.expect('selected', 'buyer_choice')
        self.assertEqual(selected['customer']['totals']['requested'], dict(once=310000, month=46000))
        self.record['events'].clear()
        self.expect('hold', 'commercial_check')

    def test_two_matching_options_cannot_be_chosen_by_bundle_order(self):
        self.item('dub')['includes'] = ['film']
        self.bind_data()
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'commercial_check')
        for choice in ('film', 'dub'):
            with patch.dict(self.scope, proposed=[choice]):
                self.assertEqual(self.expect('offer', 'checked_facts')['customer']['options'], [choice])
        with patch.dict(self.scope, proposed=['dub', 'film']):
            self.expect('hold', 'commercial_check')
        issued = '01f5b30469def5834a4ed85882a23c2d2251a35adfa675604713c45698b9db8b'
        self.choose(issued, 'shop', 'dub')
        self.expect('selected', 'buyer_choice')
        self.choose(issued, 'shop', 'film')
        self.expect('hold', 'history_conflict')

    def test_one_need_cannot_choose_between_two_services(self):
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'commercial_check')
        self.row('dub')['ready'] = False
        self.bind_data()
        self.assertEqual(self.expect('offer', 'checked_facts')['customer']['options'], ['film'])

    def test_invalid_proposal_shape_stops_at_entry(self):
        for bad in (None, 'film', {}, [1], ['Film'], ['bad value'], ['film', 'film']):
            with self.subTest(bad=bad), patch.dict(self.scope, proposed=bad), no_pricing():
                self.invalid()

    def test_only_justified_available_choices_can_reach_pricing(self):
        self.scope['needs'] += ['missing-product-images', 'ongoing-care', 'paid-campaign',
                                'missed-calls', 'hosted-office', 'sponsor-placement']
        for code in ('unknown', 'shop', 'ads', 'photos', 'care', 'search', 'reception', 'office', 'sponsor'):
            with self.subTest(code=code), patch.dict(self.scope, proposed=['film', code]), \
                    no_pricing(allow_preparation=True):
                self.expect('hold', 'commercial_check')
        self.scope['proposed'] = ['dub']
        for target, change in [(self.scope, dict(extras=False)), (self.row('dub'), dict(ready=False)),
                               (self.item('dub'), dict(available=False)),
                               (self.item('dub'), dict(triggers=['other'])),
                               (self.item('dub'), dict(includes=['photos']))]:
            with self.subTest(change=change), patch.dict(target, change), no_pricing(allow_preparation=True):
                self.bind_data()
                self.expect('hold', 'commercial_check')

    def test_deferral_preserves_requests_and_prerequisites_without_inventing_refusals(self):
        self.scope.update(proposed=[], requested=['ads', 'guide'], conditions=['team-rights'],
                          required=[{'id': 'rights', 'for': 'guide'}])
        for extras in (True, False):
            with self.subTest(extras=extras):
                self.scope['extras'] = extras
                buyer = self.expect('offer', 'checked_facts')['customer']
                self.assertEqual(buyer['options'], [])
                self.assertEqual(buyer['declined'], ['care'])
                self.assertEqual(buyer['requested'], ['ads', 'guide'])
                self.assertEqual(buyer['required'], [{'id': 'rights', 'for': 'guide'}])
                self.assertEqual(buyer['totals']['with_options'], dict(once=328000, month=42000))

    def test_proposed_subset_and_shared_signal_keep_need_then_id_order(self):
        self.scope.update(needs=['ongoing-search', 'launch-video'])
        for proposed, options, once, month in [
            ([], [], 310000, 42000), (['dub'], ['dub'], 334000, 42000),
            (['film'], ['film'], 390000, 42000),
            (['film', 'search', 'dub'], ['search', 'dub', 'film'], 414000, 88000),
        ]:
            with self.subTest(proposed=proposed):
                self.scope['proposed'] = proposed
                buyer = self.expect('offer', 'checked_facts')['customer']
                self.assertEqual(buyer['options'], options)
                self.assertEqual(buyer['declined'], ['care'])
                self.assertEqual(buyer['supplied'], ['photos'])
                self.assertEqual(buyer['totals']['with_options'], dict(once=once, month=month))
                self.assertEqual(set(buyer['option_totals']), set(options))
                self.assertEqual('Product film' in buyer['draft'], 'film' in options)
                self.assertEqual('German narration' in buyer['draft'], 'dub' in options)
                self.assertNotIn('proposed', buyer)

    def test_receipt_and_signature_cannot_move_to_another_proposal(self):
        self.scope['proposed'] = ['film']
        first = self.expect('offer', 'checked_facts')
        self.choose(first['ref'], 'shop', 'dub')
        self.expect('hold', 'history_conflict')
        self.choose(first['ref'], 'shop')
        old = self.expect('selected', 'buyer_choice')['ref']
        self.scope['proposed'] = ['dub']
        self.expect('hold', 'history_conflict')
        self.record['events'].clear()
        second = self.expect('offer', 'checked_facts')
        self.assertNotEqual(first['ref'], second['ref'])
        self.choose(second['ref'], 'shop')
        with patch.dict(self.record['events'][-1], receipt='other'):
            self.expect('hold', 'history_conflict')
        result = self.expect('selected', 'buyer_choice')
        expected = digest([second['ref'], 'delivery', ['shop'], result['customer']])
        self.assertEqual(result['ref'], expected)
        self.sign(old)
        self.expect('hold', 'history_conflict')
        self.record['events'].pop()
        self.sign(expected)
        self.expect('handover', 'signed')
