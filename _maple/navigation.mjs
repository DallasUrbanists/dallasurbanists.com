// Labels describe what the visitor can actually do on each destination page.
export function navigation({t,name,url,icon,chapters,media,time,es,escape,sections,transcript,events,sources,files,base,exhibits,videos}) {
 const detail={
  map:t('Find your crossing, school, bus stop or business.','Encuentra tu cruce, escuela, parada o negocio.'),
  street:t('Rotate the street and compare two, three or four lanes.','Gira la calle y compara dos, tres o cuatro carriles.'),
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
  action:t('Write to your council member and join a neighborhood meeting.','Escribe a tu representante y participa en una reunión vecinal.'),
  corrections:t('Follow project changes and send us a correction.','Consulta novedades y envíanos una corrección.'),
  sources:t('Look up city plans, studies, reporting and credits.','Encuentra planos, estudios, reportajes y créditos.'),
  methodology:t('See how we selected the data and what the models can tell us.','Cómo elegimos los datos y qué indican los modelos.'),
  downloads:t('Download the tables behind the charts and maps.','Descarga las tablas de las gráficas y los mapas.')
 }
 const aims=[
  t('What happened at Lucas, Kings and Hawthorne?','¿Qué pasó en Lucas, Kings y Hawthorne?'),
  t('Who crosses Maple, and where do they go?','¿Quién cruza Maple y adónde va?'),
  t('How would three lanes change the street?','¿Qué cambiaría con tres carriles?'),
  t('What about traffic, school pickup and business access?','¿Qué pasaría con el tráfico, la salida escolar y el acceso a negocios?'),
  t('What can Maple learn from Lower Greenville?','¿Qué puede aprender Maple de Lower Greenville?')
 ]
 const destination=[
  [['playback/#lucas','See the Lucas reconstruction','Ver la reconstrucción de Lucas'],['playback/','Compare the five crash scenes','Comparar las cinco escenas'],['math/#deaths','See how we counted 19 deaths','Cómo contamos las 19 muertes']],
  [['map/?layers=walk','Explore the 15-minute walk','Explorar el recorrido de 15 minutos'],['map/?layers=crossings,transit','Locate stops and crossings','Ubicar paradas y cruces'],['map/?layers=crossings','Compare all 12 crossing counts','Comparar los 12 conteos']],
  [['street/?model=3','Compare lane layouts in 3D','Comparar carriles en 3D'],['street/?model=island','Watch the crossing change','Ver cómo cambia el cruce'],['playback/#ambulance','See both ambulance scenarios','Ver los dos casos de ambulancias']],
  [['pickup/','Compare school pickup scenarios','Comparar escenarios de salida escolar'],['capacity/','Compare evening travel times','Comparar tiempos de viaje por la tarde'],['drive/','Trace the three lunch trips','Seguir los tres viajes para comer']],
  [['timeline/?topic=commerce','Follow Maple’s business history','Seguir la historia comercial de Maple'],['compare/','Compare the two streets','Comparar las dos calles'],['action/','Write to your council member','Escribir a tu representante']]
 ]
 function chapterLink(i,n){
  const [path,a,b]=destination[i][n]
  return `<a href="${base}${path}" class="trace">${t(a,b)} ${icon('arrow')}</a>`
 }
 function chapterList(){
  return `<div class="listing">${chapters.map(([slug,sec,p],i)=>`<a href="${url(slug)}"><span class="num">0${i+1}</span><img loading="lazy" width="130" height="76" src="${media(p)}" alt=""><span>${name(slug)}<small>${aims[i]}</small></span><time aria-label="${t('In the film','En la película')} ${time(sec)}">${time(sec)}</time>${icon('arrow')}</a>`).join('')}</div>`
 }
 const cards=keys=>`<div class="deck">${keys.map(k=>`<a class="excard" href="${url(k)}"><img loading="lazy" src="${media(sections[k][2])}" alt=""><span>${name(k)} ${icon('arrow')}</span><p>${detail[k]}</p></a>`).join('')}</div>`
 const paths=[
  ['experiments','I watched the film','Ya vi la película','Try the interactive exhibits','Probar las exhibiciones interactivas'],
  ['map','I live or work here','Vivo o trabajo aquí','Find my block on the map','Encontrar mi cuadra en el mapa'],
  ['math','I want to check a number','Quiero verificar una cifra','Find the figures and sources','Consultar cifras y fuentes'],
  ['downloads','I’m researching Maple','Investigo Maple','Get the data and methods','Consultar los datos y métodos']
 ]
 const starts=`<section class="paths" id="start"><div class="wrap"><h2>${t('Where to start','Por dónde empezar')}</h2><div class="pathgrid">${paths.map(([k,a,b,c,d])=>`<a class="path" href="${url(k)}"><span><small>${t(a,b)}</small>${t(c,d)}</span>${icon('arrow')}</a>`).join('')}</div></div></section>`
 const explore=[
  [t('What would change on my street?','¿Qué cambiaría en mi calle?'),['map','street','compare']],
  [t('How would my trip change?','¿Cómo cambiaría mi viaje?'),['pickup','capacity','drive']],
  [t('What’s behind the film?','¿En qué se basa la película?'),['math','timeline','playback']]
 ].map(([title,keys])=>`<section class="exgroup"><h2>${title}</h2>${cards(keys)}</section>`).join('')
 const parent=k=>chapters.some(c=>c[0]===k)?'chapters':k==='math'?'sources':exhibits.includes(k)?'experiments':['methodology','corrections','downloads','credits'].includes(k)?'sources':null
 function breadcrumb(k,eyebrow){
  const p=parent(k)
  return `<nav class="crumb" aria-label="${t('Breadcrumb','Ruta de navegación')}"><a href="${base}">Maple Avenue</a>${p?`<span>›</span><a href="${url(p)}">${name(p)}</a>`:''}${p==='chapters'?`<span>›</span>${eyebrow}`:''}</nav>`
 }
 const mainSearch=`<button id="find" aria-label="${t('Search this site','Buscar en el sitio')}" aria-haspopup="dialog" title="${t('Search this site','Buscar en el sitio')}">${icon('search')}</button>`
 const searchDialog=`<dialog id="finder" aria-labelledby="findtitle"><div class="cin-top"><h2 id="findtitle">${t('Search Maple Avenue','Buscar en Maple Avenue')}</h2><button aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>
 <label class="search">${icon('search')}<input id="lookup" type="search" autocomplete="off" autofocus placeholder="${t('Try “school”, “109” or “16:53”','Prueba «escuela», «109» o «16:53»')}" aria-label="${t('Search by topic, number or film time','Busca por tema, cifra o minuto')}"></label>
 <div class="findmain"><p class="fine" role="status"></p><div class="matches"></div>
 <div class="suggest"><h3>${t('Quick links','Accesos directos')}</h3>${['faq','map','transcript','math','downloads','action'].map(k=>`<a href="${url(k)}">${name(k)} ${icon('arrow')}</a>`).join('')}</div></div></dialog>`
 // One small search file per language, loaded on the first query only.
 const index=[]
 const add=(type,title,path,more='')=>index.push([type,title,path,more])
 for(const k of Object.keys(sections))add('page',name(k),url(k),detail[k]||'')
 chapters.forEach(([slug,,p,a,b,c,d,blocks],i)=>{
  add('page',aims[i],url(slug),t(c,d))
  blocks.forEach(([en,sp,copy,trad],j)=>add('page',t(en,sp),url(slug)+'#s'+(j+1),t(copy,trad)))
 })
 for(const [anchor,en,sp] of [
  ['crash-types','Four crash types · 379 of 463 crashes (81.9%)','Cuatro tipos de choque · 379 de 463 choques (81.9%)'],
  ['totals','463, 681 or 746 crashes?','¿463, 681 o 746 choques?'],
  ['deaths','How we counted 19 deaths','Cómo contamos 19 muertes'],
  ['injuries','16:53 · Why the serious injury counts differ','16:53 · Por qué difieren las cifras de lesiones graves'],
  ['distance','27:32 · 84.4% or 85% off Maple?','27:32 · ¿84.4% u 85% fuera de Maple?'],
  ['forecast','Traffic forecasts for Maple','Pronósticos de tráfico en Maple']
 ])add('page',t(en,sp),url('math')+'#'+anchor,anchor==='injuries'?t('We found 7 suspected serious injury crashes among 109 injury crashes in TxDOT CRIS. The news report cited 8 serious injuries.','En TxDOT CRIS encontramos 7 choques con posibles lesiones graves entre 109 choques con lesiones. El reportaje mencionó 8 lesiones graves.'):'')
 add('page',t('Impact speed and survival','Velocidad de impacto y supervivencia'),url('road-diet')+'#speed')
 add('page',t('Emergency access · Ambulance playback','Acceso de emergencias · Ambulancia'),url('playback')+'#ambulance')
 for(const [layer,en,sp] of [
  ['crossings','Crossing counts at 12 locations','Conteos en 12 cruces'],
  ['crashes','Nonfatal crashes by year','Choques sin muertes por año'],
  ['schools','Schools on Maple','Escuelas de Maple'],
  ['transit','DART bus stops and trains','Paradas de autobús y trenes de DART'],
  ['walk','A 15-minute walk from Hawthorne','A 15 minutos a pie de Hawthorne'],
  ['shops','Businesses and shops','Negocios y tiendas'],
  ['housing','Nearby housing and apartments','Vivienda y apartamentos cercanos'],
  ['parking','Parking along Maple','Estacionamiento en Maple']
 ])add('page',t(en,sp),url('map')+'?layers='+layer,name('map'))
 videos.forEach(([slug,a,b,c,d])=>add('page',t(a,b),url('playback')+'#'+slug,t(c,d)))
 sources.forEach(([en,sp],i)=>add('doc',t(en,sp),url('sources')+'#source-'+i,t(sp,en)))
 files.forEach(([f,a,b],i)=>add('doc',t(a,b)+' · '+f.split('.')[1].toUpperCase(),url('downloads')+'#file-'+i))
 events.forEach(([a,b,c,d,e,f],i)=>add('event',t(a,b)+' · '+t(c,d),url('timeline')+'#event-'+i,t(e,f)))
 transcript.forEach(({speaker,t:s,en,es:sp})=>add('line',time(s)+' · '+speaker,url('transcript')+'#t'+Math.floor(s),t(en,sp)))
 return {chapterList,chapterLink,cards,starts,explore,parent,breadcrumb,mainSearch,searchDialog,index}
}
