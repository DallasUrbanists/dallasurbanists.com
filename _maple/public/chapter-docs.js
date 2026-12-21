import {pagePosition,focusPage,pageSwipe,toolbarTaps} from './document-view.js'
// Ordinary links still reach the cited PDF page if scripts or dialogs are unavailable.
const t=(en,es)=>document.documentElement.lang==='es'?es:en
const links=document.querySelectorAll('[data-chapter-pdf]')
if(links.length&&typeof HTMLDialogElement!=='undefined'&&HTMLDialogElement.prototype.showModal){
 const dialog=document.createElement('dialog')
 dialog.className='sheet-reader'
 dialog.setAttribute('aria-labelledby','sheet-title')
 dialog.innerHTML=`<header><strong id="sheet-title"></strong>
  <form method="dialog"><button autofocus>${t('Close','Cerrar')} ×</button></form></header>
  <div class="sheet-toolbar">
   <div class="sheet-browse">
    <button data-prev aria-label="${t('Previous page','Página anterior')}">←</button>
    <label>${t('Page','Página')} <input type="number" min="1" inputmode="numeric"> / <span></span></label>
    <button data-next aria-label="${t('Next page','Página siguiente')}">→</button>
   </div>
   <div><button data-less aria-label="${t('Zoom out','Reducir')}">−</button>
    <button data-fit>${t('Fit page','Ajustar')}</button>
    <button data-more aria-label="${t('Zoom in','Ampliar')}">+</button>
   </div>
  </div>
  <div class="sheet-canvas" tabindex="0" role="region" aria-label="${t('Document page','Página del documento')}">
   <img alt=""><p role="alert" hidden>${t('Preview unavailable. Use the PDF link below.','Vista previa no disponible. Usa el enlace al PDF de abajo.')}</p>
  </div>
  <div class="sheet-footer"><span role="status"></span>
   <button data-cited></button><a target="_blank" rel="noopener">${t('Open PDF','Abrir PDF')} ↗</a>
  </div>`
 document.body.append(dialog)
 const get=s=>dialog.querySelector(s)
 for(const area of ['header','.sheet-toolbar','.sheet-footer'])toolbarTaps(get(area))
 const canvas=get('.sheet-canvas'),image=get('img'),problem=get('p')
 const input=get('input'),prev=get('[data-prev]'),next=get('[data-next]'),cited=get('[data-cited]')
 const less=get('[data-less]'),more=get('[data-more]'),fit=get('[data-fit]')
 const scales=[1,1.5,2.5,4,6,10,16]
 let link,meta,page,zoom=0,loaded=false,position,layoutWidth,layoutHeight
 function remember(){
  if(!loaded||canvas.clientWidth!==layoutWidth||canvas.clientHeight!==layoutHeight)return
  const point=pagePosition(canvas)
  if(canvas.scrollWidth>layoutWidth)position.x=point.x
  if(canvas.scrollHeight>layoutHeight)position.y=point.y
 }
 canvas.addEventListener('scroll',remember)
 function layout(level=0,x=.5,y=.5){
  if(!loaded)return
  zoom=Math.max(0,Math.min(scales.length-1,level))
  const size=Math.min(canvas.clientWidth/image.naturalWidth,canvas.clientHeight/image.naturalHeight)
  image.style.width=Math.floor(image.naturalWidth*size*scales[zoom])+'px'
  layoutWidth=canvas.clientWidth
  layoutHeight=canvas.clientHeight
  position={x,y}
  focusPage(canvas,{x,y})
  remember()
  canvas.classList.toggle('sheet-swipe',!zoom&&Number(meta.total)>1)
  image.style.cursor=zoom?'zoom-out':'zoom-in'
  less.disabled=fit.disabled=!zoom
  more.disabled=zoom===scales.length-1
 }
 function step(delta){
  remember()
  layout(zoom+delta,position.x,position.y)
 }
 function show(n){
  const total=Number(meta.total)
  if(!Number.isInteger(n)||n<Number(input.min)||n>Number(input.max)){input.value=page;return}
  input.value=page=n
  prev.disabled=page<=Number(input.min)
  next.disabled=page>=Number(input.max)
  cited.hidden=page===Number(meta.pageNumber)
  get('a').href=meta.pdf+'#page='+page
  const text=t('Page ','Página ')+page+t(' of ',' de ')+total
  get('[role=status]').textContent=text
  image.alt=meta.document+' · '+text
  loaded=false
  zoom=0
  less.disabled=fit.disabled=more.disabled=true
  image.hidden=problem.hidden=true
  image.src=meta.images.endsWith('.jpg')?meta.images:meta.images+'-'+page+'.webp'
 }
 image.onload=()=>{
  if(!dialog.open)return
  loaded=true
  image.hidden=false
  layout()
  // Center the enlarged roll sheet on the same detail as the inline excerpt.
  if(meta.x)layout(innerWidth<600?5:4,Number(meta.x),Number(meta.y))
 }
 image.onerror=()=>{if(dialog.open)problem.hidden=false}
 image.onclick=e=>{
  const r=image.getBoundingClientRect()
  layout(zoom?0:2,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 prev.onclick=()=>show(page-1)
 next.onclick=()=>show(page+1)
 pageSwipe(canvas,delta=>{
  if(loaded&&!zoom&&Number(meta.total)>1)show(page+delta)
 })
 cited.onclick=()=>show(Number(meta.pageNumber))
 input.onchange=()=>show(input.valueAsNumber)
 input.onfocus=()=>input.select()
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}}
 fit.onclick=()=>layout()
 less.onclick=()=>step(-1)
 more.onclick=()=>step(1)
 dialog.onkeydown=e=>{
  if(e.target===input||e.ctrlKey||e.metaKey||e.altKey)return
  if(!zoom&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault()
   show(page+(e.key==='ArrowRight'?1:-1))
  }
 }
 function refit(){
  if(dialog.open&&loaded)layout(zoom,position.x,position.y)
 }
 if('ResizeObserver' in window)new ResizeObserver(refit).observe(canvas)
 else window.addEventListener('resize',refit)
 dialog.onclose=()=>{
  loaded=false
  image.removeAttribute('src')
  link.focus({preventScroll:true})
  const box=link.getBoundingClientRect()
  if(box.top<50||box.bottom>innerHeight)link.scrollIntoView({block:'center',behavior:'instant'})
 }
 for(const a of links)a.setAttribute('aria-haspopup','dialog')
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[data-chapter-pdf]')
   if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
   e.preventDefault()
   link=a
   meta=a.dataset
   a.dispatchEvent(new Event('chapter-document-open',{bubbles:true}))
   get('#sheet-title').textContent=meta.document
   input.min=meta.firstPage||1
   input.max=meta.lastPage||meta.total
   get('.sheet-browse').hidden=input.min===input.max
   get('label span').textContent=meta.total
   cited.textContent=t('Back to p. ','Volver a pág. ')+meta.pageNumber
   dialog.showModal()
   show(Number(meta.pageNumber))
 })
}
