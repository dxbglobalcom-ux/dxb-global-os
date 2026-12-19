"""Test the installed command gate by default. Pass --source to test this checkout."""
import json
import os
from pathlib import Path
import subprocess
import sys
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
