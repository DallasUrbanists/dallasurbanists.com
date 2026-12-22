import {activePassage,passageAt} from './film-clock.mjs'
import {attachFilm,manualReading,passageButtons,sharePassage,playerError,onFilmRotation} from './film-player.js'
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
 let current,playing

 function select(row,scroll=false){
  if(current!==row){
   current?.classList.remove('current')
   current?.querySelector('.stamp')?.removeAttribute('aria-current')
   current=row
   current?.classList.add('current')
   current?.querySelector('.stamp')?.setAttribute('aria-current','time')
  }
  if(scroll&&row&&!row.hidden){
   const box=row.getBoundingClientRect()
   const heading=row.closest('.film-group')?.querySelector('.group-title')
   const sticky=heading&&getComputedStyle(heading).position==='sticky'?heading.offsetHeight:0
   const split=sideBySide()
   const offset=split?10:mobilePlayerHeight()+Math.max(68,sticky+12)
   const margin=split?12:52
   if(box.top<offset||box.bottom>innerHeight-margin){
    const start=offset+Math.max(0,(innerHeight-offset-box.height-margin)/3)
    window.scrollBy({top:box.top-start,behavior:'instant'})
   }
  }
 }
 function sideBySide(){
  return reader&&reader.classList.contains('watching')&&getComputedStyle(reader).getPropertyValue('--split-reader').trim()==='1'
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
  const seconds=now?.dataset.times.split(',').map(Number)
  const poster=player.querySelector('.loadfilm')
  const film=attachFilm(player,{
   onTime(second){
    const row=activePassage(rows,second)
    if(row!==playing){
     playing=row
     if(external&&row)external.href=linkToVideo(row)
     select(row,!!reader&&follow.checked)
    }
    if(now){
     now.hash='t'+Math.floor(passageAt(seconds,second,Number)??seconds.at(-1))
     now.hidden=false
    }
   },
   onPlaying(){if(problem)problem.hidden=true},
   onReady(){
    if(!reader)return
    problem.hidden=true
    follow.parentElement.hidden=false
   },
   onClose(){
    playing=null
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
    problem.textContent=playerError(reason,t)
   }
  })
  function seek(row){
   playing=row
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
   if(box.top<0||box.bottom>innerHeight)player.scrollIntoView({block:'start',behavior:'instant'})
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
   onFilmRotation(pane,()=>{
    if(playing&&!playing.hidden)select(playing,true)
    else if(follow.checked||pane.getBoundingClientRect().top>innerHeight)pane.scrollIntoView({block:'start',behavior:'instant'})
   })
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
   manualReading(followOff)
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
  const nearest=match?passageAt(rows,at,stamp):null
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
  event.preventDefault()
  q.blur()
  const first=rows.find(row=>!row.hidden)
  if(first){
   first.querySelector('.stamp').focus({preventScroll:true})
   select(first,true)
  }
 })
 filter()
 showStartingPoint(rows.find(row=>!row.hidden))
 passageButtons(rows,t)
 reader.classList.add('ready')
 function restore(){
  const row=initial()
  if(row?.hidden){reset();syncURL(row.id)}
  focusHash()
  if(location.hash==='#find-passage')q.focus({preventScroll:true})
 }
 restore()
 window.addEventListener('hashchange',restore)
 for(const back of document.querySelectorAll('.film-top'))back.onclick=e=>{
  if(!plain(e))return
  e.preventDefault()
  followOff()
  $('#find-passage').scrollIntoView({block:'start'})
  q.focus({preventScroll:true})
 }
 $('.film-passages').addEventListener('click',e=>{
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
  sharePassage(row,t)
 })
}
