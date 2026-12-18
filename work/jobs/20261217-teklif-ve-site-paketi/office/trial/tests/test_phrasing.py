"""Checked drafts. Assert facts, not the editor's exact sentences."""
from copy import deepcopy
import re
from unittest.mock import patch

from office_fixtures import LANGUAGES, MONTHLY, OfficeCase, UNTIL, billed_amount, no_pricing

DAY_UNITS = dict(en='days', tr='gün', de='Tage', fr='jours', es='días', ar='الأيام')
REVISION_LABELS = dict(en='Revisions included', tr='Fiyata dahil düzeltme sayısı',
                       de='Enthaltene Korrekturen', fr='Nombre de révisions comprises',
                       es='Número de revisiones incluidas', ar='عدد التعديلات المشمولة')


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

    def check_terms(self, draft, language, *, until, delivery, days, revisions):
        self.assertEqual(re.findall(r'\b[0-9]{4}-[0-9]{2}-[0-9]{2}\b', draft), [until])
        revision_label = REVISION_LABELS[language]
        day_lines = [line for line in draft.splitlines() if DAY_UNITS[language] in line]
        review = [line for line in day_lines if revision_label in line]
        self.assertEqual(len(review), 1, draft)
        self.assertEqual(re.findall('[0-9]+', review[0]), [str(days), str(revisions)])
        self.assertTrue(review[0].endswith(f'{revision_label} · {revisions}'), review[0])
        self.assertIn([str(delivery)], [re.findall('[0-9]+', line) for line in day_lines])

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
                for item in before['lines']:
                    self.check_billed_line(draft, language, item)
                total = billed_amount(390004, 'once', language)
                monthly = billed_amount(42002, 'month', language)
                self.assertRegex(draft, rf'(?m) · {total} \+ {monthly}$')
                self.assertNotRegex(draft, r'https?://|www\.|[٠-٩]|4320[.,٫]06')
                self.assertIn('demo', draft)
                self.check_terms(draft, language, until=UNTIL, delivery=13, days=7, revisions=2)
                drafts.add(draft)
                price = phrasing.render(dict(self.offer, kind='price', terms=None), language)
                self.assertIsInstance(price, str)
                self.assertNotIn(UNTIL, price)
                self.assertNotIn('13', price)
                for item in before['lines']:
                    self.check_billed_line(price, language, item)
                self.assertNotEqual(draft, price)
                without_proof = phrasing.render(dict(self.offer, proof=[]), language)
                self.assertIsInstance(without_proof, str)
                self.assertNotEqual(draft, without_proof)
        self.assertEqual(len(drafts), len(LANGUAGES))

    def test_two_and_three_option_totals_use_the_right_quantity(self):
        import phrasing
        labels = {
            'en': ('Total with both additions', 'Total with all additions'),
            'tr': ('İki ek hizmetle birlikte toplam', 'Tüm ek hizmetlerle toplam'),
            'de': ('Gesamtpreis mit beiden Zusatzleistungen', 'Gesamtpreis mit allen Zusatzleistungen'),
            'fr': ('Total avec les deux options', 'Total avec toutes les options'),
            'es': ('Total con ambas opciones', 'Total con todas las opciones'),
            'ar': ('الإجمالي مع الإضافتين', 'الإجمالي مع جميع الإضافات'),
        }
        three = deepcopy(self.offer)
        three['options'].append('dub')
        three['lines'].append(dict(id='dub', period='once', price=24005, includes=[]))
        three['option_totals']['dub'] = dict(once=334006, month=0)
        three['totals']['with_options']['once'] = 414009
        for language in LANGUAGES:
            both, all_options = labels[language]
            for kind in ('offer', 'price'):
                with self.subTest(language=language, kind=kind):
                    terms = self.offer['terms'] if kind == 'offer' else None
                    pair = phrasing.render(dict(self.offer, kind=kind, terms=terms), language)
                    full = phrasing.render(dict(three, kind=kind, terms=terms), language)
                    for draft, label, once in [(pair, both, 390004), (full, all_options, 414009)]:
                        self.assertIsInstance(draft, str)
                        amount = billed_amount(once, 'once', language)
                        monthly = billed_amount(42002, 'month', language)
                        self.assertRegex(draft, rf'(?m)^{re.escape(label)} · {amount} \+ {monthly}$')
                    self.assertNotIn(both, full)
                    self.check_billed_line(full, language, three['lines'][-1])

    def test_revised_dates_and_review_terms_replace_previous_values(self):
        import phrasing
        self.offer['terms'].update(until='2026-12-29', delivery_days=16)
        self.offer['terms']['standard'].update(acceptance_days=14, revisions=3)
        for language in LANGUAGES:
            with self.subTest(language=language):
                self.check_terms(phrasing.render(self.offer, language), language,
                                 until='2026-12-29', delivery=16, days=14, revisions=3)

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
    def request_all(self):
        self.scope.update(requested=[x['id'] for x in self.catalog['items'] if x['id'] != 'shop'],
                          extras=False, needs=[], supplied=[], declined=[])
        self.terms['standard'].update(exclusions=['external-fees', 'hosting', 'media-spend'],
                                       prerequisites=['rights-confirmed', 'scope-confirmed'],
                                       buyer_inputs=['materials', 'feedback'])

    def test_all_eleven_examples_in_each_language_without_raw_titles(self):
        self.request_all()
        for item in self.catalog['items']:
            item['office'] = 'PrivatePlaceholder'
        self.bind_data()
        for language in LANGUAGES:
            with self.subTest(language=language):
                self.bind_message(language=language)
                self.record['language'] = language
                customer = self.expect('offer', 'checked_facts')['customer']
                self.assertEqual(len(customer['lines']), 11)
                self.assertNotIn('PrivatePlaceholder', str(customer))
                self.assertIn('EUR', customer['draft'])
                for item in self.catalog['items']:
                    self.assertNotIn(item['title'], str(customer))
                    self.check_billed_line(customer['draft'], language, item)

    def test_substituted_titles_cannot_authorize_the_same_offer(self):
        self.request_all()
        for item in self.catalog['items']:
            item['title'] = 'PrivatePlaceholder'
        self.bind_data()
        for language in LANGUAGES:
            with self.subTest(language=language), no_pricing(allow_preparation=True):
                self.bind_message(language=language)
                self.record['language'] = language
                result = self.expect('hold', 'commercial_check')
                self.assertNotIn('PrivatePlaceholder', str(result))

    def test_changed_scope_or_billing_period_under_the_same_id(self):
        contradiction = 'One language, 3 styles and no checkout'
        for code, change in [('shop', dict(title=contradiction)),
                             ('shop', dict(period='month')), ('ads', dict(period='once'))]:
            with self.subTest(code=code, change=change), patch.dict(self.item(code), change):
                # Keep the renewal rule consistent so it cannot mask period drift.
                self.terms['renewal'] = 'none' if code == 'ads' else MONTHLY
                self.bind_data()
                with no_pricing(allow_preparation=True):
                    result = self.expect('hold', 'commercial_check')
                    self.assertNotIn(contradiction, str(result))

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
