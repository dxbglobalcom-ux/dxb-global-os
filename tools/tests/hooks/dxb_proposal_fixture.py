"""The synthetic holding the subject lookup's tests commit: board, rows, wishes, plan, spec, ledger."""
import json
import os
import subprocess

BOARD = "board/00-BOARD-OPEN-WORK.md"
WISHES = "ceo/00-CEO-WISHES.md"
LEDGER = "ceo/ceo-approvals.json"
PLAN = "work/jobs/20261117-temel/PLAN.md"
SPEC = "work/jobs/20261117-temel/stage-1/piece-27/SPEC.md"
WATCH = "work/jobs/20260827-arsenal-watch/PLAN.md"

ROWS = """# The open work board

| Code | Opened | What |
|---|---|---|
| B30 | 2026-08-20 | **CODE REVIEW BY A SECOND MAKER.** Every change to the holding's code is reviewed by a maker other than its writer before the commit; the reviewer reads the diff and runs the tests. Full record: board/rows/B30.md | PRIVATE_ROW |
| B41 | 2026-08-27 | **The supply chain.** A worker mid-task cannot ask for a tool it lacks; request, search, grant, a short card. Full record: board/rows/B41.md | PRIVATE_ROW |
| B42 | 2026-08-27 | **THE ARSENAL WATCH — the world upgrades its tools every month and nobody here watches.** Three legs: our versions with a last-checked date, the best in the world per domain, one line when something we use is surpassed. Full record: board/rows/B42.md · Plan: work/jobs/20260827-arsenal-watch/PLAN.md · Draft: work/jobs/20261201-uncommitted/PLAN.md | PRIVATE_ROW |
| B50 | 2026-09-01 | **THE FINANCE ARCHIVE.** Invoices and notices are filed in the finance archive by the mail sorter. | PRIVATE_ROW |
| B60 | 2026-09-02 | **THE CLIENT CARD.** Every client has one card: brand, language, the people who may speak for it. | PRIVATE_ROW |
| B84 | 2026-11-03 | **DXB WEB STUDIO — the holding's web office.** Award-level sites for clients. Full record: board/rows/B84.md | PRIVATE_ROW |
| B99 | 2026-12-01 | **THE GHOST ROW.** Its detail file was never committed. Full record: board/rows/B99.md | PRIVATE_ROW |
| C39 | **"Where is the company doctor?"** Its memory half has a name, *dreaming*: a pass over all runs that finds the defect repeating everywhere and proposes the repair with its evidence. Full record: board/rows/C39.md <!-- CEO-OK: company-doctor-2026-07-27 --> | PRIVATE_ROW |
| C40 | **"IS THE LOOP SYSTEM BUILT?"** (autoresearch) A loop with a verify gate that keeps a change only if it measures better and reverts it if worse; the number to track is cost per accepted change. Full record: board/rows/C40.md | PRIVATE_ROW |
"""

ROW_FILES = {
    "board/rows/B30.md": "# B30\n\n## 2026-08-20 — opened\nPRIVATE_HISTORY review seat.\n",
    "board/rows/B41.md": (
        "# B41\n\n## 2026-08-27 — opened\nPRIVATE_HISTORY supply chain.\n\n"
        "## 2026-12-19 — the notes and rules pruned, and an auditor that only proposes "
        "<!-- CEO-OK: notes-pruned-proposing-auditor-2026-12-19 -->\n"
        "A standing auditor reads how the holding works and proposes changes to its working methods; it "
        "never edits them itself. PRIVATE_HISTORY\n"),
    "board/rows/B42.md": "# B42\n\n## 2026-08-27 — opened\nPRIVATE_HISTORY arsenal.\n",
    "board/rows/B84.md": (
        "# B84\n\n## 2026-11-09 — the mission\nPRIVATE_HISTORY award-level sites.\n\n"
        "## 2026-12-17 — an incomplete offer cannot go out "
        "<!-- CEO-OK: offer-guard-and-screen-walk-2026-12-17 -->\n"
        "Inside the holding an offer with a missing part cannot go out to a client at all. PRIVATE_HISTORY\n"),
    "board/rows/C39.md": "# C39\n\n## The row\nPRIVATE_HISTORY head teacher.\n",
    "board/rows/C40.md": "# C40\n\n## The complaint\nPRIVATE_HISTORY karpathy.\n",
}

