import fs from 'node:fs'
const translations=`NBC 5 · Reunión del 31 de julio de 2024
NBC 5 · Comerciantes y defensores debaten la reducción de carriles
WFAA · Comerciantes dicen que no recibieron aviso
WFAA · Avance de la reunión del 1 de noviembre de 2024
Brett Shipp · Maddening Makeover on Maple
Brett Shipp · The Real Story Behind the Maple Makeover
WFAA · Atropello mortal en Lucas, agosto de 2026
FOX 4 · Cambios de carriles, entrevistas con Martin Guajardo y Jorge Garza
CBS Texas · Imágenes de vigilancia y cobertura del choque en Lucas
NBC 5 · Atropello mortal en el que estuvo involucrado un Waymo
CBS Texas · Choque mortal en Dallas
FOX 4 · Dos vehículos atropellan a un peatón
KRLD · El impacto de una camioneta lanzó al peatón contra un Waymo
DFW Scanner · Dos vehículos atropellan a un hombre en Dallas
FOX 4 · Sospecha de conducción bajo los efectos del alcohol, marzo de 2022
FOX 4 · Atropello mortal cerca de Oak Lawn y Maple, diciembre de 2021
KRLD · Hombre gravemente herido, marzo de 2022
Irving Weekly · Sentencia en el caso Wilson. La nota indica otra intersección.
NHTSA · Sistema de análisis de muertes de tránsito, 2001–2024
NHTSA · Impacto económico y social de los choques de 2019, revisión de 2023
Texas A&M · Registros de choques y traumatismos del condado de Harris, informe 161413-1, pág. 16
ETSC · Lesiones viales y velocidad excesiva, 1995
NTSB · Reducción de choques por exceso de velocidad, 2017, pág. 11
Nueva Vida Funeral Home · Obituario de Fermín Antonio Torres Durán
Karla Torres · Foto familiar y recaudación en memoria de Fermín Torres Durán
Dallas · Plano vial propuesto en abril de 2024
Dallas · Paneles de la reunión del 31 de julio de 2024 y datos del corredor
Dallas · Preguntas frecuentes de noviembre de 2024 y postura del cuerpo de bomberos
FHWA · Evaluación del efecto de reducir carriles en los choques, 2010
FHWA · Guía de redistribución de carriles, 2014
Corcoran y otros · Respuesta a emergencias en cuatro calles de Cedar Rapids, 2024
FHWA · Redistribución de carriles y respuesta a emergencias
Datos de calles y caminos peatonales © colaboradores de OpenStreetMap, ODbL
Esri World Imagery · Esri, Vantor, Earthstar Geographics y la comunidad GIS
USDA · Imágenes aéreas del programa NAIP, 2022
Carmona y otros · Atractivo de las calles de Londres, 2018
NYC DOT · Cómo medir la calle, 2012, pág. 9
Eclipse SUMO · Lopez y otros, simulación microscópica del tráfico, 2018
Dallas · Análisis de impacto vial, pág. 37
Dallas · Estudio del corredor, panel 8
TxDOT · Conteos de tráfico
TxDOT · Inventario de carreteras
TxDOT · Datos de velocidad de 2024
Dallas ISD · Primaria Obadiah Knight, matrícula de 2026–27
Dallas ISD · Obras en Obadiah Knight
Dallas ISD · Montessori en Onésimo Hernández, matrícula
Avila’s · Destino del ejemplo de rutas para comer
El Rey Del Grill · Historia del restaurante
Lakewood–East Dallas Advocate · Brittany Nunn, Night and Day, 2014. Fotos de Danny Fulgencio
CNU · Fotos y secciones de Lower Greenville, 2017
Concejo de Dallas · Informe de bonos, 4 de enero de 2012
Project for Public Spaces · Estudio de Lower Greenville, 2020
KERA · Renovación de Lower Greenville y la inquietud de Avi Adelman, 2010
Censo de EE. UU. · Censo especial de negocios de 1953, tabla 4
Archivo Municipal de Dallas · Estudio de revitalización comercial de Maple, 1983
Historic Dallas · Enero y febrero de 1986, pág. 6
Concejo de Dallas · 11 de diciembre de 1996, punto 70
Concejo de Dallas · Dallas Delivers, 2009, págs. 5 y 17
Dallas · Proyecto de Maple Avenue, 26 de mayo de 2009
Desarrollo Económico de Dallas · Distrito Maple / Mockingbird, 2021–22, pág. 7
Dallas Voice · John Wright sobre las patrullas en Maple y Wycliff, 2012
Oak Cliff Advocate · Victoria Hernandez sobre calles seguras, 26 de junio de 2026
Dallas · Memorando al Concejo del 13 de septiembre de 2024, pág. 75
USDOT · Subvención de $9.24 millones para cinco corredores, 2024, pág. 72
Concejo de Dallas · Resolución 26-1064, 24 de junio de 2026`.split('\n')
export const sources=fs.readFileSync(new URL('./sources.txt',import.meta.url),'utf8').trim().split(/\r?\n/).map((line,i)=>{
 const [en,url]=line.split('|')
 return [en,i===76?'Dallas ISD · Guía para familias de Montessori, 2026–27':translations[i]||en,url]
})
export const groups=[[0,9,'Interviews & news','Entrevistas y noticias'],[9,18,'Crash coverage','Cobertura de choques'],[18,25,'Crash records & public health','Registros y salud pública'],[25,32,'Design & emergency response','Diseño y emergencias'],[32,37,'Maps, walking & transit','Mapas, caminatas y transporte'],[37,48,'Traffic & schools','Tráfico y escuelas'],[48,61,'History & commerce','Historia y comercio'],[61,65,'Public funding','Fondos públicos'],[65,76,'Music & artwork','Música e ilustraciones'],[76,77,'Family guide','Guía para familias']]
export const files=[
['types.csv','Crash types by street section','Tipos de choque por tramo'],
['map-crashes.csv','Nonfatal crashes by year and section','Choques no mortales por año y tramo'],
['map-crossings.csv','Pedestrian and bicycle counts','Conteos peatonales y ciclistas'],
['map-places.csv','Destinations on the map','Destinos del mapa'],
['map-parking.csv','Parking areas','Áreas de estacionamiento'],
['traffic-replay.csv','School replay','Repetición escolar'],['traffic-noon.csv','Midday trips','Viajes al mediodía'],['traffic-pickup.csv','School pickup runs','Simulaciones de salida escolar'],
['traffic-capacity-15.csv','Demand in 15-minute intervals','Demanda en intervalos de 15 minutos'],
['traffic-capacity-60.csv','Hourly demand','Demanda por hora'],
['traffic-evening.csv','Paired evening trips','Viajes emparejados de la tarde'],
['traffic-lunch.csv','Lunch routes','Rutas para comer'],
['traffic-speed.csv','Speed scenarios','Escenarios de velocidad'],
['history.json','Historical timeline','Cronología'],
['transcript.json','Timecoded transcript','Transcripción con tiempos'],
['comparison.csv','Beverage receipt indexes','Índices de ingresos por bebidas']]
export const videos=[
['lucas','Lucas Drive · Aug 7, 2026','Lucas Drive · 7 ago 2026','A stopped car obscures a crossing. The exact path and point of entry are uncertain.','Un auto detenido oculta el cruce. La trayectoria y el punto de entrada son inciertos.'],
['kings','Kings Road · Nov 14, 2026','Kings Road · 14 nov 2026','The signal phase and vehicle speed are unknown. The person struck died the following day.','Se desconocen la fase del semáforo y la velocidad. La persona atropellada falleció al día siguiente.'],
['turn','Hawthorne Avenue · Nov 29, 2017','Hawthorne Avenue · 29 nov 2017','A pickup turns across a pedestrian’s path at night. The animation illustrates the turn described in the report.','Una camioneta gira y cruza el camino de un peatón de noche. La animación ilustra el giro descrito en el informe.'],
['bus','Hawthorne Avenue · Dec 7, 2023','Hawthorne Avenue · 7 dic 2023','A turning motorcoach crosses the path of a person in the crosswalk in daylight.','Un autobús foráneo gira de día y atraviesa el paso peatonal mientras una persona cruza.'],
['hudnall','Hudnall Street · Mar 17, 2022','Hudnall Street · 17 mar 2022','The overhead illustration shows the approach. Its speed label describes the approach, not impact speed.','La vista aérea muestra la aproximación. La velocidad indicada corresponde al trayecto previo al impacto.'],
['four','Ambulance · Four lanes','Ambulancia · Cuatro carriles','Watch vehicles try to make room in two occupied lanes.','Observa cómo los vehículos intentan abrir paso en dos carriles ocupados.'],
['three','Ambulance · Three lanes','Ambulancia · Tres carriles','Watch the center lane as drivers yield. Neither example measures actual emergency response time.','Observa el carril central cuando los conductores ceden el paso. Ningún ejemplo mide el tiempo real de respuesta.']]
