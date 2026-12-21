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
 // A reader can jump back to the start of the section already in view.
 const label=new Option('','',true,true)
 label.disabled=label.hidden=true
 menu.add(label)
 links.forEach(link=>menu.add(new Option(link.textContent,link.hash)))
 menu.addEventListener('change',()=>{
  if(!menu.value)return
  const section=parts[menu.selectedIndex-1]
  location.hash=menu.value
  menu.selectedIndex=0
  section.scrollIntoView({block:'start'})
  section.tabIndex=-1
  section.focus({preventScroll:true})
 })
 const back=document.createElement('button')
 back.className='course-top'
 back.type='button'
 back.textContent=es?'↑ Inicio':'↑ Top'
 back.setAttribute('aria-label',es?'Volver arriba':'Back to top')
 back.onclick=()=>{
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
  window.scrollTo(0,0)
  document.querySelector('.mast .menu').focus({preventScroll:true})
 }
 links[0].parentNode.append(menu,back)
 let current=-1
 function mark(){
  const which=Math.max(0,parts.findLastIndex(part=>part.getBoundingClientRect().top<=130))
  if(which===current)return
  links[current]?.removeAttribute('aria-current')
  links[which].setAttribute('aria-current','location')
  label.textContent=(es?'Cap. ':'Ch. ')+links[which].parentNode.dataset.number+' · '+links[which].textContent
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

// Reflow can move a photo thousands of pixels when a long chapter rotates.
// Keep the whole crossing, including its controls, above the fold together.
function revealPhoto(link){
 const crossing=link.closest('.rd-photos')
 const top=(crossing?.querySelector('.street-frames')||link).getBoundingClientRect().top
 const bottom=(crossing?.querySelector('.rd-scrub')||link).getBoundingClientRect().bottom
 const nav=document.querySelector('.course-nav')
 const inset=nav&&getComputedStyle(nav).position==='sticky'?nav.offsetHeight:0
 if(top<inset||bottom>innerHeight)
  window.scrollBy({top:(top+bottom-innerHeight-inset)/2,behavior:'instant'})
}

function trackPhotoRotation(){
 if(!('IntersectionObserver' in window))return
 const orientation=matchMedia('(orientation:portrait)')
 const visible=new Map()
 let portrait=orientation.matches,settling
 const observer=new IntersectionObserver(entries=>{
  if(settling||portrait!==orientation.matches)return
  for(const {target,intersectionRatio} of entries){
   if(intersectionRatio>=.25)visible.set(target,intersectionRatio)
   else visible.delete(target)
  }
 },{threshold:[.25,.5,.75,1]})
 const photos=all('.street-frames, .wd-img:not(.rd-photos .wd-img)')
 photos.forEach(photo=>observer.observe(photo))
 orientation.addEventListener('change',()=>{
  clearTimeout(settling)
  const [current]=[...visible.keys()].sort((a,b)=>visible.get(b)-visible.get(a))
  settling=setTimeout(()=>{
   if(current&&!document.querySelector('dialog[open]')&&!document.fullscreenElement)
    revealPhoto(current)
   portrait=orientation.matches
   settling=null
   visible.clear()
   observer.disconnect()
   photos.forEach(photo=>observer.observe(photo))
  },350)
 })
}

function mountPhotos(dialog){
 if(!dialog?.showModal)return
 const t=(en,sp)=>es?sp:en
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
  pane.classList.toggle('wd-swipe',album.length>1)
  enlarge(false)
 }
 for(const link of all('[data-wd-image]')){
  link.setAttribute('aria-haspopup','dialog')
  link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   event.preventDefault()
   const group=link.closest('[data-album]')
   album=Array.from(group.querySelectorAll('[data-wd-image]'))
   if(!group.matches('.rd-photos'))album=album.filter(el=>!el.closest('[hidden]'))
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
 // Android may deliver touchend without a click just after a swipe. Only
 // translate a short, stationary, single-finger tap inside its own button.
 const bar=dialog.querySelector('.wd-bar')
 let tap,tapTime
 bar.addEventListener('touchstart',event=>{
  tapTime=event.timeStamp
  tap=event.touches.length===1?event.touches[0]:null
 },{passive:true})
 bar.addEventListener('touchcancel',()=>{tap=null})
 bar.addEventListener('touchend',event=>{
  const button=event.target.closest('button'),from=tap,to=event.changedTouches[0]
  tap=null
  if(!from||event.timeStamp-tapTime>500||!button||!event.cancelable||event.defaultPrevented)return
  if(Math.hypot(to.clientX-from.clientX,to.clientY-from.clientY)>10||
     !button.contains(document.elementFromPoint(to.clientX,to.clientY)))return
  event.preventDefault()
  button.click()
 },{passive:false})
 // One finger changes photos at fit size. Leave zoom, pinch and pan native.
 let start
 pane.addEventListener('touchstart',event=>{
  start=event.touches.length===1&&!pane.classList.contains('wd-big')&&album.length>1
   ?event.touches[0]:null
 },{passive:true})
 pane.addEventListener('touchcancel',()=>{start=null})
 pane.addEventListener('touchend',event=>{
  if(!start)return
  const end=event.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))display(at+(dx<0?1:-1))
 },{passive:true})
 dialog.addEventListener('close',()=>{
  const link=album[at],slider=link.closest('.rd-photos')?.querySelector('input')
  if(slider&&slider.valueAsNumber!==at+1){
   slider.value=at+1
   slider.dispatchEvent(new Event('input'))
  }
  link.focus({preventScroll:true})
  revealPhoto(link)
 })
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

