#!/usr/bin/env python3
"""PreToolUse hook (Bash): three command shapes that hurt this holding are refused before they run.

  (a) `rm` whose target is not spelled out — an operand holding `$NAME`, `${...}`, `$(...)` or a backtick.
      An empty or wrong variable deletes the wrong directory, and Claude Code shows the CEO a permission box for it.
      About 40 such commands ran in this project's main sessions in the 30 days to 2026-12-19.
  (b) `pkill` matching whole command lines (-f, --full or any abbreviation pkill accepts, alone or in a flag
      bundle): it matched and killed our own command twice. About 13 ran in the same 30 days.
  (c) a git command that would destroy work nobody has committed, in the main working tree several sessions share:
      checkout / restore of paths, reset --hard, checkout -f, switch -f, rm -f, clean -f, stash drop / clear. The name
      of the command decides nothing: git is asked what would be lost, and with nothing to lose the command passes.
      A linked worktree and a repository under /tmp or /var/tmp are a session's own and pass.
      Contract and what is left out: work/jobs/20261221-dorduncu-kilit/CONTRACT.md in the holding's repository.
The CEO approved (a) and (b) on 2026-12-19, (c) on 2026-12-21.

Only real commands count, read the way bash reads them (bash 5, measured 2026-12-19): single-quoted text is
literal; a heredoc body is data up to a line that IS its delimiter (`<<-` strips leading tabs, nothing else);
`$(...)` and backticks inside an unquoted heredoc body do run; a comment is nothing; a word given to another
program (echo, grep, `python3 -c`, a commit message) is that program's argument. What really runs inside `$(...)`,
backticks, `<(...)`, `eval` and a `bash -c` / `sh -c` string is read as a command too, and a value the OUTER shell
expands stays unspelled inside it, whatever quotes the inner shell sees (`bash -c "rm '$x'"`). Wrappers (sudo,
env, timeout, nice, ...) are stripped by their own option tables, so `env -i rm "$x"` is rm and
`command -v rm "$x"` is a query that runs nothing. pkill's options are its own (procps-ng 4.0.4 on DXB-Center:
long options and their unique abbreviations, value-taking short options such as `-F file`, the signal word).

Fail open, always: a command bash cannot parse (an unclosed quote or `$(`) runs nothing from its broken line on,
so only the complete lines before it are judged; input over the size or time budget, any error in this file and
any failure to write the refusal all let the call through.
Exit 2 refuses the call with a short reason and a rewrite on stderr; the model reads it, the CEO sees nothing.
Tests: tools/tests/hooks/dxb-command-gate.test.py and dxb-command-gate-unsaved.test.py in the holding's repository.
"""
import json
import os
import re
import sys
import time

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dxb_shell_reader import ASSIGN, MARK, Reader, text, unspelled  # noqa: E402
try:
    from dxb_unsaved_work import Shell, before_command, directory_change, git_loss
except Exception:  # noqa: BLE001 — without its file (c) is off; (a) and (b) go on
    Shell = None

MAX_COMMAND = 1 << 20  # characters; a larger command is let through unread
BUDGET = 0.25  # seconds of parsing; past it the call is let through
SHELLS = {"bash", "sh", "zsh", "dash", "ksh"}
KEYWORDS = {"if", "then", "else", "elif", "do", "while", "until", "!", "{", "}"}

