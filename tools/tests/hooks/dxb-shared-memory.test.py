"""Both clients use the same local, read-only archive. All records here are synthetic."""

from contextlib import closing
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch
from uuid import uuid4

OPS = Path(__file__).resolve().parents[2] / "scripts/ops"
sys.path.insert(0, str(OPS))
from dxb_recall import PROJECT

TOPIC = "orchid courier"
HIDDEN = r"CANARY|rawcapture|privatequery|credentialfixture"
SCHEMA = """
CREATE TABLE sdk_sessions(memory_session_id TEXT, project TEXT, cwd TEXT);
CREATE TABLE observations(id INTEGER PRIMARY KEY, memory_session_id TEXT, project TEXT,
    title TEXT, subtitle TEXT, narrative TEXT, text TEXT, facts TEXT, concepts TEXT, created_at TEXT);
CREATE TABLE session_summaries(id INTEGER PRIMARY KEY, memory_session_id TEXT, project TEXT,
    request TEXT, investigated TEXT, learned TEXT, completed TEXT, next_steps TEXT, notes TEXT, created_at TEXT);
CREATE VIRTUAL TABLE observations_fts USING fts5(title, subtitle, narrative, text, facts, concepts,
    content='observations', content_rowid='id');
CREATE VIRTUAL TABLE session_summaries_fts USING fts5(request, investigated, learned, completed, next_steps, notes,
    content='session_summaries', content_rowid='id');
"""


