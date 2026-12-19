#!/usr/bin/env python3
"""PreToolUse hook (Bash): two command shapes that have hurt this holding are refused before they run.

  (a) `rm` whose target is not spelled out — an operand holding `$NAME`, `${...}`, `$(...)` or a backtick.
      An empty or wrong variable deletes the wrong directory, and Claude Code shows the CEO a permission box for it.
      About 40 such commands ran in this project's main sessions in the 30 days to 2026-12-19.
  (b) `pkill` matching whole command lines (-f, --full or any abbreviation pkill accepts, alone or in a flag
      bundle): it matched and killed our own command twice. About 13 ran in the same 30 days.
The CEO approved this guard on 2026-12-19.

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
Test: tools/tests/hooks/dxb-command-gate.test.py in the holding's repository.
"""
import json
import os
import re
import sys
import time

MAX_COMMAND = 1 << 20  # characters; a larger command is let through unread
BUDGET = 0.25  # seconds of parsing; past it the call is let through
SHELLS = {"bash", "sh", "zsh", "dash", "ksh"}
KEYWORDS = {"if", "then", "else", "elif", "do", "while", "until", "!", "{", "}"}
NAME = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
ASSIGN = re.compile(r"[A-Za-z_][A-Za-z0-9_]*(\[[^]]*\])?\+?=")
REDIRECT = re.compile(r"&>>?|<<<|<<-?|<>|>>|>&|<&|>\||[<>]")
SPECIAL = set("@*#?$!-0123456789")
MARK = re.compile("\ue000(\\d+)\ue001")  # an expansion the enclosing shell makes, carried into a nested command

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


class Budget(Exception):
    pass


class Word:
    __slots__ = ("text", "raw", "dynamic", "redirect")

    def __init__(self):
        self.text, self.raw, self.dynamic, self.redirect = [], [], False, False


