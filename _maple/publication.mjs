// Only the chapters and listed resources feed ordinary navigation and search.
// The review directory and unlisted routes keep their direct URLs.
import {chapters} from './chapters.mjs'

export const chapterKeys=chapters.map(([slug])=>slug)
export const exhibits=['pickup','crash-history']
export const resources=['transcript','sources','downloads']
const topLevel=['faq','action']
export const listed=new Set(['',...chapterKeys,...exhibits,...resources,...topLevel])
export const isHidden=k=>!listed.has(k)

export function menus({t,name,icon,url}){
 const short=k=>k==='faq'?t('FAQ','Preguntas'):name(k)
 function mainMenu(current){
  const link=(key,prefix='')=>`<a href="${url(key)}"${current===key?' aria-current="page"':''}>${prefix}${short(key)}</a>`
  function dropdown(id,title,keys){
   const items=keys.map((key,i)=>link(key,id==='chapters'?`<span>0${i+1}</span>`:'')).join('')
   return `<details name="maple-nav" class="nav-group" data-group="${id}"${keys.includes(current)?' data-current':''}>
    <summary>${title}<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></summary>
    <div>${items}</div></details>`
  }
  return [
   dropdown('chapters',name('chapters'),chapterKeys),
   dropdown('exhibits',t('Exhibits','Exhibiciones'),exhibits),
   link('faq'),
   dropdown('resources',t('Resources','Recursos'),resources),
   link('action')
  ].join('\n')
 }
 const footerLinks=`<a href="${url('')}#chapters">${name('chapters')}</a>`+
  [...exhibits,'faq',...resources,'action'].map(k=>`<a href="${url(k)}">${name(k)}</a>`).join('')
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
  [t('Maps, models and comparisons','Mapas, modelos y comparaciones'),['map','street','capacity','drive','playback','timeline','compare','math']],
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
  ${group(t('Exhibits','Exhibiciones'),exhibits.map(k=>item(k)).join(''))}
  ${group(t('Resources','Recursos'),resources.map(k=>item(k)).join(''))}
  ${group(t('Questions and action','Preguntas y participación'),topLevel.map(k=>item(k)).join(''))}
  </section>
  <section id="review"><h2>${t('Under review','En revisión')}</h2>
  <p>${t('These pages are hidden from the menus and site search while we review them. Their original links still work. Some exhibits also appear in the chapters.','Estas páginas no aparecen en los menús ni en el buscador mientras las revisamos. Sus enlaces originales siguen funcionando. Algunas visualizaciones también aparecen en los capítulos.')}</p>
  ${reviewGroups.map(([title,keys])=>{
   const links=keys.filter(isHidden).map(k=>item(k)).join('')
   return links?group(title,links):''
  }).join('')}
  </section></div>`
}
