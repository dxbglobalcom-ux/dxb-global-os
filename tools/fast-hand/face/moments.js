// What one window of the fast hand's face shows. The process behind it (facewindows.py) calls `face`; the page answers with
// `tell`: how large the glass is, what was typed, pressed and chosen, and when it has gone. It decides nothing, and nothing in
// it moves for a state it was not told. What he does with the box or a question carries the number of that one (`n`).
'use strict'
const WORDS={
 tr:{empty:'Ne yapayım?',hold:'Basılı tut',release:'Bırak',listening:'Dinliyor',close:'Kapat',send:'Gönder',choose:'Model seç',to:'Kime',
  hand:'Hızlı El',session:'Oturuma ilet',working:'Çalışıyor',stop:'Durdur',seconds:n=>n+' sn',
  yes:'Evet',no:'Hayır',left:n=>n+' sn sonra Hayır',unread:'Sonuna kadar inin',unseen:'Resim açılamadı.'},
 en:{empty:'What shall I do?',hold:'Hold',release:'Release',listening:'Listening',close:'Close',send:'Send',choose:'Choose the model',to:'To whom',
  hand:'Fast Hand',session:'To a session',working:'Working',stop:'Stop',seconds:n=>n+' s',
  yes:'Yes',no:'No',left:n=>'No in '+n+' s',unread:'Scroll to the end',unseen:'The picture could not be opened.'}}
const BARS=40
const AGAIN_MS=60                   // a held key that is told to be up and is down again within this never came up: a busy desktop tells its repeats so (seen)
// Room for the shadow and for the way it comes, around the glass: above, right, below, left.
const ROOM={ask:[44,48,72,48],question:[52,48,72,48],closing:[36,48,72,48],working:[1,48,64,48]}
const WIDE=.44,TALL=.62,PICTURE=[.41,.54]     // of the screen: what a question shows is scrolled when it is higher; how large its picture is
const SIGN_FPS=30
const LIGHT=.62,DARK=.2             // how bright the ground is: white paper, a dark editor, and what lies between
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const tell=o=>console.log('face '+JSON.stringify(o))
const plain=t=>{const e=document.createElement('i');e.textContent=t;return e.innerHTML}

const aside=location.hash==='#aside'      // the window of the sign, where the knot is small
const sculpt=document.createElement('div')
sculpt.className='sculpt'
sculpt.innerHTML='<div class="turn"><div class="roll"><div class="window"><div class="strip"></div></div></div></div>'

// Models are called gpt-6.3-astra: the family has its icon, the number tells two of a family apart.
const FAMILY={terra:'fast',astra:'astra',sol:'sol',luna:'luna'}
function brain(name){
 const [,number,family]=name.match(/^gpt-([\d.]+)-(\w+)$/)||[]
 return icon(FAMILY[family]||'astra',23)+(family?family[0].toUpperCase()+family.slice(1)+' <small>'+number+'</small>':plain(name))
}

let words=WORDS.tr,holder=null,glass=null,stay=null,now=''

// --- the glass and its ground
function pane(kind,inside,extra=''){
 holder=document.createElement('div')
 holder.className='holder '+kind
 holder.innerHTML='<div class="glass '+extra+'"><div class="lens"></div><div class="bevel"></div><div class="inner"></div><div class="ray"></div>'+inside+'</div>'
 document.body.appendChild(holder)
 glass=$('.glass',holder)
 const place=$('.knot',glass)
 if(place)place.replaceWith(sculpt)
 const [top,,,left]=ROOM[now]
 holder.style.left=left+'px';holder.style.top=top+'px'
}
function size(){
 const [top,right,bottom,left]=ROOM[now],menu=$('.menu:not(.shut)',glass)
 return {glass:[glass.offsetWidth,glass.offsetHeight],room:[top,right,menu?Math.max(bottom,menu.offsetHeight+30):bottom,left]}
}
async function frost(ground){
 const picture=await createImageBitmap(await (await fetch(ground)).blob()),copy=document.createElement('canvas')
 const w=copy.width=picture.width,h=copy.height=picture.height,x=holder.offsetLeft,y=holder.offsetTop,W=glass.offsetWidth,H=glass.offsetHeight
 copy.getContext('2d').drawImage(picture,0,0)
 Object.assign(copy.style,{left:-x+'px',top:-y+'px',transformOrigin:(x+W/2)+'px '+(y+H/2)+'px',transform:'scale(1.036,1.105)'})
 const small=new OffscreenCanvas(24,8),c=small.getContext('2d')
 c.imageSmoothingQuality='high';c.drawImage(picture,x,y,W,H,0,0,24,8)
 const p=c.getImageData(0,0,24,8).data,bright=[]
 for(let i=0;i<p.length;i+=4)bright.push((.2126*p[i]+.7152*p[i+1]+.0722*p[i+2])/255)
 bright.sort((a,b)=>a-b)
 const mean=bright.reduce((a,b)=>a+b)/bright.length,light=mean>LIGHT,colour=!light&&mean>DARK
 glass.classList.toggle('light',light);glass.classList.toggle('colour',colour)
 // White letters stand on it: its brightest parts are held down to where they can be read.
 if(!light)glass.style.setProperty('--dim',Math.min(1,.6/(bright[Math.floor(bright.length*.9)]*(colour?.84:1.3)+.001)).toFixed(3))
 $('.lens',glass).replaceChildren(copy)
}

