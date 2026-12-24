exec(open("/tmp/fhd-work/moving.py").read())
F8=0xFFC5
def wiz(h): end_mine(); mine.append(start(*CH,f"--user-data-dir={H}/chrome",f"--app=file://{W}/pages/wizard.html#{h}",wait=6)); key(SUPER,LEFT); time.sleep(1.2)
def crop(label): from PIL import Image; Image.open(f"{OUT}/{label}.png").crop((0,0,1720,1440)).resize((860,720)).save(f"{OUT}/{label}-s.png")
def later(*ts):
    def before(d,h):
        for t in ts: threading.Timer(t,lambda:key(F8)).start()
    return before
B="click 190 395"
which=sys.argv[1:] or ["swap","next","list","dialog","ad","adswap"]
tag=os.path.basename(TOOL)
if "swap" in which: wiz("swap"); play(tag+"-swap","ileri",[[B]],think=3,before=later(2)); crop(tag+"-swap")
if "next" in which: wiz("next"); play(tag+"-next","ileri",[[B,B]],think=1); crop(tag+"-next")
if "list" in which: wiz("list"); play(tag+"-list","seç",[["click 400 136"]],think=3,before=later(2)); crop(tag+"-list")
if "dialog" in which: wiz("dialog"); play(tag+"-dialog","yaz",[['type "merhaba"','press return']],think=3,before=later(2)); crop(tag+"-dialog")
if "ad" in which: wiz("ad"); play(tag+"-ad","ileri",[[B]]*5,think=3.5); crop(tag+"-ad")
if "adtype" in which: wiz("ad"); play(tag+"-adtype","yaz",[['type "a"','press return']]*5,think=3.5); crop(tag+"-adtype")
if "adswap" in which: wiz("ad,swap"); play(tag+"-adswap","ileri",[["wait 6000"],[B]],think=3,before=later(11.5)); crop(tag+"-adswap")
end_mine()
