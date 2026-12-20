// Single catalog for the static pages, search results, data dictionary and bundles.
// Never renumber links used in the film or in older versions of the site.
const legacy='types map-crashes map-crossings map-places map-parking traffic-replay traffic-noon traffic-pickup traffic-capacity-15 traffic-capacity-60 traffic-evening traffic-lunch traffic-speed history transcript comparison'.split(' ')
const geo=new Set('transit dart walk maple map-parking map-places map-crossings'.split(' '))
export const topics={
 crashes:['Crashes and injuries','Choques y lesiones'],
 neighborhood:['Walking, cycling and transit','Caminatas, bicicleta y transporte'],
 design:['Street design and speeds','Diseño vial y velocidad'],
 school:['School pickup','Salida escolar'],
 capacity:['Traffic and travel times','Tráfico y tiempos de viaje'],
 lunch:['Businesses and customer trips','Comercios y viajes de clientes'],
 history:['History and commerce','Historia y comercio'],
 maps:['Maps and geography','Mapas y geografía'],
 text:['Film transcript and captions','Transcripción y subtítulos']
}
export const kinds={record:['Reported','Reportado'],observed:['Observed','Observado'],calculated:['Calculated','Calculado'],model:['Simulated','Simulado'],illustration:['Illustration','Ilustración'],text:['Transcript','Transcripción']}
const variants={history:['history.json'],transcript:['transcript.json','maple-avenue-en.txt','maple-avenue-es.txt','maple-en.srt','maple-es.srt','maple-en.vtt','maple-es.vtt'],'route-points':['traffic-traces.json'],'street-lines':['traffic-streets.json']}
export const catalog=[]
function add(key,sheet,group,chapters,kind,ref,period,source,title,description,method,fields,links=[]){
 const pair=v=>v.includes('~')?v.split('~'):[v,v]
 const n=legacy.indexOf(key)
 const files=[key+'.csv',...variants[key]||[],...geo.has(key)?[key+'.geojson']:[]]
 const id='file-'+(n<0?key:n)
 catalog.push({key,sheet,id,files,groups:group.split(' '),chapters:String(chapters).split('').map(Number),kind,ref,period:pair(period),source:pair(source),title:pair(title),description:pair(description),method:pair(method),fields:fields.split('|').map(pair),links})
}
const sumo='Dallas Urbanists / SUMO'
const coords='Approximate longitude~Longitud aproximada|Approximate latitude~Latitud aproximada'
const demand='1 means some drivers reroute. 0 keeps demand fixed.~1 desvía parte del tráfico. 0 mantiene la demanda.'
const seed='Random seed for one run~Semilla de la simulación'
const v='Vehicle-minutes~Vehículos-minuto'
const rt='Route code~Código de ruta|Direction code in the schedule~Sentido según el horario'
const group='Corridor~Corredor'
const busy='2026-12-17'
const lanes='Number of motor vehicle lanes~Carriles para vehículos de motor'
const oms='© OpenStreetMap contributors / ODbL'
add('fatal','Fatal crashes','crashes',134,'record','pushback/#years','2001 – 2026-11-14','NHTSA FARS / TxDOT CRIS',
 'Fatal crashes on and near Maple~Choques mortales en Maple y sus alrededores',
 'Nineteen people died in 18 crashes. Two died in the same 2004 crash.~Hubo 19 muertes en 18 choques. Dos personas murieron en el mismo choque de 2004.',
 'The later roll map includes 14 documented on Maple, one uncertain endpoint and three nearby crashes. Chapter 1 uses the August selection. Use the comparison table before combining counts. No personal details or coordinates are included.~El plano posterior incluye 14 choques confirmados en Maple, uno en un extremo incierto y tres cercanos. El capítulo 1 usa la selección de agosto. Consulta la comparación antes de combinar cifras. Se omiten datos personales y coordenadas.',
 'Crash date~Fecha del choque|maple = confirmed, possible = uncertain, nearby = other street~maple = confirmado, possible = incierto, nearby = calle cercana|Deaths in the crash~Muertes en el choque|Record system~Sistema de registros',[18])
add('selections','Crash selections','crashes',134,'calculated','road-diet/#roll-map','2001–2026','Dallas Urbanists / FARS / CRIS',
 'Which fatalities did each chapter include?~¿Qué muertes contó cada capítulo?',
 'Compare the two selections without counting the same crash twice.~Compara las dos selecciones sin duplicar choques.',
 'Each column reproduces one chapter selection. A driveway crash west of Maple in April was replaced by Kings Road in November. Each selection has 18 crashes. The union has 19.~Cada columna reproduce una selección. Un choque de abril en una entrada al oeste de Maple se sustituyó por el de noviembre en Kings Road. Cada selección tiene 18 choques. Al unirlas hay 19.',
 'Date of crash~Fecha del choque|People killed~Personas fallecidas|1 if in Chapter 1~1 si figura en el capítulo 1|1 if in Chapters 3 and 4~1 si figura en los capítulos 3 y 4',[18])
