# The hidden desktop

A second GNOME desktop that nobody sees: its own home, buses, clipboard, mouse and keyboard. The real client, eye and
hand work in it as on the real one. Nothing in it reaches the CEO's screen.

**It shares the real file system.** A path typed in it is the real path: the brain once saved a file into the CEO's real home that way. So
whatever the brain steers runs in a hidden desktop behind `bwrap`, where `/home/dxb` is the hidden home. With `R` the repository, `D` as below
and the base folder `/tmp/fh` (new, and removed at the end):

    mkdir -p "/tmp/fh/home/DxB Global OS"
    setsid bwrap --dev-bind / / --bind /tmp/fh/home /home/dxb --ro-bind "$R" "$R" "$D/hidden.sh" /tmp/fh "$D/stay.sh" >/tmp/fh/out.log 2>&1 &

`walled.sh` does all of this, with a crowded home, and lets the tool itself run behind the wall, so that it sees the same disk as the programs:

    python3 tools/fast-hand/fasthand.py up                                  # the brain, outside
    "$D/walled.sh" up /tmp/fh                                               # /tmp/fh must be new
    "$D/walled.sh" run /tmp/fh python3 -B "$D/finishing.py" save 2          # saving, opening, replacing and the earlier tasks; see its head
    "$D/walled.sh" run /tmp/fh python3 -B "$D/finishing2.py" menu 3         # one window in front, his files, deletions, Turkish buttons
    "$D/walled.sh" run /tmp/fh python3 -B "$D/audit2.py"                    # after the second audit: windows that cannot be read, twins, a changed file; no brain
    "$D/walled.sh" run /tmp/fh python3 -B "$D/probe-window.py"              # what accessibility tells of the front window, and how fast; probe-front.py: what the compositor tells
    "$D/walled.sh" down /tmp/fh

Without it, the programs the brain is to use are then started by the hidden desktop itself (its overview, `gapplication launch ...` as in `guard-checks.py`):
what `inside.sh` starts stands outside that wall. Without the wall, for lines we write ourselves (the tests' fake brain):

    D="work/jobs/20261224-fast-hand/hidden-desktop"     # absolute in practice; the base folder must be new and its path short
    mkdir -p /tmp/fh
    setsid "$D/hidden.sh" /tmp/fh "$D/stay.sh" >/tmp/fh/out.log 2>&1 &      # up after about 5 s, when /tmp/fh/ready is there
    "$D/inside.sh" /tmp/fh python3 -B "$D/checks.py"                        # what the audit's fixes rest on, one line each; 5 minutes
    "$D/inside.sh" /tmp/fh python3 -B "$D/checks.py" clipboard dialog       # some of them
    "$D/inside.sh" /tmp/fh python3 -B "$D/rehearse.py" "$D/scenario-files.py"   # the client with the tests' fake brain
    "$D/inside.sh" /tmp/fh python3 -B "$D/real-brain.py" note folder        # fasthand.py itself with the real brain (model turns)
    "$D/inside.sh" /tmp/fh python3 -B "$D/guard-checks.py" stopped                      # freezes real runs: stopped held unguarded others load
    touch /tmp/fh/stop                                                      # it ends; then remove /tmp/fh

- A scenario is a Python file that calls `go(label, request, batches, ...)` of `rehearse.py`; see `scenario-files.py`. Pictures and logs
  of its runs lie in `/tmp/fh/home`.
- `real-brain.py` uses the installed brain in `~/.local/share/dxb/fast-hand` and writes its logs there. `fasthand.py down` stops it.
- A headless desktop has no keyboard and no mouse until one is used; `rehearse.py` keeps a pair of its own for that. Without it no window
  says it is active, and the first click of a run is lost.

`freeze-probe/` needs no desktop: it shows the freeze of 2026-12-24 again.

What it cannot do: without `bwrap` only its home is its own, and the network is shared either way; a test must not write outside `/tmp/fh`. It
draws in software, slower than the real one. It has one screen of 3440 x 1440, a US keyboard, no extensions, no dock and none of the CEO's
windows, so it says nothing about how the tool behaves among them.
