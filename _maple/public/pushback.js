import {mount as street} from './street.js'
import {mount as traffic,placeDots} from './traffic.js'

const article=document.querySelector('.pb')
const es=document.documentElement.lang.startsWith('es')
const t=(en,sp)=>es?sp:en
const get=(selector,root=article)=>root.querySelector(selector)
const all=(selector,root=article)=>[...root.querySelectorAll(selector)]
function choose(panel,key,update){
 const buttons=all('[data-'+key+']',panel)
 get('.choices',panel).hidden=false
 function select(btn){
  for(const other of buttons)other.setAttribute('aria-pressed',btn===other)
  update(btn.dataset[key],btn)
 }
 buttons.forEach(btn=>btn.onclick=()=>select(btn))
 select(buttons.find(b=>b.getAttribute('aria-pressed')==='true'))
}

const photos=get('.pb-gallery'),choice=get('select',photos),photo=get('.pb-photo img')
photos.hidden=false
choice.onchange=()=>{
 photo.src='/maple/media/pushback/meeting-'+choice.value+'.webp'
 photo.alt=choice.selectedOptions[0].textContent
}
all('[data-step]',photos).forEach(b=>b.onclick=()=>{
 choice.selectedIndex=(choice.selectedIndex+Number(b.dataset.step)+choice.length)%choice.length
 choice.onchange()
})

const years=get('.pb-years')
const everyone=get('.pb-readout',years).textContent
const month=new Intl.DateTimeFormat(es?'es-US':'en-US',{month:'short',year:'numeric',timeZone:'UTC'})
choose(years,'from',(from,btn)=>{
 const end=btn.dataset.to, full=from==='2001-01'
 let total=0
 for(const dot of all('[data-person]',years)){
  const show=full||(!dot.classList.contains('pb-off')&&dot.dataset.month>=from&&dot.dataset.month<=end)
  if(show)total++
  dot.classList.toggle('pb-muted',!show)
  get(`[data-event="${dot.dataset.person}"]`,years).classList.toggle('pb-muted',!show)
 }
 all('.pb-yearline > span').forEach((col,i)=>{
  col.classList.toggle('in-range',!full&&2001+i>=Number(from.slice(0,4))&&2001+i<=Number(end.slice(0,4)))
 })
 const range=[from,end].map(v=>month.format(new Date(v+'-01'))).join(' – ')
 get('.pb-readout',years).textContent=full?everyone:range+' · '+(total===1?t('1 person died on Maple.', '1 persona murió en Maple.'):t(total+' people died on Maple.',total+' personas murieron en Maple.'))+(end==='2026-12'?t(' Partial year.',' Año incompleto.'):'')
})

const lanes=get('.pb-count')
const labels={
 5:get('.pb-readout',lanes).textContent,
 3:t('3 motor vehicle lanes · Both through lanes and the center turn lane.','3 carriles para vehículos de motor · Dos de paso y el central de giros.'),
 2:t('2 through lanes · One in each direction. Drivers can still turn from the center.','2 carriles de paso · Uno por sentido. Se puede girar desde el centro.')
}
choose(lanes,'count',count=>{
 all('[data-kind]',lanes).forEach(l=>l.classList.toggle('pb-muted',+l.dataset.kind>+count))
 get('.pb-readout',lanes).textContent=labels[count]
})

