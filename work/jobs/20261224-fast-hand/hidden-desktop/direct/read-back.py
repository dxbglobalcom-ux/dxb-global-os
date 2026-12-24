"""The values of the filled form read back from the last picture; and the whole window read once."""
import sys,time,pickle,subprocess,io,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
sys.path.insert(0,"/home/dxb/DxB Global OS/tools/fast-hand"); from asking import words_in
D="/home/dxb/.local/share/dxb/fast-hand/tessdata"
env=os.environ|{"OMP_THREAD_LIMIT":"1"}
def read(im,psm=7,langs="tur+eng"):
    b=io.BytesIO(); im.save(b,"PNG"); return " ".join(subprocess.run(["tesseract","-","-","--tessdata-dir",D,"-l",langs,"--oem","1","--psm",str(psm)],input=b.getvalue(),capture_output=True,env=env).stdout.decode().split())
values,Ks=pickle.load(open("/tmp/fh4w/pics/bilet.pkl","rb")); im=Image.open("/tmp/fh4w/pics/bilet.png").convert("RGB")
def one(vk,scale=2):
    v,K=vk; x0,y0,x1,y1=(4*k for k in K); c=im.crop((x0-10,y0-8,x1+60,y1+8)); c=c.resize((c.width*scale,c.height*scale),Image.LANCZOS); return v,read(c)
for scale in (1,2,3):
    t=time.monotonic()
    with ThreadPoolExecutor(6) as p: got=list(p.map(lambda vk:one(vk,scale),zip(values,Ks)))
    print("scale",scale,"twelve read in",round(time.monotonic()-t,2),"s; same words",sum(words_in(a)==words_in(b) for a,b in got),"same letters",sum("".join(words_in(a))=="".join(words_in(b)) for a,b in got),[x for x in got if "".join(words_in(x[0]))!="".join(words_in(x[1]))])
def page(name,box=None,**k):
    c=Image.open(name); c=c.crop(box) if box else c; t=time.monotonic(); r=read(c.convert("L"),psm=11,**k); print("whole window",c.size,round(time.monotonic()-t,2),"s",len(r),"letters:",r[:160])
page("/tmp/fh4w/pics/bilet.png",(880,38,2563,1435)); page("/tmp/fh4w/pics/bilet.png")
import glob
for f in ["/tmp/fh-daily/h1.png","/tmp/fh-daily/h4.png"]: page(f)
