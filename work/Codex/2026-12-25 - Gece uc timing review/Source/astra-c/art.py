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
start(1600,900,'eee5d2')
for x in range(20,1600,30):stroke(x,20,x,880,'d9d3c4',.8)
for y in range(20,900,30):stroke(20,y,1580,y,'d9d3c4',.8)
label(80,100,'01   /   FORM',25,amber,bold=True);label(80,192,'Orbis',96,ink,'EB Garamond');label(80,244,'TABLE LIGHT',23,ink)
for x,t in enumerate(['382f2a','a07142','d1b795']): dot(110+x*78,765,28,t)
orbital(766,397,1.29,True)
for x in [480,1055]:stroke(x,72,x,696,amber,1)
for y in [114,679,756]:stroke(423,y,1110,y,amber,1)
stroke(450,114,450,679,ink,2);label(361,408,'440',28,ink)
dot(1340,294,127,ink,2);dot(1340,294,60,ink,2);stroke(1160,294,1510,294,amber);stroke(1340,112,1340,455,amber)
label(1240,521,'PLAN   /   1 : 5',21,ink);label(1195,791,'ORB   •   01    /    A',24,ink)
finish('design')
for variant in [0,1]:
    start(1600,900,'11181f')
    rect(0,0,1600,84,'1d2935');label(55,56,'Orbis    /    Studio',36,light,bold=True);label(1200,54,'3D     •     PREVIEW',25,'a6dacd')
    for i in range(22):stroke(67,154+i*29,905,154+i*29,'27343e')
    for i in range(30):stroke(67+i*29,154,67+i*29,763,'27343e')
    orbital(488,420,1.17,False,['b5bfc2','e5a564'][variant])
    rect(974,84,626,816,'202d38');label(1044,205,'Orbis',84,light,'EB Garamond')
    label(1044,302,'FINISH',23,muted,bold=True);label(1044,359,['Satin nickel','Brushed brass'][variant],39,light)
    for i,t in enumerate(['acb6bd','d59356','443735']):
        dot(1091+i*113,456,37,t)
        if i==variant:dot(1091+i*113,456,46,light,4)
    label(1044,592,'WARMTH',23,muted,bold=True);label(1044,653,['3500 K','2700 K'][variant],38,light)
    stroke(1050,727,1516,727,'4b5864',8);stroke(1050,727,[1221,1405][variant],727,'ffbf75',8);dot([1221,1405][variant],727,17,light)
    finish('config'+str(variant))
for i,(locale,city,price,button,tone) in enumerate([('DE','Berlin','249 €','In den Warenkorb','213746'),('GB','London','£ 219','Add to bag','40342c'),('FR','Paris','249 €','Ajouter au panier','2b3b37')]):
    start(860,970,tone)
    label(58,78,city,48,light,bold=True);label(735,76,locale,31,'e8d1b1');stroke(58,122,802,122,'bca789',2)
    orbital(430,373,1.0);label(58,750,'Orbis',82,light,'EB Garamond');label(647,742,price,44,light)
    rect(58,805,744,99,'f1dfc4');label(112,870,button,44,ink,bold=True);label(720,870,'→',40,ink)
    finish('shop'+str(i))
start(1000,600,'111a22')
for i in range(22):
    x=74+28*(i%4);label(13,40+i*24,str(i+1),14,muted)
    for j in range(R.randint(3,8)):
        w=R.randint(22,87);rect(x,26+i*24,w,9,R.choice(['61a0ad','dd965c','c3cfd5','609784']));x+=w+12
finish('code')
start(640,360,'301b14')
orbital(320,157,.62)
dot(40,36,9,'ff4412');label(62,46,'REC',25,light,bold=True)
finish('camera')
