import {conclusion,credits as creditsStart} from './public/film-clock.mjs'
import {readerActions,shareLink,timeLink,youtubeAt} from './film-controls.mjs'
import {passageTopic} from './passage-topics.mjs'
import {creditCues} from './closing-captions.mjs'

/** Render both film pages. The transcript stays readable without JavaScript. */
export function film({page,t,es,url,name,link,escape,time,player,id,awaiting,label,transcript,chapters,cues,sources,search,related,writeText}){
 const draft=t('Times follow the published film. We grouped consecutive captions into passages and lightly edited the text for readability.','Los tiempos corresponden a la película publicada. Agrupamos los subtítulos en pasajes y editamos ligeramente el texto para facilitar la lectura.')
 const yt=sec=>youtubeAt(id,sec)
 const watchAt=sec=>t('Play from','Reproducir desde')+' '+time(sec)
 const readAt=sec=>t('Read from','Leer desde')+' '+time(sec)
 const captions=creditCues.map(([t,en,es,end])=>({t,en,es,end,speaker:'',credit:true}))
 const lines=[...transcript,...captions]
 const readURL=sec=>url('transcript')+'#t'+Math.floor(lines.find(r=>r.t>=sec).t)
 const chapterList=[
  {slug:'opening',title:t('Opening','Introducción'),start:0},
  ...chapters.map(([slug,sec,photo,en,span,summary,resumen],i)=>({
   slug,start:sec,title:name(slug),photo,summary:t(summary,resumen),number:'0'+(i+1)
  })),
  {slug:'conclusion',title:t('What comes next?','¿Qué sigue?'),start:conclusion},
  {slug:'credits',title:t('Credits','Créditos'),start:creditsStart}
 ]
 const guide=chapterList.map(({slug,title,start,photo,summary})=>{
  const position=Math.floor(start)
  const jump=id
   ?`<a data-play="${start}" href="${yt(start)}" aria-label="${watchAt(start)} · ${title}"><span aria-hidden="true">▶</span> ${time(start)}</a>`
   :`<a href="${readURL(start)}" aria-label="${readAt(start)} · ${title}">${time(start)}</a>`
  return `<li data-time="${start}" id="t${position}">
    <div class="film-chapter">${jump}<a class="film-title" href="${photo?url(slug):readURL(start)}">${title}</a></div>
    ${photo?`<p>${summary}</p>`:''}
   </li>`
 }).join('')
 const transcriptLink=link('transcript',t('Read the full transcript','Leer la transcripción completa'),'pill gold')
 const watchDesc=id?t('Watch the documentary from the beginning or choose a time to start there. Open a chapter title to explore its evidence.','Ve el documental desde el principio o elige un minuto para empezar allí. Abre el título de un capítulo para consultar las fuentes.'):t('Watch a 21-second silent preview, then read the full story while we finish the film for YouTube.','Mira un avance de 21 segundos sin sonido y lee la historia completa mientras preparamos la película para YouTube.')
 page('watch',`<div class="film-watch">
   <div class="film-feature">
    ${player}
    <p class="fine">${id?label+' · <a href="'+yt(0)+'">'+t('Open on YouTube','Ver en YouTube')+' ↗</a>':awaiting}</p>
    <div class="film-actions">${transcriptLink}${id?`<a data-times="${lines.map(row=>row.t).join(',')}" id="read-now" href="${readURL(0)}" class="trace" hidden>${t('Read this moment','Leer este momento')}</a>`:''}</div>
   </div>
   <section class="film-guide" aria-labelledby="guide-title">
    <h2 id="guide-title">${t('Chapter guide','Guía de capítulos')}</h2>
    <p class="fine">${id?t('Pick a time to play the film.','Elige un minuto para reproducir la película.'):t('Times open the matching passage in the full transcript. Select a chapter title to read our notes.','Los tiempos abren el pasaje correspondiente de la transcripción completa. Elige un capítulo para leer nuestras notas.')}</p>
    <ol>${guide}</ol>
   </section>
  </div>${related(['faq','sources','action'])}`,{desc:watchDesc,eyebrow:'Maple Avenue · Dallas Urbanists'})

 const notes=new Map([
  [1013,t('We searched TxDOT data independently of the city and found seven crashes classified as suspected serious. The news report cited eight serious injuries. Slight differences in search criteria, such as how intersection crashes are filed, may explain the gap.','Consultamos los datos de TxDOT de forma independiente de la ciudad y encontramos siete choques con lesiones presuntamente graves. El reportaje citó ocho lesiones graves. Pequeñas diferencias de búsqueda, como la calle bajo la que se registra un choque en una intersección, podrían explicar la diferencia.')],
  [1652,t('With the rounded downtown distances, 84.4% of that drive is on other streets.','Con las distancias redondeadas de la ruta desde el centro, el 84.4% del trayecto se hace por otras calles.')]
 ])
 // Keep every existing spoken passage URL, including the sign-off. The subtitle
 // postscript is shared with Chapter 5 and has no assigned speakers.
 const credits=t('During the credits','Durante los créditos')
 const groups=chapterList.filter(c=>!['conclusion','credits'].includes(c.slug))
 groups.push({slug:'credits',title:credits,start:captions[0].t})
 const context=t('Read in context','Leer en contexto')
 const clear=t('Clear filters','Quitar filtros')
 const find=t('Find a passage','Buscar un pasaje')
 const download=`maple-avenue-${es?'es':'en'}.txt`
 const text=['Maple Avenue · Dallas Urbanists',draft]
 if(id)text.push('https://youtu.be/'+id)
 const rows=groups.map(({slug,start,title,number},i)=>{
  const next=groups[i+1]?.start??Infinity
  const pieces=lines.filter(r=>r.t>=start&&r.t<next)
  let previous={}
  text.push('',(number?number+' · ':'')+title,'')
  const body=pieces.map(({en,es:span,t:stamp,speaker,credit,end})=>{
   const sec=Math.floor(stamp)
   const [,route,src]=credit?[stamp,'worth-the-drive/#credits',null]:cues.findLast(([from])=>stamp>=from)
   const [chapter,anchor]=route.split('/#')
   const short=chapter==='pushback'&&chapters[3][7].length>0
   const dest=short&&!/^s[123]$/.test(anchor)?'':anchor
   const target=url(chapter)+(dest?'#'+dest:'')
   const topic=short?name(chapter):passageTopic(route,t)
   const spoken=escape(t(en,span))
   const timeLabel=time(sec)
   text.push(timeLabel+(speaker?'  '+speaker:'')+'\n'+t(en,span)+'\n')
   const repeat=previous.speaker===speaker
   const sameTopic=previous.target===target
   const sameSource=previous.src===src
   previous={speaker,target,src}
   const chapterLink=stamp===0?'':`<a class="cue-topic${sameTopic?' repeated':''}" href="${target}">${escape(topic)} →</a>`
   const cite=src===null?'':`<a class="cue-source${sameSource?' repeated':''}" href="${escape(sources[src][2])}" title="${escape(sources[src][Number(es)])}" aria-label="${t('Related source','Fuente relacionada')} · ${escape(sources[src][Number(es)])}">${t('Source','Fuente')} · ${escape(sources[src][Number(es)].split(' · ')[0])} ↗</a>`
   return `<article class="${credit?'credit-cue':'cue'}" id="t${sec}" data-time="${stamp}" data-until="${end}" data-speaker="${escape(speaker)}" data-chapter="${slug}">
    ${timeLink({id,t,time},stamp)}
    <div class="cue-body">
     ${speaker?`<strong class="speaker${repeat?' repeated':''}">${escape(speaker)}</strong>`:''}
     <p class="spoken">${spoken}</p>
     ${notes.has(sec)?`<aside class="notice"><strong>${t('Editor’s note','Nota de edición')}</strong>${notes.get(sec)}</aside>`:''}
     <div class="cuelinks">${chapterLink}${cite}<button class="in-context" type="button">${context}</button></div>
    </div>
    ${shareLink({t,time},stamp)}
   </article>`
  }).join('')
  return `<section class="film-group">
   <div class="group-title"><h2>${number?`<span class="num">${number}</span> `:''}${title}</h2>
    ${number?link(slug,t('Explore chapter','Explorar capítulo')):''}</div>${body}
   </section>`
 }).join('')
 writeText(download,text.join('\n').trimEnd()+'\n')
 const speakers=[...new Set(transcript.map(row=>row.speaker).filter(Boolean))].sort((a,b)=>a.localeCompare(b))
 const chapterLabel=t('Chapter','Capítulo')
 const speakerLabel=t('Speaker or outlet','Voz o medio')
 const quickNav=`<nav class="jump" aria-label="${t('Jump to a chapter','Ir a un capítulo')}">${groups.map(({start,title})=>`<a href="${readURL(start)}"><time>${time(start)}</time>${title}</a>`).join('')}</nav>`
 const readerDesc=id?t('Select a time to watch that part of the film. Use the link icon to share a passage.','Elige un minuto para ver esa parte de la película. Usa el ícono de enlace para compartir un pasaje.'):t('Search the transcript or select a chapter to start reading.','Busca en la transcripción o elige un capítulo para empezar a leer.')
 const playerTools=id?`<section class="reader-player" aria-label="${t('Film player','Reproductor')}">
    ${player}
    ${readerActions(t,id)}
   </section>`:''
 page('transcript',`<div class="film-reader">
  <aside class="film-tools">
   ${playerTools}
   <div id="find-passage" class="film-js film-filters">
    <h2>${find}</h2>
    ${search(find,t('Word, name or time (16:53)','Palabra, nombre o minuto (16:53)'))}
    <div class="film-selects">
     <label>${chapterLabel}<select id="which-chapter"><option value="">${t('All chapters','Todos los capítulos')}</option>${groups.map(({slug,title,number})=>`<option value="${slug}">${number?number+' · ':''}${title}</option>`).join('')}</select></label>
     <label>${speakerLabel}<select id="which-speaker"><option value="">${t('All voices','Todas las voces')}</option>${speakers.map(s=>`<option>${escape(s)}</option>`).join('')}</select></label>
    </div>
    <div class="filter-status"><span id="hit-count" role="status"></span><button data-clear>${clear}</button></div>
   </div>
   <noscript>${quickNav}</noscript>
   <div class="reader-links"><a href="/maple/data/${download}" download>${t('Download text','Descargar texto')} ↓</a>
   <details><summary>${t('Transcript notes','Notas de edición')}</summary><p>${draft}</p></details></div>
   ${id?'':link('',t('Watch the preview','Ver el avance'),'trace','#film')}
  </aside>
  <div class="film-passages">
   <div id="no-passages" hidden><h2>${t('No matching passages','No hay coincidencias')}</h2>
    <p>${t('Try a shorter phrase, a timestamp like 16:53 or a different speaker.','Prueba una frase más corta, un minuto como 16:53 u otra voz.')}</p>
    <button data-clear class="control">${clear}</button> ${link('sources')}</div>
   ${rows}
   <a class="film-top film-js" href="#find-passage">↑ ${find}</a>
  </div>
  <span class="copy-status" role="status"></span>
 </div>${related(['faq','sources','downloads'])}`,{desc:readerDesc})
}