add('injury','Injury severity','crashes',4,'record','pushback/#injuries','2019-01 – 2023-10','Dallas Urbanists / TxDOT CRIS',
 '109 nonfatal injury crashes by severity~109 choques con lesiones no mortales por gravedad',
 'Seven reports indicated suspected serious injury. A news report cited eight.~Siete reportes indicaron posibles lesiones graves. Un reportaje citó ocho.',
 'We queried TxDOT independently of Dallas. Each Maple-primary crash counts once. Search criteria may differ, including how cross streets were recorded. We cannot confirm the reason for the difference. The last year covers ten months.~Consultamos TxDOT de forma independiente de la Ciudad. Contamos una vez cada choque con Maple como calle principal. Los criterios, como el tratamiento de los cruces, podrían variar. No podemos confirmar la causa. El último año cubre diez meses.',
 'Calendar year~Año|Months included~Meses incluidos|A, suspected serious crashes~A, posibles lesiones graves|B, suspected minor crashes~B, probables lesiones leves|C, possible injury crashes~C, posibles lesiones',[4])
add('types','Crash types','crashes design',3,'record','road-diet/#crashes','2018-01 – 2023-06','City of Dallas / Board 3~Ciudad de Dallas / Lámina 3',
 '463 reported crashes by type and street section~463 choques reportados por tipo y tramo',
 'See where left turns, rear ends and other crash types were recorded.~Ubica los giros a la izquierda, los alcances y otros tipos de choque.',
 'The city study has its own dates and case selection. Street sections differ in length and traffic volume. Counts alone do not measure risk per trip.~El estudio municipal tiene sus propias fechas y selección. Los tramos difieren en longitud y tráfico. Los totales por sí solos no miden el riesgo por viaje.',
 'Type assigned by the city~Tipo según la Ciudad|Crashes in section 1~Choques en el tramo 1|Crashes in section 2~Choques en el tramo 2|Crashes in section 3~Choques en el tramo 3|Crashes in section 4~Choques en el tramo 4|Crashes across all four sections~Choques en los cuatro tramos',[26])
add('map-crashes','Nonfatal crashes','crashes maps',1,'record','crash-course/#crash-map','2016 – 2026-11-03','Dallas Urbanists / TxDOT CRIS',
 '746 nonfatal crashes by year and street section~746 choques no mortales por año y tramo',
 'Follow the four sections from Oak Lawn to Mockingbird. The 2026 counts end on November 3.~Recorre cuatro tramos de Oak Lawn a Mockingbird. El conteo de 2026 termina el 3 de noviembre.',
 'Each report is grouped into the nearest section to protect privacy. This selection covers more years than the city’s 463-crash table.~Agrupamos los reportes en el tramo más cercano para proteger la privacidad. Esta selección cubre más años que los 463 choques municipales.',
 ['Street section~Tramo',...Array.from({length:11},(_,i)=>'Nonfatal crashes in '+(2016+i)+'~Choques no mortales en '+(2016+i)),'Total for this section~Total del tramo'].join('|'))
add('map-crossings','Crossings','neighborhood maps',2,'observed','neighborhood/#s3','2024-07','City of Dallas / Board 1~Ciudad de Dallas / Lámina 1',
 '1,709 crossings on foot or by bike at 12 locations~1,709 cruces a pie o en bicicleta en 12 puntos',
 'Compare Hawthorne, Clara, Parkland Boulevard and nine other locations.~Compara Hawthorne, Clara, Parkland Boulevard y otros nueve puntos.',
 'Clara was counted on a weekend. The other counts took place on weekdays. This is a count of crossings across different days. One person may cross more than once.~El conteo de Clara fue en fin de semana. Los otros fueron entre semana. Se suman cruces de distintos días. Una persona puede cruzar varias veces.',
 'Cross street or area~Cruce o zona|Recorded crossings~Cruces registrados|Weekday or weekend~Entre semana o fin de semana|'+coords,[26])
add('walk','Walking access','neighborhood maps',2,'calculated','neighborhood/#s1','2026-12','HorizonMapper / Dallas Urbanists',
 'Who lives within a 15-minute walk?~¿Quién vive a 15 minutos a pie?',
 'Compare two estimates near Maple and Hawthorne. Both exceed 17,000 people.~Compara dos estimaciones en Maple y Hawthorne. Ambas superan las 17,000 personas.',
 'The saved run used a 900-second pedestrian network and a 2020 population grid. Only that run has a verified boundary, included as GeoJSON. Blank fields are unknown. The chapter’s walking animation uses about 3 mph.~El cálculo guardado usa 900 segundos en la red peatonal y población de 2020. Solo ese cálculo tiene un límite verificado en GeoJSON. Los blancos indican datos desconocidos. La animación usa unas 3 mph.',
 'Starting point~Origen|Walk time in minutes~Minutos a pie|Estimated residents~Residentes estimados|Estimate or rerun~Estimación o repetición|Year of population grid~Año de la población|Calculation date~Fecha del cálculo')
add('map-places','Destinations','neighborhood maps lunch',2,'record','neighborhood/#places','2026-11','Dallas Urbanists / OpenStreetMap',
 '98 destinations on the neighborhood map~98 destinos en el mapa del barrio',
 'Find schools, housing, shops and transit stations.~Encuentra escuelas, viviendas, comercios y estaciones.',
 'A snapshot of selected destinations. Coordinates mark approximate locations and do not establish accessible entrances or current business status.~Es una selección de destinos. Los puntos son aproximados y no confirman entradas accesibles ni el estado actual del negocio.',
 'Map category~Categoría|Destination name~Nombre del destino|'+coords,[32])
