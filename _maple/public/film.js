import {attachFilm} from './film-player.js'
export function init(){
 const $=sel=>document.querySelector(sel)
 const all=sel=>Array.from(document.querySelectorAll(sel))
 const es=document.documentElement.lang==='es',t=(en,span)=>es?span:en
 const reader=$('.film-reader')
 const rows=all(reader?'.film-passages [data-time]':'.film-guide li')
 const stamp=node=>Number(node.dataset.time)
 const initial=()=>rows.find(node=>node.id===location.hash.slice(1))
 const plain=e=>!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0
 const player=$('#player'),code=player?.dataset.film
 const pane=$('.reader-player'),follow=$('#follow-film'),stop=$('.close-film')
 const external=$('.on-youtube'),problem=$('.player-message')
 let current,playing,lastTick

 function select(row,scroll=false){
  if(current!==row){
   current?.classList.remove('current')
   current=row
   current?.classList.add('current')
  }
  if(scroll&&row&&!row.hidden){
   const box=row.getBoundingClientRect()
   const offset=mobilePlayerHeight()+68
   if(box.top<offset||box.bottom>innerHeight-52){
    const start=offset+Math.max(0,(innerHeight-offset-box.height-52)/3)
    window.scrollBy({top:box.top-start,behavior:'instant'})
   }
  }
 }
 function mobilePlayerHeight(){
  return pane&&getComputedStyle(pane).position==='sticky'?pane.offsetHeight:0
 }
 const posterLabel=$('.reader-player .loadfilm b')
 const playLabel=posterLabel?.lastChild
 const initialLabel=playLabel?.textContent
 function showStartingPoint(row){
  if(!external)return
  external.href=linkToVideo(row||rows[0])
  playLabel.textContent=row&&stamp(row)>0
   ?' '+t('Play from ','Ver desde ')+row.querySelector('time').textContent:initialLabel
 }
 const followOff=()=>{if(follow)follow.checked=false}
 function focusHash(){
  const row=initial()
  if(!row)return
  followOff()
  select(row,!!reader)
  showStartingPoint(row)
 }
 const linkToVideo=row=>'https://www.youtube.com/watch?v='+code+'&t='+Math.floor(stamp(row))+'s'
 if(code){
  const now=$('#read-now')
  let seconds=rows.map(stamp)
  let guideLoaded=false
  const poster=player.querySelector('.loadfilm')
  const film=attachFilm(player,{
   onTime(second){
    const row=rows.findLast(r=>stamp(r)<=second)
    if(row&&row!==lastTick){
     lastTick=playing=row
     if(external)external.href=linkToVideo(row)
     if(!reader||follow.checked)select(row,!!reader)
     else if(current!==row)select(null)
    }
    if(now){
     now.hash='t'+Math.floor(seconds.findLast(sec=>sec<=second)??0)
     now.hidden=false
    }
   },
   onReady(){
    if(!reader)return
    problem.hidden=true
    follow.parentElement.hidden=false
   },
   onClose(){
    lastTick=playing=null
    if(!reader)return
    reader.classList.remove('watching')
    showStartingPoint(current||rows.find(row=>!row.hidden))
    follow.parentElement.hidden=stop.hidden=problem.hidden=true
    followOff()
   },
   onError(reason){
    if(!reader)return
    problem.hidden=false
    if(reason==='film'&&pane.getBoundingClientRect().bottom<0)pane.scrollIntoView({block:'start'})
    problem.textContent=reason==='film'
     ?t('The film isn’t available here yet. Try YouTube or keep reading below.','La película aún no está disponible aquí. Prueba YouTube o sigue leyendo.')
     :t('Automatic scrolling is unavailable. Use the time links to play each passage.','El desplazamiento automático no está disponible. Usa los tiempos para ver cada pasaje.')
   }
  })
  function seek(row){
   if(!reader&&!guideLoaded){
    guideLoaded=true
    fetch('/maple/data/transcript.json').then(r=>r.json()).then(data=>{seconds=data.map(c=>c.t)}).catch(()=>{})
   }
   lastTick=playing=row
   film.play(stamp(row))
   if(reader){
    playing=row
    reader.classList.add('watching')
    stop.hidden=false
    problem.hidden=true
    external.href=linkToVideo(row)
   }
   select(row,!!reader)
   const box=player.getBoundingClientRect()
   if(box.top<0||box.bottom>innerHeight)player.scrollIntoView({block:'start'})
  }
  poster.onclick=()=>seek(current&&!current.hidden?current:rows.find(row=>!row.hidden)||rows[0])
  for(const link of all(reader?'.film-passages .stamp':'.film-guide [data-play]')){
   link.onclick=e=>{
    if(!plain(e))return
    e.preventDefault()
    const row=link.closest('[data-time]')
    if(reader)history.replaceState(null,'','#'+row.id)
    seek(row)
   }
  }
  if(reader){
   stop.onclick=()=>{
    film.close()
    poster.focus({preventScroll:true})
   }
   follow.onchange=()=>{
    if(!follow.checked)return
    if(reader.classList.contains('filtered')){
     reset()
     syncURL(playing?.id||'')
    }
    select(playing,true)
   }
   // Stop automatic scrolling as soon as someone starts reading elsewhere.
   for(const event of ['wheel','touchmove'])window.addEventListener(event,followOff,{passive:true})
   window.addEventListener('keydown',e=>{
    if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))followOff()
   })
  }
 }
 if(!reader){
  if(/^#t\d+$/.test(location.hash)&&!initial()){
   const url=new URL($('.film-actions a').href)
   url.hash=location.hash
   location.replace(url)
   return
  }
  focusHash()
  window.addEventListener('hashchange',focusHash)
  return
 }

 const q=$('.film-filters .search input'),chapter=$('#which-chapter'),speaker=$('#which-speaker')
 const passages=rows.map(row=>row.querySelector('.spoken'))
 const original=passages.map(p=>p.textContent)
 const fold=str=>str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘']/g,'').replace(/(\d),(?=\d{3}\b)/g,'$1')
 const text=rows.map((row,i)=>{
  const person=fold(row.dataset.speaker)
  return [fold(original[i]),person,person.replace(/\s/g,''),row.querySelector('time').textContent].join(' ')
 })
 function mark(i,terms){
  const p=passages[i]
  if(!terms.length){
   if(p.childElementCount)p.textContent=original[i]
   return
  }
  const parts=original[i].split(/(\s+)/)
  p.replaceChildren(...parts.map(word=>{
   if(!terms.some(term=>fold(word).includes(term)))return word
   const hit=document.createElement('mark')
   hit.textContent=word
   return hit
  }))
 }
 const groups=all('.film-group'),clear=all('[data-clear]')
 const params=new URL(location.href).searchParams
 const controls=[['q',q],['chapter',chapter],['speaker',speaker]]
 for(const [key,control] of controls)control.value=params.get(key)||''
 if(speaker.selectedIndex<0)speaker.selectedIndex=0
 if(chapter.selectedIndex<0)chapter.selectedIndex=0
 function syncURL(hash=''){
  const u=new URL(location.href)
  for(const [key,control] of controls){
   const value=control.value.trim()
   if(value)u.searchParams.set(key,value)
   else u.searchParams.delete(key)
  }
  u.hash=hash
  history.replaceState(null,'',u)
 }
 function filter(){
  const term=fold(q.value.trim())
  const match=term.match(/^(\d{1,2}):([0-5]\d)$/)
  const at=match?Number(match[1])*60+Number(match[2]):null
  const nearest=match&&at<=2333?rows.findLast(r=>Math.floor(stamp(r))<=at):null
  const terms=match?[]:term.split(/\s+/).filter(Boolean)
  let count=0
  rows.forEach((row,i)=>{
   row.hidden=!!((chapter.value&&row.dataset.chapter!==chapter.value)||
    (speaker.value&&row.dataset.speaker!==speaker.value)||
    (match?row!==nearest:!terms.every(word=>text[i].includes(word))))
   if(!row.hidden){count++;mark(i,terms)}
  })
  groups.forEach(group=>group.hidden=!group.querySelector('[data-time]:not([hidden])'))
  const filtered=!!(q.value||speaker.value||chapter.value)
  reader.classList.toggle('filtered',filtered)
  reader.classList.toggle('matching',!!(q.value||speaker.value))
  $('#no-passages').hidden=!!count
  const total=rows.length
  $('#hit-count').textContent=t(count+' of '+total+' passages',count+' de '+total+' pasajes')
  clear[0].hidden=!filtered
 }
 function reset(){
  for(const [,control] of controls)control.value=''
  filter()
 }
 function update(){
  followOff()
  filter()
  syncURL()
  select(null)
  if(!reader.classList.contains('watching'))showStartingPoint(rows.find(row=>!row.hidden))
  const top=$('.film-passages')
  if(getComputedStyle($('.film-tools')).position==='sticky'&&top.getBoundingClientRect().top<0)top.scrollIntoView({block:'start'})
 }
 for(const [,control] of controls)control.addEventListener(control===q?'input':'change',update)
 clear.forEach(button=>button.onclick=()=>{
  for(const [,control] of controls)control.value=''
  update()
  q.focus()
 })
 q.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing)return
  const first=rows.find(row=>!row.hidden)
  if(first){
   first.querySelector('.stamp').focus({preventScroll:true})
   select(first,true)
  }
 })
 filter()
 showStartingPoint(rows.find(row=>!row.hidden))
 reader.classList.add('ready')
 function restore(){
  const row=initial()
  if(row?.hidden){reset();syncURL(row.id)}
  focusHash()
  if(location.hash==='#find-passage')q.focus({preventScroll:true})
 }
 restore()
 window.addEventListener('hashchange',restore)
 const back=$('.film-top')
 if('IntersectionObserver' in window){
  const visible=new IntersectionObserver(([entry])=>{
   back.hidden=entry.isIntersecting||entry.boundingClientRect.top>0
  })
  visible.observe($('#find-passage'))
 }
 back.onclick=e=>{
  if(!plain(e))return
  e.preventDefault()
  followOff()
  $('#find-passage').scrollIntoView({block:'start'})
  q.focus({preventScroll:true})
 }
 let timeout
 $('.film-passages').addEventListener('click',async e=>{
  const button=e.target.closest('.share-cue,.in-context,.stamp[href^="#t"]')
  if(!button||!plain(e))return
  e.preventDefault()
  const row=button.closest('[data-time]')
  if(!button.classList.contains('share-cue')){
   followOff()
   reset()
   syncURL(row.id)
   select(row,true)
   showStartingPoint(row)
   row.querySelector('.stamp').focus({preventScroll:true})
   return
  }
  const url=location.origin+location.pathname+'#'+row.id
  const status=$('.copy-status')
  try{
   await navigator.clipboard.writeText(url)
   status.textContent=t('Passage link copied','Enlace al pasaje copiado')+' · '+row.querySelector('time').textContent
   clearTimeout(timeout)
   timeout=setTimeout(()=>status.textContent='',2600)
  }catch{window.prompt(t('Copy this link','Copia este enlace'),url)}
 })
}
