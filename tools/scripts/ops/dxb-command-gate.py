#!/usr/bin/env python3
"""PreToolUse hook (Bash): two command shapes that have hurt this holding are refused before they run.

  (a) `rm` whose target is not spelled out — an operand holding `$NAME`, `${...}`, `$(...)` or a backtick.
      An empty or wrong variable deletes the wrong directory, and Claude Code shows the CEO a permission box for it.
      About 40 such commands ran in this project's main sessions in the 30 days to 2026-12-19.
  (b) `pkill -f` / `pkill --full` (any flag bundle holding f): it matches whole command lines, and twice it
      matched and killed our own command. About 13 ran in the same 30 days.
The CEO approved this guard on 2026-12-19.

Only real commands on the command line count. The command is read the way the shell reads it: single-quoted text
is literal; a heredoc body is data; a comment is nothing; a word given to another program (echo, grep,
`python3 -c`, a commit message) is that program's argument. What really runs inside `$(...)`, backticks, `<(...)`
and a `bash -c` / `sh -c` string is read as a command too. A redirect target is not an rm operand. A script
file's own contents are not gated.
Exit 2 refuses the call with a one-line reason and a rewrite on stderr; the model reads it, the CEO sees nothing.
Any error in this file lets the call through.
Test: tools/tests/hooks/dxb-command-gate.test.py in the holding's repository.
"""
import json
import os
import re
import sys

PREFIXES = {"sudo", "command", "builtin", "exec", "nohup", "time", "nice", "ionice", "timeout", "env", "stdbuf",
            "setsid", "chrt", "taskset", "doas"}
KEYWORDS = {"if", "then", "else", "elif", "do", "while", "until", "!", "{", "}", "time"}
SHELLS = {"bash", "sh", "zsh", "dash", "ksh"}
NAME = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
ASSIGN = re.compile(r"[A-Za-z_][A-Za-z0-9_]*(\[[^]]*\])?\+?=")
SPECIAL = set("@*#?$!-0123456789")


class Word:
    __slots__ = ("text", "raw", "dynamic", "redirect")

    def __init__(self):
        self.text, self.raw, self.dynamic, self.redirect = [], [], False, False


class Reader:
    """Splits a command line into simple commands, each a list of Word; nested commands are read the same way."""

    def __init__(self, s):
        self.s, self.n = s, len(s)
        self.commands = []

    def read(self, i=0, stop=None):
        s, n = self.s, self.n
        words, word, heredocs, redirect_next = [], None, [], None

        def end_word():
            nonlocal word, redirect_next
            if word is not None:
                if redirect_next == "heredoc":
                    heredocs.append("".join(word.text))
                    word.redirect = True
                elif redirect_next:
                    word.redirect = True
                redirect_next = None
                words.append(word)
                word = None

        def end_command():
            nonlocal words
            end_word()
            if words:
                self.commands.append(words)
            words = []

        def cur():
            nonlocal word
            if word is None:
                word = Word()
            return word

        while i < n:
            c = s[i]
            if stop == ")" and c == ")":
                end_command()
                return i + 1
            if stop == "`" and c == "`":
                end_command()
                return i + 1
            if c in " \t":
                end_word()
                i += 1
            elif c == "\n":
                end_command()
                i += 1
                for delim in heredocs:
                    while i < n:
                        j = s.find("\n", i)
                        line = s[i:] if j < 0 else s[i:j]
                        i = n if j < 0 else j + 1
                        if line.strip() == delim:
                            break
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
                j = n if j < 0 else j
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
                i = self.sub(i + 1, "`")
                w.dynamic = True
                w.text.append(s[start:i])
                w.raw.append(s[start:i])
            elif c in "<>" and i + 1 < n and s[i + 1] == "(":
                w = cur()
                start = i
                i = self.read(i + 2, ")")
                w.dynamic = True
                w.raw.append(s[start:i])
            elif c in "<>" or (c == "&" and i + 1 < n and s[i + 1] == ">"):
                if word is not None and "".join(word.raw).isdigit():
                    word = None
                end_word()
                op = re.match(r"&>>?|<<<|<<-?|<>|>>|>&|<&|>\||[<>]", s[i:]).group(0)
                i += len(op)
                if op.startswith("<<") and op != "<<<":
                    redirect_next = "heredoc"
                elif op in (">&", "<&") and i < n and s[i] in "-0123456789":
                    while i < n and s[i] in "-0123456789":
                        i += 1
                else:
                    redirect_next = "target"
            elif c in ";&|()":
                end_command()
                i += 1
            else:
                w = cur()
                w.text.append(c)
                w.raw.append(c)
                i += 1
        end_command()
        return i

    def sub(self, i, stop):
        """Read the command inside $(...) or backticks; return the index after its end."""
        return self.read(i, stop)

    def double(self, i, w):
        s, n = self.s, self.n
        start = i - 1
        while i < n and s[i] != '"':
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
                j = self.sub(i + 1, "`")
                w.text.append(s[i:j])
                i, w.dynamic = j, True
            else:
                w.text.append(c)
                i += 1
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
                depth += {"(": 1, ")": -1}.get(s[i], 0)
                i += 1
        elif nxt == "(":
            i = self.sub(i + 2, ")")
        elif nxt == "{":
            depth, i = 1, i + 2
            while i < n and depth:
                depth += {"{": 1, "}": -1}.get(s[i], 0)
                i += 1
        elif nxt == "'" and not quoted:
            j = i + 2
            while j < n and s[j] != "'":
                j += 2 if s[j] == "\\" else 1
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
            w.text.append(s[start:i])  # kept as written, so a `bash -c` string is read with its expansions
        w.raw.append(s[start:i])
        return i


