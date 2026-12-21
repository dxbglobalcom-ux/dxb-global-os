"""Reads a Bash command line the way bash reads it: simple commands, words, what is data and what runs.
Used by dxb-command-gate.py and dxb_unsaved_work.py, installed beside them. What was measured stands in the gate's page.
"""
import re
import time

NAME = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")
ASSIGN = re.compile(r"[A-Za-z_][A-Za-z0-9_]*(\[[^]]*\])?\+?=")
REDIRECT = re.compile(r"&>>?|<<<|<<-?|<>|>>|>&|<&|>\||[<>]")
SPECIAL = set("@*#?$!-0123456789")
MARK = re.compile("\ue000(\\d+)\ue001")  # an expansion the enclosing shell makes, carried into a nested command


class Budget(Exception):
    pass


class Word:
    __slots__ = ("text", "raw", "dynamic", "redirect")

    def __init__(self):
        self.text, self.raw, self.dynamic, self.redirect = [], [], False, False


class Reader:
    """Splits a command line into simple commands, each (list of Word, end index, subshell); nested commands read the same."""

    def __init__(self, s, marks, deadline):
        self.s, self.n = s, len(s)
        self.commands = []
        self.marks = marks  # text of each expansion made by this shell, indexed by its mark
        self.broken = None  # where the first construct bash cannot close begins
        self.deadline, self.steps = deadline, 0
        self.parents, self.scope = [None], 0  # subshells: each one's parent, and the one being read

    def tick(self):
        self.steps += 1
        if not self.steps & 1023 and time.monotonic() > self.deadline:
            raise Budget()

    def enter(self):
        self.parents.append(self.scope)
        self.scope = len(self.parents) - 1

    def leave(self):
        self.scope = self.parents[self.scope]

    def unclosed(self, start):
        self.broken = start if self.broken is None else min(self.broken, start)

    def mark(self, original):
        self.marks.append(original)
        return f"\ue000{len(self.marks) - 1}\ue001"

    def read(self, i=0, stop=None, opened=0):
        s, n = self.s, self.n
        words, word, heredocs, redirect_next, inside = [], None, [], None, 0
        if stop is not None:
            self.enter()

        def close():  # the subshells opened here, and this one
            for _ in range(inside + (stop is not None)):
                self.leave()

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
                self.commands.append((words, at, self.scope))
            words = []

        def cur():
            nonlocal word
            if word is None:
                word = Word()
            return word

        while i < n:
            self.tick()
            c = s[i]
            if c == stop and not (c == ")" and inside):
                end_command(i)
                close()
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
                if c == "(":
                    self.enter()
                    inside += 1
                elif c == ")" and inside:
                    self.leave()
                    inside -= 1
                i += 1
            else:
                w = cur()
                w.text.append(c)
                w.raw.append(c)
                i += 1
        end_command(n)
        close()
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
