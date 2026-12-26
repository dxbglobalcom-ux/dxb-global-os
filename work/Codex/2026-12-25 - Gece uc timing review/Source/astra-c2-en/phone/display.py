import cairo as ca, json, math
from pathlib import Path
w,h=1320,2692
surface=ca.ImageSurface(ca.FORMAT_ARGB32,w,h);c=ca.Context(surface)
def rgb(code):return tuple(int(code[i:i+2],16)/255 for i in [0,2,4])
def fill(code,opacity=1):c.set_source_rgba(*rgb(code),opacity)
def rounded(x,y,width,height,r):
    c.new_path()
    for i,(cx,cy) in enumerate([(x+width-r,y+r),(x+width-r,y+height-r),(x+r,y+height-r),(x+r,y+r)]):
        c.arc(cx,cy,r,(i-1)*math.pi/2,i*math.pi/2)
    c.close_path()
def pathtext(text,x,y,size,colour,bold=False,center=False,font='Lato',limit=1250):
    c.select_font_face(font,0,int(bold));c.set_font_size(size)
    while c.text_extents(text).width>limit:size-=1;c.set_font_size(size)
    if center:x-=c.text_extents(text).x_advance/2
    print(text,'size',size,'extent',c.text_extents(text).width)
    c.new_path();fill(colour);c.move_to(x,y);c.show_text(text);c.new_path()
def gradient(x,y,x1,y1,stops):
    g=ca.LinearGradient(x,y,x1,y1)
    for u,t in stops:g.add_color_stop_rgb(u,*rgb(t))
    c.set_source(g)
def circle(x,y,r,col):
    c.new_path();c.arc(x,y,r,0,math.tau);fill(col);c.fill()
gradient(0,0,1100,2600,[(0,'252a30'),(.48,'111721'),(1,'30251f')]);c.paint()
for i in range(4):
    c.new_path();c.move_to(0,610+112*i);c.curve_to(190,1000+i*65,990+i*61,765+i*298,1320,1470+167*i)
    c.line_to(1320,2692);c.line_to(0,2692);c.close_path()
    gradient(320,800+i*120,720,1750+i*140,[(0,'8e5533'),(.16,'553729'),(.36,'201d20'),(1,'0d141c')]);c.fill_preserve()
    fill('f3b577',.38);c.set_line_width(3);c.stroke()
for i in range(3):
    c.move_to(-100,2460+i*110);c.curve_to(450,1790+83*i,938,2387-85*i,1358,1665+154*i);c.line_to(1320,2692);c.line_to(0,2692);c.close_path()
    gradient(800,1920+i*80,1010,2670,[(0,'d39662'),(.19,'9c5935'),(.33,'613e31'),(.9,'181e25')]);c.fill_preserve()
    fill('df9360',.62);c.set_line_width(4);c.stroke()
ivory='fff9ed'
# The sender and message are live vector text drawn from the CEO's supplied English translation.
rounded(448,40,424,97,51);fill('040609');c.fill();circle(805,89,29,'141c27');circle(805,89,18,'090d12')
for i in range(4):
    rounded(979+19*i,111-13-i*9,13,13+i*9,5);fill(ivory);c.fill()
rounded(1091,68,96,44,12);fill(ivory);c.set_line_width(5);c.stroke();rounded(1098,75,72,30,7);fill(ivory);c.fill();rounded(1192,79,6,20,3);fill(ivory);c.fill()
c.arc(660,231,20,math.pi,math.tau);fill(ivory);c.set_line_width(8);c.stroke();rounded(631,230,58,48,8);fill(ivory);c.fill()
pathtext('07:18',660,610,296,ivory,False,True,'Lato Light')
rounded(43,1028,1234,653,81);fill('000000',.24);c.fill()
rounded(43,1018,1234,653,81)
gradient(322,1018,605,1680,[(0,'282930'),(.85,'141c26')]);c.fill_preserve();fill('f6c699',.36);c.set_line_width(3);c.stroke()
circle(182,1163,90,'11161f')
c.arc(182,1163,89,0,math.tau);fill('ecaf74');c.set_line_width(4);c.stroke()
for d in json.load(open('../../dxb-logo-cam/mark.json')):
    if d['kind'].endswith('core'):continue
    c.new_path();c.set_fill_rule(ca.FILL_RULE_EVEN_ODD)
    for loop in [d['ext']]+d['holes']:
        for k,(x,y) in enumerate(loop):(c.move_to if k==0 else c.line_to)(182+5.73*x,1163-5.73*y)
        c.close_path()
    fill('ffad65' if d['kind']=='x' else 'b5d8ff');c.fill()
pathtext('DxB Technology Holding',305,1194,85,'ffca95',True,False,limit=910)
fill('efb886',.25);c.rectangle(117,1294,1086,3);c.fill()
pathtext('Your automations and',115,1440,109,ivory,False,False,limit=1100)
pathtext('websites are ready.',115,1578,109,ivory,False,False,limit=1100)
rounded(449,2620,422,13,7);fill(ivory);c.fill()
surface.write_to_png('art/message.png')
