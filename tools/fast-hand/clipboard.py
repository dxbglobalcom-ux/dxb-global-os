"""The clipboard of the real desktop, and the keeper of what the owner had on it.

Run as a program (`clipboard.py`, the contents on standard input) this file is the keeper: it waits until its standard
input ends, that is until the run hands over or is gone, however it ended. Then it offers them until somebody copies
something else or the desktop is gone. Without it all but one text type would be gone with the session that offered them (measured).
"""
from contextlib import suppress
import os
import pickle
import select
import subprocess
import sys
import threading
import time

from gi.repository import Gio, GLib

CALL_MS = 500
READ_S = 1          # one type of the clipboard, from its owner
KEEPER_S = 5        # until the keeper has taken over
STILL_THERE_S = 10  # how often the keeper looks whether the desktop is still there


class Clipboard:
    """The clipboard through one remote-desktop session of the compositor. The usual `wl-copy`
    has to open a window to reach it: that takes the focus from the program being typed into,
    and in the overview it hangs."""

    _INTERFACE = "org.gnome.Mutter.RemoteDesktop.Session"
    _TEXT = ("text/plain;charset=utf-8", "text/plain", "UTF8_STRING")

    def __init__(self, session):
        """`session`: a `core.Operator`, or anything with its `bus`, `sess` and `sess_path`."""
        self._session = session
        self._types = ()         # what the present owner offers
        self._ours = {}          # what we offer: type -> bytes
        self.is_ours = False     # we are the owner ourselves: nobody has copied anything after us
        self._confirmed = False  # the compositor has said so
        self._keeper = None      # waits with what was there before us
        self.lost = threading.Event()   # somebody else has copied something after us
        self.copies = 0         # how often another program has put something there
        self._loop = GLib.MainLoop.new(GLib.MainContext.new(), False)
        listening = threading.Event()
        self._thread = threading.Thread(target=self._serve, args=(listening,), name="fast-hand-clipboard",
                                        daemon=True)
        self._thread.start()
        listening.wait()
        self._call("EnableClipboard", GLib.Variant("(a{sv})", ({},)))

    def save(self):
        """What is on the clipboard now, in every type its owner offers: type -> bytes. Less than all of it is not to be had:
        whoever put half of it back would have lost the other half."""
        if self.is_ours:
            return self._ours
        contents = {kind: self._read(kind) for kind in self._types}
        if None in contents.values():
            raise RuntimeError("what is on the clipboard could not be read whole")
        self._wait_with(contents)
        return contents

    def restore(self, saved):
        self._offer(saved)

    def put_text(self, text):
        self._offer(dict.fromkeys(self._TEXT, text.encode()))

    def put_png(self, data):
        self._offer({"image/png": data})

    def _offer(self, contents):
        self._ours, self.is_ours = contents, True
        options = {"mime-types": GLib.Variant("as", list(contents))} if contents else {}
        self._call("SetSelection", GLib.Variant("(a{sv})", (options,)))

    def close(self):
        """What we offer would go with our session: a small program of its own takes it over."""
        if self.is_ours and self._ours:
            if self._keeper is None or self._keeper.contents != self._ours:
                self._wait_with(self._ours)
            keeper, self._keeper = self._keeper, None   # it is the next owner, and not somebody else's copy
            keeper.take_over()
        else:
            self._wait_with(None)
        self._loop.quit()
        self._thread.join()

    def _wait_with(self, contents):
        """A keeper stands ready with these from now on, and no other (`None`: none)."""
        former, self._keeper = self._keeper, _Keeper(contents) if contents else None
        if former:
            former.dismiss()

    def _serve(self, listening):
        """The signals of the session arrive on this thread."""
        self._loop.get_context().push_thread_default()
        for signal, handler in (("SelectionOwnerChanged", self._on_owner), ("SelectionTransfer", self._on_wanted)):
            self._session.bus.signal_subscribe(None, self._INTERFACE, signal, self._session.sess_path, None,
                                               Gio.DBusSignalFlags.NONE, handler)
        listening.set()
        self._loop.run()

    def _on_owner(self, _bus, _sender, _path, _interface, _signal, parameters):
        options = parameters.unpack()[0]
        self._types = options.get("mime-types", ((),))[0]
        if options.get("session-is-owner", False):
            self.is_ours = self._confirmed = True
            return
        self.copies += 1
        if self._confirmed:       # not the owner before us, whose news may still be on its way
            self.is_ours = self._confirmed = False
            self._wait_with(None)   # what was there before us is not wanted back any more
            self.lost.set()

    def _on_wanted(self, _bus, _sender, _path, _interface, _signal, parameters):
        kind, serial = parameters.unpack()
        written = False
        with suppress(BrokenPipeError):     # who asked has gone away
            with os.fdopen(self._descriptor("SelectionWrite", GLib.Variant("(u)", (serial,))), "wb") as out:
                out.write(self._ours.get(kind, b""))
            written = True
        self._call("SelectionWriteDone", GLib.Variant("(ub)", (serial, written)))

    def _read(self, kind):
        """The contents in one type, or `None` when its owner does not give them in time."""
        try:
            data = self._descriptor("SelectionRead", GLib.Variant("(s)", (kind,)))
        except GLib.Error:
            return None
        os.set_blocking(data, False)
        parts, deadline = [], time.monotonic() + READ_S
        with os.fdopen(data, "rb", buffering=0) as pipe:
            while select.select([pipe], [], [], max(deadline - time.monotonic(), 0))[0]:
                part = pipe.read(1 << 20)
                if part == b"":
                    return b"".join(parts)
                parts.append(part or b"")
        return None

    def _descriptor(self, method, arguments):
        reply, descriptors = self._session.bus.call_with_unix_fd_list_sync(
            "org.gnome.Mutter.RemoteDesktop", self._session.sess_path, self._INTERFACE, method, arguments, None,
            Gio.DBusCallFlags.NONE, CALL_MS, None, None)
        return descriptors.get(reply.unpack()[0])

    def _call(self, method, arguments):
        self._session.sess.call_sync(method, arguments, Gio.DBusCallFlags.NONE, CALL_MS, None)


