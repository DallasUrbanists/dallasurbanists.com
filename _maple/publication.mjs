// Only the chapters and listed resources feed ordinary navigation and search.
// The review directory and unlisted routes keep their direct URLs.
import {chapters} from './chapters.mjs'

export const chapterKeys=chapters.map(([slug])=>slug)
export const resources=['faq','transcript','sources','downloads','action']
export const listed=new Set(['',...chapterKeys,...resources])
export const isHidden=k=>!listed.has(k)

export function menus({t,name,icon,url}){
 const short=k=>k==='faq'?t('FAQ','Preguntas'):name(k)
 const chapterLinks=current=>chapters.map(([slug],i)=>
  `<a href="${url(slug)}"${slug===current?' aria-current="page"':''}><span>0${i+1}</span>${name(slug)}</a>`).join('')
 function mainMenu(current){
  return `<details class="chapter-menu"${chapterKeys.includes(current)?' data-in-chapter':''}>
   <summary>${name('chapters')}<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></summary>
   <div>${chapterLinks(current)}</div></details>
   ${resources.map(key=>`<a href="${url(key)}"${current===key?' aria-current="page"':''}>${short(key)}</a>`).join('')}`
 }
 const footerLinks=`<a href="${url('')}#chapters">${name('chapters')}</a>`+
  resources.map(k=>`<a href="${url(k)}">${name(k)}</a>`).join('')
 function pager(i){
  const cell=(slug,top,body)=>`<a href="${url(slug)}"><small>${top}</small><strong>${body} ${icon('arrow')}</strong></a>`
  const prev=i?cell(chapterKeys[i-1],t('Previous chapter','Capítulo anterior'),name(chapterKeys[i-1])):''
  const next=i+1<chapterKeys.length?cell(chapterKeys[i+1],t('Next chapter','Capítulo siguiente'),name(chapterKeys[i+1])):
   cell('faq',t('After the film','Después de la película'),name('faq'))
  return `<nav class="chapter-pager" aria-label="${name('chapters')}">${prev}
   <a href="${url('')}#chapters">${t('All chapters','Todos los capítulos')}</a>${next}</nav>`
 }
 return {mainMenu,footerLinks,pager}
}

export function directory({sections,name,url,icon,t,detail,time,aims}){
 const hidden=Object.keys(sections).filter(k=>isHidden(k)&&k!=='sitemap')
 const reviewGroups=[
  [t('Film and chapter guides','Guías de la película y los capítulos'),['watch','chapters','experiments']],
  [t('Maps, models and comparisons','Mapas, modelos y comparaciones'),['map','street','pickup','capacity','drive','playback','timeline','compare','math']],
  [t('Project notes','Notas del proyecto'),['methodology','credits','corrections']]
 ]
 const other=hidden.filter(k=>!reviewGroups.some(([,keys])=>keys.includes(k)))
 if(other.length)reviewGroups.push([t('Other pages','Otras páginas'),other])
 function item(k,extra='',description=detail[k]){
  const label=k?name(k):t('Maple Avenue home','Inicio de Maple Avenue')
  return `<li id="page-${k||'home'}"><a href="${url(k)}"${k==='sitemap'?' aria-current="page"':''}>
   <span><b>${extra}${label}</b>${description?`<small>${description}</small>`:''}</span>${icon('arrow')}</a></li>`
 }
 function group(title,links){
  return `<section><h3>${title}</h3><ul>${links}</ul></section>`
 }
 return `<div class="directory">
  <nav class="jumps" aria-label="${t('Page groups','Grupos de páginas')}"><a href="#active">${t('Active pages','Páginas activas')} (${listed.size})</a>
  <a href="#review">${t('Under review','En revisión')} (${hidden.length})</a></nav>
  ${group(t('Review directory','Directorio de revisión'),item('sitemap','',t('You are here. Keep this address for future reviews.','Estás aquí. Guarda esta dirección para futuras revisiones.')))}
  <section id="active"><h2>${t('Active pages','Páginas activas')}</h2>
  ${group(t('Start here','Para empezar'),item('','',t('Watch the film or choose a chapter.','Mira la película o elige un capítulo.')))}
  ${group(name('chapters'),chapters.map(([slug,sec],i)=>item(slug,`<em>0${i+1}</em> `,time(sec)+' · '+aims[i])).join(''))}
  ${group(t('Questions, evidence and action','Preguntas, datos y participación'),resources.map(k=>item(k)).join(''))}
  </section>
  <section id="review"><h2>${t('Under review','En revisión')}</h2>
  <p>${t('These pages are hidden from the menus and site search while we review them. Their original links still work. Some exhibits also appear in the chapters.','Estas páginas no aparecen en los menús ni en el buscador mientras las revisamos. Sus enlaces originales siguen funcionando. Algunas visualizaciones también aparecen en los capítulos.')}</p>
  ${reviewGroups.map(([title,keys])=>{
   const links=keys.filter(isHidden).map(k=>item(k)).join('')
   return links?group(title,links):''
  }).join('')}
  </section></div>`
}
