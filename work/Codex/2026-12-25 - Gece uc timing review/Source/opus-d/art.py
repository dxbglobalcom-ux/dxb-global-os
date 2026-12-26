"""Orbis: every picture the tower's screens show, drawn in Cairo into art/. The lamp has the proportions of the real one in tower.py."""
import cairo as ca, math, random, re
from pathlib import Path
OUT=Path(__file__).resolve().parent/'art';OUT.mkdir(exist_ok=True)
R=random.Random(606);tau=math.tau
ink='25232a';amber='b46032';light='f7f2e7';muted='95a2b3';paper='ece3d1';brass='d2924a';nickel='aeb6ba';bronze='5b4334';glowc='ffbf75';line='cfdcdf';green='5b9a76'
# --- brushes
def col(h):return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def lerp(p,q,u):return tuple(i+(j-i)*u for i,j in zip(p,q))
def paint(h,al=1):c.set_source_rgba(*col(h),al)
def rect(x,y,w,h,t,al=1):paint(t,al);c.rectangle(x,y,w,h);c.fill()
def path(x,y,w,h,q):
    c.new_path()
    for px,py,k in ((x+w-q,y+q,-1),(x+w-q,y+h-q,0),(x+q,y+h-q,1),(x+q,y+q,2)):c.arc(px,py,q,k*tau/4,(k+1)*tau/4)
    c.close_path()
def soft(x,y,w,h,q,t,al=1,lw=0):
    path(x,y,w,h,q);paint(t,al)
    if lw:c.set_line_width(lw);c.stroke()
    else:c.fill()
def stroke(x,y,u,v,t,w=1,al=1):paint(t,al);c.set_line_width(w);c.new_path();c.move_to(x,y);c.line_to(u,v);c.stroke()
def dot(x,y,q,t,w=0,al=1,ry=None):
    c.new_path();c.save();c.translate(x,y);c.scale(1,(ry or q)/q);c.arc(0,0,q,0,tau);c.restore();paint(t,al)
    if w:c.set_line_width(w);c.stroke()
    else:c.fill()
def glow(x,y,q,t,al):
    g=ca.RadialGradient(x,y,0,x,y,q)
    for u,k in ((0,1),(.3,.62),(.62,.2),(1,0)):g.add_color_stop_rgba(u,*col(t),al*k)
    c.set_source(g);c.new_path();c.arc(x,y,q,0,tau);c.fill()
def fall(x,y,w,h,t0,t1):
    g=ca.LinearGradient(0,y,0,y+h);g.add_color_stop_rgb(0,*col(t0));g.add_color_stop_rgb(1,*col(t1));c.set_source(g);c.rectangle(x,y,w,h);c.fill()
def label(x,y,s,size,t,f='Lato',bold=False,slant=0,fit=0,al=0):
    c.select_font_face(f,slant,int(bold));c.set_font_size(size);w=c.text_extents(s)[4]
    if fit and w>fit:c.set_font_size(size*fit/w);w=fit
    paint(t);c.move_to(x-w*al,y);c.show_text(s);c.new_path()
def tick(x,y,s=1):
    dot(x,y,30*s,green);paint('ffffff');c.set_line_width(6*s);c.set_line_cap(1);c.move_to(x-13*s,y+1*s);c.line_to(x-3*s,y+11*s);c.line_to(x+14*s,y-10*s);c.stroke();c.set_line_cap(0)
def start(w,h,t):
    global c,a
    a=ca.ImageSurface(ca.FORMAT_ARGB32,w,h);c=ca.Context(a);rect(0,0,w,h,t)
def finish(k):a.write_to_png(str(OUT/f'{k}.png'))
# --- the lamp: ring radius 196, opal 100, foot 224..251 below the centre
def tone(k,metal):
    k=max(0,k);return lerp(col('24160f'),col(metal),k/.55) if k<.55 else lerp(col(metal),(1,.95,.82),min(1,(k-.55)/.6))
def turned(x,y,w,h,metal):      # a lathe-turned part seen from the side
    g=ca.LinearGradient(x,0,x+w,0)
    for u,k in ((0,.12),(.16,.6),(.27,1.15),(.38,.62),(.66,.38),(.86,.7),(1,.1)):g.add_color_stop_rgb(u,*tone(k,metal))
    c.set_source(g);c.rectangle(x,y,w,h);c.fill()
