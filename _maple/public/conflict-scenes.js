import {sample, drawing, pairs} from './media/conflicts/model.mjs'

function mount(figure) {
  if (figure.dataset.ready) return
  const key=figure.dataset.conflict
  const {last,preview,stages}=pairs[key]
  const es=figure.lang==='es'
  const find=selector=>figure.querySelector(selector)
  const play=find('.cf-play')
  const slider=find('input[type=range]')
  const guides=find('input[type=checkbox]')
  const cues=Array.from(figure.querySelectorAll('[data-cue]'))
  const status=find('.cf-status')
  const panels=Array.from(figure.querySelectorAll('.cf-side'),(pane,index)=>({
    id:'cf-'+key+'-',
    pose:pane.querySelector('[data-pose]'),
    moving:pane.querySelector('[data-actors]'),
    notes:pane.querySelectorAll('.cf-text p'),
    frame:-1,
  }))
  let tick=preview,atPoster=true,playing=false,start=0,raf=0,currentStage=-1
  function button(){
    const mode=playing?'pause':atPoster||tick===0?'start':tick===last?'replay':'resume'
    play.querySelector('span').textContent=play.dataset[mode]
    play.querySelector('path').setAttribute('d',playing?'M5 3H10V21H5ZM14 3H19V21H14Z'
      :mode==='replay'?'M4 9V2L6.4 4.4A10 10 0 1 1 2 13H5A7 7 0 1 0 8.5 6.5L11 9Z':'M6 3L21 12L6 21Z')
  }
  function stageAt(n) {
    // Narration cues can start before their most useful paused frame.
    const transitions={visibility:[88,214,242],braking:[59,211,257],weaving:[140,245,325]}
    return transitions[key].filter(t=>n>=t).length
  }
  function draw(n,force=false){
    tick=n
    const stage=stageAt(n)
    const label=cues[stage].textContent.slice(1).trim()
    panels.forEach((panel,i)=>{
      const shot=sample(key,n,i)
      if(force||shot.f!==panel.frame){
        const {pose,actors}=drawing(shot,panel.id,guides.checked)
        panel.pose.setAttribute('transform',pose)
        panel.moving.innerHTML=actors
        panel.frame=shot.f
      }
      if(stage!==currentStage)panel.notes.forEach((p,k)=>{p.hidden=k!==stage})
    })
    if(stage!==currentStage){
      cues.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)))
      currentStage=stage
    }
    slider.value=n
    slider.setAttribute('aria-valuetext',label+', '+Math.round(100*n/last)+'%')
  }
  function announce(){
    status.textContent=panels.map(({notes},i)=>(es?(i?'3 carriles. ':'4 carriles. '):(i?'3 lanes. ':'4 lanes. '))+notes[currentStage].textContent).join(' ')
  }
  function pause(){
    cancelAnimationFrame(raf)
    playing=false
    button()
  }
  function advance(now){
    const n=Math.max(0,Math.min(last,Math.floor((now-start)*.03)))
    if(tick!==n)draw(n)
    if(n===last){pause();announce()}
    else raf=requestAnimationFrame(advance)
  }
  function seek(n){
    atPoster=false
    pause()
    draw(n)
    button()
  }
  play.addEventListener('click',()=>{
    if(playing){pause();announce();return}
    document.dispatchEvent(new CustomEvent('maple-conflict-play',{detail:figure}))
    if(atPoster||tick===last)draw(0)
    atPoster=false
    playing=true
    start=performance.now()-tick/0.03
    button()
    raf=requestAnimationFrame(advance)
  })
  document.addEventListener('maple-conflict-play',event=>{if(event.detail!==figure&&playing)pause()})
  slider.addEventListener('input',()=>seek(Number(slider.value)))
  slider.addEventListener('change',announce)
  cues.forEach((el,i)=>el.addEventListener('click',()=>{seek(stages[i]);announce()}))
  guides.addEventListener('change',()=>draw(tick,true))
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()})
  window.addEventListener('pagehide',pause)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&playing)pause()}).observe(figure)
  }
  draw(preview)
  find('.cf-tools').hidden=false
  figure.dataset.ready='true'
}
document.querySelectorAll('[data-conflict]').forEach(mount)
