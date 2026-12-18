"""Run the isolated entry point against local, disposable fixture files."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

from office_fixtures import DESK, PUBLIC, OfficeCase


class Command(OfficeCase):
    def setUp(self):
        super().setUp()
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.paths = [self.root / (name + '.json') for name in ('message', 'record', 'dir', 'cat')]
        for path, obj in zip(self.paths, self.args):
            path.write_bytes(json.dumps(obj).encode())

    def command(self, *args, status=0):
        proc = subprocess.run([sys.executable, '-I', '-B', 'office.py', *args], cwd=DESK,
                              stdin=subprocess.DEVNULL, capture_output=True, timeout=5)
        self.assertEqual(proc.stderr, b'')
        self.assertEqual(proc.returncode, status)
        self.assertNotIn(str(self.root).encode(), proc.stdout)
        self.assertNotIn(self.message['body'].encode(), proc.stdout)
        return json.loads(proc.stdout)

    def test_cli_matches_import_and_writes_nothing(self):
        expected = self.expect('offer', 'checked_facts')

        def snapshot():
            return {p: p.stat().st_mtime_ns for root in (self.root, DESK)
                    for p in root.rglob('*') if p.is_file()}

        before = snapshot()
        self.assertEqual(self.command(*self.paths), expected)
        self.assertEqual(self.command(*self.paths), expected)
        self.assertEqual(self.command(*self.paths, '--customer'),
                         dict(PUBLIC, customer=expected['customer']))
        self.assertEqual(snapshot(), before)

    def test_all_seven_relevant_options_reach_the_buyer(self):
        self.scope.update(requested=[], supplied=[], declined=[],
                          needs=['local-voice', 'paid-campaign', 'launch-video', 'ongoing-search',
                                 'missing-product-images', 'ongoing-care', 'training-guide'])
        self.paths[1].write_text(json.dumps(self.record))
        buyer = self.command(*self.paths, '--customer')
        self.assertEqual(buyer, dict(PUBLIC, customer=self.expect('offer', 'checked_facts')['customer']))
        customer = buyer['customer']
        options = ['dub', 'ads', 'film', 'search', 'photos', 'care', 'guide']
        self.assertEqual(customer['options'], options)
        self.assertEqual([x['id'] for x in customer['lines']], ['shop', *options])
        self.assertEqual(customer['totals'], dict(requested=dict(once=310000, month=0),
                                                  with_options=dict(once=483000, month=104000)))
        self.assertEqual(set(customer['option_totals']), set(options))
        for code in options:
            self.check_billed_line(customer['draft'], 'en', self.item(code))

    def test_redacted_outputs(self):
        self.record['intent'] = 'stop'
        self.paths[1].write_text(json.dumps(self.record))
        self.assertEqual(self.command(*self.paths), self.expect('stop', 'contact_stopped'))
        self.assertEqual(self.command(*self.paths, '--customer'), dict(PUBLIC, customer=None))
        self.assertEqual(self.command('--customer', status=2), dict(PUBLIC, customer=None))
        self.assertEqual(self.command(*self.paths, '--invalid', status=2)['decision'], 'invalid')

    def test_boundary_and_bad_json(self):
        path = self.paths[0]
        original = path.read_bytes()
        path.write_bytes(original.ljust(1024**2))
        self.assertEqual(self.command(*self.paths)['decision'], 'offer')
        for raw in (original.ljust(1024**2+1), b'{', b'\xff', b'{}', b'{"a":NaN}',
                    original.replace(b'{', b'{"key":"inquiry",', 1)):
            with self.subTest(length=len(raw)):
                path.write_bytes(raw)
                result = self.command(*self.paths, status=2)
                self.assertEqual((result['decision'], result['reason']), ('invalid', 'invalid_input'))
                self.assertEqual(result['internal'], {})
                self.assertIsNone(result['customer'])
                self.assertIsNone(result['ref'])
        path.write_bytes(original)
        # A duplicate in a nested object is just as invalid as one at the top level.
        record = self.paths[1]
        raw = record.read_bytes()
        record.write_bytes(raw.replace(b'"revisions":', b'"revisions": 2, "revisions":', 1))
        self.assertEqual(self.command(*self.paths, status=2)['reason'], 'invalid_input')
        record.write_bytes(raw)
        for path in self.paths[1:]:
            raw = path.read_bytes()
            path.write_bytes(raw.replace(b'{', b'{"source":"trial",', 1))
            self.assertEqual(self.command(*self.paths, '--customer', status=2), dict(PUBLIC, customer=None))
            path.write_bytes(raw)

    def test_local_regular_file_only(self):
        link = self.root / 'link'
        link.symlink_to(self.paths[0])
        fifo = self.root / 'pipe'
        os.mkfifo(fifo)
        for bad in (link, fifo, self.root, self.root/'missing', '/dev/null', '-', 'file:///wrong'):
            with self.subTest(path=bad):
                result = self.command(bad, *self.paths[1:], '--customer', status=2)
                self.assertEqual(result, dict(PUBLIC, customer=None))
