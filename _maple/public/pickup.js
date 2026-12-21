// The story, source links, figures and email drafts also work without JS.
const t=(en,es)=>document.documentElement.lang==='es'?es:en
const tabs=document.querySelector('.pu-tabs')
const choices=[...tabs.querySelectorAll('button')]
const bars=[...document.querySelectorAll('.pu-bar')].map(link=>({link,values:JSON.parse(link.dataset.values)}))
function compare(index){
 document.querySelector('#pu-question').textContent=choices[index].dataset.heading
 const explanation=document.querySelector('#pu-explanation')
 if(explanation)explanation.textContent=choices[index].dataset.explanation
 choices.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 for(const {link,values} of bars){
  const [num,width]=values[index]
  link.querySelector('strong').textContent=num
  link.querySelector('i').style.width=width+'%'
 }
}
tabs.hidden=false
choices.forEach((button,i)=>button.onclick=()=>compare(i))
// Keep old shared metric links usable without changing which schools each scene serves.
const metric=['minute','five','line','inwood'].indexOf(new URLSearchParams(location.search).get('metric'))
if(metric>0)compare(metric)

const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let pauseActive
// Compare the same arrival or point in the drive without scrolling to
// the previous section. Reuse its drawing and its underlying assignments.
function pair(before,after,labels){
 const demo=document.querySelector('#scenario-'+after+' .pu-demo')
 const previous=document.querySelector('#scenario-'+before+' figure').cloneNode(true)
 const current=demo.querySelector('figure')
 const label=previous.querySelector('label')
 if(label){
  label.htmlFor+='-compare'
  previous.querySelector('input').id=label.htmlFor
 }
 const picker=document.createElement('div')
 picker.setAttribute('role','group')
 picker.setAttribute('aria-label',t('Compare illustrations','Comparar ilustraciones'))
 picker.className='pu-picker'
 const views=[previous,current]
 previous.hidden=true
 demo.prepend(picker,previous)
 labels.forEach((text,i)=>{
  const button=document.createElement('button')
  button.textContent=text
  button.setAttribute('aria-pressed',i===1)
  button.onclick=()=>{
   if(!views[i].hidden)return
   pauseActive?.()
   const slider=views[i].querySelector('input')
   slider.value=views[1-i].querySelector('input').value
   views.forEach((view,j)=>{
    view.hidden=i!==j
    picker.children[j].setAttribute('aria-pressed',i===j)
   })
   slider.dispatchEvent(new Event('input'))
  }
  picker.append(button)
 })
}
pair('a','b',[t('A · Both schools','A · Dos escuelas'),t('B · One school','B · Una escuela')])
pair('c','d',[t('C · City plan','C · Plan municipal'),t('D · Our solution','D · Propuesta')])

function controls(panel,duration,paint){
 const group=panel.querySelector('.pu-step'),play=group.querySelector('button')
 const slider=group.querySelector('input'),min=+slider.min,max=+slider.max
 const label=play.lastChild,again=t('Replay','Repetir')
 let frame,progress=0
 function update(position){
  progress=position
  slider.value=Math.round(min+position*(max-min))
  paint(+slider.value,position)
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame)
  frame=null
  if(pauseActive===stop)pauseActive=null
  label.textContent=progress>=1?again:t('Play','Ver')
  play.querySelector('svg').style.display=''
 }
 function start(){
  pauseActive?.()
  pauseActive=stop
  if(progress>=1)update(0)
  const begin=performance.now()-progress*duration
  label.textContent=t('Pause','Pausa')
  play.querySelector('svg').style.display='none'
  function tick(now){
   const p=Math.min(1,Math.max(0,(now-begin)/duration))
   update(reduce.matches?Math.floor(p*8)/8:p)
   if(p>=1)stop()
   else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 play.onclick=()=>frame?stop():start()
 slider.oninput=()=>{
  update((+slider.value-min)/(max-min))
  stop()
 }
 update((+slider.value-min)/(max-min))
 stop()
 group.hidden=false
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting&&frame)stop()
 }).observe(panel)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseActive?.()})
for(const panel of document.querySelectorAll('.pu-stage')){
 const lanes=JSON.parse(panel.dataset.lanes)
 const rows=[...panel.querySelectorAll('.pu-row')]
 const cars=[...panel.querySelectorAll('[data-arrival]')]
 const count=panel.querySelector('output'),result=panel.querySelector('.pu-staging-result')
 let last
 controls(panel,6400,n=>{
  if(n===last)return
  last=n
  count.textContent=n+' / '+lanes.length
  for(const el of cars){
   el.hidden=+el.dataset.arrival>n
   el.classList.toggle('pu-new',+el.dataset.arrival===n)
  }
  const totals=rows.map((row,i)=>{
   const number=lanes.slice(0,n).filter(lane=>lane===i+1).length
   row.querySelector('b').textContent=number
   return number
  })
  result.textContent=t('Car ','Auto ')+n+' → '+t('lane ','carril ')+lanes[n-1]+' · '+totals.join(' / ')
 })
}
for(const scene of document.querySelectorAll('.pu-road')){
 const car=scene.querySelector('[data-through]'),path=scene.querySelector('[data-route]')
 const distance=path.getTotalLength()
 controls(scene,distance>100?4600:1800,(_,pct)=>{
  const s=distance*pct
  const point=path.getPointAtLength(s),ahead=path.getPointAtLength(Math.min(distance,s+1))
  const angle=Math.atan2(ahead.y-point.y,ahead.x-point.x)*180/Math.PI
  car.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle})`)
 })
}
const action=document.querySelector('.pu-action')
const status=action.querySelector('[role=status]')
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
const links=[...document.querySelectorAll('.pu-nav a')]
const destinations=links.map(link=>document.querySelector(link.hash))
function highlight(){
 const index=destinations.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.38)
 links.forEach((link,i)=>{
  if(i===Math.max(0,index))link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
}
window.addEventListener('scroll',highlight,{passive:true})
window.addEventListener('resize',highlight)
highlight()
