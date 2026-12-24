exec(open("/tmp/fhd-work/moving.py").read())
os.environ["FASTHAND_HOME"]="/home/dxb/.local/share/dxb/fast-hand"; end_mine()
def real(label,request):
    t=time.monotonic(); r=subprocess.run(["python3","-B",TOOL+"/fasthand.py","run",request,"--approve","return","--approve","unnamed","--ask-timeout","5"],capture_output=True,text=True,timeout=150)
    print(label,"exit",r.returncode,r.stdout[-300:],r.stderr[-200:],"| title:",where(label).title,flush=True)
if "game" in sys.argv: beside("game","stream"); real("rgame","Öndeki pencerede 2048 oyunu açık ve başlamış. Ok tuşlarıyla (sol, aşağı, sağ, yukarı) hızlıca oyna: 30 hamle yap, sonra bitir. Başka hiçbir şeye tıklama."); end_mine()
if "form" in sys.argv: beside("target","stream"); real("rform","Öndeki formda Ad kutusuna 'Ayşe Yılmaz', Not kutusuna 'yarın arayın' yaz ve Tamam düğmesine bas."); end_mine()
