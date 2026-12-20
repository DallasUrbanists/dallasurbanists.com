import {mount} from './street.js'

const es=document.documentElement.lang==='es'
const t=(en,sp)=>es?sp:en
const demos=new Map()
function prepare(el){
 if(demos.has(el))return
 const {models,times,start}=el.dataset
 const pending=mount(el,es,{models:models.split(','),moments:JSON.parse(times),start:Number(start)})
 const key=el.parentElement.querySelector('.rd-width')
 if(key){
  for(const row of key.children){
   const button=el.querySelector('[data-model="'+row.dataset.layout+'"]')
   button.append(row.querySelector('.rd-strip'))
  }
  key.remove()
 }
 demos.set(el,pending)
}
const scenes=document.querySelectorAll('[data-models]')
function pause(el){demos.get(el)?.then(controller=>controller.pause())}
if('IntersectionObserver' in window){
 const lazy=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   lazy.unobserve(target)
   prepare(target)
  }
 },{rootMargin:'150px 0px'})
 const watch=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(!isIntersecting)pause(target)
 })
 for(const el of scenes){lazy.observe(el);watch.observe(el)}
}else scenes.forEach(prepare)
for(const el of scenes){
 const solo=()=>{for(const other of demos.keys())if(other!==el)pause(other)}
 el.addEventListener('click',solo)
 el.addEventListener('keydown',solo)
}

const plan=document.querySelector('.rd-plan')
const pane=plan.querySelector('.rd-window')
const points=plan.querySelectorAll('[data-point]')
function center(button){
 for(const b of points)b.setAttribute('aria-pressed',String(button===b))
 pane.classList.toggle('rd-detail',!!button.dataset.point)
 pane.scrollLeft=pane.scrollWidth*Number(button.dataset.point)-pane.clientWidth/2
}
for(const b of points)b.onclick=()=>center(b)
plan.querySelector('.choices').hidden=false
center(points[0])

const photos=document.querySelector('.rd-photos')
const images=Array.from(photos.querySelectorAll('img'))
const range=photos.querySelector('input'),play=photos.querySelector('button')
let task
function display(index){
 const description=images[index].alt
 images.forEach((img,i)=>img.hidden=i!==index)
 range.value=index+1
 range.setAttribute('aria-valuetext',description)
 photos.querySelector('output').textContent=`${index+1} / ${images.length}`
 photos.querySelector('figcaption span').textContent=description
}
function stop(){
 clearInterval(task)
 task=null
 play.textContent=Number(range.value)===images.length?t('Replay','Repetir'):t('Play','Reproducir')
}
play.onclick=()=>{
 if(task)return stop()
 if(Number(range.value)===images.length)display(0)
 play.textContent=t('Pause','Pausa')
 task=setInterval(()=>{
  display(Number(range.value))
  if(Number(range.value)===images.length)stop()
 },1250)
}
range.oninput=()=>{display(Number(range.value)-1);stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(photos)
display(0)
photos.querySelector('.rd-scrub').hidden=false
