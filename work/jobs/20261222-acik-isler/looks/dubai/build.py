import json,os,re,subprocess,base64,datetime as D,sys
P=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(os.path.dirname(P)); K=os.path.join(os.path.dirname(P),'k'); repo=P.split('/work/jobs')[0]
S=json.load(open(R+'/short.json')); J=json.load(open(R+'/seed.json')); J=J.get('jobs',J) if isinstance(J,dict) else J
now=D.date(2026,12,22); out=[]
for j in J:
    s=S[j['id']]; g='bak' if j['state']=='waits_for_his_eye' else {'his':'soz','ours':'biz','later':'sira'}[j['turn']]
    out.append(dict(id=j['id'],a=j['area'],g=g,n=s['name'].replace("'","’"),x=s['next'],left=j['left'],next=j['next'],d=(now-D.date.fromisoformat(j['last_talked'][:10])).days))
src=open(K+'/draw.py').read(); ns={}; m=re.search(r"^I=dict\(.*?^I\['linkler'\]=.*?$",src,re.S|re.M); exec(m.group(0),ns)
AN=[['gelir','Gelir'],['studyo','Stüdyo'],['linkler','Linkler'],['temel','Temel'],['duzen','Düzen'],['bilgisayar','Bilgisayar']]
open(P+'/src/data.js','w').write('export const JOBS=%s;export const IC=%s;export const AREAS=%s;'%tuple(json.dumps(x,ensure_ascii=False) for x in (out,ns['I'],AN)))
eb=repo+'/node_modules/.pnpm/esbuild@0.28.1/node_modules/esbuild/bin/esbuild'
env=dict(os.environ,NODE_PATH='/home/dxb/.local/share/dxb/wa-export-20261221/bob-trial/three/node_modules')
r=subprocess.run([eb,P+'/src/main.js','--bundle','--minify','--format=esm','--target=chrome120','--charset=utf8','--loader:.jpg=dataurl','--loader:.png=dataurl'],capture_output=True,text=True,env=env)
if r.returncode: print(r.stderr[:3000]); sys.exit(1)
f=lambda n,w,file:"@font-face{font-family:%s;font-weight:%d;src:url(data:font/ttf;base64,%s)}"%(n,w,base64.b64encode(open(K+'/fonts/'+file,'rb').read()).decode())
fonts=f('N',300,'News-300.ttf')+f('N',400,'News-400.ttf')+f('S',400,'Inst-400.ttf')+f('S',500,'Inst-500.ttf')+f('S',600,'Inst-600.ttf')
h='<!doctype html><html lang="tr" translate="no"><meta charset="utf-8"><meta name="google" content="notranslate"><meta name="viewport" content="width=device-width"><title>Muhittin Bey - Dubai 3D</title><style>'+fonts+open(P+'/src/style.css').read()+'</style><body><div id="gl"></div><div id="css"></div><div id="toast" role="status"></div><p id="no3d" style="position:fixed;inset:0;display:none;place-items:center;font:24px S,sans-serif;text-align:center;padding:40px">Bu tarayıcıda ekran kartı kapalı, 3D açılamıyor. Sayfa kendi penceresinde açılır.</p><script>if(!document.createElement("canvas").getContext("webgl2"))document.getElementById("no3d").style.display="grid"</script><script type="module">'+r.stdout.replace('</script','<\\/script')+'</script></body></html>'
open(P+'/Dubai 3D.html','w').write(h); print(len(h)//1024,'KB')
