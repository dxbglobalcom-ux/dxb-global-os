// The question the fast hand's face asks (Soru), one of the moments of moments.js. It answers nothing: every key and button goes to
// the caller as it was, and what could be seen when.
'use strict'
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
async function question({sentence,text,picture:shown,until,now,screen:[wide,high],number}){
 const said=sentences(sentence),at=Math.max(0,said.findIndex(s=>s.endsWith('?'))),file=sentence.match(FILE)
 const lead=said.slice(0,at).join(' '),rest=said.slice(at+1).join(' ')
 const drawing=file?picture(sheet(file[1].toUpperCase())+badge,'file',81):picture(ico[text?'chatAsks':'handAsks'],'file',81)
 const end=performance.now()+(until-now)*1000
 pane('question','<div class="confirm">'+drawing+'<div class="subject">'+(lead&&'<span>'+named(lead)+'</span>')+'<strong>'+plain(said[at])+'</strong>'+(rest&&'<span>'+named(rest)+'</span>')+'</div></div>'
  +(text||shown?'<div class="reading">'+(text?'<div class="text">'+plain(text)+'</div>':'')+(shown?'<div class="shown"><img></div>':'')+'</div>':'')
  +'<div class="lower"><div class="countdown"><div class="dial"><i></i><i></i></div><span></span></div>'
  +'<button class="answer no" tabindex="-1">'+words.no+' <kbd>Esc</kbd></button><button class="answer yes" tabindex="-1">'+words.yes+' <kbd></kbd></button></div>','prompt')
 const box=glass,yes=$('.yes',box),no=$('.no',box),left=$('.countdown span',box),reading=$('.reading',box),input=(...what)=>tell({input:what,n:number})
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
 // It stands there whole when its way in is over and its first picture is on the screen; and anew each time it gets the keyboard back.
 let ways=2
 const stands=()=>{if(!ways&&document.hasFocus())input('shown',performance.now()/1000,unread)}
 const way=()=>{ways--;stands()}
 holder.classList.add('unseen')
 box.addEventListener('animationend',function over(e){if(e.target===box){box.removeEventListener('animationend',over);way()}})
 const key=(e,isDown)=>input('key',KEYS[e.key]||e.key,isDown,e.timeStamp/1000,e.repeat)
 const button=(e,isDown)=>{if(e.button===0){const on=e.target.closest?.('.answer');input('button',isDown,e.timeStamp/1000,on===yes?'yes':on===no?'no':null)}}
 stay={
  focus:()=>stand('no'),
  seen(){holder.classList.remove('unseen');way()},
  up:()=>input('all_up',performance.now()/1000),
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
  onfocus:stands,
  onblur:()=>input('lost')}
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