add('map-parking','Parking','neighborhood maps lunch',2,'calculated','neighborhood/#places','2026-11','Dallas Urbanists / OpenStreetMap',
 'Approximate locations of 69 parking areas~Ubicación aproximada de 69 áreas de estacionamiento',
 'Locate the center of each mapped parking area.~Ubica el centro de cada área de estacionamiento.',
 'A center point describes a mapped area. Space counts, public access and available spaces are unknown.~Cada punto representa un área. Se desconocen la capacidad, el acceso público y los lugares libres.',
 'Parking type~Tipo de estacionamiento|Center longitude~Longitud del centro|Center latitude~Latitud del centro',[32])
add('transit','Scheduled stops','neighborhood maps',2,'record','neighborhood/#transit','2026-12-03 – 2026-12-20','DART / TRE GTFS',
 'How often do buses and trains stop?~¿Con qué frecuencia paran autobuses y trenes?',
 'Tuesday service on routes 001, 023 and 207 and the Green, Orange and TRE lines at selected stops.~Servicio del martes para las rutas 001, 023 y 207 y las líneas Green, Orange y TRE en paradas seleccionadas.',
 'Count scheduled arrivals in Dallas time, including each start and excluding each end. Calls at consecutive stops may be the same vehicle. These are scheduled times. The GeoJSON combines directions at the same stop.~Son llegadas programadas en hora de Dallas. Se incluye el inicio y se excluye el final. Un mismo vehículo puede pasar por varias paradas. GeoJSON agrupa los sentidos en cada parada.',
 rt+'|Stop code~Código de parada|Stop name~Nombre de parada|Longitude~Longitud|Latitude~Latitud|All scheduled Tuesday calls~Llegadas del martes|Calls 7:45–8:45 a.m.~Llegadas 7:45–8:45 a. m.|Calls 3:20–4:20 p.m.~Llegadas 3:20–4:20 p. m.|Calls 5:15–6:15 p.m.~Llegadas 5:15–6:15 p. m.')
add('hawthorne','Moving speeds','design capacity',34,'observed','pushback/#wave','2026-11-19','Dallas Urbanists',
 '85 speed observations near Hawthorne~85 observaciones de velocidad cerca de Hawthorne',
 'The median moving vehicle traveled about 26 mph around 5 p.m.~La velocidad mediana de los vehículos en movimiento fue de unas 26 mph alrededor de las 5 p. m.',
 'We timed southbound crossings over about 94 feet in the first five minutes of one recording. Stopped vehicles were excluded. These speeds describe this stretch during the sample.~Medimos el paso hacia el sur en unos 94 pies durante cinco minutos de una grabación. Excluimos vehículos detenidos. Las velocidades describen ese tramo durante la muestra.',
 '0 curb, 1 inner lane~0 junto a la banqueta, 1 interior|First pavement seam in seconds~Primera junta en segundos|Second seam in seconds~Segunda junta en segundos|Travel seconds~Segundos de viaje|Estimated speed in mph~Velocidad estimada en mph')
add('response','Ambulance events','design',3,'illustration','road-diet/#emergency','2026-12','Dallas Urbanists / Blender',
 'How do drivers make room for an ambulance?~¿Cómo ceden el paso a una ambulancia?',
 'Follow both scenarios from the siren to the ambulance clearing the scene.~Sigue ambos escenarios desde la sirena hasta que la ambulancia sale de la escena.',
 'Each scene starts at zero. These times describe staged movements in the illustration. They cannot predict emergency response times.~Cada escena empieza en cero. Los tiempos describen movimientos ilustrados. No predicen tiempos reales de respuesta.',
 lanes+'|Seconds since scene start~Segundos desde el inicio|Illustrated event~Suceso ilustrado')
add('response-assumptions','Ambulance assumptions','design',3,'illustration','road-diet/#emergency','2026-12','Dallas Urbanists / Blender',
 'Ambulance scenario assumptions~Supuestos de los escenarios de ambulancia',
 'Compare the queue, yielding behavior and speed cap used in each scene.~Compara filas, maniobras y velocidad máxima de cada escena.',
 'Scene lengths include setup and clearing time. Subtracting these lengths would not measure a change in response time.~Las duraciones incluyen la preparación y la salida. Su diferencia no mide el cambio en el tiempo de respuesta.',
 lanes+'|Scene duration in seconds~Duración en segundos|Authored departure cap in mph~Límite de salida ilustrado en mph|Starting traffic~Tráfico inicial|How drivers give way~Cómo se cede el paso')
add('school','Enrollment','school neighborhood',4,'calculated','pushback/#school','2026-12-18','Dallas ISD / Dallas Urbanists',
 'Enrollment and pickup demand at Maple and Inwood~Matrícula y demanda de recogida en Maple e Inwood',
 'Compare school enrollment with the assumed 104 Montessori and 38 Knight pickup vehicles.~Compara la matrícula con los 104 autos de Montessori y 38 de Knight que se modelaron.',
 'The two schools share a campus. Assumed vehicle arrivals were added from Inwood. Enrollment alone cannot tell us how many families drive.~Las escuelas comparten un campus. Los autos simulados llegan desde Inwood. La matrícula por sí sola no indica cuántas familias llegan en auto.',
 'School name~Escuela|Students enrolled~Estudiantes inscritos|Assumed vehicles~Vehículos supuestos|Date of enrollment figure~Fecha de la matrícula',[43,45,76])
