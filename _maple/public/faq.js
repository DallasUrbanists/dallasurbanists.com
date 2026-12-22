import {linkButton,pageURL} from './sharing.js'
import {addClose,followHeading,pinned,returnMotion} from './library-accordion.js'
const $=s=>document.querySelector(s)
const es=document.documentElement.lang==='es'
const input=$('#question-search'),clear=$('#reset-faq')
const menu=$('#faq-topics'),nav=$('#faq-nav')
const expanded=()=>menu.getAttribute('aria-expanded')==='true'
function closeTopics(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>{
 if(expanded())return closeTopics()
 menu.setAttribute('aria-expanded','true')
 nav.scrollTop=0
 if(nav.getBoundingClientRect().bottom>innerHeight)$('#questions').scrollIntoView({block:'start'})
}
nav.addEventListener('click',closeTopics)
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
 if(expanded()&&!menu.contains(e.target)&&!nav.contains(e.target))closeTopics()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded()){
  closeTopics()
  menu.focus({preventScroll:true})
 }
})
const groups=[...document.querySelectorAll('.faq-group')]
const answers=[...document.querySelectorAll('details.answer')]
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'').toLowerCase()
 .replace(/(\d),(\d{3})/g,'$1$2').replace(/(\d)(mph)/g,'$1 $2')
