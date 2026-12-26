def upper_floors():
    import math as m, bpy
    # Studio. Keep central track clear for the forward travelling lens.
    box(0,16,12.7,13,.18,7.4,light)
    box(0,12,9.08,13,8,.12,light)
    box(0,12,9.76,1.9,1.9,1.25,gray)
    lamp(0,12,10.39,1.8)
    for side in (-1,1):
        x=side*5.2
        rod((x,10,9),(x,10,13.2),.052,black)
        box(x,10,9.22,1.5,.9,.16,dark)
        panel=box(x,10,13.3,1.65,.35,2.1,dark)
        panel.rotation_euler.z=side*.82
        face=box(x-side*.15,9.86,13.3,1.54,.06,1.97,white)
        face.rotation_euler.z=side*.82
        bot(side*7.7,11,9.1)
        for j in range(3):
            box(side*(8.4+j),14,9.57,.82,.87,.94,gray)
    label("FILM STUDIO",8.6,15,14.4,.74,white)
    for y in (6.6,7.4):rod((-4.5,y,9.12),(4.5,y,9.12),.05,black)
    # A film camera on a low tracking dolly, moving across the shot.
    for obj,z in [(box(0,7,9.34,1.2,1.2,.25,dark),9.34),
                  (box(0,7,10,.18,.18,1.3,black),10),
                  (box(0,7,10.78,.76,1,.65,black),10.78),
                  (box(0,7.67,10.78,.5,.38,.48,dark),10.78)]:
        for f,x in ((504,-3.3),(568,-1.2),(611,-3.5),(671,-3.9)):
            key(obj,f,loc=(x,7.67 if obj.location.y>7.5 else 7,z))
    for f,eye,target,lens in [
        (504,(-2.2,-4,9.78),(0,12,11.38),25),
        (542,(-2,1.3,13.9),(0,12,11.65),24),
        (576,(1.6,4.2,13.45),(0,12,11.4),25),
        (612,(1.8,6.35,11.98),(0,12,11.45),28),
        (648,(.78,7.68,11.52),(0,12,11.47),34),
        (671,(.33,8.05,11.48),(0,12,11.47),36)]:
        aim(f,eye,target,lens)
    # The lamp's silhouette becomes the order globe.
    origin=(0,12,21.5)
    box(0,12,18.3,4.2,3.8,.46,dark)
    rod((0,12,18.5),(0,12,19.5),.12,gold)
    ring(*origin,2.32,.064,gold)
    ball(*origin,1.95,blue)
    for z in (-1.35,-.73,0,.73,1.35):
        q=ring(0,12,21.5+z,m.sqrt(1.96**2-z*z),.024,white)
        q.rotation_euler.x=0
    for j in range(6):
        mer=ring(*origin,1.965,.021,white)
        for f,offset in ((672,0),(807,1.32)):
            key(mer,f,rot=(m.pi/2,0,j*m.pi/6+offset))
    # A single tracking marker traces the route east.
    pin=ball(0,0,0,.155,gold)
    for f,a in ((672,-1.22),(696,-.84),(720,-.39),(740,.08),(756,.54),(807,.54)):
        key(pin,f,loc=(1.87*m.sin(a),12-1.87*m.cos(a),22.28))
    for x,city in ((-8,'BERLIN'),(7.5,'TOKYO')):
        box(x,15,20.8,5.5,.3,3.25,dark)
        label(city,x,14.8,21.8,.75,white)
        ring(x-1.6,14.7,20.4,.6,.04,gold)
        ball(x-1.6,14.67,20.4,.31,white)
        label('ORBIS',x+.7,14.67,20.4,.56,white)
        bot(x,10,18.1)
        box(x,8.8,18.68,4,1.2,.97,gray)
    # Slide the order panel into frame after the pullback.
    for ob,yy,zz in [(box(4.5,11,22.58,4.5,.15,2.18,light),11,22.58),
                     (label('First order',4.5,10.88,23.14,.42,dark),10.88,23.14),
                     (label('Tokyo',4.5,10.88,22.47,.85,black),10.88,22.47),
                     (label('Orbis   /   39,800 JPY',4.5,10.88,21.83,.24,dark),10.88,21.83)]:
        for f,x in ((740,18),(757,4.5),(807,4.5)):
            key(ob,f,loc=(x,yy,zz))
    for f,eye,target,lens in [
        (672,(.91,1.4,21.54),(0,12,21.5),36),
        (714,(1.5,-2.5,22.7),(0,12,21.1),25),
        (742,(1.9,-3.5,22.83),(.78,12,21.1),24),
        (772,(2.25,.78,22.15),(2.02,12,21.66),29),
        (807,(2.4,2.54,22.05),(2.4,12,21.82),32)]:
        aim(f,eye,target,lens)
upper_floors()
