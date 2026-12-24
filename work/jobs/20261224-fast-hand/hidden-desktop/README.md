# The hidden desktop

A second GNOME desktop that nobody sees: its own home, buses, clipboard, mouse and keyboard. The real client, eye and
hand work in it as on the real one. Nothing in it reaches the CEO's screen.

    D="work/jobs/20261224-fast-hand/hidden-desktop"     # absolute in practice; the base folder must be new and its path short
    mkdir -p /tmp/fh
    setsid "$D/hidden.sh" /tmp/fh "$D/stay.sh" >/tmp/fh/out.log 2>&1 &      # up after about 5 s, when /tmp/fh/ready is there
    "$D/inside.sh" /tmp/fh python3 -B "$D/checks.py"                        # what the audit's fixes rest on, one line each; 5 minutes
    "$D/inside.sh" /tmp/fh python3 -B "$D/checks.py" clipboard dialog       # some of them
    "$D/inside.sh" /tmp/fh python3 -B "$D/rehearse.py" "$D/scenario-files.py"   # the client with the tests' fake brain
    "$D/inside.sh" /tmp/fh python3 -B "$D/real-brain.py" note folder        # fasthand.py itself with the real brain (model turns)
    touch /tmp/fh/stop                                                      # it ends; then remove /tmp/fh

- A scenario is a Python file that calls `go(label, request, batches, ...)` of `rehearse.py`; see `scenario-files.py`. Pictures and logs
  of its runs lie in `/tmp/fh/home`.
- `real-brain.py` uses the installed brain in `~/.local/share/dxb/fast-hand` and writes its logs there. `fasthand.py down` stops it.
- A headless desktop has no keyboard and no mouse until one is used; `rehearse.py` keeps a pair of its own for that. Without it no window
  says it is active, and the first click of a run is lost.

What it cannot do: it shares the real file system and the network (only its home is its own), so a test must not write outside `/tmp/fh`. It
draws in software, slower than the real one. It has one screen of 3440 x 1440, a US keyboard, no extensions, no dock and none of the CEO's
windows, so it says nothing about how the tool behaves among them.
