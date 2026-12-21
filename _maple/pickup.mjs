import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

// These exports contain plain numeric fields and unquoted identifiers.
// Page letters are a reading order. Keep the archived model keys intact.
function table(name){
 const [header,...rows]=readFileSync(new URL('./public/data/'+name+'.csv',import.meta.url),'utf8').trim().split(/\r?\n/)
 const keys=header.split(',')
 return rows.map(row=>Object.fromEntries(row.split(',').map((v,i)=>[keys[i],Number.isFinite(+v)?+v:v])))
}
const runs=table('pickup-scenarios'), arrivals=table('pickup-arrivals'), archive=table('traffic-pickup')
const cases=['A','B','C','D']
const seeds=[18,29,41,54,72]
const fields=['slow_maple_s','slow_inwood_s','peak_maple','peak_inwood','over_60s','over_300s']
const median=values=>values.slice().sort((a,b)=>a-b)[2]
const medians=cases.map((id,i)=>{
 const rows=runs.filter(r=>r.scenario===id)
 assert.deepEqual(rows.map(r=>r.seed),seeds)
 for(const row of rows){
  assert.equal(row.model_case,'ACDX'[i])
  const ref=archive.find(r=>r.case===row.model_case&&r.seed===row.seed)
  assert.equal(row.over_60s,ref.over_60s)
  assert.equal(row.over_300s,ref.over_300s)
  assert.equal(row.slow_maple_s,Math.round(ref.slow_maple_min*60))
  assert.equal(row.lane1+row.lane2+row.lane3,i===0?142:104)
 }
 return Object.fromEntries(fields.map(k=>[k,median(rows.map(row=>row[k]))]))
})
const [a,b,c,d]=medians
const stages=cases.slice(0,2).map((id,i)=>{
 const rows=arrivals.filter(x=>x.scenario===id)
 assert.equal(rows.length,9)
 const counts=[0,0,0]
 for(const [j,row] of rows.entries()){
  assert.equal(row.arrival,j+1)
  assert.equal(row.car,arrivals[j].car)
  counts[row.assigned_lane-1]++
  assert.deepEqual(counts,[row.after_lane1,row.after_lane2,row.after_lane3])
 }
 return rows
})
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
const format=(field,value)=>field.endsWith('_s')?clock(value):value
const car=`<svg viewBox="0 0 54 26" aria-hidden="true"><rect x="1" y="1" width="52" height="24" rx="7" fill="currentColor" stroke="#102c32" stroke-width="1.6"/><path fill="#1e3f48" d="M9 4h34l3 9-3 9H9l-2-9Z"/><path fill="currentColor" d="M14 3h21v20H14l2-10z"/><path stroke="#fff" opacity=".45" stroke-width="1.6" d="M17 5h16"/><path stroke="#ffca3b" stroke-width="3" d="M50 5v5m0 6v5"/><path stroke="#bf4636" stroke-width="2.5" d="M4 5v5m0 6v5"/></svg>`

