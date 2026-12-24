// The drawing's own art, lifted from Astra's box.html as she drew it: the knot, the colours, the icons.

// Orthographic glass tubing. The closest point on each swept segment determines
// the surface normal. Studio reflections are sampled from a small normal map.
function crystal(N){
 const {sin,cos,sqrt,abs,min,max,PI}=Math, tau=2*PI;
 const canvas=typeof document==='undefined'?new OffscreenCanvas(N,N):document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d'), frame=ctx.createImageData(N,N), pix=new Uint32Array(frame.data.buffer),depth=new Float32Array(N*N);
 const M=256, map=new Float32Array(M*M*4);
 for(let j=0;j<M;j++)for(let i=0;i<M;i++){
   const x=i/127.5-1,y=j/127.5-1,z=sqrt(max(0,1-x*x-y*y)),X=2*x*z,Y=2*y*z,Z=z*z*2-1;
   let a=Y+.35*X+.18*Z,b=.73*X-.41*Y+.52*Z;
   const band=(n,w)=>max(0,1-abs(n)/w)**2;
   let k=(j*M+i)*4;
   let glint=band(a+.64,.17)+band(a+.4,.045)*.76+band(b-.64,.07)*.85+band(a-.81,.09)*.75;
   let haze=band(a+.58,.6)*.58+band(b+.54,.31)*.4+band(z-.16,.18)*.65;
   map[k]=glint*286+haze*152+band(z-.32,.042)*185;
   map[k+1]=.42+.45*z+.19*cos(18*z+2.5*x)+.22*band(z-.53,.19);
   map[k+2]=.23*x-.3*y+.18*sin(12*z)+.26*X;
   map[k+3]=band(b+.47,.27)*.45+band(a-.67,.18)*.64;
 }
 const scale=N/8.35;
 function draw(t){
   depth.fill(-1e3);pix.fill(0)
   let az=.36+.14*sin(t),ax=.39*sin(t+.55),ay=.35*cos(t-.21),
   sa=sin(ax),ca=cos(ax),sb=sin(ay),cb=cos(ay),sc=sin(az),cc=cos(az);
   let X,Y,Z;
   for(let l=0;l<=240;l++){
     let u=l*tau/240,x=1.38*sin(u)+1.98*sin(2*u),y=1.38*cos(u)-1.98*cos(2*u),z=-.99*sin(3*u),
       x1=x*cb+z*sb,z1=z*cb-x*sb,y1=y*ca-z1*sa;
     let A=(x1*cc-y1*sc)*scale+N/2,B=(x1*sc+y1*cc)*scale+N/2,C=(z1*ca+y*sa)*scale;
     if(l){
       let r=scale*.696,ir=1/r,
       dx=A-X,dy=B-Y,dz=C-Z,il=1/(dx*dx+dy*dy),s=dz*sqrt(il/(dx*dx+dy*dy+dz*dz)),
       left=max(0,(min(A,X)-r)|0),right=min(N-1,(max(A,X)+r)|0),top=max(0,(min(B,Y)-r)|0),bottom=min(N-1,(max(B,Y)+r)|0);
       let hue=.47+.48*cos(u*2+.6+.7*sin(t));
       for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
         let p=j*N+i;
         if(depth[p]>C+r+abs(dz))continue;
         let a=i-X,b=j-Y,f=(a*dx+b*dy)*il,da=a-f*dx,db=b-f*dy,q=r*r-da*da-db*db;
         if(q<=0)continue;
         f=min(1,max(0,f+s*sqrt(q)));da=a-dx*f;db=b-dy*f;
         q=r*r-da*da-db*db;if(q<=0)continue;
         let h=sqrt(q),d=h+Z+f*dz;if(d<depth[p])continue;depth[p]=d;
         let k=(((db*ir*127+127.5)|0)*256+((da*ir*127+127.5)|0))*4,
         g=map[k],v=map[k+1]*(.85+.22*d/scale),m=hue+map[k+2],c=map[k+3];
         let hot=max(0,min(1,(m-.48)*1.6)),ice=max(0,1-abs(m-.02)*2.1);
         let red=(83+hot*216+ice*14+c*80)*v+g,
         green=(17+ice*154+hot*45+c*118)*v+g*1.01,blue=(236-hot*31+ice*44+c*82)*v+g*1.16+24;
         pix[p]=(255<<24)|(min(255,blue)<<16)|(min(255,green)<<8)|min(255,red);
       }
     }
     X=A;Y=B;Z=C;
   }
   ctx.putImageData(frame,0,0);return canvas
 }
 return draw
}
const defs={
 pearl:['#ffffff','#efedff','#b3acfb','#7566c7','#34256c','#e4caff'],
 silver:['#fff','#e3e3ff','#928bd2','#58549b','#3e3974','#f3d9ff'],
 lilac:['#fffaff','#ffc9ff','#a18bff','#6044dd','#382198','#d68bff'],
 blue:['#fff','#b7edff','#729dff','#484cdf','#3426a9','#8889ff'],
 pink:['#fff','#ffcff5','#ff6fbe','#da296c','#8d134b','#ff91cc'],
 red:['#fff','#ffc0d0','#ff7287','#ee3457','#ac1344','#ff8298'],
 leaf:['#fff','#d4ffe2','#73eda5','#1ac273','#077943','#82fdb6'],
 shine:['#ffffff','#ffffffbb','#ffffff00'],
 shadow:['#35246500','#35246533','#352465b0'],
 frost:['#fff','#eff4ff','#c6d3ff','#8d88cb'],
 iris:['#efa7ff','#ffc1e6','#9b6bff','#4531df','#b6caff']
}
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute"><defs>'+Object.entries(defs).map(([k,arr])=>{
const stops=arr.map((c,i)=>'<stop offset="'+(i/(arr.length-1))+'" stop-color="'+c+'"/>').join('')
return '<linearGradient id="'+k+'" x1=".24" x2=".68" y2="1">'+stops+'</linearGradient><radialGradient id="r'+k+'" cx=".31" cy=".2" r=".87">'+stops+'</radialGradient>'
}).join('')+'</defs></svg>')
const url=c=>c[0]=='#'?c:'url(#'+c+')'
const path=(d,c,s,w=2)=>'<path d="'+d+'" fill="'+(c?url(c):'none')+'" '+(s?'stroke="'+url(s)+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"':'')+'/>'
const oval=(x,y,w,h,c,s='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+url(c)+'" '+(s?'stroke="'+url(s)+'" stroke-width="1.6"':'')+'/>'
const rect=(x,y,w,h,r,c,s='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+url(c)+'" '+(s?'stroke="'+url(s)+'" stroke-width="1.7"':'')+'/>'
const group=(tf,a)=>'<g transform="'+tf+'">'+a+'</g>'
const bevel=(d,c,s='pearl')=>group('translate(0 4)',path(d,'silver','#433081',3))+path(d,c,s,2)
const jewel=(c,d)=>oval(50,53,44,44,'silver')+oval(50,49,44,44,'r'+c,'frost')+oval(50,49,40,40,c,'#ffffffaa')+group('translate(0 3)',path(d,null,'#29104d65',12))+path(d,null,'pearl',11)+path(d,null,'#fff',8)+group('rotate(-19 40 27)',oval(41,25,26,13,'shine'))+path('M25 77Q46 96 75 78',null,'#ffffff80',2)
const starD='M49 4 C57 4 56 26 67 34 S97 40 96 49 C96 57 77 54 65 67 S56 94 49 94 S42 76 32 67 S4 56 4 49 S23 43 33 32 S42 4 49 4'
const ico={
 hand:group('rotate(-20 50 50)',bevel('M28 66L10 47C1 36 11 25 23 35L32 44V16C32 5 46 5 46 16V35V10C46 0 60 0 60 11V36V15C60 4 74 6 74 16V40V28C74 17 88 17 88 30V57C88 79 74 92 56 92Q35 91 28 66','rpearl','#ffffff')+path('M32 44Q51 46 53 60M46 35V14M60 35V13M74 39V23',null,'#51469e70',3)+path('M24 39L15 34M36 17V31M50 10V24M65 15V28M78 26V35',null,'#fff',3)+oval(45,68,17,13,'shine')),
 chat:group('rotate(7 52 50)',bevel('M72 75Q95 66 94 40C92 15 71 7 52 7C22 7 6 22 6 43C6 57 14 67 27 74L22 91Q21 96 30 92L51 79Q65 79 72 75','rblue','frost')+oval(46,27,30,16,'shine')+[29,50,71].map(x=>oval(x,46,6,6,'#fff')).join('')),
 astra:bevel(starD,'iris','#fff')+path('M49 5L49 49L9 48Q40 43 49 5','#ffffffbd')+path('M93 49L49 49L49 93Q58 54 93 49','#5c28bf9c')+path('M37 37L49 47L60 37L51 49L64 61L49 52L37 62L47 50','#fff'),
 fast:bevel('M56 6L14 56Q11 63 22 63H45L37 90Q36 99 46 92L87 41Q91 35 82 35H58L66 8Q66 0 56 6','rblue')+path('M56 13L24 54L49 38','#ffffffaa'),
 sol:oval(50,50,44,44,'rpink','pearl')+oval(40,28,21,12,'shine')+path('M10 55C-26 99 104 61 95 36',null,'pearl',7),
 luna:bevel('M61 7C33 4 8 23 8 51C8 78 29 94 53 93C73 92 88 80 93 62C81 72 62 71 51 58C39 43 43 19 61 7','rblue')+path('M47 15C22 23 14 45 20 64C25 40 32 26 47 15','#ffffffa8'),
 mic:rect(43,70,14,19,6,'silver')+rect(28,85,44,9,5,'pearl','#fff')+path('M16 43C16 88 84 88 84 43',null,'#3f2777',10)+path('M16 41C16 85 84 85 84 41',null,'pearl',9)+path('M16 41C16 85 84 85 84 41',null,'#fff9',3)+rect(27,4,46,61,23,'lilac','#fff')+rect(31,7,38,53,19,'iris')+rect(34,11,30,29,16,'shine')+[25,33,41].map(y=>path('M29 '+y+'h8m26 0h8',null,'#5928a4c9',3)).join('')+path('M35 21Q37 11 51 10',null,'#fff',3),
 done:jewel('leaf','M28 50L44 65L73 33'),
 fail:group('rotate(-9 50 50)',jewel('red','M50 28L50 53M50 70V71'))
}
// Hers was a sheet that says PDF, with the question's badge on it; the sheet now says what the file is, and the badge sits on
// the bubble and the hand too, for the questions that are about no file.
const badge=oval(80,76,19,19,'rlilac','frost')+path('M74 71C74 62 89 63 85 71C83 74 80 73 80 78M80 84v.2',null,'#fff',4)
const sheet=label=>group('rotate(-10 52 50)',bevel('M23 4H62L84 26V84Q84 94 73 94H23Q14 94 14 85V13Q14 4 23 4','frost')+path('M61 5L61 21Q61 30 70 30H83L83 26Z','#817bbc')+path('M62 4L62 19Q62 26 71 26H84Z','pearl','#fff',1.7)+path('M27 27H49M27 37H65M27 79H61',null,'#8383bb',4)+rect(6,47,79,27,7,'#ad1548')+rect(4,44,81,27,7,'red','#ffc2d1')+rect(7,46,75,12,6,'shine')+'<text x="45" y="64" text-anchor="middle" fill="white" font-size="'+(label.length>3?16:19)+'" font-family="Ubuntu Sans" font-weight="800" letter-spacing="'+(label.length>3?1:2)+'">'+label+'</text>')
const smaller=drawing=>group('translate(4 1) scale(.86)',drawing)
ico.chatAsks=smaller(ico.chat)+badge
ico.handAsks=smaller(ico.hand)+badge
const picture=(drawing,name,n)=>'<svg class="icon '+name+'" width="'+n+'" height="'+n+'" viewBox="0 0 100 100" aria-hidden="true">'+drawing+'</svg>'
const icon=(name,n=24)=>picture(ico[name],name,n)

// The knot turns once in 192 pictures, 12 to a row. They are computed in a thread of their own, once, and played by the compositor.
const ACROSS=12,DOWN=16
async function turningKnot(size){
 async function render(size,across,down){
  const sheet=new OffscreenCanvas(size*across,size*down),ctx=sheet.getContext('2d'),draw=crystal(size),count=across*down
  for(let i=0;i<count;i++)ctx.drawImage(draw(.40+Math.PI*2*i/count),i%across*size,Math.floor(i/across)*size)
  postMessage(await sheet.convertToBlob())
 }
 const url=URL.createObjectURL(new Blob([crystal.toString(),';(',render.toString(),')(',[size,ACROSS,DOWN].join(),')'],{type:'text/javascript'}))
 const thread=new Worker(url),strip=document.createElement('canvas')
 strip.width=size*ACROSS;strip.height=size*DOWN
 const {data}=await new Promise(done=>thread.onmessage=done)
 strip.getContext('2d').drawImage(await createImageBitmap(data),0,0)
 thread.terminate()
 URL.revokeObjectURL(url)
 return strip
}
