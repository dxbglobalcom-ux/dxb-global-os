"""From the key to the closing line: what the box does with his key, his sentence, his answers, and with what a run says.

`Talk` opens no window and starts no process. It is handed `face` (what he sees), `start` (runs a sentence), `ear` (his speech),
`owner` (who has the desktop), `brains` (what he can choose from) and a `clock`, and everything it is told comes on one thread.
"""
from functools import partial

from consent import Consent
import hearing
import telling

# Where things stand, as the key sees it.
NOTHING, BOX, LEAVING = "nothing of ours", "the box is open", "the box goes, then a run starts"
WORK, LINE = "a run works", "the closing line stands"

ARRIVES_S = 2       # an answer nobody has confirmed is given up after this long
FRIGHT_S = 1        # presses this soon behind one that has stopped a run still mean that
AT_ONCE_S = 1       # words that take longer than this from the end of his speech are waited for with a line in the box
UNHEARD = {hearing.NOTHING: "nothing_heard", hearing.CANNOT: "cannot_hear"}


class Talk:
    """The box of one desktop.

    `start(sentence, brain, on_event, on_exit)` gives the run: `answer(approved, n, on_reply)`, `stop()`. `owner`: `take()`,
    `free()`, `who()`, `pass_on()`, `stop(home)`. `brains`, or `None` when there is nothing to choose: `known(then)` hands
    `then` what can be had, `choose(model, level, then)` keeps a choice and hands `then` a sentence when it cannot be had,
    else `None`. `clock`: `now()`, `later(seconds, call)`."""

    def __init__(self, face, start, ear, clock, owner, lang="tr", brains=None):
        self._face, self._start, self._ear, self._clock, self._owner, self._brains = face, start, ear, clock, owner, brains
        self._lang = lang
        self._at = NOTHING
        self._has_the_desktop = False
        self._opened = 0            # counts the boxes, `_spoken` the recordings, `_told` the closing lines: what comes late for
        self._spoken = 0            # an earlier one is nothing
        self._told = 0
        self._awaited = None        # the recording whose words are on their way
        self._box = None
        self._brain = None          # `(model, level)` for the next run; `None`: the tool's own choice
        self._choosing = 0          # choices of his that nobody has said yes or no to yet
        self._speaking = False      # he holds the speak key, and the microphone is open
        self._sentence = None       # waits to be started, with no window of ours in the way any more
        self._run = None            # until its process has gone
        self._no_box_before = clock.now()   # until then the key opens none

    @property
    def at_rest(self):
        """Nothing of ours is there, and the desktop is free for others."""
        return self._at is NOTHING and not self._has_the_desktop

    def pressed(self):
        """His key."""
        if self._at is LINE and self._clock.now() < self._no_box_before:
            return
        {NOTHING: self._come, BOX: self._shut, LEAVING: self._call_off, WORK: self._stop, LINE: self._open}[self._at]()

    def _come(self):
        if self._take():
            return self._open()
        who = self._owner.who() or {}
        if who.get("who") == "run":
            self._owner.stop(who.get("home"))
            if self._take():
                self._close_with(telling.line("session_stopped", self._lang))
        elif not self._owner.pass_on():
            if self._take():        # that box was just going
                return self._open()
            self._owner.stop(who.get("home"))

    def _take(self):
        self._has_the_desktop = self._has_the_desktop or self._owner.take()
        return self._has_the_desktop

    def _let_go(self):
        if self._at is NOTHING and self._run is None and self._has_the_desktop:
            self._has_the_desktop = False
            self._owner.free()

    # --- the box ---------------------------------------------------------------------------------
    def _open(self):
        self._at = BOX
        self._opened += 1
        this = self._opened

        def while_open(call):
            return lambda *said: call(*said) if self._at is BOX and self._opened == this else None
        self._box = self._face.ask(while_open(self._send), while_open(partial(self._speaks, while_open)), while_open(self._shut))
        if self._brains:
            self._brains.known(while_open(partial(self._offer, while_open)))

    def _shut(self):
        self._ear.cancel()
        self._at = NOTHING
        self._face.gone(lambda there: self._let_go())

    def _offer(self, while_open, told):
        if told["known"] and told["models"]:
            self._brain = told["chosen"]["model"], told["chosen"]["effort"]
            self._show_brains(while_open, told["models"])

    def _show_brains(self, while_open, models):
        self._box.brains(models, self._brain, while_open(partial(self._choose, while_open, models)))

    def _choose(self, while_open, models, model, level):
        """What he has chosen counts only when the tool has said yes; a sentence he sends meanwhile waits for that."""
        self._choosing += 1

        def told(why):
            self._choosing -= 1
            if not why:
                self._brain = model, level
                self._go()
            elif not self._choosing:        # else a later choice of his settles it
                refused(telling.Line(why, False))

        def refused(line):
            if self._at is LEAVING:     # the sentence was for this brain, so no other one gets it
                self._sentence = None
                self._close_with(line)
            else:
                while_open(show)(line)

        def show(line):
            self._box.say(line)
            self._show_brains(while_open, models)
        self._brains.choose(model, level, told)

    def _speaks(self, while_open, down):
        """`down`: `True` he holds the speak key, `False` he lets go, `None` the box has lost the keyboard while he held it."""
        if down:
            self._spoken += 1
            self._awaited = None
            self._speaking = True
            return self._ear.begin(self._spoken, while_open(self._box.level), while_open(partial(self._has_spoken_long, while_open)))
        if not self._speaking:
            return
        self._speaking = False
        if down is None:
            return self._ear.cancel()
        this = self._awaited = self._spoken
        self._ear.end(this, while_open(self._heard))
        self._clock.later(AT_ONCE_S, while_open(partial(self._say_that_it_writes, this)))

    def _has_spoken_long(self, while_open):
        """The longest he can speak at once is over while he still holds the key."""
        self._speaks(while_open, False)
        self._say_that_it_writes(self._spoken)

    def _say_that_it_writes(self, recording):
        if self._awaited == recording:
            self._box.say(telling.line("writing", self._lang))

    def _heard(self, what):
        if what.id != self._awaited:
            return
        self._awaited = None
        if what.text:
            self._box.add(what.text)
        else:
            self._box.say(telling.line(UNHEARD[what.why], self._lang))

    def _send(self, sentence):
        if not sentence.strip():
            return
        self._ear.cancel()
        self._at = LEAVING
        this = self._opened

        def gone(there):
            if self._at is not LEAVING or self._opened != this:
                return
            if there:
                self._sentence = sentence
                self._go()
            else:
                self._close_with(telling.line("not_started", self._lang))
        self._face.gone(gone)

    # --- the run --------------------------------------------------------------------------------------
    def _go(self):
        """Start the sentence that waits, once the run before it has gone and his brain is settled."""
        if self._sentence is None or self._run or self._choosing:
            return
        sentence, self._sentence = self._sentence, None
        self._at = WORK
        self._run = _Run(self._face, self._clock, self._lang, self._close_with, self._run_has_gone)
        self._run.begin(partial(self._start, sentence, self._brain))

    def _call_off(self):
        self._no_box_before = self._clock.now() + FRIGHT_S
        self._sentence = None
        self._close_with(telling.line("stopped", self._lang))

    def _stop(self):
        self._no_box_before = self._clock.now() + FRIGHT_S
        self._run.stop()

    def _close_with(self, line):
        self._at = LINE
        self._told += 1
        this = self._told

        def gone():
            if self._at is LINE and self._told == this:
                self._at = NOTHING
                self._let_go()
        self._face.closing(line)
        self._clock.later(line.stands_s, gone)

    def _run_has_gone(self):
        self._run = None
        self._go()
        self._let_go()


