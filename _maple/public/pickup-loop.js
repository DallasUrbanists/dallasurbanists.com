const t=(en,es)=>document.documentElement.lang==='es'?es:en
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
// Original 480 × 270 email GIF, packed losslessly into 8 columns by 12 rows.
// One clock keeps both halves together. C crops the same frames at the divider.
const frames=new Image()
frames.src='/maple/media/pickup/traffic-loop.webp'
for(const figure of document.querySelectorAll('.pu-loop')){
 const canvas=figure.querySelector('canvas'),ctx=canvas.getContext('2d')
 const button=figure.querySelector('button')
 let playing=!reduce.matches,visible=false,elapsed=0,start,timer
 function draw(){
  const ms=(elapsed+(performance.now()-start))%12000
  const frame=2*Math.floor(ms/250)+(ms%250>=130?1:0)
  ctx.drawImage(frames,frame%8*480,Math.floor(frame/8)*270,480,canvas.height,0,0,480,canvas.height)
  timer=setTimeout(draw,(frame%2?250:130)-ms%250)
 }
 function sync(){
  if(timer){
   clearTimeout(timer)
   timer=null
   elapsed+=performance.now()-start
  }
  if(playing&&visible&&!document.hidden){
   start=performance.now()
   draw()
  }
  button.textContent=playing?t('Pause animation','Pausar animación'):t('Play animation','Ver animación')
 }
 frames.decode().then(()=>{
  ctx.drawImage(frames,0,0,480,canvas.height,0,0,480,canvas.height)
  button.hidden=false
  button.onclick=()=>{playing=!playing;sync()}
  reduce.addEventListener('change',()=>{playing=!reduce.matches;sync()})
  document.addEventListener('visibilitychange',sync)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(figure)
  sync()
 }).catch(()=>{canvas.hidden=true})
}
