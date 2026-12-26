"""One run on the hidden twin of his desktop, from his key to the closing line: the real box, tool and hand, with the real brain (`go`) or with
one that writes the lines it is given (`scripted`)."""
from bench import *


# --- one run, from his key to rest -----------------------------------------------------------------
def press():
    """His key: the command it is bound to."""
    log = open(RUNTIME / "direct.log", "ab")
    return subprocess.Popen(["prlimit", "--core=1:1", "python3", "-B", f"{TREE}/direct.py"], stdout=log, stderr=log, start_new_session=True)


def newest(since):
    l = [p for p in (FH / "logs").glob("2*.jsonl") if p.stat().st_mtime > since]
    return max(l, key=lambda p: p.stat().st_mtime) if l else None


def rows(p):
    out = []
    for line in p.read_text().splitlines():
        try:
            out.append(json.loads(line))
        except ValueError:
            pass
    return out


class Film(threading.Thread):
    """Three small pictures a second, 700 at most."""

    def __init__(self, name):
        super().__init__(daemon=True)
        self.folder, self.over = PICTURES / f"{name}-film", False
        shutil.rmtree(self.folder, ignore_errors=True)
        self.folder.mkdir()

    def run(self):
        began = time.time()
        for _ in range(700):
            if self.over:
                return
            look().picture.resize((1146, 480)).save(self.folder / f"{time.time() - began:06.2f}.jpg", quality=60)
            time.sleep(.33)


def answer_by_mouse(w, word):
    """A click on Evet or Hayır, at their places in the question's window."""
    x = w[1] + w[3] - (128 if word == "yes" else 290)
    keep.move(x, w[2] + w[4] - 117)
    time.sleep(.25)


# --- a brain that writes the lines it is given: the box, the tool and the hand are the real ones --------------------
def scripted(name, batches, sentence="Bana internetten bir oyun bul.", think=2.5, brain=("gpt-6.2-sol", "medium"), **how):
    """`batches`: lists of lines, a line may be a function that gives it at that moment. A refused line ends its batch; the next one is
    written on the newest picture, also when the task has begun anew."""
    sys.path.insert(0, f"{REPO}/tools/fast-hand/tests")
    from fake_brain import TOKEN, Brain
    from processes import born
    left = list(batches)

    async def play(session):
        await session.state("active")
        while left:
            await asyncio.sleep(.03)
            batch, seq = left.pop(0), session.latest       # as the real one: on the first picture behind the last result
            await asyncio.sleep(think)
            for line in batch:
                command = session.command(line() if callable(line) else line, seq)
                await session.send("computer.commands", cmds=[command])
                result = await session.result(command)
                if result["ok"] is not True:
                    if result["error"] != "stale_target":
                        await session.send("error", code="stopped", message=result["error"])
                        await session.state("stopped")
                        return
                    break
        await session.state("done")
    peer = Brain(*[play] * 9).start()
    state = FH / "brain.json"
    state.unlink(missing_ok=True)
    state.write_text(json.dumps({"pid": os.getpid(), "born": born(os.getpid()), "port": peer.port, "token": TOKEN, "model": brain[0],
                                 "effort": brain[1]}))
    state.chmod(0o600)
    try:
        return go(name, sentence, **how)
    finally:
        try:
            peer.close()
        except AssertionError as exc:
            say("the made-up brain:", str(exc)[-600:])
        state.unlink(missing_ok=True)


def spied(kinds=("the yes is spent", "letters that do not count", "letters that count", "the seat is lost", "the seat is given")):
    """What `spy.py` has noted since the last call."""
    path = RUNTIME / "spy.jsonl"
    found = [r for r in (rows(path) if path.exists() else []) if r["what"] in kinds]
    path.unlink(missing_ok=True)
    for r in found:
        say("   spy", {k: v for k, v in r.items() if k != "m"})
    return found


def at(x, y):
    """A screen pixel as the brain writes it."""
    return f"{round(x / 2)} {round(y / 2)}"


def icon(name):
    """Where this program's icon stands in the dock, as the brain writes it."""
    for x in range(12, 1700, 12):
        if cam._windows.name_at(x, 1419) == name:
            return at(x + 8, 1419)
    raise SystemExit(f"no icon {name}")


