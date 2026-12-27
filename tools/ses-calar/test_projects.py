"""Isolated checks for project media in the local player."""
import importlib.util
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import unittest
from unittest.mock import patch
from urllib.parse import urlencode


class ProjectLibraryTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.desk = Path(temp.name) / "Desktop"
        self.data = Path(temp.name) / "Data"
        spec = importlib.util.spec_from_file_location("player", Path(__file__).with_name("server.py"))
        self.app = importlib.util.module_from_spec(spec)
        with patch.dict(os.environ, SES_DESK=str(self.desk), SES_DATA=str(self.data)):
            spec.loader.exec_module(self.app)
        self.app.length = lambda path: 20
        self.project = Path(self.app.ROOT) / "00 - Bag project"
        self.project.mkdir(parents=True)
        self.legacy = self.desk / "DxB Global - Astra"
        self.legacy.mkdir()
        (self.legacy / "Original.mp4").write_bytes(b"old")

    def test_project_before_legacy(self):
        (self.project / "Film.mp4").write_bytes(b"new")
        groups = self.app.library()["films"]
        self.assertEqual(groups[0]["name"], "Bag project")
        self.assertEqual(groups[0]["items"][0]["id"], "film/@00 - Bag project/Film.mp4")
        self.assertEqual(groups[1]["items"][0]["id"], "film/DxB Global - Astra/Original.mp4")

    def test_films_are_grouped_by_content_not_by_maker(self):
        (self.legacy / "Original.mp4").unlink()
        for n in ("C - Astra.mp4", "C4 - Opus - Robot Offices.mp4", "D - Opus 5.6.mp4", "Night.png"):
            (self.legacy / n).write_bytes(b"x")
        (self.desk / "DXB GLOBAL - Gece Üç").mkdir()
        (self.desk / "DXB GLOBAL - Gece Üç" / "02 - Maket.mp4").write_bytes(b"x")
        group, = self.app.library()["films"]
        self.assertEqual(group["name"], "Gece üç")
        self.assertEqual([i["sub"] for i in group["items"]], ["Robotların çalıştığı ofisler", "İnsanların çalıştığı bina",
                                                              "Ekranlı ofisler", "Ekranlı ofisler", ""])
        self.assertEqual({i["name"]: i["by"] for i in group["items"]}["D - Opus 5.6"], "Opus")

    def test_recordings_lie_with_their_advertisement(self):
        root = self.project.parent
        for rel in ("00 - Çanta reklamı/01 - İlk kayıt · elendi.wav", "00 - Çanta reklamı/09 - Babamın Çantası.wav",
                    "01 - Güncel holding reklamı/06 - Gece üç/Okuyuş 1.wav", "01 - Güncel holding reklamı/03 - Yeni ses/ses 1.wav",
                    "03 - Önceki reklam denemeleri/Dört reklam/1/A.wav", "05 - Diğer ses örnekleri/Belgesel/B.wav",
                    "06 - Belgesel sesleri/C.wav", "07 - Yeni iş/D.wav"):
            (root / rel).parent.mkdir(parents=True, exist_ok=True)
            (root / rel).write_bytes(b"x")
        got = {f["name"]: [(i["name"], i["sub"]) for i in f["items"]] for f in self.app.library()["folders"]}
        self.assertEqual(got["Çanta reklamı"], [("09 - Babamın Çantası", "Babamın Çantası"), ("01 - İlk kayıt · elendi", "Elenen kayıtlar")])
        self.assertEqual(got["Gece üç"], [("Okuyuş 1", "Okuyuşlar")])
        self.assertEqual(got["DxB tanıtımı"], [("ses 1", "Yeni ses"), ("A", "Dört reklam")])
        self.assertEqual(sorted(got["Belgesel sesleri"]), [("B", "Seslendirme örneği"), ("C", "")])
        self.assertEqual(got["Yeni iş"], [("D", "")])

    def test_project_types_and_order_with_audio(self):
        names = ["1.mp4", "2.png", "3.jpg", "10.mov", "11.webm"]
        for name in reversed(names + ["Voice.wav", "Not media.txt"]):
            (self.project / name).write_bytes(b"fixture")
        additional = self.project.parent / "01 - Example"
        additional.mkdir()
        (additional / "Video.mp4").write_bytes(b"other")
        library = self.app.library()
        self.assertEqual([g["name"] for g in library["films"]], ["Bag project", "Example", "Gece üç"])
        items = library["films"][0]["items"]
        self.assertEqual([i["id"] for i in items], ["film/@00 - Bag project/" + n for n in names])
        self.assertEqual([i["film"] for i in items], ["film", "resim", "resim", "film", "film"])
        for item, name in zip(items, names):
            self.assertEqual(Path(self.app.place(item["id"])), self.project / name)
        voice, = library["folders"][0]["items"]
        self.assertEqual(voice["id"], "00 - Bag project/Voice.wav")
        self.assertEqual(Path(self.app.place(voice["id"])), self.project / "Voice.wav")

    def test_hidden_and_indirect_paths_stay_out(self):
        root = self.project.parent
        outside = self.desk / "External"
        outside.mkdir()
        (outside / "X.mp4").touch()
        (root / "Alias").symlink_to(outside, target_is_directory=True)
        (self.project / "Link.mp4").symlink_to(outside / "X.mp4")
        (self.project / ".temp.mp4").touch()
        (root / ".draft").mkdir()
        (root / ".draft" / "X.mp4").touch()
        (self.project / "Nested").mkdir()
        (self.project / "Nested" / "X.mp4").touch()
        (self.project / "Folder.mp4").mkdir()
        self.assertEqual([g["name"] for g in self.app.library()["films"]], ["Gece üç"])
        for relative in ("../X.mp4", "./X.mp4", ".draft/X.mp4", "Alias/X.mp4",
                         "00 - Bag project/Link.mp4", "00 - Bag project/.temp.mp4",
                         "00 - Bag project/../Voice.wav", "00 - Bag project/Nested/X.mp4"):
            with self.subTest(relative=relative):
                self.assertIsNone(self.app.place("film/@" + relative))

    def connect(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), self.app.H)
        self.app.PORT = server.server_port
        thread = threading.Thread(target=server.serve_forever, args=(0.05,), daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(thread.join)
        self.addCleanup(server.shutdown)
        client = HTTPConnection("127.0.0.1", server.server_port, timeout=2)
        self.addCleanup(client.close)
        return client

    def post(self, client, path, item, status=200, **payload):
        client.request("POST", path, body=json.dumps({"id": item, **payload}))
        with client.getresponse() as response:
            self.assertEqual(response.status, status)
            return json.load(response)

    def check_rename(self, client, original, renamed):
        self.post(client, "/heart", original, on=True)
        self.post(client, "/said", original, v="good")
        self.post(client, "/note", original, do="add", kind="not", text="Check the rain", sec=1.5)
        self.assertEqual(self.post(client, "/rename", original, name="New")["id"], renamed)
        library = self.app.library()
        self.assertEqual(library["hearts"], [renamed])
        self.assertEqual(library["said"], {renamed: {"v": "good", "q": []}})
        note, = library["notes"]
        self.assertEqual((note["id"], note["text"], note["sec"]), (renamed, "Check the rain", 1.5))

    def test_stream_and_rename(self):
        client = self.connect()
        original = "film/@00 - Bag project/Çanta.mp4"
        renamed = "film/@00 - Bag project/New.mp4"
        (self.project / "Çanta.mp4").write_bytes(b"abcdef")
        client.request("GET", "/film?" + urlencode({"id": original}), headers={"Range": "bytes=1-3"})
        with client.getresponse() as response:
            self.assertEqual(response.status, 206)
            self.assertEqual(response.getheader("Content-Type"), "video/mp4")
            self.assertEqual(response.getheader("Content-Range"), "bytes 1-3/6")
            self.assertEqual(response.read(), b"bcd")
        self.check_rename(client, original, renamed)
        self.assertEqual((self.project / "New.mp4").read_bytes(), b"abcdef")

    def test_legacy_film_rename_keeps_metadata(self):
        self.check_rename(self.connect(), "film/DxB Global - Astra/Original.mp4", "film/DxB Global - Astra/New.mp4")
        self.assertEqual((self.legacy / "New.mp4").read_bytes(), b"old")

    def test_voice_rename_keeps_metadata(self):
        (self.project / "Voice.wav").write_bytes(b"voice")
        self.check_rename(self.connect(), "00 - Bag project/Voice.wav", "00 - Bag project/New.wav")
        self.assertEqual((self.project / "New.wav").read_bytes(), b"voice")

    def test_refused_renames_do_not_change_files(self):
        client = self.connect()
        original = "film/@00 - Bag project/Film.mp4"
        (self.project / "Film.mp4").write_bytes(b"movie")
        (self.project / "Other.mp4").write_bytes(b"other")
        for name in ("", "..", "Bad\\Name", "Bad\x00Name"):
            self.post(client, "/rename", original, status=400, name=name)
        self.post(client, "/rename", original, status=409, name="Other")
        self.assertEqual((self.project / "Film.mp4").read_bytes(), b"movie")
        self.assertEqual((self.project / "Other.mp4").read_bytes(), b"other")

    def test_project_trash_and_restore(self):
        client = self.connect()
        item = "film/@00 - Bag project/Film.mp4"
        path = self.project / "Film.mp4"
        path.write_bytes(b"movie")
        trashed = self.data / "trash"

        def fake_trash(cmd, **kwargs):
            self.assertEqual(cmd[:2], ["gio", "trash"])
            if cmd[2:] == [str(path)]:
                path.rename(trashed)
            elif cmd[2:] == ["--list"]:
                return subprocess.CompletedProcess(cmd, 0, stdout=f"trash:///Film.mp4\t{path}\n")
            else:
                self.assertEqual(cmd[2:], ["--restore", "trash:///Film.mp4"])
                trashed.rename(path)
            return subprocess.CompletedProcess(cmd, 0)

        self.post(client, "/heart", item, on=True)
        with patch.object(self.app.subprocess, "run", side_effect=fake_trash) as run:
            self.post(client, "/delete", item)
            self.assertFalse(path.exists())
            self.post(client, "/undelete", item)
            self.assertEqual(run.call_count, 3)
        self.assertEqual(path.read_bytes(), b"movie")
        self.assertEqual(self.app.library()["hearts"], [item])

    def test_project_thumbnail_and_waveform(self):
        self.app.length = lambda path: 0.5
        path = self.project / "Movie.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=128x72:d=0.5",
                        "-f", "lavfi", "-i", "sine=frequency=440:duration=0.5",
                        "-c:v", "libx264", "-c:a", "aac", str(path)], check=True)
        client = self.connect()
        query = urlencode({"id": "film/@00 - Bag project/Movie.mp4"})
        client.request("GET", "/thumb?" + query)
        with client.getresponse() as response:
            self.assertEqual(response.status, 200)
            self.assertEqual(response.getheader("Content-Type"), "image/jpeg")
            self.assertTrue(response.read().startswith(b"\xff\xd8"))
        client.request("GET", "/peaks?" + query)
        with client.getresponse() as response:
            self.assertEqual(response.status, 200)
            peaks = json.load(response)
            self.assertEqual(len(peaks), 260)
            self.assertEqual(max(peaks), 1)

    def test_duration_and_revision_for_overwrites_in_one_second(self):
        path = self.project / "Film.mp4"
        stamp = 1_700_000_000_100_000_000
        self.app.length = lambda p: int(Path(p).read_bytes()[:1]) if p == str(path) else 0
        versions = []
        for body, ns in ((b"1", stamp), (b"2", stamp + 1), (b"333", stamp + 1)):
            path.write_bytes(body)
            os.utime(path, ns=(ns, ns))
            item = self.app.library()["films"][0]["items"][0]
            self.assertEqual(item["at"], 1_700_000_000)
            self.assertEqual(item["sec"], int(body[:1]))
            versions.append(item["rev"])
        self.assertEqual(len(set(versions)), 3)

    def test_stream_announces_only_stable_media_changes(self):
        self.app.HEARTBEAT = 0.08
        client = self.connect()
        client.request("GET", "/events")
        path = self.project / "Movie.mp4"
        with client.getresponse() as response:
            def refresh():
                line = response.readline()
                self.assertEqual(response.readline(), b"\n")
                if line.startswith(b":"):
                    return False
                self.assertTrue(line.startswith(b"data:"))
                return json.loads(line[5:])["library"] == 1

            self.assertTrue(refresh())
            path.write_bytes(b"partial")
            self.assertFalse(refresh())
            path.write_bytes(b"complete")
            self.assertFalse(refresh())
            self.assertTrue(refresh())
            self.assertFalse(refresh())
            before = path.stat().st_mtime_ns
            path.write_bytes(b"revision")
            os.utime(path, ns=(before + 1, before + 1))
            self.assertFalse(refresh())
            self.assertTrue(refresh())
            (self.project / "extra.txt").touch()
            self.assertFalse(refresh())
            self.assertFalse(refresh())
            path.unlink()
            self.assertFalse(refresh())
            self.assertTrue(refresh())

    def test_notes_cli_prints_project_legacy_and_voice_paths(self):
        home = self.desk.parent
        data = home / ".local/share/dxb/ses-calar"
        data.mkdir(parents=True)
        paths = {
            "film/@00 - Bag project/Çanta.mp4": self.project / "Çanta.mp4",
            "film/DxB Global - Astra/Original.mp4": self.legacy / "Original.mp4",
            "00 - Bag project/Voice.wav": self.project / "Voice.wav",
        }
        notes = [dict(id=key, n=n, kind="not", when="today", done=False, text="Check", answers=[])
                 for n, key in enumerate(paths, 1)]
        (data / "notes.json").write_text(json.dumps(notes), encoding="utf-8")
        result = subprocess.run([sys.executable, "-IB", str(Path(__file__).with_name("notes.py"))],
                                env={**os.environ, "HOME": str(home)}, check=True, capture_output=True, text=True)
        for path in paths.values():
            self.assertIn(f"  {path}", result.stdout.splitlines())

    def test_event_stream_refreshes_open_library_on_connect(self):
        client = self.connect()
        client.request("GET", "/events")
        with client.getresponse() as response:
            self.assertEqual(response.status, 200)
            self.assertEqual(response.getheader("Content-Type"), "text/event-stream")
            line = response.readline()
            self.assertTrue(line.startswith(b"data:"))
            self.assertEqual(json.loads(line[5:])["library"], 1)


if __name__ == "__main__":
    unittest.main()
