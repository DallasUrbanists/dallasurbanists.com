// Views are in the same 1200 × 675 coordinates as /maple/data/locator.json.
function initLocator(root) {
  const find=selector=>root.querySelector(selector)
  const map=find('.dl-map'),labels=find('.dl-labels')
  function fit(){
    const w=map.getBoundingClientRect().width
    if(!w)return
    const width=w<=650?1012.5:1200
    map.setAttribute('viewBox',[(1200-width)/2,0,width,675].join(' '))
    labels.style.fontSize=Math.max(12,Math.min(21,w/60))*width/w+'px'
    labels.querySelector('.dl-inline').setAttribute('dy',w<485?'-.88em':0)
    map.querySelectorAll('.dl-lines circle').forEach(dot=>dot.setAttribute('r',Math.max(4,w*.0055)*width/w))
  }
  fit()
  if('ResizeObserver' in window)new ResizeObserver(fit).observe(map)
  else window.addEventListener('resize',fit)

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
