import os,time,sys
cg='/sys/fs/cgroup'+open('/proc/self/cgroup').read().split(':',2)[2].strip()
def stat():
    d=dict(l.split() for l in open(cg+'/cpu.stat')); return int(d['usage_usec']),int(d.get('nr_throttled',0))
u0,t0=stat(); w0=time.time(); kids=[]
for i in range(4):
    p=os.fork()
    if p==0:
        end=time.time()+4
        while time.time()<end: pass
        os._exit(0)
    kids.append(p)
for p in kids: os.waitpid(p,0)
u1,t1=stat(); wall=time.time()-w0
print(f"4 busy processes: wall {wall:.1f}s, cpu used {(u1-u0)/1e6:.2f}s = {(u1-u0)/1e6/wall:.2f} cores, throttled periods {t1-t0}; cpu.max = {open(cg+'/cpu.max').read().strip() if os.path.exists(cg+'/cpu.max') else 'absent (no cpu controller in this scope)'}", flush=True)
