import {libraryAccordion} from './library-accordion.js'
import {parseCSV} from './library-csv.js'

const es=document.documentElement.lang.startsWith('es')
const t=(en,sp)=>es?sp:en
const form=document.querySelector('.dl-filters')
const {q,topic,chapter,kind}=form.elements
const nav=[...document.querySelectorAll('[data-topic]')]
const groups=[...document.querySelectorAll('.dl-section')]
const status=document.querySelector('.dl-status')
const panels=libraryAccordion(document.querySelector('.dl-library'),status)
const mobile=matchMedia('(max-width:980px)')
const landscape=matchMedia('(orientation:landscape)')
const jump=node('button','','dl-show')
jump.type='submit'
form.append(jump)
const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const clean=text=>fold(text).replace(/[\s._/–-]+/g,' ').trim()
const words=s=>clean(s).split(' ').filter(Boolean)
const records=[...document.querySelectorAll('.dl-card')].map(el=>{
 const topics=el.dataset.topics.split(' ')
 const chapters=el.dataset.chapters.split(' ')
 const index=clean([el.dataset.alternate,el.dataset.key==='transit'?'bus stops paradas de autobus buses trenes': '',el.querySelector('.dl-head').textContent,el.querySelector('.dl-summary').textContent,el.querySelector('.dl-credit').textContent,
  el.querySelector('.dl-notes').textContent,el.querySelector('.dl-context').textContent,...topics.map(v=>nav.find(n=>n.dataset.topic===v).textContent)].join(' '))
 const files=[...el.querySelectorAll('a[download]')].map(a=>fold(a.pathname.split('/').pop()))
 return {el,topics,chapters,index,files}
})
function filter(sync=true){
 const keys=words(q.value)
 const filename=fold(q.value.trim())
 const exact=records.some(r=>r.files.includes(filename))
 const counts=new Map(nav.map(n=>[n.dataset.topic,0]))
 let total=0
 for(const {el,index,chapters,topics,files} of records){
  const match=(!chapter.value||chapters.includes(chapter.value))&&(!kind.value||kind.value===el.dataset.kind)&&(exact?files.includes(filename):keys.every(k=>index.includes(k)))
  if(match)for(const k of ['',...topics])counts.set(k,counts.get(k)+1)
  el.hidden=!match||(!!topic.value&&!topics.includes(topic.value))
  if(!el.hidden)total++
 }
 for(const group of groups){
  group.hidden=!group.querySelector('.dl-card:not([hidden])')
  group.querySelector('h2').hidden=!!topic.value
 }
 nav.forEach((n,i)=>{
  const key=n.dataset.topic
  n.setAttribute('aria-current',String(topic.value===key))
  n.querySelector('span').textContent=counts.get(key)
  const opt=topic.options[i]
  opt.textContent=opt.textContent.replace(/\(\d+\)$/,`(${counts.get(key)})`)
 })
 const count=status.querySelector('span')
 count.textContent=t(`${total} of ${records.length} datasets`,`${total} de ${records.length} conjuntos`)
 if(topic.value)count.append(node('span',' · '+topic.selectedOptions[0].text.replace(/ \(\d+\)$/,''),'dl-topic-name'))
 status.querySelector('button').hidden=![q,topic,chapter,kind].some(d=>d.value)
 jump.hidden=status.querySelector('button').hidden
 jump.textContent=total?t('Show '+total+(total===1?' dataset':' datasets'),'Ver '+total+(total===1?' conjunto':' conjuntos'))+' ↓':t('No matches · Clear filters','Sin resultados · Borrar filtros')
 document.querySelector('.dl-empty').hidden=total!==0
 panels.prune()
 if(sync){
  const url=new URL(location.href)
  for(const field of [q,topic,chapter,kind]){
   if(field.value.trim())url.searchParams.set(field.name,field.value.trim())
   else url.searchParams.delete(field.name)
  }
  url.hash=''
  history.replaceState(null,'',url)
 }
}
function restore(){
 const url=new URL(location.href)
 for(const field of [q,topic,chapter,kind]){
  const val=url.searchParams.get(field.name)||''
  field.value=field===q||[...field.options].some(item=>item.value===val)?val:''
 }
 filter(false)
 const target=document.getElementById(url.hash.slice(1))
 if(target?.matches('.dl-card,.dl-section h2')){
  if(target.hidden||target.closest('.dl-section').hidden){
   form.reset()
   filter()
   history.replaceState(null,'',location.pathname+url.hash)
  }
  requestAnimationFrame(()=>target.scrollIntoView({block:'start'}))
 }
}
form.hidden=false
form.id='dl-filters'
form.tabIndex=-1
status.hidden=false
status.tabIndex=-1
document.querySelector('.dl-library').classList.add('dl-ready')
form.addEventListener('input',e=>{
 filter()
 if(e.target===q&&q.value&&matchMedia('(max-width:980px)').matches){
  const view=window.visualViewport
  if(view&&view.height<140){
   // Some landscape keyboards only leave enough room for the input itself.
   const box=q.getBoundingClientRect()
   if(box.top<view.offsetTop||box.bottom>view.offsetTop+view.height)
    q.scrollIntoView({block:'center',behavior:'instant'})
  }else if(form.getBoundingClientRect().top>40)form.scrollIntoView({block:'start'})
 }
})
// Android Chrome adjusts its scroll position again as the keyboard closes.
function afterKeyboard(input,reveal){
 const keyboard=window.visualViewport?.height<innerHeight-100
 input.blur()
 reveal()
 if(keyboard)setTimeout(()=>{if(!document.activeElement.matches('input,select'))reveal()},350)
}
form.addEventListener('submit',e=>{
 e.preventDefault()
 filter()
 if(e.submitter===jump&&!document.querySelector('.dl-empty').hidden&&document.activeElement!==q){
  status.querySelector('button').click()
  return
 }
 afterKeyboard(q,()=>status.scrollIntoView({block:'start',behavior:'instant'}))
 status.focus({preventScroll:true})
})
status.querySelector('button').addEventListener('click',()=>{
 form.reset()
 filter()
 if(!mobile.matches)return q.focus()
 form.focus({preventScroll:true})
 form.scrollIntoView({block:'start',behavior:'instant'})
})
const returnLink=node('a',t('↑ Filters','↑ Filtros'),'dl-return')
status.append(returnLink)
for(const link of [returnLink,document.querySelector('.dl-top')]){
 link.href='#dl-filters'
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  history.replaceState(null,'',location.pathname+location.search)
  form.focus({preventScroll:true})
  form.scrollIntoView({block:'start'})
 })
}
nav.forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 topic.value=a.dataset.topic
 filter()
 if(status.getBoundingClientRect().top<0)status.scrollIntoView()
}))
window.addEventListener('popstate',restore)
restore()

