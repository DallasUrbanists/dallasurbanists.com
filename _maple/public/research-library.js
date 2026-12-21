import {libraryAccordion} from './library-accordion.js'
import {bibliography} from './research-export.js'
import {pagePosition,focusPage,pageSwipe,toolbarTaps} from './document-view.js'
const es=document.documentElement.lang==='es'
const t=(en,sp)=>es?sp:en
const $=sel=>document.querySelector(sel)
const all=sel=>Array.from(document.querySelectorAll(sel))
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/(\d),(\d{3})/g,'$1$2').replace(/[’']/g,'').replace(/[\/._–—-]/g,' ')
const form=$('.rl-form')
const panels=libraryAccordion($('.rl'),$('.rl-resultbar'))
const {q,topic,kind,format,chapter,publisher}=form.elements
const fields=[q,topic,kind,format,chapter,publisher]
const more=$('.rl-more'),controls=$('#rl-options'),savedButton=$('.rl-saved'),clear=$('.rl-clear')
const phone=matchMedia('(max-width:960px), (max-height:500px)')
const jump=document.createElement('button')
jump.type='button'
jump.className='rl-show-results'
form.append(jump)
let previousSearch
const evidence=$('.rl-evidence'),expand=$('.rl-allclaims')
const nav=all('.rl-nav a'),cases=all('.rl-case'),status=$('.rl-resultbar strong'),notice=$('.rl-toast')
const groups=all('.rl-group')
const cards=all('.rl-card').map(el=>({
 el,record:JSON.parse(el.dataset.record),index:norm(el.dataset.text),topics:el.dataset.topicList.split(' '),
 chapters:el.dataset.chapters.split(' '),save:el.querySelector('.rl-save')
}))
const storageKey='maple-research-saved-v1'
const saved=new Set()
let local=true,onlySaved=false,expanded=false,timer
function readSaved(){
 try{
  const values=JSON.parse(localStorage.getItem(storageKey)||'[]')
  if(!Array.isArray(values))return
  saved.clear()
  for(const v of values)if(cards.some(d=>d.record.id===v))saved.add(v)
 }catch{local=false}
}
function say(msg){
 clearTimeout(timer)
 notice.textContent=msg
 timer=setTimeout(()=>notice.textContent='',3000)
}
async function copy(text,msg){
 try{await navigator.clipboard.writeText(text);say(msg)}
 catch{window.prompt(t('Copy this text','Copia este texto'),text)}
}
function showFilters(open){
 controls.hidden=!open
 more.setAttribute('aria-expanded',String(open))
}
function writeURL(hash=''){
 const u=new URL(location.href)
 for(const f of fields){
  if(f.value.trim())u.searchParams.set(f.name,f.value.trim())
  else u.searchParams.delete(f.name)
 }
 if(onlySaved)u.searchParams.set('saved','1')
 else u.searchParams.delete('saved')
 u.hash=hash
 history.replaceState(null,'',u)
}
function filter(sync=true){
 const terms=norm(q.value).trim().split(/\s+/).filter(Boolean)
 const match=text=>terms.every(word=>text.includes(word))
 const counts=new Map(nav.map(a=>[a.dataset.topic,0]))
 const visible=new Set()
 const credits=!!(onlySaved||terms.length||kind.value==='credit'||['audio','art'].includes(format.value)||publisher.value)
 for(const {el,record:r,index,topics,chapters,save} of cards){
  const isSaved=saved.has(r.id)
  save.setAttribute('aria-pressed',String(isSaved))
  save.querySelector('span').textContent=isSaved?t('Saved','Guardada'):t('Save','Guardar')
  const matchesFormat=format.value==='archived'?!!r.archive_url:!format.value||format.value===el.dataset.format
  const fits=(!onlySaved||isSaved)&&match(index)&&(!chapter.value||chapters.includes(chapter.value))&&(!kind.value||kind.value===el.dataset.kind)&&matchesFormat&&(!publisher.value||publisher.value===el.dataset.publisher)
  const categories=[...topics,'all']
  if(credits||el.dataset.kind!=='credit')categories.push('')
  if(fits)for(const cat of categories)counts.set(cat,counts.get(cat)+1)
  el.hidden=!fits||!categories.includes(topic.value)
  if(!el.hidden)visible.add(String(r.id))
 }
 for(const group of groups){
  group.hidden=!group.querySelector('.rl-card:not([hidden])')
  group.querySelector('h2').hidden=!!topic.value&&topic.value!=='all'
 }
 for(const [index,a] of nav.entries()){
  const k=a.dataset.topic
  a.querySelector('span').textContent=counts.get(k)
  a.setAttribute('aria-current',String(topic.value===k))
  const opt=topic.options[index]
  opt.textContent=opt.textContent.replace(/ \(\d+\)$/,'')+' ('+counts.get(k)+')'
 }
 const n=visible.size
 jump.hidden=!fields.some(f=>f.value)&&controls.hidden
 jump.textContent=n?t('Show '+n+(n===1?' source':' sources'),'Ver '+n+(n===1?' fuente':' fuentes'))+' ↓':t('No matches · See options','Sin resultados · Ver opciones')+' ↓'
 $('.rl-scope').hidden=!onlySaved
 const filterCount=[topic,kind,format,publisher].filter(f=>f.value).length
 more.textContent=t('More filters','Más filtros')+(filterCount?' ('+filterCount+')':'')
 savedButton.setAttribute('aria-pressed',String(onlySaved))
 savedButton.textContent=t('Saved','Guardadas')+' ('+saved.size+')'
 clear.hidden=!onlySaved&&!fields.some(f=>f.value)
 status.textContent=n+' '+(n===1?t('source','fuente'):t('sources','fuentes'))+(topic.value?' · '+topic.selectedOptions[0].text.replace(/ \(\d+\)$/,''):'')
 updateExport(n)
 $('.rl-empty').hidden=!!n
 $('.rl-empty h2').textContent=onlySaved&&!saved.size?t('No saved sources yet','Aún no hay fuentes guardadas'):t('No matching sources','Sin coincidencias')
 $('.rl-empty p').textContent=onlySaved&&!saved.size?t('Clear filters, then use Save on any source. Your list stays in this browser.','Borra los filtros y pulsa Guardar en una fuente. La lista se conserva en este navegador.'):t('Try fewer words or clear a filter.','Prueba con menos palabras o borra un filtro.')
 $('.rl-empty button').hidden=!q.value
 const eligible=cases.filter(c=>{
  const ids=c.dataset.ids.split(' ')
  return ids.some(v=>visible.has(v))&&(!terms.length||match(norm(c.dataset.keywords)))
 })
 const showAll=expanded||!clear.hidden
 for(const c of cases)c.hidden=!eligible.includes(c)||(!showAll&&eligible.indexOf(c)>=3)
 evidence.hidden=!eligible.length||onlySaved
 expand.hidden=eligible.length<=3||!clear.hidden
 expand.textContent=expanded?t('Show fewer questions','Ver menos preguntas'):t('See all '+cases.length+' questions','Ver las '+cases.length+' preguntas')
 expand.setAttribute('aria-expanded',String(showAll))
 panels.prune()
 if(sync)writeURL()
}
function reset(){
 form.reset()
 onlySaved=false
 expanded=false
 showFilters(false)
}
async function restore(){
 const u=new URL(location.href)
 for(const f of fields){
  const v=u.searchParams.get(f.name)||''
  f.value=f===q||[...f.options].some(opt=>opt.value===v)?v:''
 }
 onlySaved=u.searchParams.get('saved')==='1'
 showFilters([kind,format,publisher].some(f=>f.value)||(topic.value&&matchMedia('(max-width:960px)').matches))
 filter(false)
 const anchor=document.getElementById(u.hash.slice(1))
 if(!anchor||!anchor.closest('.rl'))return
 const card=anchor.closest('.rl-card')
 const claim=anchor.closest('.rl-case')
 if(anchor.closest('[hidden]')&&!claim){
  reset()
  const group=anchor.closest('.rl-group')
  if(group?.id==='topic-credits')topic.value='credits'
  filter(false)
  writeURL(u.hash)
 }
 if(claim){
  if(claim.hidden||evidence.hidden){reset();writeURL(u.hash)}
  expanded=true
  filter(false)
  if(!await panels.open(claim))return
 }
 const page=Number(anchor.dataset.page)
 const viewer=page&&card?.querySelector('.rl-frame')
 if(viewer){
  if(!await panels.open(viewer))return
  const select=viewer.querySelector('select')
  if(select&&+select.value!==page){
   select.value=page
   select.dispatchEvent(new Event('change'))
  }
 }
 const dest=viewer||card||anchor
 requestAnimationFrame(()=>{
  if(viewer&&viewer.querySelector('.rl-sheet'))revealPreview(viewer)
  else dest.scrollIntoView({block:'start'})
  if(viewer)viewer.querySelector('select,button')?.focus({preventScroll:true})
  else if(card)card.focus({preventScroll:true})
 })
}
readSaved()
form.hidden=false
$('.rl').classList.add('rl-ready')
for(const el of all('.rl-save,.rl-copy,.rl-cite,.rl-preview,.rl-print,.rl-exportnote,.rl-archives'))el.hidden=false
form.addEventListener('input',event=>{
 filter()
 if(event.target!==q||!q.value||!matchMedia('(max-width:960px)').matches)return
 const viewport=window.visualViewport
 if(viewport&&viewport.height<140){
  const b=q.getBoundingClientRect()
  if(b.top<viewport.offsetTop||b.bottom>viewport.offsetTop+viewport.height)q.scrollIntoView({block:'center',behavior:'instant'})
 }else if(form.getBoundingClientRect().top>40)form.scrollIntoView({block:'start'})
})
form.tabIndex=-1
for(const link of [$('.rl-return'),$('.rl-back')]){
 link.href='#research'
 link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  writeURL()
  form.focus({preventScroll:true})
  form.scrollIntoView({block:'start'})
 })
}
function showMatches(includeQuestions){
 const viewport=window.visualViewport
 const keyboard=viewport&&viewport.height<innerHeight-100
 q.blur()
 filter()
 const target=includeQuestions&&!evidence.hidden?evidence:$('#rl-results')
 const focus=target===evidence?evidence.querySelector('h2')||evidence:status
 const reveal=()=>target.scrollIntoView({block:'start',behavior:'instant'})
 focus.tabIndex=-1
 focus.focus({preventScroll:true})
 reveal()
 // Chrome settles its scroll position after the Android keyboard disappears.
 if(keyboard)setTimeout(()=>{if(document.activeElement===focus)reveal()},350)
}
jump.onclick=()=>showMatches(false)
form.addEventListener('submit',e=>{
 e.preventDefault()
 showMatches(true)
})
more.onclick=()=>{
 showFilters(controls.hidden)
 jump.hidden=!fields.some(f=>f.value)&&controls.hidden
}
clear.onclick=()=>{
 previousSearch=null
 reset()
 filter()
 if(!phone.matches)return q.focus()
 form.focus({preventScroll:true})
 form.scrollIntoView({block:'start'})
}
savedButton.onclick=()=>{
 const on=!onlySaved
 if(on)previousSearch={values:fields.map(f=>f.value),open:!controls.hidden,expanded}
 reset()
 onlySaved=on
 if(!on&&previousSearch){
  fields.forEach((f,i)=>f.value=previousSearch.values[i])
  showFilters(previousSearch.open)
  expanded=previousSearch.expanded
  previousSearch=null
 }
 filter()
 if(phone.matches)$('#rl-results').scrollIntoView({block:'start'})
}
for(const a of nav)a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 topic.value=a.dataset.topic
 filter()
 if($('#rl-results').getBoundingClientRect().top<0)$('#rl-results').scrollIntoView()
}
expand.onclick=()=>{expanded=!expanded;filter()}
$('.rl-empty button').onclick=()=>{$('#lookup').value=q.value;$('#find').click()}
function getRows(){return cards.filter(r=>!r.el.hidden).map(d=>d.record)}
// Opening a sticky disclosure used to send its links back to the top of the
// full list. Reuse the original controls in a phone dialog at the current card.
const downloads=$('.rl-export'),summary=downloads.querySelector('summary')
const exportButton=document.createElement('button')
exportButton.type='button'
exportButton.className='rl-download-button'
exportButton.setAttribute('aria-haspopup','dialog')
downloads.after(exportButton)
const panel=document.createElement('dialog')
panel.className='rl-download'
panel.setAttribute('aria-labelledby','rl-download-title')
panel.innerHTML=`<header><strong id="rl-download-title"></strong><form method="dialog"><button autofocus>${t('Close','Cerrar')} ×</button></form></header><p></p>`
$('.rl').append(panel)
const actions=downloads.querySelector('div')
function updateExport(n){
 const mobile=phone.matches&&!!panel.showModal
 downloads.hidden=!n||mobile
 exportButton.hidden=!n||!mobile
 summary.textContent=t('Export bibliography','Exportar bibliografía')+' ('+n+')'
 exportButton.textContent=t('Export','Exportar')+' ('+n+')'
 const count=n+' '+(n===1?t('source','fuente'):t('sources','fuentes'))
 panel.querySelector('strong').textContent=t('Export ','Exportar ')+count
 panel.querySelector('p').textContent=onlySaved
  ?t('Includes only saved sources in these results.','Incluye solo las fuentes guardadas de estos resultados.')
  :t('Includes the current results. Choose Saved to export your bookmarks.','Incluye los resultados actuales. Elige Guardadas para exportar tu selección.')
 panel.querySelector('p').textContent+=' '+t('Use CSV for spreadsheets or BibTeX and RIS for citation managers.','Usa CSV para hojas de cálculo o BibTeX y RIS para gestores de citas.')
 if(!n&&panel.open)panel.close()
}
phone.addEventListener('change',()=>{updateExport(getRows().length);panels.prune()})
exportButton.onclick=()=>{
 panel.append(actions)
 panel.showModal()
}
panel.onclose=()=>downloads.insertBefore(actions,downloads.querySelector('.rl-exportnote'))
for(const a of all('.rl-export [data-ext]'))a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 const ext=a.dataset.ext
 const rows=getRows()
 const blob=new Blob([bibliography(rows,ext)],{type:({csv:'text/csv',ris:'application/x-research-info-systems',bib:'application/x-bibtex'})[ext]+';charset=utf-8'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 const scope=onlySaved?'saved':fields.some(f=>f.value)?'filtered':'research'
 link.download='maple-sources-'+document.documentElement.lang+'-'+scope+'-'+rows.length+'.'+ext
 document.body.append(link)
 link.click()
 link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),20000)
})
$('.rl-print').onclick=()=>{
 if(panel.open)panel.close()
 window.print()
}
// Only request the current sheet. Keep page-specific links independent of search filters.
const sideways=matchMedia('(orientation:landscape)')
function revealPreview(box){
 const controls=box.querySelector('.rl-pager,.rl-sheet-tools')
 if(!controls||!phone.matches){box.scrollIntoView({block:'start'});return}
 const bar=$('.rl-resultbar')
 const inset=getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0
 const start=sideways.matches?controls:box
 const top=start.getBoundingClientRect().top
 const end=box.querySelector('.rl-sheet').getBoundingClientRect().bottom
 const y=end-top>innerHeight-inset-12?controls.getBoundingClientRect().top:top
 window.scrollBy({top:y-inset-5,behavior:'instant'})
}
// Source cards can shift many screens as the Library changes column count.
let activePreview,activeCard,rotating,wide=sideways.matches
function rememberPreview(){
 if(rotating||wide!==sideways.matches)return
 activeCard=document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.rl-card')
 activePreview=all('.rl-frame:not([hidden]) .rl-sheet').find(view=>{
  const r=view.getBoundingClientRect()
  return r.height&&r.top<innerHeight*.85&&r.bottom>innerHeight*.15
 })
}
window.addEventListener('scroll',rememberPreview,{passive:true})
sideways.addEventListener('change',()=>{
 clearTimeout(rotating)
 const view=activePreview
 const card=activeCard
 rotating=setTimeout(()=>{
  if(view?.offsetWidth&&phone.matches){
   revealPreview(view.closest('.rl-frame'))
   if(view.readingPoint)focusPage(view,view.readingPoint)
  }else if(card?.offsetWidth&&phone.matches)card.scrollIntoView({block:'start',behavior:'instant'})
  rotating=null
  wide=sideways.matches
  rememberPreview()
 },350)
})
function preparePreview(box,button){
 const view=box.querySelector('.rl-sheet')
 box.querySelectorAll('.rl-pager,.rl-sheet-tools').forEach(toolbarTaps)
 function mark(){
  if(rotating||wide!==sideways.matches)return
  const point=pagePosition(view)
  if(!view.scrollTop)point.y=0
  if(!view.scrollLeft)point.x=0
  view.readingPoint=point
 }
 view.addEventListener('scroll',mark,{passive:true})
 const close=document.createElement('button')
 close.type='button'
 close.className='rl-dismiss'
 close.textContent=t('Close preview ×','Cerrar vista previa ×')
 close.onclick=()=>button.click()
 box.append(close)
 requestAnimationFrame(()=>{
  if(!view.isConnected)return
  mark()
  revealPreview(box)
  rememberPreview()
 })
}
function readPages(el,reader){
 const choose=reader.querySelector('select'),total=Number(reader.dataset.pages)
 const cited=Number(reader.dataset.start)
 if(!choose.options.length){
  for(let n=1;n<=total;n++){
   const label=t('Page ','Página ')+n+(n===cited&&cited>1?t(' · cited page',' · página citada'):'')
   choose.add(new Option(label,String(n)))
  }
 }
 const view=reader.querySelector('.rl-sheet'),img=view.querySelector('img')
 const failure=view.nextElementSibling
 const status=reader.querySelector('[role=status]')
 const previous=reader.querySelector('[data-step="-1"]'),next=reader.querySelector('[data-step="1"]')
 const zoom=Array.from(reader.querySelectorAll('[data-zoom]'))
 const scales=[1,1.5,2,3,4,6,8]
 let level=0
 const resize=step=>{
  const point=pagePosition(view)
  level=step?level+step:0
  img.style.width=(100*scales[level])+'%'
  if(level)focusPage(view,point)
  else view.scrollTo(0,0)
  view.classList.toggle('rl-swipe',!level)
  for(const b of zoom)b.disabled=+b.dataset.zoom>0?level===scales.length-1:level===0
 }
 const anchor=()=>el.id+'-p'+choose.value
 const show=(page,sync=true)=>{
  choose.value=String(page)
  previous.disabled=page===1
  next.disabled=page===total
  status.textContent='PDF '+page+'/'+total
  const title=choose.selectedOptions[0].textContent
  img.alt=title
  failure.hidden=true
  img.src=reader.dataset.images+'-'+page+'.webp'
  view.scrollTo(0,0)
  reader.querySelector('[data-full]').href=el.querySelector('.rl-open').href+'#page='+page
  if(sync)writeURL(anchor())
 }
 img.onerror=()=>{failure.hidden=false}
 pageSwipe(view,delta=>{
  const page=+choose.value+delta
  if(!level&&page>=1&&page<=total)show(page)
 })
 for(const b of zoom)b.onclick=()=>resize(+b.dataset.zoom)
 choose.onchange=()=>show(+choose.value)
 previous.onclick=()=>show(+choose.value-1)
 next.onclick=()=>show(+choose.value+1)
 reader.querySelector('[data-page-link]').onclick=()=>copy(location.origin+location.pathname+'#'+anchor(),t('Page link copied','Enlace a la página copiado'))
 const target=document.getElementById(location.hash.slice(1))
 const start=el.contains(target)?Number(target.dataset.page):0
 show(start||cited,false)
 resize(0)
}
for(const {el,record:r,save} of cards){
 save.onclick=()=>{
  const had=saved.has(r.id)
  if(had)saved.delete(r.id)
  else saved.add(r.id)
  try{localStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{local=false}
  filter(false)
  if(el.hidden)savedButton.focus({preventScroll:true})
  say(!local?t('Browser storage unavailable. Changes last until reload.','Sin almacenamiento. Los cambios duran hasta recargar.'):had?t('Removed from saved sources','Se quitó de guardadas'):t('Saved in this browser','Guardada en este navegador'))
 }
 el.querySelector('.rl-copy').onclick=()=>copy(location.origin+location.pathname+'#'+el.id,t('Source link copied','Enlace copiado'))
 el.querySelector('.rl-cite').onclick=()=>copy(el.querySelector('.rl-citation').textContent,t('Citation copied','Cita copiada'))
 const button=el.querySelector('.rl-preview')
 const buttonLabel=button?.textContent
 if(r.archive_url)for(const a of el.querySelectorAll('.rl-parts a')){
  const page=/^#page=(\d+)$/.exec(a.hash)?.[1]
  if(page&&a.href.split('#')[0]===r.url.split('#')[0]&&el.querySelector('[data-page="'+page+'"]'))a.href='#'+el.id+'-p'+page
 }
 if(!button)continue
 const box=el.querySelector('.rl-frame')
 panels.register(box,button,(opening,restoreFocus)=>{
  if(opening&&!box.hidden)return
  button.setAttribute('aria-expanded',String(opening))
  button.textContent=opening?t('Close PDF','Cerrar PDF'):buttonLabel
  box.hidden=!opening
  box.replaceChildren()
  if(!opening&&location.hash.startsWith('#'+el.id+'-p'))writeURL(el.id)
  if(!opening&&restoreFocus){
   button.focus({preventScroll:true})
   const rect=button.getBoundingClientRect()
   if(rect.top<60||rect.bottom>innerHeight)button.scrollIntoView({block:'center',behavior:'instant'})
  }
  if(opening&&el.querySelector('template')){
   box.append(el.querySelector('template').content.cloneNode(true))
   preparePreview(box,button)
   const reader=box.querySelector('.rl-reader')
   if(reader){readPages(el,reader);return}
   const view=box.querySelector('.rl-sheet'),sheet=view.querySelector('img')
   const scales=['100%','2400px','4000px','6400px']
   let level=1
   const resize=next=>{
    const center=pagePosition(view)
    level=next
    sheet.style.width=scales[level]
    focusPage(view,center)
    for(const b of box.querySelectorAll('[data-scale]'))b.disabled=level===0?+b.dataset.scale<=0:level===scales.length-1&&+b.dataset.scale>0
   }
   for(const b of box.querySelectorAll('[data-scale]'))b.onclick=()=>resize(+b.dataset.scale?level+(+b.dataset.scale):0)
   for(const b of box.querySelectorAll('[data-pan]'))b.onclick=()=>view.scrollBy(+b.dataset.pan*view.clientWidth*.8,0)
   resize(level)
   view.scrollTo(0,0)
  }else if(opening){
   const iframe=document.createElement('iframe')
   iframe.title=r.title
   iframe.referrerPolicy='no-referrer'
   iframe.src=el.querySelector('.rl-open').href
   const note=document.createElement('p')
   note.textContent=t('If the preview is unavailable, choose Open PDF above.','Si no aparece la vista previa, usa Abrir PDF arriba.')
   box.append(note,iframe)
  }
 })
}
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null){readSaved();filter(false)}})
window.addEventListener('hashchange',restore)
window.addEventListener('pageshow',e=>{if(e.persisted){readSaved();restore()}})
restore()
