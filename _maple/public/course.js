// Everything remains readable without scripts. PNG links and native video
// controls work even when the inline viewer or motion enhancements are unavailable.
const all=selector=>Array.from(document.querySelectorAll(selector))
const es=document.documentElement.lang==='es'
const dialog=document.querySelector('.diagram-viewer')
if(dialog?.showModal){
 const pane=dialog.querySelector('.diagram-pane')
 const image=pane.querySelector('img')
 const zoom=dialog.querySelector('[data-zoom]')
 const original=dialog.querySelector('[data-original]')
 function magnify(on,x=.5,y=.5){
  pane.classList.toggle('zoomed',on)
  zoom.setAttribute('aria-pressed',String(on))
  zoom.textContent=on?(es?'Ajustar':'Fit'):(es?'Ampliar':'Zoom')
  pane.scrollLeft=pane.scrollWidth*x-pane.clientWidth/2
  pane.scrollTop=pane.scrollHeight*y-pane.clientHeight/2
 }
 zoom.addEventListener('click',()=>magnify(!pane.classList.contains('zoomed')))
 image.addEventListener('click',event=>{
  const box=image.getBoundingClientRect()
  const scale=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight)
  magnify(!pane.classList.contains('zoomed'),.5+(event.clientX-box.left-box.width/2)/(image.naturalWidth*scale),.5+(event.clientY-box.top-box.height/2)/(image.naturalHeight*scale))
 })
 for(const link of all('[data-diagram]'))link.addEventListener('click',event=>{
  if(event.metaKey||event.shiftKey||event.ctrlKey||event.altKey)return
  event.preventDefault()
  dialog.querySelector('h2').textContent=link.dataset.diagram
  image.alt=link.querySelector('img').alt
  image.src=original.href=link.href
  dialog.showModal()
  magnify(false)
 })
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})
}
const videos=all('.course video, .course-library video')
for(const video of videos){
 video.addEventListener('play',()=>{for(const other of videos)if(other!==video&&!other.paused)other.pause()})
}
for(const group of all('.clip-cues')){
 const video=group.closest('figure').querySelector('video')
 const primary=video.getAttribute('src')
 group.hidden=false
 for(const btn of group.querySelectorAll('button'))btn.addEventListener('click',()=>{
  const src=btn.dataset.view||primary
  if(src!==video.getAttribute('src'))video.src=src
  video.currentTime=Number(btn.dataset.seek)
  if(video.getBoundingClientRect().top<58)video.scrollIntoView({block:'center'})
  video.play().catch(()=>video.focus())
 })
}
const links=all('.course-nav a')
if(links.length){
 const parts=links.map(link=>document.getElementById(link.hash.slice(1)))
 const menu=document.createElement('select')
 menu.setAttribute('aria-label',es?'Ir a una parte del capítulo':'Jump within the chapter')
 links.forEach((link,i)=>menu.add(new Option((es?'Cap. ':'Ch. ')+link.parentNode.dataset.number+' · '+link.textContent,link.hash,i===0)))
 menu.addEventListener('change',()=>{
  const section=parts[menu.selectedIndex]
  location.hash=menu.value
  section.tabIndex=-1
  section.focus({preventScroll:true})
 })
 links[0].parentNode.append(menu)
 let current=-1
 function mark(){
  const which=Math.max(0,parts.findLastIndex(part=>part.getBoundingClientRect().top<=130))
  if(which===current)return
  links[current]?.removeAttribute('aria-current')
  links[which].setAttribute('aria-current','location')
  menu.selectedIndex=which
  current=which
 }
 mark()
 document.addEventListener('scroll',mark,{passive:true})
}
if('IntersectionObserver' in window){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const once=new IntersectionObserver(entries=>{
  for(const {target,intersectionRatio} of entries){
   if(intersectionRatio<.34)continue
   once.unobserve(target)
   if(reduced.matches)continue
   target.classList.add('revealed')
  }
 },{threshold:.34})
 for(const target of all('[data-reveal]'))once.observe(target)
 const visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(!isIntersecting&&!target.paused&&document.pictureInPictureElement!==target&&!document.fullscreenElement)target.pause()
 })
 for(const video of videos)visibility.observe(video)
}