const words=s=>normalize(s).match(/[\p{L}\d]+/gu)||[]
// Match complete words so that "bus" cannot match "business" or "busiest".
const synonyms=[
 'bus buses autobus autobuses transit dart', 'bike bikes bicycle bicycles cyclist cyclists cycling bicicleta bicicletas bici ciclista ciclistas ciclovia ciclovias',
 'pedestrian pedestrians peaton peatones', 'sidewalk sidewalks banqueta banquetas acera aceras',
 'crossing crossings crosswalk crosswalks cruce cruces', 'traffic trafico transito',
 'speed speeds speeding velocidad velocidades', 'crash crashes accident accidents choque choques accidente accidentes',
 'injury injuries lesion lesiones', 'lane lanes carril carriles', 'driveway driveways entrada entradas',
 'shop shops business businesses merchant merchants negocio negocios comercio comercios tienda tiendas',
 'death deaths fatalities fatality fatal fallecidos muerte muertes', 'delay delays delayed retraso retrasos demora demoras',
 'parking estacionamiento estacionamientos aparcamiento', 'school schools escolar escuela escuelas',
 'simulation simulations model models simulacion simulaciones modelo modelos', 'funding grant budget funds fondos financiamiento dinero presupuesto',
 'ambulance ambulances ambulancia ambulancias', 'fire firefighter firefighters bombero bomberos',
 'participate participo participar participacion opinar opinion comento', 'construction construccion obras obra',
 'cost costs costar costo costos cuesta', 'wheelchair wheelchairs discapacidad', 'approved approve approval aprobada aprobado aprobacion',
 'two dos 2', 'three tres 3', 'four cuatro 4', 'five cinco 5','seven siete 7','eight ocho 8',
 'left izquierda', 'turn turns turning giro giros girar','time times tiempo tiempos','plan plans plano planos','redesign redesigning redistribucion rediseno'
]
const canonical=new Map()
for(const group of synonyms){
 const list=group.split(' ')
 for(const word of list)canonical.set(word,list[0])
}
const key=word=>canonical.get(word)||word
const omit=new Set(words('a about also an and any are as at be by can could did do does for from how i in is it my of on or our that there these this those to us we what when where which who why will with would going get you your al a como con cual cuando de del deben puedo puede pueden sobre voy va van son si sus donde el en es esta hay la las los me mi o para por que se su un una y'))
const dictionary=answers.map(a=>new Set(words([
 a.closest('.faq-group').querySelector('h2').textContent,a.querySelector('summary').textContent,
 a.dataset.tags,...[...a.querySelectorAll('.faq-short,.cityanswer p:last-child,.filmanswer p:last-child')].map(el=>el.textContent)
].join(' ')).flatMap(w=>[w,key(w)])))
function filter(){
 const q=input.value.trim(), all=words(q)
 const useful=all.filter(word=>!omit.has(word))
 const terms=[...new Set((useful.length?useful:all).map(key))]
 let n=0
 answers.forEach((a,i)=>{
  a.hidden=!terms.every(w=>dictionary[i].has(w)||(
   !canonical.has(w)&&w.length>=4&&!/\d/.test(w)&&[...dictionary[i]].some(v=>v.startsWith(w))))
  if(!a.hidden)n++
  if(a.hidden){
   if(a===desired||a.open){
    revision++
    headingScroll?.stop()
    desired=null
    transition?.cancel()
    a.open=false
   }
   closeClip(a)
   pause(a)
  }
 })
 groups.forEach(group=>group.hidden=!group.querySelector('.answer:not([hidden])'))
 $('#no-answers').hidden=n>0
 $('.faq-search [role=status]').textContent=n+' / '+answers.length
 clear.hidden=!q
 menu.hidden=!!q
 $('.faqtools nav').hidden=!!q
 $('.faq-shortcuts').hidden=!!q
}
function reset(){
 input.value=''
 filter()
}
function clearHash(){
 if(location.hash)history.replaceState(history.state,'',location.pathname)
}
function top(){
 const results=$('.faqresults')
 const head=matchMedia('(max-width: 880px)').matches?$('#questions').getBoundingClientRect().height:0
 if((head&&input.value.trim())||results.getBoundingClientRect().top<head)results.scrollIntoView({block:'start'})
}
$('.faq-search').hidden=false
clear.onclick=()=>{clearHash();reset();top();input.focus({preventScroll:true})}
input.oninput=()=>{clearHash();filter();top()}
input.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing||!input.value.trim())return
 e.preventDefault()
 const first=$('.answer:not([hidden]) > summary')||$('#search-more')
 first.focus({preventScroll:true})
 first.scrollIntoView({block:'start'})
})
$('#search-more').onclick=()=>{$('#lookup').value=input.value;$('#find').click()}
// Native grouping also keeps the FAQ exclusive before scripts load. Close
// the previous panel before expanding another, including across topic groups.
let desired=null,transition,headingScroll,revision=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
async function fold(a,opening,returning=false){
 const from=a.getBoundingClientRect().height
 transition?.cancel()
 const summary=a.querySelector('summary')
 if(opening){
  a.open=true
  addClose(a,()=>{
   if(desired===a)selectAnswer(null,false,summary)
  })
 }else{
  pause(a)
  if(activeClip?.answer===a)activeClip.player.pause()
 }
 const target=opening?a.getBoundingClientRect().height:summary.offsetHeight+1
 if(!reduced.matches&&a.animate&&!a.hidden&&Math.abs(target-from)>2){
  const animation=a.animate([{height:from+'px'},{height:target+'px'}],
   returning?returnMotion:{duration:opening?245:190,easing:'cubic-bezier(.22,.7,.25,1)'})
  transition=animation
  a.setAttribute('data-folding','')
  try{await animation.finished}catch{return}
  finally{
   if(transition===animation){
    transition=null
    a.removeAttribute('data-folding')
   }
  }
 }
 if(!opening)a.open=false
}
async function selectAnswer(next,jump=false,returnTo=null){
 const token=++revision
 desired=next
 const current=$('details.answer[open]')
 headingScroll?.stop()
 const summary=returnTo||next?.querySelector('summary')
 headingScroll=summary&&followHeading(summary,$('#questions'),!!returnTo)
 if(current&&current!==next)await fold(current,false,!!returnTo)
 if(returnTo&&token===revision)headingScroll.finish()
 if(token!==revision||!next||next.hidden)return
 if(jump)summary.focus({preventScroll:true})
 await fold(next,true)
 if(token===revision){
  headingScroll.finish()
  rememberPlace()
 }
}