def text(word):
    return "".join(word.text)


def strip_prefixes(words):
    """Drop assignments, keywords and wrappers such as sudo or timeout; return the words from the real command on."""
    i = 0
    while i < len(words):
        t = text(words[i])
        if ASSIGN.match(t) and not words[i].redirect:
            i += 1
            continue
        if t in KEYWORDS:
            i += 1
            continue
        if os.path.basename(t) in PREFIXES:
            i += 1
            while i < len(words) and (text(words[i]).startswith("-") or ASSIGN.match(text(words[i]))
                                      or re.fullmatch(r"\d+(\.\d+)?[smhd]?", text(words[i]))):
                if text(words[i]) in ("-n", "-u", "-g", "-k", "-s", "-p", "-c", "-o", "-e", "-i") and i + 1 < len(words):
                    i += 1  # an option that takes a value (nice -n 10, sudo -u x, timeout -k 5, stdbuf -o L)
                i += 1
            continue
        break
    return words[i:]


def judge(words, depth):
    words = strip_prefixes([w for w in words if not w.redirect])
    if not words:
        return None
    name = os.path.basename(text(words[0]))
    args = words[1:]
    if name == "rm":
        bad = [w for w in args if w.dynamic]
        if bad:
            return "rm", "".join(bad[0].raw)
    elif name == "pkill":
        for w in args:
            t = text(w)
            if t == "--":
                break
            if t == "--full" or (t.startswith("-") and not t.startswith("--") and "f" in t[1:] and t[1:].isalpha()):
                return "pkill", t
    elif name in SHELLS:
        for k, w in enumerate(args):
            t = text(w)
            if t.startswith("-") and not t.startswith("--") and "c" in t[1:]:
                if k + 1 < len(args):
                    return check(text(args[k + 1]), depth + 1)
                break
            if not t.startswith("-"):
                break
    return None


def check(command, depth=0):
    if depth > 3:
        return None
    reader = Reader(command)
    reader.read()
    for words in reader.commands:
        found = judge(words, depth)
        if found:
            return found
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
        found = check(command) if isinstance(command, str) else None
    except Exception:
        return 0
    if not found:
        return 0
    kind, operand = found
    sys.stderr.write((RM if kind == "rm" else PKILL).format(operand=operand[:120]) + "\n")
    return 2


if __name__ == "__main__":
    sys.exit(main())