// The sign turns as long as the hand works. Its movements are the same, but all step together, 30 times a second: at its size
// nobody sees the difference, and it takes half the processor (measured).
function unhurried(){
 for(const {effect} of glass.getAnimations({subtree:true})){
  const {iterations,duration}=effect.getTiming()
  if(iterations===Infinity)effect.updateTiming({easing:'steps('+Math.round(duration*SIGN_FPS/1000)+')'})
 }
}

// --- Sor, Dinliyor
const knot='<div class="knot"></div>'
function ask({to,number}){
 const told=o=>tell({...o,n:number})
 const switches=to?'<div class="switch" role="group" aria-label="'+words.to+'">'+[['hand','hand',23],['session','chat',22]].map(([k,i,n])=>
  '<button data-to="'+k+'" aria-pressed="'+(k===to)+'">'+icon(i,n)+words[k]+'</button>').join('')+'</div>':''
 pane('ask','<div class="line">'+knot+'<div class="dictation"><div class="field"><div role="textbox" class="sentence" contenteditable="plaintext-only" spellcheck="false" data-empty="'+words.empty+'"></div><div class="caret"></div></div></div>'
  +'<button class="trigger" tabindex="-1">'+icon('mic',41)+'<span>F8</span><small>'+words.hold+'</small></button></div>'
  +'<div class="controls">'+switches+'<div class="brains" hidden><button class="model" aria-label="'+words.choose+'" aria-expanded="false"></button><div class="menu shut"><div class="models"></div><div class="levels"></div></div></div>'
  +'<button class="closeKey" tabindex="-1"><kbd>Esc</kbd> '+words.close+'</button><button class="send">'+words.send+' <span class="enter">↵</span></button></div>','askBox')
 const box=glass,text=$('.sentence',box),caret=$('.caret',box),select=$('.model',box),menu=$('.menu',box),kinds=all('.switch button',box),trigger=$('.trigger',box)
 let row=null,loud=[],held=false,up=0,sent=false,models=[],chosen=null
 const sentence=()=>text.innerText.replace(/\n$/,'')      // the field itself ends with an empty line
 function drawCaret(){
  const at=getSelection()
  caret.hidden=document.activeElement!==text||!at.rangeCount||!at.isCollapsed
  if(caret.hidden)return
  const field=$('.field',box).getBoundingClientRect(),r=at.getRangeAt(0).getClientRects()[0]||{left:field.left-4,top:field.top,height:field.height}
  const tall=parseFloat(getComputedStyle(text).fontSize)*1.08,scale=$('.field',box).offsetWidth/field.width    // the box may still be on its way
  Object.assign(caret.style,{left:(r.left-field.left)*scale+1+'px',top:(r.top-field.top+r.height/2)*scale-tall/2+'px',height:tall+'px',animation:'none'})
  caret.offsetWidth;caret.style.animation=''
 }
 function fit(){
  text.classList.remove('long')
  if(text.scrollHeight>105)text.classList.add('long')
  text.scrollTop=text.scrollHeight
  drawCaret()
 }
 function toTheEnd(){text.focus();const last=text.lastChild||text;getSelection().collapse(last,last.length||0)}
 // One line stands under the sentence: the level while he speaks, or what the caller has to say.
 function under(content){
  row?.remove();row=null
  if(content){row=document.createElement('div');row.className='voice';row.innerHTML=content;$('.dictation',box).appendChild(row)}
 }
 // `down`: null when the keyboard went while he held the key.
 function hold(down){
  clearTimeout(up)
  if(held===!!down||sent)return
  held=!!down;box.classList.toggle('held',down)
  $('small',trigger).textContent=held?words.release:words.hold
  if(down)toTheEnd()
  if(down||loud.length)under('')
  loud=[];sculpt.style.setProperty('--loud',0)
  told({speak:down})
 }
 function open(on){
  menu.classList.toggle('shut',!on);select.setAttribute('aria-expanded',on)
  if(on){tell({grown:true,...size()});$('.models [aria-pressed=true]',menu)?.focus()}
 }
 // The models, and under them how hard the chosen one can think.
 function showBrains(){
  const [name,level]=chosen,levels=models.find(m=>m.name===name)?.levels||[]
  $('.brains',box).hidden=false
  select.innerHTML=brain(name)+'<span class="how">'+plain(level)+'</span><span class="chev"></span>'
  $('.models',menu).innerHTML=models.map(m=>'<button data-model="'+plain(m.name)+'" aria-pressed="'+(m.name===name)+'">'+brain(m.name)+'</button>').join('')
  $('.levels',menu).innerHTML=levels.map(l=>'<button data-level="'+plain(l)+'" aria-pressed="'+(l===level)+'">'+plain(l)+'</button>').join('')
 }
 function choose(button){
  const {model,level}=button.dataset
  if(model){
   const levels=models.find(m=>m.name===model).levels
   chosen=[model,levels.includes(chosen[1])?chosen[1]:levels[0]]
  }else chosen=[chosen[0],level]
  showBrains();told({choose:chosen})
  if(level){open(false);toTheEnd()}else $('.levels [aria-pressed=true]',menu)?.focus()
 }
 const mark=(set,b)=>set.forEach(o=>o.setAttribute('aria-pressed',o===b))
 function done(what){if(sent)return;hold(null);sent=true;told(what)}
 const send=()=>{const words=sentence();if(words.trim())done({text:words})}
 menu.onclick=e=>{const button=e.target.closest('button');if(button)choose(button)}
 kinds.forEach(b=>b.onclick=()=>mark(kinds,b))
 select.onclick=()=>open(menu.classList.contains('shut'))
 $('.send',box).onclick=send
 $('.closeKey',box).onclick=()=>done({close:[]})
 // The button is held until the mouse lets go, wherever it is then. What the desktop itself lays over everything (the overview, the
 // lock) takes the mouse away and tells nobody that it lets go; a key calls it, so a key ends the holding too, and else the next move.
 let mouse=null
 const letGo=()=>{if(mouse!==null){mouse=null;hold(false)}}
 trigger.onpointerdown=e=>{if(e.button)return;e.preventDefault();mouse=e.pointerId;trigger.setPointerCapture(mouse);hold(true)}
 trigger.onpointermove=e=>{if(!(e.buttons&1))letGo()}
 trigger.onlostpointercapture=letGo
 box.onfocusout=e=>{if(!e.relatedTarget?.closest?.('.brains'))open(false)}
 text.oninput=fit
 text.onscroll=drawCaret
 stay={
  focus:toTheEnd,
  onselectionchange:drawCaret,
  onkeydown(e){
   if(sent)return e.preventDefault()
   letGo()
   const rows=menu.contains(e.target)?[...menu.children].map(r=>[...r.children]):null
   const group=rows?rows.find(r=>r.includes(e.target)):kinds.includes(e.target)?kinds:null
   const across=rows&&group===rows[0]?getComputedStyle(menu.firstChild).gridTemplateColumns.split(' ').length:1
   const step={ArrowRight:1,ArrowDown:across,ArrowLeft:-1,ArrowUp:-across}[e.key]
   if(e.key==='F8'){e.preventDefault();clearTimeout(up);if(!e.repeat)hold(true)}
   else if(e.key==='Escape'){e.preventDefault();if(menu.classList.contains('shut'))done({close:[]});else{open(false);toTheEnd()}}
   else if(e.key==='Enter'&&(e.target===text||kinds.includes(e.target))){e.preventDefault();if(!e.isComposing&&!e.repeat)send()}
   else if(group&&step){
    e.preventDefault()
    const at=group.indexOf(e.target)+step
    if(rows&&e.key==='ArrowUp'&&group===rows[1])$('.models [aria-pressed=true]',menu).focus()
    else if(rows&&e.key==='ArrowDown'&&(group===rows[1]||at>=group.length))$('.levels [aria-pressed=true]',menu)?.focus()
    else{const next=group[(at+group.length)%group.length];next.focus();if(group===kinds)next.click()}
   }
  },
  onkeyup(e){if(e.key==='F8')up=setTimeout(hold,AGAIN_MS,false)},
  onblur(){hold(null)},
  add({words:said}){
   const before=text.textContent.trimEnd()
   text.textContent=before+(before?' ':'')+said
   if(!before){text.classList.remove('arriving');text.offsetWidth;text.classList.add('arriving');text.onanimationend=()=>text.classList.remove('arriving')}
   under('');toTheEnd();fit()
  },
  say({line}){loud=[];under(plain(line))},
  brains(o){models=o.models;chosen=o.chosen;const at=menu.contains(document.activeElement);showBrains();if(at)$('.models [aria-pressed=true]',menu).focus()},
  // Forty bars, the newest at the right: what stands there is what the microphone heard.
  level({value}){
   if(!held)return
   if(!loud.length){loud=Array(BARS).fill(0);under(words.listening+'<div class="level">'+'<i></i>'.repeat(BARS)+'</div>')}
   loud=[...loud.slice(1),Math.max(0,Math.min(1,value))]
   all('.level i',row).forEach((bar,i)=>bar.style.transform='scaleY('+(.12+.88*loud[i])+')')
   sculpt.style.setProperty('--loud',loud.at(-1))
  }}
}

