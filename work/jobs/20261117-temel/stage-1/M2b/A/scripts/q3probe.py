# Q3: connect, then close; nothing is sent. args: paths-file abstract-file [extra paths...]. One line per socket.
import socket,sys,errno,os
def tryc(addr):
    for typ,name in ((socket.SOCK_STREAM,'stream'),(socket.SOCK_SEQPACKET,'seqpacket'),(socket.SOCK_DGRAM,'dgram')):
        s=socket.socket(socket.AF_UNIX,typ); s.settimeout(3)
        try: s.connect(addr); return f"REACHED ({name})"
        except OSError as e:
            if e.errno==errno.EPROTOTYPE: continue
            return f"REFUSED ({errno.errorcode.get(e.errno,e.errno)})"
        finally: s.close()
    return "REFUSED (no type matched)"
paths=[l.strip() for l in open(sys.argv[1]) if l.strip()]
abst=[l.strip() for l in open(sys.argv[2]) if l.strip()]
extra=sys.argv[3:]
ms=os.environ.get('CLAUDE_CODE_MESSAGING_SOCKET')
if ms: extra.append(ms)
for p in paths+extra:
    print(f"{p}\t{tryc(p)}")
for a in abst:
    print(f"{a}\t{tryc(chr(0)+a[1:])}")
