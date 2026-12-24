exec(open("/tmp/fhd-work/moving.py").read())
end_mine(); os.environ["FASTHAND_HOME"]="/home/dxb/.local/share/dxb/fast-hand"; B=H+"/dxb-bench"; os.makedirs(B,exist_ok=True); R="Dosyalar uygulamasını aç, dxb-bench klasörüne gir ve içinde 'gosteri' adında yeni bir klasör oluştur."
what=sys.argv[1]
if what=="fake":
    page("chat","chrome",9); play("chat",R,[["press ctrl+l",'type "/home/dxb/dxb-bench"',"press return"]],think=1); print("title after:",where("chat").title); end_mine()
else:
    tool={"now":TOOL,"told":W+"/told"}[what]
    for n in range(int(sys.argv[2])):
        shutil_rm=subprocess.run(["rm","-rf",B+"/gosteri"]); start("nautilus","--new-window",H,wait=3); key(SUPER,LEFT); time.sleep(1); page("chat","chrome",9); key(SUPER,RIGHT); time.sleep(1.5)
        r=subprocess.run(["python3","-B",tool+"/fasthand.py","run",R,"--approve","return","--approve","unnamed","--ask-timeout","3"],capture_output=True,text=True,timeout=110)
        print(what,n,"exit",r.returncode,r.stdout[-400:],r.stderr[-300:],"folder there:",os.path.isdir(B+"/gosteri"),"| title:",where("chat-"+what+str(n)).title,flush=True)
        end_mine(); 
