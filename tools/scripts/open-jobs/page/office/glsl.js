// Pieces of shader text used in more than one place.
export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}`;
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
 if(e>.27){vec3 top=textureLod(pano,vec2(u,.985),6.).rgb;c=mix(c,top,smoothstep(.27,.325,e));c=mix(c,vec3(.0008,.006,.018),smoothstep(.3,2.2,e));
  vec2 q=vec2(az*90.,atan(e)*90.);vec2 g=floor(q);float s=h1(g);if(s>.965){vec2 w=fract(q)-.5-(vec2(h1(g+3.),h1(g+7.))-.5)*.7;c+=vec3(.8,.9,1.)*exp(-dot(w,w)*260.)*(s-.965)*9.*smoothstep(.3,.9,e)*(.7+.3*sin(t*1.7+s*900.));}}
 if(e<-.03){vec2 q=d.xz/max(-d.y,.02);
  vec3 a=texture2D(mist,q*.17+vec2(t*.0032,t*.0012)).rgb,b=texture2D(mist,q.yx*.071-vec2(t*.0018,-t*.0008)).rgb;
  float l=smoothstep(.022,.105,dot(a,vec3(.3,.6,.1))*.5+dot(b,vec3(.3,.6,.1))*.5),glow=max(a.r-a.g*.62,0.)*9.+max(b.r-b.g*.62,0.)*5.;
  vec3 m=mix(vec3(.022,.036,.056),vec3(.135,.165,.205),l)+vec3(1.,.55,.2)*glow*.5;
  float k=smoothstep(-.05,-.225,e);c=mix(c,m,max(smoothstep(-.165,-.228,e),k*l*.62));}
 return c;}`;
// Rounded rectangle: distance to its edge, negative inside.
export const BOX = `float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}`;
// What the room looks like from its middle, unrolled into one picture. The ray is first walked to the wall it meets, so reflections sit right everywhere.
export const SEEN = `uniform sampler2D env;
vec3 inroom(vec3 p,vec3 d){float a=dot(d.xz,d.xz),b=dot(p.xz,d.xz),c=dot(p.xz,p.xz)-81.;float s=a>1e-5?(-b+sqrt(max(b*b-a*c,0.)))/a:1e4;
 float y=d.y>0.?(5.4-p.y)/max(d.y,1e-4):p.y/max(-d.y,1e-4);return p+d*min(s,max(y,0.))-vec3(0.,1.7,0.);}
vec3 seenAt(vec3 d,float lod){d=normalize(d);return textureLod(env,vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5),lod).rgb;}`;
