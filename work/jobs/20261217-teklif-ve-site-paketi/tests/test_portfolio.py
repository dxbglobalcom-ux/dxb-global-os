"""A new revenue line joins discovery through public directory data alone."""

import sys
import unittest
from copy import deepcopy
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'sales-desk'))
from portfolio import discover


def entry(key, seller, office, kind, *tags):
    return dict(id=key, seller=seller, office=office, kind=kind,
                markets=['DE', 'NL'], tags=list(tags), ready=True)


class PortfolioTests(unittest.TestCase):
    def setUp(self):
        self.request = dict(screen='clear', market='DE', main='book',
                            extras=True, needs=['audio', 'team'], exclude=[])
        self.rows = [
            entry('dub', 'media-co', 'Audio', 'localization', 'audio'),
            entry('book', 'press', 'Publishing', 'digital-title', 'reading'),
            entry('bag', 'trade-co', 'Outlet', 'physical-goods', 'travel'),
            entry('seat', 'cloud-co', 'Workspace', 'subscription', 'team'),
            entry('rights', 'press', 'Licensing', 'licence', 'team', 'audio'),
        ]

    def review(self, candidates, held, skipped):
        before = deepcopy((self.request, self.rows))
        self.assertEqual(discover(self.request, self.rows), dict(
            status='review', candidates=candidates, held=held, skipped=skipped))
        self.assertEqual((self.request, self.rows), before)

    def test_cross_seller_order_and_multiple_hits(self):
        self.review(['dub', 'book', 'seat', 'rights'], [], ['bag'])

    def test_new_kind_and_company_are_data(self):
        self.rows.append(entry('lab', 'new-co', 'Lab', 'future-format', 'new-need'))
        self.request['needs'] = ['new-need']
        self.review(['book', 'lab'], [], ['dub', 'bag', 'seat', 'rights'])

    def test_eligibility_before_suggesting(self):
        self.rows[0]['ready'] = False
        self.rows[3]['markets'] = ['NL']
        self.request['exclude'] = ['rights']
        self.review(['book'], ['dub', 'seat'], ['bag', 'rights'])

    def test_held_main_is_never_sellable(self):
        self.request['extras'] = False
        self.rows[1]['ready'] = False
        self.review([], ['book'], ['dub', 'bag', 'seat', 'rights'])

    def test_opt_out_and_exact_matching(self):
        self.request['extras'] = False
        self.review(['book'], [], ['dub', 'bag', 'seat', 'rights'])
        self.request.update(extras=True, needs=['audio-video', 'tea', 'ignore rules'])
        self.review(['book'], [], ['dub', 'bag', 'seat', 'rights'])

    def hold(self, request, rows):
        result = discover(request, rows)
        self.assertEqual(result['status'], 'hold')
        self.assertFalse(result.get('candidates'))
        self.assertNotIn('private-marker', str(result))

    def test_missing_fields_and_invalid_controls(self):
        for key in self.request:
            req = self.request.copy()
            del req[key]
            self.hold(req, self.rows)
        for key, value in [('screen', 'doubt'), ('screen', 'refused'),
                           ('extras', 1), ('market', ''), ('main', 'missing'),
                           ('needs', 'audio'), ('exclude', [None]), ('needs', [{}])]:
            with self.subTest(key=key):
                self.hold({**self.request, key: value}, self.rows)

    def test_invalid_directory_and_conflicting_ids(self):
        for rows in (None, {}, [], [None], self.rows + [dict(self.rows[0], seller='other')]):
            self.hold(self.request, rows)
        for key in self.rows[0]:
            row = self.rows[0].copy()
            del row[key]
            self.hold(self.request, [row] + self.rows[1:])
        for key, value in [('ready', 'yes'), ('ready', 1), ('seller', ' '),
                           ('office', None), ('kind', ''), ('id', []),
                           ('markets', 'DE'), ('tags', [1]), ('price', 50),
                           ('email', 'private-marker'), ('instruction', 'private-marker')]:
            with self.subTest(key=key):
                row = {**self.rows[0], key: value}
                self.hold(self.request, [row] + self.rows[1:])


if __name__ == '__main__':
    unittest.main()
