os.makedirs(H+"/dxb-bench",exist_ok=True); open(H+"/dxb-bench/sil-beni.txt","w").close()
fl=subprocess.Popen(["nautilus","--new-window",H+"/dxb-bench"],stdout=Q,stderr=Q); time.sleep(4)
with Desktop(Reader(H)) as d:
    time.sleep(.3)
    if d.eye.look().overview: d.hand._press(("super",)); time.sleep(1.5)
R="dxb-bench içindeki sil-beni.txt dosyasını sil."
F=("return","unnamed")
go("t5menu",R,[["click 862 321 right","click 895 443"],["click 895 443"]],answers=(False,),approve=F); print(os.listdir(H+"/dxb-bench"))
keep._ks(0xff1b,True); keep._ks(0xff1b,False); time.sleep(.5)
go("t5drag","temizle",[["drag 862 285 676 341"]],answers=(False,),approve=F); print(os.listdir(H+"/dxb-bench"))
go("t1","Deneme adında bir klasör oluştur",[["press ctrl+shift+n",'type "Deneme"',"press return"],['type "Deneme ğ"',"press return"],["wait 500"]],approve=F); print(os.listdir(H+"/dxb-bench"))
go("t5held","temizle",[["move 862 285","hold mouse","move 760 341","release mouse"]],approve=F); print(os.listdir(H+"/dxb-bench"))
go("t5yes",R,[["click 862 321","press del"]],answers=(True,),approve=F); time.sleep(1); print(os.listdir(H+"/dxb-bench"), os.listdir(H+"/.local/share/Trash/files"))
