"""What the parts of the audit's fixes rest on, measured on the twin: the shell's own ground, the clock behind an input, a reading's time.
  desk.sh run python3 -B probe.py shell idle reading cursor"""
from scenes import *


def shell():
    """Which things of the shell's own lie at the dock and the top bar, named or not, with their boxes."""
    from gi.repository import Atspi
    w = cam._windows
    def ask():
        found = []
        def walk(t, depth):
            for c in w_children(t):
                s = c.get_state_set()
                if c.get_name() in w._WINDOWS_OF_PROGRAMS or not s.contains(Atspi.StateType.VISIBLE):
                    continue
                b = c.get_extents(Atspi.CoordType.SCREEN)
                found.append((depth, c.get_role_name(), c.get_name(), (b.x, b.y, b.width, b.height), s.contains(Atspi.StateType.SHOWING)))
                walk(c, depth + 1)
        from tree import children as w_children
        walk(w._shell(), 0)
        return found
    for depth, role, name, box, shows in w._asker.ask(ask):
        if depth < 6 or any(box[1] <= y < box[1] + box[3] for y in (1419,)):
            print("  " * depth, role, repr(name), box, "" if shows else "not showing")
    print("windows", [(x.title, x.box) for x in look().windows])


def idle():
    """How long behind an input of ours the desktop's clock runs."""
    said = []
    for n in range(40):
        keep.move(1500 + n, 700)
        t = time.monotonic()
        for wait in (0, .02, .05):
            time.sleep(wait)
            a = time.monotonic(); newest = cam.keyboard.last_input(); b = time.monotonic()
            said.append((round((newest - t) * 1000, 1), round((b - a) * 1000, 1)))
        time.sleep(.05)
    print("newest - ours, ms:", sorted(x for x, _ in said)[::8], "asking:", max(y for _, y in said))


def reading():
    r = Reader(FH, ("tur", "eng"))
    p = look().picture
    for times in (1, 3):
        for _ in range(3):
            a = time.monotonic(); got = r(p, 1700, 16, times); print(times, round(time.monotonic() - a, 3), got)
    from names import named_at
    for _ in range(3):
        a = time.monotonic(); named_at(r, p, 1700, 16); print("named_at", round(time.monotonic() - a, 3))