add('traffic-replay','School example','school',4,'model','pushback/#replay',busy,sumo,
 'School pickup simulation featured in the film~Simulación de salida escolar de la película',
 'On four lanes, slow pickup traffic occupied Maple for 20.1 minutes with both schools and 9.7 with Montessori alone.~Con cuatro carriles hubo tráfico escolar lento en Maple durante 20.1 minutos con ambas escuelas y 9.7 con Montessori sola.',
 'School-only run 54 adds separate intervals of slow traffic. The later corridor study includes other movements and gives 20.9 minutes in that run.~La prueba escolar 54 suma intervalos separados. El estudio posterior del corredor incluye otros movimientos y da 20.9 minutos en esa prueba.',
 'Street layout~Diseño|Schools included~Escuelas|'+seed+'|Minutes with slow pickup on Maple~Minutos con fila en Maple|Minutes also on Inwood~Minutos también en Inwood|Maple vehicle-minutes~Vehículos-minuto en Maple|Inwood vehicle-minutes~Vehículos-minuto en Inwood|Total vehicle-minutes~Total de vehículos-minuto|Ordinary trips delayed over one minute~Viajes con demora mayor de un minuto|Ordinary trips delayed over five minutes~Viajes con demora mayor de cinco minutos|Trips matched to control~Viajes emparejados|Pickups in lane 1~Recogidas en carril 1|Pickups in lane 2~Recogidas en carril 2|Pickups in lane 3~Recogidas en carril 3|Minutes with any slow school vehicle on Inwood~Minutos con tráfico escolar lento en Inwood|Lane changes in staging area~Cambios de carril en espera',[37])
add('traffic-pickup','Pickup runs','school capacity',4,'model','pushback/#school',busy,sumo,
 '50 school pickup simulations~50 simulaciones de salida escolar',
 'Test four lanes, three lanes and a temporary passing lane with different campuses and traffic levels.~Compara cuatro carriles, tres y un carril temporal con distintas escuelas y niveles de tráfico.',
 'Five runs per case. Delays compare ordinary traffic with matching controls. Slow means about 3.1 mph or less, sampled every four seconds. Diversion removes 10% southeast and 5% northwest.~Cinco pruebas por caso. Se compara el tráfico habitual con controles equivalentes. Lento significa unas 3.1 mph o menos, con muestras cada cuatro segundos. Los desvíos quitan 10% al sureste y 5% al noroeste.',
 seed+'|Scenario code~Código del escenario|Schools included~Escuelas incluidas|Street layout~Diseño vial|'+demand+'|Trips delayed over 60 seconds~Viajes con más de 60 segundos de demora|Trips delayed over 300 seconds~Viajes con más de 300 segundos de demora|Pickup vehicle-minutes on both roads~Vehículos-minuto de recogida en ambas vías|Minutes with a slow pickup on Maple~Minutos con recogida lenta en Maple|Net delay in vehicle-minutes~Demora neta en vehículos-minuto|Ordinary trips matched to control~Viajes habituales emparejados',[37,44])
add('traffic-evening','Evening pairs','capacity',4,'model','pushback/#forecast','2026-12-18',sumo,
 'How much time would three lanes add?~¿Cuánto tiempo añadirían tres carriles?',
 'Compare 949 paired trips toward Oak Lawn between 5:15 and 6:15 p.m. Each row follows one simulated driver.~Compara 949 pares de viajes hacia Oak Lawn de 5:15 a 6:15 p. m. Cada fila sigue a un conductor simulado.',
 'Demand stays fixed for 2.42 miles. Subtract the four-lane seconds from the three-lane seconds. Positive values mean the trip took longer on three lanes.~La demanda es fija en 2.42 millas. Resta los segundos de cuatro carriles a los de tres. Un valor positivo indica un viaje más largo con tres.',
 seed+'|Simulated vehicle ID~Identificador simulado|Four-lane travel seconds~Segundos con cuatro carriles|Three-lane travel seconds~Segundos con tres carriles',[37,38])
add('traffic-noon','Time of day','capacity',4,'model','pushback/#times','2026-12-18',sumo,
 'Midday versus evening travel times~Tiempos de viaje al mediodía y por la tarde',
 'Seven time ranges for 587 midday and 876 evening trips on four lanes.~Siete intervalos para 587 viajes al mediodía y 876 por la tarde con cuatro carriles.',
 'The midday window starts at noon. The evening window starts at 5:15 p.m. Both last one hour. The final bin is eight minutes or more. This sample differs from the 949 matched trips.~Dos períodos de una hora desde el mediodía y las 5:15 p. m. El último intervalo cubre ocho minutos o más. La muestra difiere de los 949 pares.',
 'noon or peak~Mediodía o pico|Minimum seconds, included~Segundos mínimos incluidos|Upper bound excluded, 9999 means open~Tope excluido, 9999 significa sin límite|Trips in this range~Viajes del intervalo|All trips in the period~Total del período|Percent of trips~Porcentaje de viajes|Rounded count per 100~Cantidad redondeada por 100',[37])
