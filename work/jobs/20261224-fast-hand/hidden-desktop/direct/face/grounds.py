"""The three grounds the face is looked at on: grounds.py draw <folder>   (Chrome, headless) makes the pictures
                                               grounds.py stand <picture> <log>   shows one in a maximised window that logs its keys, clicks, focus"""
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time

DRAWING = Path.home() / ".local/share/dxb/fast-hand/design-direct/round2/astra/box.html"
W, H = 3440, 1440


def draw(folder):
    page = DRAWING.read_text()
    pieces = page[page.index("const defs={"):page.index("document.body.insertAdjacentHTML('afterbegin'")] \
        + page[page.index("const url=c=>"):page.index("const oval=")] + page[page.index("const code=["):page.index("let paper=")] \
        + page[page.index("function silk(){"):page.index("function mountains(){")]
    looks = {
        "editor": """body{background:#171925;font:15px/24px "Ubuntu Sans"}.tabs{height:42px;background:#12131d;color:#8d93ab;padding:9px 26px;white-space:pre}
          .side{position:absolute;left:0;top:42px;width:430px;bottom:0;background:#14151f;color:#9aa0b8;padding:18px 28px;white-space:pre;line-height:29px}
          .code{position:absolute;top:42px;bottom:0;padding:8px 0;color:#c5ccdf;white-space:pre;font:15px/24px "DejaVu Sans Mono";background:linear-gradient(95deg,#171925,#1b1c2a)}
          .code i{font-style:normal;text-align:right;color:#71778e;display:inline-block;width:63px;margin-right:33px;padding-right:19px;border-right:1px solid #ffffff0c}""",
        "page": """body{background:white}article{color:#393842;width:1500px;margin:0 auto;padding:60px 0;font:27px/1.6 "Source Serif 4",serif}
          article h2{font-size:58px;margin:10px 0 24px}small{font:700 17px "Ubuntu Sans";letter-spacing:3px;color:#777681}.bar{height:54px;background:#dee1ef;color:#4f5261;font:16px/54px "Ubuntu Sans";padding:0 40px;white-space:pre}""",
        "wallpaper": ".art{position:absolute;inset:0;width:100%;height:100%}"}
    paper = re.search(r"let paper='(<article>.*?</article>)'", page, re.S)[1]
    bodies = {
        "editor": """document.body.innerHTML='<div class="tabs">collection.ts     ●  cards.tsx     catalog.ts     README.md</div><div class="side">GEZGİN\\n\\n▾ src\\n   ▾ collection\\n        cards.tsx\\n        catalog.ts\\n        collection.ts\\n        featured.ts\\n   ▸ games\\n   ▸ studio\\n▸ public\\n▸ tests\\n   package.json\\n   README.md\\n   tsconfig.json</div>'
          +[430,1435,2440].map((x,k)=>'<div class="code" style="left:'+x+'px;width:1005px">'+Array.from({length:58},(_,i)=>'<div><i>'+(1+i+k*57)+'</i>'+format(code[(i+k*7)%code.length])+'</div>').join('')+'</div>').join('')""",
        "page": "document.body.innerHTML='<div class=\"bar\">   ←    →    ⟳         kentkulturu.example / sehrin-hafizasi</div>'+" + repr(paper) + ".replace('</article>','')+" + repr(re.sub(r".*?</h2>|</article>", "", paper, flags=re.S)) + ".repeat(2)+'</article>'",
        "wallpaper": "document.body.innerHTML=silk()"}
    for name, look in looks.items():
        with tempfile.TemporaryDirectory(prefix="fh5-ground-") as scratch:
            source = Path(scratch, "ground.html")
            source.write_text(f"<!doctype html><meta charset=utf-8><style>*{{box-sizing:border-box}}body{{margin:0;overflow:hidden}}{look}</style><body><script>{pieces}\n{bodies[name]}</script>")
            subprocess.run(["google-chrome", "--headless=new", "--no-first-run", f"--user-data-dir={scratch}/chrome", "--hide-scrollbars",
                            f"--window-size={W},{H}", f"--screenshot={folder}/{name}.png", source.as_uri()], check=True, capture_output=True)


def stand(picture, log):
    import gi
    gi.require_version("Gtk", "4.0")
    from gi.repository import Gdk, Gio, Gtk
    out = open(log, "a", buffering=1)

    def say(*what):
        print(f"{time.monotonic():.3f}", *what, file=out)

    def activate(app):
        window = Gtk.ApplicationWindow(application=app, title="ground", decorated=False)
        window.set_child(Gtk.Picture(file=Gio.File.new_for_path(picture), content_fit=Gtk.ContentFit.COVER))
        keys = Gtk.EventControllerKey()
        keys.connect("key-pressed", lambda _, value, *rest: say("key", Gdk.keyval_name(value)) or False)
        click = Gtk.GestureClick()
        click.connect("pressed", lambda _, n, x, y: say("click", round(x), round(y)))
        window.add_controller(keys)
        window.add_controller(click)
        window.connect("notify::is-active", lambda *_: say("active", window.is_active()))
        window.maximize()
        window.present()
    app = Gtk.Application()
    app.connect("activate", activate)
    app.run([])


if __name__ == "__main__":
    {"draw": draw, "stand": stand}[sys.argv[1]](*sys.argv[2:])
