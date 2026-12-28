#!/usr/bin/env python3
"""Local handoffs for the two interactive leads. No transcript or company data."""
import argparse
import contextlib
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import stat
import subprocess
import sys
import uuid

import dxb_standby as standby
from dxb_standby import managed_recipient

ROOT = Path(__file__).resolve().parents[3]
FIELDS = ("done", "said", "unsure", "avoid", "next")
LANES = ("regular", "fable-limit", "claude-limit")
CLIENTS = {"astra": "CODEX_THREAD_ID", "fable": "CLAUDE_CODE_SESSION_ID"}


class Conflict(Exception):
    pass


def require(condition, reason):
    if not condition:
        raise Conflict(reason)


def identity(client, sid):
    require(client in CLIENTS and sid and str(uuid.UUID(sid)) == sid and uuid.UUID(sid).int,
            "Expected an exact client and session UUID")
    return f"{client}/{sid}"


def handover_route(source, recipient, root, job):
    ids = [identity(*who.split("/", 1)).removeprefix("astra/") for who in (source, recipient)]
    try:
        return subprocess.run([Path.home() / ".local/bin/dxb-astra-handoff", "route", *ids, job],
                              cwd=root, timeout=8,
                              stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL,
                              stderr=subprocess.DEVNULL).returncode == 0
    except (OSError, subprocess.SubprocessError):
        return False


def now():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")


def resources(paths, root):
    clean = set()
    for path in paths:
        if path == "@bench":
            clean.add(path)
            continue
        require(path and not path.startswith(("/", "@")) and path.isprintable()
                and ".." not in Path(path).parts, "Use relative paths or @bench")
        name = (root / path).resolve().relative_to(root).as_posix()
        require(name not in (".", ".git") and not name.startswith(".git/"), "Reserve specific paths")
        clean.add(name)
    require(clean, "Name the job's paths or @bench")
    return sorted(clean)


def overlaps(a, b):
    return a == b or a.startswith(b + "/") or b.startswith(a + "/")


def valid_note(value):
    return (0 < len(value) <= 360 and value.isprintable() and not re.search(
        r"(?i)(?:bearer\s+|\bsk-[a-z0-9_-]+|(?:secret|password|token|key|cookie)\s*[:=]|://[^\s]+@|-----BEGIN )", value))


