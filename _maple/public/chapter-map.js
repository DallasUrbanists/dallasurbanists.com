function mount(root) {
  const one = selector => root.querySelector(selector)
  const video = one('video')
  const play = one('.cm-toggle')
  const seek = one('input')
  const time = one('.cm-time')
  const slow = one('.cm-slow')
  const points = Array.from(root.querySelectorAll('[data-frame]'))
  const copy = Array.from(one('.cm-copy').children)
  const controls = [one('.cm-controls'), one('.cm-tip'), one('.cm-stops')]
  const es = root.lang === 'es'
  const t = (en,spanish) => es ? spanish : en
  const fps = 30000 / 1001
  const end = 795 / fps
  const clock = s => '0:' + String(Math.floor(s)).padStart(2,'0')
  let current = -1
  let pending = null

  function update(seconds) {
    const next = points.filter(el => +el.dataset.start <= seconds * fps).length - 1
    if (next !== current) {
      current = next
      points.forEach((el,i) => {
        el.setAttribute('aria-pressed',String(i === next))
        copy[i].hidden = i !== next
      })
    }
    seek.value = seconds.toFixed(2)
    seek.setAttribute('aria-valuetext',clock(seconds) + t(' of ', ' de ') + clock(end))
    time.textContent = clock(seconds) + ' / ' + clock(end)
  }
  function state() {
    play.textContent = video.ended ? t('Replay','Repetir') :
      video.paused ? t('Play','Reproducir') : t('Pause','Pausar')
  }
  function jump(target) {
    video.pause()
    const at = Math.min(end - .01, Math.max(0,target))
    update(at)
    if (video.readyState === 0) {
      const first = pending === null
      pending = at
      if (first) video.load()
    } else {
      video.currentTime = at
    }
    state()
  }
  function fallback() {
    video.controls = true
    controls.forEach(el => { el.hidden = true })
    copy.forEach(el => { el.hidden = false })
    root.classList.remove('cm-ready')
  }
  if (!video.canPlayType('video/mp4') || video.error) return
  video.controls = false
  controls.forEach(el => { el.hidden = false })
  root.classList.add('cm-ready')
  update(0)
  video.addEventListener('error',fallback)
  video.addEventListener('loadedmetadata',() => {
    if (pending !== null) {
      video.currentTime = pending
      pending = null
    }
  })
  for (const event of ['pause','play','ended','seeked']) video.addEventListener(event,state)
  video.addEventListener('timeupdate',() => {
    if (pending === null && !video.seeking && root.classList.contains('cm-ready')) update(video.currentTime)
  })
  play.addEventListener('click',() => {
    if (video.paused) video.play().catch(err => {
      if (err.name !== 'AbortError') fallback()
    })
    else video.pause()
  })
  slow.addEventListener('click',() => {
    const half = video.playbackRate === 1
    video.defaultPlaybackRate = video.playbackRate = half ? 0.5 : 1
    slow.setAttribute('aria-pressed',String(half))
  })
  seek.addEventListener('input',() => jump(+seek.value))
  seek.addEventListener('keydown',e => {
    const direction = {ArrowLeft:-1, ArrowRight:1, ArrowUp:1, ArrowDown:-1}[e.key]
    if (!direction) return
    e.preventDefault()
    jump((pending ?? video.currentTime) + direction * (e.shiftKey ? 1/fps : .5))
  })
  points.forEach(el => el.addEventListener('click',() => jump(+el.dataset.frame / fps)))
}
document.querySelectorAll('[data-chapter-map]').forEach(mount)
