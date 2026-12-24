"""Loopback peer, also executable via FASTHAND_BRAIN_COMMAND. No product imports."""
import asyncio
import hashlib
import hmac
import json
import logging
import os
from pathlib import Path
import signal
import struct
import sys
import threading
import time
import traceback

from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

TOKEN = "0123456789abcdef0123456789abcdef"  # gitleaks:allow (made-up token of the fake brain, not a secret)
RESULT = "computer.command.results"
NACK = "computer.input.nack"
TEXT = "input.text.append"
FIELDS = {
    "session.create": {"client", "mode", "modes", "displays", "input_backend", "capabilities",
                       "drive_consent", "capture", "platform", "app_notes", "owner_nonce", "owner_proof"},
    "media.frame.meta": {"seq", "width", "height", "display", "scale", "changed_rect", "captured"},
    TEXT: {"text"}, RESULT: {"results"}, NACK: {"scope", "cmd_ids", "released"},
    "confirm.reply": {"confirm_id", "approved"}, "client.state": {"held", "pointer"},
}


def proof(token, role, nonce):
    return hmac.new(token.encode(), f"freefall owner {role}\n{nonce}".encode("ascii"),
                    hashlib.sha256).hexdigest()


class Session:
    def __init__(self, brain, ws):
        self.brain = brain
        self.ws = ws
        self.opened = time.monotonic()
        self.closed = threading.Event()
        self.frames = {}
        self.inbox = asyncio.Queue()
        self.new_frame = asyncio.Event()
        self.serial = self.tasks = self.sent = 0
        self.player = None
        self.pending = None
        self.task = None

    @property
    def latest(self):
        return next(reversed(self.frames))

    async def send(self, kind, **data):
        self.sent += 1
        event = dict(type=kind, id=f"event-{self.sent}", session="session-1",
                     ts=time.time(), data=data)
        self.brain.before_send(event)
        self.brain.sent.append((time.monotonic(), event))
        await self.ws.send(json.dumps(event))

    async def state(self, state):
        await self.send("task.updated", task_id=self.task, state=state)

    def command(self, line, seq, **fields):
        self.serial += 1
        # CONTRACT-SILENT: seq apart from frame_seq, and target for non-point lines.
        # Follow the example for seq and supply target only for point commands.
        cmd = dict(cmd_id=f"c_{self.serial:012d}", line=line, seq=seq, frame_seq=seq,
                   mode=self.mode)
        words = line.split()
        if words and words[0] in ("move", "click", "double", "drag", "scroll", "copy", "inspect"):
            try:
                cmd["target"] = dict(x=int(words[1]), y=int(words[2]), display=1)
            except (ValueError, IndexError):
                pass
        cmd.update(fields)
        return cmd

    async def receive(self, kind, timeout=30):
        name, data = await asyncio.wait_for(self.inbox.get(), timeout)
        if name != kind:
            raise AssertionError((kind, name, data))
        return data

    async def result(self, cmd):
        data = await self.receive(RESULT)
        [item] = data["results"]
        if item["cmd_id"] != cmd["cmd_id"]:
            raise AssertionError((item, cmd))
        return item

    async def newer(self, seq):
        async with asyncio.timeout(5):
            while self.latest <= seq:
                self.new_frame.clear()
                await self.new_frame.wait()

    async def play(self, script):
        if callable(script):
            await script(self)
            return
        await self.state("active")
        if self.brain.delay:
            await asyncio.sleep(self.brain.delay)
        for batch in script:
            seq = self.latest
            for entry in batch:
                fields = dict(entry) if isinstance(entry, dict) else {"line": entry}
                asking = "ask" in fields
                reason = fields.pop("ask", None)
                summary = fields.pop("summary", "Confirm this action")
                cmd = self.command(seq=seq, **fields)
                if asking:
                    cid = cmd["cmd_id"]
                    # CONTRACT-SILENT: risk field type. Use a numeric score.
                    if reason is not None:
                        await self.send("computer.safety.finished", cmd_id=cid, outcome="confirm",
                                        risk=0.9, reason=reason)
                    await self.send("confirm.request", cmd_id=cid, confirm_id="confirm-" + cid,
                                    summary=summary, countdown_s=60)
                    reply = await self.receive("confirm.reply", 60)
                    if reply["confirm_id"] != "confirm-" + cid:
                        raise AssertionError(reply)
                    if not reply["approved"]:
                        await self.state("stopped")
                        return
                await self.send("computer.commands", cmds=[cmd])
                result = await self.result(cmd)
                if result["ok"] is True:
                    continue
                if result["error"] == "stale_target":
                    try:
                        await self.newer(seq)
                    except TimeoutError:
                        pass
                    break
                await self.send("error", code="stopped", message=result["error"])
                await self.state("stopped")
                return
        await self.state("done")

    async def guarded_play(self, script):
        try:
            await self.play(script)
        except ConnectionClosed:
            pass
        except Exception:
            self.brain.errors.append(traceback.format_exc())
            await self.ws.close(1011)

    async def cancel(self):
        if self.player:
            self.player.cancel()
            await asyncio.gather(self.player, return_exceptions=True)
            self.player = None
        self.inbox = asyncio.Queue()

    async def read(self, raw):
        msg = raw if isinstance(raw, bytes) else json.loads(raw)
        self.brain.received.append((time.monotonic(), msg))
        self.brain.on_receive(msg)
        if isinstance(msg, dict):
            if set(msg) != {"type", "data"} or set(msg["data"]) - FIELDS[msg["type"]]:
                raise AssertionError(("unexpected client fields", msg["type"]))
        return msg

    async def handle(self):
        if self.ws.request.path != "/v1/session":
            await self.ws.close(1008)
            return
        msg = await self.read(await self.ws.recv())
        data = msg.get("data", {}) if isinstance(msg, dict) else {}
        nonce = data.get("owner_nonce")
        if (not isinstance(msg, dict) or msg.get("type") != "session.create"
                or not isinstance(nonce, str) or not nonce.isascii()
                or data.get("owner_proof") != proof(self.brain.token, "app", nonce)):
            await self.ws.close(1008)
            return
        self.mode = data.get("mode", "drive")
        # CONTRACT-SILENT: session id location. Supply envelope session and data.id.
        created = {"id": "session-1"}
        if self.brain.auth != "missing":
            created["owner_proof"] = ("0" * 64 if self.brain.auth == "wrong"
                                      else proof(self.brain.token, "brain", nonce))
        await self.send("session.created", **created)
        await self.send("computer.label.updated", label="Listening")
        async for raw in self.ws:
            msg = await self.read(raw)
            if isinstance(msg, bytes):
                if self.pending is not None:
                    raise AssertionError("two frames without metadata")
                self.pending = msg
                continue
            kind, data = msg["type"], msg["data"]
            if self.pending is not None and kind != "media.frame.meta":
                raise AssertionError("missing frame metadata")
            if kind == "media.frame.meta":
                _, _, seq = struct.unpack(">BdI", self.pending[:13])
                if data["seq"] != seq or seq in self.frames:
                    raise AssertionError(("frame sequence", seq, data))
                self.frames[seq] = (self.pending, data)
                self.pending = None
                self.new_frame.set()
            elif kind == TEXT:
                await self.cancel()
                self.tasks += 1
                self.task = f"task-{self.tasks}"
                self.player = asyncio.create_task(self.guarded_play(self.brain.scripts[self.tasks - 1]))
            elif kind == NACK:
                await self.cancel()
                await self.send("computer.label.updated", label="Paused")
                await self.state("stopped")
            elif kind in (RESULT, "confirm.reply"):
                self.inbox.put_nowait((kind, data))
            elif kind != "client.state":
                raise AssertionError(msg)