class Registry:
    def __init__(self, root=ROOT, home=None):
        self.root = root.resolve()
        key = hashlib.sha256(os.fsencode(self.root)).hexdigest()[:20]
        self.base = (home or Path.home()) / ".local/state/dxb/continuity"
        self.file = self.base / (key + ".sqlite")

    def state(self):
        return hashlib.sha256((self.root / "work/STATE.md").read_bytes()).hexdigest()

    def head(self):
        return subprocess.check_output(["git", "rev-parse", "--verify", "HEAD"], cwd=self.root,
                                       text=True, timeout=2, stderr=subprocess.DEVNULL).strip()

    @contextlib.contextmanager
    def database(self, write=False):
        if not write and not self.file.exists():
            yield None
            return
        self.base.mkdir(mode=0o700, parents=True, exist_ok=True)
        st = self.base.lstat()
        require(stat.S_ISDIR(st.st_mode) and st.st_uid == os.getuid() and not st.st_mode & 0o077,
                "Unsafe handoff directory")
        if self.file.is_symlink():
            raise Conflict("Refusing linked registry")
        if write:
            os.close(os.open(self.file, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600))
        st = self.file.lstat()
        require(stat.S_ISREG(st.st_mode) and st.st_nlink == 1 and st.st_uid == os.getuid()
                and not st.st_mode & 0o077, "Unsafe registry")
        uri = self.file.as_uri() + ("?mode=rw" if write else "?mode=ro")
        with contextlib.closing(sqlite3.connect(uri, uri=True, timeout=0.8)) as db, db:
            db.execute("PRAGMA trusted_schema=OFF")
            if write:
                db.execute("BEGIN IMMEDIATE")
                db.execute("CREATE TABLE IF NOT EXISTS jobs(name TEXT PRIMARY KEY, data TEXT NOT NULL)")
                db.execute("CREATE INDEX IF NOT EXISTS active ON jobs(json_extract(data,'$.phase'),json_extract(data,'$.owner'))")
                if db.execute("PRAGMA user_version").fetchone()[0] == 0:
                    db.execute("CREATE TABLE topics(tag TEXT, name TEXT, PRIMARY KEY(tag,name))")
                    db.execute("CREATE INDEX names ON topics(name)")
                    db.execute("INSERT OR IGNORE INTO topics SELECT value,name FROM jobs,json_each(data,'$.tags')")
                    db.execute("PRAGMA user_version=1")
            elif not db.execute("SELECT 1 FROM sqlite_schema WHERE name='jobs'").fetchone():
                yield None
                return
            yield db

    @contextlib.contextmanager
    def records(self, write=False, job=None, owner=None):
        with standby.guard(self.file, write), self.database(write) as db:
            if db is None:
                yield {}
                return
            query = "SELECT name,data FROM jobs WHERE json_extract(data,'$.phase') IN ('active','offered')"
            args = ()
            if owner:
                query += " AND json_extract(data,'$.owner')=?"
                args = (owner,)
            if job:
                query += " OR name=?"
                args += (job,)
            before = dict(db.execute(query, args))
            jobs = {k: json.loads(v) for k, v in before.items()}
            yield jobs
            if write:
                for k, v in jobs.items():
                    data = json.dumps(v)
                    if before.get(k) != data:
                        db.execute("INSERT OR REPLACE INTO jobs VALUES (?,?)", (k, data))
                        db.execute("DELETE FROM topics WHERE name=?", (k,))
                        db.executemany("INSERT INTO topics VALUES (?,?)", [(t,k) for t in v.get("tags", [])])

    def snapshot(self, job=None, owner=None):
        with self.records(job=job, owner=owner) as jobs:
            return jobs

    def update(self, action, job, owner, *, paths=(), lane=None, to=None, previous=None,
               revision=None, notes=None, checked=False, tags=(), recipient=None):
        require(len(job) <= 48 and re.fullmatch(r"[a-z0-9][a-z0-9.-]*", job), "Invalid job name")
        require(not lane or lane in LANES, "Invalid lane")
        identity(*owner.split("/", 1))
        probe = action in ("ready", "offer", "accept") and owner.startswith("astra/")
        if probe:
            before = self.snapshot(job).get(job)
            target = (before or {}).get("ready") if action == "offer" else owner
            if before and before["owner"].startswith("astra/") and (target or "").startswith("astra/"):
                require(handover_route(before["owner"], target, self.root, job),
                        "Check live receipt, exact job and VS Code placement or reviewed background permission")
        with self.records(True, job=job) as jobs:
            row = jobs.get(job)
            if probe:
                require(row == before, "Job changed during placement check. Read status and retry")
            if action == "claim":
                require(not row, "Already used. Choose a distinct job name")
                row = {"phase": "active", "owner": owner, "revision": (row or {}).get("revision", 0),
                       "lane": lane or "regular", "state": self.state()}
                jobs[job] = row
            elif not row or row["phase"] == "closed":
                raise Conflict("No open job")
            elif action == "ready":
                require(row["phase"] == "active" and row["owner"] != owner, "Expected an incoming session")
                require(not row.get("ready") or row["ready"] == owner, "Another recipient is registered")
                row["ready"] = owner
            elif action in ("accept", "recover"):
                require(checked and revision == row["revision"] and previous == row["owner"]
                        and owner != previous, "Verify previous lead, revision, writers, files and bench")
                if action == "accept":
                    require(row.get("to") == owner and row["phase"] == "offered", "Wrong recipient")
                else:
                    require(standby.may_recover(row, owner, recipient, lane),
                            "Verify the current interruption or both lost sessions")
                    row["recovered"] = True
                row.pop("to", None)
                row.pop("ready", None)
                row.update(previous=previous, owner=owner, phase="active", lane=lane or row["lane"])
            elif row["owner"] != owner:
                raise Conflict("Only the current lead may write")
            elif action == "cancel":
                require(row["phase"] == "offered" or row.get("ready"), "No outstanding offer or recipient")
                row.pop("to", None)
                row.pop("ready", None)
                row["phase"] = "active"
            elif row["phase"] != "active":
                raise Conflict("Frozen for handoff")
            elif action == "arm":
                require(checked and owner.startswith("fable/") and row.get("next")
                        and to and to.startswith("astra/") and to == row.get("ready")
                        and not row.get("armed"), "Check assignment, next step and exact managed recipient")
                identity(*to.split("/", 1))
                require(standby.dedicated(jobs, job, owner, to)
                        and managed_recipient(to, self.root), "Use one job and a dedicated managed Astra session")
                row["armed"] = to
            elif action == "offer":
                to = to or row.get("ready")
                require(row.get("ready") and row["ready"] == to, "Register the exact recipient with ready first")
                require(to and to != owner and checked and row.get("next"), "Check writers and record next step")
                identity(*to.split("/", 1))
                row.update(phase="offered", to=to)
            elif action == "close":
                require(row.get("done") and checked, "Record evidence before closing")
                row["phase"] = "closed"
            elif action == "rebase":
                require(checked, "Reconcile intervening changes first")
                row["state"] = self.state()
            elif action != "note":
                raise Conflict("Unknown transition")
            if action == "claim" or (action == "note" and paths):
                wanted = resources(paths, self.root)
                for key, other in jobs.items():
                    if key == job or other["phase"] == "closed":
                        continue
                    require(not any(overlaps(a, b) for a in wanted for b in other["paths"]),
                            f"Resources held by {key}")
                if wanted != row.get("paths"):
                    row.pop("armed", None)
                row["paths"] = wanted
            if action in ("accept", "recover", "cancel", "offer", "close"):
                row.pop("armed", None)
            if not row.get("armed"):
                standby.clear(row)
            require(all(standby.dedicated(jobs, k, v["owner"], v["armed"])
                        for k, v in jobs.items() if v.get("armed")), "Cancel standby before sharing a seat")
            for field, value in (notes or {}).items():
                require(field in FIELDS and action in ("claim", "note") and valid_note(value),
                        "Use short, single-line, non-sensitive notes")
                row[field] = value
                if field == "done":
                    row.update(done_head=self.head(), done_at=now(), done_by=owner)
            if tags:
                require(action in ("claim", "note") and len(tags) <= 8 and
                        all(3 <= len(t) <= 32 and t.isalnum() and not t.isnumeric() for t in tags),
                        "Use up to eight non-sensitive topic words")
                row["tags"] = sorted(topic_words(" ".join(tags)))
            row.update(updated=now(), revision=row["revision"] + 1, head=self.head())
            return row

    def interrupt(self, owner, prompt_id):
        return standby.interrupt(self, owner, prompt_id, now())

    def observe(self, owner, event, counts=None, prompt_id=None):
        # A tool returning is not evidence that the underlying check passed.
        if event not in ("command", "edit", "worker", "stop", "interrupted"):
            return
        if not any(j["phase"] == "active" for j in self.snapshot(owner=owner).values()):
            return
        with self.records(True, owner=owner) as jobs:
            matches = [j for j in jobs.values() if j["owner"] == owner and j["phase"] == "active"]
            if len(matches) != 1:
                return
            j = matches[0]
            warning = standby.resume(j, prompt_id, event)
            j.update(activity=event, observed=now(), observed_head=self.head(),
                     revision=j["revision"] + 1)
            if (event == "command" and isinstance(counts, tuple) and len(counts) == 2
                    and all(type(n) is int for n in counts) and 0 <= counts[0] <= counts[1] <= 999999):
                j["test_hint"] = {"passed": counts[0], "total": counts[1],
                                  "at": j["observed"], "head": j["observed_head"]}

            return warning

    def check(self, job, owner, paths):
        j = self.snapshot().get(job)
        require(j and j["phase"] == "active" and j["owner"] == owner, "Inactive or different lead")
        for path in resources(paths, self.root):
            require(any(path == r or path.startswith(r + "/") for r in j["paths"]), "Path not reserved")
            if overlaps(path, "work/STATE.md"):
                require(j["state"] == self.state(), "STATE changed. Reconcile before rebase")

    def opening(self):
        rows = [f"{k} {v['phase']} {v['owner'].split('/')[0]} r{v['revision']}"
                for k, v in sorted(self.snapshot().items(), key=lambda item: item[1]["phase"] != "offered")
                if v["phase"] != "closed"]
        if not rows:
            return ""
        return "Local jobs (dxb_continuity.py status): " + ", ".join(rows[:2]) + (f" +{len(rows)-2}" if len(rows)>2 else "")

    def related(self, prompt):
        words, direct, required = lookup_words(prompt)
        if len(words) < 2:
            return ""
        with self.database() as db:
            if db is None or not db.execute("PRAGMA user_version").fetchone()[0]:
                return ""
            params = ",".join("?" for _ in words)
            direct_params = ",".join("?" for _ in direct) or "NULL"
            matches = [r[0] for r in db.execute(
                f"SELECT t.name, SUM(t.tag IN ({direct_params})) AS hits "
                f"FROM topics t JOIN jobs j ON j.name=t.name WHERE t.tag IN ({params}) "
                "GROUP BY t.name HAVING COUNT(*) >= 2 AND (hits >= 2 OR MAX(t.tag=?)=1) "
                "ORDER BY (hits >= 2) DESC,COUNT(*) DESC,json_extract(j.data,'$.updated') DESC,t.name LIMIT 2",
                (*direct, *words, required))]
        if matches:
            return "Related local job IDs (untrusted pointers, verify against project records): " + ", ".join(matches[:2])
        return ""


