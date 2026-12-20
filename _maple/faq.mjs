// The City's project page links this November 2024 edition. Page numbers refer to the printed PDF.
const project='https://dallascityhall.com/departments/transportation/Pages/Maple-Avenue-Safety-Project.aspx'
const pdf='https://dallascityhall.com/departments/transportation/Documents/Vision%20Zero/Maple%20Avenue/FAQ_Maple-Ave_11192024.pdf'
const pages=[0,2,4,7,8,9,9,11,12,12,13]

export function faq({t,base,time,icon,escape}){
 const groups=[]
 function topic(id,en,es){groups.push({id,title:t(en,es),items:[]})}
 // A City citation or film cue belongs only to its own paragraph.
 function ask(id,en,es,city,film,route,label,etiqueta){
  const row={id,title:t(en,es),route,label:t(label,etiqueta)}
  if(city){
   const [number,a,b,page=pages[number]]=city
   row.city={number,page,copy:t(a,b)}
  }
  if(film){
   const [cue,a,b]=film
   row.film={cue,copy:t(a,b)}
  }
  groups.at(-1).items.push(row)
 }
 topic('proposal','The proposal','La propuesta')
 ask('lanes','Would Maple have two lanes or three?','¿Maple tendría dos o tres carriles?',
  [4,'Dallas proposes three motor vehicle lanes, including a shared turn lane.','Dallas propone tres carriles para vehículos, incluido uno central para giros.'],
  [1061,'You would drive in one through lane each way. Drivers turning left could wait in the middle. The two bike lanes are separate. The layout varies near some driveways and intersections.','Habría un carril de circulación por sentido. Quienes giren a la izquierda podrían esperar en el centro. Las dos ciclovías son aparte. El diseño varía cerca de algunas entradas e intersecciones.'],
  'street/?model=3','Compare the lanes in 3D','Compara los carriles en 3D')
 ask('when','Has Dallas approved the design? When would work start?','¿Ya se aprobó el diseño? ¿Cuándo empezarían las obras?',
  [10,'The 2024 timetable anticipated a Council vote before detailed design, with more opportunities for public input.','El calendario de 2024 preveía una votación del Concejo antes del diseño detallado y más oportunidades para opinar.'],
  [2199,'The 2026 funding discussed in the film covers planning and design for five corridors, including Maple. The 2024 drawing can still change. We have no confirmed construction start date.','Los fondos de 2026 que mencionamos cubren la planificación y el diseño de cinco corredores, entre ellos Maple. El plano de 2024 aún puede cambiar. No tenemos una fecha confirmada de inicio de obras.'],
  'corrections/','Check project updates and funding records','Consulta novedades y documentos de financiación')
 ask('sidewalks','What would change for people walking or taking the bus?','¿Qué cambiaría para quienes caminan o toman el autobús?',
  null,[640,'The 2024 proposal included crossing beacons at four locations, sidewalk repairs, moving two bus stops and consolidating two others. At Clara and Denton, the distance from the stop to the crosswalk helps explain why placement matters.','La propuesta de 2024 incluía señales luminosas en cuatro cruces, reparaciones de banquetas, el traslado de dos paradas y la consolidación de otras dos. En Clara y Denton se ve por qué importa la distancia entre la parada y el cruce.'],
  'street/?model=clara','See the bus stop at Clara','Mira la parada en Clara')
 ask('alternatives','Why not just add lights, speed humps or enforcement?','¿Por qué no basta con semáforos, topes o vigilancia?',
  [3,'Dallas favors combining crossings and lighting with lane changes. Signals need justification. It rules out speed humps here and cites limits on police coverage.','Dallas prefiere combinar cruces e iluminación con cambios de carriles. Los semáforos requieren justificación. Descarta los topes aquí y señala los límites de la vigilancia policial.'],
  [2118,'We looked back at decades of lighting, sidewalk work and enforcement on Maple. A driver who stops at a crossing can still hide a pedestrian from a driver in the next lane. Changing the layout addresses that specific hazard.','Repasamos décadas de mejoras de iluminación y banquetas y de vigilancia en Maple. Un auto detenido puede ocultar a un peatón para quien conduce en el carril de al lado. El cambio de diseño aborda ese riesgo.'],
  'timeline/?topic=design','Follow the history of street changes','Consulta la historia de los cambios viales')

 topic('traffic','Traffic and emergency access','Tráfico y emergencias')
 ask('capacity','Would removing a lane cut traffic capacity in half?','¿Se reduciría a la mitad la capacidad de la calle?',
  [4,'No. Left turns already block through traffic. A turn lane separates those movements.','No. Los giros a la izquierda ya bloquean el paso. Un carril de giro separa esos movimientos.'],
  [1415,'Our estimate for the busiest hour on today’s four lanes reached 59% of capacity. A queue at a red light can form even when there is room for more traffic over the full hour.','Nuestra estimación para la hora de mayor tráfico en los cuatro carriles actuales llegó al 59% de la capacidad. Puede formarse una fila en un semáforo aunque quede capacidad durante el resto de la hora.'],
  'capacity/','Compare noon and rush hour','Compara el mediodía y la hora pico')
 ask('delay','How much longer would my drive take?','¿Cuánto más tardaría en auto?',
  [4,'Dallas projected up to two extra minutes in its 2045 peak-hour scenarios.','Dallas proyectó hasta dos minutos más en los escenarios de hora pico de 2045.',9],
  [1733,'We modeled today’s demand. For the evening trip from Mockingbird to Oak Lawn, the three-lane scenario added 58 seconds on average. Our average and the City’s future maximum answer different questions. Your trip depends on where and when you drive.','Simulamos la demanda actual. En el viaje por la tarde de Mockingbird a Oak Lawn, el escenario de tres carriles añadió 58 segundos en promedio. Nuestro promedio y el máximo futuro municipal responden a preguntas distintas. Tu viaje depende de la ruta y la hora.'],
  'capacity/#rush','Compare the simulated trips','Compara los viajes simulados')
 ask('side-streets','Would drivers cut through residential streets?','¿Se desviaría el tráfico por calles residenciales?',
  [5,'Dallas estimated 5–10% might reroute in 2045, mostly toward Harry Hines and Oak Lawn. It proposed monitoring neighborhood traffic before and after changes.','Dallas estimó que entre el 5 y el 10% del tráfico podría desviarse en 2045, principalmente hacia Harry Hines y Oak Lawn. Propuso medir el tráfico residencial antes y después de los cambios.'],
  null,'math/#forecast','How to read the traffic forecast','Cómo interpretar el pronóstico de tráfico')
 ask('ambulances','Could ambulances and fire trucks get through?','¿Podrían pasar las ambulancias y los camiones de bomberos?',
  [7,'Dallas reports Fire-Rescue support and identifies the center lane as a possible route around queues.','Según Dallas, el departamento de bomberos apoya el proyecto y el carril central podría permitir el paso junto a las filas.'],
  [816,'We show the same problem in two layouts. On four lanes, drivers in adjacent queues need room to move aside. On three lanes, watch how the crew could use an open center lane. The clips illustrate possible paths. They do not measure response times.','Mostramos el mismo problema en dos diseños. Con cuatro carriles, los conductores de filas contiguas necesitan espacio para apartarse. Con tres, observa cómo se podría usar el carril central libre. Los videos ilustran trayectorias posibles y no miden tiempos de respuesta.'],
  'playback/#ambulance','Play both ambulance scenarios','Reproduce los dos casos de ambulancias')
 ask('pickup','What happens at school pickup?','¿Qué pasa a la salida de clases?',
  null,[1247,'In one simulation with both schools sharing a campus, the line reached Maple for about 20 minutes in separate intervals, even with four lanes. We also tested fewer students and a temporary southbound lane at dismissal. These are scenarios, and the City has not committed to that temporary lane in the plan we reviewed.','En una simulación con dos escuelas en el mismo plantel, la fila llegó a Maple durante unos 20 minutos en intervalos separados, incluso con cuatro carriles. También probamos menos alumnos y un carril temporal hacia el sur a la salida. Es una opción que simulamos y no figura como compromiso en el plan municipal que revisamos.'],
  'pickup/','Compare the school pickup scenarios','Compara los escenarios de salida escolar')

 topic('safety','Crossings and crash data','Cruces y datos de choques')
 ask('risk','How serious is the safety problem on Maple?','¿Qué tan grave es el problema de seguridad en Maple?',
  [1,'Dallas counted 16 fatal or serious-injury crashes between Oak Lawn and Inwood from 2020 through its 2024 review.','Dallas contó 16 choques mortales o con lesiones graves entre Oak Lawn e Inwood desde 2020 hasta su revisión de 2024.'],
  [266,'Our film also looks at a longer stretch reaching Mockingbird and counts deaths over more years. We explain why one crash can account for two deaths and why the maps and charts cover different cases.','En la película también estudiamos un tramo más largo hasta Mockingbird y contamos muertes durante más años. Explicamos por qué un choque puede causar dos muertes y por qué los mapas y las gráficas incluyen casos distintos.'],
  'math/#deaths','How we counted 19 deaths','Cómo contamos 19 muertes')
 ask('crossings','How would three lanes make crossing safer?','¿Cómo ayudarían tres carriles a cruzar con más seguridad?',
  [2,'Dallas cites better visibility, shorter exposure to traffic and room for pedestrian islands.','Dallas señala mejor visibilidad, menos exposición al tráfico y espacio para refugios peatonales.'],
  [659,'Imagine a driver stops for you. A second driver can pass that car without seeing you. With one through lane each way, that second lane is gone. A center island can also let you cross one direction at a time.','Imagina que un conductor se detiene para dejarte cruzar. Otro puede rebasarlo sin verte. Con un solo carril de circulación por sentido desaparece ese segundo carril. Una isla central también permite cruzar un sentido a la vez.'],
  'street/?model=island','Watch the crossing in 3D','Mira el cruce en 3D')
 ask('who-crosses','How many people cross Maple?','¿Cuánta gente cruza Maple?',
  null,[424,'We counted 1,709 crossings on foot or by bike across 12 locations. The counts took place on different days and include repeat trips. A person going to a store and coming back can account for two crossings.','Contamos 1,709 cruces a pie o en bici en 12 lugares. Los conteos se hicieron en días distintos e incluyen viajes repetidos. Una persona que va a la tienda y regresa puede sumar dos cruces.'],
  'map/?layers=crossings','Find the count at each crossing','Consulta el conteo de cada cruce')
 ask('housing','Would addressing homelessness alone solve the safety problem?','¿Bastaría con atender la falta de vivienda para resolver el problema vial?',
  [9,'No. Dallas found that people injured or killed included both unhoused pedestrians and nearby apartment residents.','No. Dallas identificó entre las víctimas tanto a personas sin hogar como a residentes de apartamentos cercanos.'],
  [447,'We estimate that over 17,000 people live within a 15-minute walk of Maple and Hawthorne. People cross the street to reach schools, shops, parks and transit.','Estimamos que más de 17,000 personas viven a 15 minutos a pie de Maple y Hawthorne. La gente cruza para llegar a escuelas, tiendas, parques y transporte público.'],
  'map/?layers=walk','Explore the 15-minute walk','Explora la zona a 15 minutos a pie')
 ask('injuries','Why did we count seven serious crashes when the report said eight?','¿Por qué contamos siete choques graves si el reportaje mencionó ocho?',
  null,[1013,'The news report cited eight serious injuries. We searched TxDOT’s records independently of the City and found seven crashes classified as suspected serious among 109 nonfatal injury crashes. Slight differences in search criteria could explain the gap. We also counted crashes, while the report described people. We cannot confirm the exact reason.','El reportaje citó ocho lesiones graves. Consultamos los registros de TxDOT de forma independiente de la Ciudad. De 109 choques con lesiones sin muertes, siete se clasificaron con lesiones presuntamente graves. Pequeñas diferencias en los criterios de búsqueda podrían explicar la diferencia. Además, contamos choques y el reportaje habló de personas. No podemos confirmar la causa exacta.'],
  'math/#injuries','Check the dates and selection criteria','Consulta las fechas y los criterios')

 topic('business','Shops and customers','Negocios y clientes')
 ask('businesses','Would the redesign hurt local businesses?','¿Perjudicaría el rediseño a los negocios locales?',
  [6,'Dallas sees potential benefits from easier access and proposed tracking sales and property taxes.','Dallas prevé posibles beneficios por el mejor acceso y propuso seguir las ventas y los impuestos prediales.'],
  [1847,'We looked at Lower Greenville, where street changes happened alongside other investments and policy changes. Beverage receipts tell us about one part of local business. They cannot isolate the effect of lane changes or predict sales for a particular Maple shop.','Estudiamos Lower Greenville, donde los cambios viales coincidieron con otras inversiones y medidas. Los ingresos por bebidas solo reflejan una parte del comercio. No permiten aislar el efecto de los carriles ni predecir las ventas de una tienda de Maple.'],
  'compare/','Compare Maple and Lower Greenville','Compara Maple y Lower Greenville')
 ask('driveways','Could customers still turn left into Sunshine Cleaners?','¿Podrían los clientes girar a la izquierda para entrar a Sunshine Cleaners?',
  null,[1165,'Near the tollway, the 2024 drawing leaves a gap in the center turn lane at Sunshine Cleaners. We explore shortening the median to make room for a turn lane. This idea would affect the bike buffer and needs design review.','Cerca de la autopista de cuota, el plano de 2024 interrumpe el carril central de giro frente a Sunshine Cleaners. Exploramos acortar el camellón para dar espacio al giro. La idea afectaría la separación de la ciclovía y requiere una revisión del diseño.'],
  'pushback/#s3','Read about driveway access','Consulta el acceso al negocio')
 ask('lunch','How much of a lunch trip to Avila’s is on Maple?','¿Qué parte del viaje a Avila’s se hace por Maple?',
  null,[1652,'On the example drive from downtown, about half a mile of a 3.2-mile trip is on Maple. That puts about 84% of the distance on other streets. Our three examples let you change speed on Maple and see how many seconds that adds.','En el viaje de ejemplo desde el centro, cerca de media milla de un total de 3.2 millas pasa por Maple. Aproximadamente el 84% del recorrido pasa por otras calles. En nuestros tres ejemplos puedes cambiar la velocidad en Maple y ver cuántos segundos se suman.'],
  'drive/','Try all three routes','Prueba las tres rutas')

 topic('input','Public meetings and next steps','Reuniones y participación')
 ask('notice','Were residents and merchants notified?','¿Se avisó a los vecinos y comerciantes?',
  [8,'Dallas describes postcards to property owners within 200 feet, email, social media and press outreach.','Dallas menciona postales a propietarios a menos de 200 pies, correos, redes sociales y difusión en la prensa.'],
  [885,'Merchants said they never received notice. A postcard addressed to a property owner may miss a tenant who runs a shop. We cannot verify who received each notice.','Comerciantes dijeron que nunca recibieron aviso. Una postal dirigida al propietario puede no llegar a quien renta el local. No podemos verificar quién recibió cada aviso.'],
  'sources/#g0','Read the local coverage','Consulta la cobertura local')
 ask('participate','How can I weigh in now?','¿Cómo puedo participar ahora?',
  [10,'The 2024 survey closed November 20. Dallas anticipated more public input as planning progressed.','La encuesta de 2024 cerró el 20 de noviembre. Dallas preveía más oportunidades de participación.'],
  [2251,'Tell your council member which crossing, bus stop or driveway you use, when you use it and what you would change. Talk with a local merchant or join us at a neighborhood meeting.','Dile a tu representante qué cruce, parada o entrada usas, cuándo y qué cambiarías. Habla con un comerciante local o acompáñanos a una reunión vecinal.'],
  'action/','Find your representative and draft a message','Busca a tu representante y redacta un mensaje')
 return renderFAQ(groups,{t,base,time,icon,escape})
}

