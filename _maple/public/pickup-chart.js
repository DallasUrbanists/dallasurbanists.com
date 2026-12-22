import {linkButton,pageURL,metricKeys as keys,comparisonId} from './sharing.js'
const tabs=document.querySelector('.pu-tabs')
const choices=[...tabs.querySelectorAll('button')]
const bars=[...document.querySelectorAll('.pu-bar')].map(link=>({link,values:JSON.parse(link.dataset.values)}))
const full=document.querySelector('.pu-full')
function compare(index){
 if(full){
  const url=new URL(full.href)
  if(index)url.searchParams.set('metric',keys[index])
  else url.searchParams.delete('metric')
  full.href=url
  for(const {link} of bars)link.search=url.search
 }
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
choices.forEach((button,i)=>button.onclick=()=>{
 compare(i)
 if(full)history.replaceState({...history.state,pickupMetric:keys[i]},'')
})
// Keep old shared metric links usable without changing which schools each scene serves.
const metric=keys.indexOf((full&&history.state?.pickupMetric)||new URLSearchParams(location.search).get('metric'))
if(metric>0)compare(metric)

// Only carry the selected measure, never unrelated search parameters.
export function pickupURL(anchor='compare'){
 const selected=choices.findIndex(button=>button.getAttribute('aria-pressed')==='true')
 const url=pageURL(anchor==='compare'?comparisonId(keys[selected]):anchor)
 if(selected>0&&anchor!=='compare')url.searchParams.set('metric',keys[selected])
 return url
}
const es=document.documentElement.lang==='es'
const comparison=linkButton(es?'Compartir comparación':'Share comparison',()=>pickupURL(),
 es?'Copiar enlace a la comparación':'Copy comparison link')
tabs.closest('.pu-chart').querySelector('.pu-kicker').append(comparison)
// Back from the exhibit should land on the same chart, even when readers
// originally entered the chapter at a timestamp or another exhibit.
if(full)for(const link of [full,...bars.map(bar=>bar.link)]){
 link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  history.replaceState(history.state,'','#compare')
 })
}

// The long chapter reflows by several screens when a phone turns.
// Retain the comparison or the animation that was being read, not the old scroll offset.
if(full&&matchMedia('(pointer:coarse)').matches){
 const panels=[document.querySelector('#merge'),full.closest('.pu-chart')]
 const orientation=matchMedia('(orientation:portrait)')
 let portrait=orientation.matches,focusPanel,settling
 function remember(){
  if(settling||portrait!==orientation.matches)return
  const nav=document.querySelector('.course-nav')
  const inset=getComputedStyle(nav).position==='sticky'?nav.offsetHeight:0
  const center=(innerHeight+inset)/2
  focusPanel=panels.find(panel=>{
   const {top,bottom}=panel.getBoundingClientRect()
   return top<=center&&bottom>=center
  })
 }
 orientation.addEventListener('change',()=>{
  clearTimeout(settling)
  settling=setTimeout(()=>{
   if(focusPanel&&!document.querySelector('dialog[open]')&&!document.fullscreenElement){
    focusPanel.scrollIntoView({block:'start',behavior:'instant'})
   }
   portrait=orientation.matches
   settling=null
   remember()
  },350)
 })
 window.addEventListener('scroll',remember,{passive:true})
 window.addEventListener('pageshow',remember)
 remember()
}