def orbital(x,y,s,lit=1,metal=brass):
    c.save();c.translate(x,y);c.scale(s,s)
    if lit:glow(0,0,430,'ffb060',.36*lit)
    c.save();c.translate(0,252);c.scale(1,.1);glow(0,0,250,'000000',.75);c.restore()
    turned(-4,90,8,108,metal);turned(-21,194,42,31,metal);turned(-108,224,216,27,metal);rect(-108,224,216,1.6,'fff0cd',.75)
    for j in range(13):         # torus: a real normal at every point, reflecting one softbox and one strip
        q=-1+2*(j+.5)/13;nz=math.sqrt(1-q*q)
        for i in range(150):
            th=tau*i/150;nx,ny=math.cos(th)*q,math.sin(th)*q;rx,ry=2*nz*nx,2*nz*ny
            k=.17+.42*max(0,-.45*nx-.7*ny+.55*nz)+.95*math.exp(-((rx+.5)**2+(ry+.6)**2)/.16)+.45*math.exp(-(rx-.8)**2/.03)
            k+=.34*max(0,math.cos(th-4.05))**6+.22*max(0,math.cos(th-.9))**10+lit*.5*max(0,-q)
            c.set_source_rgb(*tone(k,metal));c.set_line_width(2.4);c.new_path();c.arc(0,0,196+q*9.7,th,th+tau/150+.014);c.stroke()
    g=ca.RadialGradient(-26*(1-lit),-34*(1-lit),2,0,0,100);cold,hot=('d9d2c6','a89c8c','4a4038'),('fffdf2','ffecc4','ffb45f')
    for u,p,q in zip((0,.62,1),cold,hot):g.add_color_stop_rgb(u,*lerp(col(p),col(q),lit))
    c.set_source(g);c.new_path();c.arc(0,0,99.7,0,tau);c.fill();c.restore()
def wire(x,y,s,t=line,hot='f0a45c'):
    c.save();c.translate(x,y);c.scale(s,s)
    for q in (186.3,191,196,201,205.7):dot(0,0,q,t,1.1 if q!=196 else 1.8,.9)
    for i in range(72):
        u=tau*i/72;stroke(186.3*math.cos(u),186.3*math.sin(u),205.7*math.cos(u),205.7*math.sin(u),t,.9,.8)
    for i in range(6):
        q=99.7*math.cos(i*tau/24)
        if q>2:dot(0,0,q,hot,1.3,.9,99.7);dot(0,0,99.7,hot,1.3,.9,q)
    for px,py,w,h in ((-4,99,8,96),(-21,194,42,31),(-108,224,216,27)):
        paint(t);c.set_line_width(1.6);c.rectangle(px,py,w,h);c.stroke()
        for i in range(1,12 if w>99 else 4):k=px+w/2-w/2*math.cos(i*tau/2/(12 if w>99 else 4));stroke(k,py,k,py+h,t,.8,.6)
    c.restore()
def loop(x,y,q,jit,t,w,al,ry=1,turn=1.08):     # one pass of a loose hand
    p,f,g=(R.uniform(0,tau) for _ in range(3));c.new_path()
    for i in range(int(90*turn)):
        u=p+i*tau/90;k=q+jit*math.sin(2*u+f)+jit*.6*math.sin(3*u+g);c.line_to(x+k*math.cos(u),y+k*ry*math.sin(u))
    paint(t,al);c.set_line_width(w);c.stroke()
def hand(x,y,u,v,t,w,al,n=3,j=3):
    for _ in range(n):
        e=[R.uniform(-j,j) for _ in range(6)];paint(t,al);c.set_line_width(w);c.new_path();c.move_to(x+e[0],y+e[1]);c.curve_to(x+(u-x)*.3+e[2],y+(v-y)*.3+e[3],x+(u-x)*.7+e[4],y+(v-y)*.7+e[5],u+e[1],v+e[0]);c.stroke()
