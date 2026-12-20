// Transit illustration from the film's revised district camera.
// Motion follows the cut's 332-frame timeline, not a service timetable.
function mountTransit(root) {
  const get = q => root.querySelector(q)
  const many = q => Array.from(root.querySelectorAll(q))
  const t = (en,es) => root.lang === 'es' ? es : en
  const range = get('input')
  const jump = get('select')
  const play = get('.tm-play')
  const groups = many('[data-group]')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const data = JSON.parse(get('[data-stop-data]').textContent)
  const end = +range.max
  const railSpeed = data.Green.length / (end - 11*data.Green.pauses.length)
  const lines = Object.entries(data).map(([key,{length,pauses}]) => {
    const bus = key.startsWith('0')
    const start = bus ? 10 : 0
    const wait = bus ? 5 : 11
    const speed = bus ? length / (end - start - wait*pauses.length) : railSpeed
    const path = get('[data-motion="'+key+'"]')
    const marker = get('[data-marker="'+key+'"]')
    const stops = pauses.map((distance,i) => ({
      distance, time:start + distance/speed + i*wait
    }))
    const times = stops.map(s=>Math.round(s.time + wait/2))
    if (bus) times.unshift(0)
    return {key, path, marker, speed, stops, wait, start, times, length,
      size:marker.querySelector('.tm-size'), flag:marker.querySelector('.tm-flag'),leader:marker.querySelector('.tm-leader')}
  })

  lines.unshift(lines.splice(lines.findIndex(l=>l.key==='TRE'),1)[0])
  let frame = 0
  let focus = 'all'
  let raf = null
  let origin = 0

  function point(line) {
    let elapsed = Math.max(0,frame-line.start)
    let distance = elapsed*line.speed
    for (const stop of line.stops) {
      if (frame < stop.time) break
      if (frame <= stop.time + line.wait) {
        distance = stop.distance
        break
      }
      elapsed -= line.wait
      distance = elapsed*line.speed
    }
    return line.path.getPointAtLength(Math.min(distance,line.length))
  }
  function label() {
    play.textContent = raf !== null ? t('Pause','Pausar') :
      frame === end ? t('Replay','Repetir') : t('Play','Reproducir')
  }
  function paint(next) {
    frame = next
    range.value = frame
    const percent = Math.round(frame/end*100)
    range.setAttribute('aria-valuetext',percent+'%')
    const used = []
    const size = Math.max(1,Math.min(1.44,550/root.clientWidth))
    // Offset badges, leaving a small dot on the actual path when vehicles meet.
    for (const line of lines) {
      if (focus !== 'all' && focus !== line.key) continue
      const {x,y} = point(line)
      line.marker.setAttribute('transform','translate('+x+' '+y+')')
      line.size.setAttribute('transform','scale('+size+')')
      let dx=0,dy=0
      if (line.flag) {
        const dir = line.key==='001'||line.key==='Green' ? 1 : -1
        const defaults = line.start ? [-34*dir,55*dir] : [-14*dir,0]
        const candidates = [defaults,[-52*dir,53*dir],[0,97*dir],[-94*dir,0],[-140*dir,39*dir],[76*dir,52*dir],[0,-106*dir],[113*dir,0]]
        const clear = ([a,b]) => {
          const u=x+a*size, v=y+b*size
          return u<1970-45*size && v<1120-45*size && !(u>1230&&u<1690&&v>940)
            && used.every(([i,j]) => Math.hypot(u-i,v-j)>103*size)
        }
        const offset = candidates.find(clear) || defaults
        dx = offset[0]
        dy = offset[1]
        line.flag.setAttribute('transform','translate('+dx+' '+dy+')')
        line.leader.setAttribute('d','M0 0 L'+dx+' '+dy)
      }
      used.push([x+dx*size,y+dy*size])
    }
    label()
  }

  function pause() {
    if (raf !== null) cancelAnimationFrame(raf)
    raf = null
    label()
  }
  function focusLine(key) {
    focus = key
    for (const btn of many('[data-line]')) btn.setAttribute('aria-pressed',String(key===btn.dataset.line))
    for (const note of many('[data-note]')) note.hidden = note.dataset.note!==key
    for (const trace of many('[data-trace]')) trace.classList.toggle('tm-dim',key!=='all' && trace.dataset.trace!==key)
    for (const el of many('[data-marker]')) el.style.display = key==='all'||el.dataset.marker===key ? '' : 'none'
    for (const el of many('[data-station]')) {
      const i = +el.dataset.station
      const active = key==='all' || (key.startsWith('0') ? i===1 : key==='TRE' ? i===3 : i!==3)
      el.classList.toggle('tm-dim',!active)
    }
    for (const group of groups) group.hidden = group.disabled = key!=='all' && key!==group.dataset.group
  }

  function step(now) {
    const next = Math.min(end,Math.max(0,Math.floor((now-origin)*30/1001)))
    if (next !== frame) paint(next)
    if (next===end) pause()
    else raf=requestAnimationFrame(step)
  }
  play.addEventListener('click',()=>{
    if (raf!==null) return pause()
    jump.value=''
    if (frame===end) paint(0)
    origin = performance.now()-frame*1001/30
    raf = requestAnimationFrame(step)
    label()
  })
  range.addEventListener('input',()=>{
    pause()
    jump.value=''
    paint(+range.value)
  })
  for (const btn of many('[data-line]')) btn.addEventListener('click',()=>{
    jump.value=''
    focusLine(btn.dataset.line)
    paint(frame)
  })
  jump.addEventListener('change',()=>{
    if (!jump.value) return
    pause()
    const [key,index] = jump.value.split('-')
    focusLine(key)
    paint(lines.find(l=>l.key===key).times[+index])
  })
  get('.tm-reset').addEventListener('click',()=>{
    pause()
    jump.value=''
    focusLine('all')
    paint(0)
  })
  // No autoplay. Reduced-motion visitors can inspect every stop without
  // movement. Stop any requested playback if their preference changes.
  reduced.addEventListener?.('change',pause)
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause() })
  window.addEventListener('resize',()=>paint(frame))
  paint(0)
  get('[data-markers]').style.display = ''
  for (const el of many('.tm-help,.tm-modes,.tm-controls,.tm-jump')) el.hidden = false
}
document.querySelectorAll('[data-transit-map]').forEach(mountTransit)
