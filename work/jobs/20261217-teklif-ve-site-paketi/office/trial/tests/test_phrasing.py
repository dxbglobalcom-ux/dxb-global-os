"""Checked drafts. Assert facts, not the editor's exact sentences."""
from copy import deepcopy
from unittest.mock import patch

from office_fixtures import OfficeCase, UNTIL

LANGUAGES = ('en', 'tr', 'de', 'fr', 'es', 'ar')


class Draft(OfficeCase):
    def setUp(self):
        super().setUp()
        self.offer = dict(
            kind='offer', currency='EUR', tax_basis='net_excluding_tax', main='shop',
            requested=[], required=[], supplied=['photos'], declined=['care'], options=['film', 'ads'],
            lines=[dict(id='shop', period='once', price=310001, includes=[]),
                   dict(id='film', period='once', price=80003, includes=[]),
                   dict(id='ads', period='month', price=42002, includes=[])],
            totals=dict(requested=dict(once=310001, month=0), with_options=dict(once=390004, month=42002)),
            option_totals=dict(film=dict(once=390004, month=0), ads=dict(once=310001, month=42002)),
            proof=[dict(item='shop', id='shoe-demo', kind='demo'),
                   dict(item='film', id='film-demo', kind='concept')],
            terms={k: v for k, v in self.terms.items() if k not in ('policy', 'capacity')})

    def test_six_locales_exact_cents_and_terms(self):
        import phrasing
        drafts = set()
        for language in LANGUAGES:
            with self.subTest(language=language):
                before = deepcopy(self.offer)
                draft = phrasing.render(self.offer, language)
                self.assertEqual(self.offer, before)
                self.assertIsInstance(draft, str)
                self.assertIn('EUR', draft)
                for amount in ('3100[.,٫]01', '800[.,٫]03', '420[.,٫]02', '3900[.,٫]04'):
                    self.assertRegex(draft, amount)
                self.assertNotRegex(draft, r'https?://|www\.|[٠-٩]|4320[.,٫]06')
                for term in ('demo', UNTIL, '13', '7', '2'):
                    self.assertIn(term, draft)
                drafts.add(draft)
                price = phrasing.render(dict(self.offer, kind='price', terms=None), language)
                self.assertIsInstance(price, str)
                self.assertNotIn(UNTIL, price)
                self.assertNotIn('13', price)
                self.assertNotEqual(draft, price)
                without_proof = phrasing.render(dict(self.offer, proof=[]), language)
                self.assertIsInstance(without_proof, str)
                self.assertNotEqual(draft, without_proof)
        self.assertEqual(len(drafts), len(LANGUAGES))

    def test_english_draft_covers_real_terms(self):
        import phrasing
        text = phrasing.render(self.offer, 'en').lower()
        for concept in ('tax|vat', 'media|ad spend', 'material', 'scope', 'fee', 'month',
                        'revis|change', 'accept|review', 'renew', 'pay|payment', 'concept', 'demo'):
            self.assertRegex(text, concept)
        price = phrasing.render(dict(self.offer, kind='price', terms=None), 'en').lower()
        self.assertNotRegex(price, r'payment (?:is )?due\b|(?:pay|payment(?: is)?) (?:on|upon) delivery|'
                                  r'delivery in [0-9]|[0-9]+ working days')
        self.assertRegex(price, 'media|ad spend')
        self.assertRegex(price, 'tax|vat')

    def test_inconsistent_or_uncontrolled_fields_never_render(self):
        import phrasing
        self.assertIsNone(phrasing.render(self.offer, 'zz'))
        for target, fields in [
            (self.offer, dict(terms=None)), (self.offer, dict(kind='price')),
            (self.offer, dict(draft='unchecked')), (self.offer, dict(currency='USD')),
            (self.offer, dict(tax_basis='gross')), (self.offer, dict(supplied=['invented'])),
            (self.offer, dict(declined=['shop'])), (self.offer, dict(options=['ads'])),
            (self.offer, dict(option_totals={})), (self.offer['lines'][0], dict(period='year')),
            (self.offer['lines'][0], dict(price=True)), (self.offer['lines'][0], dict(includes=['unknown'])),
            (self.offer['totals']['requested'], dict(once=310002)),
            (self.offer['totals']['with_options'], dict(once=432006, month=0)),
            (self.offer['option_totals']['film'], dict(month=42002)),
            (self.offer['terms'], dict(renewal='none')), (self.offer['terms'], dict(payment='advance')),
            (self.offer['terms']['standard'], dict(prerequisites=['free-text'])),
            (self.offer['proof'][0], dict(kind='client')), (self.offer['proof'][0], dict(id='arbitrary')),
        ]:
            with self.subTest(fields=fields), patch.dict(target, fields):
                self.assertIsNone(phrasing.render(self.offer, 'en'))


class CustomerLanguage(OfficeCase):
    def test_all_eleven_examples_in_each_language_without_raw_titles(self):
        self.scope.update(requested=[x['id'] for x in self.catalog['items'] if x['id'] != 'shop'],
                          extras=False, needs=[], supplied=[], declined=[])
        for item in self.catalog['items']:
            item['title'] = 'PrivatePlaceholder'
        self.bind_data()
        self.terms['standard'].update(exclusions=['external-fees', 'hosting', 'media-spend'],
                                       prerequisites=['rights-confirmed', 'scope-confirmed'],
                                       buyer_inputs=['materials', 'feedback'])
        for language in LANGUAGES:
            with self.subTest(language=language):
                self.bind_message(language=language)
                self.record['language'] = language
                customer = self.expect('offer', 'checked_facts')['customer']
                self.assertEqual(len(customer['lines']), 11)
                self.assertNotIn('PrivatePlaceholder', str(customer))
                self.assertIn('EUR', customer['draft'])

    def test_proof_and_factual_answer(self):
        offer = self.expect('offer', 'checked_facts')
        self.record['proof'] = []
        without = self.expect('offer', 'checked_facts')
        self.assertNotEqual(offer['customer']['draft'], without['customer']['draft'])
        self.assertNotEqual(offer['ref'], without['ref'])
        self.record['intent'] = 'price'
        price = self.expect('price', 'checked_facts')['customer']
        self.assertIsNone(price['terms'])
        self.assertNotIn(UNTIL, price['draft'])
        self.assertEqual(price['totals'], offer['customer']['totals'])

    def test_no_draft_for_future_capability_without_translation(self):
        self.directory['rows'].append(dict(self.row('shop'), id='future', tags=['future-tag']))
        self.catalog['items'].append(dict(self.item('site'), id='future', title='Unreviewed'))
        self.scope.update(requested=['ads', 'future'])
        self.bind_data()
        self.expect('hold', 'commercial_check')
