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
 watch:['Watch the film','Ver la película'],transcript:['Transcript','Transcripción'],experiments:['Explore Maple','Explora Maple'],chapters:['Chapters','Capítulos'],
 map:['The corridor map','El mapa del corredor','crossing'],street:['Maple in 3D','Maple en 3D','lanes'],pickup:['School pickup','La salida escolar','canopy'],capacity:['Is Maple at capacity?','¿Está Maple al límite?','lights'],drive:['How much of the drive is on Maple?','¿Cuánto del viaje se hace por Maple?','shops'],compare:['Maple & Greenville','Maple y Greenville','greenville'],timeline:['A century on Maple','Un siglo en Maple','vista'],math:['Check our math','Revisa los cálculos','night'],playback:['Scene playback','Reproducción de escenas','ambulance'],
 sources:['Sources','Fuentes'],methodology:['Our methods','Nuestros métodos'],downloads:['Data downloads','Descargas de datos'],credits:['Credits','Créditos'],corrections:['Updates & corrections','Novedades y correcciones'],action:['Take action','Participa']}
const exhibits=Object.keys(sections).filter(k=>sections[k][2])
chapters.forEach(([slug,,photo,en,es])=>sections[slug]=[en,es,photo])
for(const lang of ['en','es']){
 const es=lang==='es', t=(a,b)=>es?b:a,base=es?'/maple/es/':'/maple/',url=k=>base+(k?k+'/':''),name=k=>sections[k][Number(es)]
 const media=p=>'/maple/media/'+p+'.webp'
 const link=(key,label=name(key),cls='trace',sfx='')=>`<a class="${cls}" href="${url(key)}${sfx}">${label} ${icon('arrow')}</a>`
 const ref=(i,title=sources[i][Number(es)])=>`<a class="ref" href="${escape(sources[i][2])}"><span>${escape(title)}</span>${icon('out')}</a>`
 const related=keys=>`<div class="related">${keys.map(k=>link(k)).join('')}</div>`
 const cards=keys=>`<div class="deck">${keys.map(k=>`<a class="excard" href="${url(k)}"><img loading="lazy" src="${media(sections[k][2])}" alt=""><span>${name(k)} ${icon('arrow')}</span></a>`).join('')}</div>`
 const chapterList=()=>`<div class="listing">${chapters.map(([slug,sec,p,,,,],i)=>`<a href="${url(slug)}"><span class="num">0${i+1}</span><img loading="lazy" width="130" height="76" src="${media(p)}" alt=""><span>${name(slug)}</span><time>${time(sec)}</time>${icon('arrow')}</a>`).join('')}</div>`
 const exhibitLink=route=>`<a href="${base}${escape(route)}">${name(route.split('/')[0])} ↗</a>`
 const historyHTML=events.map(([a,b,c,d,e,f,y,topic],i)=>{
  const links=context[i].map(n=>typeof n==='number'?`<a href="${escape(sources[n][2])}">${escape(sources[n][Number(es)].split(' · ')[0])} ↗</a>`:exhibitLink(n))
  return `<article id="event-${i}" data-topic="${topic}"><a href="#event-${i}">${t(a,b)}</a><div><small>${topic==='future'?t('Projection','Proyección'):''}</small><h3>${t(c,d)}</h3><p>${t(e,f)}</p>${links.length?`<div class="cuelinks">${t('Related','Ver también')} · ${[...new Set(links)].join(' ')}</div>`:''}</div></article>`
 }).join('')
 const nav=[['watch',t('Film','Película')],['chapters',name('chapters')],['experiments',t('Explore','Explora')],['sources',name('sources')],['action',name('action')]]
 const search=(label,placeholder)=>`<label class="search">${icon('search')}<input type="search" aria-label="${label}" placeholder="${placeholder}"><span role="status"></span></label>`
 const label=t('A Dallas Urbanists documentary','Un documental de Dallas Urbanists')
 const preview=id?t('Watch the film','Ver la película'):t('Watch preview','Ver avance')
 const player=`<div id="player" data-film="${id}">${id?`<button class="loadfilm"><img src="${media('sky')}" alt=""><b>${icon('play')} ${preview}</b></button>`:`<video controls playsinline preload="none" poster="${media('sky')}" aria-label="${preview}" src="/maple/media/preview.mp4"></video>`}</div>`
 const awaiting=t('Full film coming to YouTube. This silent preview shows Maple from above, an ambulance demonstration and storefronts on Greenville.','Próximamente en YouTube. Este avance sin sonido muestra Maple desde el aire, el paso de una ambulancia y negocios de Greenville.')
 const actionBand=`<aside class="rally"><div class="wrap"><h2>${t('Which crossing would you change?','¿Qué cruce cambiarías?')}</h2>${link('action',t('Speak up for Maple','Alza la voz por Maple'),'pill ink')}</div></aside>`
 function page(k,body,opts={}){
  const root=!k, alt=(es?'/maple/':'/maple/es/')+(k?k+'/':''),title=root?'Maple Avenue':name(k),desc=opts.desc||t('A Dallas Urbanists documentary about safety, access and the future of Maple Avenue. Explore the film, maps, traffic models and source documents.','Un documental de Dallas Urbanists sobre la seguridad, el acceso y el futuro de Maple Avenue. Explora la película, mapas, modelos de tráfico y documentos.')
  const css=k==='compare'?'locator':k==='map'?'map':['drive','pickup','capacity'].includes(k)?'traffic':''
  const metaTitle=title+' · '+(root?'':'Maple Avenue · ')+'Dallas Urbanists'
  const dest=dir+(es?'es/':'')+(k?k+'/':'')
  fs.mkdirSync(dest,{recursive:true})
  fs.writeFileSync(dest+'index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${metaTitle}</title>
<meta name="description" content="${escape(desc)}"><meta property="og:title" content="${metaTitle}"><meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="https://dallasurbanists.org/maple/media/sky.webp">
<link rel="canonical" href="https://dallasurbanists.org${url(k)}"><link rel="alternate" hreflang="${es?'en':'es'}" href="https://dallasurbanists.org${alt}"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/maple/style.css">${css?`<link rel="stylesheet" href="/maple/${css}.css">`:''}<script type="module" src="/maple/app.js"></script></head>
<body data-page="${k}" class="${root?'home':'inner'}"><a class="skip" href="#main">${t('Skip to content','Saltar al contenido')}</a>
<header class="mast"><div class="wrap"><a href="${base}" class="brand" aria-label="Dallas Urbanists · Maple Avenue"><img src="/assets/branding/brand%20short%20wordmark%20gold.svg" alt="Dallas Urbanists"></a>${root?'':`<a class="mini" href="${base}">Maple Avenue</a>`}
<nav id="mainnav" aria-label="${t('Main','Principal')}">${nav.map(([key,l])=>`<a href="${url(key)}" ${key===k?'aria-current="page"':''}>${l}</a>`).join('')}</nav>
<a id="language" href="${alt}" lang="${es?'en':'es'}">${icon('globe')}${t('Español','English')}</a><button class="menu" aria-expanded="false" aria-controls="mainnav" aria-label="${t('Menu','Menú')}">${icon('menu')}</button></div></header>
<main id="main">${root?body:`<div class="wrap page"><header class="heading"><p class="eyebrow">${opts.eyebrow||'Maple Avenue'}</p><h1>${title}</h1>${opts.desc?`<p class="intro">${opts.desc}</p>`:''}</header>${body}</div>`}</main>
${k==='action'?'':actionBand}
<footer><div class="wrap"><div><a href="/">Dallas Urbanists ↗</a><p>${t('An independent neighborhood documentary.','Un documental comunitario independiente.')}</p></div><nav>${['transcript','map','methodology','downloads','credits','corrections'].map(key=>`<a href="${url(key)}">${name(key)}</a>`).join('')}</nav></div></footer></body></html>`)
 }
 page('',`<section class="hero"><img class="cover" src="${media('sky')}" alt="${t('Maple Avenue leading toward the Dallas skyline at dusk','Maple Avenue al atardecer con el centro de Dallas al fondo')}" fetchpriority="high">
 <div class="wrap herotext"><p class="eyebrow">${label}</p><h1>Maple Avenue</h1>
 <p class="dek">${t('What would it take to make Maple Avenue safer to cross without losing the businesses we love?','¿Cómo podemos cruzar Maple con seguridad sin perder los negocios que tanto queremos?')}</p>
 <div class="ctas"><button class="pill gold" id="openfilm">${icon('play')} ${preview}</button><a href="${url('transcript')}" class="translink">${icon('text')}${name('transcript')}</a></div>
 <a class="location" href="${url('map')}">${icon('pin')} Dallas, Texas</a></div></section>
 <dialog id="cinema"><div class="cin-top"><strong>Maple Avenue</strong><button aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>${player}${id?'':`<p>${awaiting}</p>`}${link('watch',t('Film & transcript','Película y transcripción'))}</dialog>
 <section class="wrap home-section"><div class="sectiontop"><h2>${t('Explore the story','Explora la historia')}</h2>${link('experiments',t('All exhibits','Todas las exhibiciones'))}</div>
 ${cards(['map','street','capacity'])}</section>
 <section class="wrap home-section split"><div><p class="eyebrow">${t('The documentary','El documental')}</p><h2>${t('Five chapters','Cinco capítulos')}</h2><p>${t('Read our account from Oak Lawn Avenue to Mockingbird Lane. Each chapter links the scenes to the records behind them.','Lee nuestro recorrido desde Oak Lawn Avenue hasta Mockingbird Lane. Cada capítulo conecta las escenas con los documentos que las respaldan.')}</p></div>${chapterList()}</section>
 <section class="paths"><div class="wrap"><h2>${t('Where to start','Por dónde empezar')}</h2>${[['transcript','I watched the film','Ya vi la película'],['map','I live or work here','Vivo o trabajo aquí'],['math','I want to check a claim','Quiero verificar una cifra'],['downloads','I’m researching the corridor','Investigo el corredor']].map(([slug,a,b])=>link(slug,t(a,b),'path')).join('')}</div></section>`)
 page('chapters',chapterList()+related(['watch','transcript','experiments']))
 page('experiments',cards(exhibits)+related(['sources','downloads']),{desc:t('Choose a location, compare street designs or follow a trip. Each exhibit uses the same records and illustrations we used to make the film.','Elige un lugar, compara diseños o sigue un viaje. Cada exhibición usa los registros y las ilustraciones con los que hicimos la película.')})
 const draft=t('From the December 20, 2026 edit. We lightly edited an automated transcript and translated it into Spanish. Times are approximate. Check the film for exact wording.','Basada en la edición del 20 de diciembre de 2026. Revisamos ligeramente la transcripción automática y la tradujimos al español. Los tiempos son aproximados. Consulta la película para verificar las palabras exactas.')
 const cueHTML=transcript.map(({en,es:span,t:stamp,speaker},i)=>{
  const chapter=chapters.filter(c=>stamp>=c[1]).at(-1)
  const slug=chapter?.[0]||'chapters'
  const [,route,src]=cues.findLast(([from])=>stamp>=from)
  const detail=route.split('/')[0]===slug&&!route.includes('#')?'':exhibitLink(route)
  const cite=src===null?'':`<a href="${escape(sources[src][2])}" title="${escape(sources[src][Number(es)])}">${t('Related source','Fuente relacionada')} ↗</a>`
  return `<article class="cue" id="t${Math.floor(stamp)}" data-time="${stamp}"><a class="stamp" href="#t${Math.floor(stamp)}">${time(stamp)}</a><div>${speaker?`<strong>${escape(speaker)}</strong> `:''}${escape(t(en,span))}${stamp>=1652&&stamp<1653?`<aside class="notice">${t('With the rounded downtown distances, 84.4% of that drive is on other streets.','Con las distancias redondeadas de la ruta desde el centro, el 84.4% del trayecto se hace por otras calles.')} ${link('drive')}</aside>`:''}${stamp>=1013&&stamp<1014?`<aside class="notice">${t('We searched TxDOT data independently of the city and found seven crashes classified as suspected serious. The news report cited eight serious injuries. Slight differences in search criteria, such as how intersection crashes are filed, may explain the gap.','Consultamos los datos de TxDOT de forma independiente de la ciudad y encontramos siete choques con lesiones presuntamente graves. El reportaje citó ocho lesiones graves. Pequeñas diferencias de búsqueda, como la calle bajo la que se registra un choque en una intersección, podrían explicar la diferencia.')} ${link('math',name('math'),'trace','#injuries')}</aside>`:''}<div class="cuelinks"><a href="${url(slug)}">${name(slug)} ↗</a>${detail}${cite}${id?`<a href="https://www.youtube.com/watch?v=${id}&amp;t=${Math.floor(stamp)}s">YouTube ↗</a>`:''}</div></div></article>`
 }).join('')
 for(const k of ['watch','transcript'])page(k,`<div class="watchgrid"><aside>${player}<p class="fine">${id?label:awaiting}</p><nav class="jump">${chapters.map(([slug,sec])=>`<a href="#t${Math.floor(transcript.find(c=>c.t>=sec).t)}"><time>${time(sec)}</time>${name(slug)}</a>`).join('')}</nav></aside><div><h2>${name('transcript')}</h2><p class="fine">${draft}</p>${search(name('transcript'),t('Search the transcript','Buscar en la transcripción'))}<div class="filterlist">${cueHTML}</div></div></div>`)
 const speed=`<section id="speed"><h2>${t('Impact speed','Velocidad de impacto')}</h2><p>${t('The film draws on a 1995 review cited by the NTSB. Choose one of the three impact speeds to see the historical estimate for a pedestrian who has already been struck.','La película se basa en una revisión de 1995 citada por la NTSB. Elige una de las tres velocidades para ver la estimación histórica para un peatón que ya fue atropellado.')}</p>
 <div class="choices">${[20,30,40].map((mph,i)=>`<button data-speed="${mph}" aria-pressed="${!i}">${mph} mph</button>`).join('')}</div><div class="speedbar" aria-hidden="true"><i></i></div><div class="estimate" aria-live="polite"></div>
 <p class="fine">${t('Survival includes people with injuries. These estimates describe the historical study population. Individual outcomes vary, and we did not measure survival on Maple.','La supervivencia incluye a personas lesionadas. Estas estimaciones describen a la población del estudio histórico. Los resultados individuales varían y no medimos la supervivencia en Maple.')}</p>${ref(21)}${ref(22)}</section>`
 chapters.forEach(([slug,sec,photo,en,sp,a,b,blocks,keys,refs],i)=>{
  const stamp=Math.floor(transcript.find(c=>c.t>=sec).t)
  page(slug,`<img class="chapterphoto" src="${media(photo)}" alt=""><div class="story"><article class="prose">${blocks.map(([h,j,p,q],n)=>`<section id="s${n+1}"><h2>${t(h,j)}</h2><p>${t(p,q)}</p>${link(keys[n%keys.length])}</section>`).join('')}${slug==='road-diet'?speed:''}</article><aside><h3>${name('sources')}</h3>${refs.map(i=>ref(i)).join('')}${link('transcript',time(sec)+' · '+name('transcript'),'trace','#t'+stamp)}</aside></div>${related([i===4?'action':chapters[i+1][0],'chapters'])}`,{eyebrow:t('Chapter','Capítulo')+' 0'+(i+1)+' / 05',desc:t(a,b)})})
 for(const k of ['map','capacity','pickup','drive','street'])page(k,`<div id="exhibit"></div><noscript>${t('Enable JavaScript to use the exhibit. The chapters and datasets are available below.','Activa JavaScript para usar la exhibición. Los capítulos y los datos están disponibles abajo.')}</noscript>${related([k==='map'?'neighborhood':k==='street'?'road-diet':'pushback','experiments','downloads'])}`,{eyebrow:t('Interactive exhibit','Exhibición interactiva')})
 page('sources',`<div class="sourcegrid"><aside>${groups.map(([start,end,a,b],i)=>`<a href="#g${i}">${t(a,b)}</a>`).join('')}</aside><div>${search(name('sources'),t('Search documents, people or topics','Buscar documentos, personas o temas'))}<div class="filterlist">${groups.map(([start,end,a,b],i)=>`<section id="g${i}"><h2>${t(a,b)}</h2>${sources.slice(start,end).map((_,j)=>ref(start+j)).join('')}</section>`).join('')}</div></div></div>${related(['methodology','downloads','corrections'])}`,{desc:t('Read the plans, studies and reporting behind the film. Several news stories cover the same incident. Most original documents are in English.','Consulta los planos, estudios y reportajes de la película. Varias noticias cubren un mismo hecho. La mayoría de los documentos originales está en inglés.')})
 page('downloads',`<div class="paper">${files.map(([path,a,b])=>`<a class="ref" download href="/maple/data/${path}"><span>${t(a,b)}</span><small>${path.split('.')[1].toUpperCase()}</small>${icon('down')}</a>`).join('')}</div>${related(['methodology','sources','math'])}`,{desc:t('Public tables for the exhibits, with model outputs kept separate from recorded counts. Field names follow the source data.','Tablas públicas de las exhibiciones. Separamos las simulaciones de los conteos observados. Los campos conservan el idioma original.')})
 page('playback',`<div class="paper"><p class="notice">${t('These silent reconstructions depict fatal crashes. Choose a scene to play it. We used police reports and news coverage to illustrate possible movements.','Estas reconstrucciones sin sonido muestran choques mortales. Elige una escena para verla. Ilustramos movimientos posibles a partir de informes policiales y noticias.')}</p>${videos.map(([slug,a,b,c,d],i)=>`${i===5?`<h2 id="ambulance">${t('Emergency access','Acceso de emergencias')}</h2>`:''}<details id="${slug}" class="scene"><summary>${icon('play')}${t(a,b)}</summary><p>${t(c,d)}</p><video controls playsinline preload="none" aria-label="${t(a,b)}" src="/maple/media/${slug}.mp4"></video></details>`).join('')}</div>${related(['crash-course','road-diet','sources'])}`)
 extra({historyHTML,page,link,related,ref,icon,t,es,url,media,name})
}
