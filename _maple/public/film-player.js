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

export function attachFilm(host,{onTime,onClose,onError,onReady}){
 const id=host.dataset.film
 const poster=host.querySelector('.loadfilm')
 const es=document.documentElement.lang==='es'
 let frame,api,ready=false,interval,timeout,generation=0

 function close(){
  generation++
  clearInterval(interval)
  clearTimeout(timeout)
  ready=false
  api?.destroy?.()
  api=null
  frame=null
  host.replaceChildren(poster)
  onClose()
 }

 function play(seconds){
  if(ready){
   api.seekTo(seconds,true)
   api.playVideo()
   return
  }
  if(frame)close()
  const request=++generation
  const params=new URLSearchParams({autoplay:1,playsinline:1,enablejsapi:1,origin:location.origin,start:Math.floor(seconds),hl:es?'es':'en'})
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
   close()
   onError('film')
  }
  const offline=()=>{
   if(!valid())return
   clearTimeout(timeout)
   onError('controls')
  }
  frame.addEventListener('error',failed,{once:true})
  timeout=setTimeout(offline,12000)
  const tick=()=>{
   if(!valid()||!ready)return
   const now=api.getCurrentTime()
   if(Number.isFinite(now))onTime(now)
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
    },
    onStateChange(e){
     if(!valid())return
     clearInterval(interval)
     if(e.data===YT.PlayerState.PLAYING){
      tick()
      interval=setInterval(tick,350)
     }else if(e.data===YT.PlayerState.PAUSED||e.data===YT.PlayerState.ENDED)tick()
    },
    onError:failed
   }})
  }).catch(offline)
 }
 return {play,close}
}