WISHES_TEXT = """# What the CEO wants from the holding

## 7. Employees, masters and offices

- Every office is run by one master. PRIVATE_WISH
- Any department can improve an asset by change, measure, keep if better, revert if worse. PRIVATE_WISH
- One nightly dream for the whole holding reads the day's work of every worker and proposes memory improvements, each with its evidence. PRIVATE_WISH

## 8. Client work and checks

- After a deal, the account owner stays the client's one voice. Revision rounds inside the contract are the same job, and more is a new offer. PRIVATE_WISH
- The capability floor covers the CEO office, strategy, people, legal, risk and audit, security, data and AI, platform, customer success, revenue operations, partnerships, communications and finance. PRIVATE_WISH
"""

PLAN_TEXT = """# The foundation plan

## 2. The common law

PRIVATE_PLAN Every part is built from zero.

**[1b · B41] The book's form and its life** — PRIVATE_PLAN his yes of the night.
(1) Every job type's book starts thin. (2) At each new model generation a
book is first run switched off, whole, on its trial cases, and only the sections the bare master still
needs are put back. (3) A script the master wrote twice enters the book as a tool.

**[1b · B87]** The client's card has a short front. PRIVATE_PLAN
"""

SPEC_TEXT = """# Piece 27 — permission to send one exact delivery

## 7. A client can answer only for what was sent

### 22. The sending behind the question
PRIVATE_SPEC

### 7.1 When the job can end · [1n], 2026-12-17
A delivery receipt is evidence for one act. After delivery the client's answer is matched to the signed
terms: a correction inside the agreed correction rights is the same job, anything more is new scope. PRIVATE_SPEC

### 23. Upgrade and ownership
PRIVATE_SPEC
"""

LEDGER_ROWS = {
    "b64-decision18-one-dream-holding-wide-2026-10-14": {
        "date": "2026-10-14", "where": "board/rows/C39.md",
        "what": "Dreaming is one dream for the whole holding; every night every employee's work is read and "
                "recurring patterns are found.",
        "verbatim": "Bu rüya olayı aşırı önemli. PRIVATE_WORDS"},
    "offer-guard-and-screen-walk-2026-12-17": {
        "date": "2026-12-17", "where": "board/rows/B84.md",
        "what": "Inside the holding an incomplete offer cannot go out to a client.",
        "verbatim": "Hiç çıkmasın. PRIVATE_WORDS"},
    "notes-pruned-proposing-auditor-2026-12-19": {
        "date": "2026-12-19", "where": "board/rows/B41.md",
        "what": "Notes and rules are pruned; a standing auditor proposes changes to the working methods.",
        "verbatim": "Tekrar eden hata kilide dönsün. PRIVATE_WORDS"},
    "three-links-book-form-2026-12-07": {
        "date": "2026-12-07", "where": "board/rows/B41.md · " + PLAN,
        "what": "Every job type's book starts thin; at each new model generation the book is tried again.",
        "verbatim": "Sen önerini kabul ediyorum. PRIVATE_WORDS"},
    "reply-opens-with-his-address-2026-12-19": {
        "date": "2026-12-19", "where": ".claude/CLAUDE.md",
        "what": "A reply to him opens with his form of address.",
        "verbatim": "Hitap şart. PRIVATE_WORDS"},
}


def init_repo(root):
    subprocess.run(["git", "init", "-q", str(root)], check=True)


def git(root, *args):
    subprocess.run(["/usr/bin/git", "-c", "user.name=Test", "-c", "user.email=t@example.invalid",
                    "-c", "core.hooksPath=/dev/null", *args], cwd=root, check=True,
                   env={"HOME": str(root.parent), "GIT_CONFIG_NOSYSTEM": "1", "PATH": os.environ["PATH"]})


def write(root, name, data):
    path = root / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(data, encoding="utf-8")
    return path


def holding_fixture(root):
    write(root, BOARD, ROWS)
    for name, body in ROW_FILES.items():
        write(root, name, body)
    write(root, WISHES, WISHES_TEXT)
    write(root, PLAN, PLAN_TEXT)
    write(root, "work/jobs/20261117-temel/stage-1/BUILD.md", "# Build\nPRIVATE_BUILD\n")
    write(root, SPEC, SPEC_TEXT)
    write(root, WATCH, "# B42 The arsenal watch\nPRIVATE_PLAN\n")
    write(root, LEDGER, json.dumps(LEDGER_ROWS))
    git(root, "add", "--all")
    git(root, "commit", "-qm", "Synthetic holding")