def sketch(x,y,s,n=6):
    c.save();c.translate(x,y);c.scale(s,s);g='34302f'
    hand(-262,0,262,0,amber,1,.4,2);hand(0,-250,0,275,amber,1,.4,2)
    for _ in range(n):loop(0,0,205,3.2,g,1.7,.55);loop(0,0,187,2.6,g,1.4,.5);loop(0,0,100,2.4,g,1.5,.5)
    for i in range(26):                        # hatching gives the opal its body
        k=20+i*3.0
        if k<96:h=math.sqrt(9604-k*k);hand(k,h*.96,k+14,-h*.12+k*.5,g,1,.32,1,2)
    for px in (-4,4):hand(px,98,px,192,g,1.6,.6)
    for p in ((-108,224,108,224),(-108,251,108,251),(-108,224,-108,251),(108,224,108,251),(-21,206,-21,224),(21,206,21,224)):hand(*p,g,1.8,.6)
    for i in range(24):hand(-60+i*9,262,-86+i*9,276,g,1,.3,1)
    c.restore()
def brushed(x,y,w,h,metal,q=14):
    c.save();path(x,y,w,h,q);c.clip();g=ca.LinearGradient(x,y,x+w,y+h)
    for u,k in ((0,.36),(.3,.62),(.46,1.0),(.6,.58),(1,.3)):g.add_color_stop_rgb(u,*tone(k,metal))
    c.set_source(g);c.paint()
    for _ in range(int(h*1.3)):yy=y+R.uniform(0,h);stroke(x,yy,x+w,yy,R.choice(['ffffff','000000']),1,R.uniform(.02,.09))
    c.restore()
def macro(x,y,w,h,q=18,lit=1):   # close view of the brass ring passing the opal
    c.save();path(x,y,w,h,q);c.clip();rect(x,y,w,h,'1a100b');orbital(x+w*.12,y+h*1.12,h/145,lit);c.restore()
# --- floor 8: one lamp, one position, three states of certainty
LX,LY,LS=600,400,1.45
start(1600,900,paper)
for _ in range(2600):x,y=R.uniform(0,1600),R.uniform(0,900);stroke(x,y,x+R.uniform(-9,9),y+R.uniform(-3,3),R.choice(['cdbfa6','fffaf0']),1,.45)
label(76,132,'Orbis',92,ink,'EB Garamond',slant=1);sketch(LX,LY,LS,7);hand(1010,120,1010,790,amber,1.5,.35,2)
for i,y in enumerate((205,455,705)):            # roads not taken
    for _ in range(4):
        if i==0:loop(1290,y-14,84,3,ink,1.7,.6,.34);loop(1290,y-14,34,2,ink,1.5,.6)
        if i==1:loop(1262,y-14,72,3,ink,1.7,.6);loop(1318,y-14,72,3,ink,1.7,.6)
        if i==2:loop(1290,y-14,86,2,ink,1.7,.6);loop(1290,y+34,38,2,ink,1.5,.6)
    hand(1290,y+76,1290,y+100,ink,2,.6);hand(1240,y+102,1340,y+102,ink,2.4,.6)
