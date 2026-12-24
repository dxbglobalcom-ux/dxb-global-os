from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from harness import Sandbox, ROOT, cli_env

PROBE = r"""
import importlib, os, sys
sys.path.insert(0, sys.argv[1])
violations = []
def observe(event, args):
    if event == 'open':
        if not (args[2] & (os.O_CREAT | os.O_TRUNC | os.O_WRONLY | os.O_RDWR)):
            return
    elif event == 'import':
        if args[0].split('.')[0] not in ('gi', 'core', 'dbus', 'freefall'):
            return
    elif event not in ('os.mkdir', 'os.rename', 'os.remove', 'os.system', 'os.fork', 'os.posix_spawn',
                       'subprocess.Popen', 'socket.bind', 'socket.connect'):
        return
    violations.append(event)
    raise RuntimeError(event)
sys.addaudithook(observe)
module = importlib.import_module(sys.argv[2])
assert not violations, violations
assert os.path.realpath(module.__file__) == sys.argv[1] + '/' + sys.argv[2] + '.py'
print('imported')
"""


class Imports(Sandbox):
    def check_module(self, name):
        run = subprocess.run(["python3", "-I", "-B", "-c", PROBE, str(ROOT), name],
                             cwd=self.home, env=cli_env(self.home), timeout=5,
                             capture_output=True, text=True)
        if run.returncode and "ModuleNotFoundError:" in run.stderr:
            raise ModuleNotFoundError(run.stderr.splitlines()[-1].removeprefix("ModuleNotFoundError: "))
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertEqual(run.stdout, "imported\n")
        self.assertEqual(list(self.home.iterdir()), [])

    def test_import_lines(self):
        self.check_module("lines")

    def test_import_hand(self):
        self.check_module("hand")

    def test_import_eye(self):
        self.check_module("eye")

    def test_import_scene(self):
        self.check_module("scene")

    def test_import_asking(self):
        self.check_module("asking")

    def test_import_names(self):
        self.check_module("names")

    def test_import_client(self):
        self.check_module("client")

    def test_import_brain(self):
        self.check_module("brain")

    def test_import_runlog(self):
        self.check_module("runlog")

    def test_import_fasthand(self):
        self.check_module("fasthand")
