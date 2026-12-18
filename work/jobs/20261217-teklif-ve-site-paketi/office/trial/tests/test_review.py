"""Counterexamples from the independent review of the isolated office."""
from unittest.mock import patch

from office_fixtures import DAY, UNTIL, OfficeCase, no_pricing

LATER = '2026-12-19'
AFTER = '2026-12-24'


class Review(OfficeCase):
    def sent(self):
        ref = self.expect('offer', 'checked_facts')['ref']
        self.record['events'].extend([
            dict(id='check', kind='checked', ref=ref, day=DAY),
            dict(id='send', kind='sent', ref=ref, day=DAY, receipt='receipt')])
        return ref

    def choose(self, ref, items, day=LATER):
        self.record.update(as_of=day)
        self.record['events'].append(dict(id='pick', day=day, kind='choice',
                                          ref=ref, receipt='receipt', items=items))

    def test_trial_language_is_resolved_before_calculation(self):
        self.bind_message(language='zz')
        self.record['language'] = 'zz'
        with no_pricing():
            self.expect('clarify', 'confirm_language')

    def test_catalogue_diagnosis_before_absent_capability(self):
        self.scope.update(main='unlisted', reference='na')
        with no_pricing(allow_preparation=True):
            self.expect('gap', 'not_in_portfolio')
            for bad in ('not-a-list', [dict(self.item('shop'), cost=False)],
                        [dict(self.item('shop'), includes=['shop'])]):
                with self.subTest(items=bad), patch.dict(self.catalog, items=bad):
                    self.bind_data()
                    self.expect('hold', 'commercial_check')

    def test_private_entry_decisions_never_price_or_show_a_draft(self):
        with no_pricing(allow_preparation=True):
            with patch.dict(self.scope, gap='office', ask='shop'):
                reply = self.expect('consult', 'office_question')
                self.assertEqual(reply['internal']['ask'], 'shop')
            with patch.dict(self.terms, policy=False):
                self.expect('ceo', 'price_exception')
            with patch.dict(self.scope, main='not-listed', reference='na'):
                self.expect('gap', 'not_in_portfolio')

    def test_support_takes_priority_over_unrelated_history(self):
        self.sent()
        with no_pricing():
            for intent, decision, reason in [('support', 'support', 'existing_account'),
                                              ('order', 'order', 'store'),
                                              ('negotiation', 'next', 'verify_terms')]:
                with self.subTest(intent=intent), patch.dict(self.record, intent=intent):
                    self.expect(decision, reason)
            self.record['intent'] = 'price'
            self.expect('hold', 'history_conflict')

    def test_film_requested_suggested_declined_or_already_supplied(self):
        self.terms['renewal'] = 'none'
        for status in ('requested', 'optional', 'supplied', 'declined'):
            with self.subTest(status=status):
                self.scope.update(requested=[], supplied=[], declined=[], extras=status != 'requested')
                if status != 'optional':
                    self.scope[status] = ['film']
                buyer = self.expect('offer', 'checked_facts')['customer']
                self.assertEqual(buyer['requested'], ['film'] if status == 'requested' else [])
                self.assertEqual(buyer['options'], ['film'] if status == 'optional' else [])
                included = status in ('requested', 'optional')
                self.assertEqual(buyer['totals']['requested']['once'], 390000 if status == 'requested' else 310000)
                self.assertEqual(buyer['totals']['with_options']['once'], 390000 if included else 310000)
                self.assertEqual(any(p['item'] == 'film' for p in buyer['proof']), included)

    def test_essential_photos_cannot_be_detached(self):
        self.scope.update(requested=['photos'], supplied=[], extras=False, needs=[],
                          conditions=['missing-product-images'])
        self.terms['renewal'] = 'none'
        # An explicit independent request cannot also stand in for an unnamed dependency.
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'unresolved_requirement')
        self.scope.update(requested=[], required=[{'id': 'photos', 'for': 'shop'}])
        ref = self.sent()
        self.choose(ref, ['shop'])
        self.expect('hold', 'history_conflict')
        self.record['events'][-1]['items'].append('photos')
        selected = self.expect('selected', 'buyer_choice')
        self.assertEqual(selected['internal']['selected_totals'], dict(once=375000, month=0))

    def test_unreviewed_scope_never_inherits_wording(self):
        with no_pricing(allow_preparation=True):
            for key, title in [('shop', 'Five styles without payment at checkout'),
                               ('film', 'A single poster without video')]:
                with self.subTest(item=key), patch.dict(self.item(key), title=title):
                    self.bind_data()
                    self.expect('hold', 'commercial_check')
            self.scope.update(main='guide', requested=[], required=[{'id': 'rights', 'for': 'guide'}],
                              reference='na', extras=False, conditions=['team-rights'])
            self.terms['renewal'] = 'none'
            self.item('rights')['title'] = 'Licence for five named readers only'
            self.bind_data()
            self.expect('hold', 'commercial_check')

    def test_expired_evidence_cannot_shorten_the_sellers_offer(self):
        self.record['proof'][1]['until'] = DAY
        ref = self.sent()
        self.choose(ref, ['shop'])
        buyer = self.expect('selected', 'buyer_choice')['customer']
        self.assertEqual(buyer['terms']['until'], UNTIL)
        self.assertEqual([p['id'] for p in buyer['proof']], ['shoe-demo'])
        self.record['events'][-1]['items'].append('film')
        buyer = self.expect('selected', 'buyer_choice')['customer']
        self.assertEqual([p['id'] for p in buyer['proof']], ['shoe-demo'])
        self.assertNotIn('Film concept', buyer['draft'])
        self.assertEqual(buyer['totals']['requested'], dict(once=390000, month=0))

    def test_followed_event_keeps_its_own_window(self):
        ref = self.sent()
        window = dict(permitted=True, useful=True, due=DAY, until=LATER)
        event = dict(id='reminder', kind='followed', ref=ref, day=LATER,
                     receipt='receipt', window=window)
        self.record['events'].append(event)
        self.record.update(as_of=LATER, follow_up=None)
        self.expect('wait', 'followed')
        self.choose(ref, ['shop'])
        chosen = self.expect('selected', 'buyer_choice')['ref']
        self.record['events'].extend([
            dict(id='signature', day=LATER, kind='signed', ref=chosen, receipt='receipt',
                 company='demo', client='sample', contact='contact-one', verified=True, deal='deal'),
            dict(id='handoff', day=AFTER, kind='assigned', ref=chosen, receipt='receipt',
                 owner='account', deal='deal')])
        self.record['as_of'] = AFTER
        self.expect('transferred', 'assigned')
        self.record['follow_up'] = dict(window, due=AFTER, until=AFTER)
        self.expect('transferred', 'assigned')
        for change in (dict(permitted=False), dict(useful=False), dict(until=DAY)):
            with patch.dict(window, change):
                self.expect('hold', 'history_conflict')
        with patch.dict(window, useful=1):
            self.invalid()

    def test_confirmed_store_scope_is_not_the_reply_language(self):
        self.scope.update(details={'shop': {'styles': 8, 'language': 'de'}})
        offer = self.expect('offer', 'checked_facts')
        self.assertRegex(offer['customer']['draft'], r'\b8\b')
        self.assertIn('German', offer['customer']['draft'])
        ref = self.sent()
        self.choose(ref, ['shop'])
        selected = self.expect('selected', 'buyer_choice')
        self.assertRegex(selected['customer']['draft'], r'\b8\b')
        self.assertIn('German', selected['customer']['draft'])
        self.scope['details']['shop']['styles'] = 7
        self.expect('hold', 'history_conflict')
        self.record['events'].clear()
        with no_pricing(allow_preparation=True):
            for count in (21, 100):
                self.scope['details']['shop']['styles'] = count
                self.expect('hold', 'commercial_check')
        for change in (dict(styles=True), dict(styles=0), dict(language='de-DE'),
                       dict(styles=8, extra='unverified')):
            with patch.dict(self.scope['details']['shop'], change):
                self.invalid()

    def test_named_readers_have_an_enforced_limit(self):
        self.scope.update(main='guide', requested=[], reference='na', needs=[], extras=False,
                          conditions=['team-rights'], required=[{'id': 'rights', 'for': 'guide'}],
                          details={'guide': {'readers': 9}})
        self.terms['renewal'] = 'none'
        for language in ('en', 'tr', 'de', 'fr', 'es', 'ar'):
            self.bind_message(language=language)
            self.record['language'] = language
            buyer = self.expect('offer', 'checked_facts')['customer']
            self.assertRegex(buyer['draft'], r'(?<![0-9])9(?![0-9])')
            self.assertEqual(buyer['totals']['requested']['once'], 18000)
            self.item('guide')['includes'] = ['rights']
            self.bind_data()
            bundled = self.expect('offer', 'checked_facts')['customer']
            self.assertEqual([x['id'] for x in bundled['lines']], ['guide'])
            self.assertEqual(bundled['totals']['requested']['once'], 4000)
            self.item('guide')['includes'] = []
            self.bind_data()
        self.scope['details']['guide']['readers'] = 19
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'commercial_check')
            self.scope.update(conditions=[], required=[], details={'guide': {'readers': 9}})
            self.expect('hold', 'unresolved_requirement')

    def test_one_missing_source_cannot_validate_another(self):
        self.scope['details'] = {'guide': {'readers': 1}}
        self.invalid()
        self.scope['details'] = {'shop': {'styles': 20, 'language': 'de'}}
        self.expect('offer', 'checked_facts')
        self.scope['details']['shop']['language'] = 'zz'
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'commercial_check')

    def test_explicit_licence_inside_guide_is_preserved_once(self):
        self.scope.update(main='guide', requested=['rights'], required=[], reference='na',
                          needs=[], extras=False, conditions=['team-rights'],
                          details={'guide': {'readers': 9}})
        self.terms['renewal'] = 'none'
        with no_pricing(allow_preparation=True):
            self.expect('hold', 'unresolved_requirement')
        self.item('guide')['includes'] = ['rights']
        self.bind_data()
        self.choose(self.sent(), ['guide'])
        buyer = self.expect('selected', 'buyer_choice')['customer']
        self.assertEqual(buyer['requested'], ['rights'])
        self.assertEqual(buyer['lines'], [dict(id='guide', price=4000, period='once', includes=['rights'])])
        self.assertEqual(buyer['totals']['requested'], dict(once=4000, month=0))
        self.record['events'][-1]['items'].append('rights')
        self.expect('hold', 'history_conflict')

    def test_choice_preserves_only_the_corresponding_confirmed_scope(self):
        import commercial
        details = {'shop': {'styles': 8, 'language': 'de'}, 'guide': {'readers': 9}}
        self.scope.update(details=details, requested=['guide'], required=[{'id': 'rights', 'for': 'guide'}],
                          needs=[], extras=False, conditions=['team-rights'])
        self.terms['renewal'] = 'none'
        original = self.expect('offer', 'checked_facts')['customer']
        self.assertNotIn('details', original)
        self.assertIsNone(commercial.select(original, ['shop'], 'en'))
        changed = dict(details, shop={'styles': 6, 'language': 'de'})
        self.assertIsNone(commercial.select(original, ['shop'], 'en', details=changed))
        selected = commercial.select(original, ['shop'], 'en', details=details)
        self.assertEqual(selected['required'], [])
        self.assertEqual(selected['requested'], [])
        self.assertRegex(selected['draft'], r'\b8\b')
        self.assertNotRegex(selected['draft'], r'\b9\b')
        self.assertNotIn('guide', selected['draft'].lower())
        self.assertEqual(selected['totals']['requested'], dict(once=310000, month=0))

    def test_future_line_is_isolated_until_its_wording_is_checked(self):
        before = self.expect('offer', 'checked_facts')
        self.directory['rows'].append(dict(self.row('site'), id='future', tags=['archive']))
        self.catalog['items'].append(dict(self.item('site'), id='future', triggers=['archive'],
                                          title='A service outside this enquiry'))
        self.bind_data()
        after = self.expect('offer', 'checked_facts')
        self.assertEqual(after['customer'], before['customer'])
        self.assertNotEqual(after['ref'], before['ref'])
        with no_pricing(allow_preparation=True):
            self.scope['requested'].append('future')
            self.expect('hold', 'commercial_check')
            self.scope['requested'].pop()
            self.item('shop')['includes'].append('future')
            self.bind_data()
            self.expect('hold', 'commercial_check')
            self.item('shop')['includes'].clear()
            self.item('future')['cost'] = -1
            self.bind_data()
            self.expect('hold', 'commercial_check')