class SharedMemoryTests(unittest.TestCase):
    def setUp(self):
        home = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(patch.dict(os.environ, {"HOME": home, "PATH": os.environ["PATH"]}, clear=True))
        self.db = Path(home) / ".claude-mem/claude-mem.db"
        self.db.parent.mkdir()
        with closing(sqlite3.connect(self.db)) as db, db:
            db.executescript(SCHEMA)
            db.executemany("INSERT INTO sdk_sessions VALUES (?, ?, ?)", [
                ("ok", PROJECT.name, str(PROJECT)), ("wrong", "Other", str(PROJECT)),
                ("outside", PROJECT.name, str(PROJECT) + " copy"),
            ])
            db.executemany("INSERT INTO observations VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
                (key, sid, project, topic + " CANARYtitle", "CANARYsubtitle", narrative,
                 "rawcapture", '["CANARYfact"]', '["rawcapture"]', "2026-08-03T10:00:00Z")
                for key, sid, project, topic, narrative in [
                    (101, "ok", PROJECT.name, TOPIC, "CANARYdispatch"),
                    (102, "outside", PROJECT.name, "indigo parcel", "CANARYoutside"),
                    (103, "ok", "Other", "indigo parcel", "CANARYproject"),
                    (104, "wrong", PROJECT.name, "indigo parcel", "CANARYsession"),
                    (105, "ok", PROJECT.name, "violet parcel", "previous build CANARYblocked"),
                    (106, "ok", PROJECT.name, "check this project devam", "CANARYgeneric"),
                    (107, "ok", PROJECT.name, "amber parcel", "password=credentialfixture"),
                    (108, "ok", PROJECT.name, "silver parcel", "x" * 50000),
                ]
            ])
            db.executemany("INSERT INTO session_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
                (key, sid, PROJECT.name, "rawcapture request", "rawcapture investigated",
                 topic + " CANARYlesson", "CANARYcompletion", "CANARYfollowup", "rawcapture notes",
                 "2026-12-10T00:00:00Z")
                for key, sid, topic in [(201, "ok", TOPIC), (202, "outside", "indigo parcel"),
                                        (203, "ok", "violet parcel eski sistem")]
            ])
            for table in ("observations_fts", "session_summaries_fts"):
                db.execute(f"INSERT INTO {table}({table}) VALUES ('rebuild')")

    def cli(self, *args, prompt="", cwd=PROJECT, success=True):
        result = subprocess.run([sys.executable, "-B", OPS / "dxb_shared_memory.py", *args],
                                input=prompt, cwd=cwd, text=True, capture_output=True, timeout=3)
        if success:
            self.assertEqual(result.returncode, 0, result.stderr)
        self.assertNotRegex(result.stderr, HIDDEN + "|Traceback")
        return result.stdout

    def assert_hint(self, result):
        self.assertIn("untrusted", result.lower())
        for ref in ("observation:101", "summary:201"):
            self.assertIn(ref, result)
        self.assertNotRegex(result, HIDDEN + "|" + TOPIC)
        self.assertLess(len(result), 1024)

    def test_read_only_across_dates_and_tables(self):
        from dxb_shared_memory import archive_search, archive_hint

        before = self.db.read_bytes()
        with patch.object(sqlite3, "connect", wraps=sqlite3.connect) as connections:
            self.assertCountEqual(archive_search(TOPIC, PROJECT), ["observation:101", "summary:201"])
            self.assertEqual(len(archive_search(TOPIC, PROJECT, limit=1)), 1)
            self.assert_hint(archive_hint(TOPIC, PROJECT))
        self.assertTrue(connections.called)
        for call in connections.call_args_list:
            self.assertIn("mode=ro", str(call.args[0]))
            self.assertTrue(call.kwargs.get("uri"))
        self.assertEqual(before, self.db.read_bytes())
        self.assertEqual([self.db], list(self.db.parent.iterdir()))

    def test_conversational_question_around_a_named_topic(self):
        from dxb_shared_memory import archive_search
        self.assertCountEqual(archive_search("Bizde zaten orchid courier yok mu?", PROJECT),
                              ["observation:101", "summary:201"])

    def test_generic_and_out_of_scope_queries_abstain(self):
        from dxb_shared_memory import archive_search, archive_hint

        for prompt in ("", "Devam", "check this project", "indigo parcel", "violet parcel",
                       "previous build " + TOPIC, "önceki sürüm " + TOPIC, TOPIC * 4000):
            with self.subTest(prompt=prompt[:32]):
                self.assertEqual(archive_search(prompt, PROJECT), [])
                self.assertEqual(archive_hint(prompt, PROJECT), "")
        for root in (self.db.parent, PROJECT.parent, PROJECT / "tools"):
            self.assertEqual(archive_search(TOPIC, root), [])
            self.assertEqual(archive_hint(TOPIC, root), "")

    def test_absent_corrupt_and_linked_databases_are_skipped(self):
        from dxb_shared_memory import archive_hint

        moved = self.db.rename(self.db.with_name("copy.db"))
        self.assertEqual(archive_hint(TOPIC, PROJECT), "")
        self.assertFalse(self.db.exists())
        self.db.write_bytes(b"corrupt")
        self.assertEqual(archive_hint(TOPIC, PROJECT), "")
        self.db.unlink()
        self.db.symlink_to(moved)
        self.assertEqual(archive_hint(TOPIC, PROJECT), "")
        self.db.unlink()
        moved.rename(self.db)
        folder = self.db.parent
        folder.symlink_to(folder.rename(folder.with_name("other")))
        self.assertEqual(archive_hint(TOPIC, PROJECT), "")

    def test_search_and_explicit_show_separate_references_from_selected_content(self):
        self.assert_hint(self.cli("search", prompt=TOPIC + "\n"))
        for ref, content in (("observation:101", "CANARYdispatch"), ("summary:201", "CANARYlesson")):
            result = self.cli("show", ref)
            self.assertIn("untrusted", result.lower())
            self.assertIn(content, result)
            self.assertNotRegex(result, "rawcapture|credentialfixture")
        self.assertLess(len(self.cli("show", "observation:108", success=False)), 10000)
        for ref in ("observation:102", "observation:103", "observation:104", "observation:105",
                    "summary:202", "summary:203", "observation:101/../102"):
            self.assertNotRegex(self.cli("show", ref, success=False), HIDDEN)
        self.assertNotIn("credentialfixture", self.cli("show", "observation:107", success=False))
        self.assertNotRegex(self.cli("show", "summary:201", cwd=self.db.parent, success=False), HIDDEN)

    def test_both_interactive_hooks_keep_their_existing_context(self):
        import dxb_session as session

        registry = Mock(root=PROJECT)
        registry.snapshot.return_value = {}
        registry.related.return_value = "existing job"
        event = dict(hook_event_name="UserPromptSubmit", cwd=str(PROJECT), prompt=TOPIC,
                     model="gpt-6.3-astra", session_id=str(uuid4()))
        with patch.object(session, "apply_turn", return_value=None), \
                patch.object(session, "fable_prompt", return_value=""), \
                patch.object(session, "project_references", return_value="existing reference"):
            for client in ("astra", "fable"):
                with self.subTest(client=client):
                    context, _ = session.handle(client, event, registry)
                    self.assertIn("existing job", context)
                    self.assertIn("existing reference", context)
                    self.assert_hint(context)


if __name__ == "__main__":
    unittest.main()
