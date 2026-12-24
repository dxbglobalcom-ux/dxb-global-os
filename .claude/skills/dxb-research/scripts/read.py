#!/usr/bin/env python3
"""ONE COMMAND TO READ — several pages together, saved whole, and only what the question needs printed.

WHY. Measured on a real research (skill loop, 2026-12-24): a researcher opened pages one after another
(a loop of fetch.py, then a loop of reddit readers: 47 s and 35 s of waiting in a row), got only the
first 1,500 characters of each on the screen, read fetch.py's source to find `--out`, fetched again, and
then wrote its own sed / grep / python for every saved page, because some doors save a page wrapped in
JSON. The lead did the same with the sweep's folder. This command is those steps, once.

  read.py URL [URL ...] [--find "word|word"] [--dir DIR]
        reads every address at the same time (a Reddit thread with its comments through the platform's
        own reader, every other page through the reading chain, fetch.py), saves each page whole as
        DIR/NN-host.md in plain text, and prints for each page the lines that carry the words
        (without --find: the first lines of its prose). DIR is new when not given; its path is printed.

  read.py URL [URL ...] --comments [--find "word|word"]
        the same, and a YouTube address is read as its comments (what people say) instead of the
        video's own words.

  read.py --saved PATH [PATH ...] [--find "word|word"]
        looks again in pages already saved (files, or folders of *.md), without the network.

  read.py --sweep DIR [--find "word|word"]
        a sweep folder (sweep.sh's <outdir>): which channels answered, what each one found
        (title, address, snippet), and the pages the sweep has already read, the same way.

The screen never carries more than about 18,000 characters; what is cut is said, with the file to open.
A page that could not be read is named with the doors that were tried. Read only.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
BIN = HERE.parent / "bin"
TOTAL = 18000            # characters the whole print may take
DEADLINE = 150           # seconds the reading may take in all
YOUTUBE = re.compile(r"(?:youtube\.com/watch\?|youtu\.be/)", re.I)
REDDIT = re.compile(r"reddit\.com/r/[^/]+/comments/[a-z0-9]+", re.I)
IMG = re.compile(r"!\[[^\]]*\]\([^)]*\)")
LINK = re.compile(r"\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)")
SENT = re.compile(r"(?<=[.!?])\s+")
_JSON = json.JSONDecoder()


def unwrap(text: str) -> str:
    """A door that answers in JSON ({"markdown": "..."}) is turned into the page's own text."""
    t = text.lstrip()
    if not t.startswith("{"):
        return text
    try:
        d, _ = _JSON.raw_decode(t)
    except ValueError:
        return text
    if isinstance(d, dict):
        for k in ("markdown", "content", "text", "body"):
            v = d.get(k)
            if isinstance(v, str) and len(v) >= 40:
                return v
    return text


def flat(yaml_text: str) -> str:
    """A platform reader's list (a thread with its comments, a video's comments) as one line a voice:
    `[POST · author · score 12] the words`, so a comment is never cut in the middle of a sentence."""
    try:
        import yaml
        data = yaml.safe_load(yaml_text)
    except Exception:
        return yaml_text
    if not isinstance(data, list) or not all(isinstance(o, dict) for o in data):
        return yaml_text
    out = []
    for o in data:
        words = re.sub(r"\s+", " ", str(o.get("text") or o.get("body") or o.get("title") or "")).strip()
        if not words:
            continue
        tag = [str(o[k]).strip() if k in ("type", "author") else f"{k} {str(o[k]).strip()}"
               for k in ("type", "author", "score", "likes", "time", "date") if str(o.get(k) or "").strip()]
        out.append(f"[{' · '.join(tag)}] {words}")
    return "\n".join(out) if out else yaml_text


def is_error(text: str) -> bool:
    """A door's own error text is not a page (a dead address answered 'MCP ERROR ...' and was counted read)."""
    return text.lstrip()[:60].startswith(("MCP ERROR", "isError"))


def plain(text: str) -> str:
    """Pictures and link addresses out, blank lines closed up: what a reader would see."""
    t = IMG.sub("", text)
    t = LINK.sub(lambda m: m.group(1), t)
    out = []
    for ln in t.splitlines():
        ln = re.sub(r"[ \t]+", " ", ln).strip()
        if ln:
            out.append(ln)
    return "\n".join(out)


