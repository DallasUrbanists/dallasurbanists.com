const chapter=document.querySelector('.neighborhood,.worth')
const es=document.documentElement.lang==='es'
const t=(a,b)=>es?b:a
const all=(el,q)=>Array.from(el.querySelectorAll(q))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function show(el,on){el.style.display=on?'':'none'}
function press(buttons,active){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))}
function center(el){
 const container=el.closest('.nc-scroll')
 if(container.scrollWidth<=container.clientWidth)return
 const box=el.getBoundingClientRect(),view=container.getBoundingClientRect()
 container.scrollLeft+=box.left+box.width/2-view.left-view.width/2
}
for(const el of all(chapter,'.nc-scroll')){
 const compass=el.querySelector('.nc-north')
 const prompt=el.closest('figure').querySelector('.nc-instruction')
 // Keep north visible even when a small screen shows only part of the map.
 const key=document.createElementNS('http://www.w3.org/2000/svg','svg')
 key.setAttribute('viewBox','-42 -42 84 84')
 key.setAttribute('aria-hidden','true')
 key.classList.add('nc-direction')
 key.innerHTML=compass.innerHTML
 prompt.prepend(key)
 const align=()=>{
  const wide=el.scrollWidth>el.clientWidth+1
  key.style.display=wide?'block':'none'
  show(compass,!wide)
  el.scrollLeft=el.scrollWidth*Number(el.dataset.center)-el.clientWidth/2
 }
 align()
 if('ResizeObserver' in window)new ResizeObserver(align).observe(el)
}
function onSelect(el,fn){
 el.addEventListener('click',fn)
 el.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();fn(e)}
 })
}
function mountCounts(root){
 const points=all(root,'[data-idx]'),items=all(root,'[data-detail]')
 let active=3
 root.querySelector('.nc-selection').hidden=false
 function choose(i){
  active=(i+items.length)%items.length
  items.forEach((el,j)=>el.hidden=active!==j)
  press(points,active)
  center(points[active].querySelector('rect'))
 }
 points.forEach((point,i)=>{
  onSelect(point,()=>choose(i))
  point.addEventListener('keydown',e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
   e.preventDefault()
   choose(i+(e.key==='ArrowLeft'?-1:1))
   points[active].focus({preventScroll:true})
  })
 })
 for(const b of all(root,'[data-shift]'))b.onclick=()=>choose(active+Number(b.dataset.shift))
}
mountCounts(chapter.querySelector('.nc-cross'))

if(chapter.matches('.neighborhood')){

// Two views share a small, user-controlled clock. Nothing runs in the background.
function mountWalk(fig){
 const controls=fig.querySelector('.nc-player'),range=controls.querySelector('input'),play=controls.querySelector('button'),out=controls.querySelector('output')
 const route=fig.querySelector('[data-route]'),walker=fig.querySelector('[data-walker]')
 const labels=all(fig,'[data-arrive]'),branches=all(fig,'[data-minute]')
 const duration=route?12500:9000,max=Number(range.max)
 const length=route?.getTotalLength()
 let current=0,running=false,frame=0,origin=0,initial=true
 function label(){
  play.textContent=running?t('Pause','Pausa'):current===max&&!initial?t('Replay','Repetir'):t('Play','Reproducir')
 }
 function draw(value){
  current=Math.max(0,Math.min(max,value))
  const n=Math.round(current)
  range.value=n
  out.textContent=route?n+'%':n+' min'
  range.setAttribute('aria-valuetext',out.textContent)
  if(route){
   const pt=route.getPointAtLength(length*current/max)
   walker.setAttribute('transform','translate('+pt.x+' '+pt.y+')')
   walker.setAttribute('visibility','visible')
   labels.forEach(el=>show(el,initial||n>=Number(el.dataset.arrive)))
   if(!initial)center(walker)
  }else{
   branches.forEach((el,i)=>show(el,i<n))
   fig.querySelector('.nc-footprint').style.opacity=n===max?'1':'0'
  }
  label()
 }
 function pause(){running=false;cancelAnimationFrame(frame);label()}
 function step(now){
  if(!running)return
  draw((now-origin)*max/duration)
  if(current>=max)pause()
  else frame=requestAnimationFrame(step)
 }
 play.onclick=()=>{
  if(running){pause();return}
  initial=false
  if(current===max)current=0
  running=true
  origin=performance.now()-current*duration/max
  frame=requestAnimationFrame(step)
  label()
 }
 range.oninput=()=>{initial=false;pause();draw(Number(range.value))}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&running)pause()}).observe(fig)
 controls.hidden=false
 draw(route?0:max)
}
all(chapter,'[data-motion-map]').forEach(mountWalk)

function mountDistrict(root){
 const buttons=all(root,'[data-area]'),shapes=all(root,'[data-shape]'),copy=all(root,'[data-boundary]')
 function choose(i){
  press(buttons,i)
  shapes.forEach((el,j)=>show(el,i===j))
  copy.forEach((el,j)=>el.hidden=i!==j)
 }
 root.querySelector('.nc-buttons').hidden=false
 buttons.forEach((el,i)=>el.onclick=()=>choose(i))
 choose(0)
}
mountDistrict(chapter.querySelector('.nc-district'))
function mountPlaces(root){
 const buttons=all(root,'[data-group]'),groups=all(root,'[data-pins]'),cards=all(root,'[data-places]')
 function select(i,j,follow){
  const pins=all(groups[i],'[data-pin]'),select=cards[i].querySelector('select')
  select.selectedIndex=j
  cards[i].querySelector('.nc-selected').textContent=select.options[j].text
  pins.forEach((pin,k)=>pin.setAttribute('aria-pressed',String(k===j)))
  if(follow)center(pins[j])
 }
 function category(i,follow=true){
  press(buttons,i)
  cards.forEach((card,j)=>card.hidden=i!==j)
  groups.forEach((group,j)=>show(group,i===j))
  select(i,cards[i].querySelector('select').selectedIndex,follow)
 }
 root.querySelector('.nc-buttons').hidden=false
 buttons.forEach((b,i)=>{
  b.onclick=()=>category(i)
  const selectEl=cards[i].querySelector('select')
  selectEl.onchange=()=>select(i,selectEl.selectedIndex,true)
  all(groups[i],'[data-pin]').forEach((pin,j)=>onSelect(pin,()=>select(i,j,true)))
 })
 category(0,false)
}
mountPlaces(chapter.querySelector('.nc-places'))
const hook=chapter.querySelector('.nc-hook'),traces=all(hook,'[data-trace]')
hook.querySelector('.nc-buttons').hidden=false
traces.forEach((btn,i)=>btn.onclick=()=>{
 press(traces,i)
 for(const line of all(hook,'[data-path]')){
  const seen=!i||line.dataset.path===String(i)
  line.style.opacity=seen?'1':'.17'
  if(seen&&!reduce.matches)line.querySelector('path').animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:800,easing:'ease-out'})
 }
})
}
