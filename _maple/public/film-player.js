import {canShare,openShare,pageURL,shareIcon} from './sharing.js'
// Attach the official IFrame API only after someone asks to play the film.
// Keep the ordinary embed and YouTube links usable if the API is unavailable.
let loading
function loadAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!loading)loading=new Promise((resolve,reject)=>{
  window.onYouTubeIframeAPIReady=()=>resolve(window.YT)
  const script=document.createElement('script')
  script.src='https://www.youtube.com/iframe_api'
  script.onerror=()=>{loading=null;script.remove();reject(new Error('Player API unavailable'))}
  document.head.append(script)
 })
 return loading
}

export function attachFilm(host,{onTime,onClose,onError,onReady,onPlaying,onEnd,end}){
 const id=host.dataset.film
 const poster=host.querySelector('.loadfilm')
 const es=document.documentElement.lang==='es'
 let frame,api,ready=false,interval,timeout,generation=0
 let requested,settleBy,waiting
 function watchForStall(){
  clearTimeout(waiting)
  waiting=setTimeout(()=>{
   if(ready&&[-1,3].includes(api.getPlayerState?.()))onError('buffering')
  },10000)
 }
 function seek(seconds){
  // The iframe can report the previous position while it seeks.
  requested=seconds
  settleBy=performance.now()+2000
  watchForStall()
  api.seekTo(seconds,true)
 }

 function pause(){
  if(ready)api.pauseVideo()
 }

 function close(unavailable=false){
  generation++
  clearTimeout(waiting)
  clearInterval(interval)
  clearTimeout(timeout)
  ready=false
  api?.destroy?.()
  api=null
  frame=null
  host.replaceChildren(poster)
  onClose(unavailable)
 }

 function play(seconds){
  if(ready){
   seek(seconds)
   api.playVideo()
   return
  }
  if(frame)close()
  requested=null
  const request=++generation
  const params=new URLSearchParams({autoplay:1,playsinline:1,enablejsapi:1,origin:location.origin,start:Math.floor(seconds),hl:es?'es':'en'})
  if(es){params.set('cc_lang_pref','es');params.set('cc_load_policy','1')}
  if(end)params.set('end',end)
  frame=document.createElement('iframe')
  frame.id='maple-youtube'
  frame.title='Maple Avenue · Dallas Urbanists'
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen=true
  frame.src='https://www.youtube-nocookie.com/embed/'+id+'?'+params
  host.replaceChildren(frame)
  const valid=()=>request===generation
  const failed=()=>{
   if(!valid())return
   close(true)
   onError('film')
  }
  const offline=()=>{
   if(!valid())return
   clearTimeout(timeout)
   onError('controls')
  }
  frame.addEventListener('error',failed,{once:true})
  timeout=setTimeout(offline,12000)
  // YouTube can discard the specified end after a seek. Guard it here too.
  let finished=false
  const finish=()=>{
   if(finished)return
   finished=true
   clearTimeout(waiting)
   clearInterval(interval)
   onEnd?.()
  }
  const tick=()=>{
   if(!valid()||!ready)return
   const now=api.getCurrentTime()
   if(!Number.isFinite(now))return
   if(requested!=null){
    if(performance.now()<settleBy&&(now<requested-.025||now>requested+2))return
    requested=null
   }
   if(end&&now>=end){
    if(!finished){finish();pause()}
    return
   }
   onTime(now)
  }
  function playing(){
   clearInterval(interval)
   finished=false
   clearTimeout(waiting)
   onPlaying?.()
   interval=setInterval(tick,100)
   tick()
  }
  loadAPI().then(YT=>{
   if(!valid())return
   api=new YT.Player(frame,{events:{
    onReady(e){
     if(!valid())return
     clearTimeout(timeout)
     api=e.target
     ready=true
     onReady()
     watchForStall()
     // The URL start parameter accepts whole seconds only. Refine a
     // passage jump to the published cue without rewinding live playback.
     if(!Number.isInteger(seconds)&&api.getCurrentTime()<seconds-.05)seek(seconds)
     if(api.getPlayerState?.()===YT.PlayerState.PLAYING)playing()
    },
    onStateChange(e){
     if(!valid())return
     clearInterval(interval)
     if(e.data===YT.PlayerState.PLAYING)playing()
     else if(e.data===YT.PlayerState.BUFFERING)watchForStall()
     else if(e.data===YT.PlayerState.ENDED&&onEnd)finish()
     else if(e.data===YT.PlayerState.PAUSED||e.data===YT.PlayerState.ENDED)tick()
    },
    onError:failed
   }})
  }).catch(offline)
 }
 return {play,close,pause}
}

// Manual navigation always wins over automatic scrolling.
export function manualReading(off){
 for(const event of ['wheel','touchmove'])window.addEventListener(event,off,{passive:true})
 window.addEventListener('keydown',e=>{
  if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))off()
 })
}

// Realign once the new viewport has settled. Ordinary toolbar resizes, scrolling
// through exhibits and entering YouTube fullscreen should not move the page.
export function onFilmRotation(pane,align){
 const portrait=matchMedia('(orientation:portrait)')
 let timer
 portrait.addEventListener('change',()=>{
  clearTimeout(timer)
  timer=setTimeout(()=>{
   if(pane.querySelector('iframe')&&!document.fullscreenElement)align()
  },260)
 })
}

export function passageButtons(rows,t){
 if(!canShare({url:pageURL().href}))return
 for(const row of rows){
  const button=row.querySelector('.share-cue')
  if(!button)continue
  button.innerHTML=shareIcon()
  button.title=t('Share passage','Compartir pasaje')+' · '+row.querySelector('time').textContent
  button.setAttribute('aria-label',button.title)
  button.dataset.share='native'
 }
}
let copyTimeout
export async function sharePassage(row,t){
 const url=pageURL(row.id).href
 if(row.querySelector('.share-cue').dataset.share){
  if(!await openShare({url}))window.prompt(t('Copy this link','Copia este enlace'),url)
  return
 }
 const status=document.querySelector('.copy-status')
 try{
  await navigator.clipboard.writeText(url)
  status.textContent=t('Passage link copied','Enlace al pasaje copiado')+' · '+row.querySelector('time').textContent
  clearTimeout(copyTimeout)
  copyTimeout=setTimeout(()=>status.textContent='',2600)
 }catch{window.prompt(t('Copy this link','Copia este enlace'),url)}
}

export function playerError(reason,t){
 if(reason==='buffering')return t('Still loading? Open this moment on YouTube or keep reading here.','¿Sigue cargando? Abre este momento en YouTube o sigue leyendo aquí.')
 return reason==='film'
  ?t('The film isn’t available here yet. Try YouTube or keep reading below.','La película aún no está disponible aquí. Prueba YouTube o sigue leyendo.')
  :t('Automatic scrolling is unavailable. Use the time links to play each passage.','El desplazamiento automático no está disponible. Usa los tiempos para ver cada pasaje.')
}
