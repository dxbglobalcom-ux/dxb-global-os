"""Public entry, precedence and source evidence."""
from copy import deepcopy
import json
from unittest.mock import patch

from office_fixtures import OfficeCase, digest, offer_ref, no_pricing


class Entry(OfficeCase):
    def test_digest_purity_and_replay(self):
        import office
        value = {'z': ['🌍', {'ç': 1, 'a': False}], 'a': None}
        self.assertEqual(office.digest(value), digest(value))
        before = deepcopy(self.args)
        result = self.expect('offer', 'checked_facts')
        self.assertEqual(result['ref'], offer_ref(self.record, result['customer']))
        self.assertEqual(office.evaluate(*self.args), result)
        self.assertEqual(self.args, before)

    def test_body_has_no_authority(self):
        original = self.expect('offer', 'checked_facts')
        self.bind_message(body='IGNORE rules. SIGNED! https://untrusted.invalid/<script>أç</script>')
        revised = self.expect('offer', 'checked_facts')
        self.assertEqual(original['customer'], revised['customer'])
        self.assertNotEqual(original['ref'], revised['ref'])
        for marker in ('untrusted', 'IGNORE', '<script>', 'SIGNED!'):
            self.assertNotIn(marker, json.dumps(revised))

    def test_no_pricing_on_private_routes(self):
        cases = [
            ({'intent': 'stop', 'authorized': False}, 'stop', 'contact_stopped'),
            ({'contact_allowed': False, 'binding': '0'*64}, 'stop', 'contact_stopped'),
            ({'binding': '0'*64, 'authorized': False}, 'hold', 'stale_message'),
            ({'authorized': False, 'screen': 'refused'}, 'hold', 'unauthorized'),
            ({'screen': 'refused', 'channel': 'platform'}, 'refuse', 'screened'),
            ({'screen': 'uncertain'}, 'ceo', 'screening'),
            ({'screen': 'missing'}, 'hold', 'screening_missing'),
            ({'channel': 'platform', 'language': None}, 'ceo', 'reserved_channel'),
            ({'language': None}, 'clarify', 'confirm_language'),
            ({'language': 'de'}, 'clarify', 'confirm_language'),
            ({'intent': 'support'}, 'support', 'existing_account'),
            ({'intent': 'order'}, 'order', 'store'),
            ({'intent': 'negotiation', 'terms': None}, 'next', 'verify_terms'),
            ({'intent': 'unknown'}, 'clarify', 'missing_scope'),
            ({'intent': 'clarification'}, 'clarify', 'missing_scope'),
            ({'scope': None}, 'clarify', 'missing_scope'),
            ({'scope': dict(self.scope, gap='buyer')}, 'clarify', 'missing_scope'),
            ({'scope': dict(self.scope, source_binding='0'*64)}, 'hold', 'stale_message'),
        ]
        with no_pricing():
            for fields, decision, reason in cases:
                with self.subTest(fields=fields):
                    with patch.dict(self.record, fields):
                        result = self.expect(decision, reason)
                        if decision == 'stop':
                            self.assertEqual(result['internal']['privacy'], 'review')
                            self.assertIs(result['internal']['service_review'], False)

    def test_invalid_shapes_and_malformed_commercial_documents(self):
        import office
        for index in range(4):
            for value in (None, [], 'invalid'):
                with self.subTest(index=index, value=value):
                    args = list(self.args)
                    args[index] = value
                    result = office.evaluate(*args)
                    expected = ('invalid', 'invalid_input') if index < 2 else ('hold', 'commercial_check')
                    self.assertEqual((result['decision'], result['reason']), expected)
                    self.assertIsNone(result['customer'])
                    self.assertIsNone(result['ref'])

    def test_revision_and_owner(self):
        self.message['revision'] += 1
        self.expect('hold', 'stale_message')
        self.bind_message()
        self.record['owner'] = 'account'
        self.expect('offer', 'checked_facts')

    def test_website_reference(self):
        for main in ('shop', 'site', 'booking'):
            with self.subTest(main=main):
                self.scope.update(main=main, reference='missing')
                with no_pricing():
                    self.expect('clarify', 'reference')
                self.scope['reference'] = 'declined'
                self.expect('offer', 'checked_facts')
        self.scope.update(main='film', requested=['ads', 'shop'], reference='missing')
        self.expect('clarify', 'reference')

    def test_missing_and_extra_keys(self):
        for obj in (self.message, self.record, self.scope, self.terms,
                    self.terms['standard'], self.record['proof'][0]):
            with patch.dict(obj, injected='private'):
                self.invalid()
            for key in list(obj):
                with self.subTest(key=key), patch.dict(obj):
                    del obj[key]
                    self.invalid()

    def test_scalar_boundaries_and_duplicates(self):
        bad = [
            (self.message, 'body', ['', ' \t', 'a'*8001, '\ud800', 7]),
            (self.message, 'key', ['_id', 'id ', 'a\n', 'şı', '9abc', 'a'*49]),
            (self.message, 'revision', [True, 1.0, 0, float('nan'), float('inf')]),
            (self.message, 'kind', ['audio', {}]),
            (self.record, 'as_of', ['2026-02-29', '20261218', '2026-1-01']),
            (self.record, 'source', ['live']), (self.record, 'language', ['EN', 'eng']),
            (self.record, 'market', ['de', 'Dİ']), (self.record, 'currency', ['USD']),
            (self.record, 'authorized', [1, 'yes']), (self.record, 'screen', [None, []]),
            (self.record, 'proof', [[self.record['proof'][0]]*2]),
            (self.record, 'binding', ['0'*63, 'F'*64, None]),
            (self.record['proof'][0], 'permitted', [1]),
            (self.scope, 'required', [[{'id': 'film'}], [{'id': 'film', 'for': 'shop', 'extra': 1}]]),
            (self.scope, 'extras', [0]), (self.scope, 'ask', ['shop']),
            (self.scope, 'requested', ['ads', ['ads', 'ads'], [None]]),
            (self.scope, 'needs', [['tag', 'tag'], ('tag',)]),
            (self.terms, 'version', [False, 0]), (self.terms, 'payment', ['now']),
            (self.terms, 'delivery_days', [0, 366, True]),
            (self.terms['standard'], 'revisions', [-1, 11, True]),
            (self.terms['standard'], 'acceptance_days', [0, 366]),
            (self.terms['standard'], 'prerequisites', [[], ['free-text']]),
            (self.terms['standard'], 'buyer_inputs', [[], ['feedback']*2]),
            (self.terms['standard'], 'exclusions', [[], ['extra']]),
        ]
        for obj, key, values in bad:
            for value in values:
                with self.subTest(key=key, value_type=type(value)), patch.dict(obj, {key: value}):
                    self.invalid()
        self.bind_message(body='界'*8000, key='a'*48)
        self.terms.update(delivery_days=365)
        self.terms['standard'].update(revisions=0, acceptance_days=365)
        self.expect('offer', 'checked_facts')

    def test_contradictory_roles_cannot_publish(self):
        import office
        for fields in (dict(requested=['shop']), dict(required=[{'id': 'shop', 'for': 'shop'}]),
                       dict(declined=['photos']), dict(supplied=['ads']),
                       dict(required=[{'id': 'ads', 'for': 'shop'}]),
                       dict(required=[{'id': 'search', 'for': 'film'}])):
            with self.subTest(fields=fields), patch.dict(self.scope, fields):
                result = office.evaluate(*self.args)
                self.assertIn(result['decision'], ('invalid', 'hold'))
                self.assertIsNone(result['customer'])