class _Question:
    """One question of a run, until the run says that it is closed."""

    def __init__(self, n):
        self.n = n
        self.consent = Consent()
        self.window = None
        self.answered = False       # he has said yes or no: its window is on its way out


class _Run:
    """One run, from its start to the going of its process: its sign, its questions, and the one line at its end."""

    def __init__(self, face, clock, lang, on_line, on_gone):
        self._face, self._clock, self._lang, self._on_line, self._on_gone = face, clock, lang, on_line, on_gone
        self._running = None
        self._question = None
        self._why = None            # we have stopped it: the name of the line that says so
        self._cleared = False       # the run has asked our windows off a place
        self._over = False
        self._hears = {"question": self._ask, "answer": self._answered, "clear": self._clear, "end": self._end}

    def begin(self, start):
        self._running = start(self._hear, self._gone)
        if not self._over:
            self._face.working(True)

    def stop(self, why="stopped"):
        if not self._why:
            self._why = why
            self._drop_the_question()
            self._running.stop()

    # --- what it says --------------------------------------------------------------------
    def _hear(self, event):
        if not self._over and event["ev"] in self._hears:
            self._hears[event["ev"]](event)

    def _clear(self, event):
        self._cleared = event["box"] is not None
        self._face.clear(event["box"])

    def _end(self, event):
        self._over = True
        self._drop_the_question()
        if self._cleared:
            self._face.clear(None)
        self._face.working(False)
        self._on_line(self._last_line(event))

    def _gone(self):
        if not self._over:
            self._end(None)
        self._on_gone()

    def _last_line(self, event):
        if self._why and (event is None or event["outcome"] in ("stopped", "no")):
            return telling.line(self._why, self._lang, event)
        return telling.ending(event, self._lang)

    # --- its questions ---------------------------------------------------------------------
    def _ask(self, event):
        if self._why:
            return
        question = self._question = _Question(event["n"])
        self._face.working(False)
        question.window = self._face.question(telling.question(event, self._lang), event["until"], partial(self._input, question))

    def _input(self, question, what, *how):
        """`what` names the call of `Consent` that it is meant for, `how` is what that takes."""
        if question is not self._question or question.answered:
            return
        given = getattr(question.consent, what)(*how)
        if given is None:
            question.window.stand(question.consent.on)
            return
        question.answered = True
        if given:
            self._face.gone(partial(self._yes_with_the_window_gone, question))
        else:
            self._answer(question, False)
            self._face.gone(_nobody_waits)
            self._face.working(True)

    def _yes_with_the_window_gone(self, question, there):
        if question is not self._question:
            return
        if there:
            self._answer(question, True)
            self._face.working(True)
        else:
            self.stop("yes_unused")

    def _answer(self, question, approved):
        def not_known():
            if question is self._question:
                self.stop("not_known")

        def reply(arrived):
            if arrived is None:     # never sent again: it may have arrived
                self._clock.later(ARRIVES_S, not_known)
        self._running.answer(approved, question.n, reply)

    def _answered(self, event):
        """The run has closed this question, with his answer or without one."""
        if self._question and event["n"] == self._question.n:
            self._drop_the_question()

    def _drop_the_question(self):
        question, self._question = self._question, None
        if question:
            if not question.answered:
                self._face.gone(_nobody_waits)
            if not self._over:
                self._face.working(True)


def _nobody_waits(there):
    pass