# Wrappers that run the command after their own options. val: short options taking a value; long: long options
# taking a value; none: options after which no command runs; pos: positional words before the command;
# assign: NAME=VALUE words may follow the options.
WRAPPERS = {
    "sudo": dict(val="ugpCDrtUTR", long=("user", "group", "host", "prompt", "close-from", "chdir", "role", "type",
                                         "other-user", "command-timeout", "chroot"), none="elvKV", assign=True),
    "doas": dict(val="uC", none="CL"),
    "env": dict(val="uCS", long=("unset", "chdir", "split-string"), assign=True),
    "nice": dict(val="n", long=("adjustment",)),
    "ionice": dict(val="cnpPu", long=("class", "classdata", "pid", "pgid", "uid"), none="pPu"),
    "timeout": dict(val="ks", long=("kill-after", "signal"), pos=1),
    "stdbuf": dict(val="ioe", long=("input", "output", "error")),
    "setsid": dict(),
    "nohup": dict(),
    "chrt": dict(val="TPD", long=("sched-runtime", "sched-period", "sched-deadline"), none="pm", pos=1),
    "taskset": dict(none="p", pos=1),
    "exec": dict(val="a"),
    "command": dict(none="vV"),
    "builtin": dict(),
    "time": dict(val="of", long=("output", "format")),
}
# pkill of procps-ng 4.0.4, measured on DXB-Center 2026-12-19 (`pkill -X --help`, `pkill --name --help`).
PKILL_SHORT_VALUE = set("qgsurtFGOPU")
PKILL_SHORT_FLAG = set("cefhinoxAHLV")
PKILL_LONG = {  # name: takes a value
    "signal": True, "queue": True, "pgroup": True, "group": True, "older": True, "parent": True, "session": True,
    "terminal": True, "euid": True, "uid": True, "pidfile": True, "runstates": True, "cgroup": True, "ns": True,
    "nslist": True, "delimiter": True,
    "require-handler": False, "echo": False, "count": False, "full": False, "ignore-case": False, "newest": False,
    "oldest": False, "exact": False, "logpidfile": False, "ignore-ancestors": False, "list-name": False,
    "list-full": False, "inverse": False, "lightweight": False, "help": False, "version": False,
}
SIGNALS = {"HUP", "INT", "QUIT", "ILL", "TRAP", "ABRT", "IOT", "BUS", "FPE", "KILL", "USR1", "SEGV", "USR2", "PIPE",
           "ALRM", "TERM", "STKFLT", "CHLD", "CLD", "CONT", "STOP", "TSTP", "TTIN", "TTOU", "URG", "XCPU", "XFSZ",
           "VTALRM", "PROF", "WINCH", "IO", "POLL", "PWR", "SYS", "UNUSED", "RTMIN", "RTMAX"}


def after_wrapper(spec, words, i):
    """Index of the wrapped command's first word, or None when these options run no command."""
    vals, longs, none = spec.get("val", ""), spec.get("long", ()), spec.get("none", "")
    i += 1
    while i < len(words):
        t = text(words[i])
        if t == "--":
            i += 1
            break
        if spec.get("assign") and ASSIGN.match(t):
            i += 1
            continue
        if t.startswith("--") and len(t) > 2:
            name, eq, _ = t[2:].partition("=")
            i += 2 if not eq and any(o.startswith(name) for o in longs) else 1
            continue
        if t.startswith("-") and len(t) > 1:
            for j, ch in enumerate(t[1:], 1):
                if ch in none:
                    return None
                if ch in vals:
                    if j == len(t) - 1:
                        i += 1  # its value is the next word
                    break
            i += 1
            continue
        break
    while spec.get("assign") and i < len(words) and ASSIGN.match(text(words[i])):
        i += 1
    return i + spec.get("pos", 0)


def strip_prefixes(words):
    """Drop assignments, keywords and wrappers; return the words from the real command on ([] when none runs)."""
    i = 0
    while i < len(words):
        t = text(words[i])
        if ASSIGN.match(t) or t in KEYWORDS:
            i += 1
            continue
        spec = WRAPPERS.get(os.path.basename(t))
        if spec is not None:
            i = after_wrapper(spec, words, i)
            if i is None:
                return []
            continue
        break
    return words[i:]


def is_signal(word):
    w = word.upper()
    w = w[3:] if w.startswith("SIG") else w
    return w.isdigit() or w in SIGNALS or re.fullmatch(r"RTM(IN|AX)[+-]\d+", w) is not None


def pkill_full(args):
    """The word that makes pkill match full command lines, or None (also when pkill would refuse its options)."""
    k, signal_seen = 0, False
    while k < len(args):
        t = text(args[k])
        if t == "--":
            return None
        if t.startswith("--") and len(t) > 2:
            name, eq, _ = t[2:].partition("=")
            found = [name] if name in PKILL_LONG else [o for o in PKILL_LONG if o.startswith(name)]
            if len(found) != 1:
                return None  # unknown or ambiguous: pkill exits without killing
            if found[0] == "full":
                return None if eq else t
            k += 2 if PKILL_LONG[found[0]] and not eq else 1
            continue
        if t.startswith("-") and len(t) > 1:
            if not signal_seen and is_signal(t[1:]):
                signal_seen, k = True, k + 1
                continue
            for j, ch in enumerate(t[1:], 1):
                if ch == "f":
                    return t
                if ch in PKILL_SHORT_VALUE:
                    if j == len(t) - 1:
                        k += 1
                    break
                if ch not in PKILL_SHORT_FLAG:
                    return None
            k += 1
            continue
        k += 1  # the pattern; options may follow it
    return None


