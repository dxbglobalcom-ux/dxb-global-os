exec((P/'feedbase.py').read_text())
exec((P/'studio.py').read_text())
for o in C.objects:
    if o.type=='MESH' and (o.location.z<49 or (o.parent is not None or o.name in ['slab','floor','lintels'])):o.hide_render=True
lamp('AREA',(1,6.91,z+3.46),200,WARM,2,(0,8.87,z+1.7),False)
lamp('AREA',(-1,9.43,z+2.6),190,WARM,4,(0,12.25,z+2.15),False)