function toolbarHeight(){
 const tools=$('#questions')
 return matchMedia('(max-width:880px)').matches&&getComputedStyle(tools).position==='sticky'?tools.offsetHeight:0
}
// Chrome can reflow several screens of questions on rotation. Remember
// the visible question or the part being read, even if the open answer
// has already scrolled away. A modal handles its own return to the link.
const orientation=matchMedia('(orientation:portrait)'),touch=matchMedia('(pointer:coarse)')
let portrait=orientation.matches,place,turn
function rememberPlace(){
 if(turn||portrait!==orientation.matches)return
 place=null
 if(!touch.matches||expanded()||$('dialog[open]')||document.fullscreenElement||document.activeElement===input)return
 const edge=toolbarHeight()
 const focused=document.activeElement
 if(focused.matches('.faq-thumb')){
  const box=focused.getBoundingClientRect()
  if(box.bottom>edge&&box.top<innerHeight){place=focused;return}
 }
 const title=$('.answer[open]>summary')
 const y=title?.getBoundingClientRect().top
 if(y>=edge-2&&y<innerHeight*.45&&!pinned(title)){
  place=title
  return
 }
 place=document.elementFromPoint(innerWidth/2,(innerHeight+edge)/2)?.closest(
  '.faq-sheet,.faq-short,.cityanswer,.filmanswer,.faq-player,.faq-graphic,.faq-related,.faq-evidence,.answer>summary,.faq-group>h2')
 if(place?.matches('.faq-sheet'))place=place.querySelector('.faq-thumb')
}
window.addEventListener('scroll',rememberPlace,{passive:true})
document.addEventListener('focusin',rememberPlace)
orientation.addEventListener('change',()=>{
 portrait=orientation.matches
 clearTimeout(turn)
 turn=setTimeout(()=>{
  turn=null
  if(place?.getClientRects().length&&!$('dialog[open]')&&!document.fullscreenElement){
   const target=place.matches('h2')?place.parentElement:place
   const block=target.matches('summary,.faq-group')?'start':'center'
   target.scrollIntoView({block,behavior:'instant'})
  }
  rememberPlace()
 },250)
})
window.addEventListener('pointerdown',()=>{clearTimeout(turn);turn=null},{passive:true})

function show(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target)return
 if(target.id==='questions'){
  reset()
  $('.faqpage').scrollIntoView()
  input.focus({preventScroll:true})
  return
 }
 if(!target.matches('details.answer,.faq-group'))return
 if(target.hidden)reset()
 if(target.matches('.answer'))return selectAnswer(target,true)
 target.scrollIntoView({block:'start'})
}
// Keep ordinary timestamp links available without JS. The local player helper
// only contacts YouTube when the visitor explicitly requests playback.
let activeClip
function closeClip(answer,restore=false){
 if(!activeClip||activeClip.answer!==answer)return
 const {button,box,player}=activeClip
 activeClip=null
 player.close()
 box.remove()
 button.setAttribute('aria-expanded','false')
 button.removeAttribute('aria-controls')
 if(restore)button.focus({preventScroll:true})
}

