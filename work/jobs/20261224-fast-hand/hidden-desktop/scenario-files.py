# The bench tasks' moves in Files: a menu, a drag, a new folder.
B = H + "/dxb-bench"
quiet_desktop()
os.makedirs(B, exist_ok=True)
open(B + "/sil-beni.txt", "w").close()
start("nautilus", "--new-window", B)
R, F = "dxb-bench içindeki sil-beni.txt dosyasını sil.", ("return", "unnamed")
go("menu", R, [["click 862 321 right", "click 895 443"], ["click 895 443"]], answers=(False,), approve=F)
print(os.listdir(B))
key(ESC)
go("folder", "Deneme adında bir klasör oluştur",
   [["press ctrl+shift+n", 'type "Deneme"', "press return"], ['type "Deneme ğ"', "press return"], ["wait 500"]], approve=F)
print(os.listdir(B))