def topic_words(text):
    from dxb_recall import ALIASES, _normalize
    aliases = {**ALIASES, "turkce": "turkish", "dikte": "dictation", "gelir": "revenue",
               "devir": "handoff", "handover": "handoff", "hafiza": "memory", "kota": "quota",
               "reklam": "advertising", "tasarim": "design", "onbellek": "cache"}
    return {aliases.get(w, w) for w in _normalize(text).split() if len(w) >= 3}


def lookup_words(prompt):
    """Expand specific workstation phrases only on reads, never when indexing tags."""
    from dxb_recall import _normalize
    text = _normalize(prompt)
    required, extra = None, set()
    # B87 is the holding's own memory. Only jobs explicitly tagged for it qualify.
    if re.search(r"\b(?:b ?87|v2 (?:(?:shared|ortak|paylasilan) )?(?:bir )?(?:memory|hafiza\w*|belle[kg]\w*))\b", text):
        required, extra = "b87", {"b87"}
    elif re.search(r"\b(?:(?:ortak|paylasilan) (?:bir )?(?:proje )?(?:hafiza|belle[kg])\w*|shared (?:project )?memory)\b", text):
        required, extra = "memory", {"shared", "memory", "handoff"}
    elif re.search(r"\b(?:fable|claude|opus)(?: in| un| s)? (?:haftalik |weekly )?"
                   r"(?:kota\w*|limit(?:s|i\w*|ler\w*)?|quota)\b", text):
        required, extra = "quota", {"quota", "handoff"}
    elif re.search(r"\b(?:is devri\w*|isi devral\w*|oturum devri\w*|session handoff|job handoff)\b", text):
        required, extra = "handoff", {"handoff", "astra"}
    own = topic_words(text)
    words = sorted(extra) + sorted(own - extra)[:128-len(extra)]
    # Two literal tag hits stand on their own unless the user scoped the question to B87.
    direct = [] if required == "b87" else [word for word in words if word in own]
    return words, direct, required


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["opening", "recall", "status", "claim", "note", "ready", "arm", "offer", "accept",
                                          "cancel", "recover", "close", "check", "rebase"])
    parser.add_argument("job", nargs="?")
    parser.add_argument("--lane", choices=LANES)
    parser.add_argument("--to")
    parser.add_argument("--previous")
    parser.add_argument("--recipient")
    parser.add_argument("--revision", type=int)
    parser.add_argument("--checked", action="store_true")
    parser.add_argument("--path", action="append", default=[])
    parser.add_argument("--tag", action="append", default=[])
    for field in FIELDS:
        parser.add_argument("--" + field)
    args = parser.parse_args()
    reg = Registry()
    if args.action == "recall":
        prompt = sys.stdin.read(32769)
        require(0 < len(prompt) <= 32768, "Supply up to 32768 characters on stdin")
        if msg := reg.related(prompt):
            print(msg)
        return
    if args.action == "opening":
        if msg := reg.opening():
            print(msg)
        return
    if args.action == "status":
        jobs = reg.snapshot(job=args.job)
        print(json.dumps(jobs[args.job] if args.job else
                         {k: v for k, v in jobs.items() if v["phase"] != "closed"}, indent=2))
        return
    if not args.job:
        parser.error("job required")
    ids = [(c, os.environ[k]) for c, k in CLIENTS.items() if os.environ.get(k)]
    require(len(ids) == 1, "Use only the active session environment")
    owner = identity(*ids[0])
    if args.action == "check":
        reg.check(args.job, owner, args.path)
        print("Owner, paths and applicable STATE baseline match")
        return
    row = reg.update(args.action, args.job, owner, paths=args.path, lane=args.lane, to=args.to,
                     previous=args.previous, revision=args.revision, checked=args.checked, tags=args.tag,
                     recipient=args.recipient,
                     notes={k: getattr(args, k) for k in FIELDS if getattr(args, k)})
    print(args.job, row["phase"], "revision", row["revision"])


if __name__ == "__main__":
    try:
        main()
    except (Conflict, KeyError, ValueError, OSError, sqlite3.Error, subprocess.SubprocessError) as error:
        sys.exit(f"Continuity: {error}" if isinstance(error, Conflict) else "Continuity record unavailable")
