import json,html,os,datetime as D
O=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(os.path.dirname(O)); e=html.escape
S=json.load(open(R+'/short.json')); J=json.load(open(R+'/seed.json')); J=J.get('jobs',J) if isinstance(J,dict) else J
now=D.date(2026,12,22)
def d(j): return (now-D.date.fromisoformat(j['last_talked'][:10])).days
age=lambda n:'bugün' if n==0 else 'dün' if n==1 else f'{n} gün önce'
I=dict(
 gelir='<path d="M4 17l5-5 4 3 7-8M15 7h5v5"/>', linkler='<path d="M10 14a4 4 0 005.700l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700l-3 3a4 4 0 005.700 5.700l1-1"/>',
 studyo='<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-3v8l-6-3"/>', temel='<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
 duzen='<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>', bilgisayar='<rect x="3" y="4" width="18" height="12" rx="2.500"/><path d="M9 20h6M12 16v4"/>')
I['linkler']='<path d="M9 15l6-6M8 12l-2.500 2.500a3.500 3.500 0 005 5L13 17M16 12l2.500-2.500a3.500 3.500 0 00-5-5L11 7"/>'
ic=lambda a:f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{I[a]}</svg>'
AN=[('gelir','Gelir'),('studyo','Stüdyo'),('linkler','Linkler'),('temel','Temel'),('duzen','Düzen'),('bilgisayar','Bilgisayar')]
B={j['id']:j for j in J}; n=lambda a:sum(j['area']==a for j in J)
nav=''.join(f'<div class="nv">{ic(a)}<span>{t}</span><b>{n(a)}</b></div>' for a,t in AN)
def job(i,big=False,k=''):
    s=S[i]; j=B[i]
    return f'<div class="jb">{f"<em>{k}</em>" if k else ""}<i>{ic(j["area"])}</i><div><h3>{e(s["name"])}</h3><p>{e(s["next"])}</p></div><span>{age(d(j))}</span></div>'