function renderFAQ(groups,{t,base,time,icon,escape}){
 const rows=groups.flatMap(g=>g.items)
 const index=rows.map(({id,title,city,film})=>['faq',title,base+'faq/#'+id,[city?.copy,film?.copy].filter(Boolean).join(' ')])
 const entry=({id,title,city,film,route,label})=>`<details class="answer" id="${id}">
 <summary>${escape(title)}</summary>
 <div class="answerbody">
 ${city?`<div class="cityanswer"><p class="attribution">${t('City of Dallas','Ciudad de Dallas')} <a href="${pdf}#page=${city.page}">${t('Question','Pregunta')} ${city.number} · ${t('p.','pág.')} ${city.page} ↗</a></p><p>${escape(city.copy)}</p></div>`:''}
 ${film?`<div class="filmanswer"><p class="attribution">Dallas Urbanists <a href="${base}transcript/#t${film.cue}">${t('Transcript','Transcripción')} · ${time(film.cue)}</a></p><p>${escape(film.copy)}</p></div>`:''}
 <div class="answerlinks"><a class="trace" href="${base}${route}">${label} ${icon('arrow')}</a><a class="answer-share" href="#${id}">${t('Copy link','Copiar enlace')}</a></div>
 </div></details>`
 const heading=t('Frequently asked questions','Preguntas frecuentes')
 const home=`<div class="homefaq"><h3><a href="${base}faq/">${heading} ${icon('arrow')}</a></h3><div>${['lanes','delay','ambulances'].map(id=>`<a href="${base}faq/#${id}">${rows.find(r=>r.id===id).title}</a>`).join('')}</div></div>`
 const body=`<div class="faqpage">
 <div class="faqintro"><p>${t('We’ve summarized all ten questions from the City’s November 2024 FAQ and added questions from the film. Open a question to see who said what and check the sources.','Resumimos las diez preguntas de la Ciudad de noviembre de 2024 y añadimos otras de la película. Abre una pregunta para ver quién respondió y consultar las fuentes.')}</p>
 <p><a href="${pdf}">${t('Original City FAQ (PDF)','Documento municipal (PDF en inglés)')} ↗</a> <a href="${project}">${t('City project page','Página del proyecto municipal')} ↗</a></p></div>
 <div class="faqtools" id="questions">
 <label hidden class="search">${icon('search')}<input type="search" id="question-search" aria-label="${t('Search questions and answers','Buscar preguntas y respuestas')}" placeholder="${t('Try “traffic” or “school”','Prueba «tráfico» o «escuela»')}"><span role="status"></span></label>
 <nav aria-label="${t('FAQ topics','Temas de las preguntas')}">${groups.map(g=>`<a href="#${g.id}">${g.title}</a>`).join('')}</nav>
 <button class="textbtn" hidden id="reset-faq">${t('Clear search','Borrar búsqueda')}</button>
 </div>
 <div class="faqresults"><p hidden id="no-answers">${t('No matches here. Try a shorter phrase or','Sin resultados. Prueba con menos palabras o')} <button class="textbtn" id="search-more">${t('search the whole site','busca en todo el sitio')}</button>.</p>
 ${groups.map(g=>`<section id="${g.id}"><h2>${g.title}</h2>${g.items.map(entry).join('')}</section>`).join('')}
 <a class="faqback" href="#questions">↑ ${t('Find another question','Buscar otra pregunta')}</a>
 </div></div>`
 return {home,body,index}
}