class Reader:
    """Splits a command line into simple commands, each (list of Word, end index); nested commands read the same."""

    def __init__(self, s, marks, deadline):
        self.s, self.n = s, len(s)
        self.commands = []
        self.marks = marks  # text of each expansion made by this shell, indexed by its mark
        self.broken = None  # where the first construct bash cannot close begins
        self.deadline, self.steps = deadline, 0

    def tick(self):
        self.steps += 1
        if not self.steps & 1023 and time.monotonic() > self.deadline:
            raise Budget()

    def unclosed(self, start):
        self.broken = start if self.broken is None else min(self.broken, start)

    def mark(self, original):
        self.marks.append(original)
        return f"\ue000{len(self.marks) - 1}\ue001"

    def read(self, i=0, stop=None, opened=0):
        s, n = self.s, self.n
        words, word, heredocs, redirect_next = [], None, [], None

        def end_word():
            nonlocal word, redirect_next
            if word is not None:
                if redirect_next == "heredoc" or redirect_next == "heredoc-":
                    quoted = any(q in r for r in word.raw for q in "'\"\\")
                    heredocs.append(("".join(word.text), redirect_next == "heredoc-", quoted))
                    word.redirect = True
                elif redirect_next:
                    word.redirect = True
                redirect_next = None
                words.append(word)
                word = None

        def end_command(at):
            nonlocal words
            end_word()
            if words:
                self.commands.append((words, at))
            words = []

        def cur():
            nonlocal word
            if word is None:
                word = Word()
            return word

        while i < n:
            self.tick()
            c = s[i]
            if c == stop:
                end_command(i)
                return i + 1
            if c in " \t":
                end_word()
                i += 1
            elif c == "\n":
                end_command(i)
                i += 1
                for delim, tabs, quoted in heredocs:
                    body = end = i
                    while i < n:
                        self.tick()
                        j = s.find("\n", i)
                        line = s[i:] if j < 0 else s[i:j]
                        end = i
                        i = n if j < 0 else j + 1
                        if (line.lstrip("\t") if tabs else line) == delim:
                            break
                        end = i
                    if not quoted:
                        self.body(body, end)
                heredocs = []
            elif c == "#" and word is None:
                j = s.find("\n", i)
                i = n if j < 0 else j
            elif c == "\\":
                if i + 1 < n and s[i + 1] == "\n":
                    i += 2
                    continue
                w = cur()
                if i + 1 < n:
                    w.text.append(s[i + 1])
                    w.raw.append(s[i:i + 2])
                i += 2
            elif c == "'":
                j = s.find("'", i + 1)
                if j < 0:
                    self.unclosed(i)
                    j = n
                w = cur()
                w.text.append(s[i + 1:j])
                w.raw.append(s[i:j + 1])
                i = j + 1
            elif c == '"':
                i = self.double(i + 1, cur())
            elif c == "$":
                i = self.dollar(i, cur())
            elif c == "`":
                w = cur()
                start = i
                i = self.read(i + 1, "`", start)
                w.dynamic = True
                w.text.append(self.mark(s[start:i]))
                w.raw.append(s[start:i])
            elif c in "<>" and i + 1 < n and s[i + 1] == "(":
                w = cur()
                start = i
                i = self.read(i + 2, ")", start)
                w.dynamic = True
                w.raw.append(s[start:i])
            elif c in "<>" or (c == "&" and i + 1 < n and s[i + 1] == ">"):
                if word is not None and "".join(word.raw).isdigit():
                    word = None
                end_word()
                op = REDIRECT.match(s, i).group(0)
                i += len(op)
                if op in ("<<", "<<-"):
                    redirect_next = "heredoc-" if op == "<<-" else "heredoc"
                elif op in (">&", "<&") and i < n and s[i] in "-0123456789":
                    while i < n and s[i] in "-0123456789":
                        i += 1
                else:
                    redirect_next = "target"
            elif c in ";&|()":
                end_command(i)
                i += 1
            else:
                w = cur()
                w.text.append(c)
                w.raw.append(c)
                i += 1
        end_command(n)
        if stop is not None:
            self.unclosed(opened)
        return n

    def body(self, i, end):
        """An unquoted heredoc body: `$(...)` and backticks in it run."""
        s, scratch = self.s, Word()
        while i < end:
            self.tick()
            c = s[i]
            if c == "\\":
                i += 2
            elif c == "$":
                i = self.dollar(i, scratch, quoted=True)
            elif c == "`":
                i = self.read(i + 1, "`", i)
            else:
                i += 1

    def double(self, i, w):
        s, n = self.s, self.n
        start = i - 1
        while i < n and s[i] != '"':
            self.tick()
            c = s[i]
            if c == "\\" and i + 1 < n:
                if s[i + 1] in '$`"\\\n':
                    w.text.append(s[i + 1])
                else:
                    w.text.append(s[i:i + 2])
                i += 2
            elif c == "$":
                mark = len(w.raw)
                i = self.dollar(i, w, quoted=True)
                del w.raw[mark:]
            elif c == "`":
                j = self.read(i + 1, "`", i)
                w.text.append(self.mark(s[i:j]))
                i, w.dynamic = j, True
            else:
                w.text.append(c)
                i += 1
        if i >= n:
            self.unclosed(start)
        i = min(i + 1, n)
        w.raw.append(s[start:i])
        return i

    def dollar(self, i, w, quoted=False):
        s, n = self.s, self.n
        start, dyn = i, True
        nxt = s[i + 1] if i + 1 < n else ""
        if nxt == "(" and i + 2 < n and s[i + 2] == "(":
            depth, i = 2, i + 3
            while i < n and depth:
                self.tick()
                depth += {"(": 1, ")": -1}.get(s[i], 0)
                i += 1
            if depth:
                self.unclosed(start)
        elif nxt == "(":
            i = self.read(i + 2, ")", start)
        elif nxt == "{":
            depth, i = 1, i + 2
            while i < n and depth:
                self.tick()
                depth += {"{": 1, "}": -1}.get(s[i], 0)
                i += 1
            if depth:
                self.unclosed(start)
        elif nxt == "'" and not quoted:
            j = i + 2
            while j < n and s[j] != "'":
                j += 2 if s[j] == "\\" else 1
            if j >= n:
                self.unclosed(start)
            w.text.append(s[i + 2:j])
            i, dyn = min(j + 1, n), False
        elif nxt and (nxt in SPECIAL or NAME.match(nxt)):
            m = NAME.match(s, i + 1)
            i = m.end() if m else i + 2
        else:
            w.text.append("$")
            i, dyn = i + 1, False
        if dyn:
            w.dynamic = True
            w.text.append(self.mark(s[start:i]))  # a nested shell sees the value, never the spelling
        w.raw.append(s[start:i])
        return i


