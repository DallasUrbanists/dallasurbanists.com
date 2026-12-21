import {sources,files} from '../library.mjs'
import {meta,topics,kinds,formats,places} from './guide.mjs'
import {alias,canonical,extras} from './references.mjs'
import {chapters} from '../chapters.mjs'
import {archive,citySet} from './archive.mjs'
export const featured=[77,...citySet.map(d=>d.id)]
export const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
const pages={
 19:[[16,'Who pays?','¿Quién paga?'],[229,'Economic costs','Costos económicos']],
 20:[[29,'Printed p. 16','Página impresa 16']],
 22:[[23,'Printed p. 11','Página impresa 11']],
 26:[[2,'1 · Crossing counts','1 · Conteos en cruces'],[4,'3 · Crash types','3 · Tipos de choque'],[9,'8 · Forecast','8 · Pronóstico']],
 27:[[2,'Q1 · Design','P1 · Diseño'],[4,'Q2 · Options','P2 · Opciones'],[7,'Q3','P3'],[8,'Q4 · Traffic','P4 · Tráfico'],[9,'Q4–5 · 2045 delay & rerouting','P4–5 · Demora y desvíos en 2045'],[11,'Q7 · Fire-Rescue','P7 · Bomberos'],[12,'Q8–9','P8–9'],[13,'Q10','P10']],
 38:[[37,'Traffic counts','Conteos de tráfico']],53:[[49,'Table 4','Tabla 4']],57:[[5],[17]],
 58:[[13,'Before','Antes'],[14,'After','Después'],[26,'Business letter (EN)','Carta a comercios (EN)'],[27,'Business letter (ES)','Carta a comercios (ES)']],
 62:[[75]],63:[[72]],76:[[45],[52],[53]]
}
export function location(key){
 const [no,fragment]=places[key].split('/')
 return {chapter:+no,route:chapters[+no-1][0]+'/#'+fragment}
}
const trails=[
 ['injuries',1013,'injuries','injuries',[5,94,100,20],['injury'],
 'Why seven serious injuries when the film says eight?','¿Por qué siete lesiones graves si la película dice ocho?',
 'The news segment reported eight. We queried TxDOT independently of the city and found seven suspected serious injuries among 109 injury crashes over 58 months. Small differences in how searches treat cross streets could explain the gap. The original criteria are unknown.',
 'El reportaje citó ocho. Consultamos TxDOT de forma independiente de la Ciudad y hallamos siete casos de posible lesión grave entre 109 choques con lesiones en 58 meses. Diferencias al incluir cruces podrían explicar la discrepancia. Se desconocen los criterios originales.','7 vs 8 siete ocho lesiones graves CRIS'],
 ['delay',1708,'forecast','delay',[27,26,106,38],['city','traffic-evening','forecast'],
 'Will the road diet add two minutes?','¿La reducción de carriles añadirá dos minutos?',
 'The city projected up to two additional minutes in the 2045 peak hour. Our 58 seconds is a simulated average for an evening trip at existing demand. Compare the time period and statistic before comparing the numbers.',
 'La Ciudad proyectó hasta dos minutos más en hora pico en 2045. Los 58 segundos son un promedio simulado por la tarde con la demanda actual. Compara el período y la medida antes de comparar las cifras.','traffic forecast 2 minutes 58 seconds peak delay 2045 pronóstico demora'],
 ['ambulance',816,'emergency','ambulances',[27,30,31,102],['response','response-assumptions'],
 'Does Dallas Fire-Rescue support the plan?','¿Apoyan los bomberos de Dallas el plan?',
 'The city reports support in question 7. Compare that statement with measured response times in Cedar Rapids. Our ambulance scenes illustrate how drivers yield.',
 'La Ciudad confirma su apoyo en la pregunta 7. Compara la declaración con los tiempos medidos en Cedar Rapids. Las escenas de ambulancia ilustran cómo se cede el paso.','ambulance emergency fire truck ambulancia emergencias bomberos'],
 ['walk',447,'walk','',[82,105,83],['walk'],
 'How many people live within a 15-minute walk?','¿Cuántas personas viven a 15 minutos a pie?',
 'Both estimates exceed 17,000 residents. The downloadable walking boundary belongs to the saved calculation of 17,371, using a 2020 population grid.',
 'Ambas estimaciones superan los 17,000 habitantes. El área descargable corresponde al cálculo guardado de 17,371 con la cuadrícula de población de 2020.','17000 17371 17452 walkshed population población'],
 ['business',1847,'greenville','greenville',[51,49,52,91,110],['annual','monthly','comparison'],
 'Did Lower Greenville businesses benefit?','¿Se beneficiaron los negocios de Lower Greenville?',
 'Compare the street photographs, reporting and mixed-beverage receipts. The sales series begins in 2019, after reconstruction. It cannot show how much of a change the project caused.',
 'Compara fotos, reportajes e ingresos por bebidas mixtas. La serie comienza en 2019, después de las obras. No permite atribuir los cambios al proyecto.','business receipts revenue retail sales commerce negocios ventas comercios'],
 ['pickup',1247,'school','pickup',[99,43,45,76,44],['school','traffic-replay','traffic-pickup'],
 'Where do the school pickup queues come from?','¿De dónde salen las filas de la salida escolar?',
 'Dallas ISD supplies the enrollment and pickup rules. We estimated the number of car trips and tested the queue in simulations. The film illustrates one run.',
 'Dallas ISD proporciona las matrículas y las reglas de recogida. Estimamos los viajes en auto y simulamos la fila. La película muestra una ejecución.','school pickup queue spillback salida escolar recogida'],
 ['crossings',424,'people','who-crosses',[26,96],['map-crossings'],
 'Where were 1,709 crossings counted?','¿Dónde se contaron 1,709 cruces?',
 'Board 1 combines 12 locations. Clara was counted on a weekend, the other sites on weekdays. The total counts crossings and can include repeat trips.',
 'La lámina 1 reúne 12 lugares. Clara se contó en fin de semana y los demás entre semana. El total cuenta cruces y puede incluir viajes repetidos.','1709 crosswalk pedestrian bicycle bicicleta peatones'],
 ['crashes',741,'crashes','counts',[26,18,94,112],['types','selections','map-crashes'],
 'Why do the crash totals differ?','¿Por qué varían los totales de choques?',
 'The city reviewed 463 crashes for its design. Our nonfatal map covers a longer period. The fatal crash table uses another selection. Check dates, geography and severity before combining records.',
 'La Ciudad revisó 463 choques para el diseño. El mapa sin muertes cubre un período mayor y la tabla mortal usa otra selección. Revisa fechas, ubicación y gravedad antes de combinar registros.','FARS CRIS 746 463 379 18 19 fatal crashes choques mortales'],
 ['funding',2199,'funding','money',[63,62,64],['history'],
 'Is the entire $9.24 million for Maple?','¿Son los $9.24 millones solo para Maple?',
 'The federal award covers five corridors. Follow the grant summary, Dallas memo and council vote to see what each document authorizes.',
 'La subvención federal cubre cinco corredores. Consulta el resumen federal, el memorando de Dallas y el voto del Concejo para ver qué autoriza cada documento.','grant budget money funding SS4A presupuesto dinero fondos']
]
export const claims=trails.map(([id,time,where,faq,ids,keys,a,b,c,d,tags])=>({id,time,...location(where),faq,ids,keys,title:[a,b],note:[c,d],tags}))
const access=new Set([34,47,52,89,94])
const previews=new Set([21,76,...archive.keys()])
export const records=sources.flatMap(([en,es,url],i)=>{
 if(i in alias)return []
 const info=meta.get(i)
 const refs=info.where.flatMap(k=>k==='all'?chapters.map(([slug],index)=>({chapter:index+1,route:slug+'/'})):[location(k)])
 const title=[en,es]
 const work=files.filter(d=>d.links.map(canonical).includes(i))
 const claimsHere=claims.filter(c=>c.ids.includes(i))
 const route=url.split('#')[0]
 const parts=(pages[i]||[]).map(([n,a,b])=>[a?a+' · p. '+n:'p. '+n,b?b+' · pág. '+n:'pág. '+n,route+'#page='+n])
 const all=[...parts,...extras[i]||[]]
 const extraWords={18:'FARS fatalities fatality deaths',25:'roll map roll plot street plan plano vial',26:'road diet boards road safety',27:'ambulance fire emergency official FAQ preguntas',32:'parking estacionamiento bicycle bike walking',38:'counts traffic model',80:'DART TRE GTFS bus stops light rail paradas autobús tren',81:'TRE DART rail train tren',94:'TxDOT CRIS crash reports choques',97:'Hawthorne speed mph vehículos',99:'school pickup fila escolar',108:'parking driveway estacionamiento entradas'}
 const keywords=[...title,...info.note,info.publisher,info.date,...info.group.flatMap(g=>topics[g]),...kinds[info.kind],...formats[info.format],
  ...all.flatMap(v=>v.slice(0,2)),...work.flatMap(v=>[...v.title,v.files[0]]),...claimsHere.flatMap(c=>[...c.title,c.tags,stamp(c.time)]),
  ...refs.flatMap(r=>['Chapter '+r.chapter,'Capítulo '+r.chapter,...chapters[r.chapter-1].slice(3,5)]),extraWords[i]||''].join(' ')
 return [{...info,i,title,refs,work,claims:claimsHere,keywords,parts:all,original:[26,27].includes(i)?route:url,preview:previews.has(i),limited:access.has(i)}]
})
export const byId=new Map(records.map(r=>[r.i,r]))
