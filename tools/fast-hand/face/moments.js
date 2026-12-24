// What one window of the fast hand's face shows. The process behind it (facewindows.py) calls `face`; the page answers with
// `tell`: how large the glass is, what was typed, pressed and chosen, and when it has gone. It decides nothing, and nothing in
// it moves for a state it was not told.
'use strict'
const WORDS={
 tr:{empty:'Ne yapayım?',hold:'Basılı tut',release:'Bırak',listening:'Dinliyor',close:'Kapat',send:'Gönder',choose:'Model seç',to:'Kime',
  hand:'Hızlı El',session:'Oturuma ilet',working:'Çalışıyor',stop:'Durdur',seconds:n=>n+' sn',
  yes:'Evet',no:'Hayır',left:n=>n+' sn sonra Hayır',unread:'Sonuna kadar inin',unseen:'Resim açılamadı.'},
 en:{empty:'What shall I do?',hold:'Hold',release:'Release',listening:'Listening',close:'Close',send:'Send',choose:'Choose the model',to:'To whom',
  hand:'Fast Hand',session:'To a session',working:'Working',stop:'Stop',seconds:n=>n+' s',
  yes:'Yes',no:'No',left:n=>'No in '+n+' s',unread:'Scroll to the end',unseen:'The picture could not be opened.'}}