add('city','Forecast comparison','capacity design',4,'calculated','pushback/#forecast','2024 / 2026','City of Dallas / Dallas Urbanists~Ciudad de Dallas / Dallas Urbanists',
 'Dallas’s 2045 forecast and our traffic model~Proyección de Dallas para 2045 y nuestro modelo',
 'Why do two minutes and 58 seconds both appear in the film? Compare what each number measures.~¿Por qué se habla de dos minutos y de 58 segundos? Compara qué mide cada cifra.',
 'FAQ question 4 gives a future peak maximum. SUMO uses an evening mean at existing demand. These statistics answer different questions. Blank fields are unavailable for the city forecast.~La pregunta 4 municipal da un máximo futuro en hora pico. SUMO usa un promedio vespertino con demanda actual. Son medidas distintas. Los blancos no se publicaron para la proyección municipal.',
 'Study~Estudio|Time of day~Período|Forecast year or demand basis~Año o demanda|Statistic~Estadística|Increase in seconds~Aumento en segundos|Pairs of model runs~Pares de simulaciones|Four-lane mean seconds~Promedio con cuatro carriles en segundos|Three-lane mean seconds~Promedio con tres carriles en segundos',[27,39,37])
add('forecast','Traffic cases','capacity',4,'model','pushback/#forecast',busy,sumo,
 'Four traffic scenarios at both rush hours~Cuatro escenarios en ambas horas pico',
 'Follow the same corridor with four or three lanes, with or without rerouting.~Compara cuatro o tres carriles, con y sin desvíos.',
 'Five runs per case. Morning travels northwest from 7:45 to 8:45. Evening travels southeast from 5:15 to 6:15. Compare median changes separately from the mean of run averages.~Cinco pruebas por caso. Al noroeste de 7:45 a 8:45 a. m. y al sureste de 5:15 a 6:15 p. m. Distingue la mediana del promedio de las medias.',
 'Rush hour~Hora pico|'+lanes+'|'+demand+'|Runs~Pruebas|Sample trips~Viajes|Median seconds~Mediana en segundos|Median change from existing in seconds~Cambio en mediana en segundos|Change in percent~Cambio porcentual|Smallest paired change in seconds~Cambio mínimo en segundos|Largest paired change in seconds~Cambio máximo en segundos|Mean of run averages in seconds~Promedio de las medias en segundos',[37,39])
for(const minutes of [15,60])add('traffic-capacity-'+minutes,minutes+' min capacity','capacity',4,'model','pushback/#s1',busy,sumo,
 `Share of capacity used over ${minutes} minutes~Proporción de capacidad utilizada en ${minutes} minutos`,
 'Read the modeled traffic load at 18 approaches for every minute of the day. A value of 0.60 means 60%.~Consulta la carga simulada de 18 accesos en cada minuto del día. Un valor de 0.60 significa 60%.',
 'Each rolling interval centers on the minute shown and wraps at midnight. Each cell is the median arrival-to-capacity ratio across five four-lane runs, without school pickup or incidents.~Cada intervalo se centra en el minuto indicado y continúa al cruzar la medianoche. Cada celda es la mediana de llegadas divididas por capacidad en cinco pruebas con cuatro carriles, sin salida escolar ni incidentes.',
 ['Center minute in Dallas~Minuto central en Dallas',...Array.from({length:18},(_,i)=>i<9?'Southeast approach, fraction of capacity~Acceso sureste, fracción de capacidad':'Northwest approach, fraction of capacity~Acceso noroeste, fracción de capacidad')].join('|'),[37,38,40])
add('counts','Tuesday counts','capacity',4,'observed','pushback/#s1','2021-02-23','Dallas traffic impact analysis~Análisis de impacto vial de Dallas',
 'The Tuesday counts behind the 24-hour model~Conteos del martes que alimentan el modelo diario',
 'Inspect 96 quarter-hour counts between Throckmorton and Reagan. Both directions total 10,722 vehicles.~Hay 96 intervalos de 15 minutos entre Throckmorton y Reagan. Suman 10,722 vehículos en ambos sentidos.',
 'This one Tuesday supplies the daily pattern. Each section scales that pattern to its own historical traffic count.~El patrón diario de un solo martes se ajustó al conteo histórico de cada tramo.',
 'Start of interval in Dallas~Inicio del intervalo en Dallas|Northwest vehicles~Vehículos al noroeste|Southeast vehicles~Vehículos al sureste',[38])
add('signals','Model inputs','capacity design',4,'model','pushback/#s1','2014 / 2021 / 2024',sumo+' / TxDOT',
 'Traffic volumes and signal assumptions~Volúmenes y supuestos de los semáforos',
 'See the three daily volumes, turn assumptions and signal cycle used to model Maple.~Consulta los tres volúmenes diarios, los giros y el ciclo de semáforos del modelo.',
 'Assume 57 seconds of green at Mockingbird, Inwood, Medical District, Wycliff and Oak Lawn and 67 at the other five signals. Actual plans were unavailable. Wycliff to Oak Lawn uses a 2014 proxy.~Se suponen 57 segundos de verde en Mockingbird, Inwood, Medical District, Wycliff y Oak Lawn y 67 en los otros cinco. Se desconocen los planes reales. De Wycliff a Oak Lawn se usó un dato de 2014.',
 'Street section~Tramo|TxDOT reference~Referencia de TxDOT|Year of count~Año del conteo|Daily volume~Vehículos por día|Date of daily pattern~Fecha del patrón|Vehicles on reference day~Vehículos de referencia|Cycle in seconds~Ciclo en segundos|Green time A in seconds~Verde A en segundos|Green time B in seconds~Verde B en segundos|Starting left turns in percent~Porcentaje inicial a la izquierda|Starting right turns in percent~Porcentaje inicial a la derecha',[37,38,40,41])