// Remember a card or open table before the long page reflows on rotation.
let wide=landscape.matches,settling,active
const stable=()=>!settling&&wide===landscape.matches
function remember(){
 if(!stable()||!mobile.matches)return
 const middle=document.elementFromPoint(innerWidth/2,innerHeight/2)
 active=middle?.closest('.dl-preview[open],.dl-notes[open],.dl-card,.dl-filters')
}
window.addEventListener('scroll',remember,{passive:true})
landscape.addEventListener('change',()=>{
 clearTimeout(settling)
 const target=active
 settling=setTimeout(()=>{
  wide=landscape.matches
  settling=null
  if(mobile.matches&&target?.offsetWidth&&!document.activeElement.matches('input')){
   if(target.matches('.dl-preview[open]'))target.dispatchEvent(new Event('dl-rotate'))
   else target.scrollIntoView({block:'start',behavior:'instant'})
  }
  remember()
 },350)
})

for(const {el} of records){
 const copy=el.querySelector('.dl-copy')
 const label=copy.textContent
 let timer
 copy.hidden=false
 copy.addEventListener('click',async()=>{
  const url=location.origin+location.pathname+'#'+el.id
  try{
   await navigator.clipboard.writeText(url)
   copy.textContent=t('Link copied','Enlace copiado')
   clearTimeout(timer)
   timer=setTimeout(()=>{copy.textContent=label},2000)
  }catch{window.prompt(t('Copy this link','Copia este enlace'),url)}
 })
 const details=el.querySelector('.dl-preview')
 let loaded=false
 details.addEventListener('toggle',async()=>{
  if(!details.open)return
  if(loaded){details.dispatchEvent(new Event('dl-reopen'));return}
  loaded=true
  const guide=details.querySelector('.dl-guide')
  guide.textContent=t('Loading table…','Cargando la tabla…')
  try{
   const res=await fetch(details.dataset.url)
   if(!res.ok)throw Error('CSV '+res.status)
   const [headers,...rows]=parseCSV(await res.text())
   preview(details,headers,rows,el.dataset.key==='traffic-evening')
  }catch{
   loaded=false
   guide.textContent=t('Showing the first rows only. Reopen to retry or download the CSV.','Solo se muestran las primeras filas. Vuelve a abrir la tabla o descarga el CSV.')
  }
 })
}