const drive=get('.pb-driveway'),note=get('.pb-turn-note'),city=note.textContent
choose(drive,'turn',turn=>{
 drive.classList.toggle('revised',turn==='1')
 note.textContent=turn==='0'?city:t('Our concept shortens the median so a driver can wait for a gap before turning left into the farther driveway.','Nuestra idea acorta el camellón para que se pueda esperar una oportunidad de girar a la izquierda hacia la entrada más lejana.')
})
const sun=get('.pb-sun')
const car=get('.pb-car',sun)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let flight
function travel(group){
 cancelAnimationFrame(flight)
 car.setAttribute('visibility','hidden')
 if(reduce.matches)return
 const path=get('.pb-trace',group)
 const total=path.getTotalLength()
 let start
 function tick(now){
  start??=now
  const distance=(now-start)/3300*total
  const box=sun.getBoundingClientRect()
  if(distance>=total||box.bottom<0||box.top>innerHeight||reduce.matches){
   car.setAttribute('visibility','hidden')
   return
  }
  const a=path.getPointAtLength(distance),b=path.getPointAtLength(distance+2)
  const degrees=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
  car.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${degrees})`)
  car.setAttribute('visibility','visible')
  flight=requestAnimationFrame(tick)
 }
 flight=requestAnimationFrame(tick)
}
if('IntersectionObserver' in window){
 const first=new IntersectionObserver(([event])=>{
  if(!event.isIntersecting)return
  first.disconnect()
  travel(get('[data-line].selected',sun))
 },{threshold:.4})
 first.observe(get('.pb-trip-map',sun))
}
choose(sun,'trip',trip=>{
 for(const el of all('[data-line],[data-journey]',sun)){
  const active=(el.dataset.line??el.dataset.journey)===trip
  el.classList.toggle('selected',active)
  if(active&&el.dataset.line){el.parentElement.append(el);travel(el)}
 }
})
const matched=get('.pb-matched')
all('.pb-matched [hidden]').forEach(el=>el.hidden=false)
const dots=all('.tr-dots span',matched)
choose(matched,'buckets',value=>{
 const bins=value.split(',').map(Number)
 get('.tr-dot-values',matched).replaceChildren(...bins.map(n=>{
  const el=document.createElement('span')
  el.textContent=n
  return el
 }))
 placeDots(dots,bins)
})
const budget=get('.pb-budget'),slider=get('input',budget)
get('label',budget).hidden=false
slider.oninput=()=>{
 const travel=Number(slider.value),remain=60-travel
 get('output',budget).textContent=travel+' min'
 slider.setAttribute('aria-valuetext',travel+' min')
 all('.pb-budget-track span',budget).forEach((bar,i)=>{
  const minutes=i?remain:travel
  bar.style.flex=minutes
  bar.textContent=minutes+' min'
 })
 get('[role=status]',budget).textContent=t(`${travel} minutes driving leaves ${remain} minutes for lunch.`,`Con ${travel} minutos al volante quedan ${remain} minutos para almorzar.`)
}
slider.oninput()

// Only mount the street viewers a reader reaches. Stop motion outside the viewport.
const models=new WeakMap()
function load(el){
 if(!models.has(el))models.set(el,street(el,es,{
  camera:el.dataset.scenes.includes(',')?null:{az:.25,polar:.69,z:el.clientWidth>760?1.29:1.07},
  models:el.dataset.scenes.split(','),moments:JSON.parse(el.dataset.points),question:el.dataset.question
 }))
}
if('IntersectionObserver' in window){
 const near=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting){load(target);near.unobserve(target)}
  }
 },{rootMargin:'180px 0px'})
 const visible=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(!isIntersecting)models.get(target)?.then(c=>c?.pause())
 })
 all('[data-scenes]').forEach(el=>{near.observe(el);visible.observe(el)})
}else all('[data-scenes]').forEach(load)

const updateHints=()=>all('.pb-scroll').forEach(panel=>{
 const clips=panel.scrollWidth>panel.clientWidth+1
 panel.classList.toggle('pb-clipped',clips)
 panel.tabIndex=clips?0:-1
})
updateHints()
window.addEventListener('resize',updateHints)
const hash=location.hash
const slots={'.tr-period':get('[data-slot="rush"]'),'.tr-pm':get('[data-slot="layouts"]')}
let touched=false
const stop=()=>{touched=true}
for(const event of ['wheel','pointerdown','keydown','touchstart'])window.addEventListener(event,stop,{once:true,passive:true})
Promise.all(all('[data-traffic]').map(el=>{
 const key=el.dataset.traffic
 return traffic(el,es,key,key==='capacity'?slots:{})
})).then(()=>{
 if(hash&&!touched&&location.hash===hash)document.getElementById(hash.slice(1))?.scrollIntoView()
})
