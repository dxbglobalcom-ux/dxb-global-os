"""The real brain after refused lines on a still screen: how old is the picture it plans on next? FH_ANEW=1: the frame after the refusal goes out in other bytes."""
exec(open("/tmp/fh4w/moving.py").read())
import glob
os.environ["FASTHAND_HOME"]="/home/dxb/.local/share/dxb/fast-hand"; os.environ["FH_FORCE"]="4"
for anew in sys.argv[1:]:
    end_mine(); page("target","chrome",5); os.environ.pop("FH_ANEW",None)
    if anew=="1": os.environ["FH_ANEW"]="1"
    p=subprocess.Popen(["python3","-B",W+"/t1/fasthand.py","run","Öndeki formda Ad kutusuna 'Ali', Not kutusuna 'yarın' yaz. Düğmeye basma.","--approve","return","--approve","unnamed","--ask-timeout","5"],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    out=p.communicate(timeout=150)[0]; log=glob.glob(f"/home/dxb/.local/share/dxb/fast-hand/logs/*-{p.pid}.jsonl")[0]
    R=[json.loads(x) for x in open(log)]; frames={r["seq"]:r["m"] for r in R if r["ev"]=="frame"}; got=[]
    for i,r in enumerate(R):
        if r["ev"]=="step" and r["outcome"]=="refused" and r.get("why")=="picture":
            n=next((x for x in R[i:] if x["ev"]=="line" and x["frame_seq"]>next(y for y in R if y["ev"]=="line" and y["cmd_id"]==r["cmd_id"])["frame_seq"]),None)
            if n: got.append((round(frames[n["frame_seq"]]-r["m"],2),round(n["m"]-r["m"],2)))
    print("anew",anew,"| after each refusal: (picture planned on, next line) in s",got,"| end",R[-1]["outcome"],R[-1]["message"][:80],R[-1].get("done_s"),os.path.basename(log),flush=True)
end_mine()
