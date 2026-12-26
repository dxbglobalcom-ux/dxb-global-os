import sys,importlib.util,pathlib,time
def load(n,p):
    s=importlib.util.spec_from_file_location(n,p); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
R=pathlib.Path('/home/dxb/Videos/dxb-motion/nano-banana-3-trial'); M=R/'match'
sys.path.insert(0,str(R/'film'))
import gen as film
load('g2',R/'film/gen2.py')            # corrected prompts of the first set; its outputs exist, nothing is regenerated
clay=load('clay',R/'clay/gen.py')      # runner
SK='''- Reference 1 is a grey model of the shot. Take from it the camera and the architecture: camera height, angle, lens and horizon, the shape and size of the room or building, and where each person, robot and thing stands, what it is doing and how large it is in the frame. Keep all of that closely. Its flat colours are labels, not a look: light blue figures are humanoid robots, pink is the man, yellow is brass. Its smooth surfaces, colours, light and simplified shapes are not to be copied. Ignore any small word in its top left corner.
'''
MAP={'ref/office.png':'out/05-office.png','ref/man.png':'out/13-wake.png','ref/tower.png':'out/01-tower.png'}
P={}
for k,(refs,p) in film.P.items():
    P[k]=([MAP.get(r,r) for r in refs],p.replace(film.SK,SK).replace('a rough blocking sketch','a grey model of the shot').replace('crude placeholders','labels only'))
rd=lambda n:(R/'prompts'/n).read_text()
t=rd('tower.txt'); a=t.index('Create a new'); P['01-tower']=(['plan/01-tower.jpg'],'Using the attached reference:\n'+SK+'\n'+t[a:].replace('three tall double-height floors are brightly lit in warm white, and through the glass one sees real deep rooms with ceilings, desks and equipment.','three tall floors are lit and occupied, divided by dark slabs, seen as such floors look from several hundred metres away in a real night photograph: warm ceiling light spilling through dark glass, the rooms only partly legible, broken by mullions and reflections, each floor different.'))
o=rd('office.txt'); a=o.index('Create a real'); P['05-office']=(['plan/05-office.jpg'],'Using the attached reference:\n'+SK+'\n'+o[a:].replace('the right one a bright web shop page with a large product photograph','the right one a bright, clean web shop page: a photograph of a brass ring lamp on warm brown, the heading "Orbis", the price "249 €" and one dark green button').replace('a small lamp, a frosted glass globe inside a thin brass ring, switched on','a table lamp, switched on: an opal glass globe on a short slim stem in the centre of one upright ring of brushed brass, on a low round brass foot')+'\nOnly robots work here at night, no people. The curved ribs with light lines at the left are laminated wood and bronze.')
m=rd('man.txt'); a=m.index('Create a new'); P['13-wake']=(['plan/13-wake.jpg'],'Using the attached reference:\n'+SK+'\n'+m[a:].replace('of the same man in the same moment of the morning, now in the bedroom','of a man in his late thirties who has just woken up at a quarter past seven, in the bedroom').replace('He has just sat up,','Creased grey T-shirt, dark hair flattened on one side, two days of stubble, slightly puffy eyes, skin with pores and uneven tone. He has just sat up,'))
ph=clay.P['14-phone'][1]; P['14-phone']=(['plan/14-phone.jpg','out/13-wake.png'],ph.replace(clay.SK,SK+'The lettering on the phone in the model is only a note of the content.\n'))
lg=clay.P['15-logo'][1]; P['15-logo']=(['plan/15-logo.jpg'],lg)
P={k:(r,t.replace('sketch','model')) for k,(r,t) in P.items()}
clay.P.clear(); clay.P.update(P); clay.F=M
if __name__=='__main__':
    t0=time.time()
    if sys.argv[1:]: clay.stage(sys.argv[1:])
    else:
        clay.stage(['01-tower','05-office','13-wake','15-logo'])
        clay.stage(['09-lamp','03-entry','12-sleep','14-phone'])
        clay.stage(['06-robot','08-studio','10-globe'])
        clay.stage(['02-facade','04-design','07-screen','11-tokyo'])
    print('total',round(time.time()-t0),'s')
