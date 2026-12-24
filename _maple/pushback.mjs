import {pickupComparison} from './pickup.mjs'
import {pickupLoop} from './pickup-loop.mjs'
import {photoLink} from './street-photos.mjs'
import {readFileSync} from 'node:fs'
import {chapterReader} from './chapter-reader.mjs'
import {camera} from './neighborhood-maps.mjs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const {photos,fatal,sunshine,jacob,wycliff,crossings,satellite,medical,uptown}=JSON.parse(read('pushback-data.json'))
const roads=JSON.parse(read('public/data/map.json'))
const rows=name=>read('public/data/traffic-'+name+'.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
const replay=rows('replay'), evening=rows('evening')
const media='/maple/media/pushback/'
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const format=(es,value)=>new Intl.DateTimeFormat(es?'es-US':'en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(value))
function timeline({t,es},source){
 const cam=camera(1200,320,435,190,.27,134)
 const subset=lines=>cam.lines(lines.filter(line=>line.some(p=>{
  const [x,y]=cam.point(p)
  return x>=-45&&x<=1245&&y>=-60&&y<=380
 })))
 const road=cam.lines(roads.maple)
 // These are person symbols from Part Four. Separate overlapping locations while keeping a leader to the report point.
 const offsets=[[425,113],[360,240],[1103,177],[910,94],[478,240],[501,240],[1097,85],[552,142],[377,113],[390,240],[330,240],[449,113],[93,249],[719,106],[502,113],[414,240],[217,148],[401,113],[478,113]]
 const pins=fatal.map(({point,date,near},i)=>{
  const [x,y]=cam.point(point),[cx,cy]=offsets[i]
  return `<g data-event="${i}" class="${near?'pb-off':''}"><title>${format(es,date)}</title><path d="M${cx} ${cy}L${x} ${y}" stroke="var(--ink)" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="10"/></g>`
 }).join('')
 const cities=cam.frame(t('Deaths on and near Maple, 2001–2026','Muertes en Maple y sus alrededores, 2001–2026'),`<path fill="var(--map-park)" d="${subset(roads.parks)}"/><g fill="none"><path d="${subset(roads.roads)}" stroke="var(--map-local)" stroke-width="2"/><path d="${subset(roads.major)}" stroke="var(--map-major)" stroke-width="6"/><path d="${road}" stroke="var(--ink)" stroke-width="13"/><path d="${road}" stroke="var(--gold)" stroke-width="8"/></g>
 ${cam.roadLabel('Maple Ave',[283,199])}
 <g class="nc-name"><text x="93" y="285">Oak Lawn</text><text x="1104" y="219">Mockingbird</text><text x="432" y="79">Hawthorne</text><text x="719" y="75">Hudnall</text><text x="910" y="62">Stutz</text></g>${pins}`)
 const years=Array.from({length:26},(_,n)=>2001+n)
 const bins=years.map(year=>`<span><b>${fatal.flatMap(({date,near},i)=>date.startsWith(year)?[`<i data-person="${i}" data-month="${date.slice(0,7)}" class="${near?'pb-off':''}" title="${format(es,date)}"></i>`]:[]).join('')}</b><small>${year===2001||year===2026?year:'’'+String(year).slice(-2)}</small></span>`).join('')
 const windows=[['2001-01','2026-12',t('All years','Todos los años')],['2018-11','2023-10',t('End in Oct 2023','Hasta oct. de 2023')],['2019-04','2024-03',t('End in Mar 2024','Hasta mar. de 2024')],['2022-01','2026-12',t('End in Dec 2026','Hasta dic. de 2026')]]
 return `<figure id="years" class="pb-panel pb-years">
 <h3>${t('How many people died in five years?','¿Cuántas personas murieron en cinco años?')}</h3>
 <p>${t('Choose an end date. The same five-year window moves across the chart and highlights the people counted on the map.','Elige una fecha final. El mismo período de cinco años se desplaza por la gráfica y destaca en el mapa a las personas incluidas.')}</p>
 <div class="choices" hidden>${windows.map(([a,b,label],i)=>`<button data-from="${a}" data-to="${b}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
 <p class="pb-readout" role="status">${t('19 people died in 18 crashes on or near Maple.','19 personas murieron en 18 choques en Maple o cerca de la avenida.')}</p>
 <div class="pb-key"><span><i></i> ${t('On Maple','En Maple')}</span><span><i class="pb-off"></i> ${t('Just off Maple','En calles cercanas')}</span></div>
 <div class="pb-yearmap pb-scroll" tabindex="0" role="region" aria-label="${t('Map of deaths','Mapa de muertes')}">${cities}</div>
 <div class="pb-yearline" aria-hidden="true">${bins}</div>
 <p>${t('Each dot represents one person. Two people died in the same 2004 crash. The film’s five-year counts include only the solid dots. Three people died on nearby streets.','Cada punto representa a una persona. Dos murieron en el mismo choque en 2004. Para los períodos de cinco años la película solo cuenta los puntos sólidos. Tres personas murieron en calles cercanas.')}</p>
 <details><summary>${t('Read the dates and check the selection','Ver fechas y criterios de selección')}</summary>
 <p>${t('This chapter includes the November 2026 crash at Kings and leaves out a driveway crash west of Maple on Mockingbird that appeared in Chapter 1. Both selections total 19 people. The film counts a 2003 Mockingbird record whose exact intersection remains uncertain. Locations are approximate. The last year is incomplete.','Aquí incluimos el choque de noviembre de 2026 en Kings y excluimos uno en una entrada sobre Mockingbird al oeste de Maple que figura en el capítulo 1. Ambas selecciones suman 19 personas. La película cuenta un caso de 2003 en Mockingbird cuya intersección exacta es incierta. Las ubicaciones son aproximadas. El último año está incompleto.')}</p>
 <ol class="pb-dates">${fatal.map(p=>`<li>${format(es,p.date)} · ${p.near?t('Nearby','Cerca'):t('Maple','Maple')}</li>`).join('')}</ol></details>
 <figcaption>${source(18,'NHTSA FARS')} · TxDOT CRIS · ${source(32,t('Street data © OpenStreetMap contributors','Calles © colaboradores de OpenStreetMap'))}</figcaption></figure>`
}
function injuryComparison({t},source){
 const total=265, lower=106
 // Each row holds 53 patients so the two groups share a common scale.
 function group(n,label){
  const rows=n/53
  const grid=Array.from({length:n},(_,i)=>`<circle cx="${i%53*10+5}" cy="${Math.floor(i/53)*10+5}" r="3.85"/>`).join('')
  return `<div class="pb-coding">
   <div><strong>${100*n/total}%</strong><span><b>${label}</b>${n} ${t('patients','pacientes')}</span></div>
   <svg aria-hidden="true" viewBox="0 0 530 ${rows*10}" fill="currentColor">${grid}</svg>
  </div>`
 }
 return `<figure class="pb-panel pb-harris" id="trauma">
  <h3>${t('How did police classify 265 serious injuries?','¿Cómo clasificó la policía 265 lesiones graves?')}</h3>
  <p>${t('Each dot represents one Harris County patient whose hospital record showed a serious injury. The colors show how police classified each injury.','Cada punto representa a un paciente del condado de Harris cuyo expediente médico indicó una lesión grave. Los colores muestran cómo clasificó la policía cada lesión.')}</p>
  ${group(lower,t('Minor or possible injury','Lesión leve o posible'))}
  ${group(total-lower,t('Suspected serious injury','Posible lesión grave'))}
  <figcaption>${t('Researchers matched hospital records (MAIS 3 or higher) to police reports (codes A, B or C). The 40% figure cannot tell us how many injuries on Maple were serious.','Los investigadores vincularon expedientes médicos (MAIS de 3 o más) con informes policiales (códigos A, B o C). El 40% no permite calcular cuántas lesiones fueron graves en Maple.')}
  ${source(20,t('Texas A&M Transportation Institute · p. 16','Instituto de Transporte de Texas A&M · pág. 16'))}</figcaption>
 </figure>`
}
function meeting({es,t,escape}){
 const gallery=photos.map(([date,name],id)=>({date,name,id}))
  .filter(({name})=>name==='Uptown / Oak Lawn'||name==='Maple Lawn')
 const first=gallery.find(({name})=>name==='Maple Lawn')
 const count=gallery.length
 return `<figure id="meetings" class="pb-photos">
 <div class="pb-photo"><img loading="lazy" width="840" height="472" src="${media}meeting-${first.id}.webp" alt="${t('Neighbors gathering at Celestial Beerworks for the Maple Lawn conversation','Vecinos en la conversación de Maple Lawn en Celestial Beerworks')}"></div>
 <figcaption><h3>${t('A conversation at a neighborhood table','Una conversación entre vecinos')}</h3><p>${t(`On November 18, neighbors met at Celestial Beerworks for our Maple Lawn conversation. Browse ${count} photos from our Uptown / Oak Lawn and Maple Lawn meetings.`,`El 18 de noviembre nos reunimos en Celestial Beerworks para conversar sobre Maple Lawn. Explora ${count} fotos de nuestras reuniones de Uptown / Oak Lawn y Maple Lawn.`)}</p>
 <div class="pb-gallery" hidden><label>${t('Choose a photograph','Elige una foto')}<select>${gallery.map(({date,name,id},i)=>`<option value="${id}" data-photo="${id}" ${id===first.id?'selected':''}>${i+1} · ${escape(name)} · ${format(es,date)}</option>`).join('')}</select></label>
 <div class="choices"><button data-step="-1">← ${t('Previous','Anterior')}</button><button data-step="1">${t('Next','Siguiente')} →</button></div></div></figcaption></figure>`
}
// Film seconds identify the source frames. The cue boundaries keep each
// still next to the narration, and one album lets readers compare all five.
function trafficWaves(options,through){
 const {t}=options
 const frames=[
  [1432,1420,'Maple at Hawthorne, looking northwest toward Kings Road on Thursday, November 19, 2026, just after 5 p.m.','Maple y Hawthorne, mirando al noroeste hacia Kings Road el jueves 19 de noviembre de 2026, poco después de las 5 p. m.'],
  [1451,1445,'The inset shows two lanes of cars waiting at Kings Road. The stretch of Maple in front of them is nearly empty.','El recuadro muestra dos filas de autos que esperan en Kings Road. El tramo de Maple que tienen por delante está casi vacío.'],
  [1462,1461,'After the light changes, the first cars reach Hawthorne while others are still leaving Kings Road.','Cuando cambia la luz, los primeros autos llegan a Hawthorne mientras otros siguen saliendo de Kings Road.'],
  [1472,1469,'We timed 85 southbound vehicles over about 94 feet at Hawthorne. Their estimated median speed was 26 mph. We excluded time spent waiting at Kings Road.','Medimos cuánto tardaron 85 vehículos en recorrer unos 94 pies hacia el sur en Hawthorne. La velocidad mediana estimada fue de 26 mph. Excluimos el tiempo de espera en Kings Road.'],
  [1480,1475,'The blue outline marks the gap in southbound traffic after the wave passes Hawthorne.','El contorno azul marca el espacio que queda en los carriles hacia el sur después de que pasa el grupo de autos por Hawthorne.']
 ]
 return `<div id="wave" data-album>
 ${frames.map(([next,sec,en,es])=>{
  const caption=t(en,es)
  return `${through(next)}
   <figure class="pb-frame">${photoLink(options,'pushback/wave-'+sec,caption,1600,900)}
    <figcaption><b>${clock(sec)}</b> · ${caption}</figcaption>
   </figure>`
 }).join('')}
 </div>`
}
function countLanes({t}){
 return `<figure class="pb-panel pb-count">
 <h3>${t('One proposal, three ways to count','Una propuesta, tres formas de contar')}</h3>
 <p>${t('Choose what to count. The pavement stays the same.','Elige qué contar. La calle conserva el mismo ancho.')}</p>
 <div class="choices" hidden>${[[5,t('All lanes','Todos')],[3,t('Motor vehicles','Vehículos de motor')],[2,t('Through traffic','Tráfico de paso')]].map(([n,label])=>`<button data-count="${n}" aria-pressed="${n===5}">${label}</button>`).join('')}</div>
 <div class="pb-lanes">${[[5,'↓',t('Bike','Bici')],[2,'↓',t('Through','De paso')],[3,'↳ ↰',t('Turns','Giros')],[2,'↑',t('Through','De paso')],[5,'↑',t('Bike','Bici')]].map(([type,symbol,name])=>`<div data-kind="${type}"><b aria-hidden="true">${symbol}</b>${name}</div>`).join('')}</div>
 <p class="pb-readout" role="status">${t('5 lanes · Two bike lanes, two through lanes and one shared turn lane.','5 carriles · Dos ciclovías, dos carriles de paso y uno compartido para giros.')}</p>
 </figure>`
}
function driveway({t},source){
 return `<figure class="pb-panel pb-driveway">
 <h3>${t('Can southbound customers turn left at 4114 Maple?','¿Pueden girar a la izquierda los clientes que vienen hacia el sur?')}</h3>
 <p>${t('Follow Maple from Knight Street toward Throckmorton, from right to left. Switch plans to see where a car could wait.','Sigue Maple de Knight a Throckmorton, de derecha a izquierda. Cambia de plano para ver dónde podría esperar un auto.')}</p>
 <div class="choices" hidden><button data-turn="0" aria-pressed="true">${t('City plan · 2024','Plano municipal · 2024')}</button><button data-turn="1" aria-pressed="false">${t('Shorter median · Our concept','Camellón más corto · Nuestra idea')}</button></div>
 <div class="pb-turn">
 <img width="1600" height="900" loading="lazy" src="${media}city.webp" alt="${t('The median at Knight leaves no separate southbound turn lane for Sunshine Cleaners.','El camellón de Knight no deja un carril de giro al sur para Sunshine Cleaners.')}">
 <img class="pb-revision" loading="lazy" src="${media}lanes.webp" alt="">
 <svg viewBox="0 0 800 450" aria-hidden="true" class="pb-revision"><g stroke="var(--ink)" stroke-width="12"><path id="pb-turn-path" pathLength="1" d="M709 216 L565 223 Q511 226 462 242 T300 259 H247 Q174 259 174 327 V355" fill="none"/></g><use href="#pb-turn-path" stroke="var(--gold)" stroke-width="6"/>
 <path d="M160 344L174 370L188 344Z" fill="var(--gold)" stroke="var(--ink)" stroke-width="4"/></svg>
 <b>Knight St</b><b>Sunshine Cleaners</b>
 </div><p class="pb-turn-note" role="status">${t('The raised median serves a northbound turn into Knight. There is no dedicated southbound turn lane for the cleaner’s driveway.','El camellón permite girar a Knight en sentido norte. No hay un carril exclusivo para girar hacia la tintorería en sentido sur.')}</p>
 <figcaption>${t('Our sketch allows 90 feet to enter and 80 feet to wait. The farther driveway is about 251 feet from the crosswalk. The nearer one is only 123 feet away. The bike buffer disappears at the tightest point. This idea would need an engineering review.','Nuestro esquema reserva 90 pies para entrar y 80 para esperar. La entrada más lejana queda a unos 251 pies del cruce. La más cercana está a solo 123 pies. En el punto más estrecho se pierde la separación de la ciclovía. La idea requiere evaluación técnica.')} ${source(25,t('Original Dallas plan','Plano original de Dallas'))}</figcaption></figure>`
}
function neighborhoodMap({t},source,jacobView){
 const cam=jacobView?camera(780,527,300,201,.143):camera(1200,490,438,229,.265,138.65)
 const [w,h]=jacobView?[780,527]:[1200,490]
 const nearby=lines=>cam.lines(lines.filter(line=>line.some(point=>{
  const [x,y]=cam.point(point)
  return x>=-60&&x<=w+60&&y>=-70&&y<=h+70
 })))
 const road=cam.lines(roads.maple)
 const layer=key=>nearby(jacobView&&uptown[key]?roads[key].concat(uptown[key]):roads[key])
 const streets=`<path fill="var(--map-park)" d="${layer('parks')}"/><g fill="none"><path d="${layer('roads')}" stroke="var(--map-local)" stroke-width="2"/><path d="${layer('major')}" stroke="var(--map-major)" stroke-width="${jacobView?3:6}"/></g>`
 const heading=jacobView?t('Two destinations in the same area','Dos destinos en la misma zona'):t('Six approaches to Maple','Seis accesos a Maple')
 const mark=([x,y],a,b,name,color='var(--ink)')=>{
  const width=name.length*11.8+28
  return `<g class="pb-pin"><path stroke="${color}" stroke-width="2" d="M${x} ${y} L${a} ${b}"/><circle cx="${x}" cy="${y}" fill="${color}" r="6"/><rect x="${a-width/2}" y="${b-22}" width="${width}" height="44" rx="3" fill="${color}"/><text x="${a}" y="${b+7}" fill="var(--white)">${name}</text></g>`
 }
 let highlights='',labels=''
 if(jacobView){
  const [hospital,[x,y]]=jacob.map(cam.point)
  labels=`<circle class="pb-area" cx="${x}" cy="${y}" r="61" fill="var(--route-wash)" stroke="var(--blue)" stroke-width="3"/>${mark(hospital,150,119,'Parkland Hospital')}${mark([x-43,y-43],508,344,t('State Thomas area','Zona de State Thomas'),'var(--blue)')}`
 }else{
  const positions=[[1071,343],[841,108],[674,363],[509,124],[309,350],[126,145]]
  crossings.forEach(([name,point],i)=>{
   const geometry=name==='Wycliff Ave'?wycliff:name==='Medical District Dr'?medical:roads.names[name]
   highlights+=`<path d="${nearby(geometry)}" fill="none" stroke="var(--map-connector)" stroke-width="5"/>`
   labels+=mark(cam.point(point),...positions[i],name)
  })
 }
 const svg=cam.frame(heading,`${streets}<g class="pb-connect">${highlights}</g><g fill="none"><path d="${road}" stroke="var(--ink)" stroke-width="13"/><path d="${road}" stroke="var(--gold)" stroke-width="8"/></g>
 ${cam.roadLabel('Maple Ave',jacobView?[324,226]:[412,231])}${labels}`)
 return `<figure class="pb-geography" data-reveal><h3>${heading}</h3>
 <div class="pb-scroll" tabindex="0" role="region" aria-label="${heading}">${svg}</div>
 <figcaption>${jacobView?t('The circle marks the State Thomas neighborhood. We know the general area of both destinations. Jacob’s routes and the time he spent on Maple are unknown.','El círculo marca el barrio de State Thomas. Conocemos la zona de los dos destinos. Desconocemos las rutas de Jacob y el tiempo que pasó en Maple.'):t('Each green street carries traffic to or from Maple. A delay on any of them can affect the whole trip.','Cada calle verde lleva tráfico hacia o desde Maple. Una demora en cualquiera de ellas puede afectar todo el viaje.')} ${source(32,'© OpenStreetMap')}</figcaption></figure>`
}
function eveningMap({t}){
 // The route artwork was drawn in a 1920 × 1080 frame. Use its original projection
 // with the same registered Dallas aerial as Chapter 2, leaving the labels as text.
 const [x,y,k,angle]=satellite,side=10400*k
 const names=[[583,181],[1457,577],[593,671]]
 const title=t('Evening routes to Sunshine Cleaners','Viajes de la tarde a Sunshine Cleaners')
 const lines=sunshine.map((r,i)=>{
  const [a,b]=names[i],[u,v]=r.points[0][0]
  const path=r.points.flat().map(pt=>pt.join(',')).join(' ')
  return `<g data-line="${i}" class="${i===1?'selected':''}">
  <polyline points="${path}" fill="none" stroke="var(--route-ink)" stroke-width="36"/>
  ${r.points.map((pts,j)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" pathLength="1" stroke="${j?'var(--route-maple)':'var(--panel)'}" stroke-width="21"/>`).join('')}
  <path d="M${a} ${b}L${u} ${v}" stroke="var(--panel)" stroke-width="5"/>
  <circle cx="${u}" cy="${v}" r="23" fill="var(--route-car)" stroke="var(--route-ink)" stroke-width="7"/>
  <rect x="${a-207}" y="${b-47}" width="414" height="94" fill="var(--route-paper)"/>
  <text x="${a}" y="${b+15}">${r.name}</text>
  <polyline class="pb-trace" fill="none" stroke="none" points="${path}"/>
  </g>`
 }).join('')
 return `<div class="pb-trip-map" data-reveal><svg viewBox="210 12 1510 1050" role="img" aria-label="${title}">
 <image href="/maple/media/neighborhood/area.webp" transform="translate(${x} ${y}) rotate(${angle})" x="${-side/2}" y="${-side/2}" width="${side}" height="${side}"/>
 <defs><radialGradient id="pb-wash"><stop offset="0" stop-color="var(--route-label)" stop-opacity=".31"/><stop offset="1" stop-color="var(--route-label)" stop-opacity=".76"/></radialGradient></defs>
 <rect width="1920" height="1080" fill="url(#pb-wash)"/>
 <g transform="translate(1573 162)" fill="var(--white)"><text y="-54" fill="var(--white)">N</text><path transform="rotate(65)" d="M0-64L26 30L0 14L-26 30Z"/></g>
 <g class="pb-lines">${lines}</g>
 <path d="M1005 784L896 512" stroke="var(--white)" stroke-width="5"/>
 <rect x="420" y="386" width="512" height="135" fill="var(--route-ink)"/>
 <text x="676" y="443" fill="var(--white)">Sunshine Cleaners</text><text x="676" y="492" fill="var(--white)" font-size="37">4114 Maple Ave</text>
 <circle cx="1005" cy="784" r="24" fill="var(--route-ink)" stroke="var(--panel)" stroke-width="9"/>
 <g class="pb-car" visibility="hidden"><rect x="-44" y="-24" rx="12" width="88" height="48" fill="var(--route-car)" stroke="var(--route-ink)" stroke-width="6"/><path fill="var(--route-ink)" d="M11-17H24L28 0L24 17H11ZM-21-17H-12V17H-21Z"/></g>
 </svg></div>
 <div class="pb-key"><span><i class="pb-approach"></i>${t('Other streets','Otras calles')}</span><span><i></i>Maple Ave</span></div>`
}

function sunRoutes({t},source){
 return `<figure id="cleaners" class="pb-panel pb-sun">
 <h3>${t('Which street takes the most time?','¿En qué calle se pasa más tiempo?')}</h3><p>${t('Choose a starting point to trace the evening trip to Sunshine Cleaners. The red stretch is on Maple. Choose the same point again to replay.','Elige un punto de partida para seguir el viaje de la tarde a Sunshine Cleaners. El tramo rojo está en Maple. Vuelve a elegir el mismo punto para repetir.')}</p>
 <div class="choices" hidden>${sunshine.map((r,i)=>`<button data-trip="${i}" aria-pressed="${i===1}">${r.name}</button>`).join('')}</div>
 ${eveningMap({t})}
 <div class="pb-journeys">${sunshine.map(({name,origin,parts:[off,on]},i)=>`<div data-journey="${i}" class="${i===1?'selected':''}"><b>${name} · ${clock(off+on)}</b><small>${origin}</small><div><span style="flex:${off}">${clock(off)}</span><span style="flex:${on}">${clock(on)}</span></div></div>`).join('')}</div>
 <p class="pb-legend">${t('Green · Other streets &nbsp; / &nbsp; Red · Maple &nbsp; / &nbsp; Minutes and seconds','Verde · Otras calles &nbsp; / &nbsp; Rojo · Maple &nbsp; / &nbsp; Minutos y segundos')}</p>
 <figcaption>${t('Estimated evening driving time before turning into the lot, rounded to five seconds per segment. Routes from OSRM.','Tiempo estimado de la tarde antes de entrar al estacionamiento, redondeado a cinco segundos por tramo. Rutas de OSRM.')} ${source(42,t('TxDOT 2024 speeds','Velocidades de TxDOT de 2024'))} · ${source(32,'© OpenStreetMap')} · ${source(33,'Esri, Vantor, Earthstar Geographics')} · ${t('Aerial retrieved December 18, 2026','Imagen consultada el 18 de diciembre de 2026')}</figcaption></figure>`
}
function paired({t}){
 // Allocate the rounded 100-dot illustration by largest remainder, retaining the exact cohort totals below.
 const bins=[2,3].map(column=>{
  const groups=Array(7).fill(0)
  for(const row of evening)groups[Math.min(6,Math.max(0,Math.floor((Number(row[column])-300)/30)))]++
  const values=groups.map(n=>100*n/evening.length)
  const rounded=values.map(Math.floor)
  values.map((v,j)=>[v-rounded[j],j]).sort((a,b)=>b[0]-a[0]).slice(0,100-rounded.reduce((s,v)=>s+v,0)).forEach(([,j])=>rounded[j]++)
  return {rounded,long:groups[6]}
 })
 return `<figure class="pb-panel pb-matched tr-exhibit"><h3>${t('Follow the eight-minute column','Sigue la columna de ocho minutos')}</h3>
 <p>${t('Switch layouts. Each dot represents one trip per 100. Red dots took eight minutes or longer.','Cambia de diseño. Cada punto representa un viaje de cada 100. En rojo aparecen los que duraron al menos ocho minutos.')}</p>
 <div class="choices" hidden>${bins.map(({rounded},i)=>`<button data-buckets="${rounded.join(',')}" aria-pressed="${!i}">${i?t('Three lanes','Tres carriles'):t('Four lanes','Cuatro carriles')}</button>`).join('')}</div>
 <div class="tr-dots" aria-hidden="true" hidden>${'<span></span>'.repeat(100)}</div><div class="tr-dot-values" hidden></div>
 <div class="tr-dot-thresholds" hidden>${['&lt; 5:30','5:30–6:00','6:00–6:30','6:30–7:00','7:00–7:30','7:30–8:00','≥ 8:00'].map(x=>`<span>${x.replace('–','–<wbr>')}</span>`).join('')}</div>
 <p class="pb-readout" role="status">${t(`At least eight minutes · ${bins[0].long} of 949 trips on four lanes, ${bins[1].long} on three.`,`Al menos ocho minutos · ${bins[0].long} de 949 viajes con cuatro carriles y ${bins[1].long} con tres.`)}</p>
 <figcaption>${t('This comparison uses 949 matched evening trips per layout. Earlier we compared time of day using a separate sample of 587 midday and 876 evening trips. That’s why the four-lane baseline changes.','Aquí comparamos 949 viajes emparejados por diseño. Antes comparamos horarios con otra muestra de 587 viajes al mediodía y 876 por la tarde. Por eso cambia la referencia de cuatro carriles.')}</figcaption></figure>`
}
export function pushback(options){
 const {t,es,base,escape}=options
 const stops=[
  ['voices',865,t('Outreach','Avisos'),t('Who heard about the plan?','¿Quién se enteró del plan?')],
  ['records',938,t('Crash records','Choques'),t('Which crashes did they count?','¿Qué choques se contaron?')],
  ['lanes',1056,t('Lane count','Carriles'),t('Two lanes, three lanes or five?','¿Dos, tres o cinco carriles?')],
  ['s3',1165,t('Left turns','Giros'),t('The exception at Sunshine Cleaners','La excepción en Sunshine Cleaners')],
  ['school',1215,t('Pickup','Escuela'),t('Where does the school line go?','¿Dónde se forma la fila de la escuela?')],
  ['s1',1351,t('Capacity','Capacidad'),t('Does a line at a light mean the street is full?','¿Una fila en el semáforo significa que la calle está llena?')],
  ['times',1513,t('Rush hour','Hora pico'),t('How much longer does the drive take?','¿Cuánto más dura el viaje?')],
  ['lunch',1646,t('Lunch trips','Almuerzo'),t('How much of the trip is on Maple?','¿Qué parte del viaje se hace por Maple?')],
  ['forecast',1701,t('Delay','Demora'),t('What changes with three lanes?','¿Qué cambia con tres carriles?')]
 ]
 const {nav,index,through,source,slug,documents}=chapterReader(options,4,stops)
 const part=id=>`<section class="course-part" id="${id}"><h2>${stops.find(s=>s[0]===id)[3]}</h2>`
 const traffic=(key,copy)=>`<div data-traffic="${key}" class="pb-module"><p>${copy} <a href="${base}downloads/#file-${{pickup:7,capacity:9,drive:11}[key]}">${t('Get the data','Consultar los datos')} →</a></p></div>`
 const refs=items=>`<p class="pb-links">${items.map(([i,name])=>source(i,name)).join(' · ')}</p>`
 const trio=()=>`<ol class="pb-questions">${[['s1',t('How busy is Maple now?','¿Cuánto tráfico hay ahora?')],['forecast',t('How much time would three lanes add?','¿Cuánto tiempo añadirían tres carriles?')],['choice',t('When would customers go elsewhere?','¿Cuándo irían los clientes a otro lugar?')]].map(([id,name])=>`<li><a href="#${id}">${name} ↓</a></li>`).join('')}</ol>`
 const html=`<article class="course pb">${nav}
 <p class="course-guide">${t('Choose a topic or read in order. Select a film still to enlarge it and compare frames.','Elige un tema o lee en orden. Selecciona un fotograma para ampliarlo y compararlo con los demás.')}</p>
 ${part('voices')}
 <div class="course-split"><div>${through(905)}${refs([[1,'NBC 5'],[2,'WFAA'],[4,'The Shipp Channel']])}</div>
 <figure class="pb-flyer" data-album>${photoLink(options,'pushback/window',t('A flyer for a Maple Avenue walkability conversation taped inside a storefront window.','Una invitación a conversar sobre caminar por Maple Avenue pegada en el escaparate de una tienda.'),840,473)}<figcaption>${t('Our walkability flyer on Maple, photographed November 15, 2026. A notice in a window tells us where we posted it. It can’t tell us who saw it.','Nuestro volante sobre la caminabilidad de Maple, fotografiado el 15 de noviembre de 2026. Sabemos dónde lo colocamos. No podemos saber quién lo vio.')}</figcaption></figure></div>
 ${through(938)}${meeting(options)}
 ${documents('meeting','notice')}
 </section>
 ${part('records')}
 ${through(976)}
 <figure class="pb-panel pb-months" data-reveal><h3>${t('January 2019 through October 2023','De enero de 2019 a octubre de 2023')}</h3>
 <div>${Array.from({length:5},(_,year)=>`<div><b>${2019+year}</b><span>${Array.from({length:12},(_,month)=>`<i class="${year===4&&month>=10?'open':''}" style="--i:${year*12+month}"></i>`).join('')}</span></div>`).join('')}</div>
 <figcaption>${t('Each square represents one month. We used this 58-month window to compare injury crashes. The timeline below uses full five-year periods to count deaths.','Cada cuadro representa un mes. Usamos estos 58 meses para comparar choques con lesiones. La gráfica siguiente usa períodos completos de cinco años para contar las muertes.')} ${source(5,'The Shipp Channel')}</figcaption></figure>
 ${through(1013)}${timeline(options,source)}
 <span id="injuries" aria-hidden="true"></span>${through(1036)}
 

 ${through(1056)}
 ${injuryComparison(options,source)}
 ${documents('injury')}
 </section>
 ${part('lanes')}${through(1085)}${countLanes(options)}
 ${documents('lanes','center')}
 <h3 class="pb-sub" id="coverage">${t('How the news described the proposal','Cómo se describió el plan en las noticias')}</h3>
 ${through(1136)}
 <figure class="pb-panel pb-copy" data-reveal><h3>${t('Words in the coverage we reviewed','Expresiones en la cobertura que revisamos')}</h3>
 ${[[11,t('Two lanes','Dos carriles')],[3,t('Cut in half','Reducir a la mitad')],[2,t('Center turn lane','Carril central de giro')],[0,t('Three lanes','Tres carriles')]].map(([n,label])=>`<div><b>${label}</b><span><i style="width:${100*n/11}%"></i></span><strong>${n}</strong></div>`).join('')}
 <figcaption>${t('We tallied mentions across the longer selection of 23 news and YouTube excerpts. A clip can use more than one phrase. These counts describe the language in those clips, not the number of outlets or merchants.','Contamos las menciones en la selección ampliada de 23 fragmentos de noticias y YouTube. Un fragmento puede usar varias expresiones. Las cifras describen el lenguaje utilizado, no el número de medios ni de comerciantes.')}</figcaption>
 ${refs([[1,'NBC 5'],[2,'WFAA'],[7,'FOX 4'],[4,'The Shipp Channel']])}</figure>
 ${through(1165)}</section>
 ${part('s3')}${through(1193)}${driveway(options,source)}${through(1215)}</section>
 ${part('school')}${through(1247)}
 <div class="pb-split"><div><b>230</b> Obadiah Knight Elementary ${source(43,t('students','estudiantes'))}</div><div><b>366</b> Montessori Academy at Onésimo Hernández ${source(45,t('students','estudiantes'))}</div></div>
 <p class="pb-foot">${t('Dallas ISD enrollment on December 18, 2026. We modeled 38 Knight pickup cars and 104 Montessori cars. The student counts alone don’t tell us how many cars arrive.','Matrícula de Dallas ISD al 18 de diciembre de 2026. Simulamos 38 autos de Knight y 104 de Montessori. La matrícula por sí sola no indica cuántos autos llegan.')}</p>
 ${refs([[76,t('Dallas ISD · Arrival and dismissal, p. 52','Dallas ISD · Entrada y salida, pág. 52')]])}
 ${through(1282)}
 <figure class="pb-panel pb-copy" id="replay" data-reveal><h3>${t('Time the pickup line reached Maple','Tiempo con fila de recogida en Maple')}</h3>
 ${replay.map((r,i)=>`<div><b>${i?t('Montessori only','Solo Montessori'):t('Both schools','Ambas escuelas')}</b><span><i style="width:${+r[3]/replay[0][3]*100}%"></i></span><strong>${(+r[3]).toFixed(1)} min</strong></div>`).join('')}
 <p>${t('One four-lane run, adding up separate intervals. The film uses school-only run 54. The later corridor model gives 20.9 minutes with both schools in run 54. The comparison below shows the middle result of five runs.','Una simulación de cuatro carriles que suma intervalos separados. La película usa la prueba 54 del modelo escolar. En la prueba 54 del modelo posterior del corredor son 20.9 minutos con ambas escuelas. Abajo mostramos la mediana de cinco pruebas.')}</p>
 <figcaption><a href="/maple/data/traffic-replay.csv" download>${t('Film data','Datos de la película')} (CSV)</a> · ${source(44,t('Dallas ISD campus project','Proyecto del campus de Dallas ISD'))}</figcaption></figure>
 ${through(1299)}
 <div id="merge">${pickupLoop(t,true,true)}</div>
 ${pickupComparison(t,escape).chart(base+'pickup/')}
 <h3 class="pb-sub" id="customers">${t('Would customers stop coming?','¿Dejarían de venir los clientes?')}</h3>
 ${through(1351)}${refs([[7,'FOX 4 · Avila’s'],[2,'WFAA · Sunshine Cleaners']])}${documents('business')}</section>
 ${part('s1')}${through(1375)}${trio()}${through(1423)}
 <p class="pb-help">${t('Select an approach, then compare Noon with Peak. The graph shows demand as a share of modeled capacity.','Elige un acceso y compara el mediodía con la hora de máxima demanda. La gráfica muestra la demanda como porcentaje de la capacidad simulada.')}</p>
 ${traffic('capacity',t('Explore the 24-hour capacity chart.','Explora la gráfica de capacidad de 24 horas.'))}
 ${refs([[38,t('Tuesday traffic counts · Old Parkland East study, p. 37','Conteos del martes · Estudio de Old Parkland East, pág. 37')]])}
 ${trafficWaves(options,through)}
 ${through(1513)}</section>
 ${part('times')}${through(1540)}
 <div class="pb-split pb-equation"><div><b>6:47</b>${t('Evening · 876 trips','Tarde · 876 viajes')}</div><span>−</span><div><b>6:34</b>${t('Midday · 587 trips','Mediodía · 587 viajes')}</div><div class="pb-difference"><span>=</span><div><b>+13</b>${t('seconds','segundos')}</div></div></div>
 ${through(1570)}
 <div data-slot="rush"><p>${t('On four lanes, 5 of 587 midday trips and 23 of 876 evening trips reached eight minutes.','Con cuatro carriles, 5 de 587 viajes al mediodía y 23 de 876 por la tarde duraron al menos ocho minutos.')}</p></div>
 ${through(1601)}
 <h3 id="s2" class="pb-sub">${t('Jacob’s two afternoons','Las dos tardes de Jacob')}</h3>
 ${through(1630)}${neighborhoodMap(options,source,true)}
 <figure class="pb-panel pb-copy" data-reveal><h3>${t('From Parkland · A difference of 6:57','Desde Parkland · Una diferencia de 6:57')}</h3>
 ${[[833,t('Monday · 2:40 p.m.','Lunes · 2:40 p. m.')],[1250,t('Tuesday · 5 p.m.','Martes · 5 p. m.')]].map(([n,name])=>`<div><b>${name}</b><span><i style="width:${n/1250*100}%"></i></span><strong>${clock(n)}</strong></div>`).join('')}
 <p>${t('Monday ended at home. Tuesday ended at an appointment in the same area. Jacob timed each entire drive. We don’t know how long he spent on Maple or exiting the garage.','El lunes terminó en casa. El martes terminó en una cita en la misma zona. Jacob midió los viajes completos. No sabemos cuánto tiempo pasó en Maple ni saliendo del estacionamiento.')}</p>
 <figcaption>${t('His trips to Parkland both began at 5:40 a.m. Monday took 12:20 and Tuesday took 11:40. Times are minutes and seconds.','Salió hacia Parkland a las 5:40 a. m. ambos días. Tardó 12:20 el lunes y 11:40 el martes. Tiempos en minutos y segundos.')}</figcaption></figure>
 ${through(1646)}</section>
 ${part('lunch')}${through(1652)}
 
 ${through(1667)}
 <p class="pb-help">${t('Choose Map to see each route or Bars to compare the distances traveled on Maple in red. With the rounded downtown distances, 2.7 of 3.2 miles are off Maple, or 84.4%. The film’s “more than 85%” is too precise for all three trips.','Elige Mapa para ver las rutas o Barras para comparar en rojo las distancias recorridas en Maple. Con las distancias redondeadas del centro, 2.7 de 3.2 millas se recorren fuera de Maple, el 84.4 %. La frase «más del 85 %» es demasiado precisa para los tres viajes.')}</p>
 ${traffic('drive',t('Compare the three approaches to Avila’s.','Compara las tres rutas a Avila’s.'))}
 ${through(1690)}${sunRoutes(options,source)}${through(1701)}${neighborhoodMap(options,source,false)}</section>
 ${part('forecast')}${through(1733)}
 <aside class="pb-note"><strong>${t('Two minutes · A 2045 forecast','Dos minutos · Proyección para 2045')}</strong>
 <p>${t('Dallas projected a maximum increase during the busiest morning and evening hours. That projection doesn’t set a limit on any one customer’s trip.','Dallas proyectó un aumento máximo durante las horas de mayor demanda de la mañana y la tarde. Esa proyección no fija un límite para el viaje de cada cliente.')}</p>
 <a href="${escape(options.sources[27][2].split('#')[0])}#page=9">${t('City FAQ · Question 4','Preguntas municipales · Pregunta 4')} ↗</a></aside>
 ${documents('delay','rerouting')}
 ${through(1751)}
 <div id="delay" class="pb-split pb-equation"><div><b>7:44</b>${t('Three lanes · average','Tres carriles · promedio')}</div><span>−</span><div><b>6:46</b>${t('Four lanes · average','Cuatro carriles · promedio')}</div><div class="pb-difference"><span>=</span><div><b>+58</b>${t('seconds','segundos')}</div></div></div>
 <p class="pb-foot">${t('We held traffic demand fixed from 5:15 to 6:15 p.m. for the full 2.42 miles toward Oak Lawn.','Mantuvimos fija la demanda de 5:15 a 6:15 p. m. en las 2.42 millas hacia Oak Lawn.')}</p>
 ${through(1761)}${paired(options)}${through(1784)}
 <div data-slot="layouts"></div>
 <h3 class="pb-sub" id="choice">${t('How much time is left for lunch?','¿Cuánto tiempo queda para almorzar?')}</h3>
 ${through(1812)}
 <a class="pb-avila" href="/maple/media/avila-downtown-restaurants.webp"><img loading="lazy" width="1920" height="1080" src="/maple/media/avila-downtown-restaurants.webp" alt="${t('Downtown Dallas to Avila’s via Maple Avenue. The estimated round trip takes 17–36 minutes. Restaurant icons along the route are illustrative.','Del centro de Dallas a Avila’s por Maple Avenue. El viaje de ida y vuelta se estima en 17–36 minutos. Los íconos de restaurantes en la ruta son ilustrativos.')}"></a>
 ${through()}</section></article>`
 for(const [id,time,en,sp] of [['merge',1282,'School pickup lane comparison','Comparación de carriles a la salida escolar'],['wave',1423,'Traffic waves at Kings Road and Hawthorne','Oleadas de tráfico en Kings Road y Hawthorne'],['s2',1601,'Jacob’s weekday commute','Viajes de Jacob'],['cleaners',1667,'Drive to Sunshine Cleaners','Viaje a Sunshine Cleaners'],['choice',1804,'Lunch in one hour','Almuerzo en una hora']])index.push(['page',t(en,sp),base+slug+'/#'+id,options.time(time)])
 return {html,index}
}