class Brain:
    def __init__(self, *scripts, token=TOKEN, auth="right", delay=0, port=0):
        self.scripts = scripts or ([],)
        self.token, self.auth, self.delay, self.port = token, auth, delay, port
        self.received, self.sent, self.sessions, self.errors = [], [], [], []
        self.before_send = self.on_receive = lambda event: None
        self.ready = threading.Event()
        self.on_ready = lambda: None
        self.thread = threading.Thread(target=self.worker, name="fake-brain", daemon=True)

    def messages(self, kind, *, sent=False):
        return [msg["data"] for _, msg in (self.sent if sent else self.received)
                if isinstance(msg, dict) and msg["type"] == kind]

    async def handle(self, ws):
        session = Session(self, ws)
        self.sessions.append(session)
        try:
            await session.handle()
        except ConnectionClosed:
            pass
        except Exception:
            self.errors.append(traceback.format_exc())
        finally:
            await session.cancel()
            session.closed.set()

    async def run(self):
        self.loop = asyncio.get_running_loop()
        self.finished = asyncio.Event()
        logger = logging.Logger("fake-peer")
        logger.addHandler(logging.NullHandler())  # readiness probes are not handshakes
        async with serve(self.handle, "127.0.0.1", self.port, max_size=8*1024*1024,
                         close_timeout=1, compression=None, logger=logger) as server:
            self.port = server.sockets[0].getsockname()[1]
            self.url = f"ws://127.0.0.1:{self.port}/v1/session"
            self.on_ready()
            self.ready.set()
            await self.finished.wait()

    def worker(self):
        try:
            asyncio.run(self.run())
        except Exception:
            self.errors.append(traceback.format_exc())
            self.ready.set()

    def start(self):
        self.thread.start()
        if not self.ready.wait(5) or self.errors:
            self.close()
            raise RuntimeError("brain did not start")
        return self

    def close(self):
        if self.thread.is_alive():
            self.loop.call_soon_threadsafe(self.finished.set)
            self.thread.join(5)
        if self.thread.is_alive() or self.errors:
            raise AssertionError(self.errors or "peer still alive")


def main():
    home = Path(os.environ.get("TEST_PEER_HOME", Path.cwd().parent))
    token = os.environ.get("FREEFALL_OWNER_TOKEN", "")
    pid = os.getpid()
    def record(event, **fields):
        with (home / "processes.jsonl").open("a") as out:
            print(json.dumps(dict(event=event, pid=pid, **fields)), file=out)
    record("start", argv=sys.argv, cwd=os.getcwd(), names=sorted(os.environ),
           codex=os.getenv("CODEX_HOME"),
           hex_token=len(token) == 64 and all(c in "0123456789abcdefABCDEF" for c in token),
           token_in_args=any(token in arg for arg in sys.argv))
    config = json.loads((home / "script.json").read_text())
    brain = Brain(config["script"], token=token, port=int(sys.argv[sys.argv.index("--port")+1]),
                  delay=config["delay"])
    def observe(msg):
        if isinstance(msg, dict) and msg["type"] in (TEXT, NACK):
            record(msg["type"], data=msg["data"])
    brain.on_receive = observe
    def interrupt():
        record("interrupt")
        brain.finished.set()
    def ready():
        brain.loop.add_signal_handler(signal.SIGINT, interrupt)
        brain.loop.add_signal_handler(signal.SIGTERM, brain.finished.set)
        record("ready", url=brain.url)
        print("fake brain ready", flush=True)
    brain.on_ready = ready
    asyncio.run(brain.run())


if __name__ == "__main__":
    main()
