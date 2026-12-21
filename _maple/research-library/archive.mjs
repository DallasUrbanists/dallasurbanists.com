import {readFileSync} from 'node:fs'
// Preserve the city's unmodified drawing separately from the interactive tiles.
// The publisher's canonical link remains source 25. Keep this path immutable.
export const rollMap = {
 id:25,
 label:['Roll map','Plano completo'],
 pages:1,
 path:'/maple/data/maple-roll-map-2024-04.pdf',
 preview:'/maple/media/roll/maple-roll-map-2024-04.jpg',
 file:'Maple-Roll-Plot_Prop_reduced_040124.pdf',
 retrieved:'2026-12-20',
 bytes:4789555,
 sha256:'9e0b1c171ba89cefa22e5dd3ed86f780c76cc7b5f34cb94cec5206b04c3091fc'
}

// The first board is numbered zero. Page links always use the PDF's 1-based order.
const boards={
 id:26,label:['Meeting boards','Láminas de la reunión'],
 path:'/maple/data/maple-meeting-boards-2024-07.pdf',
 preview:'/maple/media/city/maple-meeting-boards-2024-07',
 file:'Maple_Oak-Lawn-to-Mockingbird_Open-House-Boards_073124.pdf',
 retrieved:'2026-12-21',bytes:15070503,pages:10,
 sha256:'0f05ff61c2a1ae340fe4f395935b69dc6e07d0a933727ed04e28c54f279ca12f',
 topics:[
  ['Welcome map','Mapa de bienvenida'],['Crossing counts','Conteos de cruces'],
  ['Lighting and sidewalks','Alumbrado y banquetas'],['Crash types','Tipos de choque'],
  ['Pedestrians and cyclists','Peatones y ciclistas'],['Design options','Opciones de diseño'],
  ['Proposed crossings','Cruces propuestos'],['Traffic and lanes','Tráfico y carriles'],
  ['2045 forecast and rerouting','Pronóstico de 2045 y desvíos'],['Signals and intersections','Semáforos e intersecciones']
 ]
}
const presentation={
 id:78,label:['Presentation','Presentación'],
 path:'/maple/data/maple-presentation-2024-07.pdf',
 preview:'/maple/media/city/maple-presentation-2024-07',
 file:'Maple_Oak-Lawn-to-Mockingbird_Abridged-Open-House-PPT_073124.pdf',
 retrieved:'2026-12-21',bytes:1311423,pages:8,
 sha256:'48fd6e65f899f22a3fe781276cc7c3193f3e6dafb1cb1bf5c6cbe4a1bc29f6ae',
 topics:[
  ['July 31 open house','Reunión del 31 de julio'],['Pedestrian safety','Seguridad peatonal'],
  ['Dallas Bike Plan','Plan ciclista de Dallas'],['Project history','Historia del proyecto'],
  ['Timeline proposed in 2024','Calendario propuesto en 2024'],['Guide to the boards','Guía de las láminas'],
  ['2024 public comments','Comentarios de 2024'],['Maple Avenue','Maple Avenue']
 ]
}
export const cityFAQ={
 id:27,label:['City FAQ','Preguntas de la Ciudad'],
 path:'/maple/data/maple-city-faq-2024-11.pdf',
 preview:'/maple/media/city/maple-city-faq-2024-11',
 file:'FAQ_Maple-Ave_11192024.pdf',
 retrieved:'2026-12-21',bytes:899729,pages:13,
 sha256:'a8b0244b9199c3cbcd432f47753b37e4fd8213fbf0c0c40930c1a7e242abd3bd',
 topics:[
  ['Contents','Índice'],['Q1 · Safety record','P1 · Seguridad vial'],
  ['Crash maps','Mapas de choques'],['Q2 · Proposed changes','P2 · Cambios propuestos'],
  ['Crossing hazards','Riesgos al cruzar'],['Left turns and visibility','Giros y visibilidad'],
  ['Q3 · Alternatives','P3 · Alternativas'],['Q4 · Traffic capacity','P4 · Capacidad vial'],
  ['Q4–6 · Delay, diversion and businesses','P4–6 · Demora, desvíos y comercios'],
  ['Economic studies','Estudios económicos'],['Q7 · Emergency response','P7 · Emergencias'],
  ['Q8–9 · Outreach and homelessness','P8–9 · Avisos y personas sin hogar'],
  ['Q10 · Timeline and public input','P10 · Plazos y participación']
 ]
}
export const citySet=[rollMap,boards,presentation,cityFAQ]
const publications=JSON.parse(readFileSync(new URL('./publications.json',import.meta.url),'utf8'))
export const archive=new Map([...citySet,...publications].map(doc=>[doc.id,doc]))
export const previewId=(id,page=1)=>'source-'+id+'-p'+page
export const fileSize=d=>d.bytes<1e6?Math.round(d.bytes/1000)+' KB':(d.bytes/1e6).toFixed(1)+' MB'
export function cityFiles({t,escape,preview,original}){
 return `<div class="city-files">${citySet.map(d=>{
  const title=t(...d.label),read=t('Preview','Vista previa'),save=t('Download','Descargar'),city=t('City original','Original municipal')
  return `<div><strong>${title}</strong>
   <a ${preview?preview(d):`href="#${previewId(d.id)}"`} aria-label="${read} · ${title}">${read}</a>
   <a href="${d.path}" download aria-label="${save} · ${title} · ${fileSize(d)}">PDF ↓ ${fileSize(d)}</a>
   <a href="${escape(original(d.id))}" aria-label="${city} · ${title}">${city} ↗</a>
  </div>`
 }).join('')}</div>`
}
