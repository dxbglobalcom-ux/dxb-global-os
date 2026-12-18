"""Contract tests for the H7 offline offer calculator. All prices are fictional."""

import sys
import unittest
from copy import deepcopy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'sales-desk'))
from offer import prepare


def item(key, title, price, cost, floor, office, *triggers, period='once'):
    return dict(id=key, title=title, price=price, cost=cost, floor=floor,
                office=office, triggers=list(triggers), period=period,
                proof=None, proof_kind=None, available=True, includes=[])


def fixture():
    request = dict(company='studio', market='DE', currency='EUR', as_of='2026-12-18',
                   screen='clear', scope='Online shoe store, 12 products', main='shop',
                   needs=['photos', 'campaign', 'launch'], exclude=[], extras=True, channel='direct')
    store = item('shop', 'Online store', 10099, 4507, 6000, 'web')
    store['includes'] = ['checkout']
    store.update(proof='private-case', proof_kind='client')
    catalog = dict(tax_basis='net_excluding_tax', company='studio', market='DE', currency='EUR',
                   valid_until='2026-12-18', source='trial', items=[
        store,
        item('checkout', 'Checkout', 901, 300, 400, 'web', 'checkout'),
        item('photos', 'Product photos', 2503, 1104, 1500, 'media', 'photos'),
        item('ads', 'Campaign management', 4017, 2012, 3000, 'ads', 'campaign', period='month'),
        item('film', 'Product film', 6001, 983, 1300, 'media', 'launch'),
    ])
    return request, catalog