export function pickupPage({t,base,escape:h,icon,sources}){
 const titles=[
  t('Status quo','Situación actual'),
  t('Obadiah Knight leaves','Se muda Obadiah Knight'),
  t('The City’s three-lane plan','El plan municipal de tres carriles'),
  t('Our solution','Nuestra propuesta')
 ]
 const names=[t('Today','Hoy'),t('One school','Una escuela'),t('City plan','Plan municipal'),t('Our fix','Propuesta')]
 const metrics=[
  ['over_60s',t('Over 1 min','Más de 1 min'),t('Other trips delayed over a minute','Otros viajes con más de un minuto de retraso'),
   t('We count trips that took over a minute longer because of school pickup, excluding buses and pickup cars.','Contamos los viajes que tardaron más de un minuto extra por la recogida escolar, sin incluir autobuses ni autos de recogida.')],
  ['over_300s',t('Over 5 min','Más de 5 min'),t('Other trips delayed over five minutes','Otros viajes con más de cinco minutos de retraso'),
   t('Trips that lost more than five minutes to school pickup also count in the “Over 1 min” tab.','Los viajes con más de cinco minutos de retraso por la recogida escolar también cuentan en «Más de 1 min».')],
  ['slow_maple_s','Maple',t('Slow pickups on Maple · min:sec','Autos lentos en Maple · min:seg'),
   t('We add up the time when at least one pickup car on Maple was stopped or moving at about 3 mph or less.','Sumamos el tiempo en que al menos un auto de recogida en Maple estuvo detenido o circuló a unas 3 mph o menos.')],
  ['slow_inwood_s','Inwood',t('Slow pickups on Inwood · min:sec','Autos lentos en Inwood · min:seg'),
   t('We count time with at least one slow or stopped pickup car in either direction on Inwood, including waits at the light.','Sumamos el tiempo con al menos un auto de recogida lento o detenido en cualquiera de los dos sentidos de Inwood, incluidas las esperas en el semáforo.')]
 ]
 const scenario=t('Scenario','Escenario')
 function chart(){
  const bars=medians.map((m,i)=>{
   const values=metrics.map(([field])=>[format(field,m[field]),100*m[field]/Math.max(...medians.map(r=>r[field]))])
   return `<a class="pu-bar" href="#scenario-${cases[i].toLowerCase()}" data-values="${h(JSON.stringify(values))}">
    <span class="pu-letter">${cases[i]}</span><span class="pu-name">${titles[i]}<span class="pu-track"><i style="width:${values[0][1]}%"></i></span></span>
    <strong>${values[0][0]}</strong>${icon('down')}</a>`
  }).join('')
  return `<section class="pu-chart" id="compare" aria-labelledby="pu-question">
   <p class="pu-kicker">${t('Compare the four scenarios','Compara los cuatro escenarios')}</p>
   <h2 id="pu-question">${metrics[0][2]}</h2>
   <div class="pu-tabs" role="group" aria-label="${t('Compare by','Comparar por')}" hidden>
    ${metrics.map(([,label,heading,explanation],i)=>`<button data-heading="${h(heading)}" data-explanation="${h(explanation)}" aria-pressed="${!i}">${label}</button>`).join('')}
   </div>
   <p class="pu-caption" id="pu-explanation" role="status">${h(metrics[0][3])}</p>
   <nav aria-label="${t('Go to a scenario','Ir a un escenario')}">${bars}</nav>
   <p class="pu-caption">${t('Median of five simulations. Choose a row to see what changed.','Mediana de cinco simulaciones. Elige una fila para ver qué cambió.')}</p>
  </section>`
 }
 function score(i){
  const m=medians[i],prev=medians[i-1]
  function value(key){
   const num=v=>format(key,v)
   return `<span class="pu-value">${prev?`<span>${num(prev[key])} → </span>`:''}<b>${num(m[key])}</b></span>`
  }
  const stat=(name,key,note)=>`<div><dt>${name}</dt><dd>${value(key)}<small>${note}</small></dd></div>`
  const peak=key=>t('Peak of ','Máximo de ')+value(key)+t(' cars',' autos')
  return `<div class="pu-score">
   <h3>${prev?t(`Change from ${cases[i-1]} to ${cases[i]}`,`Cambio de ${cases[i-1]} a ${cases[i]}`):t('The starting point','Punto de partida')} <span>${t('Median of five runs','Mediana de cinco pruebas')}</span></h3>
   <dl>
    ${stat(t('Slow pickups on Maple','Autos lentos en Maple')+' <span>('+t('min:sec','min:seg')+')</span>','slow_maple_s',peak('peak_maple'))}
    ${stat(t('Slow pickups on Inwood','Autos lentos en Inwood')+' <span>('+t('min:sec','min:seg')+')</span>','slow_inwood_s',peak('peak_inwood'))}
    ${stat(t('Over 1 minute','Más de 1 minuto'),'over_60s',t('Other trips delayed','Otros viajes con retraso'))}
    ${stat(t('Over 5 minutes','Más de 5 minutos'),'over_300s',t('Of those same trips','De esos mismos viajes'))}
   </dl></div>`
 }
 function staging(i){
  const rules=[t('Reserved for Knight','Solo para Knight'),t('Open to Montessori','Abierto a Montessori')]
  const rows=stages[i]
  const lanes=[1,2,3].map(lane=>{
   const assigned=rows.filter(x=>x.assigned_lane===lane)
   return `<div class="pu-row">
    <span>${lane} · ${lane===3&&!i?'Knight':'Montessori'}</span>
    <div>${assigned.map(row=>`<i data-arrival="${row.arrival}">${car}</i>`).join('')||`<em>${t('Reserved','Reservado')}</em>`}</div>
    <b>${assigned.length}</b></div>`
  }).join('')
  return `<figure class="pu-panel pu-stage" data-lanes="${h(JSON.stringify(rows.map(row=>row.assigned_lane)))}">
   <h3>${t('Where do nine Montessori cars go?','¿Cómo se reparten nueve autos de Montessori?')}</h3>
   <p>${t('Lane 3','Carril 3')} · ${rules[i]}</p>
   <div class="pu-rows" aria-hidden="true">${lanes}</div>
   <p class="pu-staging-result" aria-live="polite">${t('Cars in each lane','Autos por carril')} · ${[1,2,3].map(n=>rows.at(-1)['after_lane'+n]).join(' / ')}</p>
   <div class="pu-step" hidden>
    <button class="pu-play">${icon('play')}${t('Replay','Repetir')}</button>
    <label for="pu-slider-${i}">${t('Car','Auto')} <output>9 / 9</output></label>
    <input id="pu-slider-${i}" type="range" min="1" max="9" value="9" aria-label="${t('Montessori cars assigned','Autos de Montessori asignados')}">
   </div>
   <figcaption>${t('Run 54 · The first nine cars arrive before pickup starts.','Prueba 54 · Los primeros nueve autos llegan antes de la recogida.')} ${i?t('Compare A and B at car 3 to see who can use the empty lane.','Compara A y B en el auto 3 para ver quién puede usar el carril libre.'):t('The first Knight car takes lane 3 just three seconds after car 9.','El primer auto de Knight entra al carril 3 apenas tres segundos después del auto 9.')}</figcaption>
  </figure>`
 }

 function roadway(pass){
  const path=pass?'M 38 100 H 364 C 444 100 439 164 522 164 H 578':'M 38 164 H 103'
  const auto=(x,y,color,flip=false,moving=false)=>`<g ${moving?'data-through':''} transform="translate(${x} ${y}) rotate(${flip?180:0})" color="${color}"><g transform="translate(-27 -13)">${car.replace('<svg ','<svg width="54" height="26" ')}</g></g>`
  return `<figure class="pu-panel pu-road">
   <h3>${pass?t('A way past the line','Un carril para pasar'):t('One lane, two kinds of trips','Un carril, dos tipos de viaje')}</h3>
   <p>${pass?t('Center lane · Southbound at dismissal','Carril central · Hacia el sur a la salida'):t('Center lane · Left turns only','Carril central · Solo giros a la izquierda')}</p>
   <div class="pu-key"><span>${t('School pickup','Recogida')}</span><span>${t('Through traffic','De paso')}</span></div>
   <svg class="pu-diagram" viewBox="0 0 620 270" aria-hidden="true">
    <rect width="620" height="270" fill="#ccdabc"/>
    <path d="M0 0H620V196H0Z M318 192H386V270H318Z" fill="#465451"/>
    <path d="M0 6h620M0 192h318q5 0 5 8v70M381 270v-70q0-8 9-8h230" fill="none" stroke="#fbf9ef" stroke-width="3"/>
    <path d="M0 65h620M0 70h620" stroke="#ffdf4f" stroke-width="2.5"/>
    ${pass?`<rect y="72" width="620" height="57" fill="#007c64"/><path d="M0 132h620" stroke="#fff" stroke-width="3" stroke-dasharray="25 18"/>`:
    `<path d="M0 130h620M0 135h620" stroke="#ffdf4f" stroke-width="2.5"/>
    <path d="M181 112h44q17 0 17-16v-10m-10 10 10-11 10 11M452 89h-44q-17 0-17 16v10m-10-10 10 11 10-11" fill="none" stroke="#fff" stroke-width="5"/>`}
    <path d="M180 36h-48l13-12m-13 12 13 12M535 36h-48l13-12m-13 12 13 12M350 208v39l-12-12m12 12 12-12" fill="none" stroke="#fff" stroke-width="4"/>
    ${auto(65,36,'#f3f1e9',true)}${auto(334,36,'#f3f1e9',true)}
    ${[169,230,291,352].map(x=>auto(x,164,'#65bcff')).join('')}
    <path data-route d="${path}" fill="none" stroke="#ffde12" stroke-width="4" stroke-dasharray="9 7"/>
    ${pass?'':'<path d="M134 147v34" stroke="#fff" stroke-width="5"/>'}
    ${auto(pass?474:103,pass?155:164,'#ffde12',false,true)}
    <g font-size="24" fill="#162f29" font-weight="700">
     <text x="18" y="239">${t('Maple southbound →','Maple al sur →')}</text>
     <text x="400" y="239">${t('School entry','Entrada escolar')}</text>
    </g>
   </svg>
   <div class="pu-step" hidden>
    <button class="pu-play">${icon('play')}${t('Play','Ver')}</button>
    <input aria-label="${t('Move the yellow car','Mover el auto amarillo')}" type="range" min="0" max="100" value="0">
   </div>
   <figcaption>${pass?t('Follow the yellow car past the entrance and back to the curb lane. Illustrative only.','Sigue al auto amarillo hasta que vuelva al carril derecho después de la entrada. Esquema ilustrativo.'):t('The yellow car waits behind the line. Press Play or drag the slider to follow it.','El auto amarillo espera detrás de la fila. Pulsa Ver o arrastra el control para seguirlo.')}</figcaption>
  </figure>`
 }
 function section(i,claim,body){
  const letter=cases[i],label='scenario-'+letter.toLowerCase()
  return `<section class="pu-section" id="${label}" aria-labelledby="${label}-title">
   <p class="pu-kicker">${scenario} ${letter}</p>
   <h2 id="${label}-title">${titles[i]}</h2>
   <div class="pu-grid">
    <div class="pu-explain"><h3>${claim}</h3>${body}</div>
    <div class="pu-demo">${i<2?staging(i):roadway(i===3)}</div>
   </div>
   ${score(i)}
  </section>`
 }
 const start=section(0,t('Four lanes, two schools, one entrance','Cuatro carriles, dos escuelas, una entrada'),`
  <p>${t('At 5555 Maple Ave., Montessori Academy at Onésimo Hernández shares a campus with Obadiah Knight Elementary. We modeled 104 Montessori pickups and 38 Knight pickups. That’s 142 cars headed for one driveway.','En el 5555 de Maple Ave., la Academia Montessori de Onésimo Hernández comparte plantel con la primaria Obadiah Knight. Simulamos 104 autos de Montessori y 38 de Knight. Son 142 autos para una sola entrada.')}</p>
  <p>${t('The family guide starts the car line at <b>3:20 p.m.</b> Drivers approach from either direction on Inwood, turn onto Maple and enter in single file. Inside, two lanes serve Montessori and one serves Knight. Cars leave by turning right onto Maple.','Según la guía familiar, la recogida en auto empieza a las <b>3:20 p. m.</b> Las familias llegan por Inwood desde ambos sentidos, giran hacia Maple y entran en una sola fila. Dentro hay dos carriles para Montessori y uno para Knight. Al salir giran a la derecha hacia Maple.')}</p>
  <p>${t('When the line spills into the curb lane, other drivers can still use Maple’s second southbound lane. Even so, the model shows delays on a four-lane street.','Si la fila ocupa el carril derecho, otros conductores aún pueden pasar por el segundo carril hacia el sur. Aun con cuatro carriles, el modelo muestra demoras.')}</p>
  <a href="${h(sources[76][2])}">${t('See the parent guide · pp. 52–53','Consulta la guía familiar · págs. 52–53')} ↗</a>`)
 const alone=section(1,t('The third lane can take the next car','El tercer carril puede recibir al siguiente auto'),`
  <p>${t('Keep Maple at four lanes. When Knight returns to its own campus, we remove its 38 cars and assume Montessori can use all three staging lanes. The same 104 Montessori pickups remain.','Maple conserva sus cuatro carriles. Cuando Knight vuelva a su plantel, retiramos sus 38 autos del modelo y suponemos que Montessori puede usar los tres carriles de espera. Siguen llegando los mismos 104 autos de Montessori.')}</p>
  <p>${t('Look at the third Montessori car in run 54. In A it joins a line even though the Knight lane is empty. In B it takes that open spot. By the ninth arrival, <b>5, 4 and 0</b> becomes <b>3, 3 and 3</b>.','Fíjate en el tercer auto de Montessori en la prueba 54. En A se forma detrás de otro auto aunque el carril de Knight está vacío. En B ocupa el espacio libre. Al llegar el noveno auto, las filas pasan de <b>5, 4 y 0</b> a <b>3, 3 y 3</b>.')}</p>
  <p>${t(`The peak on Inwood drops from ${a.peak_inwood} cars to ${b.peak_inwood}. Fewer pickups and more flexible staging happen together, so the model can’t tell us how much each helps on its own.`,`El máximo en Inwood baja de ${a.peak_inwood} autos a ${b.peak_inwood}. Como hay menos autos y más flexibilidad a la vez, el modelo no distingue cuánto aporta cada cambio por separado.`)}</p>
  <a href="${h(sources[44][2])}">${t('Dallas ISD’s plans for Knight','Planes de Dallas ISD para Knight')} ↗</a>`)
 const city=section(2,t('A shorter line on Maple can hide a longer wait on Inwood','Una fila más corta en Maple puede ocultar más espera en Inwood'),`
  <p>${t('From here on, we keep Montessori alone and all three campus lanes. Dallas proposes one through lane each way, a center lane for left turns, bike lanes and improved crossings.','De aquí en adelante mantenemos solo Montessori y los tres carriles del plantel. Dallas propone un carril por sentido, un carril central de giro a la izquierda, ciclovías y mejores cruces.')}</p>
  <p>${t(`At dismissal, drivers headed south lose their passing lane. Fewer pickup cars fit on Maple at once. On Inwood, the peak rises from <b>${b.peak_inwood} to ${c.peak_inwood} cars</b>. Other trips delayed over five minutes rise from <b>${b.over_300s} to ${c.over_300s}</b>.`,`A la salida, quienes van al sur ya no tienen un carril para pasar. En Maple caben menos autos a la vez. En Inwood, el máximo sube de <b>${b.peak_inwood} a ${c.peak_inwood} autos</b>. Los otros viajes con más de cinco minutos de retraso pasan de <b>${b.over_300s} a ${c.over_300s}</b>.`)}</p>
  <p>${t('Our model also assumes some drivers take another route in C and D. The figures are our estimates of the City’s layout. Dallas did not produce these pickup results.','Nuestro modelo también supone que algunos conductores se desvían en C y D. Estimamos el efecto del diseño municipal. La Ciudad no elaboró estas cifras de recogida.')}</p>
  <a href="https://dallascityhall.com/departments/transportation/Pages/Maple-Avenue-Safety-Project.aspx">${t('Dallas’s Maple Avenue Safety Project','Proyecto municipal de seguridad en Maple')} ↗</a>`)
 const idea=section(3,t('Give through traffic a second southbound lane at pickup','Habilitar un segundo carril hacia el sur a la salida'),`
  <p>${t('We’d keep the three-lane design for the rest of the day. During the pickup window, the City could designate a short stretch of the center turn lane through Inwood for southbound traffic. Pickup cars stay at the curb. Other drivers pass, then merge back after the school entrance and before Butler.','Proponemos conservar el diseño de tres carriles el resto del día. Durante la recogida, la Ciudad podría habilitar un tramo del carril central para ir al sur por el cruce con Inwood. Las familias esperan junto a la banqueta. Los demás pasan y vuelven al carril derecho después de la entrada y antes de Butler.')}</p>
  <p>${t('That would give drivers the same two southbound lanes they have today when the queue matters most, while keeping the proposed bike lanes and crossings in the plan.','Así habría dos carriles hacia el sur como hoy, justo cuando más se necesitan, conservando las ciclovías y los cruces del proyecto.')}</p>
  <p>${t('<b>The trade-off</b> is that opposing left turns would share the remaining lane. Maple also sees slow pickups for longer. Dallas would have to design the signals, lane changes and merge and check safety before trying this.','<b>La contrapartida</b> es que los giros a la izquierda en sentido contrario compartirían el único carril disponible. También habría autos lentos por más tiempo en Maple. Dallas tendría que diseñar la señalización, los cambios de carril y la incorporación, y revisar la seguridad antes de probarlo.')}</p>
  <a href="${base}pushback/#merge">${t('Explore the merge in 3D in Chapter 4','Explora la incorporación en 3D en el capítulo 4')} ↗</a>`)

 function evidence(){
  const diff=c.over_60s-d.over_60s
  const percent=Math.round(diff*100/c.over_60s)
  const noDiversion=['D0','X0'].map(key=>median(archive.filter(r=>r.case===key).map(r=>r.over_60s)))
  const groups=cases.map((key,i)=>`<tbody><tr><th colspan="5">${key} · ${titles[i]}</th></tr>${runs.filter(r=>r.scenario===key).map(row=>`<tr><th scope="row">${row.seed}</th>${['slow_maple_s','slow_inwood_s','over_60s','over_300s'].map(k=>`<td>${format(k,row[k])}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')
  return `<aside class="pu-case">
   <div><b>${diff}</b> ${t('fewer trips delayed over a minute','viajes menos con más de un minuto de retraso')}</div>
   <div><h3>${t(`A ${percent}% drop, even with a longer line on Maple`,`Una reducción del ${percent} % aun con más tiempo de fila en Maple`)}</h3>
    <p>${t(`Going from the City’s plan to the temporary lane cuts the median from ${c.over_60s} to ${d.over_60s}. All five runs improved on this measure. The median number over five minutes fell from ${c.over_300s} to ${d.over_300s}. One run still had one such trip.`,`Al pasar del plan municipal al carril temporal, la mediana baja de ${c.over_60s} a ${d.over_60s}. Las cinco pruebas mejoraron en esa medida. La mediana de viajes con más de cinco minutos de retraso bajó de ${c.over_300s} a ${d.over_300s}. En una prueba aún hubo un viaje con esa demora.`)}</p>
    <p>${t(`Inwood’s peak falls from ${c.peak_inwood} pickup cars to ${d.peak_inwood}. The line is still there. What changes is who has to wait behind it.`,`El máximo en Inwood baja de ${c.peak_inwood} a ${d.peak_inwood} autos. La fila sigue ahí. Lo que cambia es quién debe esperar detrás de ella.`)}</p>
   </div>
  </aside>
  <section class="pu-data" id="runs" aria-label="${t('Check the numbers','Revisa las cifras')}">
   <details name="maple-content"><summary>${t('See all five runs and compare with the film','Ver las cinco pruebas y comparar con el documental')}</summary>
    <p>${t('The film’s 20-minute example came from run 54 of an earlier school-only model. It counted 20.1 minutes on Maple with both schools and 9.7 with Montessori alone. This page uses the updated 2.42-mile corridor model and shows the middle value for each measure across five runs.','El ejemplo de 20 minutos del documental viene de la prueba 54 de un modelo anterior del plantel. Sumó 20.1 minutos en Maple con ambas escuelas y 9.7 solo con Montessori. Aquí usamos el modelo actualizado del corredor de 2.42 millas y la mediana de cada medida en cinco pruebas.')}</p>
    <table><caption>${t('Slow pickup time by road (min:sec) and other trips delayed','Tiempo con autos lentos por calle (min:seg) y otros viajes con retraso')}</caption>
     <thead><tr><th scope="col">${t('Run','Prueba')}</th><th scope="col">Maple</th><th scope="col">Inwood</th><th scope="col">&gt;1 min</th><th scope="col">&gt;5 min</th></tr></thead>${groups}</table>
    <p>${t('The download uses seconds. A, B, C and D here correspond to A, C, D and X in the full study.','La descarga usa segundos. A, B, C y D en esta página corresponden a A, C, D y X en el estudio completo.')}</p>
    <div class="pu-links"><a href="/maple/data/pickup-scenarios.csv" download>${t('All 20 runs','Las 20 pruebas')} (CSV)</a><a href="/maple/data/pickup-arrivals.csv" download>${t('First nine cars','Primeros nueve autos')} (CSV)</a><a href="/maple/data/traffic-replay.csv" download>${t('Film example','Ejemplo del documental')} (CSV)</a></div>
   </details>
   <details name="maple-content"><summary>${t('What did we assume? What if no one reroutes?','¿Qué supusimos? ¿Y si nadie cambia de ruta?')}</summary>
    <p>${t('We used SUMO to simulate the corridor from Mockingbird to Oak Lawn. Pickups approach from both sides of Inwood. The car counts, arrival times, lane choices, loading and signals are assumptions. We let drivers choose an eligible lane with room. Staff may direct cars differently.','Usamos SUMO para simular el corredor de Mockingbird a Oak Lawn. Las familias llegan por ambos lados de Inwood. La cantidad de autos, los horarios, la elección de carril, el abordaje y los semáforos son supuestos. Permitimos elegir un carril disponible con espacio. El personal puede organizar la fila de otra manera.')}</p>
    <p>${t('Every four seconds we counted pickup cars moving at about 3.1 mph or less. The peak counts all those cars on that road at once. We compared each ordinary trip scheduled from 2:50 to just before 4 p.m. with its counterpart on the same layout without pickup. The delay totals exclude buses and pickup cars. The five-minute group is part of the one-minute group.','Cada cuatro segundos contamos autos de recogida a unas 3.1 mph o menos. El máximo cuenta todos esos autos en la misma calle a la vez. Comparamos cada viaje regular programado desde las 2:50 hasta antes de las 4 p. m. con el mismo viaje sin recogida en ese diseño. Excluimos los autobuses y los autos de recogida. El grupo de cinco minutos forma parte del de un minuto.')}</p>
    <p>${t(`A and B keep full demand. In C and D we applied the City’s 2045 assumption that 10% of regular southeast trips and 5% of northwest trips use other routes. We didn’t count time on those routes. Keeping everyone on Maple instead, the one-minute count still fell from ${noDiversion[0]} to ${noDiversion[1]} with the temporary lane.`,`A y B mantienen todo el tráfico. En C y D aplicamos el supuesto municipal para 2045 de que el 10 % de los viajes regulares al sureste y el 5 % al noroeste se desvían. No contamos el tiempo en esas rutas. Al mantener a todos en Maple, el conteo de más de un minuto aún bajó de ${noDiversion[0]} a ${noDiversion[1]} con el carril temporal.`)}</p>
    <p>${t('We assumed 43 seconds of green per 100 seconds on Maple at Inwood. In D the extra lane was already open throughout the simulation. The model did not test switching directions, an exact taper or safety for people walking or biking.','Supusimos 43 segundos de luz verde por cada 100 en Maple a la altura de Inwood. En D el carril adicional estuvo abierto toda la simulación. No probamos el cambio de sentido, la longitud exacta de la incorporación ni la seguridad de quienes caminan o van en bici.')}</p>
    <div class="pu-links"><a href="/maple/data/traffic-pickup.csv" download>${t('Full study','Estudio completo')} (CSV)</a><a href="/maple/data/maple-meeting-boards-2024-07.pdf#page=9">${t('City assumptions · p. 9','Supuestos municipales · pág. 9')}</a><a href="${base}downloads/">${t('Data Library','Biblioteca de datos')}</a></div>
   </details>
  </section>`
 }
 function action(){
  const people=[
   [t('Councilmember','Concejal'),'Jesse Moreno',t('District 2','Distrito 2'),'jesse.moreno@dallas.gov','https://dallascityhall.com/government/citycouncil/district2/Pages/resources.aspx',
    t('Would you bring Dallas ISD and City transportation staff together to study the idea and share the findings with families?','¿Podría reunir a Dallas ISD y al personal municipal de transporte para estudiar la idea y compartir los resultados con las familias?')],
   [t('City staff','Personal municipal'),'Ghassan Khankarli',t('Transportation and Public Works','Transporte y Obras Públicas'),'ghassan.khankarli@dallas.gov','https://dallascityhall.com/government/citymanager/Documents/Council%20Materials/A%20-%20Transportation%20and%20Public%20Works%20Quarterly%20Report%20TRNI%2009142026.pdf#page=1',
    t('Could you ask the Maple project team to check signals, opposing turns, access, safe crossings and the merge, and share what would make a trial feasible or rule it out?','¿Podría pedir al equipo de Maple que evalúe semáforos, giros en sentido contrario, accesos, cruces seguros y la incorporación, y explique qué permitiría o impediría una prueba?')],
   [t('School office','Oficina escolar'),'Laura De Los Santos',t('Montessori Academy office','Oficina de la Academia Montessori'),'ladelossantos@dallasisd.org','https://hernandez.dallasisd.org/faculty-team/office',
    t('Could the school share typical pickup counts without student information, confirm whether Montessori could use all three lanes after Knight moves, and discuss the idea with City staff?','¿Podría la escuela compartir conteos habituales sin datos personales, confirmar si Montessori podría usar los tres carriles cuando se mude Knight y hablar de la propuesta con la Ciudad?')]
  ]
  const subject=t('School pickup at 5555 Maple Ave.','Recogida escolar en el 5555 de Maple Ave.')
  const opening=t('Could Dallas study a temporary second southbound lane on Maple at Inwood during school pickup? Dallas Urbanists proposes using the center turn lane for through traffic at dismissal, then restoring it for left turns.','¿Podría Dallas estudiar un segundo carril temporal hacia el sur en Maple e Inwood a la salida escolar? Dallas Urbanists propone usar el carril central para circular durante la recogida y luego devolverlo a los giros a la izquierda.')
  const steps=[
   [t('Count five school days','Observar cinco días de clase'),t('Ask the school to confirm its lane rules. Record arrivals, wait times, signals, buses and crossings on five typical afternoons over two weeks. Keep two days aside to test the model.','Pedir a la escuela que confirme sus reglas. Medir llegadas, esperas, semáforos, autobuses y cruces durante cinco tardes en dos semanas. Reservar dos días para comprobar el modelo.')],
   [t('Check the model','Comprobar el modelo'),t('Use actual signal timings and loading rates. Can the model reproduce the two unseen days? Compare the temporary lane with campus-only changes on busy days and slow loading days.','Usar tiempos reales de semáforo y abordaje. ¿Reproduce el modelo los dos días reservados? Comparar el carril temporal con cambios dentro del plantel en días de mucha demanda o de abordaje lento.')],
   [t('Design for safe crossings','Proteger los cruces'),t('Ask City engineers and an independent reviewer to check opposing turns, driveways, the merge, lane signals, emergency access and protection for people walking and biking. Stop if these cannot be resolved.','Pedir una revisión municipal e independiente de giros, entradas, incorporación, señales de carril, acceso de emergencias y protección peatonal y ciclista. Detener el proceso si quedan riesgos sin resolver.')],
   [t('Test only with City approval','Probar solo con aprobación municipal'),t('If the review supports a pilot, agree on safety limits and a rollback plan first. Have the City manage the trial, measure both roads and publish the results.','Si la revisión respalda una prueba, acordar límites de seguridad y cómo volver al diseño anterior. Pedir a la Ciudad que dirija la prueba, mida ambas vías y publique los resultados.')]
  ]
  return `<section class="pu-plan" id="next">
   <p class="pu-kicker">${t('Next steps','Próximos pasos')}</p>
   <h2>${t('What would it take to try this?','¿Qué haría falta para probarlo?')}</h2>
   <ol>${steps.map(([title,detail],i)=>`<li><span aria-hidden="true">0${i+1}</span><h3>${title}</h3><p>${detail}</p></li>`).join('')}</ol>
  </section>
  <section class="pu-action" id="email">
   <h2>${t('Ask Dallas to study the pickup lane','Pide a Dallas que estudie el carril temporal')}</h2>
   <p>${t('Email the councilmember, City staff and the school. Each button opens a separate draft. Add what you’ve seen at pickup, then review and send it yourself.','Escribe al concejal, al personal municipal y a la escuela. Cada botón abre un borrador distinto. Añade lo que has observado a la salida, revisa el texto y envíalo tú.')}</p>
   <div class="pu-people">${people.map(([role,name,office,email,url,ask],i)=>{
    const body=[t('Hello,','Hola,'),opening,ask,t('The proposal','La propuesta')+'\nhttps://dallasurbanists.org'+base+'pickup/#scenario-d',t('Thank you,','Gracias,')].join('\n\n')
    const href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
    return `<article><h3>${role}</h3><p><a href="${url}">${name} ↗</a><br>${office}</p><p>${ask}</p>
     <a class="pu-mail" href="${h(href)}">${t('Email','Escribir a')} ${name.split(' ')[0]} ${icon('arrow')}</a>
     <span>${email}</span><button data-copy="${h(subject+'\n\n'+body)}" hidden>${t('Copy draft','Copiar borrador')}</button></article>`
   }).join('')}</div><p role="status"></p>
  </section>`
 }
 const menu=`<nav class="pu-nav course-nav" aria-label="${t('On this page','En esta página')}">
  <a href="#compare">${t('Compare','Comparar')}</a>
  ${cases.map((key,i)=>`<a href="#scenario-${key.toLowerCase()}" aria-label="${scenario} ${key} · ${titles[i]}"><b>${key}</b><span>${names[i]}</span></a>`).join('')}
  <a href="#email">${t('Email','Escribir')} ${icon('arrow')}</a>
 </nav>`
 return chart()+`<div class="pu-body">
  ${menu}
  <div class="pu-read" id="schools">
   <p id="delays"><b>${t('Whose trips are delayed?','¿Quién sufre las demoras?')}</b> ${t('We compare each driver’s trip with the same drive without school pickup. These simulated delays exclude pickup cars and buses.','Comparamos cada viaje con el mismo recorrido sin recogida escolar. Estas demoras simuladas excluyen los autos de recogida y los autobuses.')}</p>
   <p><b>${t('How do we measure spillback?','¿Cómo medimos la fila en la calle?')}</b> ${t('On each road we add up the time with at least one pickup car stopped or moving at about 3 mph or less. Inwood includes stops at the light. Times can overlap, and the line can break up.','En cada vía sumamos el tiempo con al menos un auto de recogida detenido o a unas 3 mph o menos. Inwood incluye paradas en el semáforo. Los tiempos pueden coincidir y la fila puede interrumpirse.')}</p>
  </div>
  ${start}${alone}${city}${idea}${evidence()}${action()}
 </div>`
}
