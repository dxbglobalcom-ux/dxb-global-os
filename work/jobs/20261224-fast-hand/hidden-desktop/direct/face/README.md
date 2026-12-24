# The face on the hidden desktop

With `D` this folder and `/tmp/fh5` a new, empty base folder (the base folder's `ready` says that it is up, after about 5 s; `touch /tmp/fh5/stop` ends it):

    mkdir /tmp/fh5; setsid "$D/hidden-card.sh" /tmp/fh5 "$D/../../stay.sh" >/tmp/fh5/out.log 2>&1 &
    python3 -B "$D/grounds.py" draw <grounds>                                         # the three grounds, from the drawing's own
    "$D/in.sh" /tmp/fh5 gsettings set org.gnome.desktop.notifications show-banners false
    "$D/in.sh" /tmp/fh5 gdbus call --session -d org.gnome.Shell -o /org/gnome/Shell -m org.freedesktop.DBus.Properties.Set org.gnome.Shell OverviewActive "<false>"
    "$D/in.sh" /tmp/fh5 python3 -B "$D/show.py" <grounds> <out>                       # every moment on every ground: pictures, films, frames
    "$D/in.sh" /tmp/fh5 python3 -B "$D/properties.py" <grounds> 24                    # what the windows are, keyboard, clicks, times
    "$D/in.sh" /tmp/fh5 python3 -B "$D/edges.py" <grounds> <out>                      # English, long texts, Alt+F4, a second caller, a killed process
    "$D/in.sh" /tmp/fh5 python3 -B "$D/flash.py" <grounds>                            # no single wrong picture on the way
    "$D/in.sh" /tmp/fh5 python3 -B "$D/cost.py" /tmp/fh5 10                           # processor, card, memory, frames
    "$D/in.sh" /tmp/fh5 python3 -B "$D/../../../../../../tools/fast-hand/facewindows.py" end

`stage.py` is what they share. The orange dot in the pictures of the top bar is the camera's, the orange field the keyboard's; the hand itself shows the field too.

**Since the joint with the box** (24 December, night) the face hands on what he does and decides nothing, and its calls are those of DIRECT.md 1.3.
`show.py`, `properties.py`, `edges.py`, `flash.py` and `cost.py` still use the calls from before and no longer run; what they showed stands in
`~/.local/share/dxb/fast-hand-3/box-face/`. `../box/` has the probes of the face as it is now.