class _QuietSession:
    """A remote-desktop session that is never started: it can hold the clipboard, moves
    nothing, and the desktop shows no sign of sharing."""

    _NAME = "org.gnome.Mutter.RemoteDesktop"

    def __init__(self):
        self.bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
        desktop = self._proxy("/org/gnome/Mutter/RemoteDesktop", self._NAME)
        self.sess_path = desktop.call_sync("CreateSession", None, Gio.DBusCallFlags.NONE, CALL_MS, None).unpack()[0]
        self.sess = self._proxy(self.sess_path, f"{self._NAME}.Session")

    def _proxy(self, path, interface):
        return Gio.DBusProxy.new_sync(self.bus, Gio.DBusProxyFlags.NONE, None, self._NAME, path, interface, None)


class _Keeper:
    """The program that waits with these contents."""

    def __init__(self, contents):
        self.contents = contents
        self._process = subprocess.Popen([sys.executable, __file__], cwd="/", start_new_session=True, stdin=subprocess.PIPE,
                                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        with suppress(BrokenPipeError):
            pickle.dump(contents, self._process.stdin)
            self._process.stdin.flush()

    def take_over(self):
        """Our session is about to close: come back when the contents are offered by it."""
        self._process.stdin.close()
        with self._process.stdout as word:
            if not (select.select([word], [], [], KEEPER_S)[0] and word.readline()):
                print("fasthand: what was on the clipboard could not be kept", file=sys.stderr)

    def dismiss(self):
        self._process.kill()
        self._process.communicate()


def _keep(contents):
    session = _QuietSession()
    clipboard = Clipboard(session)
    clipboard.restore(contents)
    with suppress(BrokenPipeError):     # the run is gone, nobody listens
        print("kept", flush=True)
    while not (clipboard.lost.wait(STILL_THERE_S) or session.bus.is_closed()):
        pass


if __name__ == "__main__":
    kept = pickle.load(sys.stdin.buffer)
    sys.stdin.buffer.read()
    _keep(kept)
