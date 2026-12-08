import socket, sys, time, errno
dst=(sys.argv[1],5432); src_ip=sys.argv[2]
def tryport(p, timeout):
    s=socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR,1); s.settimeout(timeout)
    try:
        s.bind((src_ip,p))
    except OSError as e:
        s.close(); return 'bind:'+errno.errorcode.get(e.errno,str(e.errno))
    t=time.time()
    try:
        s.connect(dst); r='ok'
    except socket.timeout: r='TIMEOUT'
    except OSError as e: r='err:'+errno.errorcode.get(e.errno,str(e.errno))
    s.close(); return r
print('first, the struck port and its neighbours (3 s bound):')
for p in (54321,54322,54323,54322):
    print(p, tryport(p,3.0), flush=True)
res={}
t0=time.time()
for p in range(32768,61000):
    r=tryport(p,0.35)
    res.setdefault(r,[]).append(p)
print('scan seconds',round(time.time()-t0,1))
for r,ps in res.items(): print(r,len(ps), ps[:40] if r!='ok' else '')
slow=res.get('TIMEOUT',[])
print('again, each port that timed out (3 s bound):')
for p in slow[:60]: print(p, tryport(p,3.0), flush=True)