mountPhotos(document.querySelector('.wd-view'))
trackPhotoRotation()

// Keep every photo available without JavaScript. With controls, use the
// original sequence order and wait for each image on slower connections.
function mountCrossing(figure){
 const frames=Array.from(figure.querySelectorAll('.wd-img'))
 const slider=figure.querySelector('input'),play=figure.querySelector('button')
 const count=figure.querySelector('output'),caption=figure.querySelector('figcaption span')
 let at=0,timer,playing=false
 function label(){
  play.textContent=playing?(es?'Pausa':'Pause'):at===frames.length-1?(es?'Repetir':'Replay'):(es?'Reproducir':'Play')
 }
 function show(i){
  at=i
  frames.forEach((link,index)=>link.hidden=i!==index)
  const image=frames[i].querySelector('img')
  image.loading='eager'
  slider.value=i+1
  count.textContent=(i+1)+' / '+frames.length
  slider.setAttribute('aria-valuetext',count.textContent+' · '+image.alt)
  caption.textContent=image.alt
  label()
 }
 function pause(){
  clearTimeout(timer)
  playing=false
  label()
 }
 function step(){
  if(!playing)return
  if(at===frames.length-1)return pause()
  const next=frames[at+1].querySelector('img')
  next.loading='eager'
  timer=setTimeout(()=>{
   if(!next.complete)return step()
   show(at+1)
   step()
  },500)
 }
 play.onclick=()=>{
  if(playing)return pause()
  revealPhoto(figure)
  playing=true
  show(at===frames.length-1?0:at)
  step()
 }
 slider.oninput=()=>{pause();show(slider.valueAsNumber-1);revealPhoto(figure)}
 figure.querySelector('.street-frames').addEventListener('click',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 if('IntersectionObserver' in window){
  let offscreen
  new IntersectionObserver(([entry])=>{
   clearTimeout(offscreen)
   // Let a rotation settle before treating a reflow as scrolling away.
   if(!entry.isIntersecting&&playing)offscreen=setTimeout(pause,500)
  }).observe(figure)
 }
 show(0)
 figure.querySelector('.rd-scrub').hidden=false
 figure.querySelector('figcaption em').hidden=false
}
for(const figure of all('.rd-photos'))mountCrossing(figure)
