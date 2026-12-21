import {archive,cityFAQ,rollMap} from './research-library/archive.mjs'
import {readerAttributes} from './chapter-docs.mjs'
import {sources} from './library.mjs'

// The cited City answer always comes first. These are additional sheets or
// context for questions addressed only in the film, in one-based PDF order.
const supporting={
 definition:[[26,8]],block:[[25,1]],lanes:[[26,8]],when:[[64,1]],
 sidewalks:[[26,3],[26,7]],alternatives:[[27,8],[27,5]],bikes:[[26,8],[25,1]],
 accessibility:[[26,3],[26,7]],capacity:[[27,9]],delay:[[26,9]],'side-streets':[[26,9]],
 ambulances:[[27,12],[31,2]],pickup:[[26,2]],simulation:[[26,8],[26,9]],monitor:[[27,9]],
 risk:[[27,3]],crossings:[[27,5]],'who-crosses':[[26,2]],housing:[[27,13]],
 speeds:[[26,2]],impact:[[22,23]],drivers:[[26,4],[27,6],[27,7]],counts:[[27,3],[114,6]],
 severity:[[20,29]],reduction:[[28,3]],injuries:[[114,6]],
 businesses:[[27,10],[27,11]],driveways:[[25,1]],lunch:[[27,9]],greenville:[[50,26]],
 parking:[[25,1]],construction:[],money:[[63,72],[62,75],[64,1]],notice:[[78,1]],participate:[]
}
const reports={
 20:['Texas A&M · Injury codes','Texas A&M · Códigos de lesiones'],
 22:['NTSB · Injury risk','NTSB · Riesgo de lesión'],
 28:['FHWA · Table 2','FHWA · Tabla 2'],
 31:['FHWA · Emergency response','FHWA · Emergencias'],
 50:['Dallas · Lower Greenville','Dallas · Lower Greenville'],
 62:['Dallas · Five corridors','Dallas · Cinco corredores'],
 63:['USDOT · Federal award','USDOT · Subvención federal'],
 64:['Dallas · Resolution 26-1064','Dallas · Resolución 26-1064'],
 114:['TxDOT · Search boundaries','TxDOT · Límites de búsqueda']
}
const topics={
 ambulances:[12,'Figure 9 · Emergency vehicle paths','Figura 9 · Recorridos de emergencia'],
 housing:[13,'Question 9 · Walking and public transit','Pregunta 9 · Caminar y usar el transporte público'],
 alternatives:[8,'Question 3 · Other measures','Pregunta 3 · Otras medidas'],
 businesses:[11,'Question 6 · Sales and construction','Pregunta 6 · Ventas y obras'],
 monitor:[9,'Question 5 · Neighborhood traffic','Pregunta 5 · Tráfico vecinal']
}
const context={
 pickup:['The board locates the schools. The queues in our model are estimates.','La lámina ubica las escuelas. Las filas de nuestro modelo son estimaciones.'],
 simulation:['Compare the City’s traffic volumes and forecast assumptions with our model.','Compara los volúmenes de tráfico y supuestos de la Ciudad con nuestro modelo.'],
 lunch:['Compare the City’s corridor forecast with our door-to-door estimates.','Compara la proyección municipal para el corredor con nuestras estimaciones de puerta a puerta.'],
 impact:['The NTSB reviews later research on injury risk. The film uses older survival estimates.','La NTSB revisa estudios posteriores sobre lesiones. La película usa estimaciones anteriores de supervivencia.'],
 injuries:['The TxDOT guide shows how search boundaries work. We don’t have the reporter’s search settings.','La guía de TxDOT explica los límites de búsqueda. Desconocemos los criterios del reportero.'],
 counts:['Check the map’s dates and boundaries before comparing totals.','Revisa las fechas y los límites del mapa antes de comparar los totales.'],
 reduction:['A crash factor of 0.53 in Table 2 means a 47% reduction in the Iowa group.','El factor de 0.53 en la tabla 2 indica una reducción del 47 % en el grupo de Iowa.']
}
export function faqDocuments(t,h){
 const title=doc=>t(...(doc.label||reports[doc.id]))
 function link(doc,p,label){
  return `href="${doc.path}#page=${p}" ${readerAttributes(doc,p,label,h)}`
 }
 function pages(id,city){
  const items=[...(city?[[cityFAQ.id,city.page]]:[]),...supporting[id]]
  if(!items.length)throw Error('Missing FAQ exhibit for '+id)
  const cards=items.map(([number,p],i)=>{
   const d=archive.get(number),map=d===rollMap
   const image=map?d.preview:`${d.preview}-${p}.webp`
   const publisher=(d.edition||sources[number][2]).split('#')[0]+'#page='+p
   const name=title(d),stamp=t('p. ','pág. ')+p
   const [page,en,es]=topics[id]||[]
   const topic=city&&i===0?t('Question ','Pregunta ')+city.number:
    d===cityFAQ&&p===page?t(en,es):
    map?t('Detail from the April 2024 plan','Detalle del plano de abril de 2024'):
    d.topics?t(...d.topics[p-1]):''
   const desc=[name,topic,stamp].filter(Boolean).join(' · ')
   return `<div class="faq-sheet">
    <a class="faq-thumb" ${link(d,p,name)} aria-label="${t('Enlarge','Ampliar')} · ${h(desc)}">
     <img src="${image}" alt="${h(desc)}" loading="lazy" decoding="async">
     <span aria-hidden="true">⤢ ${t('Enlarge','Ampliar')}</span></a>
    <div><strong>${h(name)} · ${stamp}</strong>${topic?`<span>${h(topic)}</span>`:''}
     <div class="faq-paper-links"><a href="${d.path}#page=${p}" target="_blank" rel="noopener" aria-label="${t('Open PDF','Abrir PDF')} · ${h(desc)}">PDF ↗</a>
     <a href="${h(publisher)}" target="_blank" rel="noopener" aria-label="Original · ${h(desc)}">Original ↗</a></div></div>
   </div>`
  }).join('')
  return `<aside class="faq-papers" aria-label="${t('Source pages','Páginas de las fuentes')}">
   ${context[id]?`<p>${h(t(...context[id]))}</p>`:''}<div class="faq-sheets">${cards}</div></aside>`
 }
 return {pages,preview:link(cityFAQ,1,title(cityFAQ))}
}