def prose_head(text: str, want: int) -> str:
    try:
        sys.path.insert(0, str(HERE))
        import rlib  # the skill's own: drops the site menu
        body = rlib.strip_boilerplate(text, want * 2)
    except Exception:
        body = text
    return plain(body)[:want]


def matches(text: str, pat: re.Pattern, limit: int, width: int = 320) -> tuple[list[str], int]:
    """Lines (a long line: its sentences) that carry the words, each cut around the hit."""
    found, seen, total = [], set(), 0
    for ln in plain(text).splitlines():
        parts = SENT.split(ln) if len(ln) > width else [ln]
        for p in parts:
            m = pat.search(p)
            if not m:
                continue
            if len(p) > width:
                a = max(0, m.start() - width // 2)
                p = ("…" if a else "") + p[a:a + width] + ("…" if a + width < len(p) else "")
            key = p.lower()
            if key in seen:
                continue
            seen.add(key)
            total += 1
            if len(found) < limit:
                found.append(p)
    return found, total


def compile_find(s: str | None) -> re.Pattern | None:
    if not s:
        return None
    s = s.replace("\\|", "|")  # the tools page writes the bar as \| inside a table
    try:
        return re.compile(s, re.I)
    except re.error:
        return re.compile("|".join(re.escape(x) for x in s.split("|") if x), re.I)


def host(u: str) -> str:
    m = re.match(r"https?://(?:www\.)?([^/?#]+)", u)
    return re.sub(r"[^A-Za-z0-9.-]", "_", m.group(1) if m else "x")


def _env() -> dict:
    e = dict(os.environ)
    e["PATH"] = f"{BIN}:{e.get('PATH', '')}"
    e["OPENCLI_WINDOW"] = "background"
    return e


def read_reddit(url: str, out: Path, tmo: int) -> tuple[bool, str]:
    try:
        r = subprocess.run(["opencli", "reddit", "read", url, "--limit", "100", "-f", "yaml"],
                           capture_output=True, text=True, timeout=tmo, env=_env())
    except Exception as e:  # timeout, opencli missing
        return False, f"reddit reader: {str(e)[:80]}"
    if r.returncode == 0 and len(r.stdout) >= 300:
        out.write_text(flat(r.stdout), encoding="utf-8")
        return True, "reddit reader (with comments)"
    return False, f"reddit reader rc={r.returncode} {(r.stderr or '').strip()[:80]}"


def read_comments(url: str, out: Path, tmo: int) -> tuple[bool, str]:
    try:
        r = subprocess.run(["opencli", "youtube", "comments", url, "--limit", "100", "-f", "yaml"],
                           capture_output=True, text=True, timeout=tmo, env=_env())
    except Exception as e:
        return False, f"comment reader: {str(e)[:80]}"
    if r.returncode == 0 and len(r.stdout) >= 100:
        out.write_text(flat(r.stdout), encoding="utf-8")
        return True, "the video's comments (not its words)"
    return False, f"comment reader rc={r.returncode} {(r.stderr or '').strip()[:80]}"


def read_chain(urls: list[tuple[int, str]], d: Path, tmo: int) -> dict[int, tuple[Path | None, str]]:
    """fetch.py --batch for the given (number, address) pairs; {number: (file or None, door or why)}."""
    res: dict[int, tuple[Path | None, str]] = {}
    if not urls:
        return res
    sub = d / ".chain"
    sub.mkdir(exist_ok=True)
    (sub / "urls.txt").write_text("\n".join(u for _, u in urls) + "\n", encoding="utf-8")
    cmd = [sys.executable, str(HERE / "fetch.py"), "--batch", str(sub / "urls.txt"), "--outdir", str(sub),
           "--workers", "8", "--timeout", "40"]
    try:
        subprocess.run(cmd, capture_output=True, text=True, timeout=tmo, env=_env(), start_new_session=True)
    except subprocess.TimeoutExpired:
        pass  # pages that landed before the stop are kept
    log = {}
    try:
        for r in json.loads((sub / "FETCH-LOG.json").read_text(encoding="utf-8")):
            log[r.get("url")] = r
    except Exception:
        pass
    for k, (n, u) in enumerate(urls, 1):
        r = log.get(u) or {}
        f = sub / r["file"] if r.get("file") else next(iter(sorted(sub.glob("%02d-*.md" % k))), None)
        body = unwrap(f.read_text(encoding="utf-8", errors="replace")) if f and f.exists() else ""
        if body and is_error(body):
            res[n] = (None, f"NOT READ: the last door answered with its own error: {' '.join(body.split())[:160]}")
        elif body:
            target = d / ("%02d-%s.md" % (n, host(u)))
            target.write_text(body, encoding="utf-8")
            res[n] = (target, r.get("door") or "reading chain")
        else:
            tried = " > ".join(str(a.get("door")) for a in r.get("attempts") or []) or "stopped at the time limit"
            res[n] = (None, f"NOT READ [{r.get('liveness', '?')}] doors tried: {tried}")
    return res


def render(items: list[tuple[str, Path | None, str]], pat: re.Pattern | None, total: int) -> None:
    """Print the pages inside `total` characters: a page without the words takes one shared line."""
    ready, silent = [], []
    for label, f, note in items:
        if f is None:
            ready.append((label, None, note, "", [], 0))
            continue
        text = unwrap(f.read_text(encoding="utf-8", errors="replace"))
        got, n = matches(text, pat, 60) if pat else ([], 0)
        if pat and not n:
            silent.append(f"{label} ({f.name}, {len(text):,} characters)")
        else:
            ready.append((label, f, note, text, got, n))
    room = max(400, (total - 150 * len(silent) - 200) // max(1, len(ready)))
    for label, f, note, text, got, n in ready:
        print()
        if f is None:
            print(f"## {label}\n{note}")
            continue
        head = f"## {label}\n{f} · {len(text):,} characters · {note}"
        print(head)
        left = max(300, room - len(head))
        if pat is None:
            print(prose_head(text, min(left, 1500)) or "(empty)")
            continue
        shown = 0
        for g in got:
            if len(g) + 3 > left:
                break
            print("- " + g)
            left -= len(g) + 3
            shown += 1
        if n > shown:
            print(f"({n - shown} more lines with these words: open the file)")
    if silent:
        print("\nNone of the words stand in: " + "; ".join(silent))


def cmd_urls(urls: list[str], find: str | None, d: Path | None, comments: bool = False) -> int:
    pat = compile_find(find)
    d = d or Path(tempfile.mkdtemp(prefix="dxb-read-"))
    d.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    numbered = list(enumerate(dict.fromkeys(urls), 1))
    (d / "urls.txt").write_text("\n".join(u for _, u in numbered) + "\n", encoding="utf-8")
    res: dict[int, tuple[Path | None, str]] = {}
    own = lambda u: bool(REDDIT.search(u)) or (comments and bool(YOUTUBE.search(u)))
    reddit = [(n, u) for n, u in numbered if own(u)]      # addresses with a reader of their own
    others = [(n, u) for n, u in numbered if not own(u)]
    with cf.ThreadPoolExecutor(max_workers=max(2, len(reddit) + 1)) as ex:
        chain = ex.submit(read_chain, others, d, DEADLINE - 10)
        futs = {ex.submit(read_reddit if REDDIT.search(u) else read_comments, u,
                          d / ("%02d-%s.md" % (n, host(u))), 70): (n, u) for n, u in reddit}
        fallback = []
        for fu in cf.as_completed(futs):
            n, u = futs[fu]
            ok, note = fu.result()
            if ok:
                res[n] = (d / ("%02d-%s.md" % (n, host(u))), note)
            else:
                fallback.append((n, u))
        res.update(chain.result())
    if fallback:  # the thread without its own reader: the reading chain carries it
        left = int(DEADLINE - (time.time() - t0))
        res.update(read_chain(fallback, d, left) if left > 15 else
                   {n: (None, "NOT READ: its own reader failed and the time limit was reached") for n, _ in fallback})
    ok = sum(1 for f, _ in res.values() if f)
    print(f"read {ok} of {len(numbered)} in {time.time() - t0:.0f} s · saved whole in {d}"
          + (f" · lines with: {find}" if find else " · first lines of each (give --find \"word|word\" for the lines you need)"))
    render([(f"{n}. {u}",) + res.get(n, (None, "NOT READ")) for n, u in numbered], pat, TOTAL - 200)
    return 0 if ok else 1


def saved_files(paths: list[str]) -> list[Path]:
    out = []
    for p in paths:
        q = Path(p)
        if q.is_dir():
            out += sorted(x for x in q.glob("*.md"))
        elif q.exists():
            out.append(q)
    return out


def url_map(folder: Path) -> dict[str, str]:
    """NN-host.md -> address, from the folder's own urls.txt / FETCH-LOG.json."""
    m = {}
    try:
        for r in json.loads((folder / "FETCH-LOG.json").read_text(encoding="utf-8")):
            if r.get("file"):
                m[r["file"]] = r.get("url", "")
    except Exception:
        pass
    try:
        for i, u in enumerate((folder / "urls.txt").read_text(encoding="utf-8").split(), 1):
            for f in folder.glob("%02d-*.md" % i):
                m.setdefault(f.name, u)
    except Exception:
        pass
    return m


def cmd_saved(paths: list[str], find: str | None, total: int = TOTAL) -> int:
    pat = compile_find(find)
    files = saved_files(paths)
    if not files:
        print("no saved page at: " + " ".join(paths))
        return 1
    maps: dict[Path, dict[str, str]] = {}
    items = []
    for f in files:
        m = maps.setdefault(f.parent, url_map(f.parent))
        items.append((m.get(f.name) or f.name, f, "saved"))
    render(items, pat, total)
    return 0


def cmd_sweep(d: Path, find: str | None) -> int:
    if not d.is_dir():
        print(f"no such sweep folder: {d}")
        return 1
    sys.path.insert(0, str(HERE))
    try:
        import digest  # the skill's one reader of the channels' files
    except Exception as e:
        print(f"the channels' reader did not load ({str(e)[:100]}); the raw files are {d}/<channel>.raw")
        return 1
    rows = digest.channel_rows(d)
    okc = [n for n, v, _ in rows if v == "ok"]
    bad = [f"{n} ({why or v})" for n, v, why in rows if v != "ok"]
    print(f"sweep {d}")
    print(f"answered: {len(okc)} of {len(rows)} channels · " + ", ".join(okc))
    if bad:
        print("empty or failed: " + "; ".join(bad))
    print("\n## What each channel found (title · address · snippet)")
    seen, used, cap = set(), 0, TOTAL // 2
    cut = False
    for n in okc:
        try:
            hits = digest._keyed(digest._hits(d / f"{n}.raw", digest.engine_of(n)))
        except Exception:
            hits = []
        lines = []
        for h in hits:
            if h.key in seen or len(lines) >= 6:
                continue
            seen.add(h.key)
            title = re.sub(r"\s+", " ", str(h.title or ""))[:90]
            snip = re.sub(r"\s+", " ", plain(str(h.snippet or "")))[:170]
            when = f" · {h.date}" if h.date else ""
            lines.append(f"- {title} · {h.url}{when}" + (f" · {snip}" if snip else ""))
        if not lines:
            continue
        block = f"{n}:\n" + "\n".join(lines) + "\n"
        if used + len(block) > cap:
            cut = True
            continue
        used += len(block)
        print(block, end="")
    if cut:
        print(f"(more channels than fit: their files are {d}/<channel>.raw)")
    pages = d / "pages"
    if not (pages / "FETCH-LOG.json").exists():
        print("\n(the sweep is still running, or was stopped: it has not finished reading its pages; "
              "look again in half a minute)")
    if pages.is_dir() and any(pages.glob("*.md")):
        print("\n## Pages the sweep has already read" + (f" · lines with: {find}" if find else ""))
        cmd_saved([str(pages)], find, TOTAL - used - 600)
    else:
        print("\n(the sweep has read no page yet)")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(prog="read.py", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("urls", nargs="*", help="addresses to read together")
    ap.add_argument("--find", help='words to look for, "word|word" (letters\' case does not matter)')
    ap.add_argument("--dir", help="where the pages are saved (a new folder when not given)")
    ap.add_argument("--comments", action="store_true",
                    help="a YouTube address is read as its comments (what people say), not as the video's words")
    ap.add_argument("--saved", nargs="+", help="look again in saved pages: files or folders")
    ap.add_argument("--sweep", help="a sweep folder: channels, what they found, the pages read")
    a = ap.parse_args()
    if a.sweep:
        return cmd_sweep(Path(a.sweep), a.find)
    if a.saved:
        return cmd_saved(a.saved, a.find)
    if not a.urls:
        ap.print_usage(sys.stderr)
        return 2
    return cmd_urls(a.urls, a.find, Path(a.dir) if a.dir else None, a.comments)


if __name__ == "__main__":
    raise SystemExit(main())
