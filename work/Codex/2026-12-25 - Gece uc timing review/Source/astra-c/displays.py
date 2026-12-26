import cairo as ca, math, random
R=random.Random(606)
ink='25232a'; amber='b46032';light='f7f2e7';slate='19252f';muted='95a2b3'
def col(h):return tuple(int(h[i:i+2],16)/255 for i in [0,2,4])
def paint(h):c.set_source_rgb(*col(h))
def rect(x,y,w,h,t):paint(t);c.rectangle(x,y,w,h);c.fill()
def stroke(x,y,u,v,t,w=1):paint(t);c.set_line_width(w);c.move_to(x,y);c.line_to(u,v);c.stroke()
def dot(x,y,r,t,w=0):
    paint(t);c.new_path();c.arc(x,y,r,0,2*math.pi)
    if w:c.set_line_width(w);c.stroke()
    else:c.fill()
def label(x,y,s,size,t,f='Lato',bold=False):
    c.select_font_face(f,0,int(bold));c.set_font_size(size);paint(t);c.move_to(x,y);c.show_text(s);c.new_path()
def start(w,h,t):
    global c,a
    a=ca.ImageSurface(ca.FORMAT_ARGB32,w,h);c=ca.Context(a);rect(0,0,w,h,t)
def finish(k):a.write_to_png(f'art/{k}.png')
def orbital(x,y,s,wire=False,metal='d89b63'):
    c.save();c.translate(x,y);c.scale(s,s)
    if wire:
        for i in [-2,0,2]:dot(i,0,204+i,ink,1.8)
        dot(0,0,188,ink,2);dot(0,0,99,ink,2);dot(0,0,102,amber,1)
        for i in range(-95,75,5):
            k=(9801-i*i)**.5;stroke(i,-k,i,k,'9f9994',.7)
        for h in [204,239,258,263]:stroke(-123,h,123,h,ink,2)
        for xx in [-115,115]:stroke(xx,239,xx,263,ink,2)
        for xx in [-26,26]:stroke(xx,204,xx,239,ink,2)
    else:
        for i in range(0):
            c.save();c.scale(1,.12);dot(0,2170,150+i*3,'242221',2);c.restore()
        def grad(x1,x2):
            g=ca.LinearGradient(x1,0,x2,0)
            for u,cl in [(0,'5d3b2e'),(.22,metal),(.33,'fff2c6'),(.58,metal),(.85,'6d4730'),(1,metal)]:g.add_color_stop_rgb(u,*col(cl))
            c.set_source(g)
        grad(-110,110);c.rectangle(-115,239,230,25);c.rectangle(-26,191,52,48);c.fill()
        grad(-204,204);c.set_line_width(18);c.arc(0,0,196,0,math.tau);c.stroke()
        g=ca.RadialGradient(-28,-28,4,0,0,192)
        for u,cl,alpha in [(0,'ffffeb',1),(.48,'ffedc5',1),(.515,'ffd290',1),(.53,'ffb869',.55),(1,'ffc578',0)]:g.add_color_stop_rgba(u,*col(cl),alpha)
        c.set_source(g);c.arc(0,0,192,0,math.tau);c.fill()
    stroke(0,100,0,195,ink if wire else metal,7)
    c.restore()
from pathlib import Path
dark='111b24';tint='243440';copper='f4ae6e';mint='88d8b8'
def stage(lo,hi):
    return min(1,max(0,(f-lo)/(hi-lo)))
def save(name):
    a.write_to_png(f'art/{name}-{f:04d}.png')
def tick(x,y,t):
    dot(x,y,31,mint if t else muted,4)
    if t:
        stroke(x-17,y,x-4,y+12,mint,6);stroke(x-4,y+12,x+16,y-13,mint,6)
