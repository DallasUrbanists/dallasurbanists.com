// Interactive exhibits use the archived December 2026 tables, without a server or a live simulation.
// Both travel-time distributions use the same seven bins and 100-dot scale.
export function placeDots(dots,bins){
 let idx=0
 bins.forEach((n,i)=>{
  for(let j=0;j<n;j++){
   const dot=dots[idx++]
   dot.style.left=(100/7*(i+.5)+(j%5-2)*2.4-.955)+'%'
   dot.style.bottom=(5+Math.floor(j/5)*11.9)+'%'
   dot.classList.toggle('tr-long',i===6)
  }
 })
}
const data = '/maple/data/traffic-'
const csv = async name => {
  const res = await fetch(data + name + '.csv')
  if (!res.ok) throw Error(name)
  // The model tables contain only simple fields. Full route notes are a separate download.
  return (await res.text()).trim().split(/\r?\n/).map(row => row.split(','))
}
const link = (url,label) => `<a href="${url}">${label} ↗</a>`
const file = (name,label,ext='csv') => `<a href="${data}${name}.${ext}" download>↓ ${label} <small>${ext.toUpperCase()}</small></a>`
const group = (id,label,options,value=0) => `<fieldset data-controls="${id}"><legend>${label}</legend><div>${options.map((o,i) => `<button type="button" data-i="${i}" aria-pressed="${i===value}">${o}</button>`).join('')}</div></fieldset>`
function control(el,id,fn) {
  const box = el.querySelector(`[data-controls="${id}"]`)
  const buttons = [...box.querySelectorAll('button')]
  function select(n) { buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===n)) }
  buttons.forEach((btn,i)=>btn.onclick=()=>{ select(i); fn(i) })
  box.onkeydown=e=>{
    const i=buttons.indexOf(e.target)
    if(i<0||e.ctrlKey||e.metaKey||e.altKey)return
    const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[e.key]
    if(!Number.isInteger(next))return
    e.preventDefault()
    const btn=buttons[(next+buttons.length)%buttons.length]
    btn.focus()
    btn.click()
  }
  return select
}
const sources = (t,items,description='') => `<section class="tr-sources">
  <h2>${t('Sources and downloads','Fuentes y descargas')}</h2>${description}
  <div>${items.join('')}</div></section>`
const city = 'https://dallascityhall.com/departments/transportation/Documents/Meeting%20presentations/'
const modelLinks = t => [
  link('https://www.arcgis.com/home/item.html?id=9963b424fc554fea90787aadb44a3fba',t('TxDOT traffic counts','Conteos de tráfico de TxDOT')),
  link('https://dallascityhall.com/government/meetings/DCH%20Documents/plan-commission/03-10-22-plansandplats/Z201-302_Traffic_Impact_Analysis.pdf#page=37',t('Dallas traffic study · p. 37','Estudio de tráfico de Dallas · pág. 37')),
  link(city+'Maple_Oak-Lawn-to-Mockingbird_Open-House-Boards_073124.pdf#page=9',t('City of Dallas · Board 8','Ciudad de Dallas · Lámina 8')),
  link('https://www.openstreetmap.org/copyright',t('Street network © OpenStreetMap contributors','Red vial © colaboradores de OpenStreetMap'))
]
const scenarios = t => `<p>${t('We used SUMO to model the 2.42 miles between Mockingbird and Oak Lawn. We applied a single Tuesday’s traffic pattern from 2021 to historical daily volumes from 2024 and 2014. We varied arrivals and driver behavior across five runs. Actual signal plans were unavailable.','Usamos SUMO para simular las 2.42 millas entre Mockingbird y Oak Lawn. Aplicamos el patrón de tráfico de un martes de 2021 a volúmenes diarios de 2024 y 2014. Variamos las llegadas y el comportamiento de los conductores en cinco simulaciones. No contamos con la programación real de los semáforos.')}</p>`
const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const guide = steps => `<ol class="guide">${steps.map(([target,action,hint])=>
  `<li><strong><a href="#${target}">${action}</a></strong>${hint}</li>`).join('')}</ol>`
const reset = (t,id)=>{
  const name={pickup:t('Reset pickup','Restablecer recogida'),day:t('Reset chart','Restablecer gráfica'),trips:t('Reset trips','Restablecer viajes'),drive:t('Reset routes','Restablecer rutas')}[id]
  return `<button type="button" class="tr-reset" data-reset="${id}">${name} <span aria-hidden="true">↺</span></button>`
}
// Retain scenario choices when changing languages or sharing a link.
function choices(keys) {
  const params=new URLSearchParams(location.search)
  const index=(name,values,fallback=0)=>{
    const value=values.indexOf(params.get(name))
    return value<0?fallback:value
  }
  const save=values=>{
    const url=new URL(location.href)
    keys.forEach((key,i)=>values[i]==null?url.searchParams.delete(key):url.searchParams.set(key,values[i]))
    if(url.href!==location.href)history.replaceState(history.state,'',url)
  }
  return {index,save,params}
}
export async function mount(root,es,topic,slots=null) {
  const t = (en,sp)=>es?sp:en
  root.innerHTML = `<div class="tr-exhibit"><p role="status">${t('Loading the exhibit…','Cargando la visualización…')}</p></div>`
  const el=root.firstElementChild
  try {
    if(slots)el.dataset.inline='true'
    await ({drive,pickup,capacity})[topic](el,t)
    if(slots){
      el.querySelector('.tr-intro')?.remove()
      el.querySelector('.guide')?.remove()
      for(const [selector,destination] of Object.entries(slots)){
        const panel=el.querySelector(selector)
        destination.classList.add('tr-exhibit')
        destination.replaceChildren(panel)
      }
      return
    }
    // Hash targets are added after the data has finished loading.
    if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
  } catch(err) {
    console.error(err)
    el.innerHTML = `<p role="alert">${t('We couldn’t load the data.','No pudimos cargar los datos.')} <button type="button">${t('Try again','Volver a intentar')}</button> <a href="/maple/${es?'es/':''}downloads/">${t('Browse data downloads','Ver datos para descargar')}</a></p>`
    el.querySelector('button').onclick=()=>mount(root,es,topic,slots)
  }
}

