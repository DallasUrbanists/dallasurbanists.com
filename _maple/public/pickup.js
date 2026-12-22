import {linkButton} from './sharing.js'
import {pickupURL} from './pickup-chart.js'
// The story, source links, figures and email drafts also work without JS.
const t=(en,es)=>document.documentElement.lang==='es'?es:en
for(const guide of document.querySelectorAll('.pu-guide')){
 const track=guide.querySelector('.pu-slides')
 const controls=guide.querySelector('.pu-guide-controls')
 const [prev,next]=controls.querySelectorAll('button')
 const count=controls.querySelector('span')
 const slides=[...track.children]
 const total=slides.length
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=0,target=null
 function update(){
  const width=track.getBoundingClientRect().width
  if(!width)return
  // The native scroll animation (or the reader's finger) sets the pace
  // for both axes. Measure the full captions even on the shorter slides.
  const position=Math.max(0,Math.min(total-1,track.scrollLeft/width))
  active=Math.round(position)
  guide.dataset.slide=String(active+1)
  const left=reduced.matches?active:Math.floor(position)
  const right=Math.min(total-1,left+1)
  const start=slides[left].getBoundingClientRect().height
  const end=slides[right].getBoundingClientRect().height
  const fraction=reduced.matches?0:position-left
  track.style.height=Math.ceil(start+(end-start)*fraction)+'px'
  if(Math.abs(position-target)*width<1)target=null
  const text=(active+1)+t(' of ',' de ')+total
  if(count.textContent!==text)count.textContent=text
 }
 function move(step){
  target=((target??active)+step+total)%total
  track.scrollTo({left:target*track.getBoundingClientRect().width,behavior:reduced.matches?'instant':'smooth'})
 }
 prev.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 track.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   move(e.key==='ArrowRight'?1:-1)
  }
 }
 track.addEventListener('scroll',update,{passive:true})
 for(const event of ['pointerdown','wheel','scrollend']){
  track.addEventListener(event,()=>{target=null},{passive:true})
 }
 const resize=new ResizeObserver(update)
 slides.forEach(slide=>resize.observe(slide))
 controls.hidden=false
 const slide=Number(new URLSearchParams(location.search).get('slide'))
 if(Number.isInteger(slide)&&slide>1&&slide<=total){
  track.scrollTo({left:(slide-1)*track.getBoundingClientRect().width,behavior:'instant'})
 }
 update()
}
const action=document.querySelector('.pu-action')
const status=action.querySelector(':scope > [role=status]')
for(const button of action.querySelectorAll('[data-copy]')){
 button.hidden=false
 button.onclick=async()=>{
  const target=button.closest('article')
  const message=button.dataset.copy
  try{
   await navigator.clipboard.writeText(message)
   status.textContent=t('Draft copied for ','Borrador copiado para ')+target.querySelector('h3').textContent+'.'
   button.textContent=t('Copied','Copiado')
   setTimeout(()=>button.textContent=t('Copy draft','Copiar borrador'),2400)
  }catch{
   const text=target.querySelector('textarea')||document.createElement('textarea')
   text.value=message
   text.rows=7
   text.setAttribute('aria-label',t('Draft to copy','Borrador para copiar'))
   target.append(text)
   text.select()
   status.textContent=t('Copy the selected text using your device.','Copia el texto seleccionado con tu dispositivo.')
  }
 }
}
const share=action.querySelector('.pu-share')
const copyLink=share.querySelector('button')
const exhibit=linkButton(t('Share this exhibit','Compartir esta exposición'),()=>pickupURL(''))
if(exhibit)copyLink.before(exhibit)
copyLink.hidden=false
copyLink.onclick=async()=>{
 const url=pickupURL('').href
 const result=share.querySelector('[role=status]')
 try{
  await navigator.clipboard.writeText(url)
  result.textContent=t('Link copied','Enlace copiado')
 }catch{
  result.textContent=url
  const range=document.createRange()
  range.selectNodeContents(result)
  const selection=getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
 }
}
const nav=document.querySelector('.pu-nav')
const links=[...nav.querySelectorAll('a')]
const destinations=links.map(link=>document.querySelector(link.hash))
// Share the part being read, even if the reader scrolled past the last tapped anchor.
const parts=[...document.querySelectorAll('.pu-demo,.pu-score,.pu-papers,.pu-case,.pu-data details,.pu-action details,#schools,#next,#email')]
function sectionURL(){
 const edge=nav.offsetHeight
 const line=Math.max(edge+8,innerHeight*.35)
 const section=destinations.findLast(el=>el.getBoundingClientRect().top<=line)
 const part=parts.findLast(el=>{
  const {top,bottom}=el.getBoundingClientRect()
  return top<=line&&bottom>=line
 })
 const heading=section?.matches('.pu-section')&&section.getBoundingClientRect().top>=edge-12
 const target=heading?section:part||section
 const url=pickupURL(target?.id)
 const slide=target?.querySelector('.pu-guide')?.dataset.slide
 if(slide&&slide!=='1')url.searchParams.set('slide',slide)
 return url
}
const sectionButton=linkButton(t('Share current section','Compartir sección actual'),sectionURL,t('Copy current section link','Copiar enlace a esta sección'))
nav.querySelector('[href="#email"]').textContent=t('Contact','Contacto')
nav.append(sectionButton)