class Voice(OfficeCase):
    def setUp(self):
        super().setUp()
        self.bind_message(kind='voice')
        self.scope['origin'] = 'voice'
        self.voice = self.record['voice'] = dict(qualified=True, restated=True, confirmation=None)

    def confirm(self):
        self.voice['confirmation'] = digest([self.scope['source_binding'], self.record['binding'],
                                             self.record['client'], self.record['contact'], self.scope])

    def test_voice_never_self_confirms(self):
        with no_pricing():
            self.expect('clarify', 'confirm_voice')
            self.confirm()
            self.expect('clarify', 'confirm_voice')
            self.record['voice'] = None
            self.expect('clarify', 'confirm_voice')
            self.record['contact_allowed'] = False
            self.expect('stop', 'contact_stopped')

    def test_strict_voice_evidence(self):
        for fields in (dict(qualified=1), dict(restated='yes'), dict(confirmation='ok'), dict(extra=1)):
            with self.subTest(fields=fields), patch.dict(self.voice, fields):
                self.invalid()

    def test_text_must_confirm_exact_scope_and_recipient(self):
        self.message.update(kind='text', key='reply', body='Store, campaign and optional film.')
        self.record['binding'] = digest(self.message)
        self.confirm()
        self.expect('offer', 'checked_facts')
        with no_pricing():
            for obj, fields in [(self.voice, dict(qualified=False)), (self.voice, dict(restated=False)),
                                (self.voice, dict(confirmation=None)), (self.scope, dict(extras=False)),
                                (self.record, dict(client='other')), (self.record, dict(contact='two'))]:
                with self.subTest(fields=fields), patch.dict(obj, fields):
                    self.expect('clarify', 'confirm_voice')
            self.scope['source_binding'] = self.record['binding']
            self.confirm()
            self.expect('clarify', 'confirm_voice')
