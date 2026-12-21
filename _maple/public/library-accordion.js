// Follow the heading during BOTH folds. Its document position can change by
// several screens while the previous panel closes, so a fixed scroll target
// (or waiting for the next panel to open) loses the reader's place.
let stopFollowing
export function followHeading(heading,bar){
 stopFollowing?.()
 const root=document.documentElement
 const anchor=root.style.overflowAnchor
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=heading.getBoundingClientRect().top
 const started=performance.now()
 const bars=[bar,heading.closest('.watching')?.querySelector('.reader-player')].filter(Boolean)
 const events=new AbortController()
 let frame,finished=false
 root.style.overflowAnchor='none'
 function stop(){
  if(events.signal.aborted)return
  cancelAnimationFrame(frame)
  events.abort()
  root.style.overflowAnchor=anchor
  stopFollowing=null
 }
 stopFollowing=stop
 // A new gesture or keystroke gives control back to the reader immediately.
 for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide'])
  window.addEventListener(type,stop,{passive:true,capture:true,signal:events.signal})

 function align(){
  if(!heading.getClientRects().length)return stop()
  const rect=heading.getBoundingClientRect()
  let edge=0
  for(const tool of bars){
   const box=tool.getBoundingClientRect()
   // Ignore desktop sidebars and toolbars below this heading.
   if(box.right<=rect.left||box.left>=rect.right)continue
   if(!(tool.compareDocumentPosition(heading)&Node.DOCUMENT_POSITION_FOLLOWING))continue
   const style=getComputedStyle(tool)
   if(style.position==='sticky')edge=Math.max(edge,box.height+(parseFloat(style.top)||0))
  }
  const gap=innerHeight<500?6:16
  const top=edge+gap
  const room=innerHeight-top-rect.height
  const target=start>=top&&start<=top+room*.2?start:top
  const t=reduced?1:Math.min(1,(performance.now()-started)/280)
  const y=target+(start-target)*(1-t)**3
  // Only the layout compensation is immediate. The heading itself eases up.
  if(Math.abs(rect.top-y)>.5)window.scrollBy({top:rect.top-y,behavior:'instant'})
  if(finished&&t===1)stop()
  else frame=requestAnimationFrame(align)
 }
 if(!reduced)frame=requestAnimationFrame(align)
 return {stop,finish(){
  if(events.signal.aborted)return
  finished=true
  cancelAnimationFrame(frame)
  align()
 }}
}

// Independent groups keep a control inside an FAQ answer from closing its parent.
export function libraryAccordion(root,bar){
 return accordion(root,bar,'details[name="library-item"]')
}

export function contentAccordion(root){
 const bar=root.querySelector('.course-nav,#questions')
 return accordion(root,bar,'details:not(.answer,[name="library-item"])')
}

function accordion(root,bar,selector){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const items=new WeakMap()
 let current=null,wanted=null,revision=0,motion,scroll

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
 async function select(next,follow=true){
  const token=++revision
  scroll?.stop()
  scroll=next&&follow?followHeading(next.trigger,bar):null
  wanted=next
  if(current&&current!==next){
   const old=current
   await slide(old,false)
   if(token!==revision)return false
   current=null
   old.setOpen(false,!next)
  }
  if(!next||token!==revision)return false
  await slide(next,true)
  if(token===revision)scroll?.finish()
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
 function attach(panel){
  return items.get(panel)||register(panel,panel.querySelector(':scope > summary'),show=>{panel.open=show})
 }
 for(const panel of root.querySelectorAll(selector)){
  const item=attach(panel)
  if(panel.open)current=wanted=item
 }
 // Tables, maps and 3D controls can be inserted or rebuilt after page load.
 root.addEventListener('click',e=>{
  const panel=e.target.closest('summary')?.parentElement
  if(panel?.matches(selector))attach(panel)
 },true)
 root.addEventListener('toggle',({target:panel})=>{
  if(!panel.matches(selector)){
   if(panel.matches('details:not([open])')&&current&&panel.contains(current.panel))reset()
   return
  }
  // Browser Find can expand a disclosure without clicking its summary.
  const item=attach(panel)
  if(panel.open&&current!==item)select(item,false)
  else if(!panel.open&&current===item)reset()
 },true)
 function reset(){
  ++revision
  scroll?.stop()
  motion?.cancel()
  current?.setOpen(false,false)
  current=wanted=null
 }
 function prune(){
  if(current?.trigger.closest('[hidden]')||wanted?.trigger.closest('[hidden]'))reset()
 }
 return {register,prune,open:panel=>select(attach(panel))}
}
