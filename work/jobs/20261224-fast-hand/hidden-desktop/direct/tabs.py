"""The hand fills a form; after each Tab it looks for the mark's leaving. tabs.py <hash or page> ..."""
exec(open("/tmp/fh4w/moving.py").read())
from evidence import *
def g(l): return l.picture.convert("L").reduce(4)
V6=["Ali","Veli","Rize","Lale","5310","acil is"]
VF=["Ahmet","Yılmaz","12.03.1985","U12345678","Türkiye","ahmet.yilmaz@example.com","+90 532 000 00 00","İstanbul","Berlin","15.01.2027","22.01.2027","2"]
class Typist:
    def __init__(s,d): s.d=d; s.h=d.hand; s.log=[]; s.N=None; s.pastes=[]
    def look(s): return s.d.eye.look()
    def after(s,t,limit,test):
        """the first look taken after t for which test holds, and the seconds since t"""
        last=None
        while time.monotonic()-t<limit:
            l=s.look()
            if l.t>t and l.picture is not last:
                last=l.picture
                if r:=test(l): return r,l,round(time.monotonic()-t,3)
            time.sleep(.005)
        return None,s.look(),None
    def inks(s,D):
        """patches of new ink; after a Tab only those within 40 px of what the Tab changed"""
        ps=patches(D); return ps if s.N is None else [p for p in ps if any(near(p,n,10) for n in s.N)]
    def type(s,text):
        """the first letter, its ink, then the rest; where the text stands and where its mark is"""
        from hand import _pieces
        s.a=g(s.look()); s.b1=None; first=True; ink=None; wait=0
        for piece,way in _pieces(text):
            t=time.monotonic()
            if way=="letters":
                for i,ch in enumerate(piece):
                    if i==len(piece)-1 and not first: s.b1=g(s.look())
                    s.h._letter(ord(ch))
                    if first:
                        first=False; ink,l,wait=s.after(t,.6,lambda l:s.inks(news(s.a,g(l))))
                        if not ink: return "no ink",None,wait
            else:
                c=s.h.clipboard; saved=c.save(); b0=g(s.look()); c.put_text(piece); t=time.monotonic(); s.h._press(("ctrl","v"),lambda:True)
                got,l,wait=s.after(t,1.0,lambda l:s.inks(news(b0,g(l)))); s.pastes.append(wait)
                if first: first=False; ink=got
                if not got: return "no ink",None,wait
        s.last=time.monotonic(); before=g(l) if len(text)==1 else None
        l=s.after(s.last-.02,.2,lambda l:True)[1]; b=g(l)
        ps=[p for p in patches(news(s.a,b)) if any(near(p,i) for i in ink)]
        K=max(ps,key=lambda p:p[2]-p[0]) if ps else None
        s.mark=K and K[2],K and K[1:4:2]
        if K and s.b1 is not None:      # the mark stands at the right end of what the last letters changed
            last=[p for p in patches(news(s.b1,b)) if near(p,K)]
            if last: s.mark=max(p[2] for p in last),(K[1],K[3])
        return "ok",K,wait
    def tab(s,K,limit=1.5):
        a=g(s.look()); x,(y0,y1)=s.mark; C=(x-3,y0-2,x+2,y1+2)
        t=time.monotonic(); s.h._press(("tab",),lambda:True)
        def moved(l):
            if l.t-s.last>.45: return None
            D=news(a,g(l)); gone=D.crop(C).histogram()[255]
            if not gone: return None
            D.paste(0,(C[0]-2,C[1]-2,C[2]+2,C[3]+2)); return D.histogram()[255]>=3 and patches(D)
        N,l,sec=s.after(t,limit,moved); s.N=N; return N,sec
def fill(label,values,at):
    with Desktop(Reader(H)) as d:
        time.sleep(1); T=Typist(d); keep.move(*at); time.sleep(.2); keep.button("left",True); keep.button("left",False); time.sleep(.5); keep.move(3000,1400); time.sleep(.5)
        t0=time.monotonic(); Ks=[]; rows=[]
        for n,v in enumerate(values):
            how,K,w=T.type(v); rows.append((v,how,K and tuple(4*k for k in K),w)); Ks.append(K)
            if how!="ok": break
            if n<len(values)-1:
                N,sec=T.tab(K); rows.append(("tab",sec,N and [tuple(4*k for k in p) for p in N][:3]))
                if not N: break
        t1=time.monotonic(); time.sleep(1.2); l=T.look(); l.picture.save(f"{OUT}/{label}.png")
        print("==",label,"seconds",round(t1-t0,2),"title",l.title); [print("  ",r) for r in rows]
        pickle.dump((values,Ks),open(f"{OUT}/{label}.pkl","wb"))
for what in sys.argv[1:]:
    end_mine()
    if what=="bilet": page("bilet","chrome",6); fill("bilet",VF,(1100,190))
    else:
        mine.append(start(*CH,f"--user-data-dir={H}/chrome",f"--app=file://{W}/pages/zor.html#{what}",wait=6)); fill(what,V6 if what!="ownkey" else ["Ali","Veli"],(1187,118) if what!="ownkey" else (1000,115))
end_mine()
