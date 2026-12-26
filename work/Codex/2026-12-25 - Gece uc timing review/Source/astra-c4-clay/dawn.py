def dawn_sequence():
    import math as m, random
    # Bedroom: the windows open behind the actor, looking east.
    import bpy
    before=set(bpy.context.scene.objects)
    def dawncam(f,eye,target,lens):
        aim(f,(eye[0]+400,*eye[1:]),(target[0]+400,*target[1:]),lens)
    rng=random.Random(137)
    box(200,0,-.12,12,10,.2,gray)
    box(197.52,0,2,.16,9,4,gray)
    box(199.9,0,.33,4.2,3.3,.62,dark)
    box(199.9,0,.75,4.2,3.32,.29,white)
    box(197.76,0,1.15,.22,3.6,1.76,dark)
    for y in [-.79,.79]:
        box(198.35,y,1,.95,1.32,.22,light)
    box(200.9,0,1.11,2.4,3.45,.49,light)
    box(199.81,0,1.29,.34,3.5,.20,white)
    box(198.1,-2.16,.35,1,.8,.68,gray)
    box(198.1,-2.16,.73,1.05,.86,.10,dark)
    box(198.1,-2.16,.91,.16,.16,.26,light)
    box(198.2,2.7,2.35,1.9,.15,4.7,gray)
    sky=box(200,17,5,50,.1,18,blue)
    box(200,18,4,50,.1,22,white)
    key(sky,835,loc=(200,17,5));key(sky,856,loc=(200,17,24))
    for j in range(24):
        h=rng.uniform(1.7,5.3)
        box(193+j*.88,8+rng.uniform(0,3),h/2-1,.83,1,h,rng.choice([dark,gray,light]))
    for x in [199.15,201.65,204.15,206.65]:
        box(x,2.72,2.1,.06,.10,4.2,dark)
    torso=box(0,0,0,.36,.68,1.03,pink)
    head=ball(0,0,0,.32,pink)
    eye=box(0,0,0,.09,.31,.066,dark)
    ar=[]
    for y in [-.92,-.10]:
        ar.append((box(0,0,0,.17,.17,.60,pink),box(0,0,0,.155,.155,.57,pink),ball(0,0,0,.102,pink)))
    phone=box(0,0,0,.088,.25,.44,gold)
    def place(o,f,x,z,a,y=-.51):
        key(o,f,loc=(199.37+x,y,1.11+z),rot=(0,a,0))
    def unit(a):return m.sin(a),m.cos(a)
    for f,ang,el,fore in [(808,-84,100,84),(839,-84,100,84),(846,-82,100,78),(859,-16,171,60),(864,-14,172,54),(878,-15,153,31),(889,-15,153,31)]:
        a,b,c=map(m.radians,(ang,el,fore))
        x,z=unit(a)
        place(torso,f,.515*x,.515*z,a)
        place(head,f,1.36*x,1.36*z,a)
        place(eye,f,1.36*x+.29*m.cos(a),1.36*z-.29*m.sin(a)-.075,a)
        for k,(upper,lower,hand) in enumerate(ar):
            y=[-.92,-.10][k]
            q,r=unit(b if not k else b+.1)
            u,v=unit(c if not k else 1.65)
            sx,sz=.83*x,.83*z
            ex,ez=sx+.60*q,sz+.60*r
            hx,hz=ex+.57*u,ez+.57*v
            place(upper,f,(sx+ex)/2,(sz+ez)/2,b if not k else b+.1,y)
            place(lower,f,(ex+hx)/2,(ez+hz)/2,c if not k else 1.65,y)
            place(hand,f,hx,hz,0,y)
            if not k: place(phone,f,hx+.03,hz+.15,.1,y+.115)
    dawncam(808,(203.4,-5.65,2.96),(199.57,0,1.32),43)
    dawncam(845,(203.07,-5.26,2.80),(199.44,0,1.34),43)
    dawncam(860,(202.6,-5.22,2.66),(199.47,0,1.83),43)
    dawncam(889,(202.28,-4.68,2.56),(199.4,0,1.86),43)
    # Phone insert and simple title cards. Keep the delivery message readable.
    box(250,2,2,14,.2,12,light)
    box(250,0,2,2.1,.17,4.26,dark)
    box(250,-.1,2,1.99,.04,4.1,black)
    label("07:18",250,-.14,3.34,.4,white)
    box(250,-.15,2.02,1.87,.04,1.02,dark)
    box(249.24,-.19,2.32,.19,.04,.19,gold)
    label("DxB Technology Holding",250.12,-.20,2.32,.121,white)
    label("Your automations and",250,-.20,2.01,.161,white)
    label("websites are ready.",250,-.20,1.8,.161,white)
    for j in range(3):ball(248.84,.015,1.16+j*.45,.195,pink)
    thumb=box(251.26,0,1.27,.39,.42,1.69,pink)
    tip=ball(251.26,0,2.11,.195,pink)
    for f,x,z in [(890,251.26,1.27),(924,251.22,1.33),(975,251.25,1.31)]:
        key(thumb,f,loc=(x,0,z));key(tip,f,loc=(x,0,z+.84))
    dawncam(890,(250,-6.1,2.5),(250,0,2.5),46)
    dawncam(925,(250,-4.7,2.04),(250,0,2.04),48)
    dawncam(983,(250,-4.35,2.04),(250,0,2.04),48)
    box(300,4,2,36,.4,22,gray)
    box(300,0,-.11,35,20,.2,dark)
    for s,x,col in [('D',298.35,blue),('x',300,gold),('B',301.65,blue)]:
        t=label(s,x,0,2.37,2.5,col)
        if t and t.type=='FONT': t.data.extrude=.12
    for s,z,size,f in [('G L O B A L',1.03,.60,1000),('T E C H N O L O G Y   H O L D I N G',.43,.25,1014)]:
        t=label(s,300,0,z,size,white)
        if t:
            key(t,f,scale=(.0001,)*3);key(t,f+12,scale=(1,)*3)
    dawncam(984,(301.8,-10.7,2.1),(300,0,1.86),44)
    dawncam(1018,(300,-10.85,1.95),(300,0,1.85),47)
    dawncam(1079,(300,-10.9,1.88),(300,0,1.85),47)
    stage=bpy.data.objects.new('Dawn stage',None)
    bpy.context.scene.collection.objects.link(stage)
    for o in set(bpy.context.scene.objects)-before-{stage}:o.parent=stage
    stage.location.x=400
dawn_sequence()
