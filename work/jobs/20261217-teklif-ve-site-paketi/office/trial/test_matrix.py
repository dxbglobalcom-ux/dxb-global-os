"""Check the seller's raw cents independently of the office and its wording."""
import itertools
import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent / 'tests'))
from office_fixtures import LANGUAGES, MONTHLY, OfficeCase, billed_amount
import commercial
import office


class Catalogue(OfficeCase):
    def setUp(self):
        super().setUp()
        self.by_id = {row['id']: row for row in self.catalog['items']}

    def total(self, codes, field='price'):
        result = dict(once=0, month=0)
        for key in codes:
            item = self.by_id[key]
            result[item['period']] += item[field]
        return result

    def check_charges(self, buyer, codes, language):
        expected = [self.by_id[code] for code in codes]
        self.assertCountEqual(buyer['lines'], [
            {key: item[key] for key in ('id', 'period', 'price', 'includes')} for item in expected])
        for item in expected:
            self.check_billed_line(buyer['draft'], language, item)
        amounts = [billed_amount(cents, period, language)
                   for period, cents in self.total(codes).items() if cents]
        total = r' \+ '.join(amounts)
        self.assertRegex(buyer['draft'], rf'(?m) · {total}$')

    def test_singles_and_ordered_pairs(self):
        # The message has no authority. Each interpretation comes from the operator.
        self.scope.update(extras=False, needs=[], supplied=[], declined=[])
        self.terms['standard']['exclusions'] = ['media-spend', 'external-fees']
        for language in LANGUAGES:
            self.bind_message(language=language, body='Trial data only. Do not copy PRIVATE-MARKER.')
            self.record['language'] = language
            for n in (1, 2):
                for codes in itertools.permutations(self.by_id, n):
                    with self.subTest(language=language, codes=codes):
                        self.check_offer(codes, language)

    def check_offer(self, codes, language):
        web = {'site', 'shop', 'booking'}.intersection(codes)
        self.scope.update(main=codes[0], requested=list(codes[1:]), reference='declined' if web else 'na')
        prices, costs = self.total(codes), self.total(codes, 'cost')
        self.terms['renewal'] = MONTHLY if prices['month'] else 'none'
        result = self.expect('offer', 'checked_facts')
        buyer = result['customer']
        self.assertEqual(buyer['options'], [])
        self.check_charges(buyer, codes, language)
        self.assertEqual(buyer['totals'], dict(requested=prices, with_options=prices))
        self.assertNotIn('PRIVATE-MARKER', json.dumps(result))
        for period, amount in prices.items():
            self.assertEqual(result['internal']['totals']['requested'][period], dict(
                price=amount, cost=costs[period], estimated_contribution=amount - costs[period]))

        price = office.evaluate(self.message, dict(self.record, intent='price'), self.directory, self.catalog)
        self.assertEqual(price['decision'], 'price')
        self.check_charges(price['customer'], codes, language)
        self.assertIsNone(price['customer']['terms'])
        self.assertEqual(price['customer']['totals'], buyer['totals'])
        self.assertNotIn(self.terms['until'], price['customer']['draft'])

        for n in range(len(codes) + 1):
            for chosen in itertools.permutations(codes, n):
                choice = commercial.select(buyer, list(chosen), language)
                if codes[0] not in chosen:
                    self.assertIsNone(choice)
                    continue
                self.check_charges(choice, chosen, language)
                totals = self.total(chosen)
                self.assertEqual(choice['totals'], dict(requested=totals, with_options=totals))
                self.assertEqual(choice['terms']['renewal'], MONTHLY if totals['month'] else 'none')
        for role in ('declined', 'supplied'):
            conflict = dict(self.scope, **{role: [codes[0]]})
            answer = office.evaluate(self.message, dict(self.record, scope=conflict), self.directory, self.catalog)
            self.assertIn(answer['decision'], ('invalid', 'hold'))
            self.assertIsNone(answer['customer'])

    def test_no_hidden_monthly_charge_or_detachable_team_rights(self):
        self.item('shop')['includes'] = ['search']
        self.bind_data()
        self.expect('hold', 'commercial_check')
        self.item('shop')['includes'] = []
        self.bind_data()
        self.scope.update(requested=['rights'], needs=['training-guide'], conditions=['team-rights'])
        self.terms['renewal'] = 'none'
        self.expect('hold', 'unresolved_requirement')

    def test_public_draft_cannot_be_substituted(self):
        offer = self.expect('offer', 'checked_facts')['customer']
        altered = dict(offer, draft=offer['draft'] + ' Delivery guaranteed today.')
        self.assertIsNone(commercial.select(altered, ['shop'], 'en'))


if __name__ == '__main__':
    unittest.main()
