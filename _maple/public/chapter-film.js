import {activePassage} from './film-clock.mjs'
import {attachFilm,manualReading,passageButtons,sharePassage,playerError,onFilmRotation} from './film-player.js'

const view=document.querySelector('.chapter-view')
const get=selector=>view.querySelector(selector)
const rows=[...view.querySelectorAll('.passage[data-time]')]
const start=Number(view.dataset.start),end=Number(view.dataset.end)||undefined
const sec=row=>Number(row.dataset.time)
const t=(en,es)=>document.documentElement.lang==='es'?es:en
const pane=get('.reader-player'),player=get('#player'),poster=get('.loadfilm')
const follow=get('#follow-film'),stop=get('.close-film'),external=get('.on-youtube')
const problem=get('.player-message'),done=get('.chapter-done'),nav=get('.course-nav')
const videos=[...view.querySelectorAll('video')]
const manual=()=>{follow.checked=false}
let current,trigger

// Keep the full-width chapter exhibits below the player. In landscape, show
// the active words next to the video, with a way back to the original passage.
const landscape=matchMedia('(orientation:landscape) and (max-height:540px) and (max-width:1199px)')
const excerpt=document.createElement('div')
excerpt.className='chapter-excerpt'
const jump=document.createElement('button'),words=document.createElement('span')
jump.type='button'
excerpt.append(jump,words)
get('.reader-actions').after(excerpt)
function showExcerpt(){
 const text=current?.querySelector('.spoken')?.textContent
 excerpt.hidden=!text||!landscape.matches
 if(excerpt.hidden){words.textContent='';return}
 jump.textContent=current.querySelector('time').textContent+' · '+t('Go to passage','Ir al pasaje')
 words.textContent=text
 excerpt.scrollTop=0
}
jump.onclick=()=>{
 if(!current)return
 manual()
 current.scrollIntoView({block:'start',behavior:'instant'})
 current.querySelector('.stamp').focus({preventScroll:true})
}
showExcerpt()
onFilmRotation(pane,()=>{
 showExcerpt()
 if(landscape.matches||!current)pane.scrollIntoView({block:'start',behavior:'instant'})
 else reveal(current,true)
})
landscape.addEventListener('change',showExcerpt)

// On narrow screens the player takes the place of the sticky topic bar.
function topEdge(){
 if(getComputedStyle(pane).position==='sticky'&&pane.offsetWidth===view.offsetWidth)
  return pane.offsetHeight
 return nav&&getComputedStyle(nav).position==='sticky'?nav.offsetHeight:0
}
function reveal(row,force=false){
 if(!row)return
 if(landscape.matches){
  if(force)pane.scrollIntoView({block:'start',behavior:'instant'})
  return
 }
 const box=row.getBoundingClientRect(),top=topEdge()+18
 if(force||box.top<top||box.bottom>innerHeight-28){
  const space=Math.max(0,innerHeight-top-box.height-28)
  window.scrollBy({top:box.top-top-space/3,behavior:'instant'})
 }
}
function highlight(row){
 if(current===row)return
 current?.classList.remove('current')
 current?.querySelector('.stamp').removeAttribute('aria-current')
 current=row
 showExcerpt()
 if(row){
  row.classList.add('current')
  row.querySelector('.stamp').setAttribute('aria-current','time')
  external.href=row.querySelector('.stamp').href
  if(follow.checked)reveal(row)
 }
}
function pauseClips(){
 for(const clip of videos)if(!clip.paused)clip.pause()
}
function closeReader(){
 // Anchor the text or exhibit the reader is looking at across column reflow.
 const box=get('.course').getBoundingClientRect()
 const y=Math.min(innerHeight-1,topEdge()+65)
 const anchor=document.elementFromPoint(box.left+box.width*.45,y)?.closest('.passage,figure,.course-part h2,.course-part > *')
 const before=anchor?.getBoundingClientRect().top
 manual()
 highlight(null)
 view.classList.remove('watching','unavailable')
 done.hidden=stop.hidden=follow.parentElement.hidden=problem.hidden=true
 external.href=poster.href
 if(anchor){
  const after=anchor.getBoundingClientRect().top
  window.scrollBy({top:after-Math.min(before,Math.max(topEdge()+20,innerHeight/4)),behavior:'instant'})
 }
 const visible=trigger?.getBoundingClientRect()
 if(visible&&visible.bottom>0&&visible.top<innerHeight)trigger.focus({preventScroll:true})
 else if(anchor?.matches('.passage'))anchor.querySelector('.stamp').focus({preventScroll:true})
 else poster.focus({preventScroll:true})
}
const film=attachFilm(player,{
 end,
 onReady(){
  problem.hidden=true
  follow.parentElement.hidden=false
 },
 onPlaying(){
  problem.hidden=true
  pauseClips()
  done.hidden=true
 },
 onTime(second){
  if(second<start){highlight(null);return}
  highlight(activePassage(rows,second))
  // On long passages let readers see the final lines without scrolling
  // the chapter away from the player. A manual swipe disables following.
  if(follow.checked&&!excerpt.hidden&&current){
   const halfway=(sec(current)+Number(current.dataset.until))/2
   const bottom=excerpt.scrollHeight-excerpt.clientHeight
   const target=second>=halfway?bottom:0
   if(Math.abs(excerpt.scrollTop-target)>1)excerpt.scrollTop=target
  }
 },
 onEnd(){
  manual()
  highlight(null)
  done.hidden=false
 },
 onClose(unavailable){
  if(!unavailable)closeReader()
 },
 onError(reason){
  if(reason==='film'){
   view.classList.add('watching','unavailable')
   stop.hidden=false
   follow.parentElement.hidden=true
   manual()
  }
  problem.hidden=false
  problem.textContent=playerError(reason,t)
 }
})
function play(row,source){
 const position=row?sec(row):start
 trigger=source
 pauseClips()
 film.play(position)
 view.classList.remove('unavailable')
 view.classList.add('watching')
 done.hidden=problem.hidden=true
 stop.hidden=false
 external.href=row?row.querySelector('.stamp').href:poster.href
 highlight(row)
 if(row&&getComputedStyle(pane).position==='sticky')reveal(row,true)
 else {
  view.scrollIntoView({block:'start',behavior:'instant'})
  player.querySelector('iframe')?.focus({preventScroll:true})
 }
}
// Reading an enlarged source should leave the transcript at this passage.
view.addEventListener('chapter-document-open',()=>{
 pauseClips()
 if(view.classList.contains('watching'))film.pause()
})
manualReading(manual)
window.addEventListener('hashchange',manual)
for(const clip of videos)clip.addEventListener('play',()=>{
 if(view.classList.contains('watching')){
  manual()
  film.pause()
 }
})
view.addEventListener('click',event=>{
 if(event.button||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return
 const control=event.target.closest('.loadfilm,.passage .stamp,.share-cue,.replay')
 if(!control)return
 event.preventDefault()
 const row=control.closest('.passage')
 if(control.matches('.share-cue'))return sharePassage(row,t)
 if(row)history.replaceState(history.state,'','#'+row.id)
 else if(/^#t\d+$/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search)
 play(row,control)
})
follow.onchange=()=>{if(follow.checked)reveal(current,true)}
stop.onclick=()=>film.close()
passageButtons(rows,t)
view.classList.add('ready')
