import {records,claims,stamp} from './research-library/catalog.mjs'
import {creditCues} from './closing-captions.mjs'
import {chapterKeys,listed,isHidden} from './publication.mjs'
// Labels describe what the visitor can actually do on each destination page.
export function navigation({inline,t,name,url,icon,chapters,media,time,es,escape,sections,transcript,sources,files,base}) {
 const detail={
  chapters:t('Open the original list of five chapters.','Abre la lista original de los cinco capítulos.'),
  experiments:t('Browse the original exhibit collection by topic.','Explora la colección original de visualizaciones por tema.'),
  credits:t('Find the people, images, music and software behind the film.','Consulta los nombres, imágenes, música y programas del documental.'),
  map:t('Explore crossings, schools, bus stops and businesses along Maple.','Explora los cruces, escuelas, paradas y negocios de Maple.'),
  street:t('Rotate the street and compare two, three or four lanes.','Gira la calle y compara dos, tres o cuatro carriles.'),
  'crash-history':t('Explore crash reports, reconstructions and the lives lost around Maple.','Explora informes, reconstrucciones y las vidas perdidas cerca de Maple.'),
  pickup:t('See who gets delayed when school lets out.','Descubre a quién afecta la fila a la salida de clases.'),
  capacity:t('Check the busiest hour and compare evening travel times.','Busca la hora de mayor demanda y compara los tiempos de viaje.'),
  drive:t('Trace three trips to Avila’s and try a slower speed.','Sigue tres rutas a Avila’s y prueba una velocidad menor.'),
  timeline:t('Follow the neighborhood from 1922 to today and see future plans.','Sigue al barrio desde 1922 y consulta los planes a futuro.'),
  compare:t('Compare lane changes and business trends on two Dallas streets.','Compara cambios de carriles y tendencias comerciales en dos calles.'),
  playback:t('Replay individual crash reconstructions and ambulance scenarios.','Reproduce las reconstrucciones de choques y los casos de ambulancias.'),
  math:t('Trace the figures in the film to the original data.','Consulta las cifras de la película y los datos originales.'),
  faq:t('Find answers from the City of Dallas and our documentary.','Encuentra respuestas de la Ciudad de Dallas y de nuestro documental.'),
  watch:t('Find a chapter in the film guide.','Busca un capítulo en la guía de la película.'),
  transcript:t('Find a quote, speaker or timestamp.','Busca una cita, persona o minuto de la película.'),
  action:t('Watch the documentary and share it with neighbors, local merchants, schools and elected representatives.','Mira el documental y compártelo con vecinos, comerciantes, escuelas y representantes.'),
  corrections:t('Follow project changes and send us a correction.','Consulta novedades y envíanos una corrección.'),
  sources:t('Research Library · Find city documents, check claims and save citations.','Biblioteca de investigación · Consulta documentos, verifica datos y guarda citas.'),
  methodology:t('See how we selected the data and what the models can tell us.','Cómo elegimos los datos y qué indican los modelos.'),
  downloads:t('Find, preview and download the data behind the film.','Busca, consulta y descarga los datos del documental.')
 }
 const aims=[
  t('What happened at Lucas, Kings and Hawthorne?','¿Qué pasó en Lucas, Kings y Hawthorne?'),
  t('Who crosses Maple, and where do they go?','¿Quién cruza Maple y adónde va?'),
  t('How would three lanes change the street?','¿Qué cambiaría con tres carriles?'),
  t('What about traffic, school pickup and business access?','¿Qué pasaría con el tráfico, la salida escolar y el acceso a negocios?'),
  t('What can Maple learn from Lower Greenville?','¿Qué puede aprender Maple de Lower Greenville?')
 ]
 function chapterList(){
  return `<div class="listing">${chapters.map(([slug,sec,p],i)=>`<a href="${url(slug)}"><span class="num">0${i+1}</span><img loading="lazy" width="130" height="76" src="${media(p)}" alt=""><span>${name(slug)}<small>${aims[i]}</small></span><time aria-label="${t('In the film','En la película')} ${time(sec)}">${time(sec)}</time>${icon('arrow')}</a>`).join('')}</div>`
 }
 const cards=keys=>`<div class="deck">${keys.map(k=>`<a class="excard" href="${inline(k)}"><img loading="lazy" src="${media(sections[k][2])}" alt=""><span>${name(k)} ${icon('arrow')}</span><p>${detail[k]}</p></a>`).join('')}</div>`
 const paths=[
  ['faq','','I watched the film','Ya vi la película','Read the FAQ','Leer las preguntas frecuentes'],
  ['road-diet','#roll-map','I live or work here','Vivo o trabajo aquí','Find my block on the plan','Ver mi cuadra en el plano'],
  ['sources','','I want to check a claim','Quiero verificar un dato','Explore the Research Library','Explorar la biblioteca de investigación'],
  ['downloads','','I’m researching Maple','Investigo Maple','Explore the Data Library','Explorar la biblioteca de datos']
 ]
 const starts=`<section class="paths" id="start"><div class="wrap"><h2>${t('Where to start','Por dónde empezar')}</h2><div class="pathgrid">${paths.map(([k,hash,a,b,c,d])=>`<a class="path" href="${url(k)}${hash}"><span><small>${t(a,b)}</small>${t(c,d)}</span>${icon('arrow')}</a>`).join('')}</div></div></section>`
 const explore=[
  [t('What would change on my street?','¿Qué cambiaría en mi calle?'),['map','street','compare']],
  [t('How would my trip change?','¿Cómo cambiaría mi viaje?'),['pickup','capacity','drive']],
  [t('What’s behind the film?','¿En qué se basa la película?'),['math','timeline','playback']]
 ].map(([title,keys])=>`<section class="exgroup"><h2>${title}</h2>${cards(keys)}</section>`).join('')
 function breadcrumb(k,eyebrow){
  const current=chapterKeys.includes(k)?`<span>›</span><a href="${base}#chapters">${name('chapters')}</a><span>›</span>${eyebrow}`:
   isHidden(k)&&k!=='sitemap'?`<span>›</span>${t('Under review','En revisión')}`:''
  return `<nav class="crumb" aria-label="${t('Breadcrumb','Ruta de navegación')}"><a href="${base}">Maple Avenue</a>${current}</nav>`
 }
 const mainSearch=`<button id="find" aria-label="${t('Search this site','Buscar en el sitio')}" aria-haspopup="dialog" title="${t('Search this site','Buscar en el sitio')}">${icon('search')}</button>`
 const searchDialog=`<dialog id="finder" aria-labelledby="findtitle"><div class="cin-top"><h2 id="findtitle">${t('Search Maple Avenue','Buscar en Maple Avenue')}</h2><button aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>
 <label class="search">${icon('search')}<input id="lookup" type="search" autocomplete="off" autofocus placeholder="${t('Try “school”, “109” or “16:53”','Prueba «escuela», «109» o «16:53»')}" aria-label="${t('Search by topic, number or film time','Busca por tema, cifra o minuto')}"></label>
 <div class="findmain"><p class="fine" role="status"></p><div class="matches"></div>
 <div class="suggest"><h3>${t('Quick links','Accesos directos')}</h3>${['faq','transcript','road-diet','sources','downloads','action'].map(k=>`<a href="${url(k)}">${name(k)} ${icon('arrow')}</a>`).join('')}</div></div></dialog>`
 // One small search file per language, loaded on the first query only.
 const index=[]
 const add=(type,title,path,more='')=>index.push([type,title,path,more])
 for(const k of listed)if(k&&!chapterKeys.includes(k))add('page',name(k),url(k),detail[k]||'')
 chapters.forEach(([slug,,p,a,b,c,d,blocks],i)=>{
  add('page',t('Chapter ','Capítulo ')+(i+1)+' · '+name(slug),url(slug),aims[i]+' '+t(c,d))
  blocks.forEach(([en,sp,copy,trad],j)=>add('page',t(en,sp),url(slug)+'#s'+(j+1),t(copy,trad)))
 })
 // Keep searches for the exhibits pointed to the inline versions.
 for(const [route,en,sp] of [
  ['crash-course/#lucas','Lucas Drive crash reconstruction','Reconstrucción del choque de Lucas Drive'],
  ['crash-course/#crossings','Kings and Hawthorne crash reconstructions','Reconstrucciones de Kings y Hawthorne'],
  ['crash-course/#crash-map','Map of fatal crashes','Mapa de choques mortales'],
  ['neighborhood/#s3','Crossing counts at 12 locations','Conteos en 12 cruces'],
  ['neighborhood/#places','Schools, shops and bus stops','Escuelas, negocios y paradas'],
  ['road-diet/#roll-map','Map of the City’s proposed design, block by block','Mapa del diseño propuesto por la Ciudad, cuadra por cuadra'],
  ['road-diet/#proposal','Maple in 3D · Compare street layouts','Maple en 3D · Comparar diseños'],
  ['road-diet/#emergency','Emergency access · Ambulance playback','Acceso de emergencias · Ambulancia'],
  ['road-diet/#crashes','Four crash types · 379 of 463 crashes (81.9%)','Cuatro tipos de choque · 379 de 463 choques (81.9%)'],
  ['pushback/#records','Why the crash counts differ · 7 or 8','Por qué difieren los conteos de choques · 7 u 8'],
  ['pushback/#lunch','27:32 · 84.4% or 85% off Maple?','27:32 · ¿84.4% u 85% fuera de Maple?'],
  ['worth-the-drive/#s1','Maple business history and timeline','Historia y cronología del comercio en Maple']
 ])add('page',t(en,sp),base+route,name(route.split('/')[0]))
 claims.forEach(c=>add('page',stamp(c.time)+' · '+t(...c.title),url('sources')+'#claim-'+c.id,c.tags+' '+t(...c.note)))
 records.forEach(r=>add('doc',t(...r.title),url('sources')+'#source-'+r.i,r.keywords))
 files.forEach(row=>add('doc',t(...row.title)+' · CSV',url('downloads')+'#'+row.id,t(...row.description)+' '+row.files.join(' ')))
 transcript.forEach(({speaker,t:s,en,es:sp})=>add('line',time(s)+' · '+(speaker||t('Opening','Introducción')),url('transcript')+'#t'+Math.floor(s),t(en,sp)))
 creditCues.forEach(([s,en,sp])=>add('line',time(s)+' · '+t('Credits','Créditos'),url('transcript')+'#t'+Math.floor(s),t(en,sp)))
 return {chapterList,aims,detail,starts,explore,breadcrumb,mainSearch,searchDialog,index}
}
