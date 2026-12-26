"""A run's way through a file window: a typed path becomes the folder and the name, each in its place (`filewindow`), while the
watch sees to it that the window stays the one in front.
"""
import asyncio
import functools

import filewindow


class Way:
    def __init__(self, run, watch, front, move_hand, may_choose=lambda: True):
        """`front`: what the desktop knows of the front window, or `None`. `move_hand(step, reason, every_press)`: as in `work`.
        `may_choose()`: as in `filewindow.parts`."""
        self._run = run
        self._watch = watch
        self._front = front
        self._move_hand = move_hand
        self._may_choose = may_choose

    async def through(self, step):
        """`(path, window, place, name)` when the text is a path and a file window in front can be led there, else `None`."""
        path = filewindow.path_in(step.text)
        window = path and self._front and await asyncio.to_thread(self._front.file_window)
        parts = window and filewindow.parts(path, window, self._may_choose())
        return (path, window, *parts) if parts else None

    async def go(self, path, window, place, name, item, scene):
        """Give the file window its folder and name; what that changes is no news to the brain's next keys. `filewindow.Lost`."""
        begun = self._watch.look()
        if why := scene(begun):
            raise filewindow.Lost(why)
        guard, shown = self._watch.guard, False
        another_window = functools.partial(guard.window_differs, guard.scene(begun))

        def hand(step, field):
            def reason(look):
                return another_window(look) or (None if field is None or self._front.has_the_keys(field) else filewindow.WHY)
            return self._move_hand(step, reason, every_press=True)

        try:
            await filewindow.fill_in(place, name, look=self._front.file_window, edit_name=self._front.edit_name, hand=hand)
            shown = True
        finally:
            self._run.log.write("file_window", cmd_id=item["cmd_id"], path=str(path), saves=window.saves, shown=shown)
        if name is not None:
            self._run.files.filled.append(path)
        await self._watch.answered_by(begun, slow=False)
        if another_window(shows := self._watch.look()) is None:
            guard.follow(item["frame_seq"], shows)
