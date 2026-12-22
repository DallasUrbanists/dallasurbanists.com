// Fetch each local chapter only when an open answer approaches the viewport.
// Parse in an inert template so unselected media, scripts and models never load.
const chapters=new Map(),sheets=new Map()
function chapter(name,es){
 if(!chapters.has(name))chapters.set(name,fetch('/maple/'+(es?'es/':'')+name+'/').then(async response=>{
  if(!response.ok)throw Error(name)
  const template=document.createElement('template')
  template.innerHTML=await response.text()
  return template.content
 }).catch(error=>{chapters.delete(name);throw error}))
 return chapters.get(name)
}
function style(name){
 if(!sheets.has(name))sheets.set(name,new Promise((resolve,reject)=>{
  const link=document.createElement('link')
  link.rel='stylesheet'
  link.href='/maple/'+name+'.css'
  link.onload=resolve
  link.onerror=()=>{link.remove();sheets.delete(name);reject(Error(name))}
  document.head.append(link)
 }))
 return sheets.get(name)
}
const diet='road-diet',pb='pushback',worth='worth-the-drive'
const exhibits={
 plan:[diet,'[data-roll]','roll-plan'],
 lanes:[diet,'#model-4','street'],
 crossing:[diet,'#model-island','street'],
 wheelchair:[diet,'#model-lip','street'],
 clara:[diet,'[data-clara-walk]','bus-stop'],
 impact:[diet,'[data-speed-impact]','speed-graphic'],
 ambulance:[diet,'.rd-ambulances'],
 study:[diet,'.rd-study'],
 drivers:[diet,'[data-conflict="braking"]','conflict-scenes'],
 grant:[worth,'.wd-grant'],
 greenville:[worth,'[data-gc-change]','greenville-change'],
 years:[pb,'.pb-years'],
 injuries:[pb,'#injuries'],
 driveway:[pb,'.pb-driveway'],
 delay:[pb,'#delay,.pb-matched','traffic']
}
function choose(root,key,fn){
 const buttons=[...root.querySelectorAll('[data-'+key+']')]
 root.querySelector('.choices').hidden=false
 const graphic=root.closest('[data-widget]')
 const initial=buttons.find(b=>b.getAttribute('aria-pressed')==='true')||buttons[0]
 // Only serialize a selected option, never a row of traffic counts.
 const option=b=>key==='buckets'?String(buttons.indexOf(b)+1):b.dataset[key]
 const requested=location.hash==='#'+root.closest('.answer').id?new URLSearchParams(location.search).get('choice'):null
 function pick(button){
  graphic.dataset.choice=button===initial?'':option(button)
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  fn(button.dataset[key],button)
 }
 buttons.forEach(b=>b.onclick=()=>pick(b))
 pick(buttons.find(b=>option(b)===requested)||initial)
}
function yearMap(root,t){
 const output=root.querySelector('.pb-readout'),all=output.textContent
 const points=[...root.querySelectorAll('[data-person]')]
 const columns=[...root.querySelectorAll('.pb-yearline > span')]
 const events=new Map([...root.querySelectorAll('[data-event]')].map(el=>[el.dataset.event,el]))
 const format=new Intl.DateTimeFormat(t('en-US','es-US'),{month:'short',year:'numeric',timeZone:'UTC'})
 const date=s=>format.format(new Date(s+'-01'))
 choose(root,'from',(from,button)=>{
  const end=button.dataset.to,full=from==='2001-01'
  let count=0
  for(const dot of points){
   const {month,person}=dot.dataset
   const match=full||(!dot.classList.contains('pb-off')&&month>=from&&month<=end)
   dot.classList.toggle('pb-muted',!match)
   events.get(person).classList.toggle('pb-muted',!match)
   if(match)count++
  }
  columns.forEach((el,i)=>el.classList.toggle('in-range',!full&&2001+i>=+from.slice(0,4)&&2001+i<=+end.slice(0,4)))
  output.textContent=full?all:date(from)+' – '+date(end)+' · '+t('Deaths on Maple','Muertes en Maple')+' · '+count+
    (end==='2026-12'?t(' (partial year)',' (año parcial)'):'')
 })
 const scroll=root.querySelector('.pb-scroll')
 if(scroll){
  scroll.classList.toggle('pb-clipped',scroll.scrollWidth>scroll.clientWidth+1)
  scroll.tabIndex=0
 }
}
// The two short, unquoted project tables use a single header and no embedded commas.
async function table(file){
 const res=await fetch('/maple/data/'+file)
 if(!res.ok)throw Error(file)
 return (await res.text()).trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
}
async function walkCounts(root,t){
 const rows=await table('map-crossings.csv')
 const peak=Math.max(...rows.map(row=>+row[1]))
 root.innerHTML=`<figure class="faq-sales faq-counts"><h3>${t('Where did people cross?','¿Dónde cruzó la gente?')}</h3>
 <p>${t('Sort the 12 locations along Maple or by the number of crossings.','Ordena los 12 lugares según su ubicación en Maple o por el número de cruces.')}</p>
 <div class="choices" role="group" aria-label="${t('Sort locations','Ordenar lugares')}"><button data-order="street" aria-pressed="true">${t('Along Maple','A lo largo de Maple')}</button><button data-order="count">${t('Highest first','De mayor a menor')}</button></div>
 <div class="faq-sale-bars" aria-live="polite"></div>
 <figcaption>${t('Clara was counted on a weekend. All other counts were taken on weekdays. These are crossings on different days, including return trips.','El conteo de Clara se hizo en fin de semana y los demás entre semana. Son cruces de días distintos e incluyen los viajes de regreso.')}</figcaption></figure>`
 choose(root,'order',mode=>{
  const sorted=mode==='count'?[...rows].sort((a,b)=>+b[1]-a[1]):rows
  root.querySelector('.faq-sale-bars').replaceChildren(...sorted.map(([name,n])=>{
   const line=document.createElement('div'),value=document.createElement('b'),bar=document.createElement('i')
   value.textContent=n
   bar.style.width=(100*n/peak)+'%'
   line.append(name,value,bar)
   return line
  }))
 })
}
async function receipts(root,t){
 const data=await table('comparison.csv')
 root.innerHTML=`<figure class="faq-sales"><h3>${t('Beverage receipts by corridor','Ventas de bebidas por corredor')}</h3>
 <p>${t('Choose a year. Each street starts at 100 in 2019. A value of 120 means receipts grew 20%.','Elige un año. Cada calle empieza en 100 en 2019. Un valor de 120 indica que las ventas subieron un 20%.')}</p>
 <div class="choices" role="group" aria-label="${t('Year','Año')}"><button data-year="1">2019</button><button data-year="2" aria-pressed="true">2025</button></div>
 <div class="faq-sale-bars" aria-live="polite"></div>
 <figcaption>${t('Each street has its own starting point. This comparison shows changes in beverage receipts, only one part of retail activity.','Cada calle tiene su propia base. Estas cifras reflejan cambios en las ventas de bebidas, solo una parte de la actividad comercial.')}</figcaption></figure>`
 const bars=root.querySelector('.faq-sale-bars')
 const top=Math.max(...data.flatMap(r=>[+r[1],+r[2]]))
 choose(root,'year',year=>{
  bars.replaceChildren(...data.map(row=>{
   const line=document.createElement('div'),value=document.createElement('b'),bar=document.createElement('i')
   value.textContent=row[year]+(year==='1'?'':' ('+(+row[3]>0?'+':'')+row[3]+'%)')
   bar.style.width=(100*row[year]/top)+'%'
   line.append(row[0],value,bar)
   return line
  }))
 })
}
export async function mount(root,es){
 const t=(en,sp)=>es?sp:en
 const key=root.dataset.widget
 if(key==='sales')return receipts(root,t)
 if(key==='walkcounts')return walkCounts(root,t)
 if(key==='school'||key==='routes'){
  const [{mount}]=await Promise.all([import('./traffic.js'),style('traffic')])
  const intro=document.createElement('p'),box=document.createElement('div')
  intro.className='faq-tip'
  intro.textContent=key==='school'?
   t('Choose the schools, then compare layouts. These five-run results use the full corridor model. The film’s single pickup example uses a separate school model.', 'Elige las escuelas y compara las opciones. Estos cinco ensayos usan el modelo del corredor completo. El ejemplo de la película usa un modelo escolar aparte.'):
   t('Play the routes, then change the speed on Maple to compare the added seconds.','Reproduce las rutas y cambia la velocidad en Maple para comparar los segundos adicionales.')
  root.replaceChildren(intro,box)
  await mount(box,es,key==='school'?'pickup':'drive',{})
  return
 }
 const [page,selector,addon]=exhibits[key]
 const type=page===diet?'diet':page===pb?'pb':'worth'
 const [doc]=await Promise.all([chapter(page,es),style('course'),style(page===worth?'worth':page),addon&&style(addon)])
 const body=document.createElement('div')
 body.className='course '+type
 for(const node of doc.querySelectorAll(selector)){
  const copy=node.cloneNode(true)
  // The wrapper can share a name with an FAQ anchor (e.g. delay).
  copy.removeAttribute('id')
  copy.classList.add('revealed')
  body.append(copy)
 }
 if(!body.firstChild)throw Error('Missing exhibit '+key)
 root.replaceChildren(body)
 const one=sel=>body.querySelector(sel)
 if(addon==='street'){
  const {mount}=await import('./street.js')
  const scene=one('[data-models]'),{models,times,start}=scene.dataset
  const controller=mount(scene,es,{models:models.split(','),moments:JSON.parse(times),start:Number(start)})
  const legend=one('.rd-width')
  if(legend){
   for(const row of legend.children)one('[data-model="'+row.dataset.layout+'"]').append(row.querySelector('.rd-strip'))
   legend.remove()
  }
  return controller
 }
 if(addon==='roll-plan')return import('./roll-plan.js')
 if(addon==='speed-graphic')return import('./speed-graphic.js')
 if(addon==='conflict-scenes')return import('./conflict-scenes.js')
 if(addon==='bus-stop')return import('./bus-stop.js')
 if(addon==='greenville-change')return import('./greenville-change.js')
 if(key==='ambulance'){
  const videos=[...body.querySelectorAll('video')]
  for(const video of videos)video.onplay=()=>videos.forEach(other=>{if(other!==video)other.pause()})
 }
 if(key==='years')yearMap(body,t)
 if(key==='injuries'){
  // The answer above already explains the independent query and its limits.
  one('h3').textContent=t('109 nonfatal injury crashes','109 choques con lesiones sin muertes')
  one('figure > p')?.remove()
  one('figcaption')?.remove()
 }
 if(key==='driveway'){
  const note=one('.pb-turn-note'),original=note.textContent
  choose(body,'turn',v=>{
   one('.pb-driveway').classList.toggle('revised',v==='1')
   note.textContent=v==='0'?original:t('Our concept shortens the median to create space to wait before turning left into the farther driveway.','Nuestra propuesta acorta el camellón para permitir la espera antes de girar a la izquierda hacia la entrada más lejana.')
  })
 }
 if(key==='delay'){
  const {placeDots}=await import('./traffic.js')
  body.querySelectorAll('.pb-matched [hidden]').forEach(el=>el.hidden=false)
  const caption=one('.pb-matched figcaption')
  if(caption)caption.textContent=t('The same 949 simulated trips were compared in both layouts. Dot counts are rounded.','Comparamos los mismos 949 viajes simulados en las dos configuraciones. Los puntos representan cifras redondeadas.')
  const dots=body.querySelectorAll('.tr-dots span')
  choose(body,'buckets',value=>{
   const bins=value.split(',').map(Number)
   one('.tr-dot-values').replaceChildren(...bins.map(n=>{
    const span=document.createElement('span')
    span.textContent=n
    return span
   }))
   placeDots(dots,bins)
  })
 }
}
