"""What the window in front shows, as accessibility tells it: a window that asks, what has the keyboard, the document, GNOME's
file window. Imported only when a real run starts; no unit test reaches it.

What a program's window holds is known by the program's own ids and roles, never by a place on the screen. A window that could
not be read whole is one nobody knows (`asking.NOT_READ`), not one without a question.
"""
import time

from gi.repository import Atspi, GLib

from asking import NOT_READ, Dialog
from document import shown_in
from filewindow import FileWindow
from tree import all_children, below

READING_S = 1            # a window is read for so long at most (measured: 0.05 to 0.08 s)
TRIES, APART_S = 3, 0.05    # a thing may vanish while it is read, and the front changes hands through an instant without one
ASKING = {"alert", "dialog"}
BUTTONS = {"button", "push button"}
PRESSED_BY_KEYS = BUTTONS | {"toggle button", "menu item", "check menu item", "radio menu item"}
WITHOUT_BUTTONS = {"table", "tree table", "tree", "list", "document web", "document frame", "document text", "document spreadsheet",
                   "terminal", "text", "menu bar"}
FIELDS = {"name": "filename_entry", "place": "location_entry"}


class _CutShort(Exception):
    """The window is too large to be read in time."""


class FrontWindow:
    def __init__(self, ask, find):
        """`ask(question, *about)`: as `asker.Asker.ask`. `find()`: the window in front, or `None`; called through `ask`."""
        self._ask = ask
        self._find = find
        self._fields = {}       # the file window's fields as last seen, name -> thing

    def dialog(self):
        """The `asking.Dialog` in it, `None` when it asks nothing, `NOT_READ` when nobody knows."""
        return self._ask(self._whole, self._asking, NOT_READ)

    def focused(self):
        """The name of the button or menu entry in it that has the keyboard, `""` when nobody knows the name, `None` when none has."""
        return self._ask(self._whole, self._pressed_by_keys, "")

    def document(self):
        """The `document.Document` in it, or `None` when it cannot be told."""
        return self._ask(self._whole, self._shown_document, None)

    def file_window(self):
        """It, when it is GNOME's file window (`filewindow.FileWindow`), or `None`."""
        return self._ask(self._whole, self._read_file_window, None)

    def edit_name(self):
        """Open the file window's name box, which it closes when the keyboard has gone elsewhere."""
        self._ask(self._whole, self._open_name_box, None)

    def has_the_keys(self, field):
        """Whether this field of the file window last looked at (`FileWindow.typing`) has the keyboard now."""
        return self._ask(self._focused_now, self._fields.get(field))

    # --- on the asker's thread ----------------------------------------------------------
    def _whole(self, question, otherwise):
        """What `question(window)` gives; `otherwise` when no window is known to be in front or it cannot be read."""
        for attempt in range(TRIES):
            if attempt:
                time.sleep(APART_S)
            try:
                if window := self._find():
                    return question(window)
            except GLib.Error:
                continue
            except _CutShort:
                break
        return otherwise

    @staticmethod
    def _focused_now(thing):
        try:
            return thing is not None and thing.get_state_set().contains(Atspi.StateType.FOCUSED)
        except GLib.Error:
            return False

    @staticmethod
    def _shown(top):
        """`(thing, its states)` of the thing and all that shows in it, but for the insides of lists and texts."""
        deadline, waiting = time.monotonic() + READING_S, [top]
        while waiting:
            if time.monotonic() >= deadline:
                raise _CutShort
            thing = waiting.pop()
            states = thing.get_state_set()
            if states.contains(Atspi.StateType.SHOWING):
                yield thing, states
                if thing.get_role_name() not in WITHOUT_BUTTONS:
                    waiting.extend(all_children(thing))

    def _asking(self, window):
        asking = next((thing for thing, _ in self._shown(window) if thing.get_role_name() in ASKING), None)
        if asking is None:
            return None
        buttons = [(thing.get_name(), states.contains(Atspi.StateType.FOCUSED))
                   for thing, states in self._shown(asking) if thing.get_role_name() in BUTTONS]
        return Dialog(asking.get_name() or window.get_name(), tuple(name for name, _ in buttons if name),
                      next((name for name, focused in buttons if focused and name), None))

    def _pressed_by_keys(self, window):
        for thing, states in self._shown(window):
            if states.contains(Atspi.StateType.FOCUSED) and thing.get_role_name() in PRESSED_BY_KEYS:
                return thing.get_name() or self._label(thing)
        return None

    @staticmethod
    def _label(thing):
        """The words of the labels that name it: a menu entry has no name of its own (measured)."""
        labels = [relation.get_target(n) for relation in thing.get_relation_set()
                  if relation.get_relation_type() == Atspi.RelationType.LABELLED_BY for n in range(relation.get_n_targets())]
        return " ".join(Atspi.Text.get_text(label, 0, -1) for label in labels if label.get_text_iface())

    @staticmethod
    def _shown_document(window):
        program = window.get_application()
        return program and shown_in(program.get_name(), window.get_name() or "")

    def _file_window_parts(self, window):
        """Its parts by their ids, `(thing, states)` each; empty when the front window is another."""
        if window.get_accessible_id() != "NautilusFileChooser":
            return {}
        return {thing.get_accessible_id(): (thing, states) for thing, states in self._shown(window)}

    def _read_file_window(self, window):
        parts = self._file_window_parts(window)
        if "accept_button" not in parts:
            return None
        self._fields = {field: parts[part][0] for field, part in FIELDS.items() if part in parts}
        typing = (field for field, thing in self._fields.items() if self._focused_now(thing))
        name = None
        if "filename_entry" in parts:
            name = Atspi.Text.get_text(parts["filename_entry"][0], 0, -1)
        elif "filename_label" in parts:
            name = parts["filename_label"][0].get_name()
        address = parts.get("location_entry", (None,))[0]
        return FileWindow(
            accepts=parts["accept_button"][0].get_name() or self._label(parts["accept_button"][0]) or None,
            address=address and Atspi.Text.get_text(address, 0, -1),
            saves="filename_widget" in parts, name=name, typing=next(typing, None),
            places=self._places(parts["path_bar"][0]) if "path_bar" in parts else (),
            ready=parts["accept_button"][1].contains(Atspi.StateType.SENSITIVE),
            asks=any(thing.get_role_name() in ASKING for thing, _ in parts.values() if thing != window))

    @staticmethod
    def _places(path_bar):
        """The names on it, but for its last button, which opens a menu."""
        buttons = [thing for thing in below(path_bar) if thing.get_role_name() == "button"]
        return tuple(button.get_name() for button in buttons
                     if not any(inner.get_role_name() == "toggle button" for inner in below(button)))

    def _open_name_box(self, window):
        part = self._file_window_parts(window).get("filename_label", (None,))[0]
        while part is not None and part.get_role_name() != "button":
            part = part.get_parent()
        if part is not None:
            part.do_action(0)
