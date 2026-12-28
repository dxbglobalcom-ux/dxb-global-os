"""Does Astra write better advertising stories at xhigh than at high? Same guide, same ask, same orders, three takes each. Pre-set."""
import shutil,subprocess,time,json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
D=Path(__file__).parent; ask=(D/'ASK.md').read_text()
def one(j):
    o,e,t=j; n=f'{o}-{e}-{t}'; d=D/'run'/n; shutil.rmtree(d,ignore_errors=True); shutil.copytree(D/'base',d); s=time.time(); out=D/'out'/f'{n}.md'
    try: subprocess.run(['codex','exec','-m','gpt-6.3-astra','--effort',e,'-s','read-only','--skip-git-repo-check','--ephemeral','--ignore-user-config','--no-read-memories','--no-subagents','-C',str(d),'-o',str(out),'-'],input=ask+"\nTHE CLIENT'S ORDER\n"+(D/f'orders/{o}.md').read_text(),text=True,stdout=open(D/f'log/{n}.log','w'),stderr=subprocess.STDOUT,timeout=2400)
    except subprocess.TimeoutExpired: return n,'timeout',2400
    return n,len(out.read_text().split()) if out.exists() else 'none',round(time.time()-s)
jobs=[(o,e,t) for t in(1,2,3) for o in(1,2) for e in('high','xhigh')]
with ThreadPoolExecutor(4) as ex:
    R=[]
    for r in ex.map(one,jobs): R.append(r); print(r,flush=True)
(D/'TIMES.json').write_text(json.dumps(R))
