// Pieces of shader text used in more than one place.
export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
// A lamp is many times brighter than white, and a line of such light keeps stairs along its edge however finely it is drawn. So the room is drawn with its
// brightness folded into 0..1 (`press` is 1 for his eye, 0 for the mirrors), its edges are smoothed there, and then it is unfolded.
export const PRESS = 'uniform float press;vec3 pressed(vec3 c){return c/(1.+press*max(c.r,max(c.g,c.b)));}', OPENED = 'vec3 opened(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.13);}';
// The city, for any direction. The drawn circle runs 18 degrees up and 13 down; above it the sky goes on, below it the mist.
export const CITY = `${NOISE}
uniform sampler2D pano,mist;uniform float t;
vec3 city(vec3 d){
 float az=atan(d.x,-d.z)+.28798,flat_=max(length(d.xz),1e-4),e=d.y/flat_;
 float u1=fract(az/6.2831853+.5),u2=fract(u1+.5)-.5,u=fwidth(u1)<fwidth(u2)+1e-6?u1:u2;
 float v=1.-(864.-e*2607.59)/1464.;
 vec3 c=texture2D(pano,vec2(u,clamp(v,.004,.996))).rgb;
 float lum=dot(c,vec3(.3,.6,.1)),warm=clamp((c.r-c.b)*3.,0.,1.);
 float round_=dot(textureLod(pano,vec2(u,clamp(v,.02,.98)),4.5).rgb,vec3(.3,.6,.1)),glint=smoothstep(.06,.34,lum-round_)*step(e,.33);
 c*=1.+glint*(vn(vec2(u*5200.,v*470.)+vec2(t*.9,t*.35))-.42)*1.1; c+=c*glint*warm*1.2;
 // windows go dark and come on again, a few at a time; every so often light climbs the tall tower
 vec2 room=floor(vec2(u*16384./9.,v*1464./11.));float who=h1(room),when=t*.045+who*9.;c*=1.-glint*warm*.62*step(.72,h1(room+floor(when)))*smoothstep(0.,.06,fract(when))*smoothstep(1.,.94,fract(when));
 float bx=(u*16384.-8191.)/34.;if(abs(bx)<1.6&&e>-.06&&e<.335){float up=(e+.05)/.385,run=mod(t,38.)/6.2,wave=exp(-pow((up-run*1.25+.08)*9.,2.))+.55*exp(-pow((up-run*1.25+.42)*7.,2.))*step(run,1.6);c+=c*glint*wave*vec3(2.6,3.1,4.0)*(.45+1.1*h1(room*1.7+floor(t*9.)));}
 if(e>.27){vec3 top=(textureLod(pano,vec2(u-.011,.985),5.).rgb+textureLod(pano,vec2(u,.985),5.).rgb+textureLod(pano,vec2(u+.011,.985),5.).rgb)/3.;c=mix(c,top,smoothstep(.27,.325,e));c=mix(c,vec3(.0008,.006,.018),smoothstep(.3,2.2,e));
  vec2 q=vec2(az*90.,atan(e)*90.);vec2 g=floor(q);float s=h1(g);if(s>.965){vec2 w=fract(q)-.5-(vec2(h1(g+3.),h1(g+7.))-.5)*.7;c+=vec3(.8,.9,1.)*exp(-dot(w,w)*260.)*(s-.965)*9.*smoothstep(.3,.9,e)*(.7+.3*sin(t*1.7+s*900.));}}
 if(e<-.03){vec2 q=d.xz/max(-d.y,.02);
  vec3 a=texture2D(mist,q*.17+vec2(t*.0062,t*.0023)).rgb,b=texture2D(mist,q.yx*.071-vec2(t*.0034,-t*.0015)).rgb;
  float l=smoothstep(.022,.105,dot(a,vec3(.3,.6,.1))*.5+dot(b,vec3(.3,.6,.1))*.5),glow=max(a.r-a.g*.62,0.)*9.+max(b.r-b.g*.62,0.)*5.;
  vec3 m=mix(vec3(.022,.036,.056),vec3(.135,.165,.205),l)+vec3(1.,.55,.2)*glow*.5;
  float k=smoothstep(-.05,-.225,e);c=mix(c,m,max(smoothstep(-.165,-.228,e),k*l*.62));}
 return c;}`;
// Rounded rectangle: distance to its edge, negative inside.
export const BOX = `float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}`;
// How the lamps come on when he arrives: from the wall behind him round both sides to the front. `lamps` runs from 0 to 1.
export const LAMPS = `uniform float lamps;float lampAt(vec3 w){float a=abs(atan(w.x,w.z))*.31831;a*=a*a*.72;return smoothstep(a,a+.28,lamps);}`;
// What shiny things see. The room was looked at once from its middle and unrolled into one picture; the ray is first walked to the wall it meets, so
// it sits right everywhere. Where that picture is open (the glass) the city stands at its own, endless distance.
export const SEEN = `${LAMPS}uniform sampler2D env,pano;
vec4 roomAt(vec3 p,vec3 d,float lod){float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-81.;float s=a>1e-5?(-b+sqrt(max(b*b-a*c,0.)))/a:1e4,y=d.y>0.?(5.4-p.y)/max(d.y,1e-4):p.y/max(-d.y,1e-4);
 vec3 q=normalize(p+d*min(s,max(y,0.))-vec3(0.,1.7,0.));vec4 r=textureLod(env,vec2(atan(q.x,-q.z)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.1415927+.5),lod);r.rgb*=lamps;return r;}
vec3 outside(vec3 d,float lod){float e=d.y/max(length(d.xz),1e-4),v=1.-(864.-e*2607.59)/1464.;vec3 c=textureLod(pano,vec2(fract((atan(d.x,-d.z)+.28798)/6.2831853+.5),clamp(v,.01,.99)),lod).rgb;
 c=mix(c,vec3(.0008,.006,.018),smoothstep(.27,1.8,e));return mix(c,vec3(.050,.066,.088),smoothstep(-.13,-.24,e));}
vec3 seenAt(vec3 p,vec3 d,float lod){vec4 r=roomAt(p,d,lod);return r.rgb+max(1.-r.a,0.)*outside(d,lod+2.6);}`;
