import socket,sys,time,os
path,w,log=sys.argv[1],sys.argv[2],sys.argv[3]
abstract=path.startswith('@')
s=socket.socket(socket.AF_UNIX)
if abstract: s.bind('\0'+path[1:])
else:
    try: os.unlink(path)
    except FileNotFoundError: pass
    s.bind(path)
s.listen(16)
while True:
    c,a=s.accept();open(log,'a').write(f"{time.strftime('%T')} unix conn\n")
    try: c.sendall((w+"\n").encode())
    except Exception: pass
    c.close()