loop(1290,691,132,4,amber,4,.7);finish('design0')
start(1600,900,'0f1a20')
for x in range(0,1600,40):stroke(x,0,x,900,'5d7a84',1,.32 if x%200 else .6)
for y in range(0,900,40):stroke(0,y,1600,y,'5d7a84',1,.32 if y%200 else .6)
label(76,132,'Orbis',92,line,'EB Garamond',slant=1);wire(LX,LY,LS)
for x in (LX-298,LX+298):stroke(x,LY,x,852,glowc,1.5,.7)
stroke(LX-298,838,LX+298,838,glowc,2)
for k in (-1,1):stroke(LX+k*298,838,LX+k*276,830,glowc,2);stroke(LX+k*298,838,LX+k*276,846,glowc,2)
stroke(LX,70,LX,800,glowc,1.2,.6);stroke(LX-340,LY,LX+340,LY,glowc,1.2,.6)
for q in (150,128,66,14):dot(1290,250,q,line,2)
for i in range(24):u=tau*i/24;stroke(1290+66*math.cos(u),250+66*math.sin(u),1290+128*math.cos(u),250+128*math.sin(u),line,1,.55)
stroke(1110,250,1470,250,glowc,1.5);stroke(1290,75,1290,425,glowc,1.5)
dot(1290,650,140,line,3);dot(1290,650,112,line,2)
c.save();c.arc(1290,650,140,0,tau);c.arc_negative(1290,650,112,tau,0);c.clip()
for i in range(-20,40):stroke(1130+i*14,800,1130+i*14+300,500,line,1.4,.6)
c.restore();soft(1168,612,34,76,6,glowc);[stroke(1160,650,1050,650+k*46,glowc,2,.6) for k in (-1,0,1)];finish('design1')
start(1600,900,'1b120d');glow(LX,LY,860,'7a4a26',.6);fall(0,764,1600,136,'3a2417','170e09');stroke(0,764,1600,764,'8a5a35',1.5,.5)
glow(LX,790,420,'d08a48',.32);label(76,132,'Orbis',92,light,'EB Garamond',slant=1);orbital(LX,LY,LS)
macro(1060,96,460,340);soft(1060,96,460,340,18,'e8c898',.5,2)
for i,m in enumerate((nickel,brass,bronze)):
    brushed(1060+i*160,490,140,140,m)
    if i==1:soft(1050+i*160,480,160,160,20,light,1,4)
finish('design2')
start(900,1200,paper)
for _ in range(5):loop(450,560,300,6,ink,3,.6);loop(450,560,236,5,ink,2.6,.55)
for i in range(16):hand(330+i*20,330,250+i*20,420,ink,2,.3,1)
hand(90,560,810,560,amber,2.5,.5);hand(450,180,450,940,amber,2.5,.5);[hand(330,560+k*40,120,560+k*130,amber,3,.6,2) for k in (-1,0,1)]
finish('detail0')
start(900,1200,'1b120d');glow(150,560,620,'ffb060',.55);brushed(150,260,600,600,brass,299);dot(450,560,232,'1b120d')
for u,k in ((300,.0),(232,.0)):dot(450,560,u,'ffe6b4',4,.8)
soft(232,460,44,200,14,'fff4d6');glow(250,560,240,glowc,.6);brushed(120,985,660,96,brass,12);finish('detail1')
for v in (0,1):
    start(1200,900,'201813')
    for i,m in enumerate((nickel,bronze,brass,'8d8f92','c9b79c','b8683c')):
        x,y=60+i%3*370,60+i//3*400;brushed(x,y,340,370,m)
        if v and i!=2:soft(x,y,340,370,14,'201813',.62)
    if v:brushed(772,32,396,426,brass);soft(764,24,412,442,20,light,1,8)
    finish(f'finish{v}')
# --- floor 9: a page is put together, touched, checked
def buy(x,y,w,h,t,size,f='Lato',bg=ink,fg=light):soft(x,y,w,h,h/2,bg);label(x+w/2,y+h/2+size*.35,t,size,fg,f,True,fit=w-60,al=.5)
def swatches(x,y,on,q=36,gap=110):
    for i,m in enumerate((nickel,brass,bronze)):
        dot(x+i*gap,y,q,m)
        if i==on:dot(x+i*gap,y,q+11,ink,5)
def stage(x,y,w,h,px,py,s,v):
    c.save();c.rectangle(x,y,w,h);c.clip();rect(x,y,w,h,'2c3338' if v==1 else '2b1b12');glow(px,py,w*.8,'5c6970' if v==1 else '8a5226',.5)
    rect(x,py+251*s,w,h,'000000',.25);orbital(px,py,s,.35 if v==1 else 1,nickel if v==1 else brass);c.restore()
