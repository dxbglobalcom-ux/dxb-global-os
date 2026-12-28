"""Blind ranking of the twelve stories: six per order in one sheet, four shuffles, two companies' readers. Pre-set, run once."""
import json,random,re,subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
D=Path(__file__).parent; r=random.Random(28); ask=(D/'ASK-RANK.md').read_text(); N=[f'{e}-{t}' for e in('high','xhigh') for t in(1,2,3)]
def txt(o,n): return re.split(r'\n## Neden akılda kalır',(D/f'out/{o}-{n}.md').read_text())[0].replace('## ','### ')
jobs=[(o,s,w,r.sample(N,6)) for o in(1,2) for s in range(4) for w in('opus','astra')]
def one(j):
    o,s,w,m=j; body=ask+'\n'+''.join(f'\n\n# {L}\n{txt(o,n)}' for L,n in zip('ABCDEF',m)); d=D/'judge'/f'{o}-{s}-{w}'; d.mkdir(exist_ok=True)
    if w=='astra':
        out=d/'a.txt'; subprocess.run(['codex','exec','-m','gpt-6.3-astra','--effort','high','-s','read-only','--skip-git-repo-check','--ephemeral','--ignore-user-config','--no-read-memories','--no-subagents','-C',str(d),'-o',str(out),'-'],input=body,text=True,capture_output=True,timeout=560); t=out.read_text()
    else:
        p=subprocess.run(['claude','-p','--safe-mode','--tools','','--model','claude-opus-5-6','--effort','high','--no-session-persistence','--output-format','json'],input=body,text=True,capture_output=True,cwd=d,timeout=560); t=json.loads(p.stdout)['result']
    a=json.loads(t[t.index('{'):t.rindex('}')+1]); k=dict(zip('ABCDEF',m)); u=lambda x:[u(i) for i in x] if isinstance(x,list) else k.get(x,x)
    return dict(order=o,shuffle=s,reader=w,why=a['why'],**{q:u(a[q]) for q in('fresh','clear','retell','want','film','same','wow')})
def safe(j):
    try: return one(j)
    except Exception as e: return dict(error=repr(e)[:200],job=str(j[:3]))
with ThreadPoolExecutor(8) as ex: R=list(ex.map(safe,jobs))
(D/'RANKS.json').write_text(json.dumps(R,ensure_ascii=False,indent=1)); ok=[x for x in R if 'film' in x]; print(len(ok),'of',len(R),[x for x in R if 'error' in x])
for q in('fresh','clear','retell','want','film'):
    print('\n',q)
    for o in(1,2):
        P={n:[x[q].index(n)+1 for x in ok if x['order']==o] for n in N}; A={n:sum(v)/len(v) for n,v in P.items()}
        print('  order',o,'HIGH %.2f XHIGH %.2f |'%(sum(A[n] for n in N[:3])/3,sum(A[n] for n in N[3:])/3),' '.join(f'{n}:{A[n]:.1f}' for n in sorted(N,key=A.get)))
for o in(1,2):
    for w in('opus','astra'):
        X=[x for x in ok if x['order']==o and x['reader']==w]; print(o,w,'first:',[x['film'][0] for x in X],'wow:',[x['wow'] for x in X],'same:',[x['same'] for x in X])
print(ok[0]['why']); print(ok[-1]['why'])
