import {chapterReader} from './chapter-reader.mjs'
import {driveLocator} from './drive-locator.mjs'
import {greenvilleChange} from './greenville-change.mjs'
import {worthScenes} from './worth-scenes.mjs'
import {neighborhoodMaps} from './neighborhood-maps.mjs'
import {rollPlan} from './roll-plan.mjs'
import {actionContent} from './extras.mjs'

function funding(t,source){
 const streets=[
  ['Maple Avenue','Mockingbird Lane','Dallas North Tollway'],
  ['Ferguson Road','I-30','I-635'],
  ['Lake June Road','US 175','Chayenne Road'],
  ['Saint Augustine Road','Military Parkway','US 175'],
  ['Camp Wisdom Road','Cockrell Hill Road','I-35E']
 ]
 return `<figure class="wd-grant wd-plate" id="funding">
 <h3>${t('What did Dallas secure?','¿Qué fondos consiguió Dallas?')}</h3>
 <div class="wd-funds">
 <div><strong>$9.24${t(' million',' millones')}</strong><b>${t('shared across five corridors','para cinco corredores en total')}</b></div>
 <ol><li><b>${t('September 5, 2024','5 de septiembre de 2024')}</b>
 ${t('The U.S. Department of Transportation announced the grant for planning, design and construction.','El Departamento de Transporte de EE. UU. anunció la subvención para planificación, diseño y construcción.')} ${source(63,t('Federal award','Anuncio federal'))}</li>
 <li><b>${t('June 24, 2026','24 de junio de 2026')}</b>
 ${t('Dallas City Council authorized the City to accept it. This is the vote we refer to in the film.','El Concejo de Dallas autorizó a la Ciudad a aceptar los fondos. A esta votación nos referimos en la película.')} ${source(64,t('Resolution 26-1064','Resolución 26-1064'))}</li></ol>
 </div>
 <p>${t('The award leaves three questions open. How much goes to Maple? What will the final street look like? When will construction start?','Quedan tres preguntas abiertas. ¿Cuánto le toca a Maple? ¿Cómo será el diseño final? ¿Cuándo comenzarán las obras?')}</p>
 <details><summary>${t('Which five corridors?','¿Cuáles son los cinco corredores?')}</summary>
 <ul>${streets.map(([name,a,b])=>`<li><b>${name}</b> · ${a} – ${b}</li>`).join('')}</ul>
 <p>${t('The City’s grant memo lists the tollway as one end of the Maple project. The April 2024 street plan below goes farther, to Oak Lawn.','El memorando de la Ciudad sobre la subvención fija un extremo del proyecto de Maple en la autopista de peaje. El plano de abril de 2024 que aparece abajo llega más lejos, hasta Oak Lawn.')}</p>
 ${source(62,t('City memo · September 13, 2024, p. 75','Memorando municipal · 13 de septiembre de 2024, pág. 75'))}</details>
 </figure>`
}

// The film's final subtitle cues accompany the credits, after the last narration.
function credits(t,time){
 const cues=[
  [2289.60,'[Piano music continues]','[Continúa la música de piano]'],
  [2309.61,'Good, good.','Bien, bien.'],
  [2310.93,'Enjoying the cooler weather?','¿Qué tal el clima más fresco?'],
  [2313.18,'Nice. Yeah.','Qué bien. Sí.'],
  [2315.96,'Yeah, have a nice Sunday.','Sí, que tenga un buen domingo.'],
  [2317.26,'Thank you.','Gracias.'],
  [2318.36,'[chuckles]','[ríe]'],
  [2319.66,'[Street sounds and piano music]','[Ruido de la calle y música de piano]'],
  [2329.60,'[Music fades out]','[La música se desvanece]']
 ]
 return `<aside class="wd-credits"><h3>${t('During the credits','Durante los créditos')}</h3>
 <p>${t('A sidewalk conversation during our interview with Jacob Marek.','Una conversación en la banqueta durante nuestra entrevista con Jacob Marek.')}</p>
 ${cues.map(([sec,en,es])=>`<p><time datetime="PT${sec}S">${time(Math.floor(sec))}</time> ${t(en,es)}</p>`).join('')}</aside>`
}

