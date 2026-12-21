// Let the browser pin each heading within its own panel. Measure the bars
// above it only on layout changes, including phone rotation and video playback.
function barsFor(heading,bar){
 const parent=heading.parentElement.parentElement.closest('details[open]')
 return [bar,heading.closest('.watching')?.querySelector('.reader-player'),
  parent?.querySelector(':scope > summary')].filter(Boolean)
}
function stickyEdge(heading,bars){
 const rect=heading.getBoundingClientRect()
 let edge=0
 for(const tool of bars){
  // Ignore sidebars, bars below this section and the export menu's own bar.
  if(tool.contains(heading)||!(tool.compareDocumentPosition(heading)&Node.DOCUMENT_POSITION_FOLLOWING))continue
  const box=tool.getBoundingClientRect()
  if(box.right<=rect.left||box.left>=rect.right)continue
  const style=getComputedStyle(tool)
  if(style.position==='sticky')edge=Math.max(edge,box.height+(parseFloat(style.top)||0))
 }
 return edge
}
function placeHeadings(){
 for(const heading of document.querySelectorAll('main details[open] > summary,.rl-pdf-heading')){
  const panel=heading.parentElement
  const bar=heading.closest('.rl')?document.querySelector('.rl-resultbar'):
   document.querySelector('.course-nav,#questions,.pu-nav,.dl-status')
  const edge=stickyEdge(heading,barsFor(heading,bar))
  panel.style.setProperty('--pin-top',edge+'px')
  panel.style.setProperty('--pin-bottom',(edge+heading.offsetHeight)+'px')
 }
}
if('ResizeObserver' in window){
 const tools=new ResizeObserver(placeHeadings)
 for(const el of document.querySelectorAll('.course-nav,#questions,.pu-nav,.reader-player,.dl-status,.rl-resultbar'))tools.observe(el)
}
window.addEventListener('resize',placeHeadings)
document.addEventListener('toggle',e=>{
 if(e.target.matches('main details[open]'))placeHeadings()
},true)

export function pinned(summary){
 if(!summary?.matches('summary'))return false
 const panel=summary.parentElement
 return panel.open&&panel.getBoundingClientRect().top<parseFloat(getComputedStyle(summary).top)-1
}

// Count only the panel itself. Tables, images and translated text can change
// its height after opening, and a short item on desktop can fill a phone.
function sizeClose(panel){
 if(!panel.open||!panel.offsetHeight)return
 const end=panel.querySelector(':scope > .accordion-end')
 if(!end)return
 const height=panel.scrollHeight-end.offsetHeight
 end.hidden=height<Math.min(480,innerHeight*.6)
}
const sizes=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
 requestAnimationFrame(()=>entries.forEach(({target})=>sizeClose(target)))
})
window.addEventListener('resize',()=>{
 for(const end of document.querySelectorAll('details[open] > .accordion-end'))sizeClose(end.parentElement)
})

export function addClose(panel,close){
 if(panel.querySelector(':scope > .accordion-end,:scope > .rl-dismiss'))return
 const es=document.documentElement.lang==='es'
 const button=document.createElement('button')
 button.type='button'
 button.onclick=close
 // PDF previews already offer a dedicated close action at every size.
 if(!panel.matches('details')){
  button.className='rl-dismiss'
  button.textContent=es?'Cerrar vista previa ×':'Close preview ×'
  const title=panel.closest('.rl-card').querySelector('h3').textContent
  const heading=document.createElement('button')
  heading.type='button'
  heading.className='rl-pdf-heading'
  heading.setAttribute('aria-label',(es?'Cerrar PDF · ':'Close PDF · ')+title)
  const label=document.createElement('span')
  label.textContent=title
  heading.append(label)
  heading.onclick=close
  panel.prepend(heading)
  panel.append(button)
  placeHeadings()
  return
 }
 const card=panel.closest('.dl-card,.rl-card')
 if(card){
  const context=document.createElement('span')
  context.className='accordion-context'
  context.textContent=card.querySelector('h3').textContent
  panel.querySelector(':scope > summary').append(context)
 }
 const end=document.createElement('div')
 end.className='accordion-end'
 end.hidden=true
 button.className='accordion-close'
 button.textContent=es?'Cerrar':'Close'
 end.append(button)
 panel.append(end)
 function update(){
  if(panel.open){
   sizeClose(panel)
   sizes?.observe(panel)
  }else sizes?.unobserve(panel)
 }
 panel.addEventListener('toggle',update)
 if(panel.open)update()
}

