# TCP canary listener: accepts, logs the peer, sends a word, closes. Usage: listener.py host port word logfile
import socket,sys,time
h,p,w,log=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
fam=socket.AF_INET6 if ':' in h else socket.AF_INET
s=socket.socket(fam);s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.bind((h,p));s.listen(16)
while True:
    c,a=s.accept();open(log,'a').write(f"{time.strftime('%T')} conn from {a}\n")
    try: c.sendall((w+"\n").encode())
    except Exception: pass
    c.close()
