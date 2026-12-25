"""`fasthand.py` itself as the box starts it, with the made-up desktop of `direct_desktop.py`. JOINED, a JSON object: "closing_raises": the desktop
breaks when it is closed; "ask_s": so long a question waits."""
import json
import os
from pathlib import Path
import sys
import types

sys.path.insert(0, str(Path(__file__).resolve().parent))
import direct_desktop
from run import Settings

HOW = json.loads(os.environ.get("JOINED", "{}"))


class Desktop(direct_desktop.Desktop):
    def __exit__(self, *what):
        super().__exit__(*what)
        if HOW.get("closing_raises"):
            raise RuntimeError("the desktop broke while it was closed")


sys.modules["desktop"] = types.SimpleNamespace(Desktop=Desktop)
Settings.ask_timeout_s = HOW.get("ask_s", Settings.ask_timeout_s)
sys.exit(direct_desktop.made_up.fasthand.main())
