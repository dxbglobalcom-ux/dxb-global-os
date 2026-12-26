"""The questions of a run: whether a step needs one (the rules are in `asking`), and the
wait for the caller's answer, with the brain's task parked when that takes long.
"""
import asyncio
from dataclasses import dataclass, replace
from pathlib import Path
import time

import about
from asking import (AS_TODAY, NOTHING_FOUND, NOTHING_KNOWN, RULES, SHIFTS, Dialog, Named, destroys, presses_a_button, question_for,
                    risk_word, saves, starts, words_in)
from filewindow import is_shown
import ink
from legible import is_a_name
from lines import ACTING
from pictures import Pictures
from run import Open, Over
from saved import state
import target

UNTOLD = "a file whose name cannot be told"
ICON = 12           # pixels around the place of a click: something is drawn there, or it is empty ground
SHOWS_THE_WINDOW = {"send", "runs", "pays", "signs_in", "risk_name", "no_name", "place_unread", "page_unread", "unnamed", "brain"}
LEAVES = {"send", "runs"}       # a yes to these needs the whole text


@dataclass(frozen=True)
class _Seen:
    """What a question about a step rests on."""
    named: tuple[Named, ...]        # what is under its places
    dialog: Dialog | None = None
    focused: str | None = None
    over: Path | str | None = None      # what a save of the document in front would write over, when this run did not write it itself
    file: Path | None = None            # what the step would write, as far as anybody knows
    on_disk: tuple | None = None        # the `saved.state` of that file
    selected: tuple[str, ...] | None = None     # what the Delete key would take,
    folder: Path | None = None          # and where it lies

    def told(self, by_what_they_say):
        """What the caller has to go by: the words count, not the strokes that a blinking cursor is read as now and then. No two readings of
        a picture are quite alike: `by_what_they_say`: of the words read there only what they say a click does."""
        named = [(name.name, *((target.effect(name.name or name.alone or name.written or "", misread=True),) if by_what_they_say else
                               (words_in(name.written or ""), words_in(name.alone or ""))), name.read) for name in self.named]
        return named, self.dialog, self.focused, self.over, self.file, self.on_disk, self.selected, self.folder


@dataclass(frozen=True)
class _SavedOver:
    """The user has said yes to a save over this file, and the save went out."""
    file: Path
    on_disk: tuple          # the `saved.state` of the file he was asked about
    window: str | None      # the file window it was asked in


