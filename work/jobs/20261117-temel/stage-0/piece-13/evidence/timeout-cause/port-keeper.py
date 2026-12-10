# Holds the four port numbers the machine's wall drops answers to, so that the kernel gives them to nobody as a
# source port: a connect() never picks a port some socket has bound. Bound, never listening; ends when its parent does
# (argv[1] = a pid to outlive) or when it is killed. Unprivileged; changes nothing that lasts.
import os, socket, sys, time
held=[]
for p in (54321,54322,54421,54422):
    s=socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR,1)
    try: s.bind(('0.0.0.0',p)); held.append(p)
    except OSError as e: print('not held',p,e, flush=True)
    globals()['s%d'%p]=s
print('KEEPER_HOLDS', *held, flush=True)
pid=int(sys.argv[1]) if len(sys.argv)>1 else None
while True:
    time.sleep(1)
    if pid is not None:
        try: os.kill(pid,0)
        except OSError: break
