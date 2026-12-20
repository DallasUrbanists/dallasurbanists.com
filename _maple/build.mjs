import {chapterFilm} from './chapter-reader.mjs'
import {dataLibrary} from './data-library/page.mjs'
import {menus,directory,isHidden,listed} from './publication.mjs'
import {worth} from './worth.mjs'
import {pushback} from './pushback.mjs'
import {roadDiet} from './road-diet.mjs'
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
 sitemap:['Site map','Mapa del sitio'],
 faq:['Frequently asked questions','Preguntas frecuentes'],
 watch:[id?'Watch the film':'Film preview',id?'Ver la película':'Avance de la película'],transcript:['Transcript','Transcripción'],experiments:['Interactive exhibits','Exhibiciones interactivas'],chapters:['Chapters','Capítulos'],
 map:['The corridor map','El mapa del corredor','crossing'],street:['Maple in 3D','Maple en 3D','lanes'],pickup:['School pickup','La salida escolar','canopy'],capacity:['Is Maple at capacity?','¿Está Maple al límite?','lights'],drive:['How much of the drive is on Maple?','¿Cuánto del viaje se hace por Maple?','shops'],compare:['Maple & Greenville','Maple y Greenville','greenville'],timeline:['A century on Maple','Un siglo en Maple','vista'],math:['Check our math','Revisa los cálculos','night'],playback:['Crash & ambulance scenes','Escenas de choques y ambulancias','ambulance'],
 sources:['Sources','Fuentes'],methodology:['Our methods','Nuestros métodos'],downloads:['Data Library','Biblioteca de datos'],credits:['Credits','Créditos'],corrections:['Updates & corrections','Novedades y correcciones'],action:['Take action','Participa']}
