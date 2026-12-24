import {extras} from './research-library/references.mjs'
import {faqDocuments} from './faq-docs.mjs'
import {cityFAQ} from './research-library/archive.mjs'
// The City's project page links this November 2024 edition. Page numbers refer to the printed PDF.
const project=sources[77][2]
const pdf=sources[27][2].split('#')[0]
import {sources} from './library.mjs'
const pages=[0,2,4,7,8,9,9,11,12,12,13]

export function faq({t,base,time,icon,escape,videoId='7TEzV22Auws'}){
 const documents=faqDocuments(t,escape)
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
 topic('proposal','Proposed road diet','Redistribución de carriles propuesta')
 ask('definition','What is a road diet?','¿Qué es una redistribución de carriles?',
  null,[630,'On Maple, Dallas proposed using the same 44 feet between curbs differently. Today there are two through lanes each way. The new layout would move drivers waiting to turn left into a shared lane and set aside space for bicycles along both curbs.','Dallas propuso redistribuir los mismos 44 pies entre los bordillos de Maple. Hoy hay dos carriles de paso por sentido. El nuevo diseño llevaría a quienes esperan para girar a la izquierda a un carril compartido y reservaría espacio para bicicletas junto a ambos bordillos.'],
  'road-diet/#proposal','See the four proposed changes','Ver los cuatro cambios propuestos')
 ask('block','What would change near my home or business?','¿Qué cambiaría cerca de mi casa o negocio?',
  null,[620,'The July 2024 concept covers Maple from Oak Lawn Avenue to Mockingbird Lane. Turn lanes, medians and crossings vary by block. Choose the nearest cross street on the drawing, then zoom in to see your driveway or stop. The design could still change.','El proyecto de julio de 2024 abarca Maple desde Oak Lawn Avenue hasta Mockingbird Lane. Los giros, camellones y cruces varían por cuadra. Elige la calle transversal más cercana y amplía el plano para ver tu entrada o parada. El diseño aún podría cambiar.'],
  'road-diet/#roll-map','Open the full corridor plan','Abrir el plano completo')
 ask('lanes','Would Maple have two lanes or three?','¿Maple tendría dos o tres carriles?',
  [4,'Dallas proposes three motor vehicle lanes, including a shared turn lane.','Dallas propone tres carriles para vehículos, incluido uno central para giros.'],
  [1061,'You would drive in one through lane each way. Drivers turning left could wait in the middle. The two bike lanes are separate. The layout varies near some driveways and intersections.','Habría un carril de circulación por sentido. Quienes giren a la izquierda podrían esperar en el centro. Las dos ciclovías son aparte. El diseño varía cerca de algunas entradas e intersecciones.'],
  'road-diet/#model-4','Compare the lanes in 3D','Compara los carriles en 3D')
 ask('when','Has Dallas approved the design? When would work start?','¿Ya se aprobó el diseño? ¿Cuándo empezarían las obras?',
  [10,'The 2024 timetable anticipated a Council vote before detailed design, with more opportunities for public input.','El calendario de 2024 preveía una votación del Concejo antes del diseño detallado y más oportunidades para opinar.'],
  [2199,'Dallas authorized acceptance of federal funding in June 2026. The records we reviewed give no confirmed construction start date for Maple.','Dallas autorizó la aceptación de fondos federales en junio de 2026. Los documentos que revisamos no indican una fecha confirmada de inicio de obras en Maple.'],
  'worth-the-drive/#funding','Check the funding records','Consulta los documentos de financiación')
 ask('sidewalks','What would change for people walking or taking the bus?','¿Qué cambiaría para quienes caminan o toman el autobús?',
  null,[640,'The 2024 proposal included crossing beacons at four locations, sidewalk repairs, moving two bus stops and consolidating two others. At Clara and Denton, the distance from the stop to the crosswalk helps explain why placement matters.','La propuesta de 2024 incluía señales luminosas en cuatro cruces, reparaciones de banquetas, el traslado de dos paradas y la consolidación de otras dos. En Clara y Denton se ve por qué importa la distancia entre la parada y el cruce.'],
  'road-diet/#paper-clara','See the bus stop at Clara','Mira la parada en Clara')
 ask('alternatives','Why not just add lights, speed humps or enforcement?','¿Por qué no basta con semáforos, topes o vigilancia?',
  [3,'Dallas favors combining crossings and lighting with lane changes. Signals need justification. It rules out speed humps here and cites limits on police coverage.','Dallas prefiere combinar cruces e iluminación con cambios de carriles. Los semáforos requieren justificación. Descarta los topes aquí y señala los límites de la vigilancia policial.'],
  [2118,'We looked back at decades of lighting, sidewalk work and enforcement on Maple. A driver who stops at a crossing can still hide a pedestrian from a driver in the next lane. Changing the layout addresses that specific hazard.','Repasamos décadas de mejoras de iluminación y banquetas y de vigilancia en Maple. Un auto detenido puede ocultar a un peatón para quien conduce en el carril de al lado. El cambio de diseño aborda ese riesgo.'],
  'worth-the-drive/#revival','See what Dallas has tried on Maple','Conoce las medidas que Dallas ha probado en Maple')

 ask('bikes','Would the bike lanes be protected?','¿Las ciclovías tendrían protección física?',
  null,[630,'The proposal shows bike lanes along the curbs. A painted buffer separates space on the pavement. Physical protection would require something like a raised curb or posts. The concept does not establish continuous physical protection along all of Maple. Check the markings at driveways and intersections on the plan.','El plano muestra ciclovías junto a los bordillos. Una franja pintada separa espacios en el pavimento. La protección física requiere elementos como bordillos elevados o postes. El proyecto no confirma una barrera continua en toda Maple. Revisa las marcas cerca de entradas y cruces en el plano.'],
  'neighborhood/#right-hook','See how a turning car crosses a bike’s path','Ver cómo un auto que gira cruza la trayectoria de una bicicleta')
 ask('accessibility','What changes would help wheelchair users?','¿Qué cambios ayudarían a quienes usan silla de ruedas?',
  null,[640,'A raised seam can catch a wheelchair’s small front wheels. Sidewalk repairs, accessible ramps and shorter routes between bus stops and crossings all matter. The 2024 concept includes sidewalk work. We would still check the final curb ramps and the clear path along each block.','Un desnivel puede trabar las ruedas delanteras de una silla de ruedas. Importan las reparaciones, las rampas accesibles y la distancia entre la parada y el cruce. El proyecto de 2024 incluye obras en las aceras. Aún habría que revisar las rampas y el paso libre en cada cuadra.'],
  'road-diet/#paper-sidewalks','See the sidewalk plans','Ver los planes para las banquetas')
 topic('traffic','Traffic and emergency access','Tráfico y emergencias')
 ask('capacity','Would removing a lane cut traffic capacity in half?','¿Se reduciría a la mitad la capacidad de la calle?',
  [4,'No. Left turns already block through traffic. A turn lane separates those movements.','No. Los giros a la izquierda ya bloquean el paso. Un carril de giro separa esos movimientos.'],
  [1415,'Our estimate for the busiest hour on today’s four lanes reached 59% of capacity. A queue at a red light can form even when there is room for more traffic over the full hour.','Nuestra estimación para la hora de mayor tráfico en los cuatro carriles actuales llegó al 59% de la capacidad. Puede formarse una fila en un semáforo aunque quede capacidad durante el resto de la hora.'],
  'pushback/#s1','Compare noon and rush hour','Compara el mediodía y la hora pico')
 ask('delay','How much longer would my drive take?','¿Cuánto más tardaría en auto?',
  [4,'Dallas projected up to two extra minutes in its 2045 peak-hour scenarios.','Dallas proyectó hasta dos minutos más en los escenarios de hora pico de 2045.',9],
  [1708,'For 949 matched trips toward Oak Lawn between 5:15 and 6:15 p.m., the average went from 6:46 to 7:44. Trips taking at least eight minutes rose from 22 to 321. We held demand constant over the full 2.42 miles. An average with today’s demand and a future peak-hour maximum answer different questions.','En 949 viajes comparables hacia Oak Lawn entre las 5:15 y las 6:15 p. m., el promedio pasó de 6:46 a 7:44. Los viajes de ocho minutos o más pasaron de 22 a 321. Mantuvimos la misma demanda en las 2.42 millas. Un promedio con la demanda actual y un máximo futuro en hora pico responden a preguntas distintas.'],
  'pushback/#delay','Compare the simulated trips','Compara los viajes simulados')
 ask('side-streets','Would drivers cut through residential streets?','¿Se desviaría el tráfico por calles residenciales?',
  [5,'Dallas estimated 5–10% might reroute in 2045, mostly toward Harry Hines and Oak Lawn. It proposed monitoring neighborhood traffic before and after changes.','Dallas estimó que entre el 5 y el 10% del tráfico podría desviarse en 2045, principalmente hacia Harry Hines y Oak Lawn. Propuso medir el tráfico residencial antes y después de los cambios.'],
  null,'#monitor','What happens after the change?','¿Qué pasa después del cambio?')
 ask('ambulances','Could ambulances and fire trucks get through?','¿Podrían pasar las ambulancias y los camiones de bomberos?',
  [7,'Dallas reports Fire-Rescue support and identifies the center lane as a possible route around queues.','Según Dallas, el departamento de bomberos apoya el proyecto y el carril central podría permitir el paso junto a las filas.'],
  [816,'We show the same problem in two layouts. On four lanes, drivers in adjacent queues need room to move aside. On three lanes, watch how the crew could use an open center lane. The clips illustrate possible paths. They do not measure response times.','Mostramos el mismo problema en dos diseños. Con cuatro carriles, los conductores de filas contiguas necesitan espacio para apartarse. Con tres, observa cómo se podría usar el carril central libre. Los videos ilustran trayectorias posibles y no miden tiempos de respuesta.'],
  'road-diet/#emergency','Play both ambulance scenarios','Reproduce los dos casos de ambulancias')
 ask('pickup','What happens at school pickup?','¿Qué pasa a la salida de clases?',
  null,[1247,'In one simulation with both schools sharing a campus, the line reached Maple for about 20 minutes in separate intervals, even with four lanes. We also tested fewer students and a temporary southbound lane at dismissal. These are scenarios, and the City has not committed to that temporary lane in the plan we reviewed.','En una simulación con dos escuelas en el mismo plantel, la fila llegó a Maple durante unos 20 minutos en intervalos separados, incluso con cuatro carriles. También probamos menos alumnos y un carril temporal hacia el sur a la salida. Es una opción que simulamos y no figura como compromiso en el plan municipal que revisamos.'],
  'pushback/#replay','Compare the school pickup scenarios','Compara los escenarios de salida escolar')

 ask('simulation','How reliable are your traffic simulations?','¿Qué tan confiables son sus simulaciones de tráfico?',
  null,[1393,'We tested the same trips in different layouts using SUMO. We used local traffic counts and DART schedules and varied arrivals across runs. We did not have the actual signal timing plans or detailed school loading observations. The comparison is useful for testing assumptions. Your commute can differ.','Usamos SUMO para comparar los mismos viajes con distintas configuraciones. Usamos conteos locales y horarios de DART y variamos las llegadas en varias simulaciones. Faltaban los tiempos reales de los semáforos y observaciones detalladas de la salida escolar. La comparación permite probar supuestos. Tu viaje puede ser distinto.'],
  'pushback/#s1','Inspect the traffic model','Examinar el modelo de tráfico')
 ask('monitor','What if the changes make traffic worse?','¿Qué pasa si los cambios empeoran el tráfico?',
  [10,'Dallas said it would monitor Maple and nearby streets after implementation to see whether adjustments are needed. Its response on cut-through traffic also calls for before-and-after counts on residential streets.','Dallas indicó que vigilaría Maple y las calles cercanas después de las obras para decidir si hacen falta ajustes. También propuso conteos antes y después en calles residenciales.'],
  [null,'We would ask Dallas to publish travel times by direction, pickup queues, crash trends and residential counts. Reporting a cross street, date and time helps the City check a specific problem. The FAQ gives no automatic trigger for reversing the project.','Pediríamos que Dallas publique tiempos de viaje por sentido, filas escolares, tendencias de choques y conteos residenciales. Indicar la calle, la fecha y la hora ayuda a investigar un problema. El documento municipal no establece un criterio automático para revertir el proyecto.'],
  'action/','Share the documentary with your representative','Comparte el documental con tu representante')
 topic('safety','Crossings and neighbors','Cruces y vecindario')
 ask('risk','How serious is the safety problem on Maple?','¿Qué tan grave es el problema de seguridad en Maple?',
  [1,'Dallas counted 16 fatal or serious-injury crashes between Oak Lawn and Inwood from 2020 through its 2024 review.','Dallas contó 16 choques mortales o con lesiones graves entre Oak Lawn e Inwood desde 2020 hasta su revisión de 2024.'],
  [266,'Our film also looks at a longer stretch reaching Mockingbird and counts deaths over more years. We explain why one crash can account for two deaths and why the maps and charts cover different cases.','En la película también estudiamos un tramo más largo hasta Mockingbird y contamos muertes durante más años. Explicamos por qué un choque puede causar dos muertes y por qué los mapas y las gráficas incluyen casos distintos.'],
  'crash-course/#crash-map','How we counted 19 deaths','Cómo contamos 19 muertes')
 ask('crossings','How would three lanes make crossing safer?','¿Cómo ayudarían tres carriles a cruzar con más seguridad?',
  [2,'Dallas cites better visibility, shorter exposure to traffic and room for pedestrian islands.','Dallas señala mejor visibilidad, menos exposición al tráfico y espacio para refugios peatonales.'],
  [659,'Imagine a driver stops for you. A second driver can pass that car without seeing you. With one through lane each way, that second lane is gone. A center island can also let you cross one direction at a time.','Imagina que un conductor se detiene para dejarte cruzar. Otro puede rebasarlo sin verte. Con un solo carril de circulación por sentido desaparece ese segundo carril. Una isla central también permite cruzar un sentido a la vez.'],
  'road-diet/#model-island','Watch the crossing in 3D','Mira el cruce en 3D')
 ask('who-crosses','How many people cross Maple?','¿Cuánta gente cruza Maple?',
  null,[424,'We counted 1,709 crossings on foot or by bike across 12 locations. The counts took place on different days and include repeat trips. A person going to a store and coming back can account for two crossings.','Contamos 1,709 cruces a pie o en bici en 12 lugares. Los conteos se hicieron en días distintos e incluyen viajes repetidos. Una persona que va a la tienda y regresa puede sumar dos cruces.'],
  'neighborhood/#s3','Find the count at each crossing','Consulta el conteo de cada cruce')
 ask('housing','Would addressing homelessness alone solve the safety problem?','¿Bastaría con atender la falta de vivienda para resolver el problema vial?',
  [9,'No. Dallas found that people injured or killed included both unhoused pedestrians and nearby apartment residents.','No. Dallas identificó entre las víctimas tanto a personas sin hogar como a residentes de apartamentos cercanos.'],
  [447,'We estimate that over 17,000 people live within a 15-minute walk of Maple and Hawthorne. People cross the street to reach schools, shops, parks and transit.','Estimamos que más de 17,000 personas viven a 15 minutos a pie de Maple y Hawthorne. La gente cruza para llegar a escuelas, tiendas, parques y transporte público.'],
  'neighborhood/#s1','Explore the 15-minute walk','Explora la zona a 15 minutos a pie')
 topic('walking','Speed and street safety','Velocidad y seguridad vial')
 ask('speeds','How fast are people actually driving on Maple?','¿A qué velocidad se maneja en Maple?',
  null,[696,'The posted speed limit was 30 mph. City staff reported an 85th percentile speed of 38 mph. That means roughly 85% of drivers traveled at or below 38 mph and 15% went faster. We don’t have the individual readings.','El límite indicado era de 30 mph. La Ciudad informó que el percentil 85 fue de 38 mph. Eso significa que cerca del 85% de los conductores circulaba a 38 mph o menos y el 15% iba más rápido. No tenemos las mediciones individuales.'],
  'road-diet/#traffic','Read the speed discussion','Leer sobre las velocidades')
 ask('impact','Does a 10 mph difference really matter?','¿De verdad importan 10 mph de diferencia?',
  null,[711,'The historic estimates used in the film put pedestrian survival at about 95% at an impact speed of 20 mph, 55% at 30 mph and 15% at 40 mph. Impact speed is the speed at the moment of contact. These estimates include injured survivors and cannot predict an individual outcome.','Según las estimaciones históricas de la película, la supervivencia peatonal es de aproximadamente 95% a 20 mph, 55% a 30 mph y 15% a 40 mph. La velocidad de impacto es la del momento del contacto. Estas estimaciones incluyen a sobrevivientes con lesiones y no predicen un caso individual.'],
  'road-diet/#speed','Read the impact studies','Consultar los estudios de impacto')
 ask('drivers','How could a road diet protect drivers too?','¿Cómo ayudaría el cambio de carriles a los conductores?',
  null,[735,'A driver waiting to turn left could leave the through lane before stopping. Drivers behind would have less reason to brake suddenly or weave around a waiting car. The City’s crash review identified angle, left-turn, rear-end and sideswipe crashes among the most common types on Maple.','Quien espera para girar a la izquierda podría salir del carril de paso antes de detenerse. Quienes vienen detrás tendrían menos motivos para frenar de golpe o cambiar de carril. Entre los choques frecuentes en Maple, la Ciudad identificó los de ángulo, giro a la izquierda, alcance y roce lateral.'],
  'road-diet/#s1','Compare three driving situations','Comparar tres situaciones al volante')
 topic('evidence','Crash records and research','Registros de choques y estudios')
 ask('counts','Why have I heard different numbers of deaths?','¿Por qué circulan cifras distintas de muertes?',
  null,[961,'A count depends on the end date, the stretch of road and whether nearby crashes are included. We found 19 deaths in 18 crashes on or near Maple from 2001 through our December 2026 review. The shorter windows below count only deaths on Maple. Change the end date to compare them.','Influyen la fecha de corte, el tramo y si se incluyen los choques cercanos. Hallamos 19 muertes en 18 choques en Maple o cerca de ella entre 2001 y nuestra revisión de diciembre de 2026. Los períodos más cortos de la gráfica solo cuentan muertes en Maple. Cambia la fecha de corte para compararlos.'],
  'pushback/#years','Check the dates and map','Revisar las fechas y el mapa')
 ask('severity','How reliable are police reports about injuries?','¿Qué tan precisos son los informes policiales sobre las lesiones?',
  null,[1023,'Officers classify injuries using what they can observe or learn when they file the report. A hospital can later find a more serious injury. A Texas study matched police reports to trauma data in Harris County. We cannot use that study to reclassify any individual Maple crash.','Los agentes clasifican las lesiones con la información disponible al levantar el informe. El hospital puede descubrir una lesión más grave después. Un estudio de Texas comparó informes policiales y datos hospitalarios en el condado de Harris. Ese estudio no permite reclasificar un choque específico de Maple.'],
  'pushback/#injuries','Read how injuries were classified','Ver cómo se clasificaron las lesiones')
 ask('reduction','Where does the 47% crash reduction come from?','¿De dónde sale la reducción del 47% en choques?',
  null,[652,'Federal researchers studied 45 streets converted from four lanes to three. The smaller Iowa group saw the largest estimated reduction. Across all sites, the estimate was 29% fewer crashes of all types. No one has measured an after-conversion rate on Maple.','Investigadores federales estudiaron 45 sitios que pasaron de cuatro carriles a tres. La mayor reducción estimada se dio en el grupo de Iowa. Al combinar todos los sitios, estimaron un 29% menos de choques de todo tipo. Aún no hay una medición posterior al cambio en Maple.'],
  'road-diet/#s3','Compare the study locations','Comparar los lugares estudiados')
 ask('injuries','Why did we count seven serious crashes when the report said eight?','¿Por qué contamos siete choques graves si el reportaje mencionó ocho?',
  null,[1013,'The news report cited eight serious injuries. We ran our own search separately from the City. We counted 109 nonfatal injury crashes with Maple as the primary street from January 2019 through October 2023. Small differences in the search criteria or counting people versus crashes could explain the gap. We cannot confirm the reason.','El reportaje citó ocho lesiones graves. Hicimos la búsqueda por separado de la Ciudad. Contamos 109 choques con lesiones sin muertes en los que Maple era la calle principal entre enero de 2019 y octubre de 2023. Las diferencias en los criterios de búsqueda o en contar personas o choques podrían explicar la discrepancia. No conocemos la causa exacta.'],
  'pushback/#injuries','Check the dates and selection criteria','Consulta las fechas y los criterios')

 topic('business','Shops and customers','Negocios y clientes')
 ask('businesses','Would the redesign hurt local businesses?','¿Perjudicaría el rediseño a los negocios locales?',
  [6,'Dallas sees potential benefits from easier access and proposed tracking sales and property taxes.','Dallas prevé posibles beneficios por el mejor acceso y propuso seguir las ventas y los impuestos prediales.'],
  [1847,'We looked at Lower Greenville, where street changes happened alongside other investments and policy changes. Beverage receipts tell us about one part of local business. They cannot isolate the effect of lane changes or predict sales for a particular Maple shop.','Estudiamos Lower Greenville, donde los cambios viales coincidieron con otras inversiones y medidas. Los ingresos por bebidas solo reflejan una parte del comercio. No permiten aislar el efecto de los carriles ni predecir las ventas de una tienda de Maple.'],
  'worth-the-drive/#s2','Compare Maple and Lower Greenville','Compara Maple y Lower Greenville')
 ask('driveways','Could customers still turn left into Sunshine Cleaners?','¿Podrían los clientes girar a la izquierda para entrar a Sunshine Cleaners?',
  null,[1165,'Near the tollway, the 2024 drawing leaves a gap in the center turn lane at Sunshine Cleaners. We explore shortening the median to make room for a turn lane. This idea would affect the bike buffer and needs design review.','Cerca de la autopista de cuota, el plano de 2024 interrumpe el carril central de giro frente a Sunshine Cleaners. Exploramos acortar el camellón para dar espacio al giro. La idea afectaría la separación de la ciclovía y requiere una revisión del diseño.'],
  'pushback/#s3','Read about driveway access','Consulta el acceso al negocio')
 ask('lunch','How much of a lunch trip to Avila’s is on Maple?','¿Qué parte del viaje a Avila’s se hace por Maple?',
  null,[1652,'About 84% of that drive is on other streets. Our three examples let you change speed on Maple and see how many seconds that adds.','Aproximadamente el 84% de ese recorrido pasa por otras calles. En nuestros tres ejemplos puedes cambiar la velocidad en Maple y ver cuántos segundos se suman.'],
  'pushback/#lunch','Try all three routes','Prueba las tres rutas')

 ask('greenville','Has Dallas tried this successfully before?','¿Ha funcionado un cambio parecido en Dallas?',
  null,[1847,'Lower Greenville went from four lanes to two and gained wider sidewalks and improved crossings. The district also saw new investment and policy changes. It shows that a busy commercial street can thrive with fewer lanes. It cannot tell us exactly what a Maple business would earn.','Lower Greenville pasó de cuatro carriles a dos y ganó aceras más anchas y mejores cruces. También hubo nuevas inversiones y cambios de políticas. El ejemplo muestra que una zona comercial puede prosperar con menos carriles. No permite calcular cuánto ganaría un negocio en Maple.'],
  'worth-the-drive/#s2','Explore the Greenville comparison','Explorar la comparación con Greenville')
 ask('parking','Will I lose parking or access to a driveway?','¿Se perderán estacionamientos o accesos a negocios?',
  null,[1165,'Parking spaces, access to a parking lot and the ability to turn left into it are three different questions. We have no confirmed block-by-block count of parking changes. Look up the driveway on the City’s drawing and check for a median. The Sunshine Cleaners example shows why the exact location matters.','Los cajones de estacionamiento, la entrada al lote y la posibilidad de girar a la izquierda para entrar son temas distintos. No tenemos un recuento confirmado de cambios por cuadra. Busca la entrada en el plano y revisa si hay un camellón. El caso de Sunshine Cleaners muestra por qué importa la ubicación.'],
  'road-diet/#roll-map','Find your driveway on the plan','Buscar la entrada en el plano')
 ask('construction','How long could construction disrupt businesses?','¿Cuánto tiempo podrían afectar las obras a los negocios?',
  [6,'In 2024 Dallas estimated that most restriping could take as little as two days. Crossings, signals and sidewalk work would take longer. The estimate was based on a design that avoided rebuilding the roadway and changing drainage.','En 2024 Dallas estimó que gran parte del repintado podría tomar apenas dos días. Los cruces, semáforos y aceras requerirían más tiempo. El cálculo suponía que no habría que reconstruir la calzada ni modificar el drenaje.',11],
  null,'worth-the-drive/#funding','Check the project status','Consultar el estado del proyecto')
 topic('input','Public meetings and next steps','Reuniones y participación')
 ask('money','Who is paying for the project? How much goes to Maple?','¿Quién paga el proyecto? ¿Cuánto le toca a Maple?',
  null,[2199,'The grant comes from the federal Safe Streets and Roads for All program. The City lists the Maple segment from Mockingbird Lane to the Dallas North Tollway. The broader 2024 concept extends to Oak Lawn. We do not have a confirmed Maple-only budget.','La subvención proviene del programa federal Safe Streets and Roads for All. La Ciudad identifica el tramo de Maple entre Mockingbird Lane y Dallas North Tollway. La propuesta de 2024 llega hasta Oak Lawn. No tenemos un presupuesto confirmado exclusivo para Maple.'],
  'worth-the-drive/#funding','See the five corridors and funding records','Ver los cinco corredores y documentos')
 ask('notice','Were residents and merchants notified?','¿Se avisó a los vecinos y comerciantes?',
  [8,'Dallas describes postcards to property owners within 200 feet, email, social media and press outreach.','Dallas menciona postales a propietarios a menos de 200 pies, correos, redes sociales y difusión en la prensa.'],
  [885,'Merchants said they never received notice. A postcard addressed to a property owner may miss a tenant who runs a shop. We cannot verify who received each notice.','Comerciantes dijeron que nunca recibieron aviso. Una postal dirigida al propietario puede no llegar a quien renta el local. No podemos verificar quién recibió cada aviso.'],
  'pushback/#voices','See the notice and meeting photos','Ver el aviso y las fotos de la reunión')
 ask('participate','How can I weigh in now?','¿Cómo puedo participar ahora?',
  [10,'The 2024 survey closed November 20. Dallas anticipated more public input as planning progressed.','La encuesta de 2024 cerró el 20 de noviembre. Dallas preveía más oportunidades de participación.'],
  [2251,'Watch Maple Avenue and share the link with your neighbors, local merchants, schools and elected representatives. Ask someone who knows Maple to watch it with you.','Mira Maple Avenue y comparte el enlace con tus vecinos, comerciantes de la zona, escuelas y representantes. Invita a alguien que conozca Maple a verlo contigo.'],
  'action/','Watch and share the documentary','Mira y comparte el documental')
 // The first sentence answers the question even with no scripts or media.
 // Each related key is also a stable, shareable anchor in both languages.
 const details={
  definition:['A road diet changes how the street’s width is divided among people driving, walking and biking.','Una redistribución cambia cómo se reparte el espacio de la calle entre quienes manejan, caminan y usan bicicleta.','lanes block','road diet restriping redesign reducción carriles rediseño dieta vial','guide'],
  block:['Find your cross street on the City’s 2024 plan.','Busca tu calle en el plano municipal de 2024.','driveways sidewalks','map maps roll plan neighborhood address intersection map mapa dirección cuadra cruce proyecto','plan','plan'],
  lanes:['Three motor vehicle lanes, two of them for through traffic.','Tres carriles para vehículos, dos de ellos de paso.','definition driveways','2 3 4 5 four five center turn restripe cuatro cinco central vuelta giro','plan','lanes'],
  when:['The 2024 proposal can still change. A funding vote does not settle the final design.','La propuesta de 2024 aún puede cambiar. La votación sobre los fondos deja abierto el diseño final.','money participate','status timeline approved approval yet date vote schedule start construction update estado calendario fecha aprobación voto inicio obras','resolution','grant'],
  sidewalks:['The proposal pairs sidewalk repairs with changes to crossings and bus stops.','La propuesta combina reparaciones de aceras con cambios en cruces y paradas de autobús.','accessibility block','DART transit bus buses bus stop sidewalks crosswalk beacons Clara Denton transporte público camión autobús aceras banquetas peatones paradas','plan','clara'],
  alternatives:['Lights help people see each other. The lane layout changes where a driver can pass.','El alumbrado ayuda a verse. Los carriles determinan dónde puede rebasar un conductor.','speeds crossings','enforcement police speeding traffic lights lighting tickets topes policía multas iluminación semáforos','project'],
  bikes:['The proposal includes bike lanes. Continuous physical protection is still an open question.','La propuesta incluye ciclovías. Queda por confirmar si tendrían protección física continua.','block crossings','bike bicycle cycling bikes cyclist protected buffer right hook bicicleta ciclistas ciclovía separación protección','plan'],
  accessibility:['A small change in sidewalk height can make a trip much harder.','Un pequeño desnivel en la acera puede complicar todo un trayecto.','sidewalks block','ADA ramps disability wheelchair curb sidewalk stroller silla ruedas accesibilidad discapacidad andadera banquetas carriola','plan','wheelchair'],
  capacity:['No. Two through lanes can carry more traffic when left turns have their own space.','No. Dos carriles de paso pueden mover más tráfico si los giros a la izquierda tienen su propio espacio.','delay simulation','50% congestion rush hour queue demand capacity backup congestión filas tráfico capacidad hora pico','hourly'],
  delay:['Our evening simulation added 58 seconds on average from Mockingbird to Oak Lawn.','En nuestra simulación vespertina, el viaje de Mockingbird a Oak Lawn tardó 58 segundos más en promedio.','capacity simulation','delay commute congestion rush hour driving duration travel time how long take cause extra slower 58 seconds 2 minutes 2045 demora retraso tiempo tráfico recorrido dos minutos','trips','delay'],
  'side-streets':['Some traffic could shift to other roads. The City expects most of that shift on major routes.','Parte del tráfico podría cambiar de ruta. La Ciudad prevé que la mayoría usaría otras avenidas.','capacity block','shortcut residential cut through cutthrough diversion rerouting neighborhoods atajo desvío colonias barrios vecindario','q5'],
  ambulances:['An open center lane could let crews pass a queue. Response times on Maple remain uncertain.','Un carril central libre podría permitir el paso. Aún se desconoce el efecto sobre los tiempos de respuesta en Maple.','lanes capacity','EMS EMT fire truck emergency ambulance hospital Parkland response time bomberos ambulancia emergencias paramédicos','emergency','ambulance'],
  pickup:['The school line can already reach Maple with four lanes.','La fila escolar ya puede alcanzar Maple con cuatro carriles.','simulation delay','school dropoff drop off pickup pick up carpool dismissal Montessori Onésimo Hernández Obadiah Knight Inwood DISD 5555 escuela salida escolar fila recoger niños','school','school'],
  simulation:['The simulations compare scenarios. They cannot tell you exactly how long tomorrow’s drive will take.','Las simulaciones comparan escenarios. No pueden predecir con precisión cuánto tardarás mañana.','capacity pickup','simulation SUMO assumptions AI model methodology methods data study research modelo supuestos metodología datos simulación estudio','model counts'],
  monitor:['The City proposed follow-up counts and adjustments if needed.','La Ciudad propuso conteos de seguimiento y ajustes de ser necesarios.','side-streets participate','monitor evaluation fail undo after changes monitoring residential follow up evaluación seguimiento revertir tráfico residencial','q5'],
  risk:['Dallas ranked Hudnall to Oak Lawn first on its 2022 list of high-injury pedestrian segments.','En 2022 Dallas colocó el tramo de Hudnall a Oak Lawn en primer lugar en su lista de tramos de alto riesgo peatonal.','counts injuries','dangerous vision zero death crash fatal pedestrian ranking 19 16 fatalities muertos peligro atropello peatones seguridad visión cero','records','years'],
  crossings:['One through lane each way removes a common blind spot at a crossing.','Un carril de paso por sentido elimina un punto ciego común en los cruces.','impact sidewalks','pedestrians crosswalk crossing refuge island blind spot Bomar Stutz peatones cruce refugio isla camellón','guide','crossing'],
  'who-crosses':['We counted trips across Maple. One person can make several.','Contamos cruces de Maple. Una persona puede cruzar varias veces.','housing sidewalks','pedestrian counts bike walking Hawthorne 1700 1709 peatones conteo bicicleta caminar cruces','crossings','walkcounts'],
  housing:['People with many different housing situations use Maple on foot.','Personas en distintas situaciones de vivienda recorren Maple a pie.','who-crosses crossings','homeless unhoused neighborhood population walking Maple Lawn vecinos vivienda sin hogar personas calle población','project'],
  speeds:['Roughly one driver in seven exceeded 38 mph, according to the City.','Según la Ciudad, alrededor de uno de cada siete conductores superó las 38 mph.','impact alternatives','speed speed limit speeding 30 mph 38 mph 85th percentile 15 velocidad límite exceso percentil','boards'],
  impact:['Yes. Even 10 mph can make a large difference in a pedestrian’s chances of surviving.','Sí. Una diferencia de 10 mph puede cambiar mucho la probabilidad de sobrevivir a un atropello.','speeds crossings','20 30 40 mph speed survival pedestrian risk fatality deaths peatones velocidad probabilidad mortalidad sobrevivir','ntsb','impact'],
  drivers:['Drivers could wait to turn left out of the path of through traffic.','Quien gira a la izquierda podría esperar sin bloquear el paso.','lanes reduction','driver right angle rear end sideswipe weaving collisions crash types 463 conductor alcance choque giro accidentes','crashes','drivers'],
  counts:['One death, five deaths and 19 deaths describe different windows and boundaries.','Una, cinco y 19 muertes corresponden a diferentes períodos y zonas.','risk injuries','deaths die died killed fatalities one five 19 18 2001 2019 2023 2026 total muertes fallecidos víctimas cinco años','records','years'],
  severity:['A police report can miss injuries that become apparent later.','Un informe policial puede omitir lesiones que se manifiestan después.','injuries counts','classification serious injuries hospital police reports severity lesiones graves policía hospital','trauma'],
  reduction:['The 47% figure came from Iowa. Results varied across the 45 sites.','La cifra del 47% viene de Iowa. Los resultados variaron entre los 45 sitios.','drivers simulation','47% 29% 19% crashes evidence study road diet effectiveness estudios evidencia reducción choques','fhwa','study'],
  injuries:['We counted seven suspected serious crashes in an independent search of TxDOT records.','Nuestra consulta independiente halló siete choques con presuntas lesiones graves.','severity counts','seven eight 7 8 109 58 months Brett Shipp CRIS crash injury report siete ocho lesiones graves informe','news','injuries'],
  businesses:['The effect on any one shop is uncertain. Access on foot and by car both matter.','El efecto en cada comercio es incierto. Importa el acceso tanto a pie como en auto.','greenville lunch','businesses shops retail sales taxes revenue restaurants customers merchants taxes ventas tiendas comercio negocios clientes restaurantes impuestos','receipts','sales'],
  driveways:['The 2024 drawing leaves a gap in the turn lane at Sunshine Cleaners.','El plano de 2024 deja un tramo sin carril de giro frente a Sunshine Cleaners.','parking block','driveways left turn median Sunshine Cleaners tollway Knight Throckmorton 4114 entradas giro izquierda tintorería camellón','plan','driveway'],
  lunch:['About half a mile of the 3.2-mile downtown example is on Maple.','En el ejemplo desde el centro, cerca de media milla de las 3.2 millas del recorrido pasa por Maple.','delay businesses','Avilas lunch time restaurant customers commute Maple miles Medical District Oak Lawn Heights almuerzo comida clientes restaurante viaje','lunch','routes'],
  greenville:['Yes. Lower Greenville offers a useful comparison, with some important differences.','Sí. Lower Greenville permite hacer una comparación útil, con diferencias importantes.','businesses reduction','success precedent Greenville before after case studies ejemplo éxito antes después comparación','greenville','greenville'],
  parking:['It depends on your location and the final driveway design.','Depende del lugar y del diseño final de las entradas.','block driveways','parking spaces lots parked cars driveway access delivery curbside estacionar estacionamiento aparcamiento cajones carga acceso entradas','plan'],
  construction:['Dallas estimated a short restriping period. Other work would take longer.','Dallas estimó poco tiempo para el repintado. Las demás obras tomarían más tiempo.','when parking','construction timeline how long will it take cuanto tiempo duran duración closures road work duration disruption businesses obras cierres construcción negocios duración obras','project'],
  money:['Five corridors share a $9.24 million federal award. Maple’s share remains unclear.','Cinco corredores comparten $9.24 millones de fondos federales. No se ha precisado cuánto corresponde a Maple.','when block','grant cost budget how much cuanto dinero funding federal 9.2 9.24 SS4A tax money payment costo presupuesto subvención fondos financiamiento pagar impuestos','award memo'],
  notice:['Dallas documented its outreach. Some merchants say they never received the notice.','Dallas documentó sus avisos. Algunos comerciantes dicen que nunca los recibieron.','participate when','notification merchants letter notices outreach public meeting postcards avisos reunión comerciantes notificación','notice'],
  participate:['Share the documentary with people who live, work or go to school along Maple.','Comparte el documental con quienes viven, trabajan o van a la escuela en Maple.','when monitor','share send film neighbors schools merchants representatives compartir enviar documental vecinos escuelas comerciantes representantes advocacy participate comment contact public input survey council vote feedback support oppose district events help reunión encuesta contacto concejo distrito participar opinión apoyar','project']
 }
 const refs={
  plan:[25,'City roll map','Plano municipal'],boards:[26,'City presentation boards','Láminas municipales'],
  crashes:[sources[26][2].split('#')[0]+'#page=4','City crash review','Análisis municipal de choques'],
  guide:[29,'Federal road diet guide','Guía federal de redistribución de carriles'],
  project:[project,'City project page','Página municipal del proyecto'],
  resolution:[64,'Council resolution 26-1064','Resolución 26-1064 del Concejo'],
  hourly:['traffic-capacity-60.csv','Hourly estimates','Estimaciones por hora'],
  trips:['traffic-evening.csv','949 matched trips','949 viajes comparables'],
  q5:[pdf+'#page=9','City rerouting forecast · p. 9','Pronóstico de desvíos · pág. 9'],
  emergency:[30,'Emergency response study','Estudio de respuesta a emergencias'],
  school:['traffic-pickup.csv','50 school pickup runs','50 simulaciones escolares'],
  model:[37,'SUMO traffic simulator','Simulador de tráfico SUMO'],counts:[40,'TxDOT traffic counts','Conteos de tráfico de TxDOT'],
  crossings:['map-crossings.csv','Counts by crossing','Conteos por cruce'],
  ntsb:[sources[22][2]+'#page=23','NTSB speed study · p. 11','Estudio de velocidad de la NTSB · pág. 11'],
  records:[18,'Federal fatal crash records','Registros federales de choques mortales'],
  trauma:[20,'Texas injury study','Estudio de lesiones de Texas'],
  fhwa:[extras[28][0][2],'Federal evaluation · 45 sites','Evaluación federal de 45 sitios'],
  news:[sources[5][2]+'&t=107s','Original news segment','Reportaje original'],
  receipts:['comparison.csv','Beverage receipt indexes','Índices de ventas de bebidas'],
  lunch:['traffic-lunch.csv','24 route estimates','24 estimaciones de ruta'],
  greenville:[51,'Lower Greenville case study','Estudio de Lower Greenville'],
  award:[63,'Federal grant · p. 72','Subvención federal · pág. 72'],memo:[62,'City funding memo · p. 75','Informe municipal · pág. 75'],
  notice:[2,'WFAA interviews','Entrevistas de WFAA']
 }
 const rows=groups.flatMap(g=>g.items)
 const byID=new Map(rows.map(row=>[row.id,row]))
 function source(key){
  const [ref,a,b]=refs[key]
  const url=typeof ref==='number'?sources[ref][2]:ref
  const download=url.endsWith('.csv')
  return `<a href="${escape(download?'/maple/data/'+url:url)}"${download?' download':''}>${t(a,b)} ${download?'↓ CSV':'↗'}</a>`
 }
 const index=rows.map(({id,title,city,film})=>['faq',title,base+'faq/#'+id,
  [t(details[id][0],details[id][1]),city?.copy,film?.copy].filter(Boolean).join(' ')])
 const video='https://youtu.be/'+videoId
 function entry({id,title,city,film,route,label}){
  const [en,es,related,tags,links,exhibit]=details[id]
  const contextual=['parking','bikes','accessibility','block'].includes(id)
  const cue=film?.cue
  const href=route.startsWith('#')?route:base+route
  return `<details class="answer" name="maple-answers" id="${id}" data-tags="${escape(tags)}">
    <summary>${escape(title)}</summary>
    <div class="answerbody">
     <p class="faq-short">${escape(t(en,es))}</p>
     ${cue!=null?`<div class="faq-film"><a href="${video}?t=${cue}" target="_blank" rel="noopener">${icon('play')} ${contextual?t('Context on YouTube','Contexto en YouTube'):t('Watch on YouTube','Ver en YouTube')} · ${time(cue)}</a>
      <a href="${base}transcript/#t${cue}">${t('Read transcript','Leer transcripción')}</a></div>`:''}
     ${city?`<div class="cityanswer"><p class="attribution">${t('City of Dallas','Ciudad de Dallas')} · ${t('Question','Pregunta')} ${city.number}</p><p>${escape(city.copy)}</p></div>`:''}
     ${film?`<div class="filmanswer"><p class="attribution">Dallas Urbanists</p><p>${escape(film.copy)}</p></div>`:''}
     ${documents.pages(id,city)}
     ${exhibit?`<div class="faq-graphic" data-widget="${exhibit}"></div>`:''}
     <div class="faq-evidence"><b>${t('Check the evidence','Consulta las fuentes')}</b> ${links.split(' ').map(source).join(' ')}</div>
     <div class="answerlinks"><a class="trace" href="${href}">${label} ${icon('arrow')}</a><a class="answer-share" href="#${id}">${t('Copy link','Copiar enlace')}</a></div>
     <div class="faq-related"><b>${t('Related questions','Preguntas relacionadas')}</b>${related.split(' ').map(k=>`<a href="#${k}">${escape(byID.get(k).title)}</a>`).join('')}</div>
    </div>
   </details>`
 }
 const body=`<div class="faqpage">
  <div class="faqintro"><p>${t('Explore the City’s 10 answers from November 2024 alongside our film and research.','Explora las 10 respuestas municipales de noviembre de 2024 junto con nuestra película e investigación.')}</p>
   <a ${documents.preview}>${t('Preview the city FAQ','Ver preguntas de la Ciudad')}</a>
   <a href="${cityFAQ.path}" download>${t('Download archived PDF','Descargar PDF archivado en inglés')} ↓</a>
   <a href="${pdf}">${t('City original','Original municipal')} ↗</a> <a href="${project}">${t('Project page','Proyecto municipal')} ↗</a></div>
  <div class="faqtools" id="questions">
   <div class="faq-search" hidden><label class="search">${icon('search')}<input type="search" id="question-search" autocomplete="off" enterkeyhint="search" aria-label="${t('Search questions and answers','Buscar preguntas y respuestas')}" placeholder="${t('Search the FAQ','Buscar preguntas')}"><span role="status" aria-live="polite"></span></label>
    <button class="textbtn" hidden id="reset-faq">${t('Clear','Borrar')}</button></div>
   <button id="faq-topics" class="faq-topic-toggle" aria-expanded="false" aria-controls="faq-nav" hidden>${t('Topics','Temas')}</button>
   <nav id="faq-nav" aria-label="${t('FAQ topics','Temas de las preguntas')}">${groups.map(g=>`<a href="#${g.id}">${g.title}<span>${g.items.length}</span></a>`).join('')}</nav>
  </div>
  <div class="faqresults">
   <nav class="faq-shortcuts" aria-label="${t('Start here','Empieza aquí')}">${[['lanes','How many lanes?','¿Cuántos carriles?'],['delay','Drive time?','¿Cuánto tardaré?'],['block','What changes on my block?','¿Y en mi cuadra?'],['when','Is it approved?','¿Está aprobado?']].map(([id,a,b])=>`<a href="#${id}">${t(a,b)} ${icon('arrow')}</a>`).join('')}</nav>
   <p hidden id="no-answers">${t('No matches here. Try a different word or','Sin resultados. Prueba otra palabra o')} <button class="textbtn" id="search-more">${t('search the whole site','busca en todo el sitio')}</button>.</p>
   ${groups.map(g=>`<section class="faq-group" id="${g.id}"><h2>${g.title}</h2>${g.items.map(entry).join('')}</section>`).join('')}
   <a class="faqback" href="#questions">↑ ${t('Find another question','Buscar otra pregunta')}</a>
  </div></div>`
 const previews=rows.map(({id,title})=>({id,title,summary:t(details[id][0],details[id][1])}))
 return {body,index,previews}
}
