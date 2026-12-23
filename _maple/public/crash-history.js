import {mapView,timelineView,severityLegend} from './crash-views.js'
import {detailView} from './crash-detail.js'
import {stories,cases,reports,scenes} from './crash-stories.js'

const root=document.querySelector('#crash-history')
const one=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)]
const act=(key,fn)=>one('[data-act="'+key+'"]').onclick=fn
const es=document.documentElement.lang.startsWith('es'),locale=es?'es-US':'en-US'
const t=(en,sp)=>es?sp:en,fmt=n=>n.toLocaleString(locale)
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const field=k=>one('#ch-'+k)
const label=(id,v)=>field(id).querySelector('input[value="'+v+'"]')?.parentElement.textContent||''
const scope=r=>label('scope',r.status),severity=r=>label('severity',r.sev)
const locationName=r=>es?r.location.replace('exact location unknown','ubicación exacta desconocida').replace('possible Maple endpoint','posible extremo de Maple').replace('Alley near','Callejón cerca de').replace(' near ',' cerca de ').replace(' at ',' y ').replace(' between ',' entre ').replace(' and ',' y '):r.location
const day=new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const clock=new Intl.DateTimeFormat(locale,{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'UTC'})
const when=r=>day.format(r.at)+' · '+clock.format(r.at)
const short=r=>[when(r),locationName(r),severity(r)].join(' · ')
const tip=field('tip'),hide=()=>tip.hidden=true
function tooltip(text,x,y){
 tip.textContent=text;tip.hidden=false
 tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x-tip.offsetWidth/2))+'px'
 tip.style.top=(y-tip.offsetHeight<18?y+14:y-tip.offsetHeight-14)+'px'
}
window.addEventListener('scroll',hide,{passive:true})
const form=one('#search-cases'),count=field('count')
const api={one,act,t,h,es,short,scope,locationName,when,severity,tooltip,hide,fmt,locale,filterDates}
const {open,group}=detailView(api)
const material=JSON.parse(root.dataset.news)
material['21595302'].push(
 [t('Grossman Law · Crash summary identifying Fermín','Grossman Law · Resumen que identifica a Fermín'),'https://www.injuryrelief.com/blog/accident-reports/fermin-torres-duran-accident/'],
 [t('Junko Yoshida · What is known about the Waymo vehicle','Junko Yoshida · Lo que se sabe del vehículo de Waymo'),'https://junkoyoshidaparis.substack.com/p/fatality-in-dallas-no-one-knows-enough'])
material['18813906'].push(
 [t('NBC 5 · Remfu’s mother on forgiving the driver','NBC 5 · La madre de Remfu habla de perdonar al conductor'),'https://www.nbcdfw.com/news/local/he-took-my-baby-from-me-says-mother-of-man-killed-by-suspected-drunken-driver/2926353/'],[t('NBC 5 · Hudnall Street','NBC 5 · Calle Hudnall'),'https://www.nbcdfw.com/news/local/1-hit-by-vehicle-critically-injured-after-leaving-dallas-bar-police/2917354/'])
material['21779582']=[[t('Possible dispatch match on the same block. Case number unconfirmed.','Posible llamada en la misma cuadra. Número de caso sin confirmar.'),'https://www.allsafe.app/usa_texas_dallas_police_incident.php?incident_number=26-2131869']]
material['21751799']=[
 [t('Possible dispatch match at 6:50 p.m., ten minutes after the reported crash time','Posible llamada a las 6:50 p.m., diez minutos después de la hora del choque'),'https://www.allsafe.app/usa_texas_dallas_police_incident.php?incident_number=26-2045485'],
 [t('DFW Crash Data · Same dispatch record','DFW Crash Data · Misma llamada'),'https://dfwcrashdata.com/accidents/major-accident-maple-ave-111526']]