for f in range(165,252):
    start(1200,720,'ebe3d0')
    for i in range(0,1200,34):stroke(i,0,i,720,'d1c9b9')
    for i in range(0,720,34):stroke(0,i,1200,i,'d1c9b9')
    label(52,104,'Orbis',81,ink,'EB Garamond');label(58,159,'01   /   FORM',25,amber,bold=True)
    orbital(600,331,1.19,True)
    reveal=stage(185,203);solid=stage(209,228)
    for k in (0,1):
        p=[reveal,solid][k]
        if p<=0:continue
        c.save();c.rectangle(0,0,p*1200,720);c.clip();rect(0,0,1200,720,['193240','312824'][k])
        label(52,104,'Orbis',81,light,'EB Garamond')
        label(58,159,['02   /   3D','03   /   PİRİNÇ'][k],28,copper,bold=True)
        if k==1:orbital(600,331,1.19)
        else:
            for i in range(0,1200,34):stroke(i,0,i,720,'355160')
            for i in range(0,720,34):stroke(0,i,1200,i,'355160')
            for i in (0,12,23):dot(600,331,242-i,'e2f0ef',2)
            for i in range(0,180,12):
                u=math.radians(i+f*2);c.save();c.translate(600,331);c.scale(1,.02+abs(math.sin(u)));dot(0,0,118,'a2cde1',1.8);c.restore()
                c.save();c.translate(600,331);c.scale(.02+abs(math.cos(u)),1);dot(0,0,118,'a2cde1',1.8);c.restore()
            for y in (611,619,639):stroke(460,y,740,y,light,2)
            stroke(600,449,600,611,light,6)
        c.restore()
        if p<1:stroke(p*1200,0,p*1200,720,copper,4)
    save('design')
    for i in [0,1]:
        start(480,690,dark);label(41,81,['Ölçüler','Malzeme'][i],47,light)
        if i:
            for j,k in enumerate(['969a9d','714230','dca35e']):
                dot(232,200+j*153,63,k)
                if int(stage(180,216)*2)==j:dot(232,200+j*153,77,light,5)
        else:
            for j in range(3):
                y=210+j*138;label(40,y,['440 mm','210 mm','240 mm'][j],45,light)
                stroke(38,y+52,38+300*stage(168+j*12,194+j*12),y+52,copper,9)
        save('detail'+str(i))
for f in range(254,339):
    for k in range(2):
        start(600,780,'101b25')
        label(37,71,['Orbis.tsx','Theme.css'][k],46,light)
        R.seed(19+k)
        for j in range(24):
            y=118+j*26
            if j>int(3+stage(257+7*k,316+8*k)*20):continue
            label(23,y,str(j+1),17,muted)
            x=72+(j%4)*19
            for b in range(5):
                w=R.randint(31,83);rect(x,y-13,w,12,R.choice([mint,light,copper,'7eaff5']));x+=w+12
        save('code'+str(k))
    for k in [0,1]:
        w,h=[(1080,728),(388,728)][k];start(w,h,'f1ecdf')
        rect(0,0,w,91,'2c3b39');label(40,61,'Orbis',54,light,'EB Garamond')
        if not k:label(742,57,'AYDINLATMA',27,light,bold=True)
        p=stage(268+7*k,288+7*k)
        if k: ox,oy,sc=194,277,.65
        else:ox,oy,sc=297,352,1.05
        if p>0:
            c.save();c.rectangle(0,0,w,100+p*(h-100));c.clip()
            if k:rect(0,91,w,368,'42342e')
            else:rect(0,91,570,h-91,'42342e')
            orbital(ox,oy,sc);c.restore()
        if f>281+4*k:
            label(36 if k else 630,526 if k else 264,'Orbis',64 if k else 90,ink,'EB Garamond')
            label(36 if k else 635,578 if k else 340,'Pirinç   /   2700 K',30 if k else 38,ink)
        if f>293+4*k:
            x,y=[(627,475),(32,616)][k];rect(x,y,333,83,'23443f');label(x+40,y+54,'Sepete ekle',39,light,bold=True)
        p=stage(297+k*4,309+k*4)
        if 0<p<1:stroke(0,p*h,w,p*h,'3eac89',8)
        if p==1:tick(w-56,44,True)
        save(['web','phone'][k])