def judge(words, depth, marks, deadline, shell):
    words = [w for w in words if not w.redirect]
    if not words:
        return None
    whole, words = words, strip_prefixes(words)
    here = shell and before_command(whole, whole[:len(whole) - len(words)], shell)
    if not words:
        return None
    name = os.path.basename(text(words[0]))
    args = words[1:]
    if name == "rm":
        bad = [w for w in args if unspelled(w)]
        if bad:
            return "rm", "".join(bad[0].raw)
    elif name == "pkill":
        found = pkill_full(args)
        if found:
            return "pkill", found
    elif name == "git" and here:
        found = git_loss(args, here)
        if found:
            return "git", (" ".join("".join(w.raw) for w in words), *found)
    elif name in ("cd", "pushd", "popd") and shell:
        directory_change(name, args, shell)
    elif name == "eval" and args:
        return check(" ".join(text(w) for w in args), depth + 1, marks, deadline, shell)
    elif name in SHELLS:
        k = 0
        while k < len(args):
            t = text(args[k])
            if t in ("-o", "-O", "+o", "+O", "--rcfile", "--init-file"):
                k += 2
                continue
            if t.startswith("-") and not t.startswith("--") and "c" in t[1:]:
                if k + 1 < len(args):
                    return check(text(args[k + 1]), depth + 1, marks, deadline, shell and shell.nested())
                break
            if not t.startswith(("-", "+")):
                break
            k += 1
    return None


def check(command, depth=0, marks=None, deadline=None, shell=None):
    """(kind, what the reason names) for the first refused command, or None."""
    if depth > 3:
        return None
    marks = [] if marks is None else marks
    deadline = time.monotonic() + BUDGET if deadline is None else deadline
    reader = Reader(command, marks, deadline + (shell.git_time["spent"] if shell else 0))
    reader.read()
    commands = reader.commands
    if reader.broken is not None:  # bash runs the complete lines before the broken one, nothing from it on
        line_start = command.rfind("\n", 0, reader.broken) + 1
        commands = [c for c in commands if c[1] < line_start]
    shells = {0: shell}  # a subshell starts from its parent's directory and variables and gives nothing back
    for words, _, scope in commands:
        up = scope
        while up not in shells:
            up = reader.parents[up]
        if up != scope:
            shells[scope] = shells[up] and shells[up].nested()
        found = judge(words, depth, marks, deadline, shells[scope])
        if found:
            kind, named = found
            if isinstance(named, str):
                named = (named,)
            return kind, tuple(MARK.sub(lambda m: marks[int(m.group(1))], n) for n in named)
    return None


RM = ("BLOCKED by dxb-command-gate — `rm` with a target that is not spelled out ({operand}): an empty or wrong value "
      "deletes the wrong place, and it puts a permission box on the CEO's screen.\n"
      "Rewrite: look first (ls), then rm the literal path(s), e.g. rm -rf '/tmp/job-123' — one rm per known path; "
      "inside a script file, variables are fine.")
PKILL = ("BLOCKED by dxb-command-gate — `pkill {operand}` matches whole command lines, our own included (twice it "
         "killed the command that ran it).\n"
         "Rewrite: find the PID (pgrep -a NAME) and kill that PID (kill 12345), or kill by exact name (pkill -x NAME).")


GIT = ("BLOCKED by dxb-command-gate — `{command}` would destroy work that is not committed: {lost}. Other sessions work in this "
       "tree, and git keeps no copy.\n{rewrite}")


def main():
    try:
        payload = json.load(sys.stdin)
        if not isinstance(payload, dict) or payload.get("tool_name") != "Bash":
            return 0
        command = (payload.get("tool_input") or {}).get("command") or ""
        if not isinstance(command, str) or len(command) > MAX_COMMAND:
            return 0
        cwd, marks = payload.get("cwd"), []
        shell = Shell and Shell(cwd if isinstance(cwd, str) and cwd else os.getcwd(), marks)
        found = check(command, marks=marks, shell=shell)
        if not found:
            return 0
        kind, named = found
        if kind == "git":
            command, lost, rewrite = (re.sub(r"\s+", " ", n) for n in named)
            message = GIT.format(command=command[:200], lost=lost, rewrite=rewrite) + "\n"
        else:
            message = (RM if kind == "rm" else PKILL).format(operand=named[0][:120]) + "\n"
        os.write(2, message.encode("utf-8", "replace"))
    except Exception:  # noqa: BLE001 — Budget, RecursionError, a closed stderr: the call goes through
        return 0
    return 2


if __name__ == "__main__":
    sys.exit(main())