function index(r){
 // The source records give local Dallas wall time. Keep that time in every visitor's browser.
 r.at=Date.parse(r.date+'T'+r.time+':00Z')
 r.news=material[r.id]||[]
 if(r.more)r.news.push([r.more.includes('fox4')?'FOX 4':r.more.includes('dallasvoice')?'Dallas Voice':t('City of Dallas FAQ (PDF)','Preguntas de la ciudad (PDF)'),r.more])
 r.media={report:!!reports[r.id],animation:!!(scenes[r.id]||r.replay),scene:!!scenes[r.id],reel:!!r.replay,story:!!stories[r.id],news:r.news.some(([,url])=>!/(allsafe\.app|dfwcrashdata\.com|dallascityhall\.com)/.test(url))}
 r.text=normalize([r.id,r.case,r.fars,r.location,locationName(r),r.date,when(r),r.time,r.date.split('-').slice(1).join('/')+'/'+r.date.slice(0,4),stories[r.id]?.name,stories[r.id]?.copy,cases[r.id],r.event,r.collision,...Object.values(r.facts||{}),...(r.vehicles||[]).flatMap(v=>Object.values(v)),...r.modes||[],severity(r),r.news.map(n=>n[0])].join(' '))
 return r
}
let db=[],rows=[],page=0,sort='date',dir=-1,map,time
const size=20
function renderTable(){
 const rank=r=>({date:r.at,location:locationName(r),sev:['K','A','B','C','N','99'].indexOf(r.sev),report:+r.media.report,animation:r.media.scene?2:+r.media.reel})[sort]
 const compare=new Intl.Collator(locale,{numeric:true})
 rows.sort((a,b)=>dir*(sort==='location'?compare.compare(rank(a),rank(b)):rank(a)-rank(b))||b.at-a.at)
 for(const b of all('[data-sort]')){
  const on=b.dataset.sort===sort
  b.querySelector('span').textContent=on?dir>0?'↑':'↓':'↕'
  b.parentElement.setAttribute('aria-sort',on?dir>0?'ascending':'descending':'none')
 }
 const offset=page*size,last=Math.ceil(rows.length/size)-1
 const nav=(index,text,name=text)=>`<button type="button" data-next="${index}" aria-label="${name}" ${index===page||index<0||index>last?'disabled':''}>${text}</button>`
 {
  const el=one('.ch-pages')
  el.innerHTML=rows.length?`<span>${fmt(offset+1)}–${fmt(Math.min(offset+size,rows.length))} ${t('of','de')} ${fmt(rows.length)}</span>`+
   (last>0?nav(0,'«',t('First page','Primera página'))+nav(page-1,'‹',t('Previous page','Página anterior'))+'<b>'+fmt(page+1)+' / '+fmt(last+1)+'</b>'+nav(page+1,'›',t('Next page','Página siguiente'))+nav(last,'»',t('Last page','Última página')):''):''
 }
 const none=`<span aria-label="${t('None on file','Sin archivo')}">—</span>`
 one('.ch-table tbody').innerHTML=rows.slice(offset,offset+size).map(r=>{
  const name=stories[r.id]?.short
  return `<tr data-id="${r.id}"><td><button aria-label="${h(short(r))}">${day.format(r.at)}</button><small>${clock.format(r.at)}</small></td>
   <td>${name?'<strong>'+h(name)+'</strong>':''}${h(locationName(r))}<small>${scope(r)} · ${r.id}</small></td>
   <td><i data-sev="${r.sev}"></i>${severity(r)}</td>
   <td data-column="${t('Report','Informe')}">${r.media.report?'<b>PDF</b>':none}</td><td data-column="${t('Animation','Animación')}">${r.media.scene?'<b>▶ '+t('Scene','Escena')+'</b>':r.media.reel?'<b>▶ '+t('Shared','Conjunta')+'</b>':none}</td></tr>`
 }).join('')
}
function changedChoices(group){
 return [...group.querySelectorAll('input[type=checkbox]')].filter(box=>box.checked!==box.defaultChecked).length
}
function apply(keepWindow=false){
 const anchor=sections.findLast(el=>el.getBoundingClientRect().top<=100)
 const before=anchor?.getBoundingClientRect().top
 hide()
 const val=k=>field(k).value
 // All checked is unrestricted, including crashes without a recorded category.
 // An empty array deliberately matches nothing.
 const selected=k=>{
  const boxes=[...field(k).querySelectorAll('input[type=checkbox]')]
  return boxes.every(box=>box.checked)?null:boxes.filter(box=>box.checked).map(box=>box.value)
 }
 const [sev,media,scope,series,mode,year]=['severity','media','scope','series','mode','year'].map(selected)
 const from=val('from'),to=val('to')
 const words=normalize(val('query')).split(' ')
 const matches=db.filter(r=>(!sev||sev.includes(r.sev))&&(!media||media.some(k=>r.media[k]))&&
  (!scope||scope.includes(r.status))&&(!series||series.some(k=>r[k]))&&
  (!mode||mode.some(k=>r.modes?.includes(k)))&&(!year||year.includes(r.date.slice(0,4)))&&
  (!from||r.date>=from)&&(!to||r.date<=to)&&words.every(q=>r.text.includes(q)))
 for(const set of all('.ch-set')){
  const total=changedChoices(set)
  set.querySelector('legend span').textContent=total?'('+total+')':''
 }
 api.legend.setAllowed(sev)
 year?.sort()
 time(matches,from||(year?.length?year[0]+'-01-01':''),to||(year?.length?year.at(-1)+'-12-31':''),keepWindow&&(field('follow').checked||anchor===one('#crash-time')))
 if(anchor){
  const top=anchor.getBoundingClientRect().top
  const target=anchor===one('#records')&&before<0?92:before
  window.scrollBy({top:top-target,behavior:'instant'})
 }
}
let slide
function expand(show){
 const toggle=one('[data-act=filters]')
 if(show===(!form.hidden&&!form.inert))return
 const anchor=sections.findLast(section=>section.getBoundingClientRect().top<=100)
 const y=anchor?.getBoundingClientRect().top
 const work=form.parentElement
 const current=form.hidden?innerWidth:form.getBoundingClientRect().left
 slide?.cancel()
 form.hidden=false
 form.inert=!show
 toggle.setAttribute('aria-expanded',show)
 if(!show)toggle.focus({preventScroll:true})
 else if(!anchor&&nav.getBoundingClientRect().top>innerHeight*.25)nav.scrollIntoView({behavior:'instant'})
 const rect=form.getBoundingClientRect()
 const gap=parseFloat(getComputedStyle(work).columnGap)
 const right=work.getBoundingClientRect().right
 const edge=work.closest('.page').getBoundingClientRect()
 const outset=right-edge.right+parseFloat(getComputedStyle(work.closest('.page')).paddingRight)
 const closed=-(rect.width+gap-outset)
 function align(){
  if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'})
  trackSection()
 }
 function finish(){
  form.hidden=!show
  slide?.cancel()
  slide=null
  align()
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
 const from=show&&current===innerWidth?closed:rect.left-current
 const keyframe=(margin,offset)=>({marginRight:margin+'px',transform:'translateX('+offset+'px)'})
 slide=form.animate([keyframe(from,current-rect.left+from),keyframe(show?0:closed,show?0:right-rect.left+closed)],
  {duration:280,easing:'cubic-bezier(.22,.72,.25,1)',fill:'both'})
 const motion=slide
 slide.onfinish=finish
 function follow(){
  if(slide!==motion)return
  align()
  requestAnimationFrame(follow)
 }
 follow()
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const measures=['crashes','injuries','deaths'].map(key=>{
 const box=field(key),number=box.querySelector('strong'),label=box.querySelector('span')
 let frame,fade,current=0,target=null
 return (value,text)=>{
  if(value!==null)label.textContent=text
  if(value===target)return
  const toggle=(value===null)!==(target===null)
  target=value
  cancelAnimationFrame(frame)
  if(toggle){
   const opacity=box.hidden?0:Number(getComputedStyle(box).opacity)
   fade?.cancel()
   box.hidden=false
   if(reducedMotion.matches)box.hidden=value===null
   else{
    fade=box.animate([{opacity},{opacity:value===null?0:1}],{duration:190,easing:'ease-out'})
    fade.onfinish=()=>{box.hidden=target===null}
   }
  }
  if(value===null)return
  const from=toggle?0:current,start=performance.now()
  function tick(now){
   const progress=reducedMotion.matches?1:Math.min(1,Math.max(0,(now-start)/520))
   current=Math.round(from+(value-from)*(1-(1-progress)**3))
   number.textContent=fmt(current)
   if(progress<1)frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
})
function renderSummary(filtered){
 const included=key=>one('#ch-severity input[value="'+key+'"]').checked
 const showInjuries=['A','B','C'].some(included)
 const total=rows.length
 // Severity describes the crash. The two outcome fields count people.
 const injuries=showInjuries?rows.reduce((sum,r)=>sum+(r.injured??0),0):null
 const deaths=included('K')?rows.reduce((sum,r)=>sum+r.killed,0):null
 const result=filtered
  ?(total===1?t('crash matches your filters','choque coincide con tus filtros'):t('crashes match your filters','choques coinciden con tus filtros'))
  :t('crashes in the default view','choques en la vista inicial')
 const stats=[
  [total,result],
  [injuries,injuries===1?t('person reported injured','persona reportada como lesionada'):t('people reported injured','personas reportadas como lesionadas')],
  [deaths,deaths===1?t('person killed','persona fallecida'):t('people killed','personas fallecidas')]
 ]
 stats.forEach(([value,text],i)=>measures[i](value,text))
 // Announce only the final values, never intermediate ticker frames.
 count.classList.add('ch-audible')
 count.textContent=stats.filter(([v])=>v!==null).map(([v,text])=>fmt(v)+' '+text).join('. ')
 field('total').textContent=filtered?t(`Full collection: ${fmt(db.length)} crashes. `,`Colección completa: ${fmt(db.length)} choques. `):t('The default view excludes crashes outside or likely outside the corridor. ','La vista inicial excluye los choques que ocurrieron o probablemente ocurrieron fuera del corredor. ')
 field('injury-note').textContent=showInjuries?t('Injury counts include possible injuries. ','El total incluye las posibles lesiones. ')+
  (rows.some(r=>r.injured==null)?t('Some records lack injury counts. ','Algunos registros no indican cuántas personas resultaron lesionadas. '):''):''
}
// Keep the full drawer selection available to pan beyond the visible dates.
function filterDates(list){
 rows=list.slice()
 const n=all('.ch-set').filter(changedChoices).length+Number(!!field('query').value.trim())+Number(!!(field('from').value||field('to').value))+Number(field('follow').checked)
 renderSummary(n>0)
 const badge=one('[data-act=filters] span')
 badge.textContent=n;badge.hidden=!n
 const reset=field('reset-all')
 if(!n&&document.activeElement===reset)one('[data-act=filters]').focus({preventScroll:true})
 reset.hidden=!n
 field('matches').textContent=fmt(rows.length)+t(' crashes',' choques')
 one('.ch-empty').hidden=!!rows.length
 page=0;renderTable();map?.(rows)
}
function route(){
 const r=db.find(r=>'#case-'+r.id===location.hash)
 if(r)open(r)
 if(location.hash==='#search-cases')expand(true)
 if(location.hash==='#scope')one('#scope').open=true
}
async function data(name){
 const res=await fetch('/maple/data/'+name+'.json')
 if(!res.ok)throw Error(name+' '+res.status)
 return res.json()
}
const nav=one('.ch-jumps'),links=all('.ch-jumps a')
const sections=links.map(a=>one(a.hash))
function trackSection(){
 root.style.setProperty('--nav-h',nav.offsetHeight+'px')
 const edge=Math.max(96,nav.offsetHeight+18)
 const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2
 const current=bottom?links.length-1:Math.max(0,sections.findLastIndex(el=>el.getBoundingClientRect().top<=edge))
 const active=links[current]
 for(const link of links){
  if(link===active)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
 nav.style.setProperty('--x',active.offsetLeft+'px')
 nav.style.setProperty('--width',active.offsetWidth+'px')
}
for(const a of all('a[href="#scope"]'))a.onclick=()=>{one('#scope').open=true}
window.addEventListener('scroll',trackSection,{passive:true})
const layoutObserver=new ResizeObserver(trackSection)
for(const el of [nav,...links,...sections,form])layoutObserver.observe(el)
trackSection()
function setupFullscreen(){
 const home=tip.parentElement
 for(const button of all('.ch-full')){
  const panel=button.closest('.ch-panel'),enter=button.title
  const footer=panel.querySelector('.ch-time-status,.ch-map-overlay')
  new ResizeObserver(()=>panel.style.setProperty('--footer-height',footer.offsetHeight+'px')).observe(footer)
  function sync(){
   const active=document.fullscreenElement===panel||panel.classList.contains('ch-expanded')
   if(active===panel.classList.contains('ch-fullscreen'))return
   hide()
   panel.classList.toggle('ch-fullscreen',active)
   button.title=active?t('Exit fullscreen','Salir de pantalla completa'):enter
   button.setAttribute('aria-label',button.title)
   // A tooltip outside the fullscreen element would be hidden by the browser.
   if(active)panel.append(tip)
   else home.append(tip)
   button.focus({preventScroll:true})
   if(!active)requestAnimationFrame(()=>{
    const bar=button.closest('.compact-toolbar')
    const top=bar.getBoundingClientRect().top
    const inset=nav.offsetHeight
    if(top<inset||top>innerHeight/2)window.scrollBy({top:top-inset,behavior:'instant'})
   })
  }
  document.addEventListener('fullscreenchange',sync)
  button.onclick=async()=>{
   if(document.fullscreenElement===panel)return document.exitFullscreen()
   if(!panel.classList.contains('ch-expanded')&&document.fullscreenEnabled){
    try{await panel.requestFullscreen();return}catch{/* Use the viewport on unsupported devices. */}
   }
   panel.classList.toggle('ch-expanded')
   sync()
  }
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&panel.classList.contains('ch-expanded')&&!document.querySelector('dialog[open]')){
    panel.classList.remove('ch-expanded')
    sync()
   }
  })
 }
}
async function init(){
 setupFullscreen()
 db=(await data('crash-history')).map(index)
 api.lastDay=Date.parse(db[0].date)+86400000
 Object.assign(api,{open,group})
 api.legend=severityLegend(api)
 time=timelineView(api)
 form.onsubmit=e=>e.preventDefault()
 form.oninput=e=>{
  if(e.target.name==='year')field('from').value=field('to').value=''
  else if([field('from'),field('to')].includes(e.target))for(const box of all('#ch-year input'))box.checked=true
  apply(!e.target.matches('[name=year],[type=date]'))
 }
 form.onreset=()=>setTimeout(()=>{sort='date';dir=-1;field('follow').checked=false;apply()},0)
 act('clear',()=>form.reset())
 for(const button of all('.ch-bulk button'))button.onclick=()=>{
  const group=button.closest('fieldset')
  for(const box of group.querySelectorAll('input'))box.checked=button.dataset.check==='all'
  const years=group===field('year')
  if(years)field('from').value=field('to').value=''
  apply(!years)
 }
 for(const button of all('.ch-set legend button'))button.onclick=()=>{
  const options=button.closest('fieldset').querySelector('div')
  options.hidden=!options.hidden
  button.setAttribute('aria-expanded',!options.hidden)
 }
 act('filters',()=>expand(form.inert||form.hidden))
 act('dismiss',()=>expand(false))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!one('.ch-fullscreen')&&!form.hidden&&!document.querySelector('dialog[open]'))expand(false)
 })
 one('#records').onclick=e=>{
  const btn=e.target.closest('button'),row=e.target.closest('tr[data-id]')
  if(row){open(db.find(r=>r.id===row.dataset.id));return}
  if(btn?.dataset.sort){
   dir=sort===btn.dataset.sort?-dir:['report','animation','date'].includes(btn.dataset.sort)?-1:1
   sort=btn.dataset.sort;page=0;renderTable()
  }else if(btn?.dataset.next){
   page=Number(btn.dataset.next);renderTable()
   one('#records').scrollIntoView()
   one('tbody button')?.focus({preventScroll:true})
  }
 }
 for(const a of all('.ch-profile'))a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();open(db.find(r=>'#case-'+r.id===a.hash))
 }
 window.addEventListener('hashchange',route)
 apply();route()
 try{map=mapView(api);map(rows)}
 catch(e){console.error(e);field('map-count').textContent=t('Map unavailable. Use the table below.','Mapa no disponible. Usa la tabla.')}
}
init().catch(e=>{
 console.error(e)
 count.classList.remove('ch-audible')
 count.innerHTML=t('Could not load records. Reload or ','No se pudieron cargar los datos. Recarga o ')+'<a href="/maple/data/crash-history.json">'+t('download JSON','descarga JSON')+'</a>'
})
