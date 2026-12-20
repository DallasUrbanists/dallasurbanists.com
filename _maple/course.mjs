import {chapterMap} from './chapter-map.mjs'
import {reconstructions} from './reconstructions.mjs'

export function course(options){
 const {t,es,base,escape,icon,chapters,time,sources,transcript}=options
 const {scene,viewer,reportNote,playback,reports}=reconstructions(options)
 const [slug,start]=chapters[0], end=chapters[1][1]
 const rows=transcript.filter(row=>row.t>=start&&row.t<end)
 let at=0, lastSpeaker
 // Cut at a film cue, not a row number. Revised captions flow through automatically.
 function through(next=end){
  let out=''
  while(at<rows.length && rows[at].t<next){
   const row=rows[at++], stamp=Math.floor(row.t)
   const speaker=row.speaker!==lastSpeaker?`<strong class="voice">${escape(row.speaker)}</strong>`:''
   lastSpeaker=row.speaker
   out+=`<p id="t${stamp}" class="passage"><a href="#t${stamp}" aria-label="${t('Link to','Enlace a')} ${time(stamp)}"><time datetime="PT${stamp}S">${time(stamp)}</time></a><span>${speaker}<span class="spoken">${escape(t(row.en,row.es))}</span></span></p>`
  }
  return out
 }
 const source=(i,label)=>`<a href="${escape(sources[i][2])}">${escape(label||sources[i][Number(es)])} ↗</a>`
 const path='/maple/media/course/'
 const stops=[
  ['s1',108,t('Lucas Drive','Lucas Drive'),t('Fermín Torres Durán, the Waymo and the Buick SUV','Fermín Torres Durán, el Waymo y la camioneta Buick')],
  ['s2',175,t('Fault','La culpa'),t('Who was at fault?','¿Quién tuvo la culpa?')],
  ['crossings',212,t('Kings & Hawthorne','Kings y Hawthorne'),t('Alvin McCuin, the pickup and the motorcoach','Alvin McCuin, la camioneta y el autobús')],
  ['s3',266,t('Crash map','Mapa de choques'),t('19 deaths on and near Maple','19 muertes en Maple y sus alrededores')],
  ['cost',289,t('Cost','Costos'),t('Who pays for a crash?','¿Quién paga por un choque?')],
  ['shops',308,t('Storefronts','Comercios'),t('Walking to local businesses','Ir a pie a los negocios locales')],
  ['fermin',361,t('Fermín','Fermín'),t('Remembering Fermín Torres Durán','En memoria de Fermín Torres Durán')]
 ]
 const index=stops.map(([id,sec,name,desc])=>['page',desc,base+slug+'/#'+id,name+' '+time(sec)])
 for(const [key,[num]] of Object.entries(reports)){
  const v=options.videos.find(row=>row[0]===key)
  index.push(['page',t('Crash report and diagram','Informe y diagrama')+' · '+t(v[1],v[2]),base+slug+'/#'+key,num+' TxDOT'])
 }
 function excerpt(key,title,caption,marks=[],motion=false){
  return `<figure class="cut" id="clip-${key}">
    <video controls muted playsinline preload="none" width="960" height="540" ${motion?'data-motion':''} aria-label="${escape(title)}" poster="${path}${key}.webp" src="${path}${key}.mp4"></video>
    ${marks.length?`<div class="clip-cues" role="group" aria-label="${t('Play from','Reproducir desde')}" hidden>${marks.map(([sec,label])=>`<button type="button" data-seek="${sec}">${icon('play')}${label}</button>`).join('')}</div>`:''}
    <figcaption><b>${title}</b> · ${caption}</figcaption>
  </figure>`
 }
 const speeds=[
  [24,t('Waymo before slowing','Waymo antes de frenar')],
  [30,t('Posted speed limit','Límite de velocidad')],
  [35,t('Buick SUV, estimated','Camioneta Buick, estimación')],
  [38,t('85th percentile on Maple','Percentil 85 en Maple')]
 ]
 const speedChart=`<figure class="speed-key" data-reveal>
  <h3>${t('Four speeds in the same scene','Cuatro velocidades en la misma escena')}</h3>
  <ul>${speeds.map(([mph,label])=>`<li><span>${label}</span><span class="speed-track"><i style="width:${mph/40*100}%"></i></span><b>${mph} mph</b></li>`).join('')}</ul>
  <figcaption>${t('The 85th percentile means about 85% of measured drivers were traveling at or below 38 mph. The two vehicle speeds describe their approach. We don’t know the Buick’s speed at impact.','El percentil 85 significa que cerca del 85% de los conductores observados circulaban a 38 mph o menos. Las dos velocidades de los vehículos corresponden a la aproximación. Desconocemos la velocidad de la camioneta al momento del impacto.')}</figcaption>
 </figure>`
 const interview=(photo,alt,until,credit)=>`<div class="interview"><figure><img loading="lazy" width="960" height="540" src="${path}${photo}.webp" alt="${escape(alt)}"><figcaption>${credit}</figcaption></figure><div>${through(until)}</div></div>`
 const news=[
  [8,'CBS Texas',t('Surveillance footage','Cámaras de seguridad')],[13,'DFW Scanner',t('Two vehicles','Dos vehículos')],[12,'KRLD',t('The SUV','La camioneta')],[9,'NBC 5','Waymo'],[11,'FOX 4',t('Lucas Drive','Lucas Drive')],
  [14,'FOX 4',t('March 2022','Marzo de 2022')],[17,'Irving Weekly',t('Sentencing','Sentencia')],[16,'KRLD',t('March 2022','Marzo de 2022')],[15,'FOX 4',t('December 2021','Diciembre de 2021')]
 ]
 const html=`<article class="course">
 <nav class="course-nav" aria-label="${t('In Chapter 1','En el capítulo 1')}">${stops.map(([id,,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav>
 <p class="course-guide"><b>${t('Annotated transcript','Transcripción comentada')} · 01:48–06:51</b> ${t('Select a timestamp to link to a passage. The silent clips include reconstructions of fatal crashes.','Selecciona un minuto para enlazar un pasaje. Los videos sin sonido incluyen reconstrucciones de choques mortales y rótulos en inglés.')}</p>
 <section id="s1" class="course-part opening">
  <h2>${t('Friday night near Lucas Drive','Un viernes por la noche cerca de Lucas Drive')}</h2>
  <div class="course-split opening-grid"><div>${through(130)}</div><div>
   ${excerpt('lucas-angles',t('The view from both directions','La vista desde ambos sentidos'),t('Play from the start or jump to a moment in the reconstruction.','Reproduce desde el principio o elige un momento de la reconstrucción.'),[[0,t('Store','Tienda')],[23.6,t('Hazard lights','Luces intermitentes')],[31,'Waymo'],[45.3,'Buick'],[53.5,t('Speeds','Velocidades')],[65.3,t('Diagram','Diagrama')]])}
  </div></div>
  <div class="course-split speed-grid"><div>${through(175)}</div>${speedChart}</div>
  <aside class="field-note"><b>${t('What we could verify','Lo que pudimos verificar')}</b> ${t('We used police reports and news footage to illustrate possible movements. The report and vehicle records disagree on the Buick model, so we use “Buick SUV” here. The footage helps place the vehicles, but Fermín’s precise route from the storefront to the road remains uncertain.','Usamos informes policiales y videos de noticias para ilustrar posibles movimientos. El modelo del Buick varía entre el informe y los registros del vehículo. Aquí usamos «camioneta Buick». Las cámaras ayudan a ubicar los vehículos, pero no conocemos el recorrido exacto de Fermín desde la tienda hasta la calle.')} ${source(8,t('CBS Texas footage','Video de CBS Texas'))}</aside>
  ${scene('lucas')}
  ${reportNote}
 </section>
 <section class="course-part" id="s2">
  <h2>${t('Who was at fault?','¿Quién tuvo la culpa?')}</h2>
  ${through(191)}
  <div class="film-pair">
    ${excerpt('blame',t('The question we crossed out','La pregunta que tachamos'),t('Assigning fault may settle an insurance claim. What would keep the next person safe?','Determinar la culpa puede resolver una reclamación. ¿Qué protegería a la próxima persona?'))}
    ${excerpt('hazards',t('Watch the sight lines','Fíjate en la visibilidad'),t('Look past the car with flashing lights. When does the person crossing become visible?','Mira más allá del auto con las luces intermitentes. ¿Cuándo se ve a la persona que cruza?'))}
  </div>
  ${through(212)}
 </section>
 <section class="course-part" id="crossings">
  <div class="course-split opening-grid">
   <div>
    <h2>${t('Two more crossings, three more lives','Dos cruces más, tres vidas más')}</h2>
    <p class="course-sub">${t('Watch the dates change as the film moves from Kings Road to Hawthorne Avenue. At Hawthorne, look at the two turns across the same crossing, six years apart.','Fíjate en las fechas al pasar de Kings Road a Hawthorne Avenue. En Hawthorne, observa los dos giros en el mismo cruce con seis años de diferencia.')}</p>
    <p class="course-sub">${t('Below, you can replay each scene beside the officer’s sketch. Select a diagram to inspect it at full size.','Abajo puedes repetir cada escena junto al dibujo policial. Selecciona el diagrama para verlo en detalle.')}</p>
   </div>
   ${excerpt('sequence',t('Three crashes in sequence','Tres choques en secuencia'),t('The clock follows the order of the film.','El reloj sigue el orden de la película.'),[[1.53,'Kings Road'],[11.78,t('Left turn','Giro a la izquierda')],[29.83,t('Right turn','Giro a la derecha')]])}
  </div>
  ${through(224)}${scene('kings')}
  ${through(239)}${scene('turn')}
  ${through(266)}${scene('bus')}
  ${reportNote}
 </section>
 <section class="course-part" id="s3">
  <h2>${t('Beyond these intersections','Más allá de estos cruces')}</h2>
  ${through(289)}
  ${chapterMap({t,es})}
  <aside class="field-note"><b>${t('Why the dates matter','Por qué importan las fechas')}</b> ${t('The 19 deaths on this map include Fermín. We closed that count in August, before the November crash at Kings Road.','Las 19 muertes del mapa incluyen la de Fermín. Cerramos el conteo en agosto, antes del choque de noviembre en Kings Road.')} ${source(18,'NHTSA FARS')}</aside>
 </section>
 <section class="course-part" id="cost">
  <h2>${t('Who pays for a crash?','¿Quién paga por un choque?')}</h2>
  <div class="course-split"><div>${through(308)}</div>
  ${excerpt('costs',t('75¢ of every $1','75 centavos de cada dólar'),t('This share covers economic costs across the U.S. in 2019. The split can be different for any one crash on Maple.','Esta proporción corresponde a los costos económicos en todo EE. UU. en 2019. Puede ser distinta en cada choque de Maple.')+' '+source(19,t('Federal study','Estudio federal')),[],true)}
  </div>
 </section>
 <section class="course-part" id="shops">
  <h2>${t('Six blocks to get tacos','Seis cuadras para ir por tacos')}</h2>
  <div class="interview destination">
   <figure><img loading="lazy" width="1280" height="720" src="${path}el-rey.webp" alt="${t('Someone walks past the El Rey storefront on Maple.','Una persona pasa frente al restaurante El Rey en Maple.')}"><figcaption>El Rey · FOX 4</figcaption></figure>
   <div>${through(314)}</div>
  </div>
  ${interview('jorge-garza',t('Jorge Garza speaking to FOX 4','Jorge Garza habla con FOX 4'),329,t('Neighborhood resident','Vecino de la zona')+' · '+source(7,'FOX 4'))}
  ${interview('jacob-marek',t('Jacob Marek in the documentary','Jacob Marek en el documental'),341,t('Bikes to work on Maple Avenue','Va al trabajo en bici por Maple Avenue'))}
  ${through(361)}
  <div class="course-split studies">
   ${excerpt('vacancies',t('Storefronts after the redesigns','Locales después de las mejoras'),t('Both cities made several changes at once. These results can’t tell us exactly how many customers a business on Maple would gain.','Las dos ciudades hicieron varios cambios a la vez. Estos resultados no permiten calcular cuántos clientes ganaría un negocio en Maple.'),[],true)}
   <div>
    <p><strong>58%</strong>${t('drop in the retail vacancy rate in the London areas that received improvements.','de reducción en la tasa de locales comerciales vacíos en las zonas de Londres donde se hicieron mejoras.')} ${source(35,'Street Appeal')}</p>
    <p><strong>47%</strong>${t('fewer vacant commercial spaces on First and Second Avenues in Manhattan.','menos locales comerciales vacíos en la Primera y la Segunda Avenida de Manhattan.')} ${source(36,'NYC DOT, p. 9')}</p>
   </div>
  </div>
 </section>
 <section class="course-part" id="fermin">
  <h2>Fermín Torres Durán <span>1979–2026</span></h2>
  ${through(379)}
  <div class="course-split tribute">
   ${excerpt('memorial',t('Remembering Fermín','En memoria de Fermín'),t('Family photograph shared by Karla Torres.','Foto familiar compartida por Karla Torres.'))}
   <aside><p>${t('Fermín died on August 8. Three days later, his niece Karla Torres asked for help bringing him home to Hoctún, Yucatán, Mexico.','Fermín murió el 8 de agosto. Tres días después, su sobrina Karla Torres pidió ayuda para llevarlo a casa en Hoctún, Yucatán, México.')}</p>
    ${source(24,t('Read Karla’s message','Lee el mensaje de Karla'))} ${source(23,t('Fermín’s obituary','Obituario de Fermín'))}</aside>
  </div>
  ${through(387)}
  <div class="course-split press">
    ${excerpt('coverage',t('Maple in the news','Maple en las noticias'),t('Several headlines cover the same crash. The first five stories here follow the crash at Lucas.','Varios titulares tratan del mismo choque. Las primeras cinco notas de esta lista cubren el de Lucas.'))}
    <ul>${news.map(([id,by,title])=>`<li>${source(id,by+' · '+title)}</li>`).join('')}</ul>
  </div>
  ${through(396)}
  <div class="course-split closing"><div>${through(408)}</div>
    ${excerpt('crossing',t('Back at Lucas Drive','De vuelta en Lucas Drive'),t('On November 15, two men helped a woman with a walker cross Maple. The red oval marks the approximate location of the August crash. Watch the reconstruction dissolve into a view of the street.','El 15 de noviembre, dos hombres ayudaron a una mujer con andadera a cruzar Maple. El óvalo rojo indica la zona aproximada del choque de agosto. Observa cómo la reconstrucción da paso a la calle real.'))}
  </div>
  <div class="last-line">${through()}</div>
 </section>
 ${viewer}
 </article>`
 return {html,playback,index}
}
