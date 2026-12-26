"""The conversation with the brain: the greeting, every message that goes out to it, every
message that comes in, and how its task stands.
"""
import asyncio
import hmac
import json
import secrets
import struct
import time

from brain import owner_proof
from hand import screen_point
from run import Over

FRAME_HEADER = struct.Struct(">BdI")
PICTURE = 1
GREETING_S = 10
# As Freefall words them (`providers/chatgpt.py`).
NO_SUCH_MODEL = ("model_not_found", "model is not supported", "freefall asked codex for")
SIGNED_OUT = ("not signed in", "codex login", "unauthorized")


def _message(kind, data):
    return json.dumps({"type": kind, "data": data}, ensure_ascii=False)


class Wire:
    def __init__(self, run, *, token, eye, hand, scale, frame_size, dry_run, ways, in_front=None):
        """`in_front(new)`: a line on the window in front, for the end of every task's text; `new`: it is the run's first."""
        self._run = run
        self._token = token
        self._eye = eye
        self._hand = hand
        self._scale = scale
        self._sizes = eye.screen, frame_size    # of the screen and of a frame, as last sent
        self._dry_run = dry_run
        self._ways = ways
        self._in_front = in_front or (lambda new: "")
        self._tasks = 0

        self._sending = asyncio.Lock()       # a frame's bytes and its metadata stay together
        self.greeted = False
        self.task = None                     # our task's id; None while there is none
        self._task_expected = False          # a text went out, its task has not begun yet
        self.parked = False
        self.done_text = self._said = self.last_error = None
        self._reasons = {}                   # cmd_id -> how the brain judged the line
        self.debts = {}                      # cmd_id -> what the brain asked and we must
        self._batch = 0
        self._batch_frame = None
        self.current = None                  # the cmd_id being worked on
        self._heard = 0.0

    async def greet(self, link):
        """The first words on a fresh `link`; the run ends when it is not our brain that answers."""
        self._link = link
        nonce = secrets.token_hex(32)
        width, height = self._eye.screen
        await self._send(
            "session.create", client="dxb-fast-hand/1", mode="dry-run" if self._dry_run else "drive",
            modes=["dry-run", "drive"],
            displays=[{"id": 1, "width_pt": width, "height_pt": height, "scale": 1, "origin": [0, 0]}],
            input_backend="operator", capabilities=[], drive_consent=True, capture="screen", platform="linux",
            app_notes=False, owner_nonce=nonce, owner_proof=owner_proof(self._token, "app", nonce))
        async with asyncio.timeout(GREETING_S):
            created = json.loads(await self._link.recv())
        proof = created["data"].get("owner_proof")
        if created["type"] != "session.created" or not hmac.compare_digest(
                str(proof).encode(), owner_proof(self._token, "brain", nonce).encode()):
            self._run.fail("owner_proof", "the program at the brain's port is not our brain", told="brain")
            raise Over
        self._run.log.write("session", id=created.get("session"), seconds=round(self._run.clock(), 3))
        self.greeted = True

    # --- to the brain -----------------------------------------------------------
    async def _send(self, kind, **data):
        async with self._sending:
            await self._link.send(_message(kind, data))

    async def post_frame(self, seq, look, jpeg, size, changed_rect):
        width, height = size
        meta = _message("media.frame.meta", dict(
            seq=seq, width=width, height=height, display=1, scale=self._scale, changed_rect=changed_rect,
            captured=look.t - self._run.began))
        async with self._sending:
            await self._link.send(FRAME_HEADER.pack(PICTURE, self._run.clock(), seq) + jpeg)
            await self._link.send(meta)
        self._sizes = look.picture.size, size
        self._run.log.write("frame", seq=seq, width=width, height=height, bytes=len(jpeg), changed=bool(changed_rect))

    async def start_task(self, text):
        self.task, self._task_expected = None, True
        self.done_text = self._said = self.last_error = None
        self._tasks += 1
        told = "\n".join(filter(None, (self._ways, await asyncio.to_thread(self._in_front, self._tasks == 1))))
        self._run.check()       # a stop may have come while the window in front was looked up: then the brain gets no task any more
        await self._send("input.text.append", text="\n\n".join(filter(None, (text, told))))
        self._heard = time.monotonic()

    async def send_result(self, item, error, acted_at):
        at = self._run.clock() if acted_at is None else acted_at
        result = {"cmd_id": item["cmd_id"], "ok": error is None, "at": at}
        await self._send("computer.command.results", results=[result if error is None else result | {"error": error}])

    async def send_state(self, changed=True):
        if changed:
            x, y = screen_point(*(self._hand.pointer or (0, 0)), *self._sizes)
            await self._send("client.state", held=self._hand.held, pointer={"x": x, "y": y})

    async def send_nack(self, released):
        await self._send("computer.input.nack", scope="escape", released=released,
                         cmd_ids=[] if self.current is None else [self.current])

    async def park(self):
        """The brain would give up on us soon: end its task ourselves; the question stays open."""
        self.parked, self.task = True, None
        released = self._run.let_go()
        await self.send_state(released)
        await self.send_nack(released)
        self._run.log.write("parked", cmd_id=self.current)

    async def resume(self, text):
        """After parking: `text` gives the brain the rest as a new task."""
        self._run.log.write("resumed", text=text)
        self.current = None
        self.parked = False
        await self.start_task(text)

    # --- from the brain -----------------------------------------------------------
    async def listen(self):
        heard = {
            "computer.commands": self._on_commands,
            "computer.safety.finished": self._on_judged,
            "confirm.request": self._on_confirm,
            "task.updated": self._on_task,
            "say": self._on_say,
            "error": self._on_error,
        }
        async for raw in self._link:
            self._heard = time.monotonic()
            if isinstance(raw, bytes):
                continue  # its voice
            message = json.loads(raw)
            if handler := heard.get(message["type"]):
                await handler(message["data"])
        self._run.end("error", self.last_error or "the brain closed the connection", self.trouble)

    async def mind_silence(self):
        while True:
            if self._run.question is not None:
                self._heard = time.monotonic()
            left = self._heard + self._run.settings.silence_s - time.monotonic()
            if self._hand is not None:
                # Later than our own end of the run: past it only a run that stands still holds anything.
                settings = self._run.settings
                self._hand.may_hold_until(self._heard + settings.silence_s + settings.answer_within_s)
            if left <= 0:
                self._run.fail("silence", f"no word from the brain for {self._run.settings.silence_s:g} s")
            await self._run.nap(min(max(left, 0.01), 1))

    async def _on_commands(self, data):
        if self.task is None:
            return  # what is left of a task we have cancelled
        for item in data["cmds"]:
            if item["frame_seq"] != self._batch_frame:
                self._batch += 1
                self._batch_frame = item["frame_seq"]
            self._run.log.write("line", cmd_id=item["cmd_id"], batch=self._batch, line=item["line"],
                                frame_seq=item["frame_seq"])
        self._run.lines.put_nowait((self.task, time.monotonic(), data["cmds"]))

    async def _on_judged(self, data):
        if data.get("reason"):
            self._reasons[data["cmd_id"]] = data["reason"]

    async def _on_confirm(self, data):
        # The brain waits only a minute, and we have our own rules: a yes now, and the line
        # owes us an answer when it comes.
        self.debts[data["cmd_id"]] = self._reasons.get(data["cmd_id"]) or data.get("summary")
        await self._send("confirm.reply", confirm_id=data["confirm_id"], approved=True)

    async def _on_task(self, data):
        state = data["state"]
        if self._task_expected and state == "active":
            self.task, self._task_expected = data["task_id"], False
        elif self.task is None or data["task_id"] != self.task:
            return
        elif state == "stopped":
            self._run.end("error", self.last_error or "the brain stopped the task", self.trouble)
        elif state == "done":
            if self.done_text is None and self._said is not None:
                self._run.end("asked", self._said)
            else:
                self._run.end("done", self.done_text or "")

    async def _on_say(self, data):
        self._said = data["text"]
        self._run.tell("say", text=self._said)

    async def _on_error(self, data):
        code, self.last_error = data.get("code"), data.get("message") or data.get("code")
        self._run.log.write("error", code=code, message=self.last_error)
        if self._task_expected:
            self._run.end("error", self.last_error, self.trouble)

    @property
    def trouble(self):
        """What the last error says, in one word: the brain does not know its model, or is not signed in."""
        said = (self.last_error or "").lower()
        if said.startswith("hand_failed"):
            return "hand"       # our own word, which the brain gives back
        if any(words in said for words in NO_SUCH_MODEL):
            return "model"
        return "signed_out" if any(words in said for words in SIGNED_OUT) else "brain"
