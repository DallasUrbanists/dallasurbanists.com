function startRoll(root){
 const one=selector=>root.querySelector(selector)
 const all=selector=>Array.from(root.querySelectorAll(selector))
 const pane=one('.roll-scroll'),world=one('.roll-world'),street=one('[data-street]')
 const width=Number(world.style.getPropertyValue('--length'))
 const back=one('[data-back]'),next=one('[data-next]'),reset=one('[data-home]')
 const minus=one('[data-minus]'),plus=one('[data-plus]'),slider=one('[data-position]')
 const pins=all('[data-site]'),groups=all('[data-group]'),menu=one('[data-incident-menu]')
 const markers=pins.map(pin=>['--x','--y','--side'].map(k=>Number(pin.style.getPropertyValue(k))))
 const clear=one('[data-clear]'),show=one('[data-show]'),layer=one('.roll-pins')
 const streets=Array.from(street.options,o=>({x:+o.value,y:+o.dataset.y,name:o.text}))
 const heights=[...streets,{x:7093,y:684},{x:7205,y:579}].sort((a,b)=>a.x-b.x)
 const levels=[.5,.75,1,1.25,1.5,2,2.5]
 let level=2,scale=levels[level],lastX=-1,drag,selected=-1,refocus=false
 const center=()=> (pane.scrollLeft+pane.clientWidth/2)/scale
 const bounds=(n,a,b)=>Math.max(a,Math.min(b,n))
 // Follow the bend between the two sheets without distorting either drawing.
 function follow(x){
  const i=heights.findIndex(s=>s.x>=x)
  if(i<1)return heights[i===0?0:heights.length-1].y
  const a=heights[i-1],b=heights[i]
  return a.y+(x-a.x)*(b.y-a.y)/(b.x-a.x)
 }
 function position(x,chosen){
  pane.scrollLeft=x*scale-pane.clientWidth/2
  lastX=-1
  sync(chosen)
 }
 function sync(chosen){
  if(lastX===pane.scrollLeft)return
  lastX=pane.scrollLeft
  const mid=center()
  const travel=pane.scrollWidth-pane.clientWidth
  const closest=streets.reduce((best,s,i)=>Math.abs(s.x-mid)<Math.abs(streets[best].x-mid)?i:best,0)
  const index=chosen??(pane.scrollLeft<1?0:pane.scrollLeft>=travel-1?streets.length-1:closest)
  street.selectedIndex=index
  back.disabled=index===0
  next.disabled=index===streets.length-1
  slider.value=Math.round(lastX/travel*10000)
  slider.setAttribute('aria-valuetext',streets[index].name)
  const y=follow(mid)
  // Keep the whole first strip visible at reading size, except at the join.
  const height=pane.clientHeight/scale
  let top=y-height/2
  if(mid<6610)top=bounds(top,Math.min(610,1043-height),Math.max(610,1043-height))
  if(height>433&&mid<6610)top=610-(height-433)/2
  // Marker stems stay 83 CSS pixels long at every zoom. Fit the buttons too,
  // especially on short phones where the road alone fills the panel.
  let scroll=top*scale
  if(show.checked&&!refocus){
   let min=0,max=Infinity
   for(const [x,y,side] of markers){
    if(Math.abs(x-mid)*scale>pane.clientWidth/2)continue
    const button=y*scale+side*83
    min=Math.max(min,button+26-pane.clientHeight)
    max=Math.min(max,button-26)
   }
   if(min<=max)scroll=bounds(scroll,min,max)
  }
  if(!drag)pane.scrollTop=scroll
  if(selected>=0&&!refocus&&Math.abs(siteX(selected)-mid)*scale>pane.clientWidth/2+20)details(-1)
 }
 function zoom(i,x=center()){
  level=bounds(i,0,levels.length-1)
  scale=levels[level]
  root.style.setProperty('--z',scale)
  reset.textContent=Math.round(scale*100)+'%'
  plus.disabled=level===levels.length-1
  minus.disabled=level===0
  position(x)
 }
 function jump(i){
  details(-1)
  const index=bounds(i,0,streets.length-1)
  position(streets[index].x,index)
 }
 function siteX(i){return Number(pins[i].style.getPropertyValue('--x'))}
 function details(i){
  selected=i
  groups.forEach((g,k)=>g.hidden=k!==i)
  pins.forEach((p,k)=>p.setAttribute('aria-pressed',String(i===k)))
  menu.value=i===-1?'':String(i)
  clear.hidden=i<0
  one('#roll-records').hidden=i<0
 }
 function inspect(i){
  if(i<0)return details(-1)
  refocus=true
  details(i)
  position(siteX(i))
  const y=Number(pins[i].style.getPropertyValue('--y'))*scale
  pane.scrollTop=y-pane.clientHeight/2
  refocus=false
  const panel=one('#roll-records')
  if(panel.getBoundingClientRect().top>window.innerHeight-110)
   panel.scrollIntoView({block:'nearest'})
 }
 pins.forEach((button,i)=>button.onclick=()=>inspect(selected===i?-1:i))
 clear.onclick=()=>{const i=selected;details(-1);pins[i].focus({preventScroll:true})}
 menu.onchange=()=>inspect(menu.value===''?-1:+menu.value)
 show.onchange=()=>{
  layer.hidden=one('.roll-crashes').hidden=!show.checked
  if(!show.checked)details(-1)
  lastX=-1
  sync()
 }
 street.onchange=()=>jump(street.selectedIndex)
 back.onclick=()=>jump(street.selectedIndex-1)
 next.onclick=()=>jump(street.selectedIndex+1)
 plus.onclick=()=>zoom(level+1)
 minus.onclick=()=>zoom(level-1)
 reset.onclick=()=>zoom(2)
 slider.oninput=()=>{
  pane.scrollLeft=Number(slider.value)/10000*(pane.scrollWidth-pane.clientWidth)
  sync()
 }
 pane.addEventListener('scroll',()=>sync(),{passive:true})
 pane.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='Escape'&&selected>=0){clear.click();return}
  if(e.target!==pane)return
  const step=pane.clientWidth*(e.shiftKey ? .12 : .65)
  if(e.key==='Home')position(0)
  else if(e.key==='End')position(width)
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')pane.scrollLeft+=step*(e.key==='ArrowLeft'?-1:1)
  else if(e.key==='ArrowDown'||e.key==='ArrowUp')pane.scrollTop+=e.key==='ArrowDown'?65:-65
  else if(e.key==='+'||e.key==='=')zoom(level+1)
  else if(e.key==='-')zoom(level-1)
  else return
  e.preventDefault()
 })
 // Leave touch and trackpad panning to the browser.
 pane.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0||e.target.closest('button'))return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:pane.scrollLeft,top:pane.scrollTop}
  pane.setPointerCapture(e.pointerId)
  pane.focus({preventScroll:true})
 })
 pane.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  pane.scrollLeft=drag.left+drag.x-e.clientX
  const deltaY=drag.y-e.clientY
  if(Math.abs(deltaY)>16) pane.scrollTop=drag.top+deltaY
  else pane.scrollTop=follow(center())*scale-pane.clientHeight/2
 })
 pane.addEventListener('lostpointercapture',()=>{drag=null})
 for(const item of [one('.roll-tools'),one('.roll-scale'),layer,menu])item.hidden=false
 details(-1)
 root.classList.add('ready')
 zoom(level,streets[0].x)
 new ResizeObserver(()=>{lastX=-1;sync()}).observe(pane)
}
document.querySelectorAll('[data-roll]').forEach(startRoll)
