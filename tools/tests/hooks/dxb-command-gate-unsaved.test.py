"""Uncommitted work, R1–R7. Test the installed Bash hook unless given --source."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import unittest

HOOK = Path.home() / ".claude/hooks/dxb-command-gate.py"
if "--source" in sys.argv:
    sys.argv.remove("--source")
    HOOK = Path(__file__).resolve().parents[2] / "scripts/ops/dxb-command-gate.py"

CACHE = Path.home() / ".cache/dxb-gate-tests"
INDEX = ("git checkout -- draft", "git checkout draft", "git checkout .", "git checkout -- .",
         "git restore draft", "git restore -W draft", "git restore --worktree draft")
TREE = ("git checkout HEAD -- draft", "git checkout HEAD draft",
        "git restore -S -W draft", "git restore -SW draft", "git restore --staged --worktree draft")
SOURCE = ("git restore -s HEAD draft", "git restore --source=HEAD draft", "git restore --sou HEAD draft")
WHOLE = ("git reset --hard", "git reset --hard HEAD", "git reset --har", "git checkout -f",
         "git checkout -qf side", "git checkout --forc side", "git switch -f side",
         "git switch --discard-changes side", "git switch --discard-ch side")
REMOVE = ("git rm -f draft", "git rm -qf -- draft", "git rm --forc draft")
CLEAN = ("git clean -f", "git clean --forc", "git clean -fd", "git clean -fdx", "git clean -f -- loose")
STASH = ("git stash drop", "git stash clear")
UNKNOWN_PATHS = ('git restore "$UNKNOWN"', "git checkout -- {draft,other}",
                 "git restore --pathspec-from-file=paths", "git checkout --pathspec-from-file paths")


class Unsaved(unittest.TestCase):
    def setUp(self):
        CACHE.mkdir(parents=True, exist_ok=True)
        self.home = Path(tempfile.mkdtemp(dir=CACHE))
        self.addCleanup(shutil.rmtree, self.home)
        self.env = dict(HOME=str(self.home), PATH=os.environ["PATH"], LC_ALL="C",
                        GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull,
                        GIT_CEILING_DIRECTORIES=str(CACHE))
        self.repo = self.home / "shared tree"
        self.init_repo(self.repo)
        self.draft = self.repo / "draft"

    def git(self, *args, cwd=None):
        return subprocess.run(["git", *args], cwd=cwd or self.repo, env=self.env, check=True,
                              capture_output=True, text=True, timeout=10).stdout

    def init_repo(self, root, bare=False):
        root.mkdir(exist_ok=True)
        self.git("init", "-b", "main", *(["--bare"] if bare else []), cwd=root)
        self.git("config", "user.name", "Gate Test", cwd=root)
        self.git("config", "user.email", "test@example.invalid", cwd=root)
        if not bare:
            (root / "sub").mkdir()
            for name in ("draft", "other", "sub/file name"):
                (root / name).write_text("base\n")
            (root / ".gitignore").write_text("*.ignored\n")
            self.git("add", ".", cwd=root)
            self.git("commit", "-m", "base", cwd=root)
            self.git("branch", "side", cwd=root)

    def hook(self, command, cwd=None, tool="Bash"):
        event = {"session_id": "t", "hook_event_name": "PreToolUse", "tool_name": tool,
                 "cwd": str(cwd or self.repo), "tool_input": {"command": command}}
        # Keep the hook process outside the repository. Only the event identifies the tree.
        return subprocess.run([sys.executable, "-B", HOOK], cwd=self.home, env=self.env,
                              input=json.dumps(event), text=True, capture_output=True, timeout=6)

    def passes(self, *commands, **kwargs):
        for cmd in commands:
            with self.subTest(passes=cmd, **kwargs):
                result = self.hook(cmd, **kwargs)
                self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "", ""))

    def refusal(self, cmd, **kwargs):
        result = self.hook(cmd, **kwargs)
        self.assertEqual(result.returncode, 2, result)
        self.assertEqual(result.stdout, "")
        self.assertTrue(result.stderr.strip())
        self.assertLessEqual(len(result.stderr.splitlines()), 3)
        return result.stderr

    def refuses(self, *commands, **kwargs):
        for cmd in commands:
            with self.subTest(refuses=cmd, **kwargs):
                self.refusal(cmd, **kwargs)

    def test_r1_exempt_trees(self):
        temp = Path(tempfile.mkdtemp(dir="/tmp"))
        self.addCleanup(shutil.rmtree, temp)
        self.init_repo(temp)
        linked = self.home / "linked"
        self.git("worktree", "add", "--detach", str(linked))
        for root in (temp, linked):
            (root / "draft").write_text("edit")
            (root / "loose").write_text("new")
            self.passes("git reset --hard", "git checkout -- draft", "git clean -fd", cwd=root)
        bare = self.home / "bare"
        self.init_repo(bare, bare=True)
        for root in (bare, self.home):
            self.passes("git reset --hard", "git clean -fd", cwd=root)

    def test_r2_find_the_dirty_tree(self):
        self.draft.write_text("edit")
        self.refuses('cd "shared tree" && git reset --hard',
                     'git -C "shared tree" -C sub reset --hard',
                     'git -C "shared tree/sub" -C .. restore draft',
                     f'R="{self.repo}"; git -C "$R" reset --hard',
                     'export R="shared tree"; cd "$R"; git restore draft',
                     'git -C "$HOME/shared tree" reset --hard', cwd=self.home)
        self.refuses("git reset --hard", cwd=self.repo / "sub")
        self.passes("git restore .", cwd=self.repo / "sub")
        self.passes('cd .. && git reset --hard', 'git -C .. reset --hard',
                    'cd "$UNKNOWN" && git reset --hard', 'git -C "$UNKNOWN" reset --hard',
                    'R=$(mktemp -d); git -C "$R" reset --hard', 'git -C "$(mktemp -d)" reset --hard',
                    "git --git-dir=.git reset --hard", "git --git-dir .git reset --hard",
                    "git --work-tree=. reset --hard", "git --work-tree . reset --hard")

    def test_r3_clean_and_deleted_only(self):
        self.passes(*INDEX, *TREE, *SOURCE, *WHOLE, *REMOVE, *CLEAN, "git clean -fX", *STASH)
        self.draft.unlink()
        self.passes(*INDEX, *TREE, *SOURCE, *WHOLE, *REMOVE)

    def test_r3_unstaged(self):
        self.draft.write_text("edit")
        self.refuses(*INDEX, *TREE, *SOURCE, *WHOLE, *REMOVE)
        self.passes("git checkout -- other", "git restore other", "git checkout HEAD -- other",
                    "git restore -SW other", "git rm -f other", "git clean -fdx")

    def test_r3_staged_only(self):
        self.draft.write_text("staged")
        self.git("add", "draft")
        self.passes(*INDEX)
        self.refuses(*TREE, *WHOLE, *REMOVE)
        # -s without -S writes only the worktree. The staged content survives in the index.
        self.passes(*SOURCE)
        self.git("restore", "-s", "HEAD", "draft")
        self.assertEqual(self.draft.read_text(), "base\n")
        self.assertEqual(self.git("show", ":draft"), "staged")
        self.refuses("git restore -SW draft", "git reset --hard", "git rm -f draft")

    def test_r3_new_file(self):
        (self.repo / "new").write_text("only copy")
        self.passes(*WHOLE, "git clean -fX")
        self.git("add", "new")
        self.refuses(*WHOLE, "git restore -SW new", "git rm -f new")
        self.passes("git clean -fdx", "git restore new", "git checkout HEAD -- .")
        # checkout's default overlay leaves paths absent from the source tree alone.
        self.git("checkout", "HEAD", "--", ".")
        self.assertEqual((self.repo / "new").read_text(), "only copy")
        self.assertEqual(self.git("show", ":new"), "only copy")

    def test_r3_path_scope(self):
        (self.repo / "paths").write_text("draft\n")
        self.passes(*UNKNOWN_PATHS)
        (self.repo / "sub/file name").write_text("edit")
        self.refuses(*UNKNOWN_PATHS, 'git restore "sub/file name"', "git restore sub")
        self.refuses('git checkout -- "file name"', cwd=self.repo / "sub")
        self.passes('P=draft; git restore "$P"', "git restore draft")

    def test_r3_clean_targets(self):
        (self.repo / "folder").mkdir()
        (self.repo / "folder/note").write_text("new")
        self.passes("git clean -f", "git clean -fx", "git clean -fdX")
        self.refuses("git clean -fd", "git clean -f folder", "git clean -f folder/note")
        (self.repo / "cache.ignored").write_text("ignored")
        self.passes("git clean -f", "git clean -fd -- cache.ignored")
        self.refuses("git clean -fx", "git clean -fX", "git clean -fdX -- cache.ignored")
        (self.repo / "loose").write_text("new")
        self.refuses(*CLEAN)
        self.passes("git clean -fdx -- other", "git clean -fX -- loose")

    def test_r3_stash(self):
        self.draft.write_text("edit")
        self.passes(*STASH)
        self.git("stash", "push", "-m", "draft")
        self.refuses(*STASH, "git stash drop stash@{0}")

    def test_r4_always_pass_even_when_dirty(self):
        self.draft.write_text("saved")
        self.git("stash", "push")
        (self.repo / "other").write_text("staged")
        self.git("add", "other")
        self.draft.write_text("edit")
        (self.repo / "run.sh").write_text("#!/bin/sh\ngit reset --hard\n")
        (self.repo / "run.sh").chmod(0o700)
        self.passes("git checkout main", "git checkout -b x", "git switch side",
                    "git restore --staged other", "git restore -S draft", "git reset",
                    "git reset --mixed HEAD", "git reset --soft HEAD", "git reset -- draft",
                    "git clean", "git clean -dx", "git clean -n", "git clean -nfdx", "git clean -f --dry-run",
                    "git stash", "git stash push", "git stash pop", "git stash apply", "git stash list",
                    "git worktree remove ../linked", "git worktree remove --force ../linked",
                    "git rm --cached draft", "git rm -f --cached draft",
                    "git checkout -p -- draft", "git restore --patch draft", "git reset -p",
                    "git status", "git diff -- draft", "git log", "git show HEAD:draft",
                    "echo git reset --hard", "git commit -m 'git clean -fd'", "grep 'git checkout .' draft",
                    "cat <<'EOF'\ngit reset --hard\nEOF", "./run.sh", "bash run.sh")
        self.passes("git reset --hard", tool="Read")
        # A non-conflicting switch can succeed and carry the edit across branches.
        self.git("switch", "side")
        self.assertEqual(self.draft.read_text(), "edit")

    def test_r5_reasons(self):
        self.draft.write_text("saved")
        self.git("stash", "push", "-m", "draft")
        self.draft.write_text("edit")
        (self.repo / "other").write_text("edit")
        (self.repo / "loose").write_text("new")
        for cmd, patterns in (
            ("git checkout -- draft", (r"\b1\b", r"git stash push -m .+ -- ['\"]?draft", "yours", "leave")),
            ("git restore .", (r"\b2\b", "draft", "other", r"git stash push -m .+ -- .+", "yours", "leave")),
            ("git reset --hard", (r"\b2\b", "draft", "other", r"(commit|stash).*\b(own|name|paths)\b|git worktree add")),
            ("git clean -fd", (r"\b1\b", "loose", "git clean -n", r"\brm\b", "literal", "yours")),
            ("git stash drop", (r"leave.*(stash|entry|it)",)),
            ("git stash clear", (r"leave.*(stash|entr|it)",)),
        ):
            with self.subTest(refuses=cmd):
                reason = self.refusal(cmd)
                self.assertIn(cmd, reason)
                for pattern in patterns:
                    self.assertRegex(reason.lower(), pattern)

    def test_r6_wrapped_and_nested(self):
        self.draft.write_text("edit")
        self.refuses("sudo git reset --hard", "env A=1 git restore draft", "timeout 5 git checkout .",
                     "bash -c 'git reset --hard'", "eval 'git checkout -- draft'",
                     'echo "$(git reset --hard)"', "true && git restore draft", "ls; git restore draft",
                     "echo ok\ngit reset --hard")
        self.passes("env A=1 git restore other", "bash -c 'echo git reset --hard'")

    def test_r7_read_only(self):
        self.draft.write_text("edit")
        (self.repo / "loose").write_text("new")
        os.utime(self.repo / "other", (1, 1))  # A refresh would update its cached stat.
        index = self.repo / ".git/index"

        def snapshot():
            return index.stat().st_mtime_ns, {p: p.read_bytes() for p in self.repo.rglob("*") if p.is_file()}

        before = snapshot()
        for cmd in ("git restore other", "git reset --hard", "git clean -fd", "git stash clear"):
            with self.subTest(read_only=cmd):
                self.assertIn(self.hook(cmd).returncode, (0, 2))
                self.assertEqual(snapshot(), before)

    def test_r7_fail_open_and_budget(self):
        self.draft.write_text("edit")
        self.passes('git reset --hard "open', "git reset --hard; echo $(")
        self.env["PATH"] = str(self.home)  # No git.
        self.passes("git reset --hard")
        fake = self.home / "git"
        fake.write_text('#!/bin/sh\n: > "$HOME/called"\nexit 1\n')
        fake.chmod(0o700)
        self.passes("echo hello", "ls", "rm /tmp/literal")
        self.assertFalse((self.home / "called").exists())
        self.passes("git reset --hard")
        fake.write_text("#!/bin/sh\nexec /bin/sleep 8\n")
        start = time.monotonic()
        self.passes("git reset --hard")
        self.assertLess(time.monotonic() - start, 5)

    def test_r7_existing_guards(self):
        self.draft.write_text("edit")
        self.passes("rm /tmp/literal", "pkill -x example")
        for cmd, hint in (('rm "$file"', "literal"), ("pkill -f example", "PID")):
            with self.subTest(legacy=cmd):
                self.assertIn(hint, self.refusal(cmd))

    def test_real_loss_and_recovery(self):
        self.draft.write_text("only copy")
        self.git("checkout", "--", "draft")
        self.assertEqual(self.draft.read_text(), "base\n")
        self.draft.write_text("only copy")
        self.git("stash", "push", "-m", "save draft", "--", "draft")
        self.assertEqual(self.draft.read_text(), "base\n")
        self.git("stash", "pop")
        self.assertEqual(self.draft.read_text(), "only copy")


    def test_paths_from_a_file_change_nothing_else(self):
        # Found by replaying 30 days of real commands: `git rm --pathspec-from-file` without -f was refused.
        self.draft.write_text("edit")
        self.passes("git rm -q --pathspec-from-file=paths", "git rm --cached -f --pathspec-from-file=paths",
                    "git restore --staged --pathspec-from-file=paths", "git reset --pathspec-from-file=paths")
        self.refuses("git rm -f --pathspec-from-file=paths", "git restore --pathspec-from-file=paths",
                     "git checkout HEAD --pathspec-from-file=paths")
    # The blind audit of 2026-12-21 (work/jobs/20261221-dorduncu-kilit/SOL.md), each input as the auditor gave it.
    def test_audit_the_directory_is_the_one_bash_would_be_in(self):
        self.draft.write_text("edit")
        self.refuses("cd /__not_there__; git reset --hard", 'echo "$(cd /)"; git reset --hard',
                     "(cd / && ls); git reset --hard", "ls `cd /`; git checkout -- .", "(git reset --hard)",
                     f"env -C '{self.repo}' git reset --hard", "R=sub; (R=/); cd $R; git reset --hard")
        self.refuses("env -C 'shared tree' git reset --hard", "env --chdir='shared tree' git restore draft", cwd=self.home)
        self.passes("env -C / git reset --hard", "(cd /; git reset --hard)", "env --chdir=/ git clean -fd",
                    "git clone x /tmp/__new__; cd /tmp/__new__; git reset --hard")

    def test_audit_clean_is_asked_of_git_itself(self):
        (self.repo / ".vscode").mkdir()
        (self.repo / ".vscode/settings.json").write_text("{}")
        self.passes("git clean -fd -e .vscode/ -- .vscode", "git clean -fd --exclude=.vscode", "git clean -fd -e.vscode")
        self.refuses("git clean -f -- GIT_DIR=note .vscode/settings.json", "git clean -fd -e other")
        self.assertTrue((self.repo / ".vscode/settings.json").exists())
        shutil.rmtree(self.repo / ".vscode")
        self.init_repo(self.repo / "nested")
        self.passes("git clean -fd")
        self.refuses("git clean -ffd")
        self.assertTrue((self.repo / "nested/draft").exists())

    def test_audit_a_staged_change_outlives_its_working_copy(self):
        self.draft.write_text("staged")
        self.git("add", "draft")
        self.draft.unlink()
        self.refuses("git reset --hard", "git restore -SW draft", "git rm -f draft", "git checkout HEAD -- draft")
        self.passes("git restore draft", "git checkout -- draft")

    def test_audit_a_single_unknown_name_may_be_a_path(self):
        self.passes('git checkout "$P"')
        self.draft.write_text("edit")
        self.refuses('git checkout "$P"', 'git checkout -- "$P"')

    def test_audit_a_hanging_git_leaves_the_other_guards_on(self):
        self.draft.write_text("edit")
        stub = self.home / "stub"
        stub.mkdir()
        (stub / "git").write_text("#!/bin/sh\nexec sleep 20\n")
        (stub / "git").chmod(0o755)
        self.env["PATH"] = f"{stub}:{self.env['PATH']}"
        start = time.monotonic()
        self.refuses('git reset --hard; rm "$item"')
        self.passes("git reset --hard; git clean -fd; ls")
        self.assertLess(time.monotonic() - start, 9)

    def test_audit_the_rewrite_names_the_directory(self):
        (self.repo / "sub/file name").write_text("edit")
        said = self.refusal("git -C sub checkout HEAD -- 'file name'")
        self.assertIn(f"git -C '{self.repo}/sub' stash push", said)
        self.assertIn("-- 'file name'", said)
        self.assertNotIn(" -C ", self.refusal("git checkout -- 'sub/file name'").splitlines()[1])


if __name__ == "__main__":
    unittest.main()