add('demand','Input demand','capacity',4,'model','pushback/#s1',busy,sumo,
 'Demand before upstream delays~Demanda antes de las demoras previas',
 'Check input demand and capacity in 96 rolling hours at each of 18 signal approaches.~Consulta la demanda y capacidad en 96 ventanas de una hora por cada uno de los 18 accesos.',
 'These hourly estimates move in 15-minute steps, before traffic propagates through signal queues. The minute-by-minute charts use simulated arrivals instead.~Los intervalos avanzan 15 minutos y preceden a las filas de otros semáforos. Las gráficas por minuto usan llegadas simuladas.',
 'Center of hour in Dallas~Centro de la hora en Dallas|Intersection~Cruce|Travel direction~Sentido|Incoming vehicles per hour~Llegadas por hora|Estimated vehicles per hour served~Capacidad por hora|Demand divided by capacity~Demanda dividida por capacidad',[37,38])
add('capacity','Discharge tests','capacity',4,'model','pushback/#s1',busy,sumo,
 'How was intersection capacity estimated?~¿Cómo se estimó la capacidad de los cruces?',
 'Examine the simulated maximum flow at representative approaches under different opposing traffic levels.~Examina el flujo máximo simulado según el tráfico en sentido contrario.',
 'These tests assumed clear exits and no curbside disruptions. After a ten-minute warmup, three ten-minute counts were added and doubled. The green parameter is global. K57 uses 67 seconds despite its name.~Se suponen salidas libres y sin interrupciones laterales. Tras diez minutos se suman tres conteos de diez minutos y se duplican. El verde es un parámetro general. K57 usa 67 segundos pese al nombre.',
 'Model approach class~Clase de acceso del modelo|m southeast, r northwest~m sureste, r noroeste|'+seed+'|Opposing vehicles per hour~Vehículos opuestos por hora|Base green in seconds~Verde base en segundos|Capacity per hour~Capacidad por hora|First ten-minute count~Primer conteo de diez minutos|Second ten-minute count~Segundo conteo|Third ten-minute count~Tercer conteo',[37])
const lunchDates='2026-12-17 / 2027-01-12'
add('traffic-lunch','Lunch routes','lunch capacity',4,'calculated','pushback/#lunch',lunchDates,'Dallas Urbanists / Google Maps',
 '24 lunch trip estimates to and from Avila’s~24 estimaciones de ida y vuelta a Avila’s',
 'Compare six origins on two weekdays. Include the return trip when budgeting a lunch hour.~Compara seis orígenes en dos días entre semana. Incluye el regreso al planear una hora para comer.',
 'We queried the estimates on December 17. January 12 was a future departure date. Each row is a single leg. These illustrative trips do not measure customer behavior.~Consultamos el 17 de diciembre. El 12 de enero era una fecha futura de salida. Cada fila es un trayecto. Son ejemplos y no miden la conducta de los clientes.',
 'Requested date~Fecha solicitada|Dallas departure~Salida en Dallas|Area~Zona|Sample origin~Origen de ejemplo|Outbound or return~Ida o vuelta|Start~Inicio|End~Destino|Low estimate in minutes~Mínimo en minutos|High estimate in minutes~Máximo en minutos|Trip miles~Millas del viaje|Approximate miles on Maple~Millas aproximadas en Maple|Maple portion~Tramo en Maple|Principal streets~Calles principales|Directions link, reset departure~Enlace de ruta, ajusta la salida',[46])
add('traffic-speed','Lunch speeds','lunch design',4,'calculated','pushback/#lunch',lunchDates,'Dallas Urbanists',
 'What if driving on Maple were slower?~¿Qué pasaría si se manejara más despacio en Maple?',
 'Compare 18, 15 and 10 mph with the 22.4 mph reference for the final stretch to Avila’s.~Compara 18, 15 y 10 mph con la referencia de 22.4 mph en el último tramo a Avila’s.',
 'Only speed on Maple changes. Other streets and turning delays stay fixed. A sensitivity example cannot predict customer decisions.~Solo cambia la velocidad en Maple. Las otras calles y demoras de giro se mantienen. El ejemplo no predice decisiones de los clientes.',
 'Requested date~Fecha solicitada|Origin~Origen|Inbound miles on Maple~Millas de ida por Maple|Seconds at 22.4 mph~Segundos a 22.4 mph|Extra seconds at 18 mph~Segundos adicionales a 18 mph|Extra seconds at 15 mph~Segundos adicionales a 15 mph|Extra seconds at 10 mph~Segundos adicionales a 10 mph',[42,46])
