"""Cold viewers: only the pictures and the spoken words, never the plan. Two companies' models per film."""
import json,re,shutil,subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
B=Path('/home/dxb/.local/share/dxb/studies/2026-12-28-trial'); T=B/'t5'; D=B/'t2/draw'
h=(B/'t2/page/kucuk-sinema.html').read_text()
data=json.loads(re.search(r'<script type="application/json" id="data">(.*?)</script>',h,re.S).group(1))
films={f['id']:f for f in data['films']}
M={'X2':'o1b','Y1':'o1a','2B':'o2a','Y2':'o2b','3A':'o3a','Y3':'o3b'}
ask=(T/'ASK.md').read_text()
def prep(k,w):
    f=films[M[k]]; d=T/'run'/f'{k}-{w}'; shutil.rmtree(d,ignore_errors=True); d.mkdir(parents=True); L=[]
    for i,fr in enumerate(f['frames'],1):
        im=Image.open(D/k/f'F{i:02d}.png').convert('RGB'); im.thumbnail((1000,1000)); im.save(d/f'{i:02d}.jpg',quality=88)
        s=' '.join(f'{a}: “{b}”' for a,b,*_ in fr['said']) or '(no words)'
        L.append(f"{i:02d}.jpg · {fr['t0']}–{fr['t1']} s · {s}")
    (d/'SOUND.md').write_text('\n'.join(L)+'\n'); return d,len(f['frames'])
def one(j):
    k,w=j; d,n=prep(k,w); out=T/'out'/f'{k}-{w}.md'
    if w=='astra':
        a=['codex','exec','-m','gpt-6.3-astra','--effort','medium','-s','read-only','--skip-git-repo-check','--ephemeral','--ignore-user-config','--no-read-memories','--no-subagents','-C',str(d),'-o',str(out)]
        for i in range(1,n+1): a+=['-i',str(d/f'{i:02d}.jpg')]
        p=subprocess.run(a+['-'],input=ask+'\nThe pictures are attached in order.\n'+(d/'SOUND.md').read_text(),text=True,capture_output=True,timeout=560)
        (T/'out'/f'{k}-{w}.log').write_text(p.stdout[-4000:]+p.stderr[-4000:])
    else:
        p=subprocess.run(['claude','-p','--safe-mode','--tools','Read','--allowedTools','Read','--model','claude-opus-5-6','--effort','medium','--no-session-persistence','--output-format','json'],input=ask,text=True,capture_output=True,cwd=d,timeout=560)
        r=json.loads(p.stdout); out.write_text(r['result']); (T/'out'/f'{k}-{w}.log').write_text(str(list(r.get('modelUsage',{})))+' turns '+str(r.get('num_turns')))
    return k,w,out.exists() and len(out.read_text().split())
if __name__=='__main__':
    for k in M: print(k,M[k],films[M[k]]['letter'],films[M[k]]['frames'][0]['said'][:1],films[M[k]]['put'] if 'put' in films[M[k]] else '')
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(lambda j:(lambda: one(j))(),[(k,w) for k in M for w in('opus','astra')]): print(r,flush=True)
