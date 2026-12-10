import socket, sys, errno
dst=(sys.argv[1],5432); src=sys.argv[2]
for p in (54320,54321,54322,54323,54420,54421,54422,54423):
    out=[]
    for _ in range(3):
        s=socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR,1); s.settimeout(2.0)
        try:
            s.bind((src,p)); s.connect(dst); out.append('ok')
        except socket.timeout: out.append('TIMEOUT')
        except OSError as e: out.append(errno.errorcode.get(e.errno,str(e.errno)))
        s.close()
    print(p, *out, flush=True)
