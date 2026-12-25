# The box on the hidden desktop

Probes, not tests. With `D` the folder `../face` (its README says how the desktop is started, here with the base folder `/tmp/fh7`), `G` the
three grounds and `O` a folder for the pictures:

    "$D/in.sh" /tmp/fh7 python3 -B "$B/look.py" "$G" "$O" [editor|page|wallpaper]     # how the box, its menu, the questions and the lines look
    "$D/in.sh" /tmp/fh7 python3 -B "$B/way.py" "$G" "$O" whole no states clear session killed      # the whole way; its last output: way.txt
    "$D/in.sh" /tmp/fh7 python3 -B "$B/edges.py" "$G" cold letters nox

    "$D/in.sh" /tmp/fh7 python3 -B "$B/audit.py" "$G" "$O" [held lost outside spoken first second]     # what the audit asked and only windows can show; its last output: audit.txt

The face obeys only the process that holds the desktop's lock: a probe takes it first (`take_the_desktop` in `../face/stage.py`).

`way.py` binds Ctrl+Alt+J on that desktop to the real `direct.py`; the run is `tools/fast-hand/tests/made_up_tool.py`.

Its scene `voice` holds the speak key. Never without the made-up recorder: `cp "$B/pw-record" /tmp/fh7/bin/`, `SAID=<a 16 kHz wav>` in the
environment; for the real engine link `~/.local/share/uv`, `~/voicebox` and `~/.cache/huggingface` into `/tmp/fh7/home`, and end its `ear.py`
by its number afterwards.

Learned here: a mouse that this desktop gets only after `facewindows.py` has started gives Qt no wheel and its first click twice, so
the mouse moves before the windows are first asked for. With a mouse from the start both are right. GNOME brings a window in for 0.15 s, and
until then a click on it goes to the one beneath. A busy desktop tells the repeats of a held key as up and down, a fresh press.
