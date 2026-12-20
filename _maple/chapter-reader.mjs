// Keep section links, search entries and time-coded passages in the same order.
export function chapterReader({chapters,transcript,sources,t,es,escape,time,base},number,stops){
 const [slug,start]=chapters[number-1], end=chapters[number]?.[1]??Infinity
 const rows=transcript.filter(row=>row.t>=start&&row.t<end)
 let at=0, lastSpeaker
 // Cut at a film cue, not a row number. Revised captions flow through automatically.
 function through(next=end){
  let out=''
  while(at<rows.length && rows[at].t<next){
   const row=rows[at++], stamp=Math.floor(row.t)
   const speaker=row.speaker!==lastSpeaker?`<strong class="voice">${escape(row.speaker)}</strong>`:''
   lastSpeaker=row.speaker
   out+=`<p id="t${stamp}" class="passage"><a href="#t${stamp}" aria-label="${t('Link to','Enlace a')} ${time(stamp)}"><time datetime="PT${stamp}S">${time(stamp)}</time></a><span>${speaker}<span class="spoken">${escape(t(row.en,row.es))}</span></span></p>`
  }
  return out
 }
 const source=(i,label)=>`<a href="${escape(sources[i][2])}">${escape(label||sources[i][Number(es)])} ↗</a>`
 const index=stops.map(([id,sec,name,desc])=>['page',desc,base+slug+'/#'+id,name+' '+time(sec)])
 const nav=`<nav class="course-nav" data-number="${number}" aria-label="${t('In Chapter '+number,'En el capítulo '+number)}">${stops.map(([id,,name])=>`<a href="#${id}">${name}</a>`).join('')}</nav>`
 return {nav,index,through,source,slug}
}