class OfferTests(unittest.TestCase):
    def draft(self, request, catalog):
        before = deepcopy((request, catalog))
        result = prepare(request, catalog)
        self.assertEqual((request, catalog), before)
        self.assertEqual(result['status'], 'draft')
        self.assertIs(result['sendable'], False)
        self.assertIsInstance(result['customer'], dict)
        self.assertIsInstance(result['internal'], dict)
        return result

    def hold(self, request, catalog):
        before = deepcopy((request, catalog))
        result = prepare(request, catalog)
        self.assertEqual((request, catalog), before)
        self.assertEqual(result['status'], 'hold')
        self.assertIs(result['sendable'], False)
        self.assertIsNone(result.get('customer'))
        self.assertIsInstance(result['internal'], dict)

    def test_whole_holding_one_offer(self):
        result = self.draft(*fixture())
        self.assertEqual(result['customer'], dict(
            main='shop', options=['photos', 'ads', 'film'], currency='EUR', lines=[
                dict(id='shop', title='Online store', price=10099, period='once'),
                dict(id='photos', title='Product photos', price=2503, period='once'),
                dict(id='ads', title='Campaign management', price=4017, period='month'),
                dict(id='film', title='Product film', price=6001, period='once'),
            ]))
        self.assertEqual(result['internal']['totals']['with_options'], {
            'once': dict(price=18603, cost=6594, estimated_contribution=12009),
            'month': dict(price=4017, cost=2012, estimated_contribution=2005),
        })

    def test_base_only_and_no_recurring_spend(self):
        for changes in ({'extras': False}, {'needs': []}, {'needs': ['checkout']},
                        {'needs': ['photo', 'launching']}, {'needs': ['photos'], 'exclude': ['photos']}):
            with self.subTest(changes=changes):
                request, catalog = fixture()
                request.update(changes)
                result = self.draft(request, catalog)
                self.assertEqual(result['customer']['options'], [])
                self.assertEqual(result['customer']['lines'], [
                    dict(id='shop', title='Online store', price=10099, period='once')
                ])
                self.assertEqual(result['internal']['totals']['with_options'], {
                    'once': dict(price=10099, cost=4507, estimated_contribution=5592),
                    'month': dict(price=0, cost=0, estimated_contribution=0),
                })

    def test_filter_ineligible_and_do_not_repeat(self):
        request, catalog = fixture()
        request.update(needs=['photos', 'campaign', 'launch', 'checkout'],
                       proposed=['photos', 'ads', 'film'])
        catalog['items'][2]['triggers'].append('launch')
        self.assertEqual(self.draft(request, catalog)['customer']['options'], ['photos', 'ads', 'film'])
        request.update(exclude=['photos'], proposed=['ads', 'film'])
        self.assertEqual(self.draft(request, catalog)['customer']['options'], ['ads', 'film'])
        catalog['items'][3]['available'] = False
        del request['proposed']
        self.assertEqual(self.draft(request, catalog)['customer']['options'], ['film'])

    def test_one_signal_needs_a_decision_when_two_services_fit(self):
        request, catalog = fixture()
        request['needs'] = ['launch']
        catalog['items'][3]['triggers'] = ['launch']
        self.hold(request, catalog)

    def test_only_the_proposed_services_are_priced(self):
        request, catalog = fixture()
        request['needs'] = ['launch']
        catalog['items'][3]['triggers'] = ['launch']
        for proposed, once, month in [([], 10099, 0), (['film'], 16100, 0),
                                     (['ads'], 10099, 4017), (['ads', 'film'], 16100, 4017)]:
            with self.subTest(proposed=proposed):
                request['proposed'] = proposed
                result = self.draft(request, catalog)
                self.assertEqual(result['customer']['options'], proposed)
                self.assertEqual([x['id'] for x in result['customer']['lines']], ['shop', *proposed])
                totals = result['internal']['totals']['with_options']
                self.assertEqual((totals['once']['price'], totals['month']['price']), (once, month))

    def test_impossible_proposals_do_not_fall_back_to_another_service(self):
        request, catalog = fixture()
        for proposed in (None, 'film', [None], ['film', 'film'], ['shop'], ['checkout'],
                         ['unknown'], ['film', 'unknown']):
            with self.subTest(proposed=proposed):
                self.hold(dict(request, proposed=proposed), catalog)
        request['proposed'] = ['film']
        for change in (dict(needs=['photos']), dict(exclude=['film']),
                       dict(required=['film']), dict(extras=False)):
            with self.subTest(change=change):
                self.hold({**request, **change}, catalog)
        catalog['items'][-1]['available'] = False
        self.hold(request, catalog)

    def test_all_matching_options_even_beyond_ten(self):
        request, catalog = fixture()
        codes = [f'extra-{i}' for i in range(17)]
        request.update(needs=codes, required=['ads'])
        for i, code in enumerate(codes):
            catalog['items'].append(item(code, f'Service {i}', 101, 51, 60, 'media', code,
                                         period='month' if i % 2 else 'once'))
        result = self.draft(request, catalog)
        self.assertEqual(result['customer']['options'], codes)
        self.assertEqual(result['customer']['required'], ['ads'])
        self.assertEqual(result['internal']['totals']['with_options'], {
            'once': dict(price=11008, cost=4966, estimated_contribution=6042),
            'month': dict(price=4825, cost=2420, estimated_contribution=2405),
        })
        request['extras'] = False
        self.assertEqual(self.draft(request, catalog)['customer']['options'], [])

    def test_monthly_primary_is_not_hardcoded_to_web(self):
        request, catalog = fixture()
        request.update(main='ads', scope='Managed launch', needs=['launch', 'photos'])
        result = self.draft(request, catalog)
        self.assertEqual(result['customer']['main'], 'ads')
        self.assertEqual(result['customer']['options'], ['photos', 'film'])
        self.assertEqual(result['internal']['totals']['with_options'], {
            'once': dict(price=8504, cost=2087, estimated_contribution=6417),
            'month': dict(price=4017, cost=2012, estimated_contribution=2005),
        })

    def test_dates_are_inclusive_and_all_drafts_stay_offline(self):
        for as_of in ('2026-12-17', '2026-12-18'):
            for channel in ('direct', 'platform'):
                for source in ('trial', 'verified'):
                    with self.subTest(as_of=as_of, channel=channel, source=source):
                        request, catalog = fixture()
                        request.update(channel=channel, as_of=as_of)
                        catalog['source'] = source
                        self.draft(request, catalog)

    def test_no_internal_fields_in_customer_projection(self):
        request, catalog = fixture()
        request['scope'] = 'Private buyer detail: SECRET-1234'
        catalog['items'][2].update(proof='not-for-sharing', proof_kind='client')
        catalog['items'][2]['office'] = 'private-office'
        customer = self.draft(request, catalog)['customer']
        self.assertEqual(set(customer), {'main', 'options', 'lines', 'currency'})
        for line in customer['lines']:
            self.assertEqual(set(line), {'id', 'title', 'price', 'period'})
        for marker in ('SECRET-1234', 'not-for-sharing', 'private-office', 'private-case'):
            self.assertNotIn(marker, str(customer))

    def test_zero_is_valid_and_floor_is_inclusive(self):
        request, catalog = fixture()
        catalog['items'][2].update(price=0, cost=0, floor=0)
        catalog['items'][3].update(price=3999, cost=3999, floor=3999)
        result = self.draft(request, catalog)
        self.assertEqual(result['internal']['totals']['with_options'], {
            'once': dict(price=16100, cost=5490, estimated_contribution=10610),
            'month': dict(price=3999, cost=3999, estimated_contribution=0),
        })

    def test_missing_fields_never_default_to_permission(self):
        for section in ('request', 'catalog', 'main', 'option'):
            request, catalog = fixture()
            target = {'request': request, 'catalog': catalog, 'main': catalog['items'][0],
                      'option': catalog['items'][2]}[section]
            for key in list(target):
                with self.subTest(section=section, key=key):
                    original = target.pop(key)
                    self.hold(request, catalog)
                    target[key] = original

    def test_no_screen_clearance_no_offer(self):
        for screen in ('pending', 'refused', 'doubt', 'CLEAR', None, True, 1, [], {}):
            with self.subTest(screen=screen):
                request, catalog = fixture()
                request['screen'] = screen
                self.hold(request, catalog)

    def test_wrong_identity_currency_or_scope(self):
        for field, values in {
            'company': ['another', '', None], 'market': ['GB', None],
            'currency': ['USD', '', None], 'scope': ['', '  \n ', [], 1, False, None],
            'main': ['unknown', '', None, ['shop']], 'channel': ['unknown', None, []],
            'extras': [1, 0, 'yes', None], 'exclude': [None, 'ads', [True]],
            'needs': ['photos', [98], [''], None],
        }.items():
            for value in values:
                with self.subTest(field=field, value=value):
                    request, catalog = fixture()
                    request[field] = value
                    self.hold(request, catalog)

    def test_invalid_even_if_both_sides_agree(self):
        for key, value in (('company', ' '), ('market', ''), ('currency', '12!'),
                           ('currency', 'EURO'), ('currency', 'eu')):
            with self.subTest(key=key, value=value):
                request, catalog = fixture()
                request[key] = catalog[key] = value
                self.hold(request, catalog)

    def test_invalid_or_expired_dates(self):
        for field in ('as_of', 'valid_until'):
            for value in (None, '2026-02-29', '2026-12-32', '20261218', '2026-12-18T00:00:00', 42):
                with self.subTest(field=field, value=value):
                    request, catalog = fixture()
                    (request if field == 'as_of' else catalog)[field] = value
                    self.hold(request, catalog)
        request, catalog = fixture()
        request['as_of'] = '2026-12-19'
        self.hold(request, catalog)

    def test_bad_catalog_shapes_source_and_duplicates(self):
        for value in (None, {}, [], 'x', 1):
            with self.subTest(value=value):
                request, catalog = fixture()
                self.hold(value, catalog)
                self.hold(request, value)
                catalog['items'] = value
                self.hold(request, catalog)
        for value in ('guessed', '', None, True, []):
            with self.subTest(source=value):
                request, catalog = fixture()
                catalog['source'] = value
                self.hold(request, catalog)
        request, catalog = fixture()
        catalog['items'].append(dict(catalog['items'][0], price=99999))
        self.hold(request, catalog)
        catalog['items'][-1] = None
        self.hold(request, catalog)

    def test_unavailable_primary_and_invalid_item_data(self):
        for key, value in (('available', False), ('available', 1), ('id', ''), ('title', '  '),
                           ('office', None), ('period', 'year'), ('period', []), ('proof', 1),
                           ('triggers', 'launch'), ('triggers', [None]), ('includes', 'checkout'),
                           ('includes', [False])):
            with self.subTest(key=key, value=value):
                request, catalog = fixture()
                catalog['items'][0][key] = value
                self.hold(request, catalog)

    def test_minor_units_only_even_when_python_accepts_boolean_as_int(self):
        for key in ('price', 'cost', 'floor'):
            for value in (-1, 1.5, '100', False, True, None, {}):
                with self.subTest(key=key, value=value):
                    request, catalog = fixture()
                    catalog['items'][2][key] = value
                    self.hold(request, catalog)

    def test_below_floor_or_below_cost_each_prevents_offer(self):
        for pos in (0, 2):
            for cost, floor in ((499, 501), (501, 499)):
                with self.subTest(pos=pos, cost=cost, floor=floor):
                    request, catalog = fixture()
                    catalog['items'][pos].update(price=500, cost=cost, floor=floor)
                    self.hold(request, catalog)


if __name__ == '__main__':
    unittest.main()