for f in range(336,452):
    start(860,488,'161d24')
    label(38,63,'Orbis    /    Kurgu',36,light);label(650,62,f'00 : {(f-336)//24:02} : {(f-336)%24:02}',25,copper)
    for i in range(12):stroke(35+i*70,103,35+i*70,128,muted,2)
    for i in range(5):
        rect(32+i*159,140,151,115,['584738','3c514b'][i%2]);orbital(110+i*159,192,.21)
    rect(31,268,786,54,'905c3e');rect(31,336,786,107,'25483e')
    for j in range(150):
        h=6+26*abs(math.cos(j*.17)*math.sin(j*.83))+7*math.sin(j*.49)
        stroke(37+j*5.2,389-h,37+j*5.2,389+h,mint,3)
    x=33+stage(345,437)*782;stroke(x,103,x,450,copper,6);dot(x,106,11,copper)
    save('edit')
# Stylized equirectangular coastline and illuminated route.
polys=[
[(-168,67),(-144,71),(-126,69),(-110,73),(-83,68),(-63,58),(-57,50),(-69,44),(-81,29),(-93,28),(-88,16),(-77,9),(-87,10),(-105,21),(-118,33),(-124,51),(-142,59),(-165,55)],
[(-73,82),(-20,80),(-27,62),(-44,58),(-57,67)],
[(-79,10),(-62,10),(-53,2),(-35,-7),(-49,-26),(-57,-37),(-68,-54),(-74,-42),(-72,-18),(-81,-5)],
[(-17,15),(-13,31),(0,36),(27,31),(35,30),(44,13),(51,11),(42,-3),(34,-29),(20,-35),(11,-16),(9,3),(-7,5)],
[(-9,37),(-9,44),(2,49),(9,54),(7,60),(20,71),(36,68),(47,60),(76,73),(111,75),(147,67),(174,67),(179,54),(163,56),(141,48),(124,39),(121,24),(106,12),(104,1),(94,20),(82,22),(77,8),(68,23),(59,24),(53,18),(43,13),(35,28),(27,40),(12,44),(15,39),(5,43)],
[(113,-20),(127,-12),(140,-16),(144,-12),(152,-28),(141,-39),(129,-33),(115,-35)],
[(130,32),(138,36),(145,45),(142,36),(132,30)],[(-9,50),(0,50),(-4,58),(-8,56)],[(95,6),(117,0),(131,-6),(144,-5),(127,-11),(106,-6)],[(171,-35),(177,-40),(166,-47)]]
def geo(lon,lat):return (858+lon*4.3,287-lat*2.7)
start(1720,510,dark)
for poly in polys:
    c.new_path()
    for x,y in poly:c.line_to(*geo(x,y))
    c.close_path();paint('4c6972');c.fill()
for x in range(6,1720,9):stroke(x,0,x,510,dark,1.1)
for y in range(6,510,9):stroke(0,y,1720,y,dark,1.1)
atlas=a
for f in range(439,550):
    start(1720,510,dark);c.set_source_surface(atlas);c.paint()
    x0,y0=geo(13,52);x1,y1=geo(139.7,35.6)
    p=stage(459,503)
    dot(x0,y0,12,light);dot(x1,y1,10,copper)
    def curve(u):return x0+(x1-x0)*u,y0+(y1-y0)*u-99*math.sin(math.pi*u)
    for j in range(int(p*100)):
        stroke(*curve(j*.01),*curve((j+1)*.01),copper,7)
    dot(*curve(p),15,light)
    if p==1:
        dot(x1,y1,21+13*math.sin(f*.25),copper,4)
        rect(94,117,578,266,'f2e7d6');label(143,216,'İlk sipariş',61,ink,bold=True);label(137,339,'Tokyo',116,'7a431d','EB Garamond',True)
        dot(595,194,41,'274139');tick(595,194,True)
    save('map')
for i,(nation,price,button,clr) in enumerate([('Berlin','249 €','In den Warenkorb','253940'),('London','£ 219','Add to bag','372e2c'),('Tokyo','¥ 39,800','カートに入れる','163536')]):
    start(710,373,clr);orbital(161,170,.62)
    label(318,95,nation,60,light,bold=True);label(318,154,'Orbis',46,light,'EB Garamond');label(318,215,price,37,light)
    rect(316,253,349,69,'efe5d6');label(334,300,button,34,ink,'Noto Sans CJK JP' if i==2 else 'Lato',True);finish('shop'+str(i))
