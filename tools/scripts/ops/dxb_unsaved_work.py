"""Shape (c) of dxb-command-gate.py: would this git command destroy work nobody has committed? Imported by the gate,
which reads the command line; this file knows git. It only asks git questions and writes nothing.
Contract: work/jobs/20261221-dorduncu-kilit/CONTRACT.md in the holding's repository. Installed beside the gate.
Any error here lets the call through (the gate's rule).
"""
import os
import re
import shlex
import subprocess
import time

from dxb_shell_reader import ASSIGN, MARK, NAME, text

GIT_BUDGET = 3.0  # seconds for all of git's answers together; past it the call is let through

# Long options of the subcommands read below (git 2.5x): the full list, so that an abbreviation means what git makes of it.
LONG = {
    "checkout": "quiet progress force ours theirs detach guess track orphan= merge conflict= patch unified= "
                "inter-hunk-context= ignore-other-worktrees overwrite-ignore recurse-submodules overlay "
                "pathspec-from-file= pathspec-file-nul ignore-skip-worktree-bits",
    "switch": "create= force-create= detach force discard-changes merge conflict= quiet progress guess track orphan= "
              "ignore-other-worktrees recurse-submodules overwrite-ignore",
    "reset": "quiet mixed soft hard merge keep recurse-submodules patch intent-to-add refresh unified= "
             "inter-hunk-context= pathspec-from-file= pathspec-file-nul",
    "restore": "source= staged worktree ignore-unmerged overlay quiet progress ours theirs merge conflict= patch unified= "
               "inter-hunk-context= recurse-submodules pathspec-from-file= pathspec-file-nul ignore-skip-worktree-bits",
    "rm": "dry-run quiet cached force ignore-unmatch sparse pathspec-from-file= pathspec-file-nul",
    "clean": "quiet dry-run force interactive exclude=",
}
SHORT = {  # short option: its long name; a "=" takes a value
    "checkout": {"b": "branch=", "B": "branch=", "f": "force", "d": "detach", "p": "patch", "U": "unified="},
    "switch": {"c": "create=", "C": "force-create=", "f": "force"},
    "reset": {"p": "patch", "U": "unified="},
    "restore": {"s": "source=", "S": "staged", "W": "worktree", "p": "patch", "U": "unified="},
    "rm": {"n": "dry-run", "f": "force"},
    "clean": {"n": "dry-run", "f": "force", "i": "interactive", "e": "exclude=", "d": "d", "x": "x", "X": "X"},
}
GIT_VALUE = {"-c", "--namespace", "--super-prefix", "--config-env", "--attr-source", "--exec-path"}
OTHER_TREE = ("GIT_DIR=", "GIT_WORK_TREE=", "GIT_INDEX_FILE=")
SCRATCH = ("/tmp/", "/var/tmp/")
VARIABLE = re.compile(r"\$(?:([A-Za-z_]\w*)|\{([A-Za-z_]\w*)\})")


