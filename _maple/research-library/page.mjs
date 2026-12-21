import fs from 'node:fs'
import {topics,kinds,formats} from './guide.mjs'
import {records,byId,claims,stamp} from './catalog.mjs'
import {alias,address} from './references.mjs'
import {bibliography} from '../public/research-export.js'
import {files} from '../library.mjs'
import {parseCSV} from '../public/library-csv.js'
import {archive,cityFiles,fileSize,previewId,rollMap} from './archive.mjs'

const legacy={news:0,safety:1,design:3,walk:4,traffic:5,history:6,funds:7,credits:8}
const unique=arr=>[...new Set(arr)]
function trafficCounts(t,dir){
 const rows=parseCSV(fs.readFileSync(dir+'data/counts.csv','utf8')).slice(1)
 const total=rows.reduce((sum,[,nw,se])=>sum+Number(nw)+Number(se),0)
 return `<details name="library-item" class="rl-related rl-counts">
  <summary>${t('Preview the counts from page 37','Ver los conteos de la página 37')}</summary>
  <p>${t('Our table shows vehicles counted on Maple between Throckmorton and Reagan on February 23, 2021. Each row covers 15 minutes.','Nuestra tabla muestra los vehículos contados en Maple entre Throckmorton y Reagan el 23 de febrero de 2021. Cada fila cubre 15 minutos.')}</p>
  <div tabindex="0" role="region" aria-label="${t('Traffic counts','Conteos de tráfico')}"><table>
   <thead><tr>${[t('Time','Hora'),t('NW','NO'),'SE','Total'].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead>
   <tbody>${rows.map(([time,nw,se])=>`<tr><th scope="row">${time}</th><td>${nw}</td><td>${se}</td><td>${Number(nw)+Number(se)}</td></tr>`).join('')}</tbody>
  </table></div>
  <p>${total.toLocaleString('en-US')} ${t('vehicles','vehículos')} · <a href="/maple/data/counts.csv" download>${t('Download counts','Descargar conteos')} ↓ CSV</a></p>
 </details>`
}
function readerTemplate({t,h,archived,pageLabels,title}){
 return `<template>
  <p><strong>${h(archived.label?t(...archived.label):title)}</strong> · ${t('Choose a page or use the arrows. Zoom in, then scroll to read details.','Elige una página o usa las flechas. Acerca la imagen y desplázate para leer los detalles.')}</p>
  <div class="rl-reader" data-images="${archived.preview}" data-pages="${archived.pages}" data-start="${archived.start||1}">
   <div class="rl-pager">
    <button type="button" data-step="-1" aria-label="${t('Previous page','Página anterior')}">←</button>
    <select aria-label="${t('Choose a page','Elige una página')}">${(pageLabels||[]).map((v,n)=>`<option value="${n+1}">${h(v)}</option>`).join('')}</select>
    <button type="button" data-step="1" aria-label="${t('Next page','Página siguiente')}">→</button>
   </div>
   <div class="rl-sheet-tools">
    <span role="status"></span>
    <button type="button" data-zoom="-1" aria-label="${t('Zoom out','Alejar')}">−</button>
    <button type="button" data-zoom="1" aria-label="${t('Zoom in','Acercar')}">+</button>
    <button type="button" data-zoom="0" aria-label="${t('Fit width','Ajustar ancho')}">${t('Fit','Ajustar')}</button>
   </div>
   <div class="rl-sheet" tabindex="0" role="region" aria-label="${h(title)}"><img alt=""></div>
   <p hidden>${t('The preview could not load. Open the archived PDF above.','No se pudo cargar la vista previa. Abre el PDF archivado arriba.')}</p>
   <div class="rl-pagelinks"><a data-full>${t('Open this PDF page','Abrir esta página del PDF')}</a>
    <button type="button" data-page-link>${t('Copy page link','Copiar enlace a la página')}</button></div>
  </div>
 </template>`
}
export function researchLibrary({t,es,base,escape:h,icon,id,dir}){
 const pick=a=>t(...a)
 const dateLabel=s=>s.replace(/\b(\d{4})-(\d{2})(?:-(\d{2}))?\b/g,(_,year,month,day)=>new Date(Date.UTC(+year,+month-1,day?+day:1)).toLocaleDateString(es?'es-US':'en-US',{day:day?'numeric':undefined,month:'short',year:'numeric',timeZone:'UTC'}))
 const link=(url,label,classes='')=>`<a class="${classes}" href="${h(address(url,base))}">${h(label)}</a>`
 const go=(key,label)=>link('#source-'+key,label||pick(byId.get(key).title))
 const labels=Object.entries(topics)
 const chapters=r=>unique(r.refs.map(o=>o.chapter))
 const code=es?'es':'en'
 const printable=records.map(r=>({
  id:r.i,title:pick(r.title),publisher:r.publisher,date_or_period:r.date,type:pick(kinds[r.kind]),format:pick(formats[r.format]),
  language:r.format==='notes'?'en/es':['art','audio'].includes(r.format)?'': 'en',chapters:chapters(r).join(', '),relevance:pick(r.note),
  url:r.original,permalink:'https://dallasurbanists.org'+base+'sources/#source-'+r.i,
  archive_url:archive.has(r.i)?'https://dallasurbanists.org'+archive.get(r.i).path:'',
  accessed:archive.get(r.i)?.retrieved||(r.limited||r.format==='notes'?'':'2026-12-20')
 }))
 const file=ext=>'maple-sources-'+code+'.'+ext
 const downloads=Object.entries({csv:'CSV',bib:'BibTeX',ris:'RIS'}).map(([ext,label])=>{
  fs.writeFileSync(dir+'data/'+file(ext),bibliography(printable,ext))
  return `<a href="/maple/data/${file(ext)}" download data-ext="${ext}">${icon('down')}${label}</a>`
 }).join('')
 const dataLink=d=>link(base+'downloads/#'+d.id,pick(d.title))
 const select=(key,label,items,first=t('All','Todos'))=>`<label class="rl-field rl-${key}">${label}<select name="${key}"><option value="">${first}</option>${items.map(([v,title])=>`<option value="${h(v)}">${h(title)}</option>`).join('')}</select></label>`
 const nav=`<nav class="rl-nav" aria-label="${t('Filter by topic','Filtrar por tema')}"><h2>${t('Topics','Temas')}</h2>
  ${[['',['All research','Toda la investigación']],...labels,['all',['All sources','Todas las fuentes']]].map(([v,a])=>`<a href="#${v&&v!=='all'?'topic-'+v:'rl-results'}" data-topic="${v}">${pick(a)} <span></span></a>`).join('')}
 </nav>`
 const evidence=c=>`<details name="library-item" class="rl-case" id="claim-${c.id}" data-ids="${c.ids.join(' ')}" data-keywords="${h([...c.title,...c.note,c.tags,stamp(c.time)].join(' '))}">
   <summary><span>${stamp(c.time)}</span>${h(pick(c.title))}</summary>
   <p>${h(pick(c.note))}</p>
   <div class="rl-trail">
    <div><h3>${t('1. Locate the claim','1. Ubica la afirmación')}</h3>
    ${link(base+c.route,t('Chapter ','Capítulo ')+c.chapter)}
    ${link(base+'transcript/#t'+c.time,t('Transcript','Transcripción')+' · '+stamp(c.time))}
    ${id?link('https://youtu.be/'+id+'?t='+c.time,t('Watch on YouTube ↗','Ver en YouTube ↗')):''}
    ${c.faq?link(base+'faq/#'+c.faq,t('Read the FAQ','Consulta las preguntas')):''}</div>
    <div><h3>${t('2. Check the sources','2. Consulta las fuentes')}</h3>${c.ids.map(n=>go(n)).join('')}</div>
    <div><h3>${t('3. Explore the data','3. Explora los datos')}</h3>${c.keys.map(key=>dataLink(files.find(d=>d.key===key))).join('')}</div>
   </div>
  </details>`
 const card=(r,index)=>{
  const {i,original,refs,parts,work}=r
  const note=t(...r.note),row=printable[index]
  const archived=archive.get(i)
  const pageLabels=archived?.topics?.map((a,n)=>(i===26?t('Board ','Lámina ')+n:i===78?t('Slide ','Diapositiva ')+(n+1):t('Page ','Página ')+(n+1))+' · '+pick(a))
  const tag=r.format==='notes'?t('Open exhibit','Ver material'):r.format==='pdf'?t('Open PDF','Abrir PDF'):r.format==='video'?t('Watch video','Ver video'):t('Open source','Abrir fuente')
  const label=row.title.startsWith(row.publisher+' · ')?row.title.slice(row.publisher.length+3):row.title
  const copy=[row.publisher+' ('+(dateLabel(row.date_or_period)||t('n.d.','s. f.'))+').',label.replace(/[.]$/,'')+'.',row.url,archived?t('Archived copy','Copia archivada')+' · '+row.archive_url:''].filter(Boolean).join(' ')
  const tags=[row.publisher,dateLabel(row.date_or_period),row.format,row.language==='en'?t('English','Inglés'):row.language?'EN / ES':''].filter(Boolean)
  const report='mailto:contact@dallasurbanists.org?subject='+encodeURIComponent(t('Maple Avenue source','Fuente de Maple Avenue')+' #'+i)+'&body='+encodeURIComponent(row.title+'\n'+original+'\n'+row.permalink+'\n\n'+t('Problem or correction','Problema o corrección')+'\n')
  const apart=unique(refs.map(o=>o.chapter))
  const placeLinks=apart.map(no=>link(base+refs.find(o=>o.chapter===no).route,t('Chapter ','Capítulo ')+no))
  const cross=work.filter(d=>!original.endsWith('/downloads/#'+d.id))
  return `<article class="rl-card" id="source-${i}" tabindex="-1" aria-labelledby="rl-title-${i}" data-id="${i}" data-topic-list="${r.group.join(' ')}" data-chapters="${apart.join(' ')}" data-kind="${r.kind}" data-publisher="${h(r.publisher)}" data-format="${r.format}" data-text="${h(r.keywords)}" data-url="${h(original)}" data-record="${h(JSON.stringify(row))}">
   ${Object.entries(alias).filter(([,target])=>i===target).map(([old])=>`<span class="rl-anchor" id="source-${old}"></span>`).join('')}
   ${archived?Array.from({length:archived.pages},(_,n)=>`<span class="rl-anchor" id="${previewId(i,n+1)}" data-page="${n+1}"></span>`).join(''):''}
   ${i===18?'<span class="rl-anchor" id="g2"></span>':i===76?'<span class="rl-anchor" id="g9"></span>':''}
   <div class="rl-cardtop"><div class="rl-byline"><strong>${h(row.type)}</strong>${tags.map(s=>`<span>${h(s)}</span>`).join('')}</div>
    <button type="button" class="rl-save" hidden aria-pressed="false" aria-label="${h(t('Save ','Guardar ')+row.title)}"><svg width="15" height="18" viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 2h12v16l-6-4-6 4z"/></svg><span>${t('Save','Guardar')}</span></button>
   </div>
   <h3 id="rl-title-${i}">${h(label)}</h3>
   <p>${h(note)}</p>
   ${i===38&&!archived?trafficCounts(t,dir):''}
   ${!archived&&r.format==='pdf'?`<p class="rl-fine">${r.preview?t('The publisher hosts this PDF and its preview.','La fuente original aloja este PDF y su vista previa.'):t('The full report is available from the City of Dallas.','La Ciudad de Dallas ofrece el informe completo.')}</p>`:''}
   ${archived?`<p class="rl-fine">${t('Archived by Dallas Urbanists','Copia conservada por Dallas Urbanists')} · ${dateLabel(archived.retrieved)} · ${fileSize(archived)}${archived.pages>1?' · '+archived.pages+t(' pages',' páginas'):''}</p>`:''}
   ${r.limited?`<p class="rl-fine">${t('The publisher may limit access.','El sitio de origen puede limitar el acceso.')}</p>`:''}
   ${parts.length?`<div class="rl-parts">${i===18?`<strong>${t('Annual FARS files','Archivos anuales FARS')}</strong>`:''}${parts.map(([a,b,u])=>link(u,t(a,b))).join('')}</div>`:''}
   <div class="rl-actions">
    ${archived?link(archived.path,t('Open archived PDF','Abrir PDF archivado'),'rl-open'):link(original,tag+(r.format==='notes'?' →':' ↗'),'rl-open')}
    ${r.preview?`<button class="rl-preview" type="button" aria-expanded="false" aria-controls="pdf-${i}" hidden>${archived?.start>1?t('Preview p. ','Ver pág. ')+archived.start:t('Preview PDF','Vista previa')}</button>`:''}
    ${archived?`<a href="${archived.path}" download>${t('Download PDF','Descargar PDF')} ↓</a> ${link(original,archived.label?t('City original ↗','Original de la Ciudad ↗'):t('Original source ↗','Fuente original ↗'))}`:''}
    ${placeLinks.join('')}
    <button class="rl-copy" type="button" hidden>${t('Copy link','Copiar enlace')}</button>
    <button class="rl-cite" type="button" hidden>${t('Copy citation','Copiar cita')}</button>
   </div>
   ${archived&&archived!==rollMap?readerTemplate({t,h,archived,pageLabels,title:row.title}):''}
   ${archived===rollMap?`<template>
    <p>${t('Scroll sideways or use the arrows. Read the top row first, then the bottom row.','Desliza el plano o usa las flechas. Lee primero la fila superior y luego la inferior.')} ${link(base+'road-diet/#roll-map',t('Explore one continuous map →','Explora el plano continuo →'))}</p>
    <div class="rl-sheet-tools">
     <button type="button" data-pan="-1" aria-label="${t('Scroll left','Desplazar a la izquierda')}">←</button>
     <button type="button" data-pan="1" aria-label="${t('Scroll right','Desplazar a la derecha')}">→</button>
     <button type="button" data-scale="-1" aria-label="${t('Zoom out','Alejar')}">−</button>
     <button type="button" data-scale="1" aria-label="${t('Zoom in','Acercar')}">+</button>
     <button type="button" data-scale="0">${t('Full sheet','Plano completo')}</button>
    </div>
    <div class="rl-sheet" tabindex="0" role="region" aria-label="${h(row.title)}">
     <img src="${rollMap.preview}" width="6400" height="768" alt="${t('Two strips of the proposed Maple Avenue layout from Oak Lawn to Mockingbird, with the city legend on the left.','Dos franjas del plano propuesto de Maple Avenue de Oak Lawn a Mockingbird, con la leyenda municipal a la izquierda.')}">
    </div>
   </template>`:''}
   ${r.preview?`<div class="rl-frame" id="pdf-${i}" hidden></div>`:''}
   <details name="library-item" class="rl-related">
    <summary>${[cross.length&&t('Data','Datos')+' ('+cross.length+')',r.claims.length&&t('Film passages','Pasajes')+' ('+r.claims.length+')',t('Citation & corrections','Cita y correcciones')].filter(Boolean).join(' · ')}</summary>
    ${cross.length?`<h4>${t('In the Data Library','En la biblioteca de datos')}</h4><ul>${cross.map(d=>`<li>${dataLink(d)}</li>`).join('')}</ul>`:''}
    ${r.claims.length?`<h4>${t('Find the evidence','Ver las pruebas')}</h4><ul>${r.claims.map(c=>`<li>${link('#claim-'+c.id,stamp(c.time)+' · '+pick(c.title))}</li>`).join('')}</ul>`:''}
    ${es&&row.language==='en'&&row.title!==r.title[0]?`<h4>Referencia en inglés</h4><p lang="en">${h(r.title[0])}</p>`:''}
    <h4>${t('Suggested citation','Cita sugerida')}</h4><p class="rl-citation">${h(copy)}</p>
    ${archived?`<h4>${t('Archive details','Datos del archivo')}</h4><p class="rl-fine">${archived.edition?link(archived.edition,decodeURIComponent(archived.file)+' ↗'):h(decodeURIComponent(archived.file))} · ${archived.bytes.toLocaleString(es?'es-US':'en-US')} bytes<br>SHA-256 <code>${archived.sha256}</code></p>`:''}
    ${row.accessed?`<p class="rl-fine">${t('Link checked','Enlace verificado')} · ${row.accessed}</p>`:''}
    <a href="${h(report)}">${t('Report a broken link or correction','Informar de un enlace roto o una corrección')}</a>
   </details>
  </article>`
 }
 return `<div class="rl">
 <nav class="rl-city" aria-label="${t('City of Dallas documents','Documentos de la Ciudad de Dallas')}">
  <strong>${t('City of Dallas','Ciudad de Dallas')}</strong>
  ${link(byId.get(77).original,t('Project updates ↗','Proyecto municipal ↗'))}
  ${cityFiles({t,escape:h,original:n=>byId.get(n).original})}
 </nav>
 <a class="rl-archives" href="?format=archived#rl-results" hidden>${t('Browse all '+archive.size+' archived PDFs','Ver los '+archive.size+' PDF archivados')} →</a>
 <form class="rl-form" id="research" role="search" hidden aria-label="${t('Search the Research Library','Buscar en la biblioteca de investigación')}">
  <div class="rl-tools"><label class="rl-search">${t('Find a source or check a claim','Busca una fuente o verifica una afirmación')}<span>${icon('search')}<input type="search" name="q" placeholder="${t('Try ambulance, 2045 or 16:53','Prueba ambulancia, 2045 o 16:53')}"></span></label>
   ${select('chapter',t('Film chapter','Capítulo'),[1,2,3,4,5].map(n=>[n,t('Ch. ','Cap. ')+n]))}
   <button class="rl-more" type="button" aria-expanded="false" aria-controls="rl-options">${t('More filters','Más filtros')}</button>
   <button class="rl-saved" type="button" aria-pressed="false"></button>
  </div>
  <div id="rl-options" hidden>
   ${select('topic',t('Topic','Tema'),[...labels.map(([k,a])=>[k,pick(a)]),['all',t('All sources','Todas las fuentes')]],t('All research','Toda la investigación'))}
   ${select('kind',t('Source type','Tipo de fuente'),Object.entries(kinds).map(([k,a])=>[k,pick(a)]))}
   ${select('format',t('Format','Formato'),[['archived',t('Archived PDFs','PDF archivados')],...Object.entries(formats).map(([k,a])=>[k,pick(a)])])}
   ${select('publisher',t('Publisher','Editor'),unique(records.map(r=>r.publisher)).sort((a,b)=>a.localeCompare(b)).map(p=>[p,p]))}
  </div>
 </form>
 <section class="rl-evidence" id="evidence">
  <div><h2>${t('Find the evidence','Verifica las afirmaciones')}</h2>
  <p>${t('Choose a question to follow it from the film to the original sources and data.','Elige una pregunta para pasar de la película a las fuentes originales y los datos.')}</p></div>
  <div class="rl-list">${claims.map(evidence).join('')}
  <button class="rl-allclaims" type="button" hidden></button></div>
 </section>
 <div class="rl-grid">${nav}
  <div id="rl-results">
   <div class="rl-resultbar"><div><strong role="status"></strong> <button class="rl-clear" type="button" hidden>${t('Clear filters','Borrar filtros')}</button></div>
   <a class="rl-return" href="#research">↑ ${t('Filters','Filtros')}</a>
   <details name="library-item" class="rl-export"><summary>${t('Export bibliography','Exportar bibliografía')}</summary>
    <p>${t('Download the listed sources. Choose CSV for a spreadsheet, BibTeX or RIS for a citation manager.','Descarga las fuentes de la lista. Elige CSV para una hoja de cálculo, BibTeX o RIS para un gestor de referencias.')}</p>
    <div>${downloads}<button class="rl-print" type="button" hidden>${t('Print list','Imprimir lista')}</button></div>
    <p class="rl-exportnote" hidden>${t('Use Saved to export your selection. Clear filters and select All sources to include creative credits.','Usa Guardadas para exportar tu selección. Borra los filtros y selecciona Todas las fuentes para incluir créditos creativos.')}</p>
   </details></div>
   <div class="rl-scope" hidden>${t('Saved sources stay in this browser. Export this list to keep a copy.','Las fuentes guardadas quedan en este navegador. Exporta la lista para conservar una copia.')}</div>
   <div class="rl-empty" hidden><h2>${t('No matching sources','No hay fuentes que coincidan')}</h2>
   <p></p><button type="button">${t('Search the whole site','Buscar en todo el sitio')}</button></div>
   ${labels.map(([k,label])=>`<section class="rl-group" id="topic-${k}">
    <h2 id="${legacy[k]!==undefined?'g'+legacy[k]:'heading-'+k}">${pick(label)}</h2>
    ${records.map((r,i)=>r.group[0]===k?card(r,i):'').join('')}
   </section>`).join('')}
   <a href="#main" class="rl-back">↑ ${t('Back to library search','Volver al buscador')}</a>
  </div>
 </div>
 <div class="rl-toast" role="status" aria-live="polite"></div>
 </div>`
}
