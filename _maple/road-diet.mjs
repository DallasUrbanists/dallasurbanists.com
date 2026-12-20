import {readFileSync} from 'node:fs'
import {chapterReader} from './chapter-reader.mjs'
import {reconstructions} from './reconstructions.mjs'
import {speedGraphic} from './speed-graphic.mjs'
import {conflictScene} from './conflict-scenes.mjs'
import {busStop} from './bus-stop.mjs'

const media='/maple/media/road-diet/'
// The ten published board rows have one text column followed by five integer fields.
const counts=readFileSync(new URL('./public/data/types.csv',import.meta.url),'utf8')
 .trim().split(/\r?\n/).slice(1).map(line=>line.split(',')).map(row=>[row[0],Number(row.at(-1))])
const total=counts.reduce((sum,[,n])=>sum+n,0)
const illustrated=[
 ['Right Angle','Right angle','En ángulo recto'],
 ['Left Turn','Left turn','Giro a la izquierda'],
 ['Rear End','Rear-end','Por alcance'],
 ['Sideswipe','Sideswipe','Roce lateral'],
 ['Single Vehicle','Single vehicle','Un solo vehículo']
]
function crashChart({t,escape,sources}){
 const data=illustrated.map(([key,en,es])=>[t(en,es),counts.find(([label])=>label===key)[1],key.toLowerCase().replaceAll(' ','-')])
 const sum=n=>data.slice(0,n).reduce((s,[,count])=>s+count,0)
 data.push([t('All other types','Otros tipos'),total-sum(5)])
 const url=escape(sources[26][2].split('#')[0]+'#page=4')
 return `<figure class="rd-plate rd-types" data-reveal>
  <h3>${t('What kinds of crashes did the City count?','¿Qué tipos de choques registró la Ciudad?')}</h3>
  <p>${t('Oak Lawn to Mockingbird · January 2018 through June 2023','De Oak Lawn a Mockingbird · Enero de 2018 a junio de 2023')}</p>
  <ol>${data.map(([name,n,art],i)=>`<li style="--order:${i}">
   ${art?`<img src="${media}${art}.png" loading="lazy" alt="">`:'<span></span>'}
   <b>${name}</b><span class="rd-track"><i style="width:${n/data[0][1]*100}%"></i></span>
   <strong>${n}</strong><span>${Math.round(n/total*100)}%</span>
  </li>`).join('')}</ol>
  <p class="rd-summary">${t(`The first four types account for <mark>${sum(4)} of ${total}</mark> crashes, about ${Math.round(sum(4)/total*100)}%.`,`Los primeros cuatro tipos suman <mark>${sum(4)} de ${total}</mark> choques, cerca del ${Math.round(sum(4)/total*100)} %.`)}</p>
  <figcaption>${t('We grouped the five remaining categories together. Percentages are rounded.','Agrupamos las otras cinco categorías. Los porcentajes están redondeados.')} <a href="${url}">${t('Dallas open house · Board 3','Reunión de Dallas · Panel 3')} ↗</a> · <a href="/maple/data/types.csv" download>${t('Counts by street segment','Cifras por tramo')} (CSV)</a></figcaption>
 </figure>`
}
// This schematic also remains on the page if WebGL is unavailable.
function lanes(t){
 const bike=`<svg width="30" height="26" viewBox="0 0 36 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="18" r="6"/><circle cx="28" cy="18" r="6"/><path d="M8 18L13 8H23L17 18H8M17 18L11 5H8M28 18L21 2H26"/></svg>`
 const turn=`<svg width="42" height="34" viewBox="0 0 42 34" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M17 32V18Q17 11 10 11H3M9 5L3 11L9 17M25 2V16Q25 23 32 23H39M33 17L39 23L33 29"/></svg>`
 const flow=`<svg width="24" height="30" viewBox="0 0 24 30" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 28V3M4 11L12 3L20 11"/></svg>`
 const through=dir=>`<span class="${dir}">${flow}</span>`
 return `<div class="rd-width">
  <div data-layout="4"><b>${t('Four lanes','Cuatro carriles')}</b><div class="rd-strip" role="img" aria-label="${t('Two lanes in each direction','Dos carriles en cada sentido')}">${through('down').repeat(2)}${through('up').repeat(2)}</div></div>
  <div data-layout="3"><b>${t('Three lanes','Tres carriles')}</b><div class="rd-strip" role="img" aria-label="${t('Bike lanes at both curbs, one lane each way and a shared center turn lane','Ciclovías a ambos lados, un carril por sentido y un carril central para girar')}"><span>${bike}</span>${through('down')}<span>${turn}</span>${through('up')}<span>${bike}</span></div></div>
 </div>`
}
function model({t,escape},ids,title,instruction,moments,caption,start=0){
 return `<figure class="rd-demo" id="model-${ids[0]}">
  <h3>${title}</h3><p>${instruction}</p>
  ${ids.includes('4')?lanes(t):''}
  <div class="rd-embed" data-models="${ids.join(',')}" data-start="${start}" data-times="${escape(JSON.stringify(moments))}" role="group" aria-label="${escape(title)}"><noscript><p>${t('Enable JavaScript to rotate the 3D illustration.','Activa JavaScript para girar la ilustración 3D.')}</p></noscript></div>
  <figcaption>${caption}</figcaption>
 </figure>`
}
function plan({t},source){
 const stops=[['',t('Whole plan','Plano completo')],[.213,'Lucas Dr'],[.545,'Hawthorne Ave'],[.932,'Kings Rd']]
 return `<figure class="rd-plan">
  <div class="choices" hidden role="group" aria-label="${t('Enlarge part of the plan','Ampliar una parte del plano')}">${stops.map(([x,name])=>`<button type="button" data-point="${x}">${name}</button>`).join('')}</div>
  <div class="rd-window" tabindex="0" role="region" aria-label="${t('Dallas street plan. Scroll sideways for details.','Plano de Dallas. Desplázate a los lados para ver los detalles.')}"><img src="${media}plan.webp" width="5340" height="1266" alt="${t('City plan of Maple from Arroyo to Kings. Green bike lanes run along both curbs. The marked crossing near Hawthorne connects the two bus stops beside Maria Luna Park.','Plano de Maple de Arroyo a Kings. Las ciclovías verdes bordean la calle. El cruce marcado cerca de Hawthorne conecta las dos paradas junto al parque Maria Luna.')}"></div>
  <figcaption>${t('Choose a street to zoom in, then scroll sideways. Look for the bus symbols on either side of Maple near Hawthorne.','Elige una calle para ampliarla y desplázate a los lados. Busca los símbolos de autobús a ambos lados de Maple cerca de Hawthorne.')} ${source(25,t('Full City plan · April 2024','Plano municipal completo · Abril de 2024'))}</figcaption>
 </figure>`
}
function changes({t}){
 const list=[
  ['model-4',t('Restripe Maple','Redistribuir carriles'),t('Three car lanes and two bike lanes','Tres carriles para autos y dos ciclovías')],
  ['model-island',t('Mark crossings','Señalizar cruces'),t('Pedestrian beacons at four locations','Semáforos peatonales en cuatro puntos')],
  ['model-lip',t('Fix sidewalks','Mejorar banquetas'),t('Fill gaps and repair uneven pavement','Completar tramos y nivelar el pavimento')],
  ['model-clara',t('Move bus stops','Mover paradas'),t('Relocate two stops and combine two others','Reubicar dos paradas y combinar otras dos')]
 ]
 return `<ol class="rd-four" data-reveal>${list.map(([anchor,title,desc],i)=>`<li style="--order:${i}"><a href="#${anchor}"><b>${title} ↓</b><span>${desc}</span></a></li>`).join('')}</ol>`
}
function evidence({t},source){
 const results=[[19,30,t('California and Washington','California y Washington')],[47,15,'Iowa'],[29,45,t('All sites combined','Todos los sitios')]]
 return `<figure class="rd-plate rd-study" data-reveal>
  <h3>${t('Fewer total crashes after the change','Menos choques en total después del cambio')}</h3>
  <div>${results.map(([percent,n,label],i)=>`<div style="--order:${i}"><b>${label}</b><span>${n} ${t('sites','sitios')}</span><strong>${percent}%</strong><span class="rd-track"><i style="width:${percent*2}%"></i></span></div>`).join('')}</div>
  <p class="rd-summary">${t('The 47% in the film comes from Iowa. Across both groups the estimated reduction was <mark>29%</mark>.','El 47 % de la película corresponde a Iowa. Al combinar ambos grupos, la reducción estimada fue del <mark>29 %</mark>.')}</p>
  <figcaption>${t('The researchers counted crashes of all types on streets that went from four lanes to three. The results varied by location. We can’t predict Maple’s exact reduction from these figures.','Se estudiaron todos los tipos de choques en calles que pasaron de cuatro carriles a tres. Los resultados variaron según el lugar. Estas cifras no permiten predecir la reducción exacta en Maple.')} ${source(28,t('Federal Highway Administration · 2010, Table 2','Administración Federal de Carreteras · 2010, tabla 2'))}</figcaption>
 </figure>`
}
function photos({t}){
 const shots=[
  [150,t('On the far side, a group steps into Maple.','Un grupo empieza a cruzar Maple desde la acera opuesta.')],
  [155,t('A white car approaches as the group moves farther into the street.','Un auto blanco se acerca mientras el grupo avanza.')],
  [160,t('A passing car hides the group from our camera.','Un auto que pasa oculta al grupo de nuestra cámara.')],
  [165,t('The group comes back into view on the near side.','El grupo vuelve a aparecer en la mitad más cercana.')],
  [169,t('Ten seconds after the first photo, they’re still in the street.','Diez segundos después de la primera foto, todavía están en la calle.')]
 ]
 return `<figure class="rd-photos">
  <div>${shots.map(([id,label],i)=>`<img src="${media}${id}.webp" loading="lazy" width="1380" height="777" alt="${label}" ${i?'hidden':''}>`).join('')}</div>
  <div hidden class="rd-scrub"><button class="control">${t('Play','Reproducir')}</button><input type="range" aria-label="${t('Crossing photo','Foto del cruce')}" min="1" max="${shots.length}" value="1"><output>1 / ${shots.length}</output></div>
  <figcaption><b>${t('Maple Avenue · November 15, 2026','Maple Avenue · 15 de noviembre de 2026')}</b><span>${shots[0][1]}</span>${t('Use the slider to step through five photographs by Dallas Urbanists.','Usa el control para recorrer cinco fotos de Dallas Urbanists.')}</figcaption>
 </figure>`
}
export function roadDiet(options){
 const {t}=options
 const stops=[
  ['proposal',620,t('The plan','El plan'),t('What Dallas proposed for Maple Avenue','La propuesta de Dallas para Maple Avenue')],
  ['s3',652,t('The study','El estudio'),t('Where the 47% reduction comes from','De dónde viene la reducción del 47 %')],
  ['s2',659,t('Crossing','El cruce'),t('Crossing Maple one direction at a time','Cruzar Maple un sentido a la vez')],
  ['traffic',696,t('Speed','Velocidad'),t('How fast do people drive on Maple?','¿A qué velocidad se maneja en Maple?')],
  ['speed',711,t('Survival','Supervivencia'),t('Impact speed and survival','Velocidad de impacto y supervivencia')],
  ['crashes',735,t('463 crashes','463 choques'),t('Which crashes happen on Maple?','¿Qué choques ocurren en Maple?')],
  ['s1',752,t('Driving','Al volante'),t('Left turns, braking and weaving','Giros, frenadas y cambios de carril')],
  ['emergency',816,t('Ambulances','Ambulancias'),t('Can an ambulance get through?','¿Puede pasar una ambulancia?')]
 ]
 const {through,nav,index,source}=chapterReader(options,3,stops)
 const {scene}=reconstructions(options)
 const {traffic,impact}=speedGraphic(options)
 const part=id=>`<section class="course-part" id="${id}"><h2>${stops.find(row=>row[0]===id)[3]}</h2>`
 const html=`<article class="course diet">${nav}
 <p class="course-guide"><b>${t('Annotated transcript','Transcripción comentada')} · 10:20–14:19</b> ${t('Choose a timestamp to share a passage. In each 3D scene, press Play, drag to rotate or select a moment below the model.','Elige un minuto para compartir ese pasaje. En cada escena 3D, pulsa Reproducir, arrastra para girar o selecciona un momento debajo del modelo.')}</p>
 ${part('proposal')}
 ${through(630)}
 ${plan(options,source)}
 ${through(652)}
 ${changes(options)}
 ${model(options,['4','3'],t('The same 44 feet, curb to curb','Los mismos 44 pies de borde a borde'),
 t('Press Play and follow the red car. Choose “Wait to turn,” then switch between four lanes and three. The clock and camera stay in place.','Pulsa Reproducir y sigue el auto rojo. Elige «Espera para girar» y cambia entre cuatro y tres carriles. Se conservan el tiempo y la vista.'),
 [[4,t('Approach','Acercamiento')],[5.2,t('Move left','A la izquierda')],[6.45,t('Wait to turn','Espera para girar')],[7.1,t('Through traffic','Tráfico de paso')]],
 t('Today, four lanes take up about 11 feet each. In the proposal, a center lane serves left turns from both directions. Each bike lane takes about six feet along the curb. We adapted our film models for the browser. Movements and dimensions are illustrative.','Hoy hay cuatro carriles de unos 11 pies cada uno. La propuesta reserva el carril central para giros a la izquierda desde ambos sentidos. Cada ciclovía ocupa unos seis pies junto a la banqueta. Adaptamos los modelos de la película al navegador. Las medidas y los movimientos son ilustrativos.'))}
 ${model(options,['lip','flat'],t('What a raised joint means for a wheelchair','Una junta levantada en el camino'),
 t('Choose “Front wheels” and switch sidewalks. Watch the small wheels as they reach the edge of the next slab.','Elige «Ruedas delanteras» y cambia de banqueta. Observa las ruedas pequeñas al llegar al borde de la siguiente losa.'),
 [[0,t('Approach','Inicio')],[2.1,t('Front wheels','Ruedas delanteras')],[4,t('Second attempt','Segundo intento')],[5.7,t('Where the chair ends up','Posición final')]],
 t('On the uneven sidewalk the wheels catch and the rider backs up. On the repaired sidewalk the rider continues past the same spot.','En la banqueta desnivelada las ruedas se atoran y la persona retrocede. En la banqueta reparada pasa por el mismo punto sin detenerse.'))}
 ${model(options,['clara'],t('A shorter walk from the bus stop','Una caminata más corta desde la parada'),
 t('Choose Overhead. Find the shelter at Clara and Denton, then compare its two positions relative to the striped crossing.','Elige Desde arriba. Busca la marquesina en Clara y Denton y compara sus dos ubicaciones con respecto al cruce marcado.'),
 [[1,t('Original stop','Parada original')],[2.5,t('Moving the shelter','Traslado')],[3.1,t('Proposed stop','Parada propuesta')]],
 t('Moving the stop brings riders closer to the marked crossing.','Al reubicar la parada, los pasajeros quedan más cerca del cruce marcado.')+' '+source(26,t('City open house · July 31, 2024','Reunión municipal · 31 de julio de 2024')))}
 ${busStop(options)}
 </section>
 ${part('s3')}${through(659)}${evidence(options,source)}</section>
 ${part('s2')}
 <div class="course-split"><div>${through(675)}</div>${photos(options)}</div>
 ${through(696)}
 ${model(options,['island'],t('What can the second driver see?','¿Qué puede ver el segundo conductor?'),
 t('At the first stop, rotate down behind the cars. Then jump to the proposed crossing and look from above. Where can someone wait?','En la primera parada, gira la vista para situarte detrás de los autos. Luego ve al cruce propuesto y míralo desde arriba. ¿Dónde se puede esperar?'),
 [[10,t('Step off the curb','Bajar de la banqueta')],[12.4,t('First car moves','Avanza el primer auto')],[22,t('Change the street','Cambiar la calle')],[27.5,t('Walk signal','Señal de cruce')],[30.9,t('Reach the island','Llegar a la isla')]],
 t('Between Bomar and Stutz, a stopped vehicle can hide a person from a driver in the next lane. The new layout removes that second lane. A refuge island gives people a place to pause between directions. Signal timing is illustrative.','Entre Bomar y Stutz, un vehículo detenido puede ocultar a una persona del conductor del carril contiguo. El nuevo diseño elimina ese segundo carril. Una isla de refugio permite hacer una pausa entre los dos sentidos. Los tiempos del semáforo son ilustrativos.')+' '+source(29,t('Federal design guide','Guía federal de diseño')),10)}
 </section>
 ${part('traffic')}${through(711)}${traffic}</section>
 ${part('speed')}${through(735)}${impact}</section>
 ${part('crashes')}${through(752)}${crashChart(options)}</section>
 ${part('s1')}
 ${through(777)}${conflictScene(options,'visibility')}
 ${through(797)}${conflictScene(options,'braking')}
 ${through(816)}${conflictScene(options,'weaving')}
 </section>
 ${part('emergency')}${through(836)}
 <div class="rd-ambulances">${['four','three'].map((id,i)=>`<div class="cut"><h3>${i?t('Three lanes · Proposed','Tres carriles · Propuesta'):t('Four lanes · Today','Cuatro carriles · Hoy')}</h3>${scene(id)}</div>`).join('')}</div>
 ${through(843)}
 <aside class="rd-result"><h3>${t('What researchers measured in Cedar Rapids, Iowa','Qué se midió en Cedar Rapids, Iowa')}</h3>
 <p>${t('Researchers compared more than 3,800 emergency trips on four streets before and after the change. After accounting for distance, they found no statistically significant change in the time from alarm to arrival. The study had no comparison group of unchanged streets, so it can’t tell us exactly what would happen on Maple.','Se compararon más de 3,800 recorridos de emergencia en cuatro calles antes y después del cambio. Al ajustar por distancia, no hubo un cambio estadísticamente significativo en el tiempo entre la alarma y la llegada. El estudio no incluyó calles sin cambios como grupo de comparación, así que no permite saber con exactitud qué pasaría en Maple.')}</p>${source(30,t('Corcoran and colleagues · 2024','Corcoran y colaboradores · 2024'))}</aside>
 ${through()}
 <div class="rd-quotes">
 <figure><h3>Woodbury, New Jersey</h3><blockquote>${t('“Responders felt it is now easier and safer to reach their destination.”','«Los equipos de emergencia consideraron que ahora es más fácil y seguro llegar a su destino».')}</blockquote>
 <figcaption>${t('Reed Merinuk, retired police chief','Reed Merinuk, jefe de policía jubilado')} · ${source(31,t('Federal case study · p. 2','Estudio de caso federal · pág. 2'))}</figcaption></figure>
 <figure><h3>Dallas, Texas</h3><blockquote>${t('“Dallas Fire-Rescue has expressed support for the project, as it would mean fewer trips to crash sites along Maple Avenue.”','«Dallas Fire-Rescue ha expresado su apoyo al proyecto, ya que implicaría menos viajes a sitios de choques en Maple Avenue».')}</blockquote>
 <figcaption>${source(27,t('City of Dallas · November 2024 FAQ, question 7','Ciudad de Dallas · Pregunta 7, noviembre de 2024'))}</figcaption></figure>
 </div>
 </section></article>`
 return {html,index}
}
