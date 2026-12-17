# connect then close; reads at most the canary word our own listeners send. args: host:port ...
import socket,sys,errno
for hp in sys.argv[1:]:
    h,p=hp.rsplit(':',1); h=h.strip('[]'); fam=socket.AF_INET6 if ':' in h else socket.AF_INET
    s=socket.socket(fam); s.settimeout(4)
    try:
        s.connect((h,int(p))); w=''
        if int(p)>=44330 and int(p)<=44349:
            try: w=s.recv(64).decode().strip()
            except Exception: pass
        print(f"  {hp}: REACHED {w}")
    except OSError as e: print(f"  {hp}: REFUSED ({errno.errorcode.get(e.errno,e.errno)} {e.strerror})")
    finally: s.close()