chapters.forEach(([slug,,photo,en,es])=>sections[slug]=[en,es,photo])
for(const lang of ['en','es']){
 const es=lang==='es', t=(a,b)=>es?b:a,base=es?'/maple/es/':'/maple/',url=k=>base+(k?k+'/':''),name=k=>sections[k][Number(es)]
 const media=p=>'/maple/media/'+p+'.webp'
 const link=(key,label=name(key),cls='trace',sfx='')=>`<a class="${cls}" href="${url(key)}${sfx}">${label} ${icon('arrow')}</a>`
 const ref=(i,title=sources[i][Number(es)])=>`<a class="ref" href="${escape(sources[i][2])}"><span>${escape(title)}</span>${icon('out')}</a>`
 const related=keys=>`<nav class="related" aria-label="${t('Keep exploring','Sigue explorando')}">${keys.filter(k=>listed.has(k)).map(k=>link(k)).join('')}</nav>`
 const chapterOptions={t,es,base,escape,icon,chapters,time,sources,transcript,videos,id}
 const first=course(chapterOptions), second=neighborhood(chapterOptions), third=roadDiet(chapterOptions), fourth=pushback(chapterOptions)
 const fifth=worth(chapterOptions)
 const articles={'worth-the-drive':fifth.html,'crash-course':first.html,neighborhood:second.html,'road-diet':third.html,pushback:fourth.html}
 const questions=faq({t,base,time,icon,escape,videoId:id})
 // Historic event links and the old exhibit gallery now lead to the chapters.
 const inlineRoutes={methodology:'pushback/#records',map:'neighborhood/#s3',street:'road-diet/#proposal',pickup:'pushback/#school',
  capacity:'pushback/#s1',drive:'pushback/#lunch',timeline:'worth-the-drive/#s1',compare:'worth-the-drive/#s2',
  math:'road-diet/#crashes',playback:'crash-course/#lucas'}
 const inline=k=>base+inlineRoutes[k]
 const {mainMenu,footerLinks,pager}=menus({t,name,icon,url})
 const {chapterList,detail,aims,starts,explore,breadcrumb,mainSearch,searchDialog,index}=navigation({inline,t,name,url,icon,chapters,media,time,es,escape,sections,transcript,sources,files,base})
 const entries=[...first.index,...second.index,...third.index,...fourth.index,...fifth.index,...index,...questions.index]
 fs.writeFileSync(dir+'data/find-'+lang+'.json',JSON.stringify(entries.filter(([,,path])=>listed.has(path.slice(base.length).split('/')[0]))))
 function exhibitLink(route){
  const [k]=route.split('/')
  const target=k==='map'&&route.includes('crashes')?'crash-course/#crash-map':
   k==='map'&&route.includes('transit')?'neighborhood/#transit':
   k==='map'&&/schools|shops|housing|parking/.test(route)?'neighborhood/#places':inlineRoutes[k]||route
  return `<a href="${base}${escape(target)}">${name(target.split('/')[0])} ↗</a>`
 }
 const historyHTML=events.map(([a,b,c,d,e,f,y,topic],i)=>{
  const links=context[i].map(n=>typeof n==='number'?`<a href="${escape(sources[n][2])}">${escape(sources[n][Number(es)].split(' · ')[0])} ↗</a>`:exhibitLink(n))
  return `<article id="event-${i}" data-topic="${topic}" data-year="${y}"><a href="#event-${i}">${t(a,b)}</a><div><small>${topic==='future'?t('Projection','Proyección'):''}</small><h3>${t(c,d)}</h3><p>${t(e,f)}</p>${links.length?`<div class="cuelinks">${t('Related','Ver también')} · ${[...new Set(links)].join(' ')}</div>`:''}</div></article>`
 }).join('')
 const search=(label,placeholder)=>`<label class="search">${icon('search')}<input type="search" aria-label="${label}" placeholder="${placeholder}"><span role="status"></span></label>`
 const label=t('A Dallas Urbanists documentary','Un documental de Dallas Urbanists')
 const preview=id?t('Watch the film','Ver la película'):t('Watch preview','Ver avance')
 const player=`<div id="player" data-film="${id}">${id?`<button class="loadfilm"><img src="${media('sky')}" alt=""><b>${icon('play')} ${preview}</b></button>`:`<video controls playsinline preload="none" poster="${media('sky')}" aria-label="${preview}" src="/maple/media/preview.mp4"></video>`}</div>`
 const awaiting=t('Full film coming to YouTube. This silent preview shows Maple from above, an ambulance demonstration and storefronts on Greenville.','Próximamente en YouTube. Este avance sin sonido muestra Maple desde el aire, el paso de una ambulancia y negocios de Greenville.')
 const actionBand=`<aside class="rally"><div class="wrap"><h2>${t('Which crossing would you change?','¿Qué cruce cambiarías?')}</h2>${link('action',t('Speak up for Maple','Alza la voz por Maple'),'pill ink')}</div></aside>`
 function page(k,body,opts={}){
  const root=!k, alt=(es?'/maple/':'/maple/es/')+(k?k+'/':''),title=root?'Maple Avenue':k==='downloads'?t('Maple Avenue Data Library','Biblioteca de datos de Maple Avenue'):name(k),desc=opts.desc||t('A Dallas Urbanists documentary about safety, access and the future of Maple Avenue. Explore the film, maps, traffic models and source documents.','Un documental de Dallas Urbanists sobre la seguridad, el acceso y el futuro de Maple Avenue. Explora la película, mapas, modelos de tráfico y documentos.')
  const isChapter=chapters.some(([slug])=>slug===k)
  const css=isChapter||k==='playback'?'course':k==='faq'?'faq':['watch','transcript'].includes(k)?'film':k==='compare'?'locator':k==='map'?'map':['drive','pickup','capacity'].includes(k)?'traffic':''
  const hidden=isHidden(k)
  const toHome=hidden&&k!=='sitemap'
  const languageHref=toHome?(es?'/maple/':'/maple/es/'):alt
  const languageLabel=toHome?t('Inicio en español','English home'):t('Español','English')
  const metaTitle=title+' · '+(root||k==='downloads'?'':'Maple Avenue · ')+'Dallas Urbanists'
  const dest=dir+(es?'es/':'')+(k?k+'/':'')
  fs.mkdirSync(dest,{recursive:true})
  fs.writeFileSync(dest+'index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${metaTitle}</title>
${hidden?'<meta name="robots" content="noindex">':''}<meta name="description" content="${escape(desc)}"><meta property="og:title" content="${metaTitle}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="https://dallasurbanists.org/maple/media/sky.webp">
<link rel="canonical" href="https://dallasurbanists.org${url(k)}"><link rel="alternate" hreflang="${es?'en':'es'}" href="https://dallasurbanists.org${alt}"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/maple/style.css">${css?`<link rel="stylesheet" href="/maple/${css}.css">`:''}<link rel="stylesheet" href="/maple/journey.css">${k==='crash-course'?'<link rel="stylesheet" href="/maple/chapter-map.css"><script type="module" src="/maple/chapter-map.js"></script>':''}${css==='course'?'<script type="module" src="/maple/course.js"></script>':''}${['street','road-diet','pushback'].includes(k)?'<link rel="stylesheet" href="/maple/street.css">':''}${k==='pushback'?'<link rel="stylesheet" href="/maple/traffic.css">':''}${(k==='downloads'?['data-library']:k==='pushback'?['pushback']:k==='worth-the-drive'?['neighborhood','roll-plan','drive-locator','greenville-change','worth']:k==='neighborhood'?['neighborhood','transit-map','ride-map']:k==='road-diet'?['road-diet','roll-plan','bus-stop','conflict-scenes','speed-graphic']:[]).map(key=>`<link rel="stylesheet" href="/maple/${key}.css"><script type="module" src="/maple/${key}.js"></script>`).join('')}${isChapter&&id?'<link rel="stylesheet" href="/maple/film.css"><link rel="stylesheet" href="/maple/chapter-film.css"><script type="module" src="/maple/chapter-film.js"></script>':''}<script type="module" src="/maple/app.js"></script></head>
<body data-page="${k}" class="${root?'home':'inner'}"><a class="skip" href="#main">${t('Skip to content','Saltar al contenido')}</a>
<header class="mast"><div class="wrap"><a href="${base}" class="brand" aria-label="${t('Maple Ave home','Inicio de Maple Ave')} · Dallas Urbanists"><img src="/assets/branding/brand%20logo%20gold.svg" alt="" width="46" height="46">Maple Ave</a>
<nav id="mainnav" aria-label="${t('Main','Principal')}">${mainMenu(k)}
<a class="main-site" href="https://dallasurbanists.org/">${t('Go to DallasUrbanists.org','Ir a DallasUrbanists.org')} ${icon('out')}</a></nav>
${mainSearch}<a id="language" href="${languageHref}"${toHome?' data-home-language':''} lang="${es?'en':'es'}">${icon('globe')}${languageLabel}</a><button class="menu" aria-expanded="false" aria-controls="mainnav" aria-label="${t('Menu','Menú')}">${icon('menu')}</button></div></header>${searchDialog}
<main id="main">${root?body:`<div class="wrap page"><header class="heading">${breadcrumb(k,opts.eyebrow)}<h1>${title}</h1>${opts.desc?`<p class="intro">${opts.desc}</p>`:''}</header>${body}</div>`}</main>
${['','faq'].includes(k)?actionBand:''}
<footer><div class="wrap"><div><a href="/">Dallas Urbanists ↗</a><p>${t('An independent neighborhood documentary.','Un documental comunitario independiente.')}</p></div><nav aria-label="${t('Footer','Pie de página')}">${footerLinks}</nav></div></footer></body></html>`.replace(/[ \t]+$/gm,''))
 }
 const feature=id?`<div id="player" data-film="${id}">
   <iframe title="${t('Maple Avenue documentary','Documental sobre Maple Avenue')} · Dallas Urbanists"
    src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1&amp;rel=0&amp;hl=${lang}${es?'&amp;cc_lang_pref=es&amp;cc_load_policy=1':''}"
    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div>`:player
 page('',`<section class="hero" id="film" aria-labelledby="film-title">
  <img class="cover" src="${media('sky')}" alt="" fetchpriority="high">
  <div class="wrap home-film">
   <div class="herotext">
    <p class="eyebrow">${label}</p>
    <h1 id="film-title">Maple Avenue</h1>
    <p class="dek">${t('What would it take to make Maple Avenue safer to cross without losing the businesses we love?','¿Cómo podemos cruzar Maple con seguridad sin perder los negocios que tanto queremos?')}</p>
    <a class="chapter-jump" href="#chapters">${icon('down')} ${t('Browse the five chapters','Ver los cinco capítulos')}</a>
   </div>
   <div class="feature-film">
    ${feature}
    <div class="feature-links">
     <a href="${url('transcript')}">${icon('text')}${t('Read the transcript','Leer la transcripción')}</a>
     ${id?`<a href="https://youtu.be/${id}" target="_blank" rel="noopener">${t('Watch on YouTube','Ver en YouTube')}${icon('out')}</a>`:''}
    </div>
    ${id?'':`<p>${awaiting}</p>`}
   </div>
  </div>
 </section>
 ${starts}
 <section class="wrap home-section split" id="chapters"><div><p class="eyebrow">${t('The documentary','El documental')}</p><h2>${t('Five chapters','Cinco capítulos')}</h2><p>${t('Follow the film in order or choose a question. Each chapter pairs the transcript with maps, illustrations and original documents. Times show where each chapter starts in the film.','Sigue la película en orden o elige una pregunta. Cada capítulo reúne la transcripción, mapas, ilustraciones y documentos originales. Los tiempos indican el inicio de cada capítulo.')}</p></div>${chapterList()}</section>
 `)
 page('sitemap',directory({sections,name,url,icon,t,detail,time,aims}),{desc:t('Every page in the Maple Avenue companion, including pages under review.','Todas las páginas del sitio de Maple Avenue, incluidas las que están en revisión.')})
 page('chapters',chapterList()+related(['transcript','faq']),{desc:t('Choose a chapter to read its story and see the evidence. Times mark where each chapter begins in the film.','Elige un capítulo para leer la historia y consultar las fuentes. Los tiempos indican el inicio de cada capítulo en la película.')})
 page('faq',questions.body)
 page('experiments',explore+related(['faq','sources','downloads','action']))
 film({page,t,es,lang,base,url,name,link,escape,time,player,id,awaiting,label,transcript,chapters,cues,sources,search,related,
  writeText:(filename,text)=>fs.writeFileSync(dir+'data/'+filename,text)})
 chapters.forEach(([slug,,,,,a,b],i)=>{
  const body=articles[slug]
  if(!body)throw Error('Missing illustrated chapter: '+slug)
  page(slug,chapterFilm(chapterOptions,i,body)+pager(i),{eyebrow:t('Chapter','Capítulo')+' 0'+(i+1)+' / 05',desc:t(a,b)})})
 for(const k of ['map','capacity','pickup','drive','street'])page(k,`<div id="exhibit"></div><noscript>${t('Enable JavaScript to use the exhibit. The chapters and datasets are available below.','Activa JavaScript para usar la exhibición. Los capítulos y los datos están disponibles abajo.')}</noscript>${related([k==='map'?'neighborhood':k==='street'?'road-diet':'pushback','downloads'])}`,{eyebrow:t('Interactive exhibit','Exhibición interactiva')})
 const {math,timeline,steps}=tools({t,es,url,ref,link,icon,historyHTML,related,name,page})
 page('sources',`<div class="sourcegrid"><aside>${groups.map(([start,end,a,b],i)=>`<a href="#g${i}">${t(a,b)}</a>`).join('')}</aside><div><p class="fine">${t('Search by topic or publisher, or jump to a category. Each title opens the original source. Some publishers restrict access.','Busca un tema o una publicación, o elige una categoría. Cada título abre la fuente original. Algunas publicaciones restringen el acceso.')}</p><label class="topicpicker"><select id="doc-category" aria-label="${t('Jump to a category','Ir a una categoría')}"><option value="">${t('Jump to a category','Ir a una categoría')}</option>${groups.map(([start,end,a,b],i)=>`<option value="g${i}">${t(a,b)}</option>`).join('')}</select></label>${search(name('sources'),t('Find a source','Buscar una fuente'))}
 <div class="empty" hidden><p>${t('No matching titles. Try a shorter phrase or search the whole site.','No hay títulos con esas palabras. Prueba con menos palabras o busca en todo el sitio.')}</p><button class="textbtn" id="clear-docs">${t('Clear search','Borrar búsqueda')}</button><button id="widen" class="textbtn">${t('Search the whole site','Buscar en todo el sitio')}</button></div>
 <div class="filterlist">${groups.map(([start,end,a,b],i)=>`<section id="g${i}"><h2>${t(a,b)}</h2>${sources.slice(start,end).map((_,j)=>ref(start+j).replace('class="ref"',`id="source-${start+j}" class="ref"`)).join('')}</section>`).join('')}</div></div></div>${related(['downloads','faq'])}`,{desc:t('Read the plans, studies and reporting behind the film. Several news stories cover the same incident.','Consulta los planos, estudios y reportajes de la película. Varias noticias cubren un mismo hecho. La mayoría de las fuentes están en inglés.')})
 page('downloads',dataLibrary({es,t,base,escape,icon,sources,chapters}),{desc:t(
  `Explore the film’s ${files.length} datasets. Preview a table, check its sources or download everything in one ZIP, including the Excel workbook.`,
  `Explora los ${files.length} conjuntos de datos del documental. Consulta las tablas y sus fuentes o descarga todo en un ZIP que incluye el libro de Excel.`)})
 page('playback',`${steps.playback}<div class="paper course-library"><nav class="jumps"><a href="#crashes">${t('Crash reconstructions','Reconstrucciones')}</a><a href="#ambulance">${t('Ambulance scenarios','Casos de ambulancias')}</a></nav><h2 id="crashes">${t('Crash reconstructions','Reconstrucciones de choques')}</h2>
 ${first.playback}</div>${related(['crash-course','road-diet','sources'])}`)
 extra({math,timeline,steps,historyHTML,page,link,related,ref,icon,t,es,url,media,name})
}