// Match the folding panel to the return scroll, even near the page bottom.
export const returnMotion={duration:400,easing:'cubic-bezier(.33333,0,.66667,1)'}

// Follow the heading during BOTH folds. Its document position can change by
// several screens while the previous panel closes, so a fixed scroll target
// (or waiting for the next panel to open) loses the reader's place.
let stopFollowing
export function followHeading(heading,bar,returning=false){
 stopFollowing?.()
 const root=document.documentElement
 const anchor=root.style.overflowAnchor
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 // The pinned summary stays put while the panel's natural top moves.
 const origin=heading.matches('summary')?heading.parentElement:heading
 const start=origin.getBoundingClientRect().top
 if(returning)heading.focus({preventScroll:true})
 const started=performance.now()
 const bars=barsFor(heading,bar)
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
  const edge=stickyEdge(heading,bars)
  const gap=innerHeight<500?6:16
  const top=edge+gap
  const room=innerHeight-top-rect.height
  const target=start>=top&&start<=top+room*.2?start:top
  const duration=returning?returnMotion.duration:280
  const t=reduced?1:Math.min(1,(performance.now()-started)/duration)
  const progress=returning?t*t*(3-2*t):1-(1-t)**3
  const y=start+(target-start)*progress
  // Only the layout compensation is immediate. The heading itself eases up.
  const delta=origin.getBoundingClientRect().top-y
  if(Math.abs(delta)>.5)window.scrollBy({top:delta,behavior:'instant'})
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
 const bar=root.querySelector('.course-nav,#questions,.pu-nav')
 return accordion(root,bar,'details:not(.answer,[name="library-item"])')
}

function accordion(root,bar,selector){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const items=new WeakMap()
 let current=null,wanted=null,revision=0,motion,scroll

 async function slide(item,opening,returning=false){
  const {panel,trigger,setOpen}=item
  const start=panel.getBoundingClientRect().height
  motion?.cancel()
  if(opening&&current!==item){
   current=item
   setOpen(true)
   installClose(item)
  }
  const end=opening?panel.getBoundingClientRect().height:
   panel.contains(trigger)?trigger.offsetHeight:0
  if(!panel.animate||reduced.matches||panel.closest('[hidden]')||Math.abs(end-start)<2)return
  // Clip only during motion. Open tables and readers must resize on rotation.
  const frames=height=>[{height:start+'px'},{height:height+'px'}]
  const animation=panel.animate(frames(end),returning?returnMotion:{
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
 function installClose(item){
  addClose(item.panel,()=>{
   if(wanted===item)select(null,true,item.trigger)
  })
 }
 async function select(next,follow=true,returnTo=null){
  const token=++revision
  scroll?.stop()
  const heading=returnTo||next?.trigger
  scroll=heading&&follow?followHeading(heading,bar,!!returnTo):null
  wanted=next
  if(current&&current!==next){
   const old=current
   await slide(old,false,!!returnTo)
   if(token!==revision)return false
   current=null
   old.setOpen(false,!next&&!returnTo)
   if(returnTo)scroll.finish()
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
   if(wanted===item)select(null,true,pinned(trigger)?trigger:null)
   else select(item)
  })
  return item
 }
 function attach(panel){
  return items.get(panel)||register(panel,panel.querySelector(':scope > summary'),show=>{panel.open=show})
 }
 for(const panel of root.querySelectorAll(selector)){
  const item=attach(panel)
  if(panel.open){
   current=wanted=item
   installClose(item)
  }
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