bek=['jan-edelmuller-income','foundation','web-studio-earning-plan','own-media-channels']
old=sorted(J,key=lambda j:-d(j))[:7]; mx=d(old[0])
bars=''.join(f'<div><u style="height:{max(12,190*d(j)/mx):.0f}px"></u><small>{d(j)} gün</small></div>' for j in old)
CSS='''@font-face{font-family:N;font-weight:400;src:url(fonts/News-400.ttf)}@font-face{font-family:N;font-weight:300;src:url(fonts/News-300.ttf)}@font-face{font-family:S;font-weight:400;src:url(fonts/Inst-400.ttf)}@font-face{font-family:S;font-weight:500;src:url(fonts/Inst-500.ttf)}@font-face{font-family:S;font-weight:600;src:url(fonts/Inst-600.ttf)}
*{box-sizing:border-box;margin:0}html,body{width:2580px;height:964px;overflow:hidden}body{font-family:S;color:#fff;background:#111 url(SCENE) center/cover;-webkit-font-smoothing:antialiased}.w{position:absolute;inset:0;perspective:2300px;transform:scale(0.68);transform-origin:50% 50%}p{text-wrap:pretty}
.g{position:absolute;border-radius:38px;background:linear-gradient(150deg,rgba(var(--t),.36),rgba(var(--t),.58));isolation:isolate;box-shadow:inset 0 0 0 1.2px #ffffff2e,inset 0 1.5px 0 #ffffff80,inset 1.5px 0 0 #ffffff2b,0 50px 90px -20px #0009,0 10px 30px #0004}
.g:before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:-1;background:linear-gradient(150deg,rgba(var(--t),.30),rgba(var(--t),.60)),url(BLUR) var(--x) var(--y)/3794px 1418px}.g{background:none}
.L{--x:-757px;--y:-319px}.M{--x:-1115px;--y:-319px}.R1{--x:-2397px;--y:-319px}.R2{--x:-2397px;--y:-693px}.D{--x:-1527px;--y:-1107px}.R1:before{background:linear-gradient(160deg,HOTA,HOTB),url(BLUR) var(--x) var(--y)/3794px 1418px}
.g:after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(115deg,#ffffff26,#fff0 28%,#fff0 74%,#ffffff12);box-shadow:inset 0 0 0 1.3px #ffffff3d,inset 0 2px 1px -.5px #ffffffb0,inset 2px 0 1px -.5px #ffffff59,inset 0 -30px 60px -40px #ffffff40;pointer-events:none}
svg{width:26px;height:26px;display:block}h1,h2,.num{font-family:N;font-weight:300;letter-spacing:-.025em}
.L{left:150px;top:92px;width:350px;height:770px;transform-origin:100% 50%;transform:rotateY(27deg);padding:38px 28px;border-radius:38px 10px 10px 38px;display:flex;flex-direction:column}
.L h2{font-size:38px;font-weight:400;line-height:1;padding:0 14px}.L>p{font-size:17px;padding:10px 14px 30px;color:#ffffffc9}.nv{display:flex;align-items:center;gap:18px;height:58px;padding:0 16px;border-radius:20px;font-size:21px}.nv b{margin-left:auto;font-weight:500;color:#ffffffc9}.nv.on{background:#ffffff2e;box-shadow:inset 0 1px 0 #ffffff70}.L .tot{margin-top:auto;padding:0 14px}.L .tot .num{font-size:70px;line-height:.8}.L .tot span{font-size:19px;display:block;margin-top:18px}
.M{left:508px;top:92px;width:1236px;height:770px;border-radius:10px 38px 38px 10px;padding:46px 54px;display:grid;grid-template-columns:1fr 520px;gap:54px}
.M small.o{font-size:19px;color:ACC;font-weight:500}.M h1{font-size:60px;line-height:1;margin:26px 0 26px;white-space:nowrap}.ld{font-size:23px;line-height:1.42;color:#ffffffe6}.nx{margin-top:32px;padding-top:28px;border-top:1px solid #ffffff38}.nx small{font-size:18px;color:#ffffffc9}.nx p{font-size:25px;line-height:1.34;font-weight:500;margin-top:8px}
.l{display:flex;flex-direction:column}.bt{margin-top:auto;display:flex;gap:14px}.bt a{height:70px;padding:0 34px;border-radius:35px;font-size:22px;font-weight:600;display:grid;place-items:center;background:#fff;color:#16130f}.bt a+a{background:#ffffff26;color:#fff;box-shadow:inset 0 1px 0 #ffffff66}
.r{display:flex;flex-direction:column}.r h2{font-size:34px;font-weight:400;margin:4px 0 20px}.jb{display:grid;grid-template-columns:54px 1fr auto;gap:18px;align-items:center;padding:19px 0;border-top:1px solid #ffffff2b;position:relative}.jb i{width:54px;height:54px;border-radius:18px;background:#ffffff24;display:grid;place-items:center;box-shadow:inset 0 1px 0 #ffffff59}.jb h3{font-size:22px;font-weight:600;letter-spacing:-.01em}.jb p{font-size:18px;color:#ffffffd9;line-height:1.3;margin-top:3px}.jb span{font-size:17px;color:#ffffffc9;align-self:start;padding-top:4px}.al{margin-top:auto;height:70px;display:flex;align-items:center;justify-content:flex-end;font-size:20px;font-weight:500;color:ACC}
.R{left:1790px;width:640px;transform-origin:0 50%;transform:rotateY(-25deg);padding:32px 36px}.R1{top:92px;height:352px;transform-origin:0 100%}.R2{top:466px;height:396px;transform-origin:0 0}
.R h2{font-size:30px;font-weight:400}.R1 .q{display:grid;grid-template-columns:repeat(3,1fr);margin-top:62px;gap:16px}.R1 .num{font-size:84px;line-height:.86}.R1 p{font-size:20px;line-height:1.28;margin-top:16px;font-weight:500}.bars{display:flex;align-items:flex-end;gap:17px;margin-top:22px;height:226px}.bars div{flex:1;text-align:center}.bars u{display:block;border-radius:22px;background:linear-gradient(#fff,#ffffffb5)}.bars div:first-child u{background:HOT}.bars small{font-size:18px;display:block;margin-top:9px}.R2 .c{font-size:18px;margin-top:14px;color:#ffffffe0}
.D{left:50%;bottom:22px;transform:translateX(-50%);height:62px;border-radius:31px;display:flex;align-items:center;padding:0 12px;gap:6px;font-size:19px}.D span{padding:0 22px;height:42px;border-radius:21px;display:grid;place-items:center}.D .on{background:#fff;color:#16130f;font-weight:600}'''
def page(fn,scene,tint,acc,hot,ha,hb):
    c=CSS.replace('BLUR',scene.replace('.png','-b.jpg')).replace('SCENE',scene.replace('.png','.jpg')).replace('ACC',acc).replace('HOTA',ha).replace('HOTB',hb).replace('HOT',hot)
    body=f'''<div class=w><div class="g L"><h2>Günaydın</h2><p>Muhittin Bey, 22 Aralık Salı</p><div class="nv on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2" stroke-linecap="round"/></svg><span>Bugün</span><b>3</b></div>{nav}<div class=tot><div class=num>31</div><span>yarım kalan iş</span></div></div>
<div class="g M"><div class=l><small class=o>Bugünün birinci işi</small><h1>Ömer Sastim’in geliri</h1><p class=ld>Yöntemi incelendi, size anlatıldı. Ürün çekmek yok, sipariş vermek yok.</p><div class=nx><small>Ne yapılacak</small><p>“Evet” derseniz para harcamadan ilk on paylaşım yapılıp size gösterilecek.</p></div><div class=bt><a>Bu işi konuşalım</a><a>Bitti</a></div></div>
<div class=r><h2>Sonra</h2>{job('sellbird-finding-clients')}{job('links-december-7')}{job('jan-edelmuller-income')}{job('foundation')}{job('own-media-channels')}<a class=al>31 işin hepsini aç</a></div></div>
<div class="g R R1"><h2>Bu sabah</h2><div class=q><div><div class=num>15</div><p>sözünüzü<br>bekliyor</p></div><div><div class=num>4</div><p>bakmanız<br>için hazır</p></div><div><div class=num>8</div><p>bizim<br>elimizde</p></div></div></div>
<div class="g R R2"><h2>Unutulmasın</h2><div class=bars>{bars}</div><p class=c>En eskisi: satış ve reklam uzmanlarının anlatımı</p></div>
<div class="g D"><span class=on>Bugün</span><span>Bütün işler</span><span>Konuşmalar</span><span>Masaüstüm</span><span>Yeni iş söyle</span></div></div>'''
    open(f'{O}/{fn}.html','w').write(f'<!doctype html><html lang=tr><meta charset=utf-8><style>:root{{--t:{tint}}}{c}</style><body>{body}</body></html>')
page('1','safak.png','74,40,44','#FFD9B0','#FFB27A','rgba(232,104,74,.80)','rgba(190,62,70,.74)')
page('2','gece.png','10,26,40','#FFCB8A','#FFB45E','rgba(20,112,140,.72)','rgba(16,62,104,.78)')
page('3','vadi.png','20,38,30','#F6E1A0','#F0C65A','rgba(214,142,42,.78)','rgba(150,88,24,.76)')