for v in range(4):
    start(1600,1000,'f3ede1')
    if v==0:
        rect(0,100,900,900,'e0d6c4');dot(450,470,270,'c3b69f',6);dot(450,470,136,'c3b69f',6);soft(300,790,300,36,8,'c3b69f')
        for x,y,w,h in ((980,170,400,120),(980,330,250,34),(980,500,220,50),(980,604,300,72),(980,780,520,110)):soft(x,y,w,h,12,'d5cab6')
        rect(60,34,150,32,'d5cab6')
    else:
        stage(0,100,900,900,450,500,1.36,v);label(60,68,'Orbis',52,ink,'EB Garamond');[stroke(1470,k,1530,k,ink,5) for k in (38,54,70)]
        label(980,290,'Orbis',180,ink,'EB Garamond');label(984,372,'Ring light',50,'6d6259');label(984,540,'€ 249',68,ink,bold=True)
        swatches(1022,640,v>1);buy(980,780,520,110,'Add to bag',46)
    if v==3:
        for x,y in ((840,164),(1536,190),(1536,540),(1536,835)):tick(x,y,1.25)
    finish(f'site{v}')
    start(600,1240,'f3ede1')
    if v==0:
        rect(0,0,600,700,'e0d6c4');dot(300,320,235,'c3b69f',6);dot(300,320,118,'c3b69f',6)
        for x,y,w,h in ((50,745,270,84),(50,868,260,64),(50,1030,500,116)):soft(x,y,w,h,12,'d5cab6')
    else:
        stage(0,0,600,700,300,320,1.2,v);label(48,826,'Orbis',124,ink,'EB Garamond');label(552,820,'€ 249',56,ink,bold=True,al=1);swatches(92,915,v>1,34,104);buy(50,1030,500,116,'Add to bag',50)
    if v==3:tick(540,60,1.3);tick(520,915,1.3);tick(300,1196,1.1)
    finish(f'phone{v}')
KW={'export','function','const','return','import','from','await','test','expect','for','of','struct','var','let','some','body','View'}
def code(name,rows,bg):
    for v in (0,1):
        start(1000,760,bg);c.select_font_face('DejaVu Sans Mono',0,0);c.set_font_size(30);adv=c.text_extents('0')[4]
        for i in range(16):
            y=47.5*i+34;label(20,y,f'{i+1:2d}',22,'56646f','DejaVu Sans Mono');x=84
            for w in re.findall(r"'[^']*'|\w+|[^\w\s]|\s+",rows[i]) if v else ():
                t='f0a45c' if w in KW else '9fc7a4' if w[0]=="'" else 'e9cf9a' if w[0].isdigit() else 'e4e8e6' if w[0].isalpha() else '8fa3ad'
                label(x,y,w,30,t,'DejaVu Sans Mono');x+=adv*len(w)
        finish(f'{name}{v}')
code('web',["import { Ring } from 'orbis'","","export function Page() {","  const [finish, set] =","    useFinish('brass')","  return (","    <Hero tone='warm'>","      <Ring size={440}","        finish={finish} />","      <Title>Orbis</Title>","      <Swatch onPick={set}/>","      <Price eur={249} />","      <Buy />","    </Hero>","  )","}"],'121a20')
code('mob',["struct OrbisPage: View {","  var finish = 'brass'","  var body: some View {","    Ring(finish)","      .glow(2700)","    Title('Orbis')","    Price(249)","    Buy()","  }","}","","for page of [web, mobile]","  await page.pick('brass')","  expect(page).match(ring)","  expect(page).match(price)","  expect(page).match(buy)"],'1a1714')
# --- floor 10: what the lens sees, and the cut it becomes
def shot(k):                     # 800 x 450
    c.save();c.rectangle(0,0,800,450);c.clip()
    if k==0:rect(0,0,800,450,'20140d');glow(400,190,420,'6b4022',.5);fall(0,392,800,58,'3b2415','160d08');orbital(400,196,.78,.12)
    if k==1:macro(0,0,800,450,0)
    if k==2:rect(0,0,800,450,'2b1a10');glow(560,190,560,'a8632d',.65);fall(0,392,800,58,'5a3820','20130b');orbital(560,196,.78);label(70,250,'Orbis',132,light,'EB Garamond')
    c.restore()
for v in (0,1):
    start(960,540,'1a110b');glow(480,230,560,'8a5228' if v else '3b281b',.6);fall(0,455,960,85,'4a2d1a' if v else '24170f','120a06');orbital(480,222,.93,v)
    for x,y,p,q in ((40,40,1,1),(920,40,-1,1),(40,500,1,-1),(920,500,-1,-1)):stroke(x,y,x+p*70,y,light,5,.85);stroke(x,y,x,y+q*70,light,5,.85)
    dot(872,86,17,'ff4a22');finish(f'camera{v}')
