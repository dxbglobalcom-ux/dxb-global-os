"""Test the installed command gate by default. Pass --source to test this checkout."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time
import unittest

HOOK = os.path.expanduser("~/.claude/hooks/dxb-command-gate.py")
if "--source" in sys.argv:
    sys.argv.remove("--source")
    HOOK = str(Path(__file__).resolve().parents[2] / "scripts/ops/dxb-command-gate.py")


def run(command, tool="Bash"):
    event = {"session_id": "t", "hook_event_name": "PreToolUse", "tool_name": tool, "tool_input": {"command": command}}
    done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
    if done.returncode == 0:
        assert done.stdout == "" and done.stderr == "", (done.stdout, done.stderr)
        return None
    assert done.returncode == 2, done
    return done.stderr


RM_REFUSED = [
    'rm -rf "$D/x"',
    "rm -rf $D",
    "rm -f ${TMP}/a.txt",
    'rm -f "$(mktemp)"',
    "rm `ls /tmp/x`",
    'ls; rm -- "$f"',
    'for f in /tmp/a/*.png; do rm "$f"; done',
    'sudo rm -rf "$X"',
    "/bin/rm $x",
    "\\rm $x",
    'test -d /x && rm -rf "$HOME/.cache/foo"',
    "(rm $x)",
    "{ rm $x; }",
    'bash -c \'rm -rf "$1"\' _ /tmp/x',
    "timeout 10 rm -f $x",
    "rm -rf /tmp/a-$$",
    'if [ -d /x ]; then rm -r "$d"; fi',
    "y=$(rm -v $x)",
    "env FOO=1 rm $x",
    "A=1 rm $x",
    "nohup rm -rf $x &",
    "rm -rf /tmp/x\nrm -rf $y",
    "cat <<'EOF' > /tmp/a\nbody\nEOF\nrm -rf $x",
    "rm -rf /tmp/x ${y:-/tmp/z}",
    'echo "$(rm -f $x)"',
    "true || rm $x",
    'bash -c "rm -rf $x"',
    'sh -lc "cd /tmp && rm -f ${y}"',
    "bash -c \"echo hi; rm -f `cat /tmp/list`\"",
]
RM_PASSED = [
    "rm -rf /tmp/x",
    "rm -f '/home/dxb/DxB Global OS/tmp/a.txt'",
    'rm -f "/home/dxb/DxB Global OS/tmp/a b.txt"',
    "rm /tmp/x/*.png /tmp/y/a?.txt",
    "rm '$literal'",
    "rm a\\$b",
    "rm -f /tmp/x 2>/dev/null",
    'rm -f /tmp/x > "$LOG" 2>&1',
    'echo "rm -rf $x"',
    "grep -n 'rm $x' /tmp/f; grep \"rm \\$x\" /tmp/f",
    "python3 -c \"import os; os.system('rm -rf $x')\"",
    "git commit -m \"$(cat <<'EOF'\nfix: rm -rf $x no longer runs; don't pkill -f anything\nEOF\n)\"",
    "cat > /tmp/s.sh <<'EOF'\nrm -rf \"$1\"\npkill -f x\nEOF\nbash /tmp/s.sh",
    "cat > /tmp/s.sh <<-EOF\n\trm -rf $1\n\tEOF\nls",
    "# rm $x",
    "ls  # rm -rf $x",
    'git rm "$f"',
    "rm ~/x.txt",
    "rmdir $x",
    "bash /tmp/script.sh $x",
    "find /tmp -name '*.x' -exec rm {} +",
    "echo $(echo rm $x)",
    "rm -rf /tmp/{a,b}",
    "printf '%s\\n' 'rm $x' | cat",
    "rm $'/tmp/a\\tb'",
    'bash -c "echo $x; ls /tmp"',
    "$CMD -rf /tmp/x",
    "",
    "ls",
]
PKILL_REFUSED = [
    "pkill -f foo",
    "pkill -9 -f 'node server'",
    "pkill -fx name",
    "pkill --full x",
    "sudo pkill -f x",
    'true && pkill -f "x" || true',
    "pkill -TERM -f x",
    "/usr/bin/pkill -f x",
    "pkill -u dxb -f chrome",
    "timeout 5 pkill -ef x",
]
PKILL_PASSED = [
    "pkill -x node",
    "pkill node",
    "pgrep -f node",
    "pgrep -af 'node server'",
    "kill 1234",
    'echo "pkill -f x"',
    "grep 'pkill -f' /tmp/f",
    "pkill -u dxb chrome",
    "pkill -SIGTERM chrome",
    "pkill -x -- -f",
]


# The blind audit of 2026-12-19 (work/jobs/20261219-uc-kilit/SOL.md), each input as the auditor gave it.
AUDIT_A1_LEGITIMATE = [
    "cat <<'EOF'\nbody\n EOF\nrm $item\nEOF",  # ` EOF` is data to bash, and so is the rm after it
    "cat <<'EOF'\nbody\n EOF\nrm $item",  # no terminator at all: bash reads the body to the end
    "cat <<-EOF\n\tbody\n  EOF\nrm $item\n\tEOF",  # <<- strips tabs only, never spaces
    'command -v rm "$item"',
    'command -V rm "$item"',
    "pkill -Ffile sample",
    "pkill -F file sample",
    "pkill -xFf sample",  # -F takes the rest of the bundle, "f", as its file
    "pkill -u -f sample",  # -u takes "-f" as its user
    "pkill -prof sample",  # the signal SIGPROF, not -p -r -o -f
    "pkill -SIGPROF sample",
    "pkill --fx sample",  # unknown: pkill refuses its options and kills nothing
    "pkill --full=1 sample",  # --full takes no value: pkill refuses
    "pkill --pidfile -f sample",
    "pkill --signal -f sample",  # --signal takes "-f" as its value
    "ionice -p 123 $x",  # -p: the words are PIDs, no command runs
    "sudo -l rm $x",  # -l lists the rule, runs nothing
]
AUDIT_A2_MISSED = [
    'env -i rm "$item"',
    "env -i -u HOME rm $item",
    "env --ignore-environment rm $item",
    "bash -c \"rm '$item'\"",
    "sh -c \"rm -rf '${item}'\"",
    "bash -c \"rm '`cat /tmp/list`'\"",
    "bash -o pipefail -c \"rm '$item'\"",
    'eval "rm -rf $item"',
    "eval rm '$item'",  # eval expands what the first shell left literal
    "sudo -u root rm $item",
    "nice -n 5 rm $item",
    "time -p rm $item",
    "timeout -k 5 10 rm $item",
    "cat <<EOF\n$(rm -rf $item)\nEOF",  # an unquoted heredoc body runs its $(...)
    "rm $item\necho \"unclosed",  # bash runs the complete first line before it meets the broken second
]
AUDIT_A3_PKILL_FULL = ["pkill --ful sample", "pkill --fu sample", "pkill --f sample", "pkill --full sample",
                       "pkill -9 --ful sample", "pkill --signal KILL --ful sample", "pkill -u dxb -nf sample",
                       "pkill sample -f", "pkill -c -f sample"]
AUDIT_B2_BROKEN = ["rm $(", 'rm "$item', "rm '$item", "rm ${item", "rm `x", "echo ok; rm $(", "rm $x; echo \"unclosed"]


def timed(command):
    event = {"tool_name": "Bash", "tool_input": {"command": command}}
    start = time.monotonic()
    done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
    return done.returncode, time.monotonic() - start


class Audit(unittest.TestCase):
    def test_a1_legitimate_commands_pass(self):
        for cmd in AUDIT_A1_LEGITIMATE:
            with self.subTest(cmd=cmd):
                self.assertIsNone(run(cmd))

    def test_a1_the_real_rm_after_a_true_terminator_is_still_read(self):
        self.assertIsNotNone(run("cat <<'EOF'\nbody\n EOF\nEOF\nrm $item"))
        self.assertIsNotNone(run("cat <<-EOF\n\tbody\n\tEOF\nrm $item"))
        self.assertIsNotNone(run('command rm "$item"'))

    def test_a2_wrapped_and_nested_rm_is_refused(self):
        for cmd in AUDIT_A2_MISSED:
            with self.subTest(cmd=cmd):
                reason = run(cmd)
                self.assertIsNotNone(reason)
                self.assertIn("rm", reason)

    def test_a2_the_operand_is_named_as_the_outer_shell_wrote_it(self):
        self.assertIn("'$item'", run("bash -c \"rm '$item'\""))

    def test_a3_every_abbreviation_pkill_accepts_is_refused(self):
        for cmd in AUDIT_A3_PKILL_FULL:
            with self.subTest(cmd=cmd):
                self.assertIsNotNone(run(cmd))

    def test_a7_a_huge_command_returns_quickly(self):
        for cmd in ("true" + " >/dev/null" * 250_000, "true" + " >/dev/null" * 50_000,
                    "echo " + "$(" * 5000 + "x" + ")" * 5000, "rm " + "'a' " * 200_000, "x" * (2 << 20)):
            with self.subTest(size=len(cmd)):
                code, took = timed(cmd)
                self.assertIn(code, (0, 2))
                self.assertLess(took, 1.0)

    def test_b2_unparsable_shell_passes(self):
        for cmd in AUDIT_B2_BROKEN:
            with self.subTest(cmd=cmd):
                self.assertIsNone(run(cmd))

    def test_b2_a_closed_stderr_lets_the_call_through(self):
        event = json.dumps({"tool_name": "Bash", "tool_input": {"command": 'rm -rf "$item"'}})
        done = subprocess.run(["python3", HOOK], input=event, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                              text=True, timeout=20)
        self.assertEqual(done.returncode, 2)  # control: refused when stderr is open
        done = subprocess.run(["sh", "-c", 'exec python3 "$0" 2>&-', HOOK], input=event, capture_output=True,
                              text=True, timeout=20)
        self.assertEqual(done.returncode, 0)


class CommandGate(unittest.TestCase):
    def test_rm_with_unspelled_target_is_refused(self):
        for cmd in RM_REFUSED:
            with self.subTest(cmd=cmd):
                reason = run(cmd)
                self.assertIsNotNone(reason)
                self.assertIn("rm", reason)

    def test_rm_with_spelled_target_and_non_commands_pass(self):
        for cmd in RM_PASSED:
            with self.subTest(cmd=cmd):
                self.assertIsNone(run(cmd))

    def test_pkill_full_is_refused(self):
        for cmd in PKILL_REFUSED:
            with self.subTest(cmd=cmd):
                reason = run(cmd)
                self.assertIsNotNone(reason)
                self.assertIn("pkill", reason)

    def test_other_pkill_and_text_pass(self):
        for cmd in PKILL_PASSED:
            with self.subTest(cmd=cmd):
                self.assertIsNone(run(cmd))

    def test_reason_is_one_line_with_a_rewrite_hint(self):
        for cmd, hint in (('rm -rf "$D"', "literal"), ("pkill -f x", "PID")):
            with self.subTest(cmd=cmd):
                reason = run(cmd)
                head = [line for line in reason.strip().split("\n") if line.strip()]
                self.assertLessEqual(len(head), 3)
                self.assertIn(hint, reason)

    def test_the_operand_that_failed_is_named(self):
        self.assertIn("$D/x", run('rm -rf "$D/x"'))

    def test_other_tools_and_broken_input_pass(self):
        self.assertIsNone(run("rm -rf $x", tool="Read"))
        for given in ("not json", "[]", json.dumps({"tool_name": "Bash"}), json.dumps({"tool_name": "Bash", "tool_input": None})):
            with self.subTest(given=given):
                done = subprocess.run(["python3", HOOK], input=given, capture_output=True, text=True)
                self.assertEqual((done.returncode, done.stdout), (0, ""))

    def test_unbalanced_quoting_does_not_break_the_gate(self):
        for cmd in ("echo 'unterminated", 'echo "unterminated $(', "rm $(", "cat <<EOF\nno end", "echo `x"):
            with self.subTest(cmd=cmd):
                event = {"tool_name": "Bash", "tool_input": {"command": cmd}}
                done = subprocess.run(["python3", HOOK], input=json.dumps(event), capture_output=True, text=True, timeout=20)
                self.assertIn(done.returncode, (0, 2))


if __name__ == "__main__":
    unittest.main()