def text(word):
    return "".join(word.text)


def unspelled(word):
    return word.dynamic or "\ue000" in text(word)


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


def judge(words, depth, marks, deadline):
    words = strip_prefixes([w for w in words if not w.redirect])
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
    elif name == "eval" and args:
        return check(" ".join(text(w) for w in args), depth + 1, marks, deadline)
    elif name in SHELLS:
        k = 0
        while k < len(args):
            t = text(args[k])
            if t in ("-o", "-O", "+o", "+O", "--rcfile", "--init-file"):
                k += 2
                continue
            if t.startswith("-") and not t.startswith("--") and "c" in t[1:]:
                if k + 1 < len(args):
                    return check(text(args[k + 1]), depth + 1, marks, deadline)
                break
            if not t.startswith(("-", "+")):
                break
            k += 1
    return None


def check(command, depth=0, marks=None, deadline=None):
    """(kind, operand as written) for the first refused command, or None."""
    if depth > 3:
        return None
    marks = [] if marks is None else marks
    deadline = time.monotonic() + BUDGET if deadline is None else deadline
    reader = Reader(command, marks, deadline)
    reader.read()
    commands = reader.commands
    if reader.broken is not None:  # bash runs the complete lines before the broken one, nothing from it on
        line_start = command.rfind("\n", 0, reader.broken) + 1
        commands = [(words, end) for words, end in commands if end < line_start]
    for words, _ in commands:
        found = judge(words, depth, marks, deadline)
        if found:
            kind, operand = found
            return kind, MARK.sub(lambda m: marks[int(m.group(1))], operand)
    return None


RM = ("BLOCKED by dxb-command-gate — `rm` with a target that is not spelled out ({operand}): an empty or wrong value "
      "deletes the wrong place, and it puts a permission box on the CEO's screen.\n"
      "Rewrite: look first (ls), then rm the literal path(s), e.g. rm -rf '/tmp/job-123' — one rm per known path; "
      "inside a script file, variables are fine.")
PKILL = ("BLOCKED by dxb-command-gate — `pkill {operand}` matches whole command lines, our own included (twice it "
         "killed the command that ran it).\n"
         "Rewrite: find the PID (pgrep -a NAME) and kill that PID (kill 12345), or kill by exact name (pkill -x NAME).")


def main():
    try:
        payload = json.load(sys.stdin)
        if not isinstance(payload, dict) or payload.get("tool_name") != "Bash":
            return 0
        command = (payload.get("tool_input") or {}).get("command") or ""
        if not isinstance(command, str) or len(command) > MAX_COMMAND:
            return 0
        found = check(command)
        if not found:
            return 0
        kind, operand = found
        message = (RM if kind == "rm" else PKILL).format(operand=operand[:120]) + "\n"
        os.write(2, message.encode("utf-8", "replace"))
    except Exception:  # noqa: BLE001 — Budget, RecursionError, a closed stderr: the call goes through
        return 0
    return 2


if __name__ == "__main__":
    sys.exit(main())
