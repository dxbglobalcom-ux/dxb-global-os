"""One pre-set attempt, not tuned: do cold pair readers prefer the films he preferred? Both orders, three readers."""
import json,shutil,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent)); import cold
T=cold.T; ask=(T/'ASK-PAIR.md').read_text(); P=[('X2','Y1'),('2B','Y2'),('3A','Y3')]
def one(j):
    (g,b),flip,w=j; o=(b,g) if flip else (g,b); n=f'pair-{g}-{b}-{int(flip)}-{w}'; d=T/'run'/n; shutil.rmtree(d,ignore_errors=True); d.mkdir(parents=True); S='';im=[]
    for L,k in zip('AB',o):
        s,c=cold.prep(k,n+'-tmp')
        S+=f'FILM {L}\n'+''.join(f'{L}-{x}\n' for x in (s/'SOUND.md').read_text().splitlines())
        for i in range(1,c+1): f=d/f'{L}-{i:02d}.jpg'; shutil.move(s/f'{i:02d}.jpg',f); im.append(f)
        shutil.rmtree(s)
    (d/'SOUND.md').write_text(S)
    if w=='astra':
        out=T/'out'/(n+'.txt'); a=['codex','exec','-m','gpt-6.3-astra','--effort','medium','-s','read-only','--skip-git-repo-check','--ephemeral','--ignore-user-config','--no-read-memories','--no-subagents','-C',str(d),'-o',str(out)]
        for f in im: a+=['-i',str(f)]
        subprocess.run(a+['-'],input=ask+'\nAll pictures are attached in order: '+', '.join(f.name for f in im)+'\n'+S,text=True,capture_output=True,timeout=560); t=out.read_text()
    else:
        m={'opus':'claude-opus-5-6','haiku':'claude-haiku-5-5'}[w]
        p=subprocess.run(['claude','-p','--safe-mode','--tools','Read','--allowedTools','Read','--model',m]+(['--effort','medium'] if w=='opus' else [])+['--no-session-persistence','--output-format','json'],input=ask+'\nOpen every picture and SOUND.md in your folder: '+', '.join(f.name for f in im),text=True,capture_output=True,cwd=d,timeout=560); t=json.loads(p.stdout)['result']
    a=json.loads(t[t.index('{'):t.rindex('}')+1]); u=lambda x:{'A':o[0],'B':o[1]}.get(x,x)
    r=dict(pair=f'{g}/{b}',shown_first=o[0],reader=w,stops_chosen=a['B_stops' if flip else 'A_stops'],stops_refused=a['A_stops' if flip else 'B_stops'],clearer=u(a['clearer']),better=u(a['better_story']),refuse=u(a['would_be_refused']),why=a['why']); return r
def safe(j):
    try: return one(j)
    except Exception as e: return dict(job=str(j),error=repr(e)[:300])
with ThreadPoolExecutor(6) as ex: R=list(ex.map(safe,[(p,f,w) for p in P for f in(False,True) for w in('opus','astra','haiku')]))
(T/'out/PAIRS.json').write_text(json.dumps(R,ensure_ascii=False,indent=1))
for r in R: print(json.dumps(r,ensure_ascii=False))
