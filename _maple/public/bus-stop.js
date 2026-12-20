// The v11 illustration restores the Clara walk v5 bus panel. These are its
// narrative cues on the 28 s model clock, condensed to 13 s as in the edit.
function mount(root) {
  const one=sel=>root.querySelector(sel)
  const all=sel=>Array.from(root.querySelectorAll(sel))
  const play=one('.cw-play'), slider=one('input')
  const steps=all('.cw-steps button'), captions=all('.cw-note span')
  const [south,north]=all('[data-coach]')
  const [rider,other]=all('[data-passenger]')
  const oldStop=one('[data-old-stop]'), newStop=one('[data-new-stop]'), movingStop=one('[data-moving-stop]')
  const move=(el,x,y)=>el.setAttribute('transform',`translate(${x} ${y})`)
  const show=(el,value)=>el.setAttribute('opacity',value)
  const end=28
  let now=0, frame=0, started=0, active=-1
  const between=(a,b)=>Math.max(0,Math.min(1,(now-a)/(b-a)))
  const smooth=(a,b)=>{const x=between(a,b);return x*x*(3-2*x)}
  function follow(el,points) {
    const j=points.findIndex(p=>p[0]>=now)
    show(el,Number(now>=points[0][0] && j>=0))
    if(j<0)return
    const [b,x2,y2]=points[j]
    const [a,x1,y1]=points[Math.max(0,j-1)]
    const k=j?between(a,b):0
    move(el,x1+(x2-x1)*k,y1+(y2-y1)*k)
  }
  function seek(value) {
    now=Math.min(end,Math.max(0,value))
    slider.value=String(now)
    const progress=smooth(.32,3.56)
    show(oldStop,now<=.32?1:.36)
    show(newStop,now<3.56?.3:1)
    show(movingStop,Number(now>.32 && now<3.56))
    move(movingStop,506-341*progress,0)
    // Each coach leaves only after its own passenger reaches the curb.
    move(south,165+635*(1-between(.5,5.6))**2-260*between(8.08,12.7)**2,122)
    move(north,485-570*(1-between(.45,6))**2+320*between(8.78,13.2)**2,188)
    follow(rider,[[5.99,188,117],[7.04,188,99],[8.44,191,81],[10.32,254,81],
      [10.56,254,92],[14.43,254,155],[18.53,254,228],[19.32,266,232],
      [21.82,321,232],[22.49,328,241],[26.68,328,267],[28,328,269]])
    follow(other,[[6.43,536,193],[7.24,551,211],[8.55,589,233],[8.95,605,234],[12.8,748,234]])
    const index=now<3.56?0:now<10.32?1:now<13.6?2:now<18.53?3:4
    if(active!==index){
      active=index
      captions.forEach((el,i)=>el.hidden=i!==active)
      steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===active)))
      slider.setAttribute('aria-valuetext',steps[active].textContent)
    }
  }
  function pause() {
    cancelAnimationFrame(frame)
    frame=0
    play.textContent=now===end?play.dataset.replay:play.dataset.play
  }
  function tick(time) {
    seek((time-started)*end/13000)
    if(now>=end)pause()
    else frame=requestAnimationFrame(tick)
  }
  play.addEventListener('click',()=>{
    if(frame){pause();return}
    if(now>=end)seek(0)
    play.textContent=play.dataset.pause
    started=performance.now()-now*13000/end
    frame=requestAnimationFrame(tick)
  })
  steps.forEach(el=>el.addEventListener('click',()=>{seek(+el.dataset.at);pause()}))
  slider.addEventListener('input',()=>{seek(slider.valueAsNumber);pause()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&frame)pause()
  }).observe(one('.cw-tools').closest('figure'))
  seek(0)
  one('.cw-tools').hidden=false
}
document.querySelectorAll('[data-clara-walk]').forEach(mount)
