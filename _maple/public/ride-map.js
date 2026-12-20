// Timing relative to the film's 08:39.05 cut. Playback seconds are not travel time.
function mountRide(fig) {
  if (fig.dataset.ready) return
  const get = selector => fig.querySelector(selector)
  const controls = get('.rm-controls')
  const button = get('.rm-play')
  const clock = get('.rm-counter')
  const range = get('input')
  const marker = get('.rm-bike')
  const spokes = marker.querySelectorAll('.rm-spoke')
  const route = get('.rm-trace')
  const scene = get('.rm-scene')
  const estimate = get('.rm-estimate')
  const length = get('.rm-length')
  const hand = get('.rm-hand')
  const es = fig.lang === 'es'
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const total = Number(range.max)
  const distance = route.getTotalLength()
  const depart = 4.27, arrive = 12.16
  let time = 0, frame = 0, start = 0, playing = false
  const clamp = n => Math.min(1,Math.max(0,n))
  const smooth = n => { const x = clamp(n); return x*x*(3-2*x) }

  function draw(seconds) {
    time = Math.min(total,Math.max(0,seconds))
    const v = clamp((time-depart)/(arrive-depart))
    // The original animation eases over the first and last 9% of the ride.
    const ramp = .09
    const fraction = (v < ramp ? v*v/(2*ramp) :
      v > 1-ramp ? 1-ramp-(1-v)**2/(2*ramp) : v-ramp/2)/(1-ramp)
    const d = fraction*distance
    const p = route.getPointAtLength(d)
    const still = reduce.matches
    const size = (!time && !playing) || still ? 1 : smooth((time-3.55)/.52)
    marker.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${size})`)
    spokes.forEach(w => w.setAttribute('transform',`rotate(${still?0:-3.2*d})`))
    route.setAttribute('stroke-dasharray',`${d} ${distance+2}`)
    route.setAttribute('visibility',d ? 'visible' : 'hidden')
    const zoom = .035*smooth(time/3.55)*(1-smooth((time-3.55)/(arrive-3.55)))
    scene.style.transform = still || !zoom ? '' : `scale(${1+zoom})`
    const elapsed = Math.floor(time)
    const counter = '0:'+String(elapsed).padStart(2,'0')
    clock.textContent = counter+' / 0:20'
    range.value = time.toFixed(1)
    const place = v === 1 ? 'Parkland' : v === 0 ? 'Uptown' : Math.round(fraction*100)+'%'
    range.setAttribute('aria-valuetext',(es?`${elapsed} de 20 segundos`:`${elapsed} of 20 seconds`)+', '+place)
    length.hidden = time >= 10.3
    estimate.hidden = !length.hidden
    hand.setAttribute('stroke-dasharray',`${54*(still?1:smooth((time-10.3)/.55))} 70`)
  }

  function updateButton() {
    const replay = time >= total
    button.querySelector('span').textContent = button.dataset[playing?'pause':replay?'replay':'play']
    button.querySelector('path').setAttribute('d',playing ? 'M5 3H10V21H5ZM14 3H19V21H14Z'
      : replay ? 'M4 9V2L6.4 4.4A10 10 0 1 1 2 13H5A7 7 0 1 0 8.5 6.5L11 9Z'
      : 'M6 3L21 12L6 21Z')
  }
  function pause() {
    cancelAnimationFrame(frame)
    playing = false
    updateButton()
  }
  function tick(now) {
    draw((now-start)/1000)
    if (time >= total) pause()
    else frame = requestAnimationFrame(tick)
  }
  function seek(seconds) {
    draw(seconds)
    start = performance.now()-time*1000
    if (time >= total) pause()
    else updateButton()
  }
  button.addEventListener('click',()=>{
    if (playing) return pause()
    playing = true
    seek(time >= total ? 0 : time)
    frame = requestAnimationFrame(tick)
  })
  range.addEventListener('input',()=>seek(Number(range.value)))
  controls.querySelectorAll('[data-seek]').forEach(b =>
    b.addEventListener('click',()=>seek(Number(b.dataset.seek))))
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause() })
  window.addEventListener('pagehide',pause)
  draw(0)
  controls.hidden = false
  fig.dataset.ready = 'true'
}

function mountRides() { document.querySelectorAll('[data-ride-map]').forEach(mountRide) }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mountRides,{once:true})
else mountRides()
