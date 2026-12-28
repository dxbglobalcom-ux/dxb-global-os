"""Offline Stage 3 integration probe. All frame numbers are zero-based."""
import csv
import hashlib
import io
import json
import subprocess
import unittest
from datetime import datetime
from fractions import Fraction
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree

import comment_export as export


def run(*args, data=None):
    return subprocess.run(args, input=data, capture_output=True, check=True, timeout=30).stdout


def span(row):
    start, end = row["start_frame"], row["end_frame"]
    return [start, start if end is None else end]


class MediaTrial(unittest.TestCase):
    def round_trip(self, path, pixels):
        w, h = self.size
        ffmpeg = ("ffmpeg", "-v", "error", "-filter_threads", "1", "-threads", "1")
        run(*ffmpeg, "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{w}x{h}",
            "-framerate", "25", "-i", "pipe:0", "-an", "-c:v", "ffv1", "-threads", "1",
            path, data=pixels)
        probe = json.loads(run("ffprobe", "-v", "error", "-threads", "1", "-count_frames",
                               "-show_streams", "-show_format", "-of", "json", path))
        stream, = probe["streams"]
        rate = Fraction(stream["avg_frame_rate"])
        count = int(stream["nb_read_frames"])
        self.assertEqual((stream["width"], stream["height"]), self.size)
        self.assertEqual((rate, count, Fraction(probe["format"]["duration"])),
                         (25, self.count, self.count // 25))
        cut = dict(cut_id=path.stem, sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                   frame_count=count, fps=[rate.numerator, rate.denominator])
        decoded = run(*ffmpeg, "-i", path, "-an", "-threads", "1", "-pix_fmt", "gray",
                      "-f", "rawvideo", "pipe:1")
        self.assertEqual(len(decoded), count * self.area)
        return cut, decoded

    def check_pixels(self, decoded, revised):
        # Independent of the routed ranges and the edit operation.
        half = self.area // 2
        for n in range(self.count):
            top = 32 if revised and (50 <= n <= 74 or n == self.count - 1) else 0
            bottom = 12 if revised and n == 50 else 0
            expected = (bytes([self.level + top]) * half
                        + bytes([self.level + bottom]) * (half - 2) + n.to_bytes(2, "big"))
            actual = decoded[n * self.area:(n + 1) * self.area]
            self.assertTrue(actual == expected, f"Unexpected pixels on frame {n}")

    def edit(self, decoded, rows):
        result = bytearray(decoded)
        half = self.area // 2
        regions = {"lift": (0, half, 32), "lower": (half, self.area - 2, 12),
                   "end": (0, half, 32)}
        for row in rows:
            if row["kind"] == "general":
                continue
            left, right, delta = regions[row["comment_id"]]
            first, last = span(row)
            for n in range(first, last + 1):
                region = slice(n * self.area + left, n * self.area + right)
                result[region] = bytes(value + delta for value in result[region])
        return result

    def check_exports(self, rows, notes, version):
        spec = export.snap_fps(float(Fraction(*rows[0]["fps"])))
        converted = []
        for row in rows:
            start, end = span(row)
            converted.append(export.CommentRow(
                row["comment_id"], None, row["author"], "", row["text"],
                None if start is None else start / spec.fps,
                None if end is None else (end + 1) / spec.fps,
                False, datetime(2026, 12, 28), {"C1": 1, "C2": 2}[row["cut_id"]]))
        self.assertEqual([r.version_number for r in converted], [version] * len(notes))
        markers = export.build_markers(converted, spec)
        last = self.count - 1
        labels = [f"Reviewer: {note['text']}" for note in notes]
        last_time = (str(last / 25), str(self.count / 25))
        if version == 1:
            expected = [(50, 25, " — ".join(labels[:2])), (last, 1, labels[2])]
            times = [("2.0", "3.0"), ("2.0", "2.04"), last_time, ("", "")]
        else:
            expected = [(last, 1, labels[0])]
            times = [last_time]
        self.assertEqual([(m.frames, m.duration_frames, m.text) for m in markers], expected)
        self.assertEqual([m.note for m in markers], [""] * len(expected))
        xml = ElementTree.fromstring(export.to_fcpxml(markers, spec, rows[0]["cut_id"], self.count))
        self.assertEqual(xml.find(".//project").get("name"), f"C{version} — comments")
        self.assertEqual([m.attrib for m in xml.iter("marker")],
                         [dict(start=f"{n}/25s", duration=f"{d}/25s", value=t)
                          for n, d, t in expected])
        records = list(csv.DictReader(io.StringIO(export.to_csv(converted, spec))))
        self.assertEqual([r["version_number"] for r in records], [str(version)] * len(notes))
        self.assertEqual([(r["comment_id"], r["body"], r["timecode_start_seconds"],
                           r["timecode_end_seconds"]) for r in records],
                         [(n["comment_id"], n["text"], *t) for n, t in zip(notes, times)])
        if version == 2:
            self.assertEqual(records[0]["timecode_smpte"], f"00:00:{last // 25:02d}:24")

    def test_three_orders(self):
        from bench import bind_correction, route_comments
        from test_rehearsal import checked_packet, load

        levels = {"shore": 40, "pine": 100, "bell": 160}
        self.assertEqual(set(load("cases")), set(levels))
        for client, level in levels.items():
            with self.subTest(client=client), TemporaryDirectory() as folder:
                self.level = level
                packet = checked_packet(client)
                self.assertEqual(packet["status"], "ready")
                self.assertEqual(packet["stage"], "editorially_checked")
                identity = {k: packet[k] for k in ("client_id", "job_id", "handoff_id")}
                delivery = packet["delivery"]
                self.size = {"9:16": (36, 64), "16:9": (64, 36)}[delivery["format"]]
                self.area = self.size[0] * self.size[1]
                self.assertIn(delivery["seconds"], (15, 20))
                self.count = delivery["seconds"] * 25
                field = bytes([self.level]) * (self.area - 2)
                raw = b"".join(field + bytes((n // 256, n % 256)) for n in range(self.count))
                source, before = self.round_trip(Path(folder) / "C1.mkv", raw)
                self.check_pixels(before, False)

                def note(key, text, start=None, end=None):
                    return dict(comment_id=key, client_id=packet["client_id"], job_id=packet["job_id"],
                                cut_id="C1", cut_sha256=source["sha256"], author="Reviewer",
                                text=text, start_frame=start, end_frame=end)

                notes = [note("lift", "Brighten the top half by 32 levels on frames 50–74.", 50, 74),
                         note("lower", "On frame 50 add 12 below the midpoint, except the counter.", 50),
                         note("end", "Lift the top half by 32 on the last frame only.", self.count - 1),
                         note("keep", "Keep the frame counter intact throughout.")]
                excluded = [dict(note("foreign", "Crop the shot.", 50), client_id="other"),
                            dict(note("file", "Darken the shot.", 50), cut_sha256="0" * 64)]
                batch = dict(identity, batch_id="B1", comments=notes + excluded)
                review = dict(identity, cuts=[source], current_cut_id="C1", seen={}, revisions=[])
                routed = route_comments(review, batch)
                rows = routed["rows"]
                kinds = ("range", "frame", "frame", "general")
                self.assertEqual(rows, [
                    dict(n, batch_id="B1", handoff_id=packet["handoff_id"], fps=[25, 1], kind=k)
                    for n, k in zip(notes, kinds)])
                aside = [dict(comment_id="foreign", reason="identity_mismatch"),
                         dict(comment_id="file", reason="stale_cut")]
                self.assertEqual(routed["set_aside"], aside)
                seen = {n["comment_id"]: dict(n, batch_id="B1", handoff_id=packet["handoff_id"])
                        for n in notes}
                state = dict(review, seen=seen, revisions=[["C1", "B1"]])
                self.assertEqual(routed["review"], state)
                self.assertEqual(routed["revision_count"], 1)
                retry = route_comments(routed["review"], batch)
                duplicates = [dict(comment_id=n["comment_id"], reason="duplicate") for n in notes]
                self.assertEqual(retry, dict(rows=[], set_aside=duplicates + aside,
                                             revision_count=1, review=state))
                self.check_exports(rows, notes, version=1)

                target, after = self.round_trip(Path(folder) / "C2.mkv", self.edit(before, rows))
                self.assertNotEqual(source["sha256"], target["sha256"])
                manifest = dict(retry["review"], cuts=[source, target])
                items, checks = [], []
                for row in rows:
                    frames = span(row) if row["kind"] != "general" else [0, self.count - 1]
                    key = row["comment_id"]
                    items.append(dict(comment_id=key, before=frames, after=frames))
                    checks.append(dict(comment_id=key,
                                       before=dict(cut_id="C1", sha256=source["sha256"], frames=frames),
                                       after=dict(cut_id="C2", sha256=target["sha256"], frames=frames)))
                correction = dict(identity, from_cut_id="C1", to_cut_id="C2", items=items)
                self.assertEqual(bind_correction(manifest, correction), dict(identity, status="bound", checks=checks))
                self.check_pixels(after, True)
                wrong = bytearray(after)
                wrong[75 * self.area] += 32
                with self.assertRaisesRegex(AssertionError, "Unexpected pixels on frame 75$"):
                    self.check_pixels(wrong, True)

                current = dict(manifest, current_cut_id="C2")
                late = dict(identity, batch_id="B2", comments=[note("late", "Trim here.", 50)])
                self.assertEqual(route_comments(current, late), dict(
                    rows=[], set_aside=[dict(comment_id="late", reason="stale_cut")],
                    revision_count=1, review=current))

                last = target["frame_count"] - 1
                fresh = dict(note("counter", "Check the final counter after the lift.", last),
                             cut_id=target["cut_id"], cut_sha256=target["sha256"])
                request = dict(late, comments=[notes[2], *late["comments"], fresh])
                second = route_comments(current, request)
                retained = dict(fresh, batch_id="B2", handoff_id=packet["handoff_id"])
                updated = dict(current, seen=seen | {"counter": retained},
                               revisions=[["C1", "B1"], ["C2", "B2"]])
                self.assertEqual(second, dict(
                    rows=[dict(retained, fps=target["fps"], kind="frame")],
                    set_aside=[dict(comment_id="end", reason="duplicate"),
                               dict(comment_id="late", reason="stale_cut")],
                    revision_count=2, review=updated))
                self.check_exports(second["rows"], [fresh], version=2)


if __name__ == "__main__":
    unittest.main()
