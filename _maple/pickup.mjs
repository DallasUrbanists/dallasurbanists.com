import {sharePath} from './public/sharing.js'
import {pickupLoop} from './pickup-loop.mjs'
import {readFileSync} from 'node:fs'
import {readerAttributes} from './chapter-docs.mjs'
import {citySet} from './research-library/archive.mjs'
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
const laneExamples=cases.slice(0,2).map((id,i)=>{
 const rows=arrivals.filter(x=>x.scenario===id)
 assert.equal(rows.length,9)
 const counts=[0,0,0]
 for(const [j,row] of rows.entries()){
  assert.equal(row.arrival,j+1)
  assert.equal(row.car,arrivals[j].car)
  counts[row.assigned_lane-1]++
  assert.deepEqual(counts,[row.after_lane1,row.after_lane2,row.after_lane3])
 }
 assert.deepEqual(counts,i?[3,3,3]:[5,4,0])
 return rows
})
const clock=s=>Math.floor(s/60)+'m '+s%60+'s'
const format=(field,value)=>field.endsWith('_s')?clock(value):value

export function pickupComparison(t,h){
 const titles=[
  t('Status quo','Situación actual'),
  t('Obadiah Knight leaves','Se muda Obadiah Knight'),
  t('The City’s three-lane plan','El plan municipal de tres carriles'),
  t('Our solution','Nuestra propuesta')
 ]
 const names=[t('Today','Hoy'),t('One school','Una escuela'),t('City plan','Plan municipal'),t('Our fix','Propuesta')]
 const metrics=[
  ['over_60s',t('Over 1 min','Más de 1 min'),t('Other trips delayed over a minute','Otros viajes con más de un minuto de retraso'),
   t('We count trips that took over a minute longer because of school pickup, excluding buses and pickup cars. Shorter bars mean fewer trips delayed by more than a minute.','Medimos las demoras por la recogida escolar, sin contar autobuses ni autos de la fila. Las barras más cortas indican menos viajes con más de un minuto de retraso.')],
  ['over_300s',t('Over 5 min','Más de 5 min'),t('Other trips delayed over five minutes','Otros viajes con más de cinco minutos de retraso'),
   t('Trips that lost more than five minutes to school pickup also count in the “Over 1 min” tab. Shorter bars mean fewer trips delayed by more than five minutes.','Los viajes con más de cinco minutos de retraso por la recogida escolar también cuentan en «Más de 1 min». Las barras más cortas indican menos viajes con más de cinco minutos de retraso.')],
  ['slow_maple_s',t('Maple spillback','Fila en Maple'),t('Spillback onto Maple','Fila que llega a Maple'),
   t('We add up the time when at least one pickup car on Maple was stopped or moving at about 3 mph or less. Shorter bars mean less time with slow or stopped pickup cars on Maple.','Sumamos el tiempo en que al menos un auto de recogida en Maple estuvo detenido o circuló a unas 3 mph o menos. Las barras más cortas indican menos tiempo con autos de recogida lentos o detenidos en Maple.')],
  ['slow_inwood_s',t('Inwood spillback','Fila en Inwood'),t('Spillback onto Inwood','Fila que llega a Inwood'),
   t('We count time with at least one slow or stopped pickup car in either direction on Inwood, including waits at the light. Shorter bars mean less time with slow or stopped pickup cars on Inwood.','Contamos ambos sentidos de Inwood y las esperas en el semáforo. Las barras más cortas indican menos tiempo con al menos un auto de recogida lento o detenido en Inwood.')]
 ]
 const scenario=t('Scenario','Escenario')
 const matrix=medians.map(m=>metrics.map(([field])=>[format(field,m[field]),100*m[field]/Math.max(...medians.map(r=>r[field]))]))
 function chart(destination=''){
  const bars=matrix.map((values,i)=>{
   return `<a class="pu-bar" href="${destination}#scenario-${cases[i].toLowerCase()}" data-values="${h(JSON.stringify(values))}">
    <span class="pu-letter">${cases[i]}</span><span class="pu-name">${titles[i]}<span class="pu-track"><i style="width:${values[0][1]}%"></i></span></span>
    <strong>${values[0][0]}</strong></a>`
  }).join('')
  return `<section class="pu-chart" id="compare" aria-labelledby="pu-question">
   <p class="pu-kicker">${t('Compare the four scenarios','Compara los cuatro escenarios')}</p>
   <h2 id="pu-question">${metrics[0][2]}</h2>
   <div class="pu-tabs" role="group" aria-label="${t('Compare by','Comparar por')}" hidden>
    ${metrics.map(([,label,heading,explanation],i)=>`<button data-heading="${h(heading)}" data-explanation="${h(explanation)}" aria-pressed="${!i}">${label}</button>`).join('')}
   </div>
   <p class="pu-caption" id="pu-explanation" role="status">${h(metrics[0][3])}</p>
   ${destination?'<div class="pu-results">':''}
   <nav aria-label="${t('Go to a scenario','Ir a un escenario')}">${bars}</nav>
   <p class="pu-caption">${destination?t('Median of five runs. Choose a row for details.','Mediana de cinco pruebas. Elige una fila para ver más.'):t('Median of five simulations. Choose a row to see what changed.','Mediana de cinco simulaciones. Elige una fila para ver qué cambió.')}</p>
   ${destination?`<a class="pu-full" href="${destination}">${t('Full school pickup exhibit','Ver la recogida escolar en detalle')} →</a></div>`:''}
  </section>`
 }
 return {chart,titles,names,scenario,metrics,values:matrix}
}