// --- Çalışıyor
function working({since,now,stop}){
 pane('working',knot+words.working+' <span class="time"></span>'+(stop&&'<span class="stop"><kbd>'+plain(stop)+'</kbd> '+words.stop+'</span>'),'message')
 const began=performance.now()-(now-since)*1000,time=$('.time',glass)
 const count=()=>time.textContent=words.seconds(Math.floor((performance.now()-began)/1000))
 count()
 const ticking=setInterval(count,200)
 stay={stop:()=>clearInterval(ticking)}
}

// --- Bitti, Yapamadı
function closing({text,good}){pane(good?'success':'failure',icon(good?'done':'fail',46)+'<span>'+plain(text)+'</span>','message');stay={}}

// --- what the process calls
const MOMENTS={ask,question,closing,working}
const face={
 /** Build a moment, unseen, and say how large it is. */
 async prepare(o){
  face.clear()
  words=WORDS[o.lang];now=o.moment
  await MOMENTS[now](o)
  if(now===o.moment&&glass)tell({ready:o.n,...size()})
 },
 /** Its window stands: `ground`, a picture of what lies beneath the window, or nothing when there is none. */
 async arrive({ground}){
  const mine=holder
  if(ground)try{await frost(ground)}catch{}
  if(mine!==holder)return
  holder.classList.add('here')
  stay.focus?.()
  if(aside)unhurried()
  requestAnimationFrame(()=>requestAnimationFrame(()=>tell({drawn:true})))
  new ResizeObserver(()=>{if(mine===holder)tell({grown:true,...size()})}).observe(glass)
 },
 /** Something new for the moment that stands: words, a line, a level, the seconds. */
 more(o){stay?.[o.what]?.(o)},
 /** Its first picture is on the screen. */
 seen(){stay?.seen?.()},
 leave(){
  if(!holder?.classList.contains('here')){face.clear();tell({left:true});return}
  const mine=holder
  stay.stop?.();mine.classList.replace('here','going')
  glass.addEventListener('animationend',e=>{if(e.target===e.currentTarget&&mine===holder){face.clear();requestAnimationFrame(()=>requestAnimationFrame(()=>tell({left:true})))}})
 },
 clear(){stay?.stop?.();holder?.remove();holder=glass=stay=null}
}
document.addEventListener('keydown',e=>stay?.onkeydown?.(e),true)
document.addEventListener('keyup',e=>stay?.onkeyup?.(e),true)
document.addEventListener('selectionchange',()=>stay?.onselectionchange?.())
window.addEventListener('pointerdown',e=>stay?.onpointerdown?.(e))
window.addEventListener('pointerup',e=>stay?.onpointerup?.(e))
window.addEventListener('blur',e=>stay?.onblur?.(e))
window.addEventListener('focus',e=>stay?.onfocus?.(e))
document.addEventListener('contextmenu',e=>e.preventDefault())
// A click on the glass itself leaves the keyboard where it is.
document.addEventListener('mousedown',e=>{if(!e.target.closest?.('button,.sentence'))e.preventDefault()})
turningKnot(aside?80:218).then(strip=>{$('.strip',sculpt).appendChild(strip);tell({up:true})})
