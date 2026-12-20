// Views are in the same 1200 × 675 coordinates as /maple/data/locator.json.
function initLocator(root) {
  const find=selector=>root.querySelector(selector)
  const map=find('.dl-map'),labels=find('.dl-labels')
  const controls=find('.dl-switch'),buttons=[...controls.querySelectorAll('button')]
  const copies=root.querySelectorAll('template'),copy=find('.dl-copy')
  const lines=[...map.querySelectorAll('.dl-lines>g')]
  const dots=map.querySelectorAll('.dl-lines circle')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let state=0,frame=0,current

  function view(n,w,h) {
    const aspect=w/h
    const height=[675,w<325?520:465,114,404][n]
    const width=height*aspect
    const left=[(1200-width)/2+(w<485?30:0),347-width/2,978-width/2,1200-width][n]
    return {
      x:left,y:[0,w<325?30:61,249,0][n],width,height,
      layers:[[1,1,0,0],[1,0,0,0],[0,0,1,0],[0,0,0,1]][n],
      words:[0,1,2,3].map(i=>Number(i===n))
    }
  }
  function draw(camera,w) {
    const {x,y,width,height,words,layers}=camera
    const unit=width/w
    map.setAttribute('viewBox',[x,y,width,height].join(' '))
    labels.style.fontSize=Math.max(13,Math.min(21,w/60))*unit+'px'
    dots.forEach(dot=>dot.setAttribute('r',Math.max(4,w*.0055)*unit))
    lines.forEach((g,i)=>{
      g.setAttribute('opacity',layers[i])
      labels.children[i].setAttribute('opacity',words[i])
    })
    current=camera
  }
  function move(animate=false) {
    cancelAnimationFrame(frame)
    const {width:w,height:h}=map.getBoundingClientRect()
    if(!w||!h)return
    const from=current,to=view(state,w,h)
    // Keep a little more room for the top label on small screens.
    labels.querySelector('text').setAttribute('y',w<400?14:0)
    labels.querySelectorAll('.dl-inline').forEach(el=>el.setAttribute('dy',w<485?'-.88em':0))
    labels.querySelector('.dl-aside').setAttribute('dy',w<485?'.88em':0)
    if(!animate||!from||reduce.matches){draw(to,w);return}
    // Pull back to the two-street view when crossing town between close-ups.
    const crossTown=(from.layers[0]===1&&from.layers[1]===0&&state>=2)||
      ((from.layers[2]===1||from.layers[3]===1)&&state===1)
    const overview=crossTown?view(0,w,h):null
    const start=performance.now()
    function tick(now) {
      const progress=Math.max(0,(now-start)/(crossTown?950:600))
      if(progress>=1){draw(to,w);return}
      const t=crossTown?(progress<.5?2*progress:2*progress-1):progress
      const a=crossTown&&progress>=.5?overview:from
      const b=crossTown&&progress<.5?overview:to
      const eased=t*t*(3-2*t)
      const mix=(u,v)=>u+(v-u)*eased
      const camera={layers:a.layers.map((v,i)=>mix(v,b.layers[i])),
        words:a.words.map((v,i)=>v*Math.max(0,1-5*t)+b.words[i]*Math.max(0,5*t-4))}
      for(const k of ['x','y','width','height'])camera[k]=mix(a[k],b[k])
      draw(camera,w)
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  buttons.forEach((button,n)=>button.addEventListener('click',()=>{
    if(state===n)return
    state=n
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    copy.replaceChildren(copies[n].content.cloneNode(true))
    map.setAttribute('aria-label',copies[n].dataset.alt)
    move(true)
  }))
  controls.hidden=false
  copy.replaceChildren(copies[0].content.cloneNode(true))
  move()
  if('ResizeObserver' in window)new ResizeObserver(()=>move()).observe(map)
  else window.addEventListener('resize',()=>move())
  reduce.addEventListener?.('change',()=>move())

  const error=find('.dl-error')
  async function loadStreets() {
    error.hidden=true
    try {
      const response=await fetch('/maple/data/locator.json')
      if(!response.ok)throw Error('Basemap '+response.status)
      const data=await response.json()
      const paths=map.querySelectorAll('[data-layer]')
      if([...paths].some(p=>!data[p.dataset.layer]))throw Error('Incomplete basemap')
      paths.forEach(p=>p.setAttribute('d',data[p.dataset.layer]))
    } catch {error.hidden=false}
  }
  error.querySelector('button').addEventListener('click',loadStreets)
  loadStreets()
}
document.querySelectorAll('[data-drive-locator]').forEach(initLocator)
