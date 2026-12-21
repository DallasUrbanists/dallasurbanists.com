// Existing 0–76 identifiers are permanent, including aliases 10 and 39.
const root='https://dallasurbanists.org/maple/'
export const additional=[
 ['City of Dallas · Maple Avenue Safety Project','Ciudad de Dallas · Proyecto de seguridad de Maple Avenue','https://dallascityhall.com/departments/transportation/Pages/Maple-Avenue-Safety-Project.aspx'],
 ['City of Dallas · Open house presentation','Ciudad de Dallas · Presentación de la reunión pública','https://dallascityhall.com/departments/transportation/Documents/Meeting%20presentations/Maple_Oak-Lawn-to-Mockingbird_Abridged-Open-House-PPT_073124.pdf'],
 ['TxDOT · Crash records and police report requests','TxDOT · Registros de choques y solicitudes de informes policiales','https://www.txdot.gov/data-maps/crash-reports-records.html'],
 ['DART · Fixed route schedules and GTFS archive','DART · Horarios e historial de archivos GTFS','https://www.dart.org/about/about-dart/fixed-route-schedule'],
 ['Trinity Railway Express · Routes and stations','Trinity Railway Express · Rutas y estaciones','https://trinityrailwayexpress.org/'],
 ['HorizonMapper · Walking distance and population','HorizonMapper · Distancias a pie y población','https://horizonmapper.com/app'],
 ['Downtown Dallas, Inc. · Downtown population','Downtown Dallas, Inc. · Población del centro','https://downtowndallas.com/about/'],
 ['Dallas GIS · Oak Lawn special purpose district, PD 193','SIG de Dallas · Distrito especial de Oak Lawn, PD 193','https://gis.dallascityhall.com/arcgis/rest/services/sdc_public/Zoning/MapServer/10'],
 ['Dallas GIS · Tax increment financing districts, TIF 10','SIG de Dallas · Distritos de financiamiento por incremento fiscal, TIF 10','https://services2.arcgis.com/rwnOSbfKSwyTBcwN/arcgis/rest/services/EconomicDevelopment/FeatureServer/1'],
 ['Walk Score · 2502 Hawthorne Avenue','Walk Score · 2502 Hawthorne Avenue','https://www.walkscore.com/score/2502-hawthorne-ave-dallas-tx-75219'],
 ['Walk Score · 5522 Maple Avenue','Walk Score · 5522 Maple Avenue','https://www.walkscore.com/score/5522-maple-ave-dallas-tx-75235'],
 ['City of Dallas · Dallas area road centerlines','Ciudad de Dallas · Ejes de las vías de Dallas','https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer'],
 ['Maple Avenue Economic Development Corporation · Nonprofit records','Maple Avenue Economic Development Corporation · Registros de la organización','https://projects.propublica.org/nonprofits/organizations/751893532'],
 ['Maple Avenue Merchants Association · About the association','Maple Avenue Merchants Association · Historia de la asociación','https://mapleavemerchants.com/about/'],
 ['Texas Comptroller · Mixed Beverage Gross Receipts','Contraloría de Texas · Ingresos brutos por bebidas mixtas','https://data.texas.gov/dataset/Mixed-Beverage-Gross-Receipts/naix-2893/about_data'],
 ['Open Source Routing Machine · Route calculations','Open Source Routing Machine · Cálculo de rutas','https://project-osrm.org/'],
 ['Google Maps · Trip planning and directions','Google Maps · Rutas y planificación de viajes','https://www.google.com/maps/dir/'],
 ['TxDOT · Crash Records Information System (CRIS)','TxDOT · Sistema de registros de choques (CRIS)','https://cris.dot.state.tx.us/public/Query/'],
 ...[
 ['Jacob Marek and neighborhood interviews','Entrevistas con Jacob Marek y el vecindario','neighborhood/#jacob'],
 ['Street observations and drone footage','Observaciones en la calle y tomas de dron','neighborhood/#hawthorne'],
 ['Timing vehicles near Hawthorne','Medición de velocidad cerca de Hawthorne','pushback/#wave'],
 ['Maple traffic and intersection capacity in SUMO','Tráfico y capacidad de intersecciones en SUMO','pushback/#s1'],
 ['School pickup scenarios at Maple and Inwood','Escenarios de salida escolar en Maple e Inwood','pushback/#school'],
 ['Our independent search of Texas crash records','Nuestra consulta independiente de los choques de Texas','pushback/#records'],
 ['How we reconstructed the crashes','Cómo reconstruimos los choques','crash-course/#lucas'],
 ['Ambulance illustration and assumptions','Ilustración de ambulancias y supuestos','road-diet/#emergency'],
 ['Commercial history and the La Torre dedication','Historia comercial y la placa de La Torre','worth-the-drive/#revival'],
 ['Dallas transportation correspondence and meeting materials','Correspondencia municipal y materiales de las reuniones','worth-the-drive/#funding'],
 ['Walking population at Maple and Hawthorne','Población a pie de Maple y Hawthorne','neighborhood/#s1'],
 ['Matched travel times on four and three lanes','Tiempos comparables en cuatro y tres carriles','pushback/#forecast'],
 ['Maple Avenue · Film transcript and captions','Maple Avenue · Transcripción y subtítulos','transcript/'],
 ['Lunch trips, route lengths and driveway access','Viajes para almorzar, distancias y accesos','pushback/#lunch'],
 ['Community meetings and Hyperlocal Conversations','Reuniones vecinales y conversaciones locales','pushback/#meetings'],
 ['Comparing beverage receipts on three streets','Comparación de ingresos por bebidas en tres calles','downloads/#file-annual'],
 ['Dallas police crash diagrams in the film','Diagramas policiales de los choques en la película','crash-course/#crossings'],
 ['Two selections of fatal crashes','Dos selecciones de choques mortales','road-diet/#roll-map']
 ].map(([en,es,route])=>[en,es,root+route]),
 ['U.S. Census Bureau · Catalog of United States Census Publications, 1954','Oficina del Censo · Catálogo de publicaciones del censo de Estados Unidos, 1954','https://www2.census.gov/prod2/decennial/documents/catalogues/CensusCatalog1954.pdf#page=14'],
 ['TxDOT · Frequently Asked Questions for CRIS Query, version 18.1','TxDOT · Preguntas frecuentes sobre consultas de CRIS, versión 18.1','https://ftp.txdot.gov/pub/txdot-info/trf/crash_statistics/query-faq.pdf']
]
export const alias={10:8,39:26}
export const canonical=id=>alias[id]??id
export const address=(url,base)=>url.startsWith(root)?base+url.slice(root.length):url
export const annualURL=y=>`https://static.nhtsa.gov/nhtsa/downloads/FARS/${y}/National/FARS${y}NationalCSV.zip`
export const extras={
 5:[['Eight injuries · 1:47','Ocho lesiones · 1:47','https://www.youtube.com/watch?v=C1cJOVtaQKg&t=107s']],
 18:[2001,2002,2003,2004,2008,2014,2015,2017,2021,2022,2024].map(y=>[y+' ZIP',y+' ZIP',annualURL(y)]),
 28:[['Federal study page','Página federal del estudio','https://www.fhwa.dot.gov/publications/research/safety/10053/']],
 31:[['Report record','Ficha del informe','https://rosap.ntl.bts.gov/view/dot/50488']],
 34:[['USGS imagery archive','Archivo de imágenes del USGS','https://www.usgs.gov/centers/eros/science/usgs-eros-archive-aerial-photography-national-agriculture-imagery-program-naip']],
 35:[['University College London','University College London','https://discovery.ucl.ac.uk/id/eprint/1575499/']],
 43:[['School website','Sitio de la escuela','https://knight.dallasisd.org/']],
 45:[['School website','Sitio de la escuela','https://hernandez.dallasisd.org/']],
 53:[['Internet Archive copy','Copia de Internet Archive','https://archive.org/details/1953specialcensu1953unse/page/n48/mode/1up'],['1954 Census catalog · p. 14','Catálogo de 1954 · pág. 14',root+'sources/#source-113-p14']],
 63:[['USDOT edition · p. 72','Edición federal · pág. 72','https://www.transportation.gov/sites/dot.gov/files/2024-09/SS4A_FY24_Implementation_Grant_Project_Summaries.pdf#page=72']],
 94:[['TxDOT data portal','Portal de datos de TxDOT','https://www.txdot.gov/data-maps/crash-reports-records/crash-data-analysis-statistics.html'],['CRIS query guide','Guía de consultas CRIS',root+'sources/#source-114-p1']]
}
