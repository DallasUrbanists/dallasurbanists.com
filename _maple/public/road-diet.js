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
