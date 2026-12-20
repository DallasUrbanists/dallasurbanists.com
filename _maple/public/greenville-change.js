function mountChange(root) {
  const get = q => root.querySelector(q)
  const all = q => Array.from(root.querySelectorAll(q))
  const images = get('.gc-images')
  const slider = get('input')
  const views = all('[data-gc-view]')
  const areas = all('[data-area]')
  const t = (en,es) => root.lang==='es' ? es : en
  function compare(value) {
    const v = Number(value)
    slider.value = v
    slider.setAttribute('aria-valuetext',v + t('% before, ',' % antes, ') + (100-v) + t('% after',' % después'))
    images.style.setProperty('--gc-left',v+'%')
    get('.gc-original span').hidden = v<25
    get('.gc-rebuilt span').hidden = v>75
    views.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===1 ? v>0 && v<100 : v===Number(b.dataset.gcView))))
  }
  // An actual range input handles keyboard access. Pointer coordinates are
  // normalized to the full photo so touch, mouse and pen share the same edge.
  function drag(e) {
    const bounds = images.getBoundingClientRect()
    images.classList.remove('gc-ease')
    compare(Math.round(Math.min(1,Math.max(0,(e.clientX-bounds.left)/bounds.width))*100))
  }
  slider.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return
    e.preventDefault()
    slider.focus({preventScroll:true})
    slider.setPointerCapture(e.pointerId)
    drag(e)
  })
  slider.addEventListener('pointermove',e=>{
    if (e.isPrimary && slider.hasPointerCapture(e.pointerId)) drag(e)
  })
  slider.addEventListener('input',()=>{
    images.classList.remove('gc-ease')
    compare(slider.value)
  })
  views.forEach(button=>button.addEventListener('click',()=>{
    images.classList.add('gc-ease')
    compare(button.dataset.gcView)
  }))
  function highlight(key) {
    areas.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.area)))
    all('[data-band]').forEach(b=>b.classList.toggle('gc-faint',key!==b.dataset.band))
    all('[data-explain]').forEach(p=>p.hidden=key!==p.dataset.explain)
  }
  areas.forEach(b=>b.addEventListener('click',()=>highlight(b.dataset.area)))
  images.classList.add('gc-ready')
  all('.gc-buttons,.gc-area-buttons,.gc-tip,.gc-divider,input').forEach(el=>el.hidden=false)
  compare(50)
  highlight('lane')
}

function mountCrime(root) {
  const choices = Array.from(root.querySelectorAll('[data-measure]'))
  const notes = Array.from(root.querySelectorAll('[data-answer]'))
  function select(index) {
    choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
    notes.forEach((p,i)=>p.hidden=i!==index)
  }
  choices.forEach((b,i)=>{
    b.disabled=false
    b.addEventListener('click',()=>select(i))
  })
  root.querySelector('.gc-tip').hidden=false
  select(0)
}
document.querySelectorAll('[data-gc-change]').forEach(mountChange)
document.querySelectorAll('[data-gc-crime]').forEach(mountCrime)