function enableClips({attachFilm}){
 const t=(en,sp)=>es?sp:en
 for(const link of document.querySelectorAll('.faq-film a:first-child,.faq-evidence a[href*="youtube.com/watch"]')){
  const url=new URL(link.href)
  const film=url.hostname==='youtu.be'
  const id=film?url.pathname.slice(1):url.searchParams.get('v')
  const stamp=url.searchParams.get('t')
  if(!/^[\w-]{11}$/.test(id||'')||!/^\d+s?$/.test(stamp||''))continue
  const seconds=parseInt(stamp,10)
  const time=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  const answer=link.closest('.answer'),row=link.parentElement
  const button=document.createElement('button')
  button.type='button'
  button.className='faq-play'
  button.setAttribute('aria-expanded','false')
  const label=document.createElement('span')
  if(film)label.append(link.querySelector('svg').cloneNode(true))
  label.append((film?t('Play from','Ver desde'):link.textContent.replace('↗','').trim()+' ·')+' '+time)
  const stop=document.createElement('span')
  stop.textContent=t('Close video','Cerrar video')+' · '+time
  button.append(label,stop)
  link.replaceWith(button)
  button.onclick=()=>{
   if(activeClip?.button===button){closeClip(answer,true);return}
   if(activeClip)closeClip(activeClip.answer)
   document.querySelectorAll('.faqpage video').forEach(video=>video.pause())
   const box=document.createElement('div'),host=document.createElement('div')
   box.className='faq-player'
   box.id='faq-current-clip'
   host.dataset.film=id
   const message=document.createElement('p')
   message.className='loadfilm'
   message.setAttribute('role','status')
   const fallback=document.createElement('a')
   fallback.href=link.href
   fallback.target='_blank'
   fallback.rel='noopener'
   fallback.textContent=t('Open on YouTube','Abrir en YouTube')+' · '+time+' ↗'
   const retry=document.createElement('button')
   retry.type='button'
   retry.className='textbtn'
   retry.textContent=t('Retry here','Reintentar aquí')
   retry.onclick=()=>{
    // A stalled iframe may still be ready for API calls. Start a fresh stream.
    player.close()
    player.play(seconds)
    host.querySelector('iframe')?.focus({preventScroll:true})
   }
   const status=document.createTextNode('')
   message.append(status,retry,' · ',fallback)
   host.append(message)
   box.append(host)
   row.after(box)
   button.setAttribute('aria-expanded','true')
   button.setAttribute('aria-controls',box.id)
   const player=attachFilm(host,{
    onTime(){},onClose(){},
    onReady(){message.remove()},
    onPlaying(){message.remove()},
    onError(reason){
     // A slow stream or a blocked API can leave the native controls usable.
     // A hard failure restores this same message in place of the iframe.
     if(reason==='film'){
      status.data=t('The video couldn’t load. ','No se pudo cargar el video. ')
      return
     }
     status.data=reason==='buffering'
      ?t('Still loading? Try pressing Play in the video. ','¿Sigue cargando? Pulsa reproducir en el video. ')
      :t('If the video doesn’t start, press Play in the video. ','Si el video no empieza, pulsa reproducir en el video. ')
     box.append(message)
    }
   })
   activeClip={answer,button,box,player}
   player.play(seconds)
   // Keep the close control and video together below the sticky mobile search.
   const top=row.getBoundingClientRect().top
   const margin=toolbarHeight()+answer.querySelector('summary').offsetHeight+8
   if(box.getBoundingClientRect().bottom>innerHeight||top<margin){
    if(box.getBoundingClientRect().bottom-top+margin<=innerHeight)row.scrollIntoView({block:'start'})
    else box.scrollIntoView({block:'nearest'})
   }
  }
 }
}
import('./film-player.js').then(enableClips).catch(()=>{/* Direct links remain usable. */})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&activeClip&&!document.querySelector('dialog[open]'))closeClip(activeClip.answer,true)
})
document.querySelector('.faqpage').addEventListener('play',event=>{
 if(event.target.matches('video')&&activeClip)closeClip(activeClip.answer)
},true)

