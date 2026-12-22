export function extra({id,base,math,timeline,steps,historyHTML,page,link,related,ref,icon,t,es,url,media,name}){
 const anchor=a=>{
  const key=['Why are there','What does 19','16:53','27:32','A forecast'].findIndex(pre=>a.startsWith(pre))
  return key<0?'':` id="${['totals','deaths','injuries','distance','forecast'][key]}"`
 }
 const prose=blocks=>`<article class="paper prose">${blocks.map(([a,b,c,d,refs=[]])=>`<section${anchor(a)}><h2>${t(a,b)}</h2><p>${t(c,d)}</p>${refs.map(i=>ref(i)).join('')}</section>`).join('')}</article>`
 page('math',math+
 prose([
 ['Why are there different totals?','¿Por qué hay totales distintos?',
 'The city counted 463 crashes of all severities over 66 months. Our map layer covers a different period and uses 746 nonfatal reports from 2016 through November 3, 2026. A narrower roadway selection counted 681 crashes including six fatal ones. The boundary, dates and inclusion rules change the answer.',
 'La ciudad contó 463 choques de toda gravedad en 66 meses. Nuestro mapa abarca otro período y usa 746 informes sin muertes desde 2016 hasta el 3 de noviembre de 2026. Una selección vial más restringida contó 681 choques, seis mortales. Los límites, las fechas y los criterios cambian el resultado.'],
 ['What does 19 mean?','¿Qué significa 19?',
 'The early map selection includes 18 fatal crashes through August 7, 2026. Two people died in one of those crashes. The later annual chart also shows 19 people but includes Kings Road in November and uses a different selection. Do not add the two charts together.',
 'El mapa inicial incluye 18 choques mortales hasta el 7 de agosto de 2026. En uno murieron dos personas. La gráfica anual posterior también representa a 19 personas, pero incluye Kings Road en noviembre y usa otra selección. No se deben sumar ambas gráficas.',[18]],
 ['16:53 · Seven or eight?','16:53 · ¿Siete u ocho?',
 'Dallas Urbanists searched TxDOT’s crash database independently of the City of Dallas. For January 2019 through October 2023, we counted each crash once and included only reports listing Maple Avenue as the primary street. Of 109 nonfatal injury crashes, 7 were classified as suspected serious, 50 as suspected minor and 52 as possible injury. The Shipp Channel reported eight serious injuries. Slight differences in search criteria could explain the gap. For example, a crash at an intersection might be filed under the cross street. We do not have the reporter’s exact search or case list, so we cannot confirm the reason. The report also describes injured people, while our count groups records by crash.',
 'En Dallas Urbanists consultamos la base de datos de TxDOT de forma independiente de la Ciudad de Dallas. De enero de 2019 a octubre de 2023 contamos cada choque una sola vez y solo incluimos informes que identificaban a Maple Avenue como calle principal. De los 109 choques con lesiones sin muertes, 7 se clasificaron con lesiones presuntamente graves, 50 con lesiones presuntamente leves y 52 con posibles lesiones. El reportaje de The Shipp Channel mencionó ocho lesiones graves. Pequeñas diferencias en los criterios de búsqueda podrían explicar la diferencia. Por ejemplo, un choque en una intersección puede registrarse bajo el nombre de la calle transversal. Sin la consulta exacta ni la lista de casos del reportero, no podemos confirmar la causa. Además, el reportaje habla de personas lesionadas y nosotros agrupamos los registros por choque.',[5,20]],
 ['27:32 · How far off Maple?','27:32 · ¿Cuánto queda fuera de Maple?',
 'For the downtown route, (3.2 − 0.5) ÷ 3.2 = 84.4% of the distance off Maple, using the rounded numbers. The film’s phrase “more than 85%” is too precise for all three routes.',
 'Para la ruta desde el centro, (3.2 − 0.5) ÷ 3.2 = 84.4% de la distancia fuera de Maple, con cifras redondeadas. La frase «más del 85%» de la película es demasiado precisa para las tres rutas.'],
 ['A forecast is not a stopwatch','Los pronósticos tienen límites',
 'The 2045 forecast is a future peak-hour scenario. Our simulated travel times use other demand assumptions. Compare the same direction, period and set of matched trips before calculating a difference.',
 'El pronóstico de 2045 representa una hora pico futura. Las simulaciones usan otros supuestos de demanda. Compara el mismo sentido, período y conjunto de viajes emparejados antes de calcular una diferencia.',[39]]])+related(['downloads','sources','pushback']))
 page('compare',`${steps.compare}<div id="locator"></div><div class="pair">${['Maple Avenue','Lower Greenville'].map((k,i)=>`<figure><img alt="" src="${media(i?'greenville':'crossing')}"><figcaption>${k}</figcaption></figure>`).join('')}</div>
 <div class="paper"><div class="toolbox"><h2>${t('Mixed beverage receipts','Ingresos por bebidas alcohólicas preparadas')}</h2>
 <p>${t('Each street starts at 100 in 2019. Switch to 2025 to see which streets rose above the line and which fell below. An index of 120 means an increase of 20%.','Cada calle empieza en 100 en 2019. Elige 2025 para ver qué calles superaron la línea y cuáles quedaron debajo. Un índice de 120 significa un aumento del 20%.')}</p>
 <div class="choices" id="receipt-years"><button aria-pressed="false">2019</button><button aria-pressed="true">2025</button></div><div id="sales" aria-live="polite"></div>
 <p class="fine">${t('Full calendar years, nominal dollars. The address ranges are 3800–6699 Maple, 1700–3799 Greenville and 3800–6999 Cedar Springs. This measure covers one kind of receipt and cannot establish why sales changed.','Años completos, dólares nominales. Los rangos son 3800–6699 Maple, 1700–3799 Greenville y 3800–6999 Cedar Springs. El indicador cubre un solo tipo de ingreso y no explica las causas del cambio.')}</p></div>
 ${link('worth-the-drive',t('Compare the two streets','Comparar las dos avenidas'))}${ref(51)}${ref(52)}</div>${related(['sources','downloads'])}`,{desc:t('A look at two Dallas shopping streets, with Cedar Springs as a third point of comparison.','Compara dos calles comerciales de Dallas y toma Cedar Springs como un tercer punto de referencia.')})
 page('timeline',timeline,{desc:t('Browse 86 milestones. Dates after December 2026 are projections and may change.','Consulta 86 hitos. Las fechas posteriores a diciembre de 2026 son proyecciones que pueden cambiar.')})
 page('methodology',prose([
 ['Crash records','Registros de choques',
 'We compared federal FARS records, Texas CRIS data, police diagrams and news coverage. We count unique crash IDs, then count fatalities once per crash. The city’s 66-month study, our longer corridor sample and the 58-month injury check answer different questions. Our map groups nonfatal reports by section for privacy. The film’s opening ranking is the narrator’s description. Our own comparisons do not establish a citywide rank.',
 'Comparamos registros federales FARS, datos CRIS de Texas, diagramas policiales y reportajes. Contamos identificadores únicos y sumamos las muertes una vez por choque. El estudio municipal de 66 meses, nuestra muestra más amplia y la revisión de lesiones de 58 meses responden a preguntas distintas. Agrupamos los choques sin muertes por tramo para proteger la privacidad. La clasificación inicial de la película es una descripción del narrador. Nuestros datos no establecen un puesto entre todas las calles de Dallas.',[18,26]],
 ['Walking and transit','Caminatas y transporte',
 'We traced connected streets with OpenStreetMap and used population estimates for the walking area. A prior estimate of 17,452 and a rerun of 17,371 both support “more than 17,000.” Transit paths follow the December 2026 DART schedule data. Schedules do not measure actual arrival times.',
 'Trazamos calles conectadas con OpenStreetMap y estimamos la población del área peatonal. Tanto la estimación original de 17,452 como la revisión de 17,371 respaldan «más de 17,000». Las rutas usan horarios de DART de diciembre de 2026. Los horarios no miden llegadas reales.',[32]],
 ['Animation and evidence','Animación y evidencia',
 'We baked positions and movement from our Blender project into browser models. The illustrated speeds, braking, yielding and lane changes are authored examples. The two-lane version is our comparison. The three-lane model illustrates the proposal at a typical point. Check the dated roll plot for individual blocks.',
 'Convertimos las posiciones y los movimientos de Blender en modelos para el navegador. Elegimos velocidades, frenadas, cesiones de paso y cambios de carril para ilustrar situaciones. La opción de dos carriles es nuestra comparación. El modelo de tres muestra un tramo típico de la propuesta. Consulta el plano fechado para cada cuadra.',[25]],
 ['Traffic and school demand','Tráfico y demanda escolar',
 'We used Eclipse SUMO with published counts and assumed signal settings. The controls select results we already computed. School service rates, diversion assumptions and queues remain uncertain. The model’s individual trip identifiers are synthetic. We have no basis for identifying individual drivers.',
 'Usamos Eclipse SUMO con conteos publicados y supuestos sobre semáforos. Los controles seleccionan resultados ya calculados. Hay incertidumbre sobre la atención escolar, los desvíos y las filas. Los identificadores de viaje son sintéticos. No permiten identificar a conductores.',[37,40,42]],
 ['About our data','Nuestros datos',
 'The source archive lists original public documents. We omit private correspondence, individual crash reports and production records. Downloadable tables contain selected public or modeled measures, with dates and units explained on their exhibit pages.',
 'El archivo enlaza a documentos públicos originales. Omitimos correspondencia privada, informes individuales de choques y archivos internos. Las tablas contienen medidas públicas o simuladas. Cada exhibición explica fechas y unidades.']])+related(['sources','downloads']))
 page('credits',prose([
 ['Dallas Urbanists','Dallas Urbanists','Written, produced and edited by Hexel Colorado. Our thanks to Jacob Marek for his interview, to the neighbors who joined our Hyperlocal Conversations and to the people who shared their experiences on Maple.','Guion, producción y edición de Hexel Colorado. Agradecemos a Jacob Marek por su entrevista, a quienes participaron en nuestras conversaciones vecinales y a quienes compartieron sus experiencias en Maple.'],
 ['Picture and sound','Imagen y sonido','Our team recorded street observations, neighborhood meetings and drone footage. Music from Glass Obelisk by Blue Dot Sessions. The source index lists the news reports, studies, music tracks and icon creators.','Nuestro equipo grabó en la calle, en reuniones vecinales y con drones. Música de Glass Obelisk de Blue Dot Sessions. El índice de fuentes identifica reportajes, estudios, piezas musicales y creadores de iconos.',[65,32]],
 ['Tools','Herramientas','Blender, QGIS, SUMO, EffectCraft, FilmCraft, Descript, Google Earth Studio, Python, FFmpeg and Three.js. We used OpenAI tools for research and production assistance, including this site and its draft translation.','Blender, QGIS, SUMO, EffectCraft, FilmCraft, Descript, Google Earth Studio, Python, FFmpeg y Three.js. Usamos herramientas de OpenAI para apoyar la investigación y la producción, incluidas esta página y su traducción preliminar.']])+`<div class="paper"><a href="/maple/three-license.txt">Three.js · MIT</a></div>`+related(['sources']))
 page('corrections',prose([
 ['December 21, 2026 · Research archive','21 de diciembre de 2026 · Archivo de investigación',
 'The Research Library now preserves additional studies, census publications and government records. Open a preview at the cited page or download the complete PDF. Each entry keeps its original source link.',
 'La biblioteca de investigación conserva más estudios, publicaciones del censo y documentos oficiales. Puedes consultar la página citada o descargar el PDF completo. Cada ficha mantiene el enlace a la fuente original.',[19,53,63]],
 ['December 21, 2026 · City documents','21 de diciembre de 2026 · Documentos municipales',
 'We archived the July 2024 meeting boards and slides and the November 2024 FAQ. You can preview each page, download the original PDFs or follow the links to the City of Dallas.',
 'Archivamos las láminas y diapositivas de julio de 2024 y las preguntas frecuentes de noviembre de 2024. Puedes consultar cada página, descargar los PDF originales o seguir los enlaces de la Ciudad de Dallas.',[26,78,27]],
 ['December 20, 2026 · Research Library','20 de diciembre de 2026 · Biblioteca de investigación',
 'We added a searchable bibliography and archived the City of Dallas roll map from April 2024. We also corrected the injury table’s link to the news segment that reported eight suspected serious injuries. Our independent search of Texas crash records found seven. The counts and film transcript are unchanged.',
 'Agregamos una bibliografía con buscador y archivamos el plano de abril de 2024 de la Ciudad de Dallas. También corregimos el enlace de la tabla de lesiones al reportaje que mencionó ocho posibles lesiones graves. Nuestra consulta independiente de los registros de Texas encontró siete. Las cifras y la transcripción siguen iguales.',[25,5]],
 ['December 20, 2026 · Film edition','20 de diciembre de 2026 · Edición de la película',
 'This edition preserves our film’s evidence and the city’s 2024 proposal. Dallas authorized acceptance of a $9.24 million federal grant in June 2026 for five corridors. That total does not specify how much Maple will receive or establish a final design. We will date subsequent changes here.',
 'Conservamos los datos de la película y la propuesta municipal de 2024. En junio de 2026 Dallas autorizó aceptar una subvención federal de $9.24 millones para cinco corredores. El total no precisa cuánto recibirá Maple ni establece el diseño definitivo. Aquí fecharemos las novedades.',[63,64]],
 ['Reading the transcript','Cómo leer la transcripción','Our notes on the injury count at 16:53 and the distance at 27:32 explain differences between the narration and the available figures. The transcript keeps the words spoken in the edit.','Nuestras notas sobre las lesiones en 16:53 y la distancia en 27:32 explican diferencias entre la narración y los datos. Conservamos lo dicho en la edición.']])+`<div class="paper">${link('transcript')}<p>${t('Send a timestamp or page link, a correction and the source to','Envía el minuto o enlace, la corrección y su fuente a')} <a href="mailto:contact@dallasurbanists.org?subject=Maple%20Avenue">contact@dallasurbanists.org</a>.</p></div>`)
 page('action',steps.action+filmShare({t,icon,base,id})+actionContent({t,icon,base,id}))
}

