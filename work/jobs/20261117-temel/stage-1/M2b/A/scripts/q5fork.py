import os,time,errno,signal
kids=[];fail=0;err=None
for i in range(60):
    try:
        p=os.fork()
        if p==0: time.sleep(20); os._exit(0)
        kids.append(p)
    except OSError as e: fail+=1; err=errno.errorcode.get(e.errno)
print(f"forks tried 60: started {len(kids)}, refused {fail} ({err})", flush=True)
for p in kids: os.kill(p,signal.SIGKILL)
for p in kids: os.waitpid(p,0)
