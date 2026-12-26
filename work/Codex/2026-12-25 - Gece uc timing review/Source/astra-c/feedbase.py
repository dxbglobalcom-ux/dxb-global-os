FH, X0, D0, D1 = 5.0, 17.0, 5.5, 24.0          # floor height, half width, floors begin behind an open shaft, depth
LEV = 20; Z = lambda n: n * FH                    # our building: 20 floors
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.014, .026, .060, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 1.0
# Architectural miniature: dark glass, bronze fins, illuminated reveals.
steel=mat('anodized',(.13,.15,.18),.23,metal=.72)
wood=mat('walnut',(.22,.098,.048),.49)
gold=mat('brass',(.72,.37,.11),.19,metal=.83)
ice=mat('ice',(.19,.51,1),emit=2.35)
flame=mat('flame',(1,.34,.06),emit=3.2)
line=mat('cove',(1,.59,.28),emit=3.7)
ribbon=mat('ribbon',(.88,.80,.62),emit=1.6)
wall=mat('umber',(.11,.072,.054),.6)
glazing=mat('tint',(.018,.038,.061),.18,metal=.56)
