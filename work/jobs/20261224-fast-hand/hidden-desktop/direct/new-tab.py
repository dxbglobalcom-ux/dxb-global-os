"""What the window's title says after ctrl+t, over a page that swallows every ctrl key, in a browser window and in an app window."""
exec(open("/tmp/fh4w/moving.py").read())
def titles(label,args):
    end_mine(); mine.append(start(*CH,f"--user-data-dir={H}/chrome",*args,wait=6))
    with Desktop(Reader(H)) as d:
        time.sleep(1); l=d.eye.look(); print(label,"| before:",repr(l.title),l.place)
        for keys in (("ctrl","l"),("ctrl","t")):
            t=time.monotonic(); was=d.eye.look(); d.hand._press(keys,lambda:True); seen=[]
            while time.monotonic()-t<1.5:
                l=d.eye.look()
                if (l.title,l.place)!=(was.title,was.place): seen.append((round(time.monotonic()-t,2),l.title,l.place)); was=l
                time.sleep(.01)
            print("  ","+".join(keys),"->",seen or "same title"); d.eye.look().picture.save(f"{OUT}/tab-{label}-{keys[1]}.png")
        for ch in "abc": d.hand._letter(ord(ch))
        time.sleep(.6); print("   typed abc, title",repr(d.eye.look().title)); d.eye.look().picture.save(f"{OUT}/tab-{label}-typed.png")
titles("window",[f"file://{W}/pages/chat.html"]); titles("app",[f"--app=file://{W}/pages/chat.html"])
end_mine()
