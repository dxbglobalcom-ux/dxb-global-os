import socket, sys, time, collections
dst=(sys.argv[1],5432); n=int(sys.argv[2]); bad=[]; seen=collections.Counter(); t0=time.time()
for i in range(n):
    s=socket.socket(); s.settimeout(1.0)
    try: s.connect(dst)
    except socket.timeout: bad.append(s.getsockname()[1])
    except OSError as e: bad.append(('err',str(e)))
    else:
        p=s.getsockname()[1]
        if p in (54321,54322,54421,54422): seen[p]+=1
    s.close()
print(sys.argv[3], 'connects',n,'seconds',round(time.time()-t0,1),'timed out from ports',bad,'the four picked and answered',dict(seen), flush=True)
