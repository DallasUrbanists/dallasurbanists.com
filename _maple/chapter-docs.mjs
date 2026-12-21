import {archive,rollMap} from './research-library/archive.mjs'

// Keys identify passages. Page numbers count from the first sheet of the PDF,
// even when the report restarts its printed numbering after the front matter.
const pages={
 search:[114,6,'TxDOT · CRIS','TxDOT · CRIS',
  'See how the search boundary determines which crashes are included. This guide shows the 2019 interface.',
  'El límite de la zona de búsqueda determina qué choques se incluyen. Esta guía muestra la interfaz de 2019.'],
 costs:[19,16,'NHTSA · 2019 crash costs','NHTSA · Costos de los choques de 2019',
  'Find “three-quarters” on printed page 2. The estimate includes insurance premiums, taxes and delays borne by people outside the crash.',
  'Busca «three-quarters» en la página impresa 2. El cálculo incluye primas, impuestos y demoras que afectan a quienes no estuvieron en el choque.'],
 vacancies:[36,9,'NYC DOT · Measuring the Street','NYC DOT · Measuring the Street',
  'Find the 47% drop in vacant storefronts on First and Second Avenues. The comparison is with Manhattan as a whole.',
  'Busca la reducción del 47 % en locales vacíos de la Primera y la Segunda Avenida. La comparación es con todo Manhattan.'],
 crossings:[26,2,'Dallas · Crossing counts','Dallas · Conteo de cruces',
  'Find Hawthorne on the map and compare its count with the other 11 locations. The symbols count crossings, so one person can appear more than once.',
  'Busca Hawthorne en el mapa y compara su cifra con las de los otros 11 puntos. Una persona puede contar varias veces si cruza más de una vez.'],
 hawthorne:[26,7,'Dallas · Proposed crossings','Dallas · Cruces propuestos',
  'Find Hawthorne and Clara in the table. PHB means a pedestrian hybrid beacon, a signal people activate to cross.',
  'Busca Hawthorne y Clara en la tabla. PHB significa semáforo híbrido peatonal, una señal que se activa para cruzar.'],
 history:[78,4,'Dallas · Project history','Dallas · Historia del proyecto',
  'Follow the expansion from the initial Knight–Medical District study to the full stretch between Oak Lawn and Mockingbird.',
  'El estudio inicial abarcaba de Knight a Medical District. La cronología muestra cuándo se amplió de Oak Lawn a Mockingbird.'],
 lanes:[26,8,'Dallas · Street cross sections','Dallas · Secciones de la calle',
  'Compare the two layouts. Follow the center lane to see where a driver would wait to turn left.',
  'Compara las dos secciones. Busca el carril central donde un conductor esperaría para girar a la izquierda.'],
 sidewalks:[26,3,'Dallas · Sidewalks and lighting','Dallas · Banquetas y alumbrado',
  'Check where the City found gaps and where it rated the condition of existing sidewalks and ramps.',
  'Busca los tramos sin banqueta y la evaluación municipal de las banquetas y rampas existentes.'],
 treatment:[26,7,'Dallas · Crossing signals','Dallas · Señales de cruce',
  'Trace the proposed crossings along Maple. Look for Clara Street near the bend in the road.',
  'Sigue los cruces propuestos a lo largo de Maple. Busca Clara Street cerca de la curva.'],
 study:[28,3,'FHWA · Road diet evaluation','FHWA · Evaluación de la reducción de carriles',
  'In Table 2, a factor of 0.53 means 47% fewer crashes. The combined factor for all 45 sites was 0.71, or 29% fewer crashes.',
  'En la tabla 2, un factor de 0.53 indica un 47 % menos de choques. En los 45 sitios, el factor conjunto fue de 0.71, un 29 % menos.'],
 hidden:[27,5,'Dallas · Crossing behind a stopped car','Dallas · Cruce detrás de un auto detenido',
  'Compare the view from the two lanes. A driver who stops for someone crossing can block the next driver’s view.',
  'Compara la vista desde ambos carriles. Un auto que se detiene para dejar pasar a alguien puede taparle la vista al siguiente conductor.'],
 speeds:[26,2,'Dallas · Measured speeds','Dallas · Velocidades registradas',
  'Look for the 85th percentile speed of 38 mph. The posted speed limit on the same board is 30 mph.',
  'Busca el percentil 85 de velocidad, 38 mph. La misma lámina indica un límite de 30 mph.'],
 risk:[22,23,'NTSB · Impact speed and injury','NTSB · Velocidad de impacto y lesiones',
  'On printed page 11, compare the later research with the historical survival figures in the film. Severe injury and death are different outcomes.',
  'En la página impresa 11, compara estudios posteriores con las cifras históricas de supervivencia de la película. Las lesiones graves y las muertes se miden por separado.'],
 crashes:[26,4,'Dallas · 463 crashes','Dallas · 463 choques',
  'Read the ranked list on Board 3. The four most common crash types are the ones shown in the film.',
  'Lee la lista de la lámina 3. Los cuatro tipos de choque más frecuentes son los que se muestran en la película.'],
 sight:[27,6,'Dallas · Left turns','Dallas · Giros a la izquierda',
  'In Figure 5, compare what a driver waiting to turn can see of oncoming traffic.',
  'En la figura 5, compara cuánto tráfico en sentido contrario alcanza a ver quien espera para girar.'],
 conflicts:[27,7,'Dallas · Conflict points','Dallas · Puntos de conflicto',
  'Figures 6 and 7 mark where paths cross, first between intersections and then at an intersection.',
  'Las figuras 6 y 7 indican dónde se cruzan las trayectorias, primero a mitad de cuadra y luego en una intersección.'],
 path:[27,12,'Dallas · Emergency vehicles','Dallas · Vehículos de emergencia',
  'Trace both routes in Figure 9. The second drawing shows how responders could use the center turn lane.',
  'Sigue las dos rutas de la figura 9. El segundo dibujo muestra cómo los equipos de emergencia podrían usar el carril central.'],
 woodbury:[31,2,'FHWA · Woodbury, New Jersey','FHWA · Woodbury, Nueva Jersey',
  'Read the retired police chief’s account of how emergency crews used the redesigned road.',
  'Lee el relato del exjefe de policía sobre cómo usaban la calle rediseñada los equipos de emergencia.'],
 fire:[27,11,'Dallas · Fire-Rescue','Dallas · Bomberos y rescate',
  'Question 7 gives the City’s explanation of Dallas Fire-Rescue’s position on the Maple proposal.',
  'En la pregunta 7, la Ciudad explica la postura de Dallas Fire-Rescue sobre la propuesta para Maple.'],
 meeting:[78,1,'Dallas · July 31, 2024','Dallas · 31 de julio de 2024',
  'This is the presentation from the open house. Turn to page 4 for the earlier meeting and changes to the study area.',
  'Esta es la presentación de la reunión pública. La página 4 incluye la reunión anterior y los cambios a la zona de estudio.'],
 notice:[27,12,'Dallas · Public notice','Dallas · Avisos públicos',
  'Question 8 lists how Dallas publicized the meetings. It cannot tell us which merchants actually received the notice.',
  'La pregunta 8 enumera los medios que usó Dallas para anunciar las reuniones. No indica qué comerciantes recibieron el aviso.'],
 injury:[20,29,'Texas A&M · Harris County','Texas A&M · Condado de Harris',
  'See “Injury Severity” on printed page 16. Of 265 seriously injured patients, 106 had a police code of B or C.',
  'Busca «Injury Severity» en la página impresa 16. De 265 pacientes con lesiones graves, 106 recibieron el código policial B o C.'],
 clara:[25,1,'Dallas · Clara Street','Dallas · Clara Street',
  'Find the curve at Clara Street at the right of the first strip. The two strips of the drawing meet here.',
  'Busca la curva de Clara Street a la derecha de la primera franja del plano. Aquí se unen las dos franjas.'],
 center:[25,1,'Dallas · Center turn lane','Dallas · Carril central de giro',
  'Look for the yellow markings between Douglas and Wycliff. They separate the turn lane from the two through lanes.',
  'Fíjate en las líneas amarillas entre Douglas y Wycliff. Separan el carril de giro de los dos carriles de paso.'],
 hawthornePlan:[25,1,'Dallas · Maple at Hawthorne','Dallas · Maple y Hawthorne',
  'Compare the proposed crossing at Hawthorne with the sidewalk and storefronts on both sides of Maple.',
  'Compara el cruce propuesto en Hawthorne con las banquetas y los comercios a ambos lados de Maple.'],
 driveway:[25,1,'Dallas · Knight to Throckmorton','Dallas · De Knight a Throckmorton',
  'This detail from the April 2024 plan shows the median by Sunshine Cleaners. Compare it with our shorter median above.',
  'Este detalle del plano de abril de 2024 muestra el camellón junto a Sunshine Cleaners. Compáralo con nuestra propuesta de acortarlo.'],
 delay:[27,9,'Dallas · Peak travel time','Dallas · Tiempo de viaje en hora pico',
  'Find the end of the answer to Question 4. The two-minute estimate is for the busiest periods in 2045.',
  'Busca el final de la respuesta a la pregunta 4. La estimación de dos minutos corresponde a las horas de mayor tráfico en 2045.'],
 rerouting:[26,9,'Dallas · 2045 forecast','Dallas · Proyección para 2045',
  'Read the assumptions above the graph. Dallas modeled 10% of eastbound and 5% of westbound traffic taking a different route.',
  'Busca los supuestos del modelo. Dallas calculó que el 10 % del tráfico hacia el este y el 5 % hacia el oeste cambiarían de ruta.'],
 medrano:[57,5,'Dallas Delivers · Pauline Medrano','Dallas Delivers · Pauline Medrano',
  'In her District 2 column, Medrano describes the 2008 project and the Maple Avenue Economic Development Committee.',
  'En su columna del distrito 2, Medrano describe el proyecto de 2008 y el comité de desarrollo económico de Maple Avenue.'],
 hunt:[57,17,'Dallas Delivers · Angela Hunt','Dallas Delivers · Angela Hunt',
  'The District 14 column identifies Angela Hunt. We used this issue for both council portraits.',
  'La columna del distrito 14 identifica a Angela Hunt. Usamos esta edición para ambos retratos del Concejo.'],
 greenville:[50,26,'Dallas · Lower Greenville','Dallas · Lower Greenville',
  'The January 2012 briefing pairs street photos to show how the space outside the storefronts changed.',
  'El informe de enero de 2012 compara fotografías de la calle para mostrar cómo cambió el espacio frente a los comercios.'],
 retail:[53,49,'U.S. Census Bureau · Table 4','Oficina del Censo · Tabla 4',
  'Find Shopping Area 6 at the top right of printed page 33. Maple had 73 stores in 1953 and 71 in 1948.',
  'Busca Shopping Area 6 arriba a la derecha en la página impresa 33. Maple tenía 73 tiendas en 1953 y 71 en 1948.'],
 catalog:[113,14,'U.S. Census Bureau · Business census','Oficina del Censo · Censo de negocios',
  'The 1954 catalog explains the business census series. The Dallas store counts come from Table 4 above.',
  'El catálogo de 1954 explica la serie de censos de negocios. Los conteos de Dallas provienen de la tabla 4 de arriba.'],
 action:[56,78,'Dallas · Council item 70','Dallas · Punto 70 del Concejo',
  'Find the 1996 agreement with the Greater Dallas Hispanic Chamber of Commerce and the boundaries of the business district.',
  'Busca el acuerdo de 1996 con la Cámara de Comercio Hispana del Gran Dallas y los límites del distrito comercial.'],
 outreach:[58,7,'Dallas · Merchant outreach','Dallas · Contacto con comerciantes',
  'The 2009 briefing describes letters in English and Spanish for about 200 businesses. The letters appear on PDF pages 26 and 27.',
  'El informe de 2009 describe las cartas en inglés y español para unos 200 negocios. Están en las páginas 26 y 27 del PDF.'],
 results:[58,23,'Dallas · Inspection results','Dallas · Resultados de las inspecciones',
  'Read the City’s March 2009 update on the 169 cases. Pages 13–22 show the before and after photos.',
  'Lee el balance municipal de marzo de 2009 sobre los 169 casos. Las páginas 13 a 22 muestran las fotos del antes y el después.'],
 grant:[63,72,'USDOT · Federal award','USDOT · Subvención federal',
  'Find the $9,240,000 award for five Dallas corridors. This summary gives the combined amount.',
  'Busca los $9,240,000 para cinco corredores de Dallas. El resumen indica el monto total para los cinco.'],
 memo:[62,75,'Dallas · Five corridors','Dallas · Cinco corredores',
  'The September 2024 memo lists Maple between Mockingbird and the Dallas North Tollway.',
  'El memorando de septiembre de 2024 incluye el tramo de Maple entre Mockingbird y Dallas North Tollway.'],
 vote:[64,1,'Dallas · Resolution 26-1064','Dallas · Resolución 26-1064',
  'Read what the Council authorized on June 24, 2026. Accepting grant funds leaves the street design open.',
  'Lee lo que autorizó el Concejo el 24 de junio de 2026. Aceptar los fondos deja pendiente el diseño de la calle.'],
 pedestrians:[26,5,'Dallas · People walking and cycling','Dallas · Peatones y ciclistas',
  'Locate Hawthorne on the City’s crash map. The board covers a shorter period than our count of deaths since 2001.',
  'Localiza Hawthorne en el mapa municipal de choques. La lámina abarca un período más corto que nuestro conteo de muertes desde 2001.'],
 business:[27,10,'Dallas · Business impacts','Dallas · Efectos en el comercio',
  'Question 6 looks at studies of businesses on other streets. The results can’t tell us what will happen at an individual shop on Maple.',
  'La pregunta 6 recoge estudios de comercios en otras calles. Sus resultados no permiten predecir qué ocurrirá en un negocio específico de Maple.']
}

