exec(open("/tmp/fhd-work/moving.py").read())
print("TOOL",TOOL); end_mine()
F=[["click 51 164"],["click 107 89",'type "ali"'],["press tab"],["click 51 164"],["click 51 164"],["press tab"]]
which=sys.argv[1:]
if "elsewhere" in which: beside("target","stream"); play("elsewhere","form",F); end_mine()
if "game" in which: alone("game"); play("game","oyna",[["press left","press down","press right","press up"]]*4,think=2); end_mine()
if "both" in which: beside("game","stream"); play("both","oyna",[["press left","press down","press right","press up"]]*4,think=3.5); end_mine()
