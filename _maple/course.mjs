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
 // The camera cuts and the sight-line replay belong to the same case.
 const lucas={
  file:'course/lucas-angles.mp4',poster:'lucas-angles',
  label:t('Two views of the crossing','Dos vistas del cruce'),
  caption:t('Jump to an approach or replay the sight line past the stopped car. The paths are approximate.','Elige una perspectiva o revisa qué se veía al pasar el auto detenido. Las trayectorias son aproximadas.'),
  cues:[
   [0,t('Start','Inicio')],[23.6,t('Hazard lights','Intermitentes')],[31,'Waymo'],[45.3,'Buick'],
   [53.5,t('Speeds','Velocidades')],[65.3,t('Diagram','Diagrama')],
   [0,t('Sight line','Visibilidad'),'course/hazards.mp4'],[0,t('Continuous view','Toma continua'),'lucas.mp4']
  ]
 }
 const documentLink=(num,image,name)=>`<a class="study-source" href="${escape(sources[num][2])}"><img width="68" height="88" loading="lazy" src="${path}${image}.webp" alt=""><span>${name} ↗</span></a>`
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
 const vacancy=(city,amount,meaning,cite)=>`<div class="vacancy">
  <h3>${city}</h3>
  <p><strong>${amount}%</strong> ${meaning}</p>
  ${cite}
 </div>`
 const news=[
  [t('Lucas Drive · August 2026','Lucas Drive · Agosto de 2026'),[8,13,12,9,11]],
  [t('Other coverage on Maple','Otras noticias de Maple'),[14,16,17,15]]
 ]
 const html=`<article class="course">
 <nav class="course-nav" aria-label="${t('In Chapter 1','En el capítulo 1')}">${stops.map(([id,,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav>
 <p class="course-guide"><b>${t('Annotated transcript','Transcripción comentada')} · 01:48–06:51</b> ${t('Select a timestamp to link to a passage. The silent clips include reconstructions of fatal crashes.','Selecciona un minuto para enlazar un pasaje. Los videos sin sonido incluyen reconstrucciones de choques mortales y rótulos en inglés.')}</p>
 <section id="s1" class="course-part opening">
  <h2>${t('Friday night near Lucas Drive','Un viernes por la noche cerca de Lucas Drive')}</h2>
  ${through(118)}
  ${scene('lucas',false,lucas)}
  ${reportNote}
  <div class="course-split speed-grid"><div>${through(175)}</div>${speedChart}</div>
  <aside class="field-note"><b>${t('What we could verify','Lo que pudimos verificar')}</b> ${t('We used police reports and news footage to illustrate possible movements. The report and vehicle records disagree on the Buick model, so we use “Buick SUV” here. The footage helps place the vehicles, but Fermín’s precise route from the storefront to the road remains uncertain.','Usamos informes policiales y videos de noticias para ilustrar posibles movimientos. El modelo del Buick varía entre el informe y los registros del vehículo. Aquí usamos «camioneta Buick». Las cámaras ayudan a ubicar los vehículos, pero no conocemos el recorrido exacto de Fermín desde la tienda hasta la calle.')} ${source(8,t('CBS Texas footage','Video de CBS Texas'))}</aside>
 </section>
 <section class="course-part" id="s2">
  ${through(181)}
  <h2 class="wrong-question" data-reveal><span>${t('Who was at fault?','¿Quién tuvo la culpa?')}</span></h2>
  ${through(212)}
 </section>
 <section class="course-part" id="crossings">
  <h2>${t('Two more crossings, three more lives','Dos cruces más, tres vidas más')}</h2>
  <p class="course-sub">${t('Play each reconstruction beside the officer’s sketch. At Hawthorne, watch how two different turns cross the same path, six years apart. Select a diagram to see it at full size.','Reproduce cada reconstrucción junto al dibujo policial. En Hawthorne, observa cómo dos giros distintos atraviesan el mismo paso con seis años de diferencia. Selecciona un diagrama para verlo en detalle.')}</p>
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
  <div class="course-split cost-grid">
   <div>${through(308)}</div>
   <figure class="cost-share" data-reveal>
    <div class="cost-label">${t('U.S. crash costs in 2019','Costos de choques en EE. UU. en 2019')}</div>
    <p><strong>75¢</strong> ${t('of every dollar','de cada dólar')}</p>
    <div class="cost-bar" aria-hidden="true"><i></i></div>
    <div class="cost-legend"><span>${t('75% paid by people outside the crash','75% a cargo de otras personas')}</span><span>${t('25% by those involved','25% a cargo de los involucrados')}</span></div>
    <figcaption>${t('Insurance premiums, taxes for emergency response and time lost in traffic spread costs beyond the crash. The national average can’t tell us the split for a particular crash on Maple.','Las primas de seguro, los impuestos para cubrir emergencias y el tiempo perdido en el tráfico reparten el costo entre muchas personas. El promedio nacional no indica cómo se distribuyó el costo de un choque en Maple.')}</figcaption>
    ${documentLink(19,'nhtsa',t('NHTSA · The Economic and Societal Impact of Motor Vehicle Crashes, 2019','NHTSA · El impacto económico y social de los choques de 2019'))}
   </figure>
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
  <figure class="study-comparison" data-reveal>
   <div class="studies">
    ${vacancy(t('London','Londres'),58,t('drop in the retail vacancy rate in areas that received street improvements.','de reducción en la tasa de locales comerciales vacíos en las zonas donde se mejoraron las calles.'),documentLink(35,'london','Carmona et al. · Street Appeal, 2018'))}
    ${vacancy(t('New York City','Nueva York'),47,t('fewer vacant commercial spaces on First and Second Avenues in Manhattan.','menos locales comerciales vacíos en la Primera y la Segunda Avenida de Manhattan.'),documentLink(36,'nyc','NYC DOT · Measuring the Street, 2012, p. 9'))}
   </div>
   <figcaption>${t('The two studies measured vacancies differently. Both cities made several changes at once, so we can’t isolate the effect of a single change or predict how many customers a business on Maple would gain.','Los estudios midieron la desocupación de distintas maneras. Ambas ciudades hicieron varios cambios a la vez. No podemos aislar el efecto de uno solo ni predecir cuántos clientes ganaría un negocio en Maple.')}</figcaption>
  </figure>
 </section>
 <section class="course-part" id="fermin">
  <h2>Fermín Torres Durán <span>1979–2026</span></h2>
  ${through(379)}
  <div class="course-split tribute">
   <figure><img src="${path}fermin.webp" width="720" height="360" loading="lazy" alt="${t('Fermín Torres Durán. Your memory lives in our hearts forever.','Fermín Torres Durán. Tu recuerdo vive en nuestros corazones por siempre.')}"><figcaption>${t('Family photo shared by Karla Torres','Foto familiar compartida por Karla Torres')}</figcaption></figure>
   <aside><p>${t('A Maple Avenue merchant told us Fermín was a customer. He died on August 8. On August 11, his niece Karla Torres asked for help bringing him home to Hoctún, Yucatán, Mexico.','Un comerciante de Maple Avenue nos contó que Fermín era cliente suyo. Fermín murió el 8 de agosto. El 11 de agosto su sobrina Karla Torres pidió ayuda para llevarlo a casa en Hoctún, Yucatán, México.')}</p>
    <p class="fundraiser-note">${t('When we checked on December 18, 2026, the family had raised $330 toward its $2,200 goal.','El 18 de diciembre de 2026, cuando consultamos la página, la familia había recaudado $330 de su meta de $2,200.')}</p>
    ${source(24,t('Read Karla’s message','Lee el mensaje de Karla'))} ${source(23,t('Fermín’s obituary','Obituario de Fermín'))}</aside>
  </div>
  ${through(387)}
  <aside class="press">
    <h3>${t('Maple in the news','Maple en las noticias')}</h3>
    <p>${t('Five of the nine stories shown in the film cover the same crash at Lucas Drive.','Cinco de las nueve notas de la película cubren el mismo choque en Lucas Drive.')}</p>
    <div class="press-columns">${news.map(([name,ids])=>`<div><h4>${name}</h4><ul>${ids.map(id=>`<li>${source(id)}</li>`).join('')}</ul></div>`).join('')}</div>
  </aside>
  ${through(396)}
  <div class="course-split closing"><div>${through(408)}</div>
    <figure class="cut">
     <video controls muted playsinline preload="none" width="960" height="540" aria-label="${t('Back at Lucas Drive','De vuelta en Lucas Drive')}" poster="${path}crossing.webp" src="${path}crossing.mp4"></video>
     <figcaption>${t('On November 15, two men helped a woman with a walker cross Maple. The red oval marks the approximate location of the August crash. Watch the reconstruction dissolve into a view of the street.','El 15 de noviembre, dos hombres ayudaron a una mujer con andadera a cruzar Maple. El óvalo rojo indica la zona aproximada del choque de agosto. Observa cómo la reconstrucción da paso a la calle real.')}</figcaption>
    </figure>
  </div>
  <div class="last-line">${through()}</div>
 </section>
 ${viewer}
 </article>`
 return {html,playback,index}
}