// Locations in points from the top left of the 10,800 × 1,296 city sheet.
// Only the viewport is cropped. The reader still contains the whole page.
const details={driveway:[2470,315],clara:[7080,246],center:[3590,325],hawthornePlan:[5946,303]}

// The same metadata drives the reader for inline sheets and the plan toolbar.
export function readerAttributes(d,page,title,escape){
 if(!Number.isInteger(page)||page<1||page>d.pages)throw Error('Missing PDF page '+title+' '+page)
 return `data-chapter-pdf="${d.id}" data-page-number="${page}" data-total="${d.pages}" data-images="${d.preview}" data-document="${escape(title)}" data-pdf="${d.path}"`
}

export function chapterDocuments({t,sources,escape:h}){
 function sheet(id,page,title,description,detail){
  const d=archive.get(id),image=d===rollMap?d.preview:`${d.preview}-${page}.webp`
  const stamp=t('PDF p. ','PDF pág. ')+page
  const name=h(title+' · '+stamp),url=d.path+'#page='+page
  const original=h((d.edition||sources[id][2]).split('#')[0]+'#page='+page)
  const label=t('Enlarge','Ampliar'),view=t('Open PDF','Abrir PDF'),publisher=t('Original','Original')
  const crop=detail?` data-x="${detail[0]/10800}" data-y="${detail[1]/1296}" style="--sx:${-detail[0]/108}%;--sy:${-detail[1]/12.96}%"`:''
  return `<a class="sheet-image${detail?' sheet-detail':''}"${crop} href="${url}" ${readerAttributes(d,page,title,h)} aria-label="${label} · ${name}">
   <img loading="lazy" decoding="async" src="${image}" alt="${h(description)}">
   <span aria-hidden="true">⤢ ${label}</span></a>
   <div class="sheet-info"><span class="sheet-page">${stamp}</span><strong>${h(title)}</strong>
   ${description?`<span class="sheet-note">${h(description)}</span>`:''}
   <span class="sheet-links"><a href="${url}" target="_blank" rel="noopener" aria-label="${view} · ${name}">${view} ↗</a>
   <a href="${original}" target="_blank" rel="noopener" aria-label="${publisher} · ${name}">${publisher} ↗</a></span></div>`
 }
 const used=new Set()
 const card=key=>{
  const [id,page,en,es,noteEn,noteEs]=pages[key]
  const anchor=used.has(key)?'':` id="paper-${key}"`
  used.add(key)
  return `<div class="chapter-sheet"${anchor}>${sheet(id,page,t(en,es),t(noteEn,noteEs),details[key])}</div>`
 }
 const documents=(...keys)=>`<aside class="chapter-papers" aria-label="${t('Source pages','Páginas de las fuentes')}">${keys.map(card).join('')}</aside>`
 // Preserve the existing year switcher and the side-by-side photo comparisons.
 documents.table=()=>card('retail')
 documents.comparison=(page,label)=>`<div class="chapter-sheet">${sheet(58,page,label,'')}</div>`
 return documents
}