class Shell:
    """What the command line has set so far: its directory, its variables (None: not known), git's time."""

    def __init__(self, cwd, marks, names=None, git=None):
        self.cwd, self.marks, self.names = cwd, marks, dict(names or {})
        self.git_time = git or {"spent": 0.0, "start": cwd}

    def nested(self):
        return Shell(self.cwd, self.marks, self.names, self.git_time)

    def move(self, to):
        """`cd to`. A directory that is not there leaves the shell where it is, unless it is a scratch one still to be made."""
        if to is None or self.cwd is None and not os.path.isabs(to):
            self.cwd = None
            return
        to = os.path.join(self.cwd or "/", to)
        if os.path.isdir(to) or (os.path.normpath(to) + "/").startswith(SCRATCH):
            self.cwd = to

    def value(self, word):
        """The word as the command will receive it, or None when that cannot be known here."""
        s = text(word)
        if word.dynamic and "\ue000" not in s:
            return None  # <(...)
        if "{" in word.raw and ("," in word.raw or ".." in "".join(word.raw)):
            return None  # a brace list becomes several words
        for m in MARK.finditer(s):
            name = VARIABLE.fullmatch(self.marks[int(m.group(1))])
            if name is None or self.lookup(name.group(1) or name.group(2)) is None:
                return None
        s = MARK.sub(lambda m: self.lookup(self.marks[int(m.group(1))].strip("${}")), s)
        if word.raw and word.raw[0] == "~" and (s == "~" or s.startswith("~/")):
            s = os.path.expanduser(s)
        return s

    def lookup(self, name):
        if name in self.names:
            return self.names[name]
        return self.cwd if name == "PWD" else os.environ.get(name) if name == "HOME" else None

    def assign(self, word):
        s = text(word)
        name, _, _ = s.partition("=")
        plain = NAME.fullmatch(name) is not None
        if plain:
            value = self.value(word)
            value = None if value is None else value.partition("=")[2]
            if value is not None and value.startswith("~/") and "~" in word.raw:
                value = os.path.expanduser(value)
            self.names[name] = value
        else:
            self.names[name.rstrip("+").partition("[")[0]] = None

    def git(self, directory, *args):
        """git's answer, or None when it refuses. It only reads: no index refresh, no lock, no monitor."""
        left = GIT_BUDGET - self.git_time["spent"]
        if left <= 0:
            raise TimeoutError
        env = {k: v for k, v in os.environ.items() if not k.startswith(OTHER_TREE_NAMES)}
        env.update(GIT_OPTIONAL_LOCKS="0", GIT_NO_LAZY_FETCH="1", GIT_TERMINAL_PROMPT="0", LC_ALL="C")
        start = time.monotonic()
        try:
            done = subprocess.run(["git", "-C", directory, "-c", "core.fsmonitor=false", *args], env=env, timeout=left,
                                  stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        except subprocess.TimeoutExpired:
            raise TimeoutError from None
        finally:
            self.git_time["spent"] += time.monotonic() - start
        return done.stdout.decode("utf-8", "replace") if done.returncode == 0 else None


OTHER_TREE_NAMES = tuple(n.rstrip("=") for n in OTHER_TREE)


class Given(set):
    """The options of one git command by their long names."""

    def __init__(self):
        super().__init__()
        self.forces, self.excludes = 0, []


def options(sub, args, shell):
    """(options given, words before `--`, words after it or None); a word is (as written, value or None).
    `clean` also gets its exclusions and its second -f, as the arguments a dry run takes."""
    longs = {o.rstrip("="): o.endswith("=") for o in LONG[sub].split()}
    given, before, after, i = Given(), [], None, 0

    def give(name, here):
        """Note the option; `here` is its value in the same word, or None. How many words more it takes."""
        given.forces += name == "force"
        given.add(name)
        if name != "exclude":
            return 1 if here is None else 0
        taken = here if here is not None else shell.value(args[i]) if i < len(args) else None
        given.excludes += [] if taken is None else ["-e", taken]
        return 1 if here is None else 0

    while i < len(args):
        raw, value = "".join(args[i].raw), shell.value(args[i])
        i += 1
        if value == "--":
            after = [("".join(w.raw), shell.value(w)) for w in args[i:]]
            break
        if value is None or value == "-" or not value.startswith("-"):
            before.append((raw, value))
        elif value.startswith("--"):
            name, eq, _ = value[2:].partition("=")
            off = name.startswith("no-")
            name = name[3:] if off else name
            found = [name] if name in longs else [o for o in longs if o.startswith(name)]
            if off and len(found) == 1:
                given.discard(found[0])
                given.add("no-" + found[0])
            elif len(found) == 1:
                more = give(found[0], value.partition("=")[2] if eq else None)
                i += more if longs[found[0]] else 0
        else:
            for j, ch in enumerate(value[1:], 1):
                name = SHORT[sub].get(ch, "")
                more = give(name.rstrip("="), value[j + 1:] or None)
                if name.endswith("="):
                    i += more
                    break
    return given, before, after


def shared_tree(directory, shell):
    """The top of the main working tree `directory` lies in, or None when nobody else works there."""
    found = shell.git(directory, "rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir", "--git-common-dir")
    lines = (found or "").splitlines()
    if len(lines) != 3 or os.path.realpath(lines[1]) != os.path.realpath(lines[2]):
        return None
    top = os.path.realpath(lines[0])
    return None if (top + "/").startswith(SCRATCH) else top


def changed(directory, paths, against_head, shell):
    """Tracked files whose content the working tree holds and the index (or, against_head, the last commit) does not."""
    found = shell.git(directory, "status", "--porcelain=v1", "-z", "-uno", "--no-renames", "--ignore-submodules=all", "--", *paths)
    lost = []
    for entry in (found or "").split("\0"):
        x, y, name = entry[:1], entry[1:2], entry[3:]
        if not name:
            continue
        unmerged = "U" in (x, y) or x + y in ("AA", "DD")
        if unmerged:
            hit = against_head  # `checkout --ours P` settles a conflict; a hard reset throws the settling away
        else:
            hit = y in ("M", "T", "A") or (against_head and x in ("M", "T", "A"))
        if hit:
            lost.append(name)
    return lost


def untracked(directory, paths, given, shell):
    """Untracked files `git clean` with these options would delete, by git's own dry run."""
    asked = ["-n", *("-" + o for o in "dxX" if o in given), *given.excludes, *(["-ff"] if given.forces > 1 else [])]
    found = shell.git(directory, "-c", "core.quotePath=false", "clean", *asked, "--", *paths) or ""
    return [line[len("Would remove "):] for line in found.splitlines() if line.startswith("Would remove ")]


def git_loss(args, shell):
    """The reason to refuse this git command, or None. A git that fails or hangs switches this shape off, not the others."""
    try:
        return loss(args, shell)
    except Exception:  # noqa: BLE001
        shell.git_time["spent"] = max(shell.git_time["spent"], GIT_BUDGET)
        return None


def loss(args, shell):
    directory, i = shell.cwd, 0
    while i < len(args):
        t = shell.value(args[i])
        if t is None or t.startswith(("--git-dir", "--work-tree", "--bare")):
            return None
        if t == "-C":
            to = shell.value(args[i + 1]) if i + 1 < len(args) else None
            if to is None or directory is None and not os.path.isabs(to):
                return None
            directory = os.path.join(directory or "/", to)
            i += 2
        elif t in GIT_VALUE:
            i += 2
        elif t.startswith("-"):
            i += 1
        else:
            break
    if i >= len(args) or not directory:
        return None
    sub, args = shell.value(args[i]), args[i + 1:]
    if sub == "stash":
        if not args or shell.value(args[0]) not in ("drop", "clear") or not shared_tree(directory, shell):
            return None
        entries = (shell.git(directory, "stash", "list") or "").splitlines()
        return reason(entries, "stash entries", "Rewrite: leave the entry where it is; it harms nothing, and it may be another "
                      "session's only copy.") if entries else None
    if sub not in LONG:
        return None
    given, before, after = options(sub, args, shell)
    listed = [("", None)] if "pathspec-from-file" in given else []  # paths in a file, not read here
    if given & {"patch", "dry-run", "interactive"}:
        return None
    force = bool(given & {"force", "discard-changes"})
    paths, whole, against_head = [], False, True  # paths: (as written, value)
    tree = None  # the commit `checkout TREE -- P` takes the files from
    if sub == "reset":
        whole = "hard" in given
    elif sub == "switch":
        whole = force
    elif sub == "clean" and force:
        paths = before + (after or [])
    elif sub == "rm" and force and "cached" not in given:
        paths = before + (after or []) + listed
    elif sub == "restore" and ("worktree" in given or "staged" not in given):
        paths, against_head = before + (after or []) + listed, "staged" in given
    elif sub == "checkout":
        if given & {"branch", "orphan", "detach", "track"}:
            whole = force
        elif after or listed:
            paths, against_head, tree = after or listed, bool(before), before[0][1] if before else None
        elif before and after is None:
            first = before[0][1]
            is_tree = first is None and len(before) > 1 or first == "-" or first and not first.startswith(":") and shell.git(
                directory, "rev-parse", "--verify", "--quiet", "--end-of-options", first + "^{tree}") is not None
            paths, against_head, tree = (before[1:], True, first) if is_tree else (before, False, None)
            if force and not paths or force and not is_tree and not shell.git(directory, "ls-files", "--", *known(before)):
                paths, whole = [], True  # a branch git makes from a remote one
        else:
            whole = force
    if not (paths or whole or sub == "clean" and force) or not shared_tree(directory, shell):
        return None
    if sub == "clean":
        lost = untracked(directory, known(paths), given, shell)
        return reason(lost, "untracked files", "Rewrite: look with `git clean -n`, then `rm` the literal paths that are yours; "
                      "leave the rest, another session may be writing them.") if lost else None
    lost = changed(directory, known(paths), against_head, shell)
    if lost and tree and paths and "no-overlay" not in given:  # a file TREE does not hold is left as it is
        held = shell.git(directory, "ls-tree", "-r", "-z", "--name-only", "--full-tree", "@{-1}" if tree == "-" else tree)
        lost = lost if held is None else sorted(set(lost) & set(held.split("\0")))
    if not lost:
        return None
    if whole:
        return reason(lost, "files", "Rewrite: commit or stash your own files by name (git stash push -m '<why>' -- <paths>), or do "
                      "this in a tree of your own (git worktree add --detach /tmp/<name> HEAD). Leave what is not yours.")
    written = " ".join(raw if value is not None else "<the literal path>" for raw, value in paths)
    at = "" if directory == shell.git_time["start"] else f"-C {shlex.quote(directory)} "
    unspelled = any(value is None for _, value in paths)
    return reason(lost, "files", f"Rewrite: git {at}stash push -m '<why>' -- {written[:300]}  — the same clean files, and the content can be "
                  "brought back. If the change is not yours, leave it." + (" A name the guard cannot read counts as the whole tree: "
                  "write the path or the branch out." if unspelled else ""))


def known(paths):
    """The pathspecs for git; one that cannot be known here stands for the whole tree."""
    return [":/"] if any(value is None for _, value in paths) else [value for _, value in paths]


ONE = {"files": "file", "untracked files": "untracked file", "stash entries": "stash entry"}


def reason(lost, what, rewrite):
    names = ", ".join(lost[:4]) + (", …" if len(lost) > 4 else "")
    return f"{len(lost)} {what if len(lost) != 1 else ONE[what]} ({names[:400]})", rewrite


def before_command(words, prefix, shell):
    """Take in the assignments of one simple command. The shell its command runs in: a wrapper may change the directory
    (`env -C`, `sudo -D`); None when the words before the command point git at another tree."""
    first = text(words[0])
    if first in ("export", "declare", "local", "readonly", "typeset") or ASSIGN.match(first):
        if all(ASSIGN.match(text(w)) or text(w).startswith("-") for w in words[1:]):
            for w in words:
                if ASSIGN.match(text(w)):
                    shell.assign(w)
    elif first == "for" and len(words) > 1:
        shell.names[text(words[1])] = None  # a different value each round
    if any(text(w).startswith(OTHER_TREE) for w in prefix):
        return None
    here, flag = shell, None
    for i, w in enumerate(prefix):
        t = text(w)
        flag = {"env": "-C", "sudo": "-D"}.get(os.path.basename(t), flag)
        if flag and (t.startswith(flag) or t.startswith("--chdir")):
            value = shell.value(w)
            joined = value and (value.partition("=")[2] if value.startswith("--") else value[2:])
            here = shell.nested()
            here.move(joined or (shell.value(prefix[i + 1]) if i + 1 < len(prefix) else None))
    return here


def directory_change(name, args, shell):
    to = [w for w in args if text(w) == "-" or not text(w).startswith("-")]
    to = os.path.expanduser("~") if name == "cd" and not to else shell.value(to[0]) if to else None
    shell.move(None if to == "-" else to)
