// Originals and all comparison pairs are available as ordinary links without JS.
const chapter=document.querySelector('.worth')
const es=document.documentElement.lang==='es'
const t=(a,b)=>es?b:a
const all=(selector,root=chapter)=>Array.from(root.querySelectorAll(selector))
function switcher(root,selector,select){
 const buttons=all(selector,root)
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  select(i)
 })
 root.querySelector('.wd-switch').hidden=false
}

function mountRetail(root){
 const bars=all('[data-retail]',root),extra=root.querySelector('[data-more-retail]')
 const heading=root.querySelector('h3'),note=root.querySelector('.wd-retail-note')
 const years=all('[data-year-wd]',root)
 let year=1
 function update(){
  const values=bars.map(row=>Number(row.dataset.retail.split(',')[year]))
  const max=extra.checked?140:80
  heading.textContent=t('Retail establishments in ','Comercios minoristas en ')+years[year].textContent
  bars.forEach((row,i)=>{
   row.hidden=i>=4&&!extra.checked
   row.querySelector('strong').textContent=values[i]
   row.style.setProperty('--n',values[i]/max*100+'%')
  })
  const total=extra.checked?bars.length:4
  const rank=values.slice(0,total).filter(n=>n>values[0]).length+1
  note.textContent=t(
   `With ${values[0]} stores, Maple ranked ${rank} of ${total} in this comparison.`,
   `Con ${values[0]} comercios, Maple ocupó el lugar ${rank} de ${total} en esta comparación.`)
 }
 switcher(root,'[data-year-wd]',i=>{year=i;update()})
 extra.onchange=update
 if(extra.checked)update()
}

function mountPairs(root){
 const pairs=all('[data-pair-view]',root)
 const select=i=>pairs.forEach((pair,j)=>pair.hidden=i!==j)
 switcher(root,'[data-pair]',select)
 select(0)
}

function mountShare(root){
 const button=root.querySelector('button'),link=root.querySelector('a'),status=root.querySelector('[role=status]')
 button.hidden=false
 button.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(link.href)
   status.textContent=t('Link copied.','Enlace copiado.')
  }catch{
   const box=document.createElement('input')
   box.readOnly=true
   box.value=link.href
   box.setAttribute('aria-label',link.textContent)
   status.textContent=t('Copy this link. ','Copia este enlace. ')
   status.append(box)
   box.select()
  }
 }
}
mountRetail(chapter.querySelector('.wd-census'))
mountPairs(chapter.querySelector('.wd-clean'))
mountShare(chapter.querySelector('.wd-share'))
