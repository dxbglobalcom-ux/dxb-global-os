"""Verified event facts. No real sending, scheduling or signing."""
from copy import deepcopy
from unittest.mock import patch

from office_fixtures import DAY, UNTIL, OfficeCase, digest, offer_ref

TOMORROW = '2026-12-19'
LATE = '2027-01-03'
RECEIPT = 'delivery-one'


class History(OfficeCase):
    def setUp(self):
        super().setUp()
        result = self.expect('offer', 'checked_facts')
        self.original = offer_ref(self.record, result['customer'])
        self.events = self.record['events']
        self.window = dict(permitted=True, useful=True, due=DAY, until=UNTIL)

    def add(self, kind, day=DAY, **fields):
        event = dict(id=f'event-{len(self.events)}', day=day, kind=kind, ref=self.original)
        event.update(fields)
        self.events.append(event)
        return event

    def send(self):
        self.add('checked')
        self.expect('wait', 'checked')
        self.add('sent', receipt=RECEIPT)
        self.expect('wait', 'sent')

    def choose(self, *items):
        self.add('choice', receipt=RECEIPT, items=list(items))
        result = self.expect('selected', 'buyer_choice')
        customer = result['customer']
        self.assertCountEqual([line['id'] for line in customer['lines']], items)
        ref = digest([self.original, RECEIPT, sorted(items), customer])
        self.assertEqual(result['ref'], ref)
        self.assertEqual(result['internal']['selection_ref'], ref)
        self.assertEqual(result['internal']['selected_totals'], customer['totals']['requested'])
        return ref

    def signature(self, ref):
        return self.add('signed', ref=ref, receipt=RECEIPT, deal='deal', company='demo',
                        client='sample', contact='contact-one', verified=True)

    def conflict(self):
        self.expect('hold', 'history_conflict')

    def test_choice_replacement_signature_and_assignment(self):
        self.send()
        old = self.choose('shop', 'film')
        ref = self.choose('shop')
        self.assertNotEqual(ref, old)
        signed = self.signature(ref)
        self.expect('handover', 'signed')
        for field, value in [('company', 'other'), ('contact', 'other'), ('client', 'other'),
                             ('verified', False), ('receipt', 'other'), ('ref', self.original),
                             ('ref', old)]:
            with self.subTest(field=field), patch.dict(signed, {field: value}):
                self.conflict()
        self.record['as_of'] = LATE
        self.expect('handover', 'signed')
        assigned = self.add('assigned', LATE, ref=ref, receipt=RECEIPT, deal='deal', owner='account')
        result = self.expect('transferred', 'assigned')
        for field, value in [('deal', 'other'), ('receipt', 'other'), ('ref', old)]:
            with self.subTest(field=field), patch.dict(assigned, {field: value}):
                self.conflict()
        self.events.append(deepcopy(assigned))
        self.assertEqual(self.expect('transferred', 'assigned'), result)
        self.events.append(dict(assigned, id='another'))
        self.conflict()

    def test_stop_after_signature_and_transfer(self):
        self.send()
        ref = self.choose('shop')
        self.signature(ref)
        self.record.update(contact_allowed=False, follow_up=self.window)
        self.assertIs(self.expect('stop', 'contact_stopped')['internal']['service_review'], True)
        self.add('assigned', ref=ref, receipt=RECEIPT, deal='deal', owner='account')
        self.assertIs(self.expect('stop', 'contact_stopped')['internal']['service_review'], True)

    def test_exact_duplicate_skipped_before_date_order(self):
        self.record['as_of'] = TOMORROW
        checked = self.add('checked')
        self.add('sent', TOMORROW, receipt=RECEIPT)
        duplicate = deepcopy(checked)
        self.events.append(duplicate)
        self.expect('wait', 'sent')
        duplicate['day'] = TOMORROW
        self.conflict()

    def test_unlisted_transitions_and_receipts(self):
        for kind, fields in [('sent', dict(receipt=RECEIPT)), ('failed', {}), ('unknown', {}),
                             ('choice', dict(receipt=RECEIPT, items=['shop']))]:
            with self.subTest(kind=kind):
                self.add(kind, **fields)
                self.conflict()
                self.events.clear()
        self.send()
        for kind, fields in [('sent', dict(receipt=RECEIPT)), ('sent', dict(receipt='another')),
                             ('checked', {}), ('unknown', {}), ('declined', dict(receipt='other')),
                             ('choice', dict(receipt='other', items=['shop'])),
                             ('choice', dict(receipt=RECEIPT, items=['film'])),
                             ('choice', dict(receipt=RECEIPT, items=['shop', 'unpriced']))]:
            with self.subTest(kind=kind, fields=fields):
                self.add(kind, **fields)
                self.conflict()
                self.events.pop()
        self.signature(self.original)
        self.conflict()

    def test_replay_schema_order_and_dates(self):
        checked = self.add('checked')
        for fields in (dict(extra=True), dict(day='2026-02-29'), dict(id='bad id'), dict(kind='fake')):
            with self.subTest(fields=fields), patch.dict(checked, fields):
                self.invalid()
        self.add('sent', TOMORROW, receipt=RECEIPT)
        self.conflict()
        self.record['as_of'] = TOMORROW
        self.add('declined', DAY, receipt=RECEIPT)
        self.conflict()

    def test_history_bound_to_original_offer_only(self):
        self.send()
        for obj, fields in [(self.record, dict(intent='price')), (self.record, dict(client='other')),
                            (self.record, dict(contact='other')), (self.terms, dict(version=2)),
                            (self.scope, dict(extras=False)), (self.record, dict(proof=[]))]:
            with self.subTest(fields=fields), patch.dict(obj, fields):
                self.conflict()
        self.message['revision'] += 1
        self.expect('hold', 'history_other_message')

    def test_failed_attempt_can_be_checked_again_once(self):
        self.add('checked')
        self.add('failed')
        self.expect('hold', 'not_sent')
        self.add('checked')
        self.expect('wait', 'checked')
        self.add('failed')
        self.expect('hold', 'not_sent')
        self.add('checked')
        self.conflict()

    def test_unknown_waits_for_evidence_even_after_expiry(self):
        self.add('checked')
        self.add('unknown')
        self.expect('reconcile', 'outcome_unknown')
        self.add('checked')
        self.conflict()
        self.events.pop()
        self.record['as_of'] = LATE
        self.expect('reconcile', 'outcome_unknown')
        self.add('reconciled', LATE, receipt=RECEIPT, outcome='sent')
        self.expect('wait', 'sent')
        self.events.pop()
        self.add('reconciled', LATE, receipt=None, outcome='not_sent')
        self.expect('hold', 'not_sent')
        self.add('checked', LATE)
        self.conflict()

    def test_stale_selection_cannot_skip_signature_or_reopen_signed_deal(self):
        self.send()
        ref = self.choose('shop', 'ads')
        self.add('assigned', ref=ref, receipt=RECEIPT, deal='deal', owner='account')
        self.conflict()
        self.events.pop()
        self.signature(ref)
        with patch.dict(self.record, authorized=False):
            self.expect('hold', 'unauthorized')
        self.add('choice', receipt=RECEIPT, items=['shop'])
        self.conflict()

    def test_reconciled_retry(self):
        self.add('checked')
        self.add('unknown')
        self.add('reconciled', receipt=None, outcome='not_sent')
        self.expect('hold', 'not_sent')
        self.add('checked')
        self.add('sent', receipt=RECEIPT)
        self.expect('wait', 'sent')

    def test_restrictions_preserve_unresolved_send_privately(self):
        self.add('checked')
        self.add('unknown')
        for fields, decision, reason in [
            (dict(authorized=False), 'hold', 'unauthorized'), (dict(screen='uncertain'), 'ceo', 'screening'),
            (dict(contact_allowed=False), 'stop', 'contact_stopped'),
            (dict(intent='stop'), 'stop', 'contact_stopped')]:
            with self.subTest(fields=fields), patch.dict(self.record, fields):
                self.assertIs(self.expect(decision, reason)['internal']['needs_reconciliation'], True)

    def test_check_and_send_require_current_terms_and_proof(self):
        for obj in (self.terms, self.record['proof'][0]):
            with self.subTest(keys=list(obj)), patch.dict(obj, until=DAY):
                ref = self.expect('offer', 'checked_facts')['ref']
                self.record['as_of'] = TOMORROW
                self.add('checked', ref=ref)
                self.add('sent', TOMORROW, ref=ref, receipt=RECEIPT)
                self.conflict()
                self.events.clear()
                self.add('checked', TOMORROW, ref=ref)
                self.conflict()
                self.events.clear()
                self.record['as_of'] = DAY

    def test_expired_check_is_private_but_a_late_send_conflicts(self):
        self.add('checked')
        self.record['as_of'] = UNTIL
        self.expect('wait', 'checked')
        self.record['as_of'] = '2026-12-24'
        with self.subTest(state='expired check'):
            self.expect('hold', 'expired')
        self.add('sent', self.record['as_of'], receipt=RECEIPT)
        self.conflict()

    def test_expired_choice_and_late_signature(self):
        self.send()
        ref = self.choose('shop')
        self.record['as_of'] = UNTIL
        self.assertEqual(self.expect('selected', 'buyer_choice')['ref'], ref)
        self.record['as_of'] = LATE
        with self.subTest(state='expired selection'):
            self.expect('hold', 'expired')
        self.signature(ref)['day'] = LATE
        self.conflict()
        self.events.pop()
        self.events[-1]['day'] = LATE
        self.conflict()

    def test_follow_up_only_when_due_and_useful(self):
        self.send()
        self.record['follow_up'] = self.window
        self.expect('follow_up', 'useful_update')
        with patch.dict(self.record, contact_allowed=False):
            self.expect('stop', 'contact_stopped')
        for fields in (dict(permitted=False), dict(useful=False), dict(due=TOMORROW)):
            with self.subTest(fields=fields), patch.dict(self.window, fields):
                self.expect('wait', 'sent')
                self.add('followed', receipt=RECEIPT)
                self.conflict()
                self.events.pop()
        with patch.dict(self.window, due=TOMORROW, until=DAY):
            self.invalid()
        self.record['as_of'] = UNTIL
        self.expect('follow_up', 'useful_update')
        self.add('followed', UNTIL, receipt=RECEIPT)
        self.expect('wait', 'followed')
        self.add('followed', UNTIL, receipt=RECEIPT)
        self.conflict()
        self.events.pop()
        self.add('choice', UNTIL, receipt=RECEIPT, items=['shop'])
        self.expect('selected', 'buyer_choice')

    def test_declined_from_each_eligible_stage_is_terminal(self):
        self.send()
        self.record['follow_up'] = self.window
        for stage in ('sent', 'followed', 'chosen'):
            with self.subTest(stage=stage):
                if stage == 'followed':
                    self.add('followed', receipt=RECEIPT)
                if stage == 'chosen':
                    self.choose('shop')
                self.add('declined', receipt=RECEIPT)
                self.expect('closed', 'declined')
                self.add('choice', receipt=RECEIPT, items=['shop'])
                self.conflict()
                del self.events[-2:]

    def test_late_follow_up(self):
        self.send()
        self.record.update(follow_up=dict(self.window, until=DAY), as_of=TOMORROW)
        self.expect('wait', 'sent')
        self.add('followed', TOMORROW, receipt=RECEIPT)
        self.conflict()
