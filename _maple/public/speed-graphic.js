// Speedometer / Needle keyframes.csv, intro through each target (0.1 s keys,
// rounded to 0.001 mph). Hold 30 at the target while the 38 dial finishes.
const curves = {
  30: [0,0,0,0,0.012,0.054,0.144,0.295,0.512,0.796,1.141,1.533,1.957,2.391,2.826,3.262,3.698,4.136,4.576,5.018,5.462,5.908,6.356,6.805,7.257,7.71,8.163,8.617,9.067,9.497,9.893,10.255,10.597,10.937,11.283,11.641,12.015,12.402,12.799,13.2,13.6,14,14.399,14.797,15.193,15.586,15.978,16.367,16.755,17.139,17.522,17.903,18.283,18.661,19.038,19.415,19.79,20.156,20.506,20.837,21.152,21.458,21.763,22.071,22.385,22.706,23.034,23.369,23.706,24.044,24.379,24.71,25.034,25.35,25.657,25.954,26.242,26.52,26.79,27.053,27.312,27.568,27.823,28.075,28.32,28.555,28.778,28.984,29.173,29.342,29.491,29.619,29.726,29.813,29.88,29.93,29.963,29.984,29.995,29.999,30],
  38: [0,0,0,0,0.013,0.057,0.153,0.312,0.541,0.842,1.206,1.621,2.069,2.528,2.988,3.448,3.91,4.373,4.838,5.305,5.775,6.246,6.72,7.195,7.673,8.151,8.631,9.111,9.587,10.041,10.46,10.843,11.204,11.563,11.929,12.308,12.703,13.112,13.532,13.956,14.379,14.802,15.224,15.644,16.063,16.479,16.893,17.305,17.714,18.121,18.526,18.929,19.33,19.73,20.129,20.527,20.924,21.31,21.68,22.03,22.364,22.687,23.009,23.335,23.667,24.007,24.354,24.707,25.064,25.422,25.779,26.135,26.49,26.844,27.195,27.545,27.892,28.236,28.577,28.914,29.248,29.578,29.904,30.227,30.545,30.859,31.169,31.475,31.777,32.075,32.369,32.659,32.947,33.231,33.512,33.791,34.067,34.342,34.615,34.887,35.158,35.429,35.699,35.965,36.224,36.473,36.708,36.926,37.126,37.305,37.462,37.598,37.711,37.802,37.873,37.926,37.961,37.984,37.995,37.999,38]
}

function mountDials(root) {
  const t = (en,es) => root.lang==='es' ? es : en
  const button = root.querySelector('button')
  const slider = root.querySelector('input')
  const needles = Array.from(root.querySelectorAll('[data-needle]'))
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const max = +slider.max
  let position = max
  let raf = null
  function place(value) {
    position = value
    slider.value = Math.round(value)
    const readings = needles.map(needle => {
      const curve = curves[needle.dataset.needle]
      const at = Math.min(value,curve.length-1)
      const i = Math.floor(at)
      const mph = curve[i]+((curve[i+1]??curve[i])-curve[i])*(at-i)
      needle.setAttribute('transform','rotate('+mph*4+' 500 500)')
      return Math.round(mph)
    })
    slider.setAttribute('aria-valuetext',t('Left ','Izquierda ')+readings[0]+t(' mph, right ',' mph, derecha ')+readings[1]+' mph')
  }
  function caption() {
    button.textContent = raf !== null ? t('Pause','Pausar') :
      reduced.matches ? (position===max ? t('Back to zero','Volver a cero') : t('Show both speeds','Ver velocidades')) :
      position>0 && position<max ? t('Resume','Continuar') : t('Run the dials','Ver los diales')
  }
  function stop() {
    if (raf!==null) cancelAnimationFrame(raf)
    raf=null
    caption()
  }
  button.addEventListener('click',()=>{
    if (raf!==null) return stop()
    if (reduced.matches) {
      place(position===max ? 0 : max)
      return caption()
    }
    if (position===max) place(0)
    const start = performance.now()-position*100
    function advance(now) {
      place(Math.min(max,Math.max(0,(now-start)/100)))
      if (position>=max) stop()
      else raf = requestAnimationFrame(advance)
    }
    raf = requestAnimationFrame(advance)
    caption()
  })
  slider.addEventListener('input',()=>{place(+slider.value);stop()})
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop()})
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting && raf!==null) stop()
  }).observe(root)
  reduced.addEventListener?.('change',stop)
  place(max)
  caption()
  root.querySelector('.sg-run').hidden=false
  root.querySelector('.sg-motion').hidden=false
}

function mountImpact(root) {
  const buttons = Array.from(root.querySelectorAll('[data-speed]'))
  const rows = Array.from(root.querySelectorAll('[data-mph]'))
  const result = root.querySelector('.sg-outcome')
  function choose(value, user=false) {
    const index = buttons.findIndex(el=>el.dataset.speed===value)
    const selected = index<0 ? 0 : index
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)))
    rows.forEach((el,i)=>{
      el.classList.toggle('sg-selected',i===selected)
      el.classList.toggle('sg-changed',user && i===selected)
    })
    result.textContent=rows[selected].getAttribute('aria-label')
    if (user) {
      const url = new URL(location.href)
      url.searchParams.set('speed',buttons[selected].dataset.speed)
      history.replaceState(history.state,'',url)
    }
  }
  buttons.forEach(btn=>btn.addEventListener('click',()=>choose(btn.dataset.speed,true)))
  const restore = ()=>choose(new URL(location.href).searchParams.get('speed'))
  window.addEventListener('popstate',restore)
  restore()
  result.hidden=false
  root.querySelector('.sg-choice').hidden=false
}
document.querySelectorAll('[data-speed-dials]').forEach(mountDials)
document.querySelectorAll('[data-speed-impact]').forEach(mountImpact)