export function pickupPage({t,base,escape:h,icon,sources}){
 const boards=citySet.find(doc=>doc.id===26)
 const knight={id:'knight',path:'https://resources.finalsite.net/images/v1758903856/dallasisdorg/pthurh2gvd49cxxnjnh6/KnightHernandezFAQSummer2025.pdf',preview:'/maple/media/pickup/knight',pages:6}
 const guide={id:76,path:sources[76][2].split('#')[0],preview:'/maple/media/pickup/family',pages:75}
 const memo={id:'tpw',path:'https://dallascityhall.com/government/citymanager/Documents/Council%20Materials/A%20-%20Transportation%20and%20Public%20Works%20Quarterly%20Report%20TRNI%2009142026.pdf',preview:'/maple/media/pickup/report',pages:36}
 function papers(doc,title,items){
  const bounds=doc===boards?'':` data-first-page="${items[0][0]}" data-last-page="${items.at(-1)[0]}"`
  return `<aside id="${doc===guide?'parent-guide':doc===boards?'city-boards':doc===knight?'knight-faq':'contact-memo'}" class="pu-papers" aria-label="${h(title)}">
   <h3>${h(title)}</h3><div class="pu-pages">${items.map(([page,caption])=>{
    const url=h(doc.path+'#page='+page),label=t('Page ','Página ')+page
    return `<figure><a class="pu-thumb" href="${url}" ${readerAttributes(doc,page,title,h)}${bounds} aria-label="${t('Enlarge','Ampliar')} · ${h(title)} · ${label}">
     <img loading="lazy" src="${doc.preview}-${page}.webp" alt="${h(caption)}"><span>⤢ ${t('Enlarge','Ampliar')}</span></a>
     <figcaption><b>${label}</b> · ${h(caption)}</figcaption>
     <a href="${url}" target="_blank" rel="noopener">${t('Open PDF','Abrir PDF')} ↗</a></figure>`
   }).join('')}</div></aside>`
 }
 const {chart,titles,names,scenario}=pickupComparison(t,h)
 function score(i){
  const m=medians[i],prev=medians[i-1]
  function comparison(key,isTime){
   if(!prev)return ''
   const delta=m[key]-prev[key]
   const baseline=scenario+' '+cases[i-1]
   if(!delta)return t('Same as ','Igual que en el ')+baseline
   const amount=format(key,Math.abs(delta))
   const change=delta>0?t(' more',' más'):t(isTime?' less':' fewer',' menos')
   return amount+change+t(' than in ',' que en el ')+baseline
  }
  function peak(key){
   const count=m[key]
   let text=t('Peak of ','Máximo de ')+`<b>${count}</b>`+t(' cars',' autos')
   if(prev&&prev[key]!==count){
    text+=(count<prev[key]?t(', down from ', ', antes '):t(', up from ', ', antes '))+prev[key]
   }
   return text
  }
  function stat(name,key,peakKey){
   const value=format(key,m[key])+(peakKey?'':t(' trips',' viajes'))
   return `<div><dt>${name}</dt><dd>
    <b class="pu-value">${value}</b>
    ${prev?`<small>${comparison(key,!!peakKey)}</small>`:''}
    ${peakKey?`<small>${peak(peakKey)}</small>`:''}
   </dd></div>`
  }
  return `<div class="pu-score" id="scenario-${cases[i].toLowerCase()}-measurements">
   <h3>${t('Key measurements','Medidas clave')} <span>${t('Median of five runs','Mediana de cinco pruebas')}</span></h3>
   <dl>
    ${stat(t('Spillback onto Maple','Fila en Maple'),'slow_maple_s','peak_maple')}
    ${stat(t('Spillback onto Inwood','Fila en Inwood'),'slow_inwood_s','peak_inwood')}
    ${stat(t('Delays over 1 minute','Retrasos de más de 1 minuto'),'over_60s')}
    ${stat(t('Delays over 5 minutes','Retrasos de más de 5 minutos'),'over_300s')}
   </dl>
   <p>${t('Delays count other trips, excluding buses and pickup cars. Trips delayed over five minutes also count in the one-minute total.','Los retrasos corresponden a otros viajes y excluyen autobuses y autos de recogida. Los viajes con más de cinco minutos de retraso también cuentan en el total de más de un minuto.')}</p></div>`
 }
 function guideSlides(){
  // Crop the same full-page previews used by the document viewer. Coordinates
  // are measured on a 450px-wide reference, scaled to the original page.
  const approach=[52,175,46,194,152,t('Drivers turn from Inwood onto Maple and approach the school from the same direction.','Los autos giran desde Inwood hacia Maple y llegan a la escuela en el mismo sentido.')]
  const entrance=[52,221,430,147,139,t('Cars enter in a single line on the left of the diagram. They leave on the right and turn right onto Maple.','Los autos entran en una sola fila a la izquierda del diagrama. Salen por la derecha y giran a la derecha en Maple.')]
  const split=[53,103,210,234,111,t('At the crosswalk, the blue lane serves Knight. The two yellow lanes serve Montessori.','En el cruce peatonal, el carril azul es para Knight y los dos amarillos son para Montessori.')]
  const slides=[approach,entrance,split]
  const title=t('From Inwood to the pickup lanes','De Inwood a los carriles de recogida')
  return `<div class="pu-panel pu-guide" role="group" aria-label="${title}">
   <h3>${title}</h3>
   <div class="pu-guide-controls" hidden>
    <button type="button" aria-label="${t('Previous image','Imagen anterior')}">←</button>
    <span aria-live="polite"></span>
    <button type="button" aria-label="${t('Next image','Imagen siguiente')}">→</button>
   </div>
   <div class="pu-slides" tabindex="0" aria-label="${t('Parent guide closeups','Detalles de la guía familiar')}" role="group">
    ${slides.map(([page,x,y,w,height,caption])=>`<figure>
     <div class="pu-crop" style="--ratio:${w/height};aspect-ratio:${w}/${height}"><img loading="lazy" alt="" src="${guide.preview}-${page}.webp" style="width:${45000/w}%;left:-${100*x/w}%;top:-${100*y/height}%"></div>
     <figcaption><b>${t('Current parent guide, p.','Guía familiar actual, pág.')} ${page}</b> · ${caption}</figcaption>
    </figure>`).join('')}
   </div>
  </div>`
 }

 function laneComparison(){
  const labels=[t('A · Both schools','A · Dos escuelas'),t('B · Montessori only','B · Solo Montessori')]
  // Extend the first nine assignments with an illustrative five-space
  // layout. The extra arrivals are not a replay of the SUMO run.
  const sequence=[1,2,3,4,5,6,7,8,9,'K',10,'K',11,12,13,14,15]
  function road(rows,i){
   const paths=[1,2,3].map(n=>`M-32 90 H332 C394 90 394 ${90+(2-n)*60} 462 ${90+(2-n)*60} H796`)
   const counts=[0,0,0,0]
   return `<svg class="pu-road" viewBox="0 0 796 180">
    <g fill="none" stroke="var(--pickup-queue)" stroke-width="60">
     ${paths.map(d=>`<path data-route d="${d}"/>`).join('')}
    </g>
    <path fill="${i?'var(--pickup-staging)':'var(--pickup-reserved)'}" d="M462 0H796V60H412Q436 25 462 0"/>
    <path fill="none" stroke="var(--white)" stroke-width="2" stroke-dasharray="10 8" d="M462 60H796M462 120H796" opacity=".8"/>
    <path d="M130 90h56m-14-12 14 12-14 12" fill="none" stroke="var(--white)" stroke-width="4" opacity=".55"/>
    ${i?'':`<text x="558" y="39" fill="var(--white)" font-size="27" font-weight="700" text-anchor="middle">${t('Knight only','Solo Knight')}</text>`}
    ${sequence.map((id,step)=>{
      const knight=id==='K'
      if(knight&&i)return ''
      const lane=knight?3:rows[id-1]?.assigned_lane??(i?(id-1)%3+1:id>10?0:(id-1)%2+1)
      const slot=counts[lane]++
      const x=(lane?762:300)-slot*66,y=lane?90+(2-lane)*60:90
      return `<g data-car="${id}" data-step="${step}" data-route-index="${lane?lane-1:1}" data-stop="${796-x}" style="--parked:translate(${x}px,${y}px);transform:var(--parked)">
       <rect x="-30" y="-20" width="60" height="40" rx="9" fill="${knight?'var(--pickup-knight)':'var(--pickup-montessori)'}" stroke="var(--pickup-lane)" stroke-width="2"/>
       <path fill="var(--pickup-lane-alt)" d="M-25-12h6v24h-6q-5-12 0-24M17-13l6 3q5 10 0 20l-6 3Z"/>
       <path stroke="var(--white)" stroke-width="3" d="M27-12v8m0 8v8"/>
       <text x="-1" y="10" font-size="28" font-weight="800" text-anchor="middle" fill="var(--pickup-number)">${id}</text>
      </g>`
    }).join('')}
   </svg>`
  }
  return `<figure class="pu-panel pu-lanes">
   <h3>${t('Why the line backs up at the entrance','Por qué se forma una fila en la entrada')}</h3>
   <p>${t('Follow blue car 11. Can it use the open space in the third lane?','Sigue al auto azul 11. ¿Puede ocupar el espacio libre del tercer carril?')}</p>
   <div class="pu-car-key"><span>Montessori</span><span>Knight</span></div>
   <div class="pu-pair" aria-hidden="true">${laneExamples.map((rows,j)=>`<div>
    <strong>${labels[j]}</strong>
    ${road(rows,j)}
    <div class="pu-entrance">${t('Entrance','Entrada')} →</div>
   </div>`).join('')}</div>
   <button type="button" class="pu-play" hidden></button>
   <figcaption>${t('<b>A.</b> Two Knight cars leave three spaces open, but car 11 must wait. Four more cars line up behind it.<br><b>B.</b> All 15 Montessori cars fit in three lanes, leaving the entrance clear.','<b>A.</b> Dos autos de Knight dejan tres espacios libres, pero el auto 11 debe esperar. Otros cuatro hacen fila detrás.<br><b>B.</b> Los 15 autos de Montessori caben en tres carriles y la entrada queda libre.')}
   <small>${t('Illustration with five spaces per lane and simplified arrivals. The measurements below come from the traffic model.','Ejemplo con cinco espacios por carril y llegadas simplificadas. Las cifras de abajo provienen del modelo de tráfico.')}</small></figcaption>
  </figure>`
 }

 function section(i,claim,body){
  const letter=cases[i],label='scenario-'+letter.toLowerCase()
  return `<section class="pu-section" id="${label}" aria-labelledby="${label}-title">
   <p class="pu-kicker">${scenario} ${letter}</p>
   <h2 id="${label}-title">${titles[i]}</h2>
   <div class="pu-grid">
    <div class="pu-explain"><h3>${claim}</h3>${body}</div>
    <div class="pu-demo" id="${label}-demo">${i===0?guideSlides():i===1?laneComparison():pickupLoop(t,i===3)}</div>
   </div>
   ${score(i)}
   ${i===0?papers(guide,t('Dallas ISD · Parent guide, 2026–27','Dallas ISD · Guía familiar, 2026–27'),[
    [52,t('How cars enter and leave the campus','Entrada y salida de autos del plantel')],
    [53,t('Where the line splits for Montessori and Knight','Dónde se divide la fila para Montessori y Knight')]
   ]):i===1?papers(knight,t('Dallas ISD · Two schools at 5555 Maple','Dallas ISD · Dos escuelas en el 5555 de Maple'),[
    [1,t('How the two schools share the campus','Cómo comparten el plantel las dos escuelas')]
   ]):i===2?papers(boards,t('City of Dallas · Maple Avenue plans','Ciudad de Dallas · Planes para Maple Avenue'),[
    [8,t('Existing and proposed lanes','Carriles actuales y propuestos')],
    [9,t('How much traffic might take another route','Cuánto tráfico podría desviarse')]
   ]):''}
  </section>`
 }
 const start=section(0,t('Four lanes, two schools, one entrance','Cuatro carriles, dos escuelas, una entrada'),`
  <p>${t('At 5555 Maple Ave., Montessori Academy at Onésimo Hernández shares a campus with Obadiah Knight Elementary. We modeled 104 Montessori pickups and 38 Knight pickups. That’s 142 cars headed for one driveway.','En el 5555 de Maple Ave., la Academia Montessori de Onésimo Hernández comparte plantel con la primaria Obadiah Knight. Simulamos 104 autos de Montessori y 38 de Knight. Son 142 autos para una sola entrada.')}</p>
  <p>${t('The family guide starts the car line at <b>3:20 p.m.</b> Drivers approach from either direction on Inwood, turn onto Maple and enter in single file. Inside, two lanes serve Montessori and one serves Knight. Cars leave by turning right onto Maple.','Según la guía familiar, la recogida en auto empieza a las <b>3:20 p. m.</b> Las familias llegan por Inwood desde ambos sentidos, giran hacia Maple y entran en una sola fila. Dentro hay dos carriles para Montessori y uno para Knight. Al salir giran a la derecha hacia Maple.')}</p>
  <p>${t('When the line spills into the curb lane, other drivers can still use Maple’s second southbound lane. Even so, the model shows delays on a four-lane street.','Si la fila ocupa el carril derecho, otros conductores aún pueden pasar por el segundo carril hacia el sur. Aun con cuatro carriles, el modelo muestra demoras.')}</p>
  <a href="#parent-guide">${t('See the parent guide below','Ver la guía familiar abajo')} ↓</a>`)
 const alone=section(1,t('The third lane can take the next car','El tercer carril puede recibir al siguiente auto'),`
  <p>${t('Obadiah Knight Elementary is sharing Montessori’s campus while Dallas ISD replaces Knight’s century-old school on Anson Road. The district plans to open the new school in <b>fall 2030</b>. That’s when we expect Knight families to stop lining up on Maple.','La primaria Obadiah Knight comparte el plantel de Montessori mientras Dallas ISD reemplaza el edificio centenario de Knight en Anson Road. El distrito prevé abrir la nueva escuela en <b>el otoño de 2030</b>. Esperamos que entonces las familias de Knight dejen de hacer fila en Maple.')}</p>
  <p>${t(`With Maple still at four lanes, moving Knight’s 38 pickups off campus and opening the third lane to Montessori cuts the peak on Inwood from <b>${a.peak_inwood} cars to ${b.peak_inwood}</b> in our model.`,`Con los mismos cuatro carriles en Maple, retirar los 38 autos de Knight y abrir el tercer carril a Montessori reduce el máximo en Inwood de <b>${a.peak_inwood} autos a ${b.peak_inwood}</b> en nuestro modelo.`)}</p>
  <p>${t('The animation illustrates the lane rules with a simplified example. Two Knight cars leave three spaces open in their lane. <b>Montessori car 11 has to wait</b> because both Montessori lanes are full. Four more cars line up behind it. Once Knight leaves, all 15 Montessori cars fit across the three lanes, keeping the entrance clear.','La animación ilustra las reglas de los carriles con un ejemplo simplificado. Dos autos de Knight dejan tres espacios libres en su carril. <b>El auto 11 de Montessori tiene que esperar</b> porque sus dos carriles están llenos. Otros cuatro autos hacen fila detrás. Cuando Knight se muda, los 15 autos de Montessori caben en los tres carriles y la entrada queda libre.')}</p>
  <p>${t('Both changes happen together, so we can’t separate the benefit of fewer cars from the benefit of sharing all three lanes.','Ambos cambios ocurren a la vez, así que no podemos separar el beneficio de tener menos autos del de compartir los tres carriles.')}</p>
  <a href="${h(sources[44][2])}">${t('Dallas ISD’s plans for Knight','Planes de Dallas ISD para Knight')} ↗</a>`)
 const city=section(2,t('A shorter line on Maple can hide a longer wait on Inwood','Una fila más corta en Maple puede ocultar más espera en Inwood'),`
  <p>${t('From here on, we keep Montessori alone and all three campus lanes. Dallas proposes one through lane each way, a center lane for left turns, bike lanes and improved crossings.','De aquí en adelante mantenemos solo Montessori y los tres carriles del plantel. Dallas propone un carril por sentido, un carril central de giro a la izquierda, ciclovías y mejores cruces.')}</p>
  <p>${t(`At dismissal, drivers headed south lose their passing lane. Fewer pickup cars fit on Maple at once. On Inwood, the peak rises from <b>${b.peak_inwood} to ${c.peak_inwood} cars</b>. Other trips delayed over five minutes rise from <b>${b.over_300s} to ${c.over_300s}</b>.`,`A la salida, quienes van al sur ya no tienen un carril para pasar. En Maple caben menos autos a la vez. En Inwood, el máximo sube de <b>${b.peak_inwood} a ${c.peak_inwood} autos</b>. Los otros viajes con más de cinco minutos de retraso pasan de <b>${b.over_300s} a ${c.over_300s}</b>.`)}</p>
  <p>${t('Our model also assumes some drivers take another route in C and D. The figures are our estimates of the City’s layout. Dallas did not produce these pickup results.','Nuestro modelo también supone que algunos conductores se desvían en C y D. Estimamos el efecto del diseño municipal. La Ciudad no elaboró estas cifras de recogida.')}</p>
  <a href="https://dallascityhall.com/departments/transportation/Pages/Maple-Avenue-Safety-Project.aspx">${t('Dallas’s Maple Avenue Safety Project','Proyecto municipal de seguridad en Maple')} ↗</a>`)
 const idea=section(3,t('Give through traffic a second southbound lane at pickup','Habilitar un segundo carril hacia el sur a la salida'),`
  <p>${t('We’d keep the three-lane design for the rest of the day. During the pickup window, the City could designate a short stretch of the center turn lane through Inwood for southbound traffic. Pickup cars stay at the curb. Other drivers pass, then merge back after the school entrance and before Butler.','Proponemos conservar el diseño de tres carriles el resto del día. Durante la recogida, la Ciudad podría habilitar un tramo del carril central para ir al sur por el cruce con Inwood. Las familias esperan junto a la banqueta. Los demás pasan y vuelven al carril derecho después de la entrada y antes de Butler.')}</p>
  <p>${t('That would give drivers the same two southbound lanes they have today when the queue matters most, while keeping the proposed bike lanes and crossings in the plan.','Así habría dos carriles hacia el sur como hoy, justo cuando más se necesitan, conservando las ciclovías y los cruces del proyecto.')}</p>
  <p>${t('<b>The trade-off</b> is that opposing left turns would share the remaining lane. Maple also sees slow pickups for longer. Dallas would have to design the signals, lane changes and merge and check safety before trying this.','<b>La contrapartida</b> es que los giros a la izquierda en sentido contrario compartirían el único carril disponible. También habría autos lentos por más tiempo en Maple. Dallas tendría que diseñar la señalización, los cambios de carril y la incorporación, y revisar la seguridad antes de probarlo.')}</p>`)

 function evidence(){
  const diff=c.over_60s-d.over_60s
  const percent=Math.round(diff*100/c.over_60s)
  const noDiversion=['D0','X0'].map(key=>median(archive.filter(r=>r.case===key).map(r=>r.over_60s)))
  const groups=cases.map((key,i)=>`<tbody><tr><th colspan="5">${key} · ${titles[i]}</th></tr>${runs.filter(r=>r.scenario===key).map(row=>`<tr><th scope="row">${key} · ${row.seed}</th>${['slow_maple_s','slow_inwood_s','over_60s','over_300s'].map(k=>`<td>${format(k,row[k])}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')
  return `<aside class="pu-case" id="tradeoffs">
   <div><b>${diff}</b> ${t('fewer trips delayed over a minute','viajes menos con más de un minuto de retraso')}</div>
   <div><h3>${t(`A ${percent}% drop, even with a longer line on Maple`,`Una reducción del ${percent} % aun con más tiempo de fila en Maple`)}</h3>
    <p>${t(`Going from the City’s plan to the temporary lane cuts the median from ${c.over_60s} to ${d.over_60s}. All five runs improved on this measure. The median number over five minutes fell from ${c.over_300s} to ${d.over_300s}. One run still had one such trip.`,`Al pasar del plan municipal al carril temporal, la mediana baja de ${c.over_60s} a ${d.over_60s}. Las cinco pruebas mejoraron en esa medida. La mediana de viajes con más de cinco minutos de retraso bajó de ${c.over_300s} a ${d.over_300s}. En una prueba aún hubo un viaje con esa demora.`)}</p>
    <p>${t(`Inwood’s peak falls from ${c.peak_inwood} pickup cars to ${d.peak_inwood}. The line is still there. What changes is who has to wait behind it.`,`El máximo en Inwood baja de ${c.peak_inwood} a ${d.peak_inwood} autos. La fila sigue ahí. Lo que cambia es quién debe esperar detrás de ella.`)}</p>
   </div>
  </aside>
  <section class="pu-data" id="runs" aria-label="${t('Check the numbers','Revisa las cifras')}">
   <details id="results" name="maple-content"><summary>${t('See all five runs and compare with the film','Ver las cinco pruebas y comparar con el documental')}</summary>
    <p>${t('The film’s 20-minute example came from run 54 of an earlier school-only model. It counted 20m 8s on Maple with both schools and 9m 44s with Montessori alone. This page uses the updated 2.42-mile corridor model and shows the middle value for each measure across five runs.','El ejemplo de 20 minutos del documental viene de la prueba 54 de un modelo anterior del plantel. Sumó 20m 8s en Maple con ambas escuelas y 9m 44s solo con Montessori. Aquí usamos el modelo actualizado del corredor de 2.42 millas y la mediana de cada medida en cinco pruebas.')}</p>
    <table><caption>${t('Slow pickup time by road and other trips delayed','Tiempo con autos lentos por calle y otros viajes con retraso')}</caption>
     <thead><tr><th scope="col">${t('Run','Prueba')}</th><th scope="col">Maple</th><th scope="col">Inwood</th><th scope="col">&gt;1 min</th><th scope="col">&gt;5 min</th></tr></thead>${groups}</table>
    <p>${t('The download uses seconds. A, B, C and D here correspond to A, C, D and X in the full study.','La descarga usa segundos. A, B, C y D en esta página corresponden a A, C, D y X en el estudio completo.')}</p>
    <div class="pu-links"><a href="/maple/data/pickup-scenarios.csv" download>${t('All 20 runs','Las 20 pruebas')} (CSV)</a><a href="/maple/data/pickup-arrivals.csv" download>${t('First nine cars','Primeros nueve autos')} (CSV)</a><a href="/maple/data/traffic-replay.csv" download>${t('Film example','Ejemplo del documental')} (CSV)</a></div>
   </details>
   <details id="assumptions" name="maple-content"><summary>${t('What did we assume? What if no one reroutes?','¿Qué supusimos? ¿Y si nadie cambia de ruta?')}</summary>
    <p>${t('We used SUMO to simulate the corridor from Mockingbird to Oak Lawn. Pickups approach from both sides of Inwood. The car counts, arrival times, lane choices, loading and signals are assumptions. We let drivers choose an eligible lane with room. Staff may direct cars differently.','Usamos SUMO para simular el corredor de Mockingbird a Oak Lawn. Las familias llegan por ambos lados de Inwood. La cantidad de autos, los horarios, la elección de carril, el abordaje y los semáforos son supuestos. Permitimos elegir un carril disponible con espacio. El personal puede organizar la fila de otra manera.')}</p>
    <p>${t('Every four seconds we counted pickup cars moving at about 3.1 mph or less. The peak counts all those cars on that road at once. We compared each ordinary trip scheduled from 2:50 to just before 4 p.m. with its counterpart on the same layout without pickup. The delay totals exclude buses and pickup cars. The five-minute group is part of the one-minute group.','Cada cuatro segundos contamos autos de recogida a unas 3.1 mph o menos. El máximo cuenta todos esos autos en la misma calle a la vez. Comparamos cada viaje regular programado desde las 2:50 hasta antes de las 4 p. m. con el mismo viaje sin recogida en ese diseño. Excluimos los autobuses y los autos de recogida. El grupo de cinco minutos forma parte del de un minuto.')}</p>
    <p>${t(`A and B keep full demand. In C and D we applied the City’s 2045 assumption that 10% of regular southeast trips and 5% of northwest trips use other routes. We didn’t count time on those routes. Keeping everyone on Maple instead, the one-minute count still fell from ${noDiversion[0]} to ${noDiversion[1]} with the temporary lane.`,`A y B mantienen todo el tráfico. En C y D aplicamos el supuesto municipal para 2045 de que el 10 % de los viajes regulares al sureste y el 5 % al noroeste se desvían. No contamos el tiempo en esas rutas. Al mantener a todos en Maple, el conteo de más de un minuto aún bajó de ${noDiversion[0]} a ${noDiversion[1]} con el carril temporal.`)}</p>
    <p>${t('We assumed 43 seconds of green per 100 seconds on Maple at Inwood. In D the extra lane was already open throughout the simulation. The model did not test switching directions, an exact taper or safety for people walking or biking.','Supusimos 43 segundos de luz verde por cada 100 en Maple a la altura de Inwood. En D el carril adicional estuvo abierto toda la simulación. No probamos el cambio de sentido, la longitud exacta de la incorporación ni la seguridad de quienes caminan o van en bici.')}</p>
    <div class="pu-links"><a href="/maple/data/traffic-pickup.csv" download>${t('Full study','Estudio completo')} (CSV)</a><a href="${boards.path}#page=9" ${readerAttributes(boards,9,t(...boards.label),h)}>${t('City assumptions · p. 9','Supuestos municipales · pág. 9')}</a><a href="${base}downloads/">${t('Data Library','Biblioteca de datos')}</a></div>
   </details>
  </section>`
 }
 function action(){
  const people=[
   [t('Councilmember','Concejal'),'Jesse Moreno',t('District 2','Distrito 2'),'jesse.moreno@dallas.gov','https://dallascityhall.com/government/citycouncil/district2/Pages/resources.aspx',
    t('Would you bring Dallas ISD and City transportation staff together to study the idea and share the findings with families?','¿Podría reunir a Dallas ISD y al personal municipal de transporte para estudiar la idea y compartir los resultados con las familias?')],
   [t('City staff','Personal municipal'),'Ghassan Khankarli',t('Transportation and Public Works','Transporte y Obras Públicas'),'ghassan.khankarli@dallas.gov',memo.path+'#page=1',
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
   <div class="pu-share">
    <h2>${t('Share this exhibit','Compartir esta exposición')}</h2>
    <button type="button" hidden>${t('Copy exhibit link','Copiar enlace')}</button>
    <span role="status"></span>
   </div>
   <h3>${t('Ask Dallas to study the pickup lane','Pide a Dallas que estudie el carril temporal')}</h3>
   <p>${t('Email the councilmember, City staff and the school. Each button opens a separate draft. Add what you’ve seen at pickup, then review and send it yourself.','Escribe al concejal, al personal municipal y a la escuela. Cada botón abre un borrador distinto. Añade lo que has observado a la salida, revisa el texto y envíalo tú.')}</p>
   <div class="pu-people">${people.map(([role,name,office,email,url,ask],i)=>{
    const body=[t('Hello,','Hola,'),opening,ask,t('The proposal','La propuesta')+'\nhttps://dallasurbanists.org'+sharePath(base+'pickup/','scenario-d'),t('Thank you,','Gracias,')].join('\n\n')
    const href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
    return `<article><h3>${role}</h3><p><a href="${url}"${url.startsWith(memo.path)?' '+readerAttributes(memo,1,t('City staff contact','Contacto municipal'),h)+' data-first-page="1" data-last-page="1"':''}>${name} ↗</a><br>${office}</p><p>${ask}</p>
     <a class="pu-mail" href="${h(href)}">${t('Email','Escribir a')} ${name.split(' ')[0]} ${icon('arrow')}</a>
     <span>${email}</span><button data-copy="${h(subject+'\n\n'+body)}" hidden>${t('Copy draft','Copiar borrador')}</button></article>`
   }).join('')}</div><p role="status"></p>
   <details id="contact-source" name="maple-content"><summary>${t('City staff contact source · September 2026','Fuente del contacto municipal · septiembre de 2026')}</summary>
    ${papers(memo,t('Transportation and Public Works','Transporte y Obras Públicas'),[[1,t('Director’s contact information','Datos de contacto del director')]])}
   </details>
  </section>`
 }
 const menu=`<nav class="pu-nav course-nav" aria-label="${t('On this page','En esta página')}">
  <a href="#compare">${t('Compare','Comparar')}</a>
  ${cases.map((key,i)=>`<a href="#scenario-${key.toLowerCase()}" aria-label="${scenario} ${key} · ${titles[i]}"><b>${key}</b><span>${names[i]}</span></a>`).join('')}
  <a href="#email">${t('Share this exhibit','Compartir esta exposición')}</a>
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
