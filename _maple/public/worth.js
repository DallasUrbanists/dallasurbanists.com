// Originals and all comparison pairs are available as ordinary links without JS.
const chapter=document.querySelector('.worth')
const es=document.documentElement.lang==='es'
const t=(a,b)=>es?b:a
const all=(selector,root=chapter)=>Array.from(root.querySelectorAll(selector))
function switcher(root,selector,select){
 const buttons=all(selector,root)
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  select(i)
 })
 root.querySelector('.wd-switch').hidden=false
}

function mountPhotos(dialog){
 if(!dialog?.showModal)return
 const pane=dialog.querySelector('.wd-pane'),image=pane.querySelector('img')
 const zoom=dialog.querySelector('[data-big]'),count=dialog.querySelector('[data-index-photo]')
 const prev=dialog.querySelector('[data-back-photo]'),next=dialog.querySelector('[data-next-photo]')
 let album=[],at=0
 function enlarge(on,x=.5,y=.5){
  pane.classList.toggle('wd-big',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.textContent=on?t('Fit','Ajustar'):t('Zoom','Ampliar')
  pane.scrollLeft=on?image.offsetWidth*x-pane.clientWidth/2:0
  pane.scrollTop=on?image.offsetHeight*y-pane.clientHeight/2:0
 }
 function display(i){
  at=(i+album.length)%album.length
  const original=album[at].querySelector('img')
  image.width=Number(original.getAttribute('width'))
  image.height=Number(original.getAttribute('height'))
  image.alt=original.alt
  image.src=album[at].href
  dialog.querySelector('p').textContent=original.alt
  count.textContent=(at+1)+' / '+album.length
  prev.hidden=next.hidden=count.hidden=album.length===1
  enlarge(false)
 }
 for(const link of all('[data-wd-image]')){
  link.setAttribute('aria-haspopup','dialog')
  link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   event.preventDefault()
   album=all('[data-wd-image]',link.closest('[data-album]')).filter(el=>!el.closest('[hidden]'))
   display(album.indexOf(link))
   dialog.showModal()
  })
 }
 zoom.onclick=()=>enlarge(!pane.classList.contains('wd-big'))
 image.onclick=event=>{
  const box=image.getBoundingClientRect()
  enlarge(!pane.classList.contains('wd-big'),(event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height)
 }
 prev.onclick=()=>display(at-1)
 next.onclick=()=>display(at+1)
 dialog.addEventListener('keydown',event=>{
  if(pane.classList.contains('wd-big')||album.length<2)return
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
  event.preventDefault()
  display(at+(event.key==='ArrowRight'?1:-1))
 })
 dialog.onclick=event=>{
  const r=dialog.getBoundingClientRect()
  if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close()
 }
}

function mountRetail(root){
 const bars=all('[data-retail]',root),extra=root.querySelector('[data-more-retail]')
 const heading=root.querySelector('h3'),note=root.querySelector('.wd-retail-note')
 const years=all('[data-year-wd]',root)
 let year=1
 function update(){
  const values=bars.map(row=>Number(row.dataset.retail.split(',')[year]))
  const max=extra.checked?140:80
  heading.textContent=t('Retail establishments in ','Comercios minoristas en ')+years[year].textContent
  bars.forEach((row,i)=>{
   row.hidden=i>=4&&!extra.checked
   row.querySelector('strong').textContent=values[i]
   row.style.setProperty('--n',values[i]/max*100+'%')
  })
  const total=extra.checked?bars.length:4
  const rank=values.slice(0,total).filter(n=>n>values[0]).length+1
  note.textContent=t(
   `With ${values[0]} stores, Maple ranked ${rank} of ${total} in this comparison.`,
   `Con ${values[0]} comercios, Maple ocupó el lugar ${rank} de ${total} en esta comparación.`)
 }
 switcher(root,'[data-year-wd]',i=>{year=i;update()})
 extra.onchange=update
 if(extra.checked)update()
}

function mountPairs(root){
 const pairs=all('[data-pair-view]',root)
 const select=i=>pairs.forEach((pair,j)=>pair.hidden=i!==j)
 switcher(root,'[data-pair]',select)
 select(0)
}

function mountShare(root){
 const button=root.querySelector('button'),link=root.querySelector('a'),status=root.querySelector('[role=status]')
 button.hidden=false
 button.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(link.href)
   status.textContent=t('Link copied.','Enlace copiado.')
  }catch{
   const box=document.createElement('input')
   box.readOnly=true
   box.value=link.href
   box.setAttribute('aria-label',link.textContent)
   status.textContent=t('Copy this link. ','Copia este enlace. ')
   status.append(box)
   box.select()
  }
 }
}
mountPhotos(chapter.querySelector('.wd-view'))
mountRetail(chapter.querySelector('.wd-census'))
mountPairs(chapter.querySelector('.wd-clean'))
mountShare(chapter.querySelector('.wd-share'))
