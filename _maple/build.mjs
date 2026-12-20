import {neighborhood} from './neighborhood.mjs'
import {course} from './course.mjs'
import {faq} from './faq.mjs'
import {navigation} from './navigation.mjs'
import {tools} from './tools.mjs'
import {film} from './film.mjs'
// Regenerate the bilingual pages with node _maple/build.mjs. The output is ready for Eleventy passthrough.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {cues} from './cues.mjs'
import {chapters} from './chapters.mjs'
import {videos,groups,sources,files} from './library.mjs'
import {extra} from './extras.mjs'
const dir=fileURLToPath(new URL('./public/',import.meta.url))
const transcript=JSON.parse(fs.readFileSync(dir+'data/transcript.json','utf8'))
const events=JSON.parse(fs.readFileSync(dir+'data/history.json','utf8'))
const context=JSON.parse(fs.readFileSync(new URL('./history-links.json',import.meta.url),'utf8'))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const time=n=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(':')
const id=process.env.MAPLE_YOUTUBE_ID||fs.readFileSync(new URL('./youtube.txt',import.meta.url),'utf8').trim()
if(id&&!/^[\w-]{11}$/.test(id))throw Error('Expected the 11-character YouTube ID')
const icons={
 play:'<path fill="currentColor" stroke="none" d="M5 2.8v18.4L21 12z"/>',
 arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',out:'<path d="M5 19 19 5M6 5h13v13"/>',
 menu:'<path d="M2 6h20M2 12h20M2 18h20"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
 down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',pin:'<path d="M12 22c-9-9-11-19 0-20 11 1 9 11 0 20z"/><circle cx="12" cy="10" r="3"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 text:'<path d="M3 5h18M3 10h14M3 15h18M3 20h10"/>'}
const icon=k=>`<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`
const sections={
 faq:['Frequently asked questions','Preguntas frecuentes'],
 watch:[id?'Watch the film':'Film preview',id?'Ver la película':'Avance de la película'],transcript:['Transcript','Transcripción'],experiments:['Interactive exhibits','Exhibiciones interactivas'],chapters:['Chapters','Capítulos'],
 map:['The corridor map','El mapa del corredor','crossing'],street:['Maple in 3D','Maple en 3D','lanes'],pickup:['School pickup','La salida escolar','canopy'],capacity:['Is Maple at capacity?','¿Está Maple al límite?','lights'],drive:['How much of the drive is on Maple?','¿Cuánto del viaje se hace por Maple?','shops'],compare:['Maple & Greenville','Maple y Greenville','greenville'],timeline:['A century on Maple','Un siglo en Maple','vista'],math:['Check our math','Revisa los cálculos','night'],playback:['Crash & ambulance scenes','Escenas de choques y ambulancias','ambulance'],
 sources:['Sources','Fuentes'],methodology:['Our methods','Nuestros métodos'],downloads:['Data downloads','Descargas de datos'],credits:['Credits','Créditos'],corrections:['Updates & corrections','Novedades y correcciones'],action:['Take action','Participa']}