function revealSection(){
 const target=document.getElementById(location.hash.slice(1))
 const panel=target?.closest('.pu-body details')
 if(panel&&!panel.open){
  panel.open=true
  target.scrollIntoView({block:'start',behavior:'instant'})
 }
}
revealSection()
window.addEventListener('hashchange',revealSection)
let selected
function highlight(){
 const threshold=Math.max(nav.offsetHeight+8,innerHeight*.35)
 const index=destinations.findLastIndex(el=>el.getBoundingClientRect().top<=threshold)
 const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const link=links[atEnd?links.length-1:Math.max(0,index)]
 if(selected!==link){
  selected?.removeAttribute('aria-current')
  selected=link
  selected.setAttribute('aria-current','location')
  positionHighlight()
 }
}
function positionHighlight(){
 nav.parentElement.style.setProperty('--nav-height',nav.offsetHeight+'px')
 nav.style.setProperty('--active-x',selected.offsetLeft+'px')
 nav.style.setProperty('--active-width',selected.offsetWidth+'px')
}
highlight()
const observer=new ResizeObserver(()=>{highlight();positionHighlight()})
observer.observe(nav)
links.forEach(link=>observer.observe(link))
observer.observe(document.querySelector('.pu-body'))
window.addEventListener('scroll',highlight,{passive:true})
window.addEventListener('resize',highlight)
window.addEventListener('pageshow',highlight)

// Keep the same content in view when Android keeps the old scroll offset
// but rotation moves the diagram or paragraph to a different height.
if(matchMedia('(pointer:coarse)').matches){
 const blocks=document.querySelectorAll('.pu-chart,.pu-read,.pu-section h2,.pu-explain p,.pu-guide,.pu-lanes,.pu-loop,.pu-score,.pu-pages figure,.pu-case,.pu-data summary,.pu-data tbody,.pu-plan li,.pu-share,.pu-people article')
 const portrait=()=>innerHeight>=innerWidth
 let vertical=portrait(),place,turn
 function rememberPlace(){
  if(turn||portrait()!==vertical||document.querySelector('dialog[open]'))return
  place=null
  if(scrollY<2)return
  const edge=nav.getBoundingClientRect().top<=1?nav.offsetHeight:0
  for(const block of blocks){
   const {top,bottom,height}=block.getBoundingClientRect()
   if(!height||bottom<edge+20)continue
   if(top<innerHeight)place={block,fraction:Math.max(0,(edge-top)/height),gap:Math.max(0,top-edge)}
   break
  }
 }
 window.addEventListener('scroll',rememberPlace,{passive:true})
 window.addEventListener('pageshow',rememberPlace)
 window.addEventListener('resize',()=>{
  if(vertical===portrait())return
  vertical=portrait()
  clearTimeout(turn)
  turn=setTimeout(()=>{
   turn=null
   if(!place)return
   const {block,fraction,gap}=place
   const {top,height}=block.getBoundingClientRect()
   const edge=block.matches('.pu-chart')?0:nav.offsetHeight
   if(height)scrollBy({top:top+fraction*height-edge-Math.min(gap,innerHeight/5),behavior:'instant'})
   rememberPlace()
  },120)
 })
 rememberPlace()
}

for(const panel of document.querySelectorAll('.pu-lanes')){
 const button=panel.querySelector('button')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const cars=[...panel.querySelectorAll('.pu-road')].flatMap(road=>{
  const routes=[...road.querySelectorAll('[data-route]')]
  return [...road.querySelectorAll('[data-car]')].map(car=>{
   const route=routes[+car.dataset.routeIndex]
   const distance=route.getTotalLength()-Number(car.dataset.stop)
   const step=Number(car.dataset.step)
   return {car,route,distance,start:step*800+(step>12?1600:0)}
  })
 })
 // Shared timeline in milliseconds. Hold the completed queues, then clear
 // them together so both ends of the loop show the same empty entrance.
 const clearAt=19300,cycle=20000
 let playing=!reduced.matches,visible=false,frame,last,elapsed=0
 function draw(ms){
  for(const {car,route,distance,start} of cars){
   // Same speed up to the final approach, including cars stopped in the feeder.
   const travel=Math.max(0,ms-start)*.54
   const brake=Math.min(94,distance)
   const coast=distance-brake
   const remaining=Math.max(0,1-(travel-coast)/(2*brake))
   const d=travel<=coast?travel:distance-brake*remaining*remaining
   const point=route.getPointAtLength(d)
   const next=route.getPointAtLength(d+1)
   const angle=Math.atan2(next.y-point.y,next.x-point.x)
   // Fade rather than showing blocked cars driving through the queue.
   car.style.opacity=1-Math.max(0,(ms-clearAt)/(cycle-clearAt))
   car.style.transform='translate('+point.x+'px,'+point.y+'px) rotate('+angle+'rad)'
  }
 }
 function tick(now){
  if(last!=null)elapsed=(elapsed+now-last)%cycle
  last=now
  draw(elapsed)
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  last=null
  if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
  button.textContent=playing?t('Pause animation','Pausar animación'):t('Play animation','Ver animación')
 }
 button.hidden=false
 button.onclick=()=>{playing=!playing;sync()}
 reduced.onchange=()=>{
  playing=!reduced.matches
  elapsed=0
  draw(playing?0:clearAt)
  sync()
 }
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  sync()
 }).observe(panel.querySelector('.pu-pair'))
 if(playing)draw(0)
 sync()
}