def go(name, sentence, answers=("yes",), by="mouse", last=200, most=6, during=None, film=True):
    """His key, the sentence, Enter; every question gets the next answer, from the last one on the same; `most` questions and the run is stopped."""
    say("=====", name, "| in front before the key:", front())
    before, began = front(), time.time()
    camera = film and Film(name)
    press()
    if not until(ours_in_front, 15):
        shot(f"{name}-nobox")
        say("NO BOX")
        return None
    time.sleep(.5)
    cam._clipboard.put_text(sentence)       # whole, as his voice gives it
    key(0xFFE3, ord("v"))
    time.sleep(.5)
    enter = time.time()
    keep._ks(0xFF0D, True)
    time.sleep(.02)
    keep._ks(0xFF0D, False)
    if camera:
        camera.start()
    asked, seen, log, end = 0, set(), None, None
    if during:
        threading.Thread(target=during, args=(enter,), daemon=True).start()
    while time.time() - enter < last:
        time.sleep(.05)
        log = log or newest(enter - .5)
        if not log:
            continue
        r = rows(log)
        end = next((x for x in r if x["ev"] == "end"), None)
        if end:
            break
        waits = [x for x in r if x["ev"] == "question" and x["n"] not in seen and not any(y["ev"] == "answer" and y["n"] == x["n"] for y in r)]
        if waits and (w := ours_in_front()):
            q = waits[-1]
            seen.add(q["n"])
            time.sleep(2)       # he reads
            told = telling.question(q)
            shot(f"{name}-q{q['n']}", small=True)
            word = answers[min(asked, len(answers) - 1)]
            asked += 1
            say(f"  QUESTION {q['n']}: {told.sentence!r} text {(told.text or '')[:60]!r} -> {word}")
            if asked > most:
                press()
                continue
            if by == "mouse":
                answer_by_mouse(w, word)
                keep.button("left", True)
                time.sleep(.05)
                keep.button("left", False)
            elif word == "yes":
                key(0xFF09)
                time.sleep(.2)
                key(0xFF0D)
            else:
                key(0xFF1B)
    if end is None:
        say("NO END, his key")
        press()
        until(lambda: any(x["ev"] == "end" for x in rows(log)) if log else None, 15)
    time.sleep(.5)
    shot(f"{name}-end", small=True)
    until(lambda: lock_free() and not mapped(), 40)
    if camera:
        camera.over = True
    if not log:
        say("NO LOG")
        return None
    shutil.copy(log, LOGS / f"{name}--{log.name}")
    r = rows(log)
    told = numbers(r, enter)
    told |= {"scene": name, "tree": RUN, "before": before, "after": front()}
    if DRAFT.exists():
        told["letters_in_the_draft"] = DRAFT.read_text(encoding="utf-8") != HALF + " "
    show(r)
    say(json.dumps(told, ensure_ascii=False))
    with open(KEEP / f"results-{RUN}.jsonl", "a") as out:
        out.write(json.dumps(told, ensure_ascii=False) + "\n")
    return r


def numbers(r, enter=None):
    """Of one log."""
    steps = [x for x in r if x["ev"] == "step"]
    end = r[-1] if r[-1]["ev"] == "end" else {}
    began = r[0]["m"]
    refused, answers = {}, {x["n"]: x["answer"] for x in r if x["ev"] == "answer"}
    for x in steps:
        if x["outcome"] == "refused":
            refused[x.get("why")] = refused.get(x.get("why"), 0) + 1
    questions, spent = [], 0
    for x in r:
        if x["ev"] == "question":
            after = next((s for s in steps if s["m"] > x["m"] and s["cmd_id"] == x["cmd_id"]), None)
            used = answers.get(x["n"]) == "yes" and after is not None and after["outcome"] == "carried"
            spent += answers.get(x["n"]) == "yes" and not used
            questions.append([x["about"]["kind"], x["line"][:40], answers.get(x["n"]), "used" if used else "not"])
    lines = [x for x in r if x["ev"] == "line"]
    waits, last = 0, began
    for x in r:         # what the brain needed: from its last result (or the run's begin) to its next message
        if x["ev"] == "line" and x["batch"] != getattr(numbers, "batch", None):
            waits += x["m"] - last
            numbers.batch = x["batch"]
        if x["ev"] in ("step", "resumed"):
            last = x["m"]
    numbers.batch = None
    return {"outcome": end.get("outcome"), "code": end.get("code"), "message": (end.get("message") or "")[:120], "seconds": end.get("seconds"),
            "carried": sum(x["outcome"] == "carried" for x in steps), "refused": refused, "questions": questions, "yes_spent": spent,
            "batches": max((x["batch"] for x in lines), default=0), "brain_s": round(waits, 1), "asked_s": end.get("asked_s"),
            "first_input_s": end.get("first_input_s"), "typed": end.get("typed"), "seen": end.get("seen"), "log": r[0].get("log") or ""}


def show(r):
    m = r[0]["m"]
    for x in r:
        if x["ev"] in ("step", "question", "answer", "scene", "parked", "error", "resumed", "end", "say"):
            what = {k: v for k, v in x.items() if k not in ("t", "m", "ev", "run", "cmd_id", "frame_seq", "line", "text", "about", "until", "model", "effort")}
            print(f"   {x['m'] - m:6.2f} {x['ev']:8} {str(x.get('line') or x.get('text') or '')[:110]!r} {str(what)[:260]}")


def scene_loop(table):
    """scenes.py name name ..."""
    try:
        for name in sys.argv[1:]:
            what, _, arg = name.partition(":")
            say("free", subprocess.run(["free", "-m"], capture_output=True, text=True).stdout.splitlines()[1].split()[-1], "MB")
            table[what](arg)
    finally:
        cam.__exit__()
        keep.stop()