const exhibits=Object.keys(sections).filter(k=>sections[k][2])
chapters.forEach(([slug,,photo,en,es])=>sections[slug]=[en,es,photo])
for(const lang of ['en','es']){
 const es=lang==='es', t=(a,b)=>es?b:a,base=es?'/maple/es/':'/maple/',url=k=>base+(k?k+'/':''),name=k=>sections[k][Number(es)]
 const media=p=>'/maple/media/'+p+'.webp'
 const link=(key,label=name(key),cls='trace',sfx='')=>`<a class="${cls}" href="${url(key)}${sfx}">${label} ${icon('arrow')}</a>`
 const ref=(i,title=sources[i][Number(es)])=>`<a class="ref" href="${escape(sources[i][2])}"><span>${escape(title)}</span>${icon('out')}</a>`
 const related=keys=>`<nav class="related" aria-label="${t('Keep exploring','Sigue explorando')}">${keys.map(k=>link(k)).join('')}</nav>`
 const chapterOptions={t,es,base,escape,icon,chapters,time,sources,transcript,videos}
 const first=course(chapterOptions), second=neighborhood(chapterOptions)
 const questions=faq({t,base,time,icon,escape})
 const {chapterList,chapterLink,cards,starts,explore,parent,breadcrumb,mainSearch,searchDialog,index}=navigation({t,name,url,icon,chapters,media,time,es,escape,sections,transcript,events,sources,files,base,exhibits,videos})
 fs.writeFileSync(dir+'data/find-'+lang+'.json',JSON.stringify([...first.index,...second.index,...index,...questions.index]))
 const exhibitLink=route=>`<a href="${base}${escape(route)}">${name(route.split('/')[0])} ↗</a>`
 const historyHTML=events.map(([a,b,c,d,e,f,y,topic],i)=>{
  const links=context[i].map(n=>typeof n==='number'?`<a href="${escape(sources[n][2])}">${escape(sources[n][Number(es)].split(' · ')[0])} ↗</a>`:exhibitLink(n))
  return `<article id="event-${i}" data-topic="${topic}" data-year="${y}"><a href="#event-${i}">${t(a,b)}</a><div><small>${topic==='future'?t('Projection','Proyección'):''}</small><h3>${t(c,d)}</h3><p>${t(e,f)}</p>${links.length?`<div class="cuelinks">${t('Related','Ver también')} · ${[...new Set(links)].join(' ')}</div>`:''}</div></article>`
 }).join('')
 const nav=[['watch',t('Film','Película')],['transcript',name('transcript')],['chapters',name('chapters')],['experiments',t('Explore','Explora')],['faq',t('FAQ','Preguntas')],['sources',name('sources')],['action',name('action')]]
 const search=(label,placeholder)=>`<label class="search">${icon('search')}<input type="search" aria-label="${label}" placeholder="${placeholder}"><span role="status"></span></label>`
 const label=t('A Dallas Urbanists documentary','Un documental de Dallas Urbanists')
 const preview=id?t('Watch the film','Ver la película'):t('Watch preview','Ver avance')
 const player=`<div id="player" data-film="${id}">${id?`<button class="loadfilm"><img src="${media('sky')}" alt=""><b>${icon('play')} ${preview}</b></button>`:`<video controls playsinline preload="none" poster="${media('sky')}" aria-label="${preview}" src="/maple/media/preview.mp4"></video>`}</div>`
 const awaiting=t('Full film coming to YouTube. This silent preview shows Maple from above, an ambulance demonstration and storefronts on Greenville.','Próximamente en YouTube. Este avance sin sonido muestra Maple desde el aire, el paso de una ambulancia y negocios de Greenville.')
 const actionBand=`<aside class="rally"><div class="wrap"><h2>${t('Which crossing would you change?','¿Qué cruce cambiarías?')}</h2>${link('action',t('Speak up for Maple','Alza la voz por Maple'),'pill ink')}</div></aside>`
 function page(k,body,opts={}){
  const root=!k, alt=(es?'/maple/':'/maple/es/')+(k?k+'/':''),title=root?'Maple Avenue':name(k),desc=opts.desc||t('A Dallas Urbanists documentary about safety, access and the future of Maple Avenue. Explore the film, maps, traffic models and source documents.','Un documental de Dallas Urbanists sobre la seguridad, el acceso y el futuro de Maple Avenue. Explora la película, mapas, modelos de tráfico y documentos.')
  const css=['crash-course','neighborhood','playback'].includes(k)?'course':k==='faq'?'faq':['watch','transcript'].includes(k)?'film':k==='compare'?'locator':k==='map'?'map':['drive','pickup','capacity'].includes(k)?'traffic':''
  const metaTitle=title+' · '+(root?'':'Maple Avenue · ')+'Dallas Urbanists'
  const dest=dir+(es?'es/':'')+(k?k+'/':'')
  fs.mkdirSync(dest,{recursive:true})
  fs.writeFileSync(dest+'index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${metaTitle}</title>
<meta name="description" content="${escape(desc)}"><meta property="og:title" content="${metaTitle}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="https://dallasurbanists.org/maple/media/sky.webp">
<link rel="canonical" href="https://dallasurbanists.org${url(k)}"><link rel="alternate" hreflang="${es?'en':'es'}" href="https://dallasurbanists.org${alt}"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/maple/style.css">${css?`<link rel="stylesheet" href="/maple/${css}.css">`:''}<link rel="stylesheet" href="/maple/journey.css">${k==='crash-course'?'<link rel="stylesheet" href="/maple/chapter-map.css"><script type="module" src="/maple/chapter-map.js"></script>':''}${css==='course'?'<script type="module" src="/maple/course.js"></script>':''}${k==='neighborhood'?['neighborhood','transit-map','ride-map'].map(key=>`<link rel="stylesheet" href="/maple/${key}.css"><script type="module" src="/maple/${key}.js"></script>`).join(''):''}<script type="module" src="/maple/app.js"></script></head>
<body data-page="${k}" class="${root?'home':'inner'}"><a class="skip" href="#main">${t('Skip to content','Saltar al contenido')}</a>
<header class="mast"><div class="wrap"><a href="${base}" class="brand" aria-label="${t('Maple Ave home','Inicio de Maple Ave')} · Dallas Urbanists"><img src="/assets/branding/brand%20logo%20gold.svg" alt="" width="46" height="46">Maple Ave</a>
<nav id="mainnav" aria-label="${t('Main','Principal')}">${nav.map(([key,l])=>`<a href="${url(key)}" ${key===k?'aria-current="page"':key===parent(k)?'aria-current="location"':''}>${l}</a>`).join('')}
<a class="main-site" href="https://dallasurbanists.org/">${t('Go to DallasUrbanists.org','Ir a DallasUrbanists.org')} ${icon('out')}</a></nav>
${mainSearch}<a id="language" href="${alt}" lang="${es?'en':'es'}">${icon('globe')}${t('Español','English')}</a><button class="menu" aria-expanded="false" aria-controls="mainnav" aria-label="${t('Menu','Menú')}">${icon('menu')}</button></div></header>${searchDialog}
<main id="main">${root?body:`<div class="wrap page"><header class="heading">${breadcrumb(k,opts.eyebrow)}<h1>${title}</h1>${opts.desc?`<p class="intro">${opts.desc}</p>`:''}</header>${body}</div>`}</main>
${k==='action'?'':actionBand}
<footer><div class="wrap"><div><a href="/">Dallas Urbanists ↗</a><p>${t('An independent neighborhood documentary.','Un documental comunitario independiente.')}</p></div><nav>${['faq','transcript','map','methodology','downloads','credits','corrections'].map(key=>`<a href="${url(key)}">${name(key)}</a>`).join('')}</nav></div></footer></body></html>`.replace(/[ \t]+$/gm,''))
 }
 page('',`<section class="hero"><img class="cover" src="${media('sky')}" alt="${t('Maple Avenue leading toward the Dallas skyline at dusk','Maple Avenue al atardecer con el centro de Dallas al fondo')}" fetchpriority="high">
 <div class="wrap herotext"><p class="eyebrow">${label}</p><h1>Maple Avenue</h1>
 <p class="dek">${t('What would it take to make Maple Avenue safer to cross without losing the businesses we love?','¿Cómo podemos cruzar Maple con seguridad sin perder los negocios que tanto queremos?')}</p>
 <div class="ctas"><button class="pill gold" id="openfilm">${icon('play')} ${preview}</button><a href="${url('transcript')}" class="translink">${icon('text')}${name('transcript')}</a></div>
 <a class="location" href="${url('map')}">${icon('pin')} ${t('Open the corridor map','Abrir el mapa del corredor')}</a></div></section>
 <dialog id="cinema"><div class="cin-top"><strong>Maple Avenue</strong><button aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>${player}${id?'':`<p>${awaiting}</p>`}${link('experiments',t('Explore the interactive exhibits','Explorar las exhibiciones'))}</dialog>
 ${starts}
 <section class="wrap home-section"><div class="sectiontop"><h2>${t('Explore the story','Explora la historia')}</h2>${link('experiments',t('All exhibits','Todas las exhibiciones'))}</div>
 ${cards(['map','street','capacity'])}</section>
 <section class="wrap home-section split"><div><p class="eyebrow">${t('The documentary','El documental')}</p><h2>${t('Five chapters','Cinco capítulos')}</h2><p>${t('Read our account from Oak Lawn Avenue to Mockingbird Lane. Each chapter links the scenes to the records behind them.','Lee nuestro recorrido desde Oak Lawn Avenue hasta Mockingbird Lane. Cada capítulo conecta las escenas con los documentos que las respaldan.')}</p></div>${chapterList()}</section>
 `)
 page('chapters',chapterList()+related(['watch','transcript','experiments']),{desc:t('Choose a chapter to read its story and see the evidence. Times mark where each chapter begins in the film.','Elige un capítulo para leer la historia y consultar las fuentes. Los tiempos indican el inicio de cada capítulo en la película.')})
 page('faq',questions.body+related(['math','sources','action']))
 page('experiments',explore+related(['faq','sources','downloads','action']))
 film({page,t,es,lang,base,url,name,link,escape,time,player,id,awaiting,label,transcript,chapters,cues,sources,search,exhibitLink,related})
 const speed=`<section id="speed"><h2>${t('Impact speed','Velocidad de impacto')}</h2><p>${t('The film draws on a 1995 review cited by the NTSB. Choose one of the three impact speeds to see the historical estimate for a pedestrian who has already been struck.','La película se basa en una revisión de 1995 citada por la NTSB. Elige una de las tres velocidades para ver la estimación histórica para un peatón que ya fue atropellado.')}</p>
 <div class="choices">${[20,30,40].map((mph,i)=>`<button data-speed="${mph}" aria-pressed="${!i}">${mph} mph</button>`).join('')}</div><p class="fine">${t('Switch speeds to compare the green survival estimate with the red fatality estimate. Each bar represents 100 people struck at that speed.','Cambia la velocidad para comparar las estimaciones de supervivencia en verde y mortalidad en rojo. Cada barra representa a 100 personas atropelladas a esa velocidad.')}</p><div class="speedbar"  aria-hidden="true"><i></i></div><div class="estimate" aria-live="polite"></div>
 <p class="fine">${t('Survival includes people with injuries. These estimates describe the historical study population. Individual outcomes vary, and we did not measure survival on Maple.','La supervivencia incluye a personas lesionadas. Estas estimaciones describen a la población del estudio histórico. Los resultados individuales varían y no medimos la supervivencia en Maple.')}</p>${ref(21)}${ref(22)}</section>`
 chapters.forEach(([slug,sec,photo,en,sp,a,b,blocks,keys,refs],i)=>{
  const stamp=Math.floor(transcript.find(c=>c.t>=sec).t)
  const body=slug==='crash-course'?first.html:slug==='neighborhood'?second.html:`<img class="chapterphoto" src="${media(photo)}" alt=""><div class="story"><article class="prose">${blocks.map(([h,j,p,q],n)=>`<section id="s${n+1}"><h2>${t(h,j)}</h2><p>${t(p,q)}</p>${chapterLink(i,n)}</section>`).join('')}${slug==='road-diet'?speed:''}</article><aside><h3>${name('sources')}</h3>${refs.map(i=>ref(i)).join('')}${link('transcript',time(sec)+' · '+name('transcript'),'trace','#t'+stamp)}</aside></div>`
  page(slug,body+`<nav class="related" aria-label="${name('chapters')}">${i?link(chapters[i-1][0],t('Previous · ','Anterior · ')+name(chapters[i-1][0])):''}${link('chapters',t('All chapters','Todos los capítulos'))}${i===4?link('action'):link(chapters[i+1][0],t('Next · ','Siguiente · ')+name(chapters[i+1][0]))}</nav>`,{eyebrow:t('Chapter','Capítulo')+' 0'+(i+1)+' / 05',desc:t(a,b)})})
 for(const k of ['map','capacity','pickup','drive','street'])page(k,`<div id="exhibit"></div><noscript>${t('Enable JavaScript to use the exhibit. The chapters and datasets are available below.','Activa JavaScript para usar la exhibición. Los capítulos y los datos están disponibles abajo.')}</noscript>${related([k==='map'?'neighborhood':k==='street'?'road-diet':'pushback','experiments','downloads'])}`,{eyebrow:t('Interactive exhibit','Exhibición interactiva')})
 const {math,timeline,steps}=tools({t,es,url,ref,link,icon,historyHTML,related,name,page})
 const links=`<div class="hub">${['faq','math','methodology','downloads','corrections'].map(k=>link(k)).join('')}</div>`
 page('sources',`${links}<div class="sourcegrid"><aside>${groups.map(([start,end,a,b],i)=>`<a href="#g${i}">${t(a,b)}</a>`).join('')}</aside><div><p class="fine">${t('Search by topic or publisher, or jump to a category. Each title opens the original source. Some publishers restrict access.','Busca un tema o una publicación, o elige una categoría. Cada título abre la fuente original. Algunas publicaciones restringen el acceso.')}</p><label class="topicpicker"><select id="doc-category" aria-label="${t('Jump to a category','Ir a una categoría')}"><option value="">${t('Jump to a category','Ir a una categoría')}</option>${groups.map(([start,end,a,b],i)=>`<option value="g${i}">${t(a,b)}</option>`).join('')}</select></label>${search(name('sources'),t('Find a source','Buscar una fuente'))}
 <div class="empty" hidden><p>${t('No matching titles. Try a shorter phrase or search the whole site.','No hay títulos con esas palabras. Prueba con menos palabras o busca en todo el sitio.')}</p><button class="textbtn" id="clear-docs">${t('Clear search','Borrar búsqueda')}</button><button id="widen" class="textbtn">${t('Search the whole site','Buscar en todo el sitio')}</button></div>
 <div class="filterlist">${groups.map(([start,end,a,b],i)=>`<section id="g${i}"><h2>${t(a,b)}</h2>${sources.slice(start,end).map((_,j)=>ref(start+j).replace('class="ref"',`id="source-${start+j}" class="ref"`)).join('')}</section>`).join('')}</div></div></div>${related(['credits','downloads','corrections'])}`,{desc:t('Read the plans, studies and reporting behind the film. Several news stories cover the same incident.','Consulta los planos, estudios y reportajes de la película. Varias noticias cubren un mismo hecho. La mayoría de las fuentes están en inglés.')})
 const datasets=[
  [t('Crashes, crossings and places','Choques, cruces y lugares'),[0,1,2,3,4],['math','map']],
  [t('School pickup simulations','Simulaciones de salida escolar'),[7,5],['pickup']],
  [t('Capacity and travel time models','Modelos de capacidad y tiempos de viaje'),[8,9,6,10],['capacity']],
  [t('Lunch routes and speed scenarios','Rutas para comer y velocidades'),[11,12],['drive']],
  [t('History and business trends','Historia y comercio'),[13,15],['timeline','compare']],
  [t('Bilingual film text','Texto bilingüe de la película'),[14],['transcript']]
 ]
 page('downloads',`${links.replace(link('downloads'),link('sources'))}<div class="paper">${datasets.map(([heading,indices,targets])=>`<section class="download-set"><h2>${heading}</h2>${indices.map(i=>{const [path,a,b]=files[i];return `<a id="file-${i}" class="ref" download href="/maple/data/${path}"><span>${t(a,b)}</span><small>${path.split('.')[1].toUpperCase()}</small>${icon('down')}</a>`}).join('')}<div class="contextlinks">${targets.map(k=>link(k)).join('')}</div></section>`).join('')}</div>`,{desc:t('Choose a topic, then open the exhibit for context or download a file. CSV tables open in a spreadsheet. JSON files contain structured text.','Elige un tema y abre la exhibición o descarga los datos. Los archivos CSV se abren en una hoja de cálculo. Los JSON contienen texto estructurado.')})
 page('playback',`${steps.playback}<div class="paper course-library"><nav class="jumps"><a href="#crashes">${t('Crash reconstructions','Reconstrucciones')}</a><a href="#ambulance">${t('Ambulance scenarios','Casos de ambulancias')}</a></nav><h2 id="crashes">${t('Crash reconstructions','Reconstrucciones de choques')}</h2>
 ${first.playback}</div>${related(['crash-course','road-diet','sources'])}`)
 extra({math,timeline,steps,historyHTML,page,link,related,ref,icon,t,es,url,media,name})
}