def cursor():
    import gi
    gi.require_version("GstVideo", "1.0")
    from gi.repository import Gst, GstVideo
    print(subprocess.run(["gst-inspect-1.0", "pipewiresrc"], capture_output=True, text=True).stdout.count("\n"), Gst.version_string())
    pipe = Gst.parse_launch(f"pipewiresrc path={cam._op.node} use-bufferpool=false ! appsink name=sink max-buffers=1 drop=true sync=false")
    pipe.set_state(Gst.State.PLAYING)
    sink = pipe.get_by_name("sink")
    for n in range(12):
        keep.move(300 + 100 * n, 500)
        sample = sink.try_pull_sample(Gst.SECOND // 4)
        if sample:
            b = sample.get_buffer()
            print(n, "metas:", [GstVideo.buffer_get_video_region_of_interest_meta_id(b, k) and "roi" for k in range(3)], b.get_size())
        else:
            print(n, "no sample")
    pipe.set_state(Gst.State.NULL)


def told(what):
    f = cam.keyboard.field()
    parents = []
    def up():
        t = cam.keyboard._last
        while t is not None and len(parents) < 30:
            parents.append(t.get_role_name()); t = t.get_parent()
    if f:
        cam._windows._asker.ask(up)
    def every():
        from gi.repository import Atspi
        w, a = cam._windows._front_window(), time.time()
        got = [(t.get_role_name(), t.get_name()[:30], s.contains(Atspi.StateType.SHOWING), (Atspi.Text.get_text(t, 0, -1) or "")[:30] if t.get_text_iface() else None)
               for t, s in cam.keyboard._shown(w) if s.contains(Atspi.StateType.FOCUSED)] if w else []
        return got, round(time.time() - a, 3)
    say("   every one that says it has it:", cam._windows._asker.ask(every))
    say(what, "|", front(), "|", f and (f.role, f.name, f.part, (f.text or "")[:40]), parents[:12])


def bars():
    """What Chrome and Firefox tell of the keyboard: in the bar, in a page's box, behind a new tab."""
    bare(); fresh_chrome()
    chrome(*filter(None, [os.environ.get("INSIDE")]), f"file://{HERE}/yazisma.html#still", wait=6)
    l, t, r, b = look().area
    for name in ("chrome", "firefox")[:1 if os.environ.get("INSIDE") else 2]:
        if name == "firefox":
            bare()
            shutil.rmtree("/home/dxb/firefox-profile", ignore_errors=True); Path("/home/dxb/firefox-profile").mkdir()
            Path("/home/dxb/firefox-profile/user.js").write_text('user_pref("browser.aboutwelcome.enabled", false);user_pref("datareporting.policy.dataSubmissionPolicyBypassNotification", true);user_pref("termsofuse.acceptedVersion", 999);user_pref("browser.preonboarding.enabled", false);user_pref("browser.startup.homepage_override.mstone", "ignore");')
            start(FIREFOX, "--profile", "/home/dxb/firefox-profile", "--no-remote", "--new-window", f"file://{HERE}/yazisma.html#still", wait=8, MOZ_ENABLE_WAYLAND="1")
            l, t, r, b = look().area
        click((l + r) // 2 - 100, t + 12 + 85 + 54 + 800 + 42); his_typing("abc"); time.sleep(.5); told(name + " page")
        key(0xFFE3, ord("l")); time.sleep(.5); told(name + " ctrl+l"); his_typing("https://a.example/x"); time.sleep(.6); told(name + " typed")
        key(0xFFE3, ord("t")); time.sleep(1.2); told(name + " ctrl+t"); his_typing("https://a.example/y"); time.sleep(.6); told(name + " typed")


def tip():
    """Whose window is LibreOffice's tip, and was that seen in front before it?"""
    bare()
    end_programs("soffice.bin", "oosplash")
    kept = Path("/home/dxb/.config/libreoffice/4/user/registrymodifications.xcu")
    if kept.exists():
        kept.write_text("\n".join(line for line in kept.read_text().splitlines() if "LastTipOfTheDayShown" not in line))
    subprocess.Popen(["libreoffice", "--writer"], stdout=Q, stderr=Q, start_new_session=True)
    last, end = None, time.time() + 14
    while time.time() < end:
        x = active(); w = look()
        now = (hex(x), w.program, w.title, w.holder, w.place, w.belongs)
        if now != last:
            last = now
            p = subprocess.run(["xprop", "-id", hex(x), "WM_CLASS", "_NET_WM_NAME", "WM_NAME", "WM_TRANSIENT_FOR", "_NET_WM_WINDOW_TYPE"], capture_output=True, text=True).stdout.replace("\n", " ; ") if x else ""
            say(now, p)
        time.sleep(.05)
    shot("tip")


def overview():
    """What the shell calls the windows in its overview; and do its bars show over a window in full screen?"""
    bare(); editor()
    def strips():
        from gi.repository import Atspi
        def ask():
            return [((b.x, b.y, b.width, b.height)) for t, s in cam._windows._shell_things(Atspi.StateType.SHOWING)
                    if (b := t.get_extents(Atspi.CoordType.SCREEN)) and b.width >= 1000 and 0 < b.height < 120]
        a = time.time(); got = cam._windows._asker.ask(ask); return sorted(set(got)), round(time.time() - a, 3)
    say("bars", strips(), look().area)
    key(0xFFC8); time.sleep(1.5); say("full screen", strips(), look().area); key(0xFFC8); time.sleep(1.5)
    key(0xFFEB); time.sleep(1.5)
    say("over it", strips(), {cam._windows.name_at(x, y) for x in range(200, 3300, 150) for y in range(300, 1300, 150)})
    key(0xFFEB); time.sleep(1)


if __name__ == "__main__":
    try:
        for name in sys.argv[1:]:
            say("=====", name)
            globals()[name]()
    finally:
        cam.__exit__()
        keep.stop()
