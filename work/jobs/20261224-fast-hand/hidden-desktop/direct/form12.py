"""The twelve-field form, the plain sentence, the real brain. form12.py <tool folder> <times> [beside]"""
exec(open("/tmp/fh4w/moving.py").read())
import glob
os.environ["FASTHAND_HOME"]="/home/dxb/.local/share/dxb/fast-hand"
P="Bu formu şu bilgilerle doldur: Ad Ahmet, Soyad Yılmaz, Doğum tarihi 12.03.1985, Pasaport numarası U12345678, Uyruk Türkiye, E-posta ahmet.yilmaz@example.com, Telefon +90 532 000 00 00, Nereden İstanbul, Nereye Berlin, Gidiş tarihi 15.01.2027, Dönüş tarihi 22.01.2027, Yolcu sayısı 2."
tool,times=sys.argv[1],int(sys.argv[2])
for n in range(times):
    end_mine(); page("bilet","chrome",6)
    p=subprocess.Popen(["python3","-B",tool+"/fasthand.py","run",P,"--approve","return","--approve","unnamed","--ask-timeout","5",*sys.argv[3:]],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    out=p.communicate(timeout=200)[0]; log=glob.glob(f"/home/dxb/.local/share/dxb/fast-hand/logs/*-{p.pid}.jsonl")[0]
    R=[json.loads(x) for x in open(log)]; t0=R[0]["m"]; S=[r for r in R if r["ev"]=="step"]; I=[r["at"] for r in R if r["ev"]=="input"]
    print(os.path.basename(log),R[-1]["outcome"],R[-1]["message"][:90],"| done after",R[-1].get("done_s"),"| first input",I and I[0],"last input",I and I[-1],"| batches",R[-1]["batches"],[sum(1 for r in R if r["ev"]=="line" and r["batch"]==b) for b in range(1,R[-1]["batches"]+1)],"| refused",[(r["line"],r.get("why")) for r in S if r["outcome"]=="refused"],"| questions",R[-1]["questions"],flush=True)
    l=where(f"form12-{os.path.basename(tool)}-{n}")
end_mine()