function node(tag,text,cls){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(cls)el.className=cls
 return el
}

function preview(details,headers,rows,pairs){
 const table=details.querySelector('table')
 const guide=details.querySelector('.dl-guide')
 const scroll=details.querySelector('.dl-scroll')
 const pageSize=8
 const original=headers.slice()
 const collator=new Intl.Collator(es?'es':'en',{numeric:true,sensitivity:'base'})
 const digits=new Intl.NumberFormat(es?'es-US':'en-US',{maximumFractionDigits:2})
 if(pairs){
  headers.splice(2,2,t('4 lanes (s)','4 carriles (s)'),t('3 lanes (s)','3 carriles (s)'),t('Change (s)','Cambio (s)'))
  for(const row of rows)row.push(String(Number(row[3])-Number(row[2])))
 }
 const numbers=headers.map((_,i)=>rows.every(r=>!r[i]||/^-?\d+(\.\d+)?$/.test(r[i])))
 const display=(v,i)=>pairs&&i>=2?(i===4&&+v>0?'+':'')+digits.format(+v):v
 const terms=rows.map(r=>fold(r.join(' ')+(pairs?' '+r.map(display).join(' '):'')))
 let shown,sort=-1,direction=1,page=0
 const tools=node('div','','dl-tabletools')
 const search=node('input')
 search.type='search'
 search.enterKeyHint='search'
 search.placeholder=t('Find in this table','Buscar en esta tabla')
 search.setAttribute('aria-label',search.placeholder+' · '+table.getAttribute('aria-label'))
 const result=node('span')
 result.setAttribute('role','status')
 const prev=node('button',t('← Previous','← Anterior'))
 const next=node('button',t('Next →','Siguiente →'))
 prev.type=next.type='button'
 tools.append(search,result,prev,next)
 guide.textContent=t('Select a column heading to sort. Scroll sideways for more columns.','Selecciona un encabezado para ordenar. Desliza la tabla para ver más columnas.')
 if(pairs)guide.textContent+=' '+t('Change is three lanes minus four, in seconds. The preview rounds to two decimals. The CSV has the original times.','El cambio es el tiempo con tres carriles menos el de cuatro, en segundos. La vista redondea a dos decimales. El CSV conserva los tiempos originales.')
 if(pairs){
  const runs=new Map()
  for(const row of rows){
   if(!runs.has(row[0]))runs.set(row[0],{n:0,total:0})
   const run=runs.get(row[0])
   run.n++
   run.total+=Number(row[4])
  }
  const change=digits.format([...runs.values()].reduce((sum,r)=>sum+r.total/r.n,0)/runs.size)
  guide.before(node('p',t('Average added time across the '+runs.size+' runs was '+change+' seconds. Each run counts equally.','El aumento promedio fue de '+change+' segundos. Cada una de las '+runs.size+' simulaciones tiene el mismo peso.'),'dl-average'))
 }
 guide.after(tools)
 const paging=node('form','','dl-page')
 const pageLabel=node('label',t('Page ','Página '))
 const pageInput=node('input'),pageCount=node('span')
 pageInput.type='number'
 pageInput.inputMode='numeric'
 pageInput.min=1
 pageInput.required=true
 pageInput.enterKeyHint='go'
 pageInput.onfocus=()=>pageInput.select()
 pageLabel.append(pageInput,pageCount)
 paging.append(pageLabel,node('button',t('Go','Ir')))
 paging.onsubmit=e=>{
  e.preventDefault()
  page=pageInput.valueAsNumber-1
  draw()
  afterKeyboard(pageInput,showMatches)
  scroll.focus({preventScroll:true})
 }
 scroll.after(paging)
 // Export all matching rows in the displayed order with the original field
 // names and precision. The travel-time difference is a preview-only column.
 const download=node('button','','dl-matches')
 download.type='button'
 paging.after(download)
 const reset=node('button',t('Reset table','Restablecer tabla'),'dl-reset')
 reset.type='button'
 download.after(reset)
 reset.onclick=()=>{
  sort=-1
  direction=1
  search.value=''
  update()
  reveal(initialColumn)
  showMatches()
  scroll.focus({preventScroll:true})
 }
 download.onclick=()=>{
  const line=row=>row.slice(0,original.length).map(s=>'"'+s.replaceAll('"','""')+'"').join(',')
  const data=[original,...shown].map(line).join('\r\n')+'\r\n'
  const url=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}))
  const a=node('a')
  a.href=url
  a.download=details.dataset.url.split('/').pop().replace(/\.csv$/,'-selection-'+shown.length+'.csv')
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 const head=table.tHead.rows[0]
 const labels=headers.map((name,i)=>{
  const th=head.cells[i]||node('th')
  if(!th.parentElement){th.scope='col';head.append(th)}
  const button=node('button',name)
  const long=name.length>20||rows.some(row=>row[i]?.length>40)
  if(long&&i)th.classList.add('dl-long')
  else if(name.length>11&&i)th.classList.add('dl-medium')
  button.type='button'
  th.replaceChildren(button)
  button.addEventListener('click',()=>{
   direction=sort===i?-direction:1
   sort=i
   update()
   reveal(i)
   showMatches()
  })
  return th
 })
 // Native column navigation avoids repeated swipes on wide tables. Account
 // for the pinned first column when moving by touch or tabbing the headings.
 const chooser=node('label',t('Jump to column','Ir a la columna'),'dl-columns')
 const column=node('select')
 headers.forEach((name,i)=>column.add(new Option(name,i)))
 chooser.append(column)
 tools.append(chooser)
 let selected=0,restoring=false
 function reveal(i){
  selected=column.selectedIndex=i
  restoring=true
  const offset=labels[i].getBoundingClientRect().left-labels[0].closest('table').getBoundingClientRect().left
  const pinned=getComputedStyle(labels[0]).position==='sticky'?labels[0].offsetWidth:0
  scroll.scrollLeft=i?offset-pinned:0
  requestAnimationFrame(()=>{restoring=false})
 }
 column.addEventListener('change',()=>{reveal(column.selectedIndex);showMatches()})
 labels.forEach((th,i)=>{
  th.querySelector('button').addEventListener('focus',e=>{
   if(e.target.matches(':focus-visible'))reveal(i)
  })
 })
 function resize(){
  chooser.hidden=scroll.scrollWidth<=scroll.clientWidth+1
 }
 resize()
 new ResizeObserver(resize).observe(scroll)
 let previousLeft=0,rowIndex=0
 scroll.addEventListener('scroll',()=>{
  if(!stable())return
  const top=labels[0].getBoundingClientRect().bottom
  rowIndex=Math.max(0,[...table.tBodies[0].rows].findIndex(tr=>tr.getBoundingClientRect().bottom>top+1))
  if(scroll.scrollLeft===previousLeft)return
  previousLeft=scroll.scrollLeft
  if(restoring||chooser.hidden)return
  const pinned=getComputedStyle(labels[0]).position==='sticky'?labels[0].offsetWidth:0
  const left=scroll.getBoundingClientRect().left+pinned
  const index=scroll.scrollLeft<1?0:labels.findIndex((th,i)=>i>0&&th.getBoundingClientRect().right>left+Math.min(44,th.offsetWidth/2))
  if(index>=0)selected=column.selectedIndex=index
 },{passive:true})
 function update(){
  const keys=fold(search.value.trim()).split(/\s+/)
  shown=rows.filter((_,i)=>keys.every(k=>terms[i].includes(k)))
  if(sort>=0)shown.sort((a,b)=>{
   const x=a[sort],y=b[sort]
   if(!x||!y)return Number(!x)-Number(!y)
   return direction*(numbers[sort]?Number(x)-Number(y):collator.compare(x,y))
  })
  labels.forEach((th,i)=>{
   if(i===sort)th.setAttribute('aria-sort',direction>0?'ascending':'descending')
   else th.removeAttribute('aria-sort')
  })
  page=0
  draw()
 }
 function draw(){
  const start=page*pageSize
  const chunk=shown.slice(start,start+pageSize)
  result.textContent=chunk.length?`${digits.format(start+1)}–${digits.format(start+chunk.length)} ${t('of','de')} ${digits.format(shown.length)}`:t('No matching rows','Sin coincidencias')
  prev.disabled=page===0
  next.disabled=start+pageSize>=shown.length
  next.hidden=prev.hidden=shown.length<=pageSize
  paging.hidden=shown.length<=pageSize
  pageInput.max=Math.max(1,Math.ceil(shown.length/pageSize))
  pageInput.value=page+1
  pageCount.textContent=t(' of ',' de ')+digits.format(+pageInput.max)
  reset.hidden=!search.value.trim()&&sort<0&&!page
  download.hidden=!shown.length||(!search.value.trim()&&sort<0)
  download.textContent=t('↓ CSV · '+digits.format(shown.length)+(shown.length===1?' row':' rows'),'↓ CSV · '+digits.format(shown.length)+(shown.length===1?' fila':' filas'))+' · '+t('original columns','columnas originales')
  table.tBodies[0].replaceChildren(...chunk.map(r=>{
   const tr=node('tr')
   r.forEach((value,i)=>{
    const td=node('td',display(value,i)||'—',numbers[i]?'dl-num':'')
    if(pairs&&i===4)td.classList.add('dl-diff')
    tr.append(td)
   })
   return tr
  }))
  scroll.scrollTop=0
  rowIndex=0
  resize()
  if(selected)reveal(selected)
 }
 function showMatches(intro=false){
  if(!mobile.matches||!details.open)return
  const bar=getComputedStyle(status).position==='sticky'?status.offsetHeight:0
  const top=details.getBoundingClientRect().top
  const room=innerHeight-bar-scroll.getBoundingClientRect().top+top
  const start=intro&&room>220?top:tools.getBoundingClientRect().top
  window.scrollBy({top:start-bar-5,behavior:'instant'})
  active=details
 }
 search.addEventListener('input',()=>{
  update()
  if(search.value&&tools.getBoundingClientRect().top>100)showMatches()
 })
 search.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing)return
  e.preventDefault()
  afterKeyboard(search,showMatches)
 })
 prev.addEventListener('click',()=>{page--;draw();showMatches()})
 next.addEventListener('click',()=>{page++;draw();showMatches()})
 function restoreTable(){
  resize()
  reveal(selected)
  const row=table.tBodies[0].rows[rowIndex]
  if(row)scroll.scrollTop+=row.getBoundingClientRect().top-labels[0].getBoundingClientRect().bottom
  showMatches()
 }
 details.addEventListener('dl-rotate',restoreTable)
 details.addEventListener('dl-reopen',restoreTable)
 // Keep the timestamp pinned and show the reader's language on small screens.
 const initialColumn=details.closest('[data-key="transcript"]')&&matchMedia('(max-width:660px),(orientation:landscape) and (max-height:500px)').matches
  ?headers.indexOf(t('en','es')):0
 update()
 if(initialColumn>0)reveal(initialColumn)
 const box=details.getBoundingClientRect()
 if(box.top<innerHeight&&box.bottom>0)showMatches(true)
}