add('sunshine','Sunshine Cleaners','lunch capacity',4,'calculated','pushback/#cleaners','2024 / 2026','Dallas Urbanists / OSRM / TxDOT',
 'How much of the drive to Sunshine Cleaners is on Maple?~¿Cuánto del viaje a Sunshine Cleaners ocurre en Maple?',
 'Compare 19 segments from three starting areas. Separate Maple from Wycliff, Oak Lawn and other streets.~Compara 19 tramos desde tres zonas. Separa Maple de Wycliff, Oak Lawn y otras calles.',
 'Group segments by starting area and add either the morning or evening seconds. These are example routes using 2024 speeds, before turning into the lot. On-screen times are rounded.~Agrupa por zona y suma los segundos de la mañana o la tarde. Son ejemplos con velocidades de 2024, sin el giro al entrar al lote. Los tiempos en pantalla se redondean.',
 'Origin area~Zona inicial|Starting junction~Cruce inicial|Destination~Destino|Turn at driveway~Giro al entrar|Street~Calle|Part of Maple~En Maple|TxDOT segment code~Código de TxDOT|Miles~Millas|Morning mph~mph por la mañana|Evening mph~mph por la tarde|Morning seconds~Segundos por la mañana|Evening seconds~Segundos por la tarde',[42,32])
const bev='Texas Comptroller / Dallas Urbanists'
const limits='Nominal mixed-beverage gross receipts only. They exclude other sales. Changes cannot establish the effect of street design.~Solo ingresos brutos nominales por bebidas mixtas. Se excluyen otras ventas. Los cambios no demuestran el efecto del diseño vial.'
add('annual','Annual receipts','lunch history',5,'record','worth-the-drive/#s1','2019 / 2025',bev,
 'Annual mixed-beverage receipts in dollars~Ingresos anuales por bebidas mixtas en dólares',
 'Compare Maple, Greenville and Cedar Springs using the same two calendar years.~Compara Maple, Greenville y Cedar Springs durante los mismos dos años calendario.',limits,
 group+'|2019 USD~Dólares de 2019|2025 USD~Dólares de 2025|Change in USD~Cambio en dólares|Change in percent~Cambio porcentual|Street filter~Filtro de calle|Lowest street number included~Número mínimo incluido|Highest street number included~Número máximo incluido')
add('monthly','Monthly receipts','lunch history',5,'record','worth-the-drive/#s1','2019 / 2025',bev,
 'Monthly mixed-beverage receipts~Ingresos mensuales por bebidas mixtas',
 'Compare the same month on three corridors in 2019 and 2025. The table omits individual merchants.~Compara el mismo mes en tres corredores en 2019 y 2025. Se omiten los comercios individuales.',limits,
 group+'|Calendar year~Año|Month from 1 to 12~Mes del 1 al 12|Nominal receipts in USD~Ingresos nominales en dólares')
add('comparison','Receipt indexes','lunch history',5,'calculated','worth-the-drive/#s1','2019 / 2025',bev,
 'Mixed-beverage receipt indexes by corridor~Índices de ingresos por bebidas mixtas por corredor',
 'Set each corridor’s 2019 receipts to 100 to compare percentage changes through 2025.~Se usa una base de 100 en 2019 para comparar el cambio porcentual hasta 2025.',
 'Divide 2025 receipts by 2019 receipts and multiply by 100. An index of 69.1 means a 30.9% decline in nominal receipts. See Annual receipts for exact dollars.~Divide los ingresos de 2025 por los de 2019 y multiplica por 100. Un índice de 69.1 representa una baja nominal del 30.9%. Consulta los ingresos anuales en dólares.',
 group+'|Base index~Índice base|2025 relative to 2019~2025 respecto a 2019|Change in percent~Cambio porcentual')
const census='U.S. Census Bureau / 1953, Table 4~Oficina del Censo / 1953, tabla 4'
add('retail','Shopping areas','history lunch',5,'record','worth-the-drive/#s1','1948 / 1953',census,
 'Retail establishments in six Dallas shopping areas~Comercios en seis zonas comerciales de Dallas',
 'Compare Maple’s 71 retailers in 1948 and 73 in 1953 with five other shopping areas.~Compara los 71 comercios de Maple en 1948 y 73 en 1953 con otras cinco zonas.',
 'The Census tabulated establishments in selected shopping areas. The geographic limits differ from today’s project boundaries.~El Censo contó establecimientos en zonas seleccionadas. Los límites son distintos a los del proyecto actual.',
 'Shopping area~Zona comercial|Establishments in 1948~Establecimientos en 1948|Establishments in 1953~Establecimientos en 1953',[53])
add('composition','Retail mix','history lunch',5,'record','worth-the-drive/#s1','1953',census,
 'What did Maple’s 73 retailers sell?~¿Qué vendían los 73 comercios de Maple?',
 'Browse nine categories, including groceries, restaurants and gasoline stations.~Consulta nueve categorías, entre ellas abarrotes, restaurantes y gasolineras.',
 'Each number counts establishments in the historic shopping area. It does not measure revenue or storefront occupancy.~Las cifras cuentan establecimientos de la zona comercial histórica. No miden ingresos ni ocupación de locales.',
 'Retail category~Categoría comercial|Number of establishments~Cantidad de establecimientos',[53])
