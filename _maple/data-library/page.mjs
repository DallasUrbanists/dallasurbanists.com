import {citationTarget} from '../research-library/connections.mjs'
import {address} from '../research-library/references.mjs'
import fs from 'node:fs'
import {topics,kinds} from './catalog.mjs'
import {dir,bundle,edition,loadTables} from './data.mjs'

export function dataLibrary({es,t,base,escape:h,icon,sources,chapters}){
 const records=loadTables()
 const fmt=new Intl.NumberFormat(es?'es-US':'en-US')
 const mod=new Date(edition+'T12:00:00Z').toLocaleDateString(es?'es-US':'en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
 const names=Object.entries(topics)
 const period=s=>s.replace(/\b(\d{4})-(\d{2})(?:-(\d{2}))?\b/g,(_,y,m,d)=>new Date(Date.UTC(+y,+m-1,d?+d:1)).toLocaleDateString(es?'es-US':'en-US',{day:d?'numeric':undefined,month:'short',year:'numeric',timeZone:'UTC'}))
 const fileSize=file=>{
  const n=fs.statSync(dir+file).size
  return n<1000?n+' B':n<1e6?Math.ceil(n/1000)+' KB':fmt.format(Math.round(n/1e5)/10)+' MB'
 }
 const download=(file,label,style='',context='')=>`<a download href="/maple/data/${file}" class="dl-file ${style}" title="${file}" aria-label="${h(t('Download ','Descargar ')+label+' · '+(context?context+' · ':'')+fileSize(file))}">${icon('down')}<span>${label}</span> <small>${fileSize(file)}</small></a>`
 const choices=[['',['All topics','Todos los temas']],...names].map(([k,title])=>[k,t(...title),records.filter(d=>!k||d.groups.includes(k)).length])
 const card=d=>{
  const title=t(...d.title)
  const count=fmt.format(d.rows.length)
  const chapter=chapters.findIndex(([slug])=>d.ref.startsWith(slug+'/'))
  const context=chapter<0?t('Read the transcript','Leer la transcripción'):t('Chapter ','Capítulo ')+(chapter+1)+' · '+t(...chapters[chapter].slice(3,5))
  const [csv,...extra]=d.files
  const alternate=extra.map(file=>{
   const ext=file.split('.').at(-1)
   const lang=file.startsWith('maple-')?' · '+file.split('.')[0].split('-').at(-1).toUpperCase():''
   return download(file,(ext==='geojson'?'GeoJSON':ext.toUpperCase())+lang,'',title)
  }).join('')
  return `<article class="dl-card" id="${d.id}" data-key="${d.key}" data-topics="${d.groups.join(' ')}" data-chapters="${d.chapters.join(' ')}" data-kind="${d.kind}" data-alternate="${h(d.title[es?0:1])}" aria-labelledby="${d.id}-title">
   <div class="dl-head"><div>
    <div class="dl-info"><strong>${t(...kinds[d.kind])}</strong><span>${count} ${t('rows','filas')}</span><span>${h(period(t(...d.period)))}</span></div>
    <h3 id="${d.id}-title">${h(title)}</h3>
   </div><div class="dl-formats">${download(csv,'CSV','dl-primary',title)}${extra.length===1?alternate:''}</div></div>
   <p class="dl-summary">${h(t(...d.description))}</p>
   <p class="dl-credit">${t('Source','Fuente')} · ${h(t(...d.source))}</p>
   ${extra.length>1?`<div class="dl-alternates">${alternate}</div>`:''}
   <div class="dl-utilities">
    <details name="library-item" class="dl-preview" data-url="/maple/data/${csv}">
     <summary>${t('Preview table','Ver tabla')}</summary>
     <div class="dl-view">
      <p class="dl-guide">${t('First rows of the CSV. Download it to see every row.','Primeras filas del CSV. Descárgalo para ver todas las filas.')}</p>
      <div class="dl-scroll" role="region" tabindex="0" aria-label="${h(title)}">
       <table aria-label="${h(title)}"><thead><tr>${d.columns.map((col,i)=>`<th scope="col" title="${h(t(...d.fields[i]))}">${h(col)}</th>`).join('')}</tr></thead>
       <tbody>${d.rows.slice(0,3).map(r=>`<tr>${r.map(v=>`<td>${h(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div>
     </div>
    </details>
    <details name="library-item" class="dl-notes">
     <summary>${t('Methods & columns','Método y columnas')}</summary>
     <div class="dl-notebody"><p>${h(t(...d.method))}</p>
      ${d.links.length?`<ul>${d.links.map(i=>{const [en,sp]=sources[i],u=citationTarget(d.key,i,sources),url=address(u,base),same=url===base+'downloads/#'+d.id
       return `<li>${same?'':`<a href="${h(url)}">${h(t(en,sp))} ↗</a> · `}<a href="${base}sources/#source-${i}">${same?h(t(en,sp)):t('Source notes','Ficha de la fuente')}</a></li>`}).join('')}</ul>`:''}
      <p>${t('Files','Archivos')} · ${d.files.map(f=>`<code>${f}</code>`).join(' · ')}</p>
      <dl>${d.columns.map((col,i)=>`<div><dt><code>${h(col)}</code></dt><dd>${h(t(...d.fields[i]))}</dd></div>`).join('')}</dl>
     </div>
    </details>
    <a class="dl-context" href="${base+d.ref}">${h(context)} ${icon('arrow')}</a>
    <button hidden class="dl-copy" type="button" aria-live="polite">${t('Copy link','Copiar enlace')}</button>
   </div>
  </article>`
 }
 return `<div class="dl-library">
  <div class="dl-package">
   <div class="dl-mainfiles">${download(bundle,t('Download all · ZIP','Todo en ZIP'),'dl-zip') }
   ${download('maple-data.xlsx',t('Excel workbook','Libro de Excel'),'dl-book')}</div>
   <div class="dl-extras">
    <span>${t('Updated','Actualizado')} ${mod}</span>
    <a download href="/maple/data/dictionary.csv">${t('Column guide','Guía de columnas')} · CSV</a>
    <a download href="/maple/data/catalog.csv">${t('Catalog','Catálogo')} · CSV</a>
    <a href="/maple/data/README.txt">${t('Read me','Léeme')} · TXT</a>
   </div>
  </div>
  <form class="dl-filters" role="search" hidden aria-label="${t('Find datasets','Buscar datos')}">
   <label class="dl-query">${t('Search the library','Buscar en la biblioteca')}<span>${icon('search')}<input name="q" type="search" placeholder="${t('Bus stops, injuries, GeoJSON','Paradas, lesiones, GeoJSON')}"></span></label>
   <label class="dl-mobile">${t('Topic','Tema')}<select name="topic">${choices.map(([k,label,n])=>`<option value="${k}">${label} (${n})</option>`).join('')}</select></label>
   <label>${t('Film chapter','Capítulo')}<select name="chapter"><option value="">${t('All','Todos')}</option>${chapters.map(([,,,en,sp],i)=>`<option value="${i+1}">${i+1} · ${h(t(en,sp))}</option>`).join('')}</select></label>
   <label>${t('Evidence type','Tipo de evidencia')}<select name="kind"><option value="">${t('All','Todos')}</option>${Object.entries(kinds).map(([k,a])=>`<option value="${k}">${t(...a)}</option>`).join('')}</select></label>
  </form>
  <div class="dl-grid">
   <nav class="dl-nav" aria-label="${t('Topics','Temas')}">
    <h2>${t('Topics','Temas')}</h2>
    ${choices.map(([k,label,n])=>`<a data-topic="${k}" href="#${k||'dl-results'}">${label}<span>${n}</span></a>`).join('')}
   </nav>
   <div id="dl-results">
    <div class="dl-status" hidden><span role="status"></span><button type="button">${t('Clear filters','Borrar filtros')}</button></div>
    <div class="dl-empty" hidden><h2>${t('No matching datasets','No se encontraron datos')}</h2><p>${t('Try a shorter search or remove a filter.','Prueba otra palabra o quita un filtro.')}</p></div>
    ${names.map(([k,label])=>`<section class="dl-section"><h2 id="${k}">${t(...label)}</h2>${records.filter(d=>d.groups[0]===k).map(card).join('')}</section>`).join('')}
    <a class="dl-top" href="#main">↑ ${t('Back to the library search','Volver al buscador')}</a>
   </div>
  </div>
 </div>`
}