const BARS=40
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
function ask({to}){
 const switches=to?'<div class="switch" role="group" aria-label="'+words.to+'">'+[['hand','hand',23],['session','chat',22]].map(([k,i,n])=>
  '<button data-to="'+k+'" aria-pressed="'+(k===to)+'">'+icon(i,n)+words[k]+'</button>').join('')+'</div>':''
 pane('ask','<div class="line">'+knot+'<div class="dictation"><div class="field"><div role="textbox" class="sentence" contenteditable="plaintext-only" spellcheck="false" data-empty="'+words.empty+'"></div><div class="caret"></div></div></div>'
  +'<button class="trigger" tabindex="-1">'+icon('mic',41)+'<span>F8</span><small>'+words.hold+'</small></button></div>'
  +'<div class="controls">'+switches+'<div class="brains" hidden><button class="model" aria-label="'+words.choose+'" aria-expanded="false"></button><div class="menu shut"><div class="models"></div><div class="levels"></div></div></div>'
  +'<button class="closeKey" tabindex="-1"><kbd>Esc</kbd> '+words.close+'</button><button class="send">'+words.send+' <span class="enter">↵</span></button></div>','askBox')
 const box=glass,text=$('.sentence',box),caret=$('.caret',box),select=$('.model',box),menu=$('.menu',box),kinds=all('.switch button',box),trigger=$('.trigger',box)
 let row=null,loud=[],held=false,sent=false,models=[],chosen=null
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
  if(held===!!down||sent)return
  held=!!down;box.classList.toggle('held',down)
  $('small',trigger).textContent=held?words.release:words.hold
  if(down)toTheEnd()
  if(down||loud.length)under('')
  loud=[];sculpt.style.setProperty('--loud',0)
  tell({speak:down})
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
  showBrains();tell({choose:chosen})
  if(level){open(false);toTheEnd()}else $('.levels [aria-pressed=true]',menu)?.focus()
 }
 const mark=(set,b)=>set.forEach(o=>o.setAttribute('aria-pressed',o===b))
 function done(what){if(sent)return;hold(null);sent=true;tell(what)}
 const send=()=>{const words=sentence();if(words.trim())done({text:words})}
 menu.onclick=e=>{const button=e.target.closest('button');if(button)choose(button)}
 kinds.forEach(b=>b.onclick=()=>mark(kinds,b))
 select.onclick=()=>open(menu.classList.contains('shut'))
 $('.send',box).onclick=send
 $('.closeKey',box).onclick=()=>done({close:[]})
 trigger.onpointerdown=e=>{e.preventDefault();hold(true)}
 box.onfocusout=e=>{if(!e.relatedTarget?.closest?.('.brains'))open(false)}
 text.oninput=fit
 text.onscroll=drawCaret
 stay={
  focus:toTheEnd,
  onselectionchange:drawCaret,
  onkeydown(e){
   if(sent)return e.preventDefault()
   const rows=menu.contains(e.target)?[...menu.children].map(r=>[...r.children]):null
   const group=rows?rows.find(r=>r.includes(e.target)):kinds.includes(e.target)?kinds:null
   const across=rows&&group===rows[0]?getComputedStyle(menu.firstChild).gridTemplateColumns.split(' ').length:1
   const step={ArrowRight:1,ArrowDown:across,ArrowLeft:-1,ArrowUp:-across}[e.key]
   if(e.key==='F8'){e.preventDefault();if(!e.repeat)hold(true)}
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
  onkeyup(e){if(e.key==='F8')hold(false)},
  onpointerup(){hold(false)},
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

// --- Soru
function sentences(text){
 const found=[];let from=0,quoted=false
 for(let i=0;i<text.length;i++){
  if('“”"'.includes(text[i]))quoted=text[i]==='"'?!quoted:text[i]==='“'
  if(!quoted&&'.?!'.includes(text[i])&&/^\s|^$/.test(text.slice(i+1,i+2))){found.push(text.slice(from,i+1).trim());from=i+1}
 }
 return [...found,text.slice(from).trim()].filter(Boolean)
}
const FILE=/[^\s“”"\/]+\.([A-Za-z0-9]{2,4})(?![A-Za-z0-9])/
const named=t=>plain(t).replace(new RegExp(FILE,'g'),'<b>$&</b>')
const KEYS={Enter:'return',' ':'space',Tab:'tab',Escape:'escape',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}
// It answers nothing: every key and button goes to the caller as it was, and what could be seen when.
async function question({sentence,text,picture:shown,until,now,screen:[wide,high]}){
 const said=sentences(sentence),at=Math.max(0,said.findIndex(s=>s.endsWith('?'))),file=sentence.match(FILE)
 const lead=said.slice(0,at).join(' '),rest=said.slice(at+1).join(' ')
 const drawing=file?picture(sheet(file[1].toUpperCase())+badge,'file',81):picture(ico[text?'chatAsks':'handAsks'],'file',81)
 const end=performance.now()+(until-now)*1000
 pane('question','<div class="confirm">'+drawing+'<div class="subject">'+(lead&&'<span>'+named(lead)+'</span>')+'<strong>'+plain(said[at])+'</strong>'+(rest&&'<span>'+named(rest)+'</span>')+'</div></div>'
  +(text||shown?'<div class="reading">'+(text?'<div class="text">'+plain(text)+'</div>':'')+(shown?'<div class="shown"><img></div>':'')+'</div>':'')
  +'<div class="lower"><div class="countdown"><div class="dial"><i></i><i></i></div><span></span></div>'
  +'<button class="answer no" tabindex="-1">'+words.no+' <kbd>Esc</kbd></button><button class="answer yes" tabindex="-1">'+words.yes+' <kbd></kbd></button></div>','prompt')
 const box=glass,yes=$('.yes',box),no=$('.no',box),left=$('.countdown span',box),reading=$('.reading',box),input=(...what)=>tell({input:what})
 if(sentence.length>150||reading)holder.classList.add('long')
 box.style.maxWidth=Math.round(WIDE*wide)+'px'
 let unread=false,lost=false
 box.style.setProperty('--left',(end-performance.now())/1000+'s')
 const tick=()=>{const n=Math.ceil((end-performance.now())/1000);left.textContent=n>0?(unread&&!lost?words.unread+' · ':'')+words.left(n):words.no}
 const ticking=setInterval(tick,100)
 tick()
 function stand(on){
  for(const b of [yes,no])b.classList.toggle('stands',b===(on==='yes'?yes:no))
  $('kbd',yes).innerHTML=unread?'↓':on==='yes'?'<span class="enter">↵</span>':'Tab';(on==='yes'?yes:no).focus({preventScroll:true})
 }
 function reached(){
  if(unread&&!lost&&reading.scrollTop+reading.clientHeight>=reading.scrollHeight-2){
   unread=false;box.classList.remove('unread');stand(yes.classList.contains('stands')?'yes':'no');input('end_seen')
  }
 }
 // It stands there whole when its way in is over and its first picture is on the screen.
 let ways=2
 const stands=e=>{if((!e||e.target===box)&&--ways===0)input('shown',performance.now()/1000,unread)}
 box.addEventListener('animationend',stands,{once:true})
 const down=new Set(),key=(e,isDown)=>{
  const name=KEYS[e.key]||e.key
  isDown?down.add(name):down.delete(name)
  input('key',name,isDown,e.timeStamp/1000,e.repeat)
 }
 const button=(e,isDown)=>{if(e.button===0){const on=e.target.closest?.('.answer');input('button',isDown,e.timeStamp/1000,on===yes?'yes':on===no?'no':null)}}
 stay={
  focus:()=>stand('no'),
  seen:()=>stands(),
  stop:()=>clearInterval(ticking),
  stand:o=>stand(o.on),
  onkeydown(e){
   const by={PageDown:.9,PageUp:-.9,End:99,Home:-99}[e.key]
   if(by&&reading)reading.scrollBy({top:by*reading.clientHeight})
   e.preventDefault();key(e,true)
  },
  onkeyup:e=>key(e,false),
  onpointerdown:e=>button(e,true),
  onpointerup:e=>button(e,false),
  // The keyboard has gone: what he lets go of now, nobody tells.
  onblur(e){for(const name of down)input('key',name,false,e.timeStamp/1000);down.clear()}}
 if(!reading)return
 if(shown){
  const img=$('img',box)
  img.src='file://'+encodeURI(shown).replace(/[?#]/g,encodeURIComponent)
  try{await new Promise((come,fail)=>{img.onload=come;img.onerror=fail})}catch{lost=true;$('.shown',box).classList.add('lost');$('.shown',box).textContent=words.unseen}
  if(!lost){
   const fits=Math.min(1,PICTURE[0]*wide/img.naturalWidth,PICTURE[1]*high/img.naturalHeight)
   img.style.width=Math.round(img.naturalWidth*fits)+'px'
   if(fits<1){img.classList.add('smaller');img.onclick=()=>{img.classList.toggle('whole');reading.scrollLeft=(reading.scrollWidth-reading.clientWidth)/2}}
  }
 }
 reading.style.maxHeight=Math.round(TALL*high)+'px'
 unread=lost||reading.scrollHeight>reading.clientHeight+2
 box.classList.toggle('unread',unread)
 reading.onscroll=reached
}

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
document.addEventListener('contextmenu',e=>e.preventDefault())
// A click on the glass itself leaves the keyboard where it is.
document.addEventListener('mousedown',e=>{if(!e.target.closest?.('button,.sentence'))e.preventDefault()})
turningKnot(aside?80:218).then(strip=>{$('.strip',sculpt).appendChild(strip);tell({up:true})})