start(2400,450,'000000')
for k in range(3):c.save();c.translate(800*k,0);shot(k);c.restore()
finish('cuts')
def thumb(k,x,y,w):c.save();c.translate(x,y);c.scale(w/800,w/800);shot(k);c.restore()
WAVE=[(x,(.2+.8*abs(math.sin((x-60)*.0062+.5)))*(.35+.65*abs(math.sin(x*.041)*math.sin(x*.0155+1)))*R.uniform(.75,1)) for x in range(64,1540,9)]
CUTS=((60,560),(570,1040),(1050,1540))
for v in (0,1):
    start(1600,900,'12171b');thumb(0,440,40,720)
    for i,k in enumerate((1,2)):thumb(k,60,44+i*208,336)
    for x in (1240,1310):soft(x,44,44,396,8,'232c32')
    rect(0,482,1600,418,'1a2126')
    for i in range(38):stroke(60+i*40,500,60+i*40,526 if i%5==0 else 513,muted,3,.8)
    for k,(p,q) in enumerate(CUTS):
        c.save();path(p,540,q-p,128,12);c.clip();rect(p,540,q-p,128,'2c2018')
        for x in range(p,q,228):thumb(k,x,540,228)
        if not v:rect(p,540,q-p,128,'1a2126',.42)
        c.restore();soft(p,540,q-p,128,12,'f0a45c' if v else '6d5a49',1,4)
    soft(60,690,1480,186,12,'33241a' if v else '222b31')
    for x,h in WAVE:stroke(x,783-h*84,x,783+h*84,'ffb866' if v else '7d8b93',5.5)
    finish(f'edit{v}')
# --- floor 11: one product, three languages, one order
start(8,8,'000000')
def speaks(f,s):c.select_font_face(f,0,0);c.set_font_size(20);return all(g[0] for g in c.get_scaled_font().text_to_glyphs(0,0,s,False))
JA=('テーブルランプ','カートに入れる','ご注文確定')
JP=next((f for f in ('Noto Sans CJK JP','Noto Sans JP','Noto Serif CJK JP','Source Han Sans JP','IPAexGothic','IPAGothic','TakaoGothic','VL Gothic') if speaks(f,''.join(JA))),None)
print('Japanese typeface:',JP or 'none installed, Tokyo / yen fallback used')
if not JP:JA=('Tokyo','¥ 39,800','Tokyo')
SHOPS=(('Tischleuchte','249 €','In den Warenkorb','Lato','23323b'),('Table light','£219','Add to bag','Lato','33291f'),(JA[0],'¥39,800',JA[1],JP or 'Lato','3a211a'))
for i,(what,price,act,f,bg) in enumerate(SHOPS):
    for v in range(3 if i==2 else 2):
        start(1000,700,'f5efe3');rect(0,0,470,700,bg if v else 'ddd2bf')
        if v:c.save();c.rectangle(0,0,470,700);c.clip();rect(0,612,470,88,'000000',.28);orbital(235,340,1.08);c.restore()
        else:dot(235,340,212,'c3b69f',6);dot(235,340,108,'c3b69f',6);[soft(520,y,w,h,12,'d5cab6') for y,w,h in ((90,300,96),(222,380,46),(350,300,84),(520,430,124))]
        if v:label(516,184,'Orbis',138,ink,'EB Garamond');label(522,264,what,54,'6d6259',f,fit=430);label(520,424,price,98,ink,bold=True,fit=430)
        if v==1:buy(520,520,430,124,act,50,f)
        if v==2:soft(520,520,430,124,62,green);tick(582,582,1.3);label(636,597,JA[2],44,'ffffff',f,True,fit=290)
        finish(f'shop{i}{v}')
start(920,440,'f8f1e4');rect(0,0,20,440,'e0702c');soft(616,40,264,360,22,'2b1a10');c.save();path(616,40,264,360,22);c.clip();orbital(748,212,.54);c.restore()
label(70,196,'İlk sipariş',116,ink,bold=True,fit=520);label(70,332,'Tokyo',108,'b4521c',bold=True);finish('order')