export function worth(options){
 const {t,time,base,id}=options
 // Keep the chapter’s original section links in the order of the film.
 const stops=[
  ['s2',1847,'Greenville',t('Two streets with four lanes','Dos avenidas con cuatro carriles')],
  ['traffic',1932,t('Traffic','Tráfico'),t('Would a bottleneck keep people away?','¿Un cuello de botella alejaría a la gente?')],
  ['sunday',2007,t('Sunday','Domingo'),t('A Sunday on each avenue','Un domingo en cada avenida')],
  ['el-rey',2045,'El Rey',t('At the corner of Maple and Hawthorne','En la esquina de Maple y Hawthorne')],
  ['s1',2084,t('Maple’s past','Historia'),t('When Maple had 73 retailers','Cuando Maple tenía 73 comercios')],
  ['revival',2118,t('Revival','Revitalización'),t('What has Dallas already tried?','¿Qué ha intentado Dallas hasta ahora?')],
  ['s3',2169,t('The plan','El plan'),t('Can customers reach the door?','¿Pueden los clientes llegar a la puerta?')],
  ['share',2251,t('Take action','Participa'),t('Start with a trip you make','Piensa en un recorrido que haces')]
 ]
 const {nav,index,source,through}=chapterReader(options,5,stops)
 const {gallery,dialog,portraits,person,clock,census,timeline,cleanup,comparison}=worthScenes(options,source)
 const changes=greenvilleChange(options)
 const part=(i,body)=>`<section class="course-part" id="${stops[i][0]}"><h2>${stops[i][3]}</h2>${body}</section>`
 const pair=(left,right)=>`<div class="wd-split"><div>${left}</div>${right}</div>`
 const filmUrl=id?'https://youtu.be/'+id:'https://dallasurbanists.org'+base+'watch/'
 const html=`<article class="course worth">${nav}
 <p class="course-guide"><b>30:47 – 38:53</b> ${t('Read along with the film or jump to a topic above. Select a time to link to a passage. Use the arrows on photos and documents to enlarge them.','Sigue el texto de la película o elige un tema arriba. Selecciona un minuto para enlazar al pasaje. Usa las flechas en las fotos y documentos para ampliarlos.')}</p>
 ${part(0,`
 ${through(1860)}
 ${driveLocator(options)}
 ${through(1872)}
 ${changes.before}
 ${pair(through(1882),portraits)}
 ${through(1891)}
 ${gallery(['g04','g07'],t('Lower Greenville on Sunday, May 22, 2022. Look at the space between the parked cars and storefronts.','Lower Greenville el domingo 22 de mayo de 2022. Fíjate en el espacio entre los autos estacionados y los negocios.'))}
 ${through(1907)}
 ${changes.after}
 ${through(1914)}
 ${changes.crime}
 ${through(1932)}
 ${changes.development}`)}
 ${part(1,`
 ${pair(through(1942),gallery(['council'],source(50,t('Dallas City Council · January 4, 2012, p. 26','Concejo de Dallas · 4 de enero de 2012, pág. 26'))))}
 ${through(1965)}
 <figure class="wd-quote" data-album>
 <a class="wd-img" data-wd-image href="/maple/media/greenville-change/greenville-before.jpg"><img loading="lazy" width="1200" height="900" src="/maple/media/greenville-change/greenville-before.jpg" alt="${t('Greenville’s four through lanes before reconstruction.','Los cuatro carriles de Greenville antes de las obras.')}"><span aria-hidden="true">⤢</span></a>
 <div><blockquote>${t('“On a regular weekday morning, there’s hundreds, if not thousands of cars going down Greenville.”','«Una mañana normal entre semana, pasan cientos, si no miles, de autos por Greenville».')}</blockquote>
 <p>Avi Adelman · ${source(52,t('KERA, November 10, 2010','KERA, 10 de noviembre de 2010 · traducción nuestra'))}</p>
 <p>${t('Adelman supported the broader project. This was his estimate of morning traffic.','Adelman apoyaba el proyecto en general. Esta era su estimación del tráfico matutino.')}</p></div>
 <figcaption>${t('Greenville before the redesign.','Greenville antes del rediseño.')} ${source(49,'Congress for the New Urbanism')}</figcaption></figure>
 ${through(2002)}
 ${clock}
 ${through(2007)}`)}
 ${part(2,`
 ${through(2013)}
 ${gallery(['g05','g06'],t('Outdoor tables and a crossing on Lower Greenville, Sunday afternoon, May 22, 2022.','Mesas al aire libre y un cruce en Lower Greenville, el domingo 22 de mayo de 2022 por la tarde.'))}
 ${through(2028)}
 ${gallery(['market04','market06','market11','market17'],t('The neighborhood market on Sunday afternoon, June 11, 2023. Select any photo for a closer look at the booths.','El mercado del barrio el domingo 11 de junio de 2023 por la tarde. Amplía cualquier foto para ver los puestos de cerca.'),'wd-market')}
 ${through(2045)}
 ${gallery(['m201','m208'],t('We filmed Maple on Sunday morning, November 22, 2026. We photographed these two storefronts the following Monday. A closed door on Sunday tells us little about vacancies along the whole street.','Filmamos Maple el domingo 22 de noviembre de 2026 por la mañana. Fotografiamos estos dos locales al día siguiente. Una puerta cerrada el domingo dice poco sobre la cantidad de locales vacíos en toda la calle.'))}`)}
 ${part(3,`
 ${pair(through(2055),gallery(['m025'],`4535 Maple Avenue · ${source(47,t('El Rey’s story','La historia de El Rey'))}`))}
 ${pair(through(2064),gallery(['m179'],t('The sign on November 16, 2026 read “10:30 am – 5 pm,” Monday through Saturday, closed Sunday. It records the hours we saw that day.','El 16 de noviembre de 2026 el letrero indicaba de 10:30 a. m. a 5 p. m., de lunes a sábado, cerrado el domingo. Era el horario que vimos ese día.')))}
 ${through(2084)}
 ${gallery(['m019','m023','m101'],t('Maple after dark, from the restaurant sign to the bus stop across the street.','Maple al anochecer, desde el letrero del restaurante hasta la parada de autobús del otro lado de la calle.'))}`)}
 ${part(4,`
 ${through(2099)}
 ${census}
 ${through(2118)}
 ${timeline}`)}
 ${part(5,`
 ${through(2133)}
 ${cleanup}
 ${pair(`<h3>${t('Beyond the storefronts','Más allá de los locales')}</h3>
 <p>${t('At Maple at Med Center, 50 of 249 apartments were set aside as affordable housing.','En Maple at Med Center se reservaron 50 de los 249 departamentos como vivienda asequible.')} ${source(59,t('City TIF report · p. 7','Informe TIF municipal · pág. 7'))}</p>
 <p>${t('In 2012, Dallas Voice reported on increased patrols near Maple and Wycliff.','En 2012, Dallas Voice informó de un aumento de patrullas cerca de Maple y Wycliff.')} ${source(60,'Dallas Voice')}</p>`,gallery(['m024'],t('Decorative streetlights near Hawthorne.','Faroles decorativos cerca de Hawthorne.')))}
 ${through(2137)}
 <div class="wd-merchants">
 <ul><li><a href="https://projects.propublica.org/nonprofits/organizations/751893532" hreflang="en">Maple Avenue Economic Development <b>Corporation</b> ↗</a></li>
 <li>${source(57,'Maple Avenue Economic Development Committee')} · Greater Dallas Hispanic Chamber of Commerce</li>
 <li><a href="https://mapleavemerchants.com/about/" hreflang="en">Maple Avenue <b>Merchants Association</b> ↗</a></li></ul>
 <p>${t('The tower’s plaque names the corporation. The Chamber’s committee and the merchants association were separate groups.','La placa de la torre nombra a la corporación. El comité de la Cámara y la asociación de comerciantes eran grupos distintos.')}</p></div>
 ${gallery(['m022','m148'],t('La Torre de la Amistad and its dedication plaque, dated June 7, 1987.','La Torre de la Amistad y su placa de inauguración del 7 de junio de 1987.'))}
 ${pair(through(2151),`<aside class="wd-medrano">${person('medrano')}<p>${source(58,'Maple · 2008')}<br>${source(50,'Greenville · 2012')}</p></aside>`)}
 ${through(2169)}
 ${comparison}`)}
 ${part(6,`
 ${through(2185)}
 ${neighborhoodMaps(options).crossings()}
 ${pair(through(2199),gallery(['m089'],`${t('Crossing from the bus stop toward El Rey. Jorge Garza describes the crossing he faces in a separate interview.','Cruce desde la parada hacia El Rey. En otra entrevista Jorge Garza describe el cruce que enfrenta.')} ${source(7,'FOX 4 · 2024')}`))}
 ${through(2221)}
 ${funding(t,source)}
 ${through(2251)}
 <p class="wd-plan-intro">${t('Look for a crossing or driveway you use on the City’s April 2024 proposal. What would you keep or change?','Busca un cruce o una entrada que uses en la propuesta municipal de abril de 2024. ¿Qué conservarías o cambiarías?')} ${source(25,t('Original plan','Plano original'))}</p>
 ${rollPlan(options)}`)}
 ${part(7,`
 ${through(2263)}
 <div class="wd-share"><a href="${filmUrl}">${id?t('Watch the film','Ver la película'):t('Open the film preview','Ver el avance')}</a>
 <button hidden class="pill gold" data-wd-share>${id?t('Copy film link','Copiar enlace de la película'):t('Copy preview link','Copiar enlace del avance')}</button>
 <span role="status"></span></div>
 ${through()}
 ${credits(t,time)}
 ${actionContent(options)}`)}
 ${dialog}</article>`
 return {html,index}
}
