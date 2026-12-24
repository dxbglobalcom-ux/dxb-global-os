import subprocess,sys,time,os,json,glob
R="Dosyalar uygulamasını aç, dxb-bench klasörüne gir ve içinde 'gosteri' adında yeni bir klasör oluştur."
L=os.path.expanduser("~/.local/share/dxb/fast-hand/logs/")
for what in sys.argv[2:]:
    if subprocess.run(["/tmp/fhd-work/free.sh","20"]).returncode: print("busy"); continue
    tool="/tmp/fhd-work/told" if what=="told" else "/home/dxb/DxB Global OS/tools/fast-hand"
    p=subprocess.Popen(["python3","-B",tool+"/fasthand.py","run",R,"--dry-run","--picture",sys.argv[1],"--approve","return"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env=os.environ|{"FH_FRONT":"Visual Studio Code"})
    t=time.time(); lines=[]
    while p.poll() is None and time.time()-t<25:
        f=glob.glob(L+f"*-{p.pid}.jsonl")
        if f:
            got=[json.loads(x) for x in open(f[0]) if '"ev": "line"' in x]
            if got and (max(g["batch"] for g in got)>1 or time.time()*1-got[-1]["t"]>1.2): lines=[g["line"] for g in got if g["batch"]==1]; break
        time.sleep(.1)
    if p.poll() is None: p.terminate(); p.wait(10)
    print(what,lines,flush=True)