async function pickup(el,t) {
  // Original simulation cutoff in meters per second, converted only for display.
  const slowMph=(1.4*3600/1609.344).toFixed(1)
  const [, ...rows]=await csv('pickup')
  const metrics=[
    [t('Over 1 minute','Más de 1 minuto'),t('Trips delayed by more than a minute','Viajes con más de un minuto de retraso'),t('trips','viajes')],
    [t('Over 5 minutes','Más de 5 minutos'),t('Trips delayed by more than five minutes','Viajes con más de cinco minutos de retraso'),t('trips','viajes')],
    [t('Time on Maple','Fila en Maple'),t('Time with a slow pickup car on Maple','Tiempo con algún auto en la fila de Maple'),'min'],
    [t('Total wait','Espera acumulada'),t('Time all pickup cars spent moving slowly on Maple and Inwood','Tiempo acumulado de todos los autos de recogida en la fila de Maple e Inwood'),t('vehicle-min','vehículo-min')]
  ]
  const state=choices(['school','traffic','metric'])
  const keys=['minute','five','line','wait']
  let campus=state.index('school',['montessori','both'],el.dataset.inline?1:0),demand=state.index('traffic',['divert','same']),metric=state.index('metric',keys)
  const schools=[t('Montessori only','Solo Montessori'),t('Montessori + Knight','Montessori y Knight')]
  const traffic=[t('Some drivers reroute','Con desvíos'),t('Everyone stays','Sin desvíos')]
  el.innerHTML=`<p class="tr-intro">${t('Would a passing lane help at 5555 Maple? In our model, <strong>fewer drivers lost more than a minute</strong> even when the pickup line lasted longer.','¿Ayudaría un carril de paso en el 5555 de Maple? En la simulación, <strong>menos conductores perdieron más de un minuto</strong> aunque la fila duró más.')}</p>
  ${guide([
    ['schools',t('Choose schools','Elige las escuelas'),t('Add Knight to see what happens when both schools dismiss together.','Añade Knight para probar la salida de ambas escuelas a la vez.')],
    ['delays',t('Compare delays','Compara retrasos'),t('Read the two three-lane bars to isolate the passing lane.','Compara las dos barras de tres carriles para ver el efecto del carril temporal.')],
    ['runs',t('Check the example','Revisa el ejemplo'),t('Open the five runs and find run 54 from the film.','Abre las cinco pruebas y busca la 54 del video.')]
  ])}
  <div id="schools" tabindex="-1" class="tr-controls">
    ${group('campus',t('Schools at dismissal','Escuelas a la hora de salida'),schools,campus)}
    ${group('demand',t('Traffic on three lanes','Tráfico con tres carriles'),traffic,demand)}
  </div>
  <section id="delays" tabindex="-1" class="tr-figure">
    <div class="tr-toolbar"><p class="tr-selection"></p>${reset(t,'pickup')}</div>
    ${group('metric',t('What should we measure?','¿Qué medimos?'),metrics.map(m=>m[0]),metric)}
    <p class="tr-result" role="status"></p>
    <div class="tr-output"></div>
    <p class="tr-note">${t('Each bar shows the median of five runs. The range covers the lowest and highest results.','Cada barra muestra la mediana de cinco simulaciones. El intervalo va del resultado mínimo al máximo.')}</p>
    <details name="maple-content"><summary id="runs">${t('Inspect five runs and the film example','Ver las cinco simulaciones y el ejemplo del video')}</summary><div class="tr-scroll"></div>
      <p>${t('The film used an earlier school-only model. With four lanes, run 54 showed slow pickup cars on Maple for 20.1 minutes with both schools and 9.7 with Montessori alone. Those minutes came in separate intervals. In our updated corridor model, the same setup with both schools gives 20.9 minutes.','El video usó un modelo anterior centrado en la escuela. Con cuatro carriles, la simulación 54 mostró autos lentos de recogida en Maple durante 20.1 minutos con ambas escuelas y 9.7 con Montessori solamente. Esos minutos se repartieron en varios intervalos. En el modelo actualizado del corredor, el mismo escenario con ambas escuelas da 20.9 minutos.')}</p>
      <p>${file('replay',t('Original four-lane replay · run 54','Ejemplo original con cuatro carriles · simulación 54'))}</p>
      <button type="button" class="tr-film">${t('Show run 54 in the updated model','Ver la simulación 54 en el modelo actualizado')}</button>
    </details>
  </section>
  <h2>${t('How the passing lane works','Cómo funciona el carril de paso')}</h2>
  <p>${t('On the three-lane street, the center lane normally serves left turns. We tested using it as a second southbound lane through Inwood during pickup. Traffic merges back before Butler. We assumed the lane was already open. This test says nothing about how to switch it safely.','En la vía de tres carriles, el central suele usarse para giros a la izquierda. Probamos usarlo como segundo carril hacia el sur por Inwood a la salida de clases. El tráfico vuelve a un solo carril antes de Butler. Supusimos que el carril ya estaba abierto. El estudio no evalúa cómo hacer el cambio de manera segura.')}</p>
  <details name="maple-content"><summary>${t('What we counted and assumed','Qué contamos y qué supusimos')}</summary>
  <p>${t('We assumed 104 Montessori cars and, on shared days, 38 Knight cars. We compared each ordinary trip starting from 2:50 to just before 4 p.m. with the same trip without pickup on that layout. We excluded buses and pickup cars from delay counts. A trip delayed over five minutes also counts in the one-minute group.','Supusimos 104 autos de Montessori y, en días compartidos, 38 de Knight. Comparamos cada viaje regular que empezó entre las 2:50 y antes de las 4 p. m. con el mismo viaje sin recogida en ese diseño. Excluimos autobuses y autos de recogida del conteo de retrasos. Los viajes con más de cinco minutos de retraso también cuentan en el grupo de más de un minuto.')}</p>
  <p>${t(`Every four seconds we counted pickup vehicles that were stopped or moving at about ${slowMph} mph or less. One car waiting for two minutes equals two vehicle-minutes. Gaps in the line were possible. These counts cannot show continuous blockage.`,`Cada cuatro segundos contamos los autos de recogida que estaban detenidos o circulaban a unas ${slowMph} mph o menos. Un auto que espera dos minutos equivale a dos vehículo-minutos. Podía haber espacios entre autos. El conteo no demuestra un bloqueo continuo.`)}</p>
  <p>${t('With diversion, we removed 10% of southeast and 5% of northwest regular corridor demand from both three-lane cases, using the city’s 2045 assumptions. Four lanes always keep full demand. We excluded time on other streets. We assumed 43 seconds of green for Maple at Inwood in a 100-second cycle.','Con desvíos, quitamos el 10 % de los viajes regulares al sureste y el 5 % al noroeste en ambos casos de tres carriles, según los supuestos municipales para 2045. Con cuatro carriles se mantiene toda la demanda. Excluimos el tiempo en otras calles. En Inwood supusimos 43 segundos de luz verde para Maple por ciclo de 100 segundos.')}</p>
  ${scenarios(t)}</details>
  ${sources(t,[file('pickup',t('All 50 pickup runs','Las 50 simulaciones')),link('https://resources.finalsite.net/images/v1781227761/dallasisdorg/r2m2xdpegvg0dsvlcfke/26-27MAOHBacktoSchoolGuide.pdf#page=52',t('Montessori pickup plan · p. 52','Plan de salida de Montessori · pág. 52')),link(city+'Maple-Roll-Plot_Prop_reduced_040124.pdf',t('City concept plan','Plano preliminar de la ciudad')),...modelLinks(t)],`<p>${t('Dallas Urbanists · Full corridor school pickup model · December 17, 2026','Dallas Urbanists · Modelo de salida escolar del corredor completo · 17 de diciembre de 2026')}</p>`)}`
  function update(){
    const names=[t('Four lanes today','Cuatro carriles actuales'),t('Three lanes · center turns','Tres carriles · giros en el central'),t('Three lanes · center for passing','Tres carriles · paso por el central')]
    const field=[5,6,8,7][metric]
    const [,title,units]=metrics[metric]
    const val=v=>Number(v.toFixed(metric>1?1:0))
    const series=['four','three','temporary'].map(layout=>rows.filter(r=>r[2]===(campus?'both':'Montessori') && r[3]===layout && (layout==='four'||Number(r[4])===1-demand)))
    const numbers=series.map(arr=>arr.map(r=>Number(r[field])))
    const sorted=numbers.map(vals=>[...vals].sort((a,b)=>a-b))
    const med=sorted.map(v=>v[2])
    const max=Math.max(...rows.map(r=>Number(r[field])))
    const diff=val(Math.abs(med[1]-med[2]))
    const message=metric<2?t(`With the same campus and traffic demand, the temporary lane reduces the median by ${diff} trips.`,`Con el mismo plantel y la misma demanda, el carril temporal reduce la mediana en ${diff} viajes.`):
      metric===2?t(`With the temporary lane, slow pickup cars are on Maple for ${diff} more minutes in total.`,`Con el carril temporal hay autos lentos en Maple durante ${diff} minutos más en total.`):
      t(`The temporary lane reduces median queue time by ${diff} vehicle-minutes across both roads.`,`El carril temporal reduce la mediana de espera en ${diff} vehículo-minutos en ambas calles.`)
    const selection=schools[campus]+' · '+traffic[demand]
    el.querySelector('.tr-selection').textContent=selection
    const qualifier=metric<2?t('Extra time compared with the same trip without school pickup.','Tiempo adicional respecto al mismo viaje sin recogida escolar.'):
      metric===2?t('Add the minutes when at least one pickup car is slow or stopped. Gaps in the line are possible.','Sumamos los minutos con al menos un auto lento o detenido. Puede haber pausas en la fila.'):
      t('Two cars waiting for a minute each count as two vehicle-minutes.','Dos autos que esperan un minuto cada uno suman dos vehículo-minutos.')
    el.querySelector('.tr-result').innerHTML=`<strong>${val(med[1])} → ${val(med[2])} ${units}</strong> ${message}`
    el.querySelector('.tr-output').innerHTML=`<h2>${title}</h2><p class="tr-note">${qualifier}</p>
      ${med.map((n,i)=>`<div class="tr-row"><div><b>${names[i]}</b><b>${val(n)} ${units}</b></div>
      <span class="tr-track"><i style="width:${100*n/max}%"></i></span>
      <small>${t('Range','Intervalo')} ${val(sorted[i][0])}–${val(sorted[i][4])}</small></div>`).join('')}
      `
    el.querySelector('.tr-scroll').innerHTML=`<table><caption>${selection}<br>${title} · ${units}</caption><thead><tr><th>${t('Run','Prueba')}</th>${names.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead>
    <tbody>${series[0].map((r,j)=>`<tr><th scope="row">${r[0]}</th>${numbers.map(s=>`<td>${val(s[j])}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    state.save([el.dataset.inline?(campus?null:'montessori'):(campus?'both':null),demand?'same':null,metric?keys[metric]:null])
  }
  const chooseCampus=control(el,'campus',i=>{campus=i; update()})
  const chooseDemand=control(el,'demand',i=>{demand=i; update()})
  const chooseMetric=control(el,'metric',i=>{metric=i; update()})
  el.querySelector('[data-reset=pickup]').onclick=()=>{
    chooseCampus(campus=el.dataset.inline?1:0)
    chooseDemand(demand=0)
    chooseMetric(metric=0)
    el.querySelector('details[open] > summary')?.click()
    update()
  }
  el.querySelector('.tr-film').onclick=()=>{
    chooseCampus(campus=1)
    chooseDemand(demand=0)
    chooseMetric(metric=2)
    update()
    const row=[...el.querySelectorAll('tbody tr')].find(tr=>tr.firstElementChild.textContent==='54')
    row.classList.add('tr-focus-run')
    row.tabIndex=-1
    row.focus({preventScroll:true})
    row.scrollIntoView({block:'center',behavior:motion()?'instant':'smooth'})
  }
  update()
}

async function capacity(el,t) {
  const [hour,quarter,[,...pairs],[,...noon]]=await Promise.all([csv('capacity-60'),csv('capacity-15'),csv('evening'),csv('noon')])
  const approaches=hour[0].slice(1)
  const approach=i=>approaches[i].slice(0,-3)+' · '+(approaches[i].endsWith(' SE')?t('southeast','sureste'):t('northwest','noroeste'))
  const profiles=[hour,quarter].map(table=>table.slice(1).map(row=>row.slice(1).map(Number)))
  const pct=n=>(100*n).toFixed(1)+'%'
  const lanes=[t('Four lanes','Cuatro carriles'),t('Three lanes','Tres carriles')]
  const bins=['< 5:30','5:30–6:00','6:00–6:30','6:30–7:00','7:00–7:30','7:30–8:00','≥ 8:00']
  const bucket=v=>Math.max(0,Math.min(6,Math.floor((v-300)/30)))
  const counts=lanes.map((_,i)=>bins.map((_,b)=>pairs.filter(p=>bucket(Number(p[2+i]))===b).length))
  const state=choices(['window','approach','time','period','units','bin'])
  let win=state.index('window',['60','15']),col=approaches.indexOf(state.params.get('approach')),series
  let period=state.index('period',['noon','peak']),units=state.index('units',['trips','100']),selected=13
  // Preserve the source table's local HH:mm keys in shared links.
  const timeKeys=hour.slice(1).map(row=>row[0])
  const clock=value=>{
    const m=(value+1440)%1440
    const h=Math.floor(m/60)%12||12
    const period=m<720?t('a.m.','a. m.'):t('p.m.','p. m.')
    return h+':'+String(m%60).padStart(2,'0')+' '+period
  }
  let minute=timeKeys.indexOf(state.params.get('time'))
  if(minute<0)minute=1065
  const save=()=>state.save([win?'15':null,approaches[col],minute===1065?null:timeKeys[minute],period?'peak':null,units?'100':null,selected===13?null:String(selected)])
  el.innerHTML=`<p class="tr-intro">${t('In our four-lane model, even the busiest hour reached only <strong>58.8% of capacity</strong>. Drivers could still wait at a light.','En el modelo de cuatro carriles, la hora de mayor demanda alcanzó el <strong>58.8 % de la capacidad</strong>. Aun así, los conductores podían esperar en un semáforo.')}</p>
    ${guide([
      ['day',t('Find the peak','Busca el máximo'),t('Choose an intersection and compare noon with its peak.','Elige una intersección y compara el mediodía con su hora pico.')],
      ['rush',t('Follow 100 trips','Sigue 100 viajes'),t('Switch to rush hour and watch the eight-minute group.','Cambia a la hora pico y mira el grupo de ocho minutos.')],
      ['layouts',t('Compare layouts','Compara diseños'),t('Pick a bar to follow the same trips on a different street design.','Elige una barra para seguir los mismos viajes con otro diseño.')]
    ])}
    <div class="tr-toolbar" id="day" tabindex="-1"><h2>${t('Capacity used on four lanes','Capacidad utilizada con cuatro carriles')}</h2>${reset(t,'day')}</div>
    <div class="tr-controls">
      ${group('window',t('Count arrivals over','Intervalo para contar llegadas'),['60 min','15 min'],win)}
      <label>${t('Intersection and direction','Intersección y sentido')}
      <select class="tr-road"><option value="-1">${t('Highest share each minute','Mayor porcentaje por minuto')}</option>${approaches.map((_,i)=>`<option value="${i}" ${i===col?'selected':''}>${approach(i)}</option>`).join('')}</select></label>
    </div>
    <section class="tr-figure">
      <div class="tr-stat" aria-live="polite" aria-atomic="true"></div>
      <div class="tr-plot" aria-hidden="true">
        <span class="tr-y">100%</span><span class="tr-y">50%</span><span class="tr-y">0%</span>
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="tr-fill"/><path class="tr-line"/>
        </svg>
        <span class="tr-guide"></span>
      </div>
      <div class="tr-ticks" aria-hidden="true"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div>
      <input type="range" min="0" max="1439" value="${minute}" step="1" class="tr-time" aria-label="${t('Center of time window in Dallas','Centro del intervalo en Dallas')}" aria-describedby="tr-time-help">
      <div class="tr-actions"><button type="button" class="tr-noon">${t('Noon','Mediodía')}</button><button type="button" class="tr-peak"></button></div>
      <p class="tr-note" id="tr-time-help">${t('Dallas time, midnight to midnight. Tap the graph or drag the slider to center the interval. Arrow keys move one minute.','Hora de Dallas, de medianoche a medianoche. Toca la gráfica o mueve el control para centrar el intervalo. Las flechas avanzan un minuto.')}</p>
      <p class="tr-note">${t('100% means arrivals equal the number of vehicles the signal can serve if the road ahead is clear. Short queues are still possible below that line.','El 100 % significa que llegan tantos vehículos como el semáforo permite pasar si hay espacio del otro lado. Puede haber filas breves aun por debajo de esa línea.')}</p>
    </section>
    <section class="tr-period" id="rush" tabindex="-1">
      <h2>${t('What does rush hour add?','¿Cuánto se tarda de más en hora pico?')}</h2>
      <p>${t('With four lanes, the southeast drive from Mockingbird to Oak Lawn averaged 13 seconds longer at rush hour. Switch between the two periods to see how many trips reached eight minutes.','Con cuatro carriles, el viaje al sureste de Mockingbird a Oak Lawn duró en promedio 13 segundos más en hora pico. Alterna entre ambos horarios para ver cuántos viajes duraron al menos ocho minutos.')}</p>
      <div class="tr-figure">
        ${group('period',t('Trips per 100 on four lanes','Viajes de cada 100 con cuatro carriles'),[t('Noon to 1 p.m.','Mediodía a 1 p. m.'),t('5:15 to 6:15 p.m.','5:15 a 6:15 p. m.')],period)}
        <div class="tr-dots" aria-hidden="true">${'<span></span>'.repeat(100)}</div>
        <div class="tr-dot-values"></div>
        <div class="tr-dot-thresholds" aria-hidden="true">${bins.map(k=>`<span>${k.replace('–','–<wbr>').replace('< ','&lt; ')}</span>`).join('')}</div>
        <p class="tr-axis">${t('Total drive time · minutes and seconds','Duración total · minutos y segundos')}</p>
        <p class="tr-note">${t('One dot represents one trip per 100, rounded. Red dots mark trips of eight minutes or more. The groups show shares across two different samples.','Cada punto representa un viaje de cada 100, con redondeo. Los rojos marcan viajes de ocho minutos o más. Los grupos comparan proporciones de dos muestras distintas.')}</p>
        <p class="tr-result" aria-live="polite"></p>
      </div>
    </section>
    <section class="tr-pm" id="layouts" tabindex="-1">
      <h2>${t('What changes with three lanes?','¿Qué cambia con tres carriles?')}</h2>
      <p>${t('In a separate study, we matched 949 simulated evening trips across both layouts. We kept the same route and 5:15 to 6:15 p.m. window. Switching from four lanes to three added 58 seconds on average across five runs. Choose a time range to follow those trips across designs.','En otro estudio emparejamos 949 viajes simulados de la tarde en ambos diseños. Mantuvimos la misma ruta y el horario de 5:15 a 6:15 p. m. Pasar de cuatro a tres carriles sumó 58 segundos en promedio en cinco simulaciones. Elige un intervalo para seguir esos viajes en ambos diseños.')}</p>
      <div class="tr-figure">
        <div class="tr-toolbar">${group('units',t('Show trip counts','Mostrar viajes'),[t('All 949 trips','Los 949 viajes'),t('Per 100 trips','De cada 100 viajes')],units)}${reset(t,'trips')}</div>
        <p class="tr-note">${t('Select any bar to compare the same trips below. Times are total minutes and seconds.','Selecciona una barra para comparar esos viajes abajo. Los tiempos son minutos y segundos totales.')}</p>
        <div class="tr-bins"><b>${t('min:sec','min:seg')}</b><b>${lanes[0]}</b><b>${lanes[1]}</b>
        ${bins.map((b,j)=>`<strong>${b}</strong>${lanes.map((name,i)=>`<button type="button" aria-pressed="false" aria-label="${name}, ${b.replace('<','&lt;')}, ${counts[i][j]} ${t('trips','viajes')}" data-bin="${j}" data-lane="${i}">
        <span class="tr-track"><i style="width:${100*counts[i][j]/321}%"></i></span><span>${counts[i][j]}</span></button>`).join('')}`).join('')}</div>
        <div class="tr-pair" aria-live="polite"></div>
        <p class="tr-note">${t('The 949 matched trips are a different sample from the 876 evening trips above. That is why the four-lane share taking eight minutes or more rounds to 2 per 100 here and 3 above. Intervals include the lower bound and exclude the upper bound. Times include the wait to enter the network.','Los 949 viajes emparejados son una muestra distinta de los 876 viajes vespertinos anteriores. Por eso la proporción de viajes de ocho minutos o más con cuatro carriles se redondea aquí a 2 de cada 100 y arriba a 3. Cada intervalo incluye el límite inferior y excluye el superior. La duración incluye la espera para entrar a la red.')}</p>
      </div>
    </section>
    <details name="maple-content"><summary>${t('How we modeled traffic','Cómo simulamos el tráfico')}</summary>
      ${scenarios(t)}
      <p>${t('The day profile takes the median ratio across five runs at each of 18 approaches. The default view then selects the highest ratio each minute. Each interval centers on the selected minute and wraps at midnight. Both studies assume fixed signal timing, no school pickup, no diversion and no traffic growth.','El perfil diario toma la mediana de cinco simulaciones en cada una de las 18 entradas. La vista inicial muestra el valor máximo en cada minuto. Cada intervalo se centra en el minuto elegido y puede cruzar la medianoche. Ambos estudios suponen tiempos fijos de semáforo, sin recogida escolar, desvíos ni crecimiento del tráfico.')}</p>
      <p>${t('We estimated capacity using simulated discharge with clear exits. We assumed 57 or 67 seconds of green per 100-second cycle. The evening comparison weights each run equally for the average and pools trips for the bars. These results cannot predict a particular driver’s delay.','Estimamos la capacidad con salidas despejadas en la simulación. Supusimos 57 o 67 segundos de verde por ciclo de 100 segundos. Para el promedio vespertino dimos el mismo peso a cada simulación. Para las barras agrupamos los viajes. Los resultados no predicen el retraso de un conductor en particular.')}</p>
    </details>
    ${sources(t,[file('capacity-60',t('Hourly ratios','Proporciones por hora')),file('capacity-15',t('Quarter-hour ratios','Proporciones por cuarto de hora')),file('noon',t('Noon and evening trips','Viajes del mediodía y la tarde')),file('evening',t('949 matched trips','949 viajes emparejados')),...modelLinks(t)],`<p>${t('Dallas Urbanists · Four-lane capacity and evening travel times · December 17–18, 2026','Dallas Urbanists · Capacidad de cuatro carriles y duración de viajes por la tarde · 17–18 de diciembre de 2026')}</p>`)}`
  // Keep controls bound when the chapter places the two panels further down the transcript.
  const periodPanel=el.querySelector('.tr-period'), pairPanel=el.querySelector('.tr-pm')
  const dots=periodPanel.querySelectorAll('.tr-dots span')
  function showPeriod(period){
    const slice=noon.filter(r=>r[0]===(period?'peak':'noon'))
    placeDots(dots,slice.map(r=>Number(r[6])))
    periodPanel.querySelector('.tr-dot-values').innerHTML=slice.map((r,i)=>`<span role="img" aria-label="${bins[i]} · ${r[6]} ${t('per 100','de cada 100')}">${r[6]}</span>`).join('')
    const [,,,above,total]=slice[6]
    const mean=period?'6:47':'6:34'
    periodPanel.querySelector('.tr-result').textContent=t(`Average drive of ${mean} min. Of ${total} trips, ${above} took eight minutes or more.`,`Duración media de ${mean} min. De ${total} viajes, ${above} duraron ocho minutos o más.`)
  }
  control(el,'period',i=>{period=i;showPeriod(i);save()})
  showPeriod(period)
  const range=el.querySelector('.tr-time'), plot=el.querySelector('.tr-plot'), peak=el.querySelector('.tr-peak')
  function time(value){
    minute=value
    range.value=minute
    const [a,r]=series[minute]
    const window=win?`15 min · ${t("centered at","centro")} ${clock(minute)}`:`${clock(minute-30)}–${clock(minute+30)} · ${t('center','centro')} ${clock(minute)}`
    el.querySelector('.tr-stat').innerHTML=`<strong>${pct(r)}</strong><div><b>${approach(a)}</b><br>${window}</div>`
    range.setAttribute('aria-valuetext',clock(minute)+' · '+approach(a)+' · '+pct(r))
    el.querySelector('.tr-guide').style.cssText=`left:${100*minute/1439}%;top:${100-100*r}%`
  }
  function update(){
    series=profiles[win].map(row=>{const a=col<0?row.indexOf(Math.max(...row)):col; return [a,row[a]]})
    const top=series.reduce((best,p,i)=>p[1]>series[best][1]?i:best,0)
    const d='M'+series.map(([,r],i)=>i+','+(100-100*r).toFixed(3)).join('L')
    plot.querySelector('.tr-line').setAttribute('d',d)
    plot.querySelector('.tr-fill').setAttribute('d',d+'L1439,100H0Z')
    peak.textContent=t('Peak','Máximo')+' · '+clock(top)+' · '+pct(series[top][1])
    peak.onclick=()=>{time(top);save()}
    time(+range.value)
  }
  const road=el.querySelector('.tr-road')
  road.onchange=e=>{col=+e.target.value;update();save()}
  el.querySelector('.tr-noon').onclick=()=>{time(720);save()}
  const chooseWindow=control(el,'window',i=>{win=i;update();save()})
  el.querySelector('[data-reset=day]').onclick=()=>{
    chooseWindow(win=0)
    road.value=col=-1
    range.value=1065
    update()
    save()
  }
  range.oninput=()=>time(+range.value)
  range.onchange=save
  function move(e){
    const rect=plot.getBoundingClientRect()
    time(Math.max(0,Math.min(1439,Math.round((e.clientX-rect.left)/rect.width*1439))))
  }
  // A vertical scroll through the chart must not change the selected minute.
  let gesture
  plot.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:e.pointerType!=='touch'}
   plot.setPointerCapture(e.pointerId)
   if(gesture.drag)move(e)
  }
  plot.onpointermove=e=>{
   if(gesture?.id!==e.pointerId)return
   const dx=Math.abs(e.clientX-gesture.x)
   if(!gesture.drag&&dx>8&&dx>Math.abs(e.clientY-gesture.y))gesture.drag=true
   if(gesture.drag)move(e)
  }
  plot.onpointerup=e=>{
   if(gesture?.id!==e.pointerId)return
   if(gesture.drag||Math.abs(e.clientY-gesture.y)<9){move(e);save()}
   gesture=null
  }
  plot.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)gesture=null}
  update()
  const buttons=[...el.querySelectorAll('[data-bin]')]
  function displayUnits(unit){
    for(const b of buttons){
      const i=+b.dataset.lane,j=+b.dataset.bin
      const count=counts[i][j]
      const value=unit?(Math.round(count*100/pairs.length)||(count?'<1':0)):count
      b.lastElementChild.textContent=value
      b.setAttribute('aria-label',[lanes[i],bins[j],value,unit?t('per 100','de cada 100'):t('trips','viajes')].join(' '))
    }
  }
  const chooseUnits=control(el,'units',i=>{units=i;displayUnits(i);save()})
  displayUnits(units)
  function inspect(button){
    selected=buttons.indexOf(button)
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
    const i=+button.dataset.lane,j=+button.dataset.bin
    const sample=pairs.filter(p=>bucket(+p[2+i])===j)
    const above=sample.filter(p=>bucket(+p[3-i])===6).length
    if(!sample.length){
      pairPanel.querySelector('.tr-pair').textContent=t('No trips took less than 5:30 on three lanes. Select the four-lane bar to see what happened to its 18 trips.','Ningún viaje duró menos de 5:30 con tres carriles. Selecciona la barra de cuatro carriles para ver qué pasó con sus 18 viajes.')
      return
    }
    const avg=sample.reduce((sum,p)=>sum+Number(p[3-i]),0)/sample.length
    const duration=Math.floor(Math.round(avg)/60)+' min '+Math.round(avg)%60+' s'
    pairPanel.querySelector('.tr-pair').innerHTML=`<b>${lanes[i]} · ${bins[j]} · ${sample.length} ${t('trips','viajes')}</b>
      <p>${t(`On ${lanes[1-i].toLowerCase()}, these same trips averaged ${duration}. Of those, ${above} took at least eight minutes.`,`Con ${lanes[1-i].toLowerCase()}, estos mismos viajes duraron en promedio ${duration}. De ellos, ${above} tardaron al menos ocho minutos.`)}</p>`
  }
  buttons.forEach(b=>b.onclick=()=>{inspect(b);save()})
  inspect(buttons[state.index('bin',buttons.map((_,i)=>String(i)),13)])
  el.querySelector('[data-reset=trips]').onclick=()=>{
    chooseUnits(units=0)
    displayUnits(0)
    inspect(buttons.at(-1))
    save()
  }
}

async function drive(el,t) {
  const json=async name=>{
    const res=await fetch(data+name+'.json')
    if(!res.ok)throw Error(name)
    return res.json()
  }
  const [{createScene},streets,traces]=await Promise.all([import('/maple/data/traffic-scene.js'),json('streets'),json('traces')])
  const speeds=[22.4,18,15,10]
  const routes=[
    ['Downtown','Bank of America Plaza','3.2 mi','9–18 min','0.5 mi',.5],
    ['Medical District','Clements University Hospital','1.9 mi','6–14 min','0.2 mi',.2],
    ['Oak Lawn Heights','Hudnall St & Maple Springs Blvd','0.8 mi','3 min',t('453 ft','453 pies'),453/5280]
  ]
  const state=choices(['mph','view'])
  const initialSpeed=state.index('mph',speeds.map(String))
  let speed=speeds[initialSpeed],frame,time=state.params.get('view')==='bars'?11:5.3,playing=false,paused=false,goal=11
  const save=()=>state.save([speed===speeds[0]?null:speed,time>=8.5?'bars':null])
  el.innerHTML=`<p class="tr-intro">${t('Only <strong>about 11% to 16%</strong> of the miles in these three lunch drives are on Maple. All three end at Avila’s, 4714 Maple Ave.','Solo <strong>entre el 11 % y el 16 %</strong> de la distancia de estos tres viajes para almorzar corresponde a Maple. Los tres terminan en Avila’s, en el 4714 de Maple Ave.')}</p>
    ${guide([
      ['routes',t('Trace the routes','Sigue las rutas'),t('Press Play or drag the slider to follow the three drives.','Pulsa Ver rutas o mueve el control para seguir los tres viajes.')],
      ['distance',t('Compare distances','Compara distancias'),t('Choose Bars to see the Maple portion in red.','Elige Barras para ver en rojo el tramo de Maple.')],
      ['speed',t('Try a slower speed','Reduce la velocidad'),t('Compare the extra seconds for each starting point.','Compara los segundos adicionales desde cada origen.')]
    ])}
    <div class="tr-scene" id="routes" tabindex="-1">
      <div class="tr-toolbar tr-view" id="distance" tabindex="-1">
        <div class="tr-actions" role="group" aria-label="${t('Compare routes','Comparar rutas')}">
          <button type="button" class="tr-map">${t('Map','Mapa')}</button><button type="button" class="tr-bars">${t('Bars','Barras')}</button><button type="button" class="tr-zoom" aria-pressed="false">${t('Zoom in','Ampliar')}</button>
        </div>
        ${reset(t,'drive')}
      </div>
      <div class="tr-viewport" role="region" aria-label="${t('Route graphic','Gráfica de rutas')}"><canvas width="1920" height="1080" role="img" aria-label="${t('Three routes to Avila’s. The distances and travel estimates appear below.','Tres rutas a Avila’s. Las distancias y las duraciones estimadas aparecen debajo.')}"></canvas></div>
      <div class="tr-transport"><button type="button"></button>
        <input type="range" min="0" max="110" value="53" step="1" aria-label="${t('Route animation, in seconds','Animación de rutas, en segundos')}">
        <span class="tr-position" aria-hidden="true"></span>
      </div>
      <p class="tr-zoom-help" hidden>${t('Swipe sideways or focus the graphic and use the arrow keys. Choose Fit to see the full view.','Desliza de lado o selecciona la gráfica y usa las flechas. Elige Ajustar para verla completa.')}</p>
    </div>
    <p class="tr-note">${t('Noon, December 17, 2026 · Google Maps. Street data © OpenStreetMap contributors. The cars trace the routes at illustrative speeds. Bar length shows distance.','Mediodía del 17 de diciembre de 2026 · Google Maps. Datos viales © colaboradores de OpenStreetMap. La velocidad de los autos es ilustrativa. Las barras muestran distancias.')}</p>
    <h2 id="speed" tabindex="-1">${t('What if traffic on Maple slowed down?','¿Y si el tráfico por Maple fuera más lento?')}</h2>
    <p>${t('Keep other streets unchanged. Compare the midday reference speed with three hypothetical speeds. The full-trip estimates stay fixed for context.','Mantén las demás calles sin cambios. Compara la velocidad de referencia del mediodía con tres velocidades hipotéticas. Los tiempos del viaje completo se mantienen como referencia.')}</p>
    ${group('speed',t('Average speed on Maple · miles per hour','Velocidad media en Maple · millas por hora'),[t('22.4 reference','22.4 de referencia'),'18','15','10'],initialSpeed)}
    <p class="tr-result" role="status"></p>
    <div class="tr-routes"></div>
    <a class="tr-back" href="#distance">${t('Back to the distance comparison','Volver a la comparación de distancias')} ↑</a>
    <details name="maple-content"><summary>${t('How we estimated the seconds','Cómo estimamos los segundos')}</summary>
    <p>${t('We multiplied miles on Maple by 3,600 and divided by speed in mph, rounding at the end. We used 453 feet divided by 5,280 for the short stretch from Clara. The reference speed of 22.4 mph comes from TxDOT’s 2024 weekday midday data between Hudnall and Wycliff, record 247248. It combines both directions and covers a broader period than noon.','Multiplicamos las millas en Maple por 3,600 y dividimos por la velocidad en millas por hora. Redondeamos al final. Para el tramo desde Clara dividimos 453 pies entre 5,280. La referencia de 22.4 mph proviene de los datos de TxDOT de 2024 entre Hudnall y Wycliff, registro 247248. Combina ambos sentidos y abarca varias horas al mediodía en días hábiles.')}</p>
    <p>${t('We checked six origins for two weekdays. The film uses three of those examples. Return routes can differ. We held all other streets fixed and added no separate wait for signals, turns or parking. This calculation cannot predict what changing the street would do to travel times or sales.','Revisamos seis puntos de partida para dos días hábiles. El video usa tres ejemplos. Las rutas de regreso pueden variar. Mantuvimos constantes las demás calles y no sumamos esperas por semáforos, giros o estacionamiento. Este cálculo no predice cómo afectaría un rediseño a la duración de los viajes o a las ventas.')}</p></details>
    ${sources(t,[file('lunch',t('All 24 route estimates','Las 24 estimaciones de ruta')),file('speed',t('Speed scenarios','Escenarios de velocidad')),
      link('https://www.arcgis.com/home/item.html?id=4a6ba8cd17494cee988953ffe433bd0f',t('TxDOT 2024 speeds','Velocidades de TxDOT, 2024')),
      link('https://www.fox4news.com/news/maple-avenue-lane-changes.amp',t('FOX 4 interview','Entrevista de FOX 4')),
      link('https://www.openstreetmap.org/copyright',t('© OpenStreetMap contributors','© Colaboradores de OpenStreetMap')),
      link('https://opendatacommons.org/licenses/odbl/1-0/',t('Street and route license · ODbL','Licencia de calles y rutas · ODbL')),
      file('traces',t('Route geometry','Geometría de las rutas'),'json'),file('streets',t('Street geometry','Geometría de las calles'),'json')])}`
  const draw=createScene(el.querySelector('canvas'),streets,traces,t)
  const play=el.querySelector('.tr-transport button')
  const [map,bars,zoom]=el.querySelectorAll('.tr-view .tr-actions button')
  const viewport=el.querySelector('.tr-viewport')
  function magnify(magnified){
    viewport.classList.toggle('tr-magnified',magnified)
    el.querySelector('.tr-zoom-help').hidden=!magnified
    zoom.textContent=magnified?t('Fit','Ajustar'):t('Zoom in','Ampliar')
    zoom.setAttribute('aria-pressed',magnified)
    viewport.tabIndex=magnified?0:-1
    viewport.scrollLeft=magnified&&time<8.5?Math.max(0,viewport.scrollWidth*.375-viewport.clientWidth/2):0
  }
  zoom.onclick=()=>magnify(!viewport.classList.contains('tr-magnified'))
  const range=el.querySelector('input')
  const position=el.querySelector('.tr-position')
  const paint=x=>{
    time=x
    range.value=Math.round(time*10)
    const phase=time>=10.3?t('Distance comparison','Comparación de distancias'):time>=8.5?t('Routes becoming bars','Transición a barras'):t('Routes','Rutas')
    position.textContent=time.toFixed(1)+' / 11 s'
    range.setAttribute('aria-valuetext',time.toFixed(1)+t(' of 11 seconds',' de 11 segundos')+' · '+phase)
    map.setAttribute('aria-pressed',time<8.5)
    bars.setAttribute('aria-pressed',time>=10.3)
    draw(time,speed)
  }
  const stop=(resume=false)=>{
    cancelAnimationFrame(frame)
    playing=false
    paused=resume
    play.textContent=resume?t('▶ Resume','▶ Continuar'):t('▶ Play routes','▶ Ver rutas')
  }
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&playing)stop(true)
  }).observe(viewport)
  function run(from,to,manual=false){
    stop()
    goal=to
    if(from===to||(!manual&&motion())){paint(to);save();return}
    const start=performance.now()
    playing=true
    play.textContent=t('Ⅱ Pause','Ⅱ Pausa')
    const tick=now=>{
      if(!el.isConnected){stop();return}
      const delta=Math.max(0,(now-start)/1000)
      if(delta>=Math.abs(to-from)){paint(to);stop();save();return}
      paint(from+Math.sign(to-from)*delta)
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  play.onclick=()=>{
    if(playing){stop(true);save()}
    else run(paused?time:0,paused?goal:11,true)
  }
  map.onclick=()=>{magnify(false);run(Math.max(time,8.25),8.25)}
  bars.onclick=()=>{magnify(false);run(Math.max(8.4,time),11)}
  range.oninput=()=>{goal=11;stop(+range.value<110);paint(+range.value/10)}
  range.onchange=save
  function update(){
    const deltas=routes.map(r=>Math.round(r[5]*3600*(1/speed-1/speeds[0])))
    el.querySelector('.tr-result').textContent=speed===speeds[0]?
      t('At 22.4 mph, the Maple segments take about 14 to 80 seconds. Choose a slower speed to see the added time.','A 22.4 mph, los tramos en Maple duran de 14 a 80 segundos. Elige una velocidad menor para ver el tiempo adicional.'):
      t(`At ${speed} mph, the Maple stretch adds ${deltas[0]} seconds from Downtown, ${deltas[1]} from the Medical District and ${deltas[2]} from Oak Lawn Heights compared with 22.4 mph.`,`A ${speed} mph, el tramo de Maple suma ${deltas[0]} segundos desde Downtown, ${deltas[1]} desde Medical District y ${deltas[2]} desde Oak Lawn Heights respecto a 22.4 mph.`)
    el.querySelector('.tr-routes').innerHTML=routes.map(([area,origin,mi,full,part,miles])=>{
      const seconds=miles*3600/speed
      const extra=Math.round(seconds-miles*3600/speeds[0])
      return `<article><h3>${area}</h3><small>${origin}</small>
      <p>${t('Full trip','Viaje completo')}<br>${mi} · ${full}<br><small>≈ ${(100*(1-miles/parseFloat(mi))).toFixed(1)}% ${t('off Maple','fuera de Maple')}</small></p>
      <span class="tr-seconds"><strong>${Math.round(seconds)} s</strong> ${t('on Maple','en Maple')}</span>
      <div>${part} ${t('on Maple','en Maple')} · ${extra?'+'+extra+' s':t('reference','referencia')}</div></article>`
    }).join('')
  }
  const chooseSpeed=control(el,'speed',i=>{speed=speeds[i];update();magnify(false);stop();paint(11);save()})
  el.querySelector('[data-reset=drive]').onclick=()=>{
    stop()
    speed=speeds[0]
    chooseSpeed(0)
    magnify(false)
    paint(5.3)
    update()
    save()
  }
  stop()
  update()
  paint(time)
}