add('history','Timeline','history',12345,'record','worth-the-drive/#revival','1922–2045','Dallas Urbanists',
 '86 milestones in Maple Avenue history~86 hitos de la historia de Maple Avenue',
 'Read the timeline in either language, from Maple Lawn School to the city’s traffic forecast.~Lee la cronología en ambos idiomas, desde Maple Lawn School hasta la proyección de tráfico.',
 'Some events only have a year. Future dates represent forecasts or plans as of December 2026. JSON rows follow the CSV column order.~Algunos eventos solo indican el año. Las fechas futuras son planes o proyecciones a diciembre de 2026. Las filas JSON siguen el orden del CSV.',
 'Date in English~Fecha en inglés|Date in Spanish~Fecha en español|Event in English~Evento en inglés|Event in Spanish~Evento en español|Description in English~Descripción en inglés|Description in Spanish~Descripción en español|Year for sorting~Año para ordenar|Topic~Tema',[54,62,64])
add('maple','Maple centerline','maps neighborhood',23,'calculated','road-diet/#roll-map','2026-12',oms,
 'Maple Avenue centerline~Eje de Maple Avenue',
 'Map the street from Mockingbird to Oak Lawn or use it as a reference for other layers.~Ubica la avenida de Mockingbird a Oak Lawn o úsala como referencia para otras capas.',
 'We converted the neighborhood map’s local coordinates to longitude and latitude. This simplified line cannot locate property boundaries or lane markings.~Convertimos las coordenadas locales del mapa del barrio a longitud y latitud. La línea simplificada no delimita predios ni carriles.',
 'Ordered point~Punto en orden|Longitude~Longitud|Latitude~Latitud',[32])
add('dart','Transit paths','maps neighborhood',2,'record','neighborhood/#transit','2026-12-03 – 2026-12-20','DART / TRE GTFS',
 'DART and TRE route shapes~Trazados de DART y TRE',
 'Trace bus routes 001, 023 and 207, the Green and Orange lines and TRE.~Sigue los autobuses 001, 023 y 207, las líneas Green y Orange y TRE.',
 'GeoJSON clips Tuesday service shapes to the study vicinity. A trip count refers to use of a shape across the full route. A line nearby does not guarantee a stop.~GeoJSON recorta los recorridos del martes a la zona. El conteo de viajes se refiere al trazado completo. Una línea cercana no garantiza una parada.',
 rt+'|GTFS shape identifier~Identificador GTFS del trazado|Tuesday trips using this shape~Viajes del martes con este trazado')
add('route-points','Lunch paths','maps lunch',4,'illustration','pushback/#lunch','2026-12',oms,
 'Three route drawings to Avila’s~Tres trazados hacia Avila’s',
 'Recreate the illustrated lunch routes point by point.~Reproduce punto por punto las rutas ilustradas para almorzar.',
 'Local illustration coordinates end at Avila’s (0,0). JSON stores a point list and the first Maple index for each path. These are drawing coordinates and cannot be imported as latitude and longitude.~Las coordenadas del dibujo terminan en Avila’s (0,0). JSON incluye puntos y el índice inicial de Maple. No son latitud y longitud.',
 'Starting area~Zona inicial|Zero-based point order~Orden desde cero|Drawing X~X del dibujo|Drawing Y~Y del dibujo|1 on Maple, 0 elsewhere~1 en Maple, 0 fuera',[32])
add('street-lines','Lunch basemap','maps lunch',4,'illustration','pushback/#lunch','2026-12',oms,
 'Street geometry behind the lunch map~Calles del mapa de viajes para almorzar',
 'Use the streets and parks alongside the three route drawings.~Usa las calles y parques con los tres trazados.',
 'These polylines use the illustration’s local coordinates. Preserve attribution to OpenStreetMap contributors and the ODbL when reusing the data.~Las líneas usan las coordenadas locales del dibujo. Conserva el crédito a colaboradores de OpenStreetMap y la licencia ODbL al reutilizar los datos.',
 'Drawing layer~Capa del dibujo|Line number within layer~Número de línea en la capa|Number of points~Cantidad de puntos|Ordered local coordinate pairs~Pares de coordenadas locales en orden',[32])
add('transcript','Transcript','text',12345,'text','transcript/','2026-12-20','Dallas Urbanists',
 'Transcript and captions in English and Spanish~Transcripción y subtítulos en inglés y español',
 'Read the full transcript, compare English and Spanish side by side or download timed captions. Choose EN for English or ES for Spanish.~Lee la transcripción completa, compara el inglés y el español en paralelo o descarga los subtítulos sincronizados. Elige EN para inglés o ES para español.',
 'CSV and Excel give the start and end of each passage, from the opening music through the credits. TXT includes the credits. JSON ends before the credits. SRT and WebVTT use the shorter YouTube captions, with 616 cues in English and 640 in Spanish.~El CSV y Excel indican cuándo comienza y termina cada pasaje, desde la música inicial hasta los créditos. El TXT incluye los créditos. El JSON termina antes de los créditos. SRT y WebVTT usan los subtítulos más breves de YouTube, con 616 en inglés y 640 en español.',
 'Start in seconds~Inicio en segundos|Start time (hh:mm:ss.sss)~Inicio (hh:mm:ss.sss)|Speaker or outlet, if identified~Persona o medio, si se conoce|English passage~Pasaje en inglés|Spanish translation~Traducción al español|End in seconds~Final en segundos|End time (hh:mm:ss.sss)~Final (hh:mm:ss.sss)')