const filmUrl=({id,base})=>id?'https://youtu.be/'+id:'https://dallasurbanists.org'+base+'#film'

function shareButton({t,icon},label){
 return `<button hidden class="pill" type="button" data-native-share aria-label="${label}">${icon('share')} ${t('Share','Compartir')}</button>`
}

export function filmShare(options){
 const {t,id,icon}=options
 return `<div class="film-share">
  <a class="pill ink" href="${filmUrl(options)}" target="_blank" rel="noopener">${icon('play')} ${id?t('Watch on YouTube','Ver en YouTube'):t('Watch the preview','Ver el avance')}</a>
  ${shareButton(options,id?t('Share film link','Compartir enlace del documental'):t('Share preview link','Compartir enlace del avance'))}
  <button hidden type="button" class="pill" data-copy-link><span>${id?t('Copy film link','Copiar enlace del documental'):t('Copy preview link','Copiar enlace del avance')}</span></button>
  <span role="status"></span>
 </div>`
}

export function actionContent(options){
 const {t,icon}=options
 const message=t(
  'Hi! I’m sharing Maple Avenue, a Dallas Urbanists documentary about street safety, school pickup and local businesses. Would you watch it and pass it along? I’d love to hear what you think.',
  '¡Hola! Te comparto Maple Avenue, un documental de Dallas Urbanists sobre la seguridad vial, la salida escolar y los negocios del barrio. ¿Podrías verlo y compartirlo? Me encantaría saber qué te parece.')
 return `<div class="paper prose" id="message">
 <h2>${t('Invite someone to watch','Invita a alguien a ver el documental')}</h2>
 <p>${t('Text a neighbor, talk to a merchant you know, send the link to a school group or email your elected representatives.','Escríbele a un vecino, habla con un comerciante que conozcas, comparte el enlace con un grupo escolar o envíalo a tus representantes.')}</p>
 <label for="letter">${t('Edit this invitation or use it as written.','Puedes adaptar esta invitación o usarla tal como está.')}</label>
 <textarea id="letter" rows="7">${message}\n\n${filmUrl(options)}</textarea>
 <div class="ctas">
  ${shareButton(options,t('Share message','Compartir mensaje'))}
  <button class="pill gold" type="button" id="copy" hidden><span>${t('Copy message','Copiar mensaje')}</span></button><a href="/citycouncil/" target="_blank" rel="noopener" class="trace">${t('Find your City Council member','Busca a tu representante en el Concejo')} ${icon('out')}</a></div>
 <p class="fine" id="copy-info" role="status">${t('Copy the invitation into a text, email or group chat. Nothing is sent automatically.','Pega la invitación en un mensaje de texto, un correo o un chat de grupo. Nada se envía automáticamente.')}</p>
 <h2>${t('Watch with your neighbors','Mira el documental con tus vecinos')}</h2>
 <p>${t('Invite a few neighbors to watch together. At our next neighborhood gathering, tell us what stood out to your group.','Invita a tus vecinos a ver el documental en grupo. En nuestra próxima reunión vecinal nos encantaría saber de qué hablaron.')}</p>
 <div class="related"><a class="trace" href="/calendar/">${t('Upcoming events','Próximos eventos')} ↗</a><a class="trace" href="/join/">${t('Join Dallas Urbanists','Únete a Dallas Urbanists')} ↗</a></div></div>`
}
