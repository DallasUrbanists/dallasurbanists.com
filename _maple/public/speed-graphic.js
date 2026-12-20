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
document.querySelectorAll('[data-speed-impact]').forEach(mountImpact)