class Questions:
    def __init__(self, run, wire, *, hand, namer, search, front, approve, desk=None):
        self._run = run
        self._wire = wire
        self._hand = hand
        self._namer = namer
        self._search = search
        self._front = front
        self._approve = approve
        self._desk = desk
        self._asked = 0
        self.pictures = Pictures(run.log.path)
        self._look = None       # the look the last question was made on,
        self._named = NOTHING_KNOWN     # what is under the place it is about,
        self._text = None       # and the text that would leave by it
        self._in_a_terminal = False
        self._found = None      # what the overview's search had found when the last step was looked at
        self._held_on = None    # the look on which all of it was last found to be as it was
        self._seen = None       # what the last step looked at rests on, and how it was looked at, to do it again
        self._looked_at = ()
        self._saved_over = None     # the `_SavedOver` of the last step

    async def needed(self, step, item, look, places, searched):
        """What must be asked before this step, or `None`. `places`: the screen pixels it acts
        at. `searched`: a Return would start what the overview's search has found by now."""
        if self._desk and step.verb == "type":      # a line break inside a text is written, and no key
            step = replace(step, text=step.text.replace("\n", " "))
        self._found = await self._result(step) if searched and look.overview is True else None
        held = tuple(self._hand.held) if self._hand else ()
        self._looked_at = step, places, held
        self._look, self._text = look, None
        if self._desk and places and (await asyncio.to_thread(self._desk.only_selects, step, look, places)
                                      or self._desk.is_the_same_picture_again(look, places)):
            self._seen = _Seen((NOTHING_KNOWN,))
            return None
        self._seen = seen = await self._look_at(look, *self._looked_at)
        if self._desk and places:
            self._desk.spot.was_read(look, seen.named)
        if await asyncio.to_thread(self._is_said_yes_to, step, seen, look):
            return None
        effect, lands = AS_TODAY, [None] * len(seen.named)
        if self._desk and look.overview is not True:
            if step.verb in ("type", "press"):
                effect = await asyncio.to_thread(self._desk.effect, step, held, look, seen.dialog)
            lands = [await self._desk.spot.lands(step, named, look, point) for named, point in zip(seen.named, places)] or lands
        questions = []
        for named, kind in zip(seen.named, lands):
            question = question_for(
                step, request=self._run.request, overview=look.overview, named=named, approve=self._approve,
                held=held, moved=bool(self._hand and self._hand.dragging),
                brain_asks=item["cmd_id"] in self._wire.debts, brain_reason=self._wire.debts.get(item["cmd_id"]),
                found=self._found, dialog=seen.dialog, focused=seen.focused, overwrites=seen.over, effect=effect, lands=kind)
            if question:
                questions.append((RULES.index(question.rule), self._called_rightly(question, kind, seen, named, effect), named))
        if not questions:
            return None
        _, question, self._named = min(questions, key=lambda row: row[0])
        return question

    def _called_rightly(self, question, lands, seen, named, effect):
        """With the kind the user is told: what can send or run is that, whatever else there was to ask about it; the words of a risky
        name say more than that it is one; and where a window asks, a key answers it."""
        if not self._desk or question.kind == "save_over":      # what that does is known
            return question
        step = self._looked_at[0]
        if leaves := target.leaves(
                step, effect, focused=seen.focused, dialog=seen.dialog, words=named.name or named.alone or named.written,
                unnamed=self._is_an_icon_that_may_send(step, named), program=self._look.program, field=self._desk.keyboard.field()):
            return replace(question, kind=leaves)
        if question.kind == "risk_name":
            focused = seen.focused and target.effect(seen.focused)
            return replace(question, kind=lands or focused or question.kind)
        if question.rule == 4 and seen.dialog and seen.dialog.read:
            return replace(question, kind="window_asks")
        return question

    def _is_an_icon_that_may_send(self, step, named):
        """The click lands on a picture without words, the run's own text waits, and the user's sentence speaks of sending."""
        if step.verb != "click" or named.name or named.alone or is_a_name(named.written):
            return False
        x, y = self._looked_at[1][0]
        return (target.speaks_of_sending(self._run.request) and self._desk.text_waits(self._look)
                and not ink.is_flat(self._look.picture, (x - ICON, y - ICON, x + ICON, y + ICON)))

    def _is_said_yes_to(self, step, seen, look):
        """The program's own question whether to replace a file, right behind the user's yes to save over that very file; the step
        answers it with the one button that does."""
        said, self._saved_over = self._saved_over, None
        if said is None or not (seen.dialog and seen.dialog.destroying) or look.holder != said.window or state(said.file) != said.on_disk:
            return False
        window, replaces = self._front.file_window(), words_in(seen.dialog.destroying)
        it_is = window and window.asks and window.saves and window.name == said.file.name and is_shown(said.file.parent, window.places)
        answer = seen.named[0].alone if step.verb == "click" else seen.dialog.focused if set(step.keys) == {"return"} else None
        if not it_is or sum(map(destroys, seen.dialog.buttons)) != 1 or words_in(answer or "") != replaces:
            return False
        self._saved_over = said
        return True

    async def text_that_leaves(self, question):
        """For a question by which a text would leave: all of it, `None` when it cannot be shown whole, `""` when this run has
        written none."""
        self._in_a_terminal = question.kind == "runs"
        self._text = await asyncio.to_thread(self._desk.text_that_leaves, self._look, self._in_a_terminal)
        return self._text

    async def left_undone(self, question, stands):
        """Why the run ends when nobody can be asked this, as `target.left_undone` calls it."""
        step, seen = self._looked_at[0], self._seen
        saving = await asyncio.to_thread(self._desk.saving) if "return" in step.keys else None
        return target.left_undone(step, question.kind, focused=seen.focused, dialog=seen.dialog, saving=saving, stands=stands)

    def deletes_unseen(self, question):
        """The deletion is for ever, and nobody can tell of what."""
        step, _, held = self._looked_at
        return question.kind == "delete" and bool(SHIFTS & {*held, *step.keys}) and not self._seen.selected

    def carried(self, rule):
        """The last step looked at went out. `rule`: the one under which the user has allowed it, or `None`."""
        seen = self._seen
        if rule == 2 and isinstance(seen.over, Path) and seen.on_disk and seen.dialog is None:
            self._saved_over = _SavedOver(seen.over, seen.on_disk, self._look.holder)

    async def fits(self, step):
        """What the overview's search has selected is the program an `open` names."""
        self._found = await self._result(step)
        return self._search is None or self._found is not None and starts(step, self._found)

    @property
    def found_names(self):
        return self._found.names if self._found else ()

    async def still_so(self, look):
        """What the last question rested on is still what it was: a yes is for what was seen."""
        by_what_they_say, now = self._desk is not None, await self._look_at(look, *self._looked_at)
        if now.told(by_what_they_say) != self._seen.told(by_what_they_say):
            return False
        if self._text is not None and not await asyncio.to_thread(self._desk.the_text_still_stands, self._look, look) and (
                self._text != await asyncio.to_thread(self._desk.text_that_leaves, look, self._in_a_terminal)):
            return False
        self._held_on = look
        if self._desk and self._looked_at[1]:
            self._desk.spot.was_read(look, now.named)
        return True

    def holds(self, look):
        """As `still_so`, in the hand's own thread right before a press, and since then: what the desktop tells is asked again, the words at a
        place are read again where others have come up."""
        step, places, held = self._looked_at
        if self._told_of(look, step, held, self._seen.named).told(True) != self._seen.told(True):
            return False
        if any(self._desk.spot.asks_now(look, point) for point in places):
            return False
        return self._text is None or self._desk.the_text_is_untouched(self._held_on, look)

    async def _look_at(self, look, step, places, held):
        named = tuple([await asyncio.to_thread(self._namer, *point) for point in places]) or (NOTHING_KNOWN,)
        return await asyncio.to_thread(self._told_of, look, step, held, named)

    def _told_of(self, look, step, held, named):
        """What the desktop tells beside the words at the places of the step, `named`."""
        if self._front is None or look.overview is True or step.verb in ("move", "scroll", "open") or step.verb not in ACTING:
            return _Seen(named)
        return self._read_front(step, held, named)

    def _read_front(self, step, held, named):
        front, files = self._front, self._run.files
        dialog, focused = front.dialog(), front.focused() if presses_a_button(step) else None
        over = file = None
        if any(saves(step, held, name, focused) for name in named):
            document = front.document()
            file = document and document.file
            if document is None or file and not state(file):
                over = UNTOLD
            elif file and not files.ours(file):
                over = file
        if files.filled and step.verb in ("click", "press") and (window := front.file_window()) and window.saves:
            file = files.filled[-1]
            shows_it = window.name == file.name and is_shown(file.parent, window.places)
            if self._desk and "return" in step.keys and dialog is None and shows_it and state(file) and not files.ours(file):
                over = file
        deletes, keyboard = self._desk and "forwarddelete" in step.keys, self._desk and self._desk.keyboard
        return _Seen(named, dialog, focused, over, file, file and state(file), keyboard.selected() if deletes else None,
                     keyboard.folder() if deletes else None)

    def written_now(self):
        """The file the last step looked at has just written, or `None`."""
        seen = self._seen
        return seen.file if seen.file and self._run.files.note(seen.file, seen.on_disk) else None

    async def has_worked(self, step, rule, changed):
        """Whether the step the caller allowed under this rule has done something for good, as far as the screen tells: the Delete
        key `changed` it, or the window that asked, the button or the menu entry with the risky name has gone. A file's row that
        was only selected is still there."""
        if rule == 2 and "forwarddelete" not in step.keys:
            asked = self._seen.dialog
            return bool(asked and asked.destroying) and await asyncio.to_thread(self._front.dialog) is None
        if rule == 2:
            return changed
        if rule not in (1, 3) or step.verb != "click" or step.button != "left":
            return False
        named = await asyncio.to_thread(self._namer, *self._hand.pointer)
        if self._desk and named.read and target.effect(named.name or named.written or "", misread=True):
            return False
        return named.read and not (risk_word(named.name or "") or risk_word(named.written or "", misread=True))

    async def _result(self, step):
        """What a Return of this step would start, or `None` when it has none or nobody can tell."""
        if self._search is None:
            return None
        if step.verb == "type":     # what its text will have found by then nobody knows
            return NOTHING_FOUND if "\n" in step.text else None
        return await asyncio.to_thread(self._search) if step.verb == "open" or "return" in step.keys else None

    def same_result(self, scene):
        """The reason `scene` gives, or that a Return would no longer start what was looked at."""
        expected = self._found

        def reason(look):
            return scene(look) or ("result" if expected is not None and self._search() != expected else None)
        return reason

    async def _about(self, question, n):
        step, places, held = self._looked_at
        seen, look, keyboard = self._seen, self._look, self._desk and self._desk.keyboard
        picture = await asyncio.to_thread(self.pictures.of, look, places, n) if question.kind in SHOWS_THE_WINDOW else None
        return about.told(
            question, step, request=self._run.request, keys=(*held, *step.keys), program=keyboard and keyboard.program(),
            title=look.title, named=self._named, dialog=seen.dialog, focused=seen.focused, found=self._found,
            over=None if seen.over == UNTOLD else seen.over, selected=seen.selected, folder=seen.folder, text=self._text,
            picture=picture)

    async def ask(self, question, park_at):
        """Ask the caller and wait. A no, or silence, ends the run. `True`: the yes came after
        the brain's task was parked, which happens at `park_at`; `False`: it came in time."""
        run = self._run
        self._asked += 1
        told = await self._about(question, self._asked)
        since = time.monotonic()
        until = since + run.settings.ask_timeout_s
        event = run.log.write("question", n=self._asked, about=told, rule=question.rule, line=question.line,
                              why=question.why, until=until, cmd_id=self._wire.current, run=run.log.path.stem)
        waiting = Open(event, question, since, until, run.loop.create_future())
        with run.lock:
            if run.result is not None:
                raise Over
            run.open = waiting
        run.out(event)
        await self._wait_for_answer(waiting, min(park_at, waiting.until))
        if waiting.word is None and park_at < waiting.until:
            if not self._wire.parked:
                await self._wire.park()
            await self._wait_for_answer(waiting, waiting.until)
        with run.lock:
            run.open = None
            word = waiting.word or "silence"
        run.tell("answer", n=event["n"], answer=word, seconds=round(time.monotonic() - waiting.since, 6))
        if word != "yes":
            run.end("no", "the caller said no" if word == "no" else "nobody answered the question", word)
            raise Over
        self._wire.debts.pop(self._wire.current, None)      # paid
        return self._wire.parked

    async def _wait_for_answer(self, waiting, until):
        """Until this moment, the answer, or the end of the run."""
        over = asyncio.ensure_future(self._run.over.wait())
        await asyncio.wait({waiting.closed, over}, timeout=max(until - time.monotonic(), 0),
                           return_when=asyncio.FIRST_COMPLETED)
        over.cancel()
        if self._run.over.is_set():
            raise Over
