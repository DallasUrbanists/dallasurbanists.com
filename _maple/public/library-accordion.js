// One open item per library, including readers that are created on demand.
// Native details with the same name also work without the enhancement.
export function libraryAccordion(root,bar){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const items=new Map()
 let current=null,wanted=null,revision=0,motion

 async function slide(item,opening){
  const {panel,trigger,setOpen}=item
  const start=panel.getBoundingClientRect().height
  motion?.cancel()
  if(opening&&current!==item){
   current=item
   setOpen(true)
  }
  const end=opening?panel.getBoundingClientRect().height:
   panel.contains(trigger)?trigger.offsetHeight:0
  if(!panel.animate||reduced.matches||panel.closest('[hidden]')||Math.abs(end-start)<2)return
  // Clip only during motion. Open tables and readers must resize on rotation.
  const frames=height=>[{height:start+'px'},{height:height+'px'}]
  const animation=panel.animate(frames(end),{
   duration:opening?245:190,easing:'cubic-bezier(.22,.7,.25,1)'
  })
  motion=animation
  panel.style.overflow='clip'
  // The CSV or PDF image can arrive while the panel is opening.
  let observer
  if(opening&&'ResizeObserver' in window){
   observer=new ResizeObserver(()=>{
    if(animation===motion&&panel.scrollHeight>end+1)
     animation.effect.setKeyframes(frames(panel.scrollHeight))
   })
   for(const child of panel.children)observer.observe(child)
  }
  try{await animation.finished}catch{/* A newer choice superseded this one. */}
  finally{
   observer?.disconnect()
   if(motion===animation){motion=null;panel.style.overflow=''}
  }
 }
 async function select(next){
  const token=++revision
  wanted=next
  if(current&&current!==next){
   const old=current
   await slide(old,false)
   if(token!==revision)return false
   current=null
   old.setOpen(false,!next)
  }
  if(!next||token!==revision)return false
  const moving=slide(next,true)
  const rect=next.trigger.getBoundingClientRect()
  const edge=getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0
  if(rect.top<edge||rect.bottom>innerHeight-72)
   next.trigger.scrollIntoView({block:'center',behavior:'instant'})
  await moving
  return token===revision
 }
 function register(panel,trigger,setOpen){
  const item={panel,trigger,setOpen}
  items.set(panel,item)
  trigger.addEventListener('click',e=>{
   if(e.defaultPrevented||e.target.closest('a'))return
   e.preventDefault()
   select(wanted===item?null:item)
  })
  return item
 }
 for(const panel of root.querySelectorAll('details[name="library-item"]')){
  const item=register(panel,panel.querySelector('summary'),show=>{panel.open=show})
  if(panel.open)current=wanted=item
  // Browser Find can expand a native disclosure without clicking its summary.
  panel.addEventListener('toggle',()=>{
   if(panel.open&&current!==item)select(item)
   else if(!panel.open&&current===item)reset()
  })
 }
 function reset(){
  ++revision
  motion?.cancel()
  current?.setOpen(false,false)
  current=wanted=null
 }
 function prune(){
  if(current?.trigger.closest('[hidden]')||wanted?.trigger.closest('[hidden]'))reset()
 }
 return {register,prune,open:panel=>select(items.get(panel))}
}