const controllers=new WeakMap()
const pending=new Set()
function pause(a){
 a.querySelectorAll('video').forEach(v=>v.pause())
 const graphic=a.querySelector('[data-widget]')
 if(graphic)controllers.get(graphic)?.pause?.()
}
async function load(graphic){
 if(pending.has(graphic)||graphic.dataset.loaded)return
 pending.add(graphic)
 const loading=document.createElement('p')
 loading.setAttribute('role','status')
 loading.textContent=es?'Cargando gráfico…':'Loading graphic…'
 graphic.replaceChildren(loading)
 try{
  const {mount}=await import('./faq-exhibits.js')
  const controller=await mount(graphic,es)
  if(controller)controllers.set(graphic,controller)
  graphic.dataset.loaded='true'
 }catch(error){
  console.error(error)
  const retry=document.createElement('button')
  retry.className='textbtn'
  retry.textContent=es?'No se pudo cargar el gráfico. Volver a intentar':'Graphic unavailable. Retry'
  retry.onclick=()=>load(graphic)
  graphic.replaceChildren(retry)
 }finally{pending.delete(graphic)}
}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const entry of entries){
  const a=entry.target.closest('.answer')
  if(entry.isIntersecting&&a.open&&!a.hidden)load(entry.target)
  else pause(a)
 }
},{rootMargin:'180px 0px'}):null
for(const a of answers){
 const graphic=a.querySelector('[data-widget]')
 a.querySelector('summary').addEventListener('click',e=>{
  if(e.defaultPrevented)return
  e.preventDefault()
  if(desired===a)selectAnswer(null,false,pinned(e.currentTarget)?e.currentTarget:null)
  else selectAnswer(a)
 })
 a.addEventListener('toggle',()=>{
  if(a.open){
   if(location.hash!=='#'+a.id)history.replaceState(history.state,'','#'+a.id)
   if(graphic)observer?observer.observe(graphic):load(graphic)
  }else{
   if(location.hash==='#'+a.id)clearHash()
   if(graphic)observer?.unobserve(graphic)
   closeClip(a)
   pause(a)
  }
 })
 function answerURL(){
  const url=pageURL(a.id)
  if(graphic?.dataset.choice)url.searchParams.set('choice',graphic.dataset.choice)
  // Copy only this answer's selected exhibit settings.
  const speed=a.querySelector('.sg-row[aria-pressed=true]')?.dataset.speed
  if(speed)url.searchParams.set('speed',speed)
  // Read settings from this exhibit, independent of earlier questions.
  function setting(control,key,values){
   const i=a.querySelector('[data-controls="'+control+'"] [aria-pressed=true]')?.dataset.i
   if(values[i])url.searchParams.set(key,values[i])
  }
  if(graphic?.dataset.widget==='school'){
   setting('campus','school',['montessori',null])
   setting('demand','traffic',[null,'same'])
   setting('metric','metric',[null,'five','line','wait'])
  }
  if(graphic?.dataset.widget==='routes'){
   setting('speed','mph',[null,18,15,10])
   if(a.querySelector('.tr-bars[aria-pressed=true]'))url.searchParams.set('view','bars')
  }
  return url
 }
 const share=a.querySelector('.answer-share')
 // Keep long-press and context-menu copies on the same share URL.
 share.href=answerURL().href
 share.addEventListener('pointerdown',()=>{share.href=answerURL().href})
 const native=linkButton(es?'Compartir respuesta':'Share answer',answerURL)
 if(native){
  const group=document.createElement('div')
  group.className='answer-actions'
  share.before(group)
  group.append(native,share)
 }
 share.setAttribute('aria-live','polite')
 const label=share.textContent
 let timer
 share.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const url=answerURL(),href=url.href
  history.replaceState(history.state,'',location.pathname+url.search+'#'+a.id)
  try{
   await navigator.clipboard.writeText(href)
   share.classList.add('copied')
   share.textContent=es?'Enlace copiado':'Link copied'
   clearTimeout(timer)
   timer=setTimeout(()=>{share.textContent=label;share.classList.remove('copied')},2200)
  }catch{window.prompt(label,href)}
 })
}
document.querySelector('.faqpage').addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(link&&!link.classList.contains('answer-share')&&location.hash===link.hash){e.preventDefault();show()}
})
document.querySelector('.faqpage').addEventListener('chapter-document-open',event=>{
 place=null
 // Use the same detail as the cropped roll map thumbnail. Fitting the
 // entire sheet on a phone leaves the plan only about 40 pixels high.
 const link=event.target
 if(link.matches('.faq-thumb[data-chapter-pdf="25"]')){
  link.dataset.x='.26'
  link.dataset.y='.5'
 }
 activeClip?.player.pause()
 const open=$('details.answer[open]')
 if(open)pause(open)
})
filter()
show()
window.addEventListener('hashchange',show)
