import {photoViewer} from './street-photos.mjs'
import {chapterDocuments} from './chapter-docs.mjs'
import {duration} from './public/film-clock.mjs'
import {readerActions,timeLink,shareLink,youtubeAt} from './film-controls.mjs'

export function chapterPassage(options,row,speaker=''){
 const {t,escape}=options
 const stamp=timeLink(options,row.t)
 const tools=options.id?`<span class="passage-tools">${stamp}${shareLink(options,row.t)}</span>`:stamp
 return `<p id="t${Math.floor(row.t)}" class="passage" data-time="${row.t}" data-until="${row.end}">${tools}<span>${speaker}<span class="${row.credit?'credit-text':'spoken'}">${escape(t(row.en,row.es))}</span></span></p>`
}

// Keep section links, search entries and time-coded passages in the same order.
export function chapterReader(options,number,stops){
 const {chapters,transcript,sources,t,es,escape,time,base}=options
 const [slug,start]=chapters[number-1], end=chapters[number]?.[1]??Infinity
 const rows=transcript.filter(row=>row.t>=start&&row.t<end)
 let at=0, lastSpeaker
 // Cut at a film cue, not a row number. Revised captions flow through automatically.
 function through(next=end){
  let out=''
  while(at<rows.length && rows[at].t<next){
   const row=rows[at++]
   const speaker=row.speaker!==lastSpeaker?`<strong class="voice">${escape(row.speaker)}</strong>`:''
   lastSpeaker=row.speaker
   out+=chapterPassage(options,row,speaker)
  }
  return out
 }
 const source=(i,label)=>`<a href="${escape(sources[i][2])}">${escape(label||sources[i][Number(es)])} ↗</a>`
 const index=stops.map(([id,sec,name,desc])=>['page',desc,base+slug+'/#'+id,name+' '+time(sec)])
 const nav=`<nav class="course-nav" data-number="${number}" aria-label="${t('In Chapter '+number,'En el capítulo '+number)}">${stops.map(([id,,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav>`
 return {nav,index,through,source,slug,documents:chapterDocuments(options)}
}

export function chapterFilm({chapters,id,t,time,icon,base,transcript},index,article){
 if(!id)return article
 const [,start,,en,es]=chapters[index],next=chapters[index+1]
 // Some title markers overlap the last words of the previous chapter.
 const end=next&&Math.max(next[1],Math.ceil(transcript.findLast(row=>row.t<next[1]).end))
 const watch=t('Watch chapter ','Ver capítulo ')+(index+1)
 const range=time(start)+'–'+time(end??duration)
 const more=next?`<a href="${base+next[0]}/">${t('Next chapter','Siguiente capítulo')} · ${t(next[3],next[4])} →</a>`:
  `<a href="${base}action/">${t('Take action','Actúa')} →</a>`
 return `<div class="chapter-view" data-start="${start}"${end?' data-end="'+end+'"':''}>
  <section class="reader-player" aria-label="${t('Film player','Reproductor')}">
   <div id="player" data-film="${id}"><a class="loadfilm" href="${youtubeAt(id,start)}"><b>${icon('play')} ${watch}</b></a></div>
   <div class="chapter-controls">
    <div class="screen-label"><strong>${t(en,es)}</strong> <span>${range}</span></div>
    <p class="chapter-tip">${t('Select a time to play that passage. Use the icon beside a time to share a link to that passage.','Elige un minuto para ver ese pasaje. Usa el ícono junto al minuto para compartir el enlace a ese pasaje.')}</p>
    ${readerActions(t,id,start)}
    <div class="chapter-done" hidden><span role="status">${t('End of chapter','Fin del capítulo')}</span>
     <button class="replay">${t('Replay chapter','Volver a ver el capítulo')}</button>${more}</div>
   </div>
  </section>
  ${article}
  ${photoViewer({t})}
  <span class="copy-status" role="status"></span>
 </div>`
}
