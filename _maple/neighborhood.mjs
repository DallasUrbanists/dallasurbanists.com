import {chapterReader} from './chapter-reader.mjs'
import {neighborhoodMaps} from './neighborhood-maps.mjs'
import {transitMap} from './transit-map.mjs'
import {rideMap} from './ride-map.mjs'

function rightHook(t){
 const headline=t('What is a right hook?','¿Qué es un «gancho de derecha»?')
 const straight=t('Bicycle','Bicicleta'),turn=t('Turning car','Auto que gira')
 return `<figure class="nc-hook" id="right-hook">
  <div><h3>${headline}</h3>
   <p>${t('A driver turns right across the path of a cyclist continuing straight. Trace either path to see where they meet.','Un conductor gira a la derecha y le corta el paso a una persona que sigue de frente en bicicleta. Sigue cada trayectoria para ver dónde se cruzan.')}</p>
   <div class="nc-buttons" hidden>${[t('Both paths','Ambas rutas'),straight,turn].map((name,i)=>`<button type="button" data-trace="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
   <figcaption>${t('An example of the maneuver Jacob describes. The drawing does not depict a specific incident.','Ejemplo de la maniobra que describe Jacob. El dibujo no representa un incidente en particular.')}</figcaption>
  </div>
  <svg viewBox="0 0 570 315" role="img" aria-label="${headline}">
   <defs>${['#007c64','#1755ae'].map((c,i)=>`<marker id="route-tip${i}" markerWidth="4" markerHeight="4" refX="3.25" refY="2" orient="auto"><path d="M0 0L4 2L0 4L.7 2Z" fill="${c}"/></marker>`).join('')}</defs>
   <path fill="#dedacf" d="M0 25H570V202H455Q425 202 425 232V315H265V232Q265 202 235 202H0Z"/>
   <path stroke="white" stroke-dasharray="24 17" stroke-width="4" d="M0 104H570"/>
   <g font-size="22" font-weight="700">
    <g class="nc-track" data-path="1" fill="#007c64"><text x="26" y="144">${straight}</text><path d="M30 171H529" pathLength="1" fill="none" stroke="#007c64" stroke-width="9" marker-end="url(#route-tip0)"/></g>
    <g class="nc-track" data-path="2" fill="#1755ae"><text x="26" y="67">${turn}</text><path d="M30 86H263Q347 86 347 171V289" pathLength="1" fill="none" stroke="#1755ae" stroke-width="9" marker-end="url(#route-tip1)"/></g>
   </g>
   <circle cx="347" cy="171" r="19" fill="#ffde12" stroke="#171815" stroke-width="3"/><path d="M347 162v10m0 6v2" stroke="#171815" stroke-width="5"/>
  </svg>
 </figure>`
}

export function neighborhood(options){
 const {t}=options
 const stops=[
  ['s3',424,t('Crossings','Cruces'),t('1,709 crossings at 12 locations on Maple','1,709 cruces en 12 puntos de Maple')],
  ['hawthorne',431,'Hawthorne',t('Walk from Production Drive to Cedar Springs Road','Camina de Production Drive a Cedar Springs Road')],
  ['s1',447,t('15-minute walk','15 minutos a pie'),t('More than 17,000 residents near Maria Luna Park','Más de 17,000 residentes cerca del parque Maria Luna')],
  ['districts',453,t('Boundaries','Límites'),t('Is Maple Lawn part of Oak Lawn?','¿Es Maple Lawn parte de Oak Lawn?')],
  ['places',475,t('Destinations','Destinos'),t('Schools, groceries, parks and Walk Score','Escuelas, supermercados, parques y Walk Score')],
  ['s2',496,t('Transit','Transporte'),t('DART routes 1 and 23, rail and TRE','Rutas 1 y 23 de DART, tren ligero y TRE')],
  ['jacob',508,t('By bike','En bici'),t('Jacob Marek’s commute from Uptown to the Medical District','El viaje de Jacob Marek de Uptown al Distrito Médico')],
  ['street',598,t('Street design','Diseño'),t('Who needs Maple Avenue?','¿Quién necesita Maple Avenue?')]
 ]
 const {through,nav,index}=chapterReader(options,2,stops)
 index.push(['page',t('What is a right hook?','¿Qué es un «gancho de derecha»?'),options.base+'neighborhood/#right-hook',t('Cycling and turning cars','Ciclistas y autos que giran')])
 const maps=neighborhoodMaps(options)
 const html=`<article class="course neighborhood">
 ${nav}
 <p class="course-guide"><b>${t('Annotated transcript','Transcripción comentada')} · 06:58–10:14</b> ${t('Select a timestamp to link to a passage. Explore the maps as you read.','Selecciona un minuto para enlazar un pasaje. Explora los mapas mientras lees.')}</p>
 <section class="course-part" id="s3">
  <h2>${t('Where do people cross Maple?','¿Dónde cruza la gente Maple?')}</h2>
  ${through(431)}
  ${maps.crossings()}
 </section>
 <section class="course-part" id="hawthorne">
  <h2>${t('A walk along Hawthorne Avenue','Una caminata por Hawthorne Avenue')}</h2>
  ${through(447)}
  ${maps.hawthorne()}
 </section>
 <section class="course-part" id="s1">
  <h2>${t('Who lives within a 15-minute walk?','¿Quién vive a 15 minutos a pie?')}</h2>
  ${through(453)}
  ${maps.rangeMap()}
 </section>
 <section class="course-part" id="districts">
  <h2>${t('Where does Oak Lawn begin?','¿Dónde empieza Oak Lawn?')}</h2>
  ${through(475)}
  ${maps.boundaries()}
 </section>
 <section class="course-part" id="places">
  <h2>${t('Everyday stops in Maple Lawn','El día a día en Maple Lawn')}</h2>
  ${through(490)}
  ${maps.destinations()}
  ${through(496)}
  ${maps.scores()}
 </section>
 <div class="course-part" id="s2">
  ${through(508)}
  ${transitMap(options)}
 </div>
 <section class="course-part" id="jacob">
  <h2>${t('Fifteen minutes by bike','Quince minutos en bicicleta')}</h2>
  <div class="interview">
   <figure><img width="1280" height="720" src="/maple/media/course/jacob-marek.webp" loading="lazy" alt="Jacob Marek"><figcaption>${t('Uptown resident and bike commuter','Vecino de Uptown que va al trabajo en bicicleta')}</figcaption></figure>
   <div>${through(526)}</div>
  </div>
  ${through(538)}
  ${rideMap(options)}
  <div class="nc-sign" data-reveal><div>${through(559)}</div>
   <img src="/maple/media/neighborhood/sign.webp" width="220" height="275" loading="lazy" alt="${t('Speed limit 30 mph','Límite de velocidad de 30 mph')}">
  </div>
  ${rightHook(t)}
  ${through(598)}
 </section>
 <section class="course-part" id="street">
  <h2>${t('Who needs Maple Avenue?','¿Quién necesita Maple Avenue?')}</h2>
  <div class="course-split">
   <div>${through(607)}</div>
   <figure><img loading="lazy" src="/maple/media/neighborhood/shelter.webp" width="950" height="535" alt="${t('A bus pulls up beside a shelter on Maple Avenue.','Un autobús llega a una parada con techo en Maple Avenue.')}">
    <figcaption>${t('Waiting for the bus on Maple Avenue · November 15, 2026','En la parada de Maple Avenue · 15 de noviembre de 2026')}</figcaption></figure>
  </div>
  <div class="last-line">${through()}</div>
 </section>
 </article>`
 return {html,index}
}
