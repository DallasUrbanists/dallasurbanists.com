import {sources as resourceLinks} from './library.mjs'
// One record per exhibit. Both the chapter and the playback library use the same
// file, clock, caption, diagram and report links. The key is the scene ID in library.mjs.
const reports={
 lucas:['21595302',1,'11:32 p.m.','Maple near Lucas Drive, with two vehicles and the person crossing.','Maple cerca de Lucas Drive, con dos vehículos y la persona que cruzaba.'],
 kings:['21751799',1,'6:40 p.m.','Paths of the vehicle and the person crossing Maple at Kings Road.','Trayectorias del vehículo y de la persona que cruzaba Maple en Kings Road.'],
 turn:['16125984',2,'6:19 p.m.','The pickup turns left across the path of a person crossing Maple at Hawthorne.','La camioneta gira a la izquierda y cruza el paso de un peatón en Maple y Hawthorne.'],
 bus:['19940601',2,'12:43 p.m.','The motorcoach turns right at Hawthorne as a person crosses Maple.','El autobús gira a la derecha en Hawthorne mientras una persona cruza Maple.']
}
export function reconstructions({t,escape,videos,icon}){
 const records=new Map(videos.map(([slug,en,es,a,b])=>[slug,{title:t(en,es),copy:t(a,b)}]))
 const label=t('Police diagram','Diagrama policial')
 const diagramDir='/maple/media/diagrams/'
 const reportNote=`<p class="report-note">${t('Dallas Urbanists removed additional personal details from these redacted copies. Use the report number to','En Dallas Urbanists ocultamos más datos personales en estas copias ya censuradas. Usa el número de informe para')} <a href="${resourceLinks[79][2]}">${t('request a copy from TxDOT','solicitar una copia a TxDOT')} ↗</a>.</p>`
 const warning=t('These reconstructions depict fatal crashes. We used police reports and news footage to illustrate possible movements.','Estas reconstrucciones representan choques mortales. Usamos informes policiales y videos de noticias para ilustrar posibles movimientos.')
 function scene(key,library=false,view){
  const report=reports[key],{title,copy}=records.get(key)
  if(!report){
   const preview={four:'ambulance',three:'road-diet/ambulance-three'}[key]
   return `<p>${copy}</p><video controls playsinline preload="none" ${preview?`poster="/maple/media/${preview}.webp" `:''}aria-label="${escape(title)}" src="/maple/media/${key}.mp4"></video>`
  }
  const [number,pg,clock,a,b]=report
  const png=diagramDir+key+'.png',pdf=diagramDir+key+'.pdf'
  const action=t('Enlarge diagram','Ampliar diagrama')
  return `<div class="case-file" ${library?'':'id="'+key+'"'} data-reveal>
   <div class="case-header">${library?'':`<h3>${title}</h3>`}<time class="case-time">${clock}</time></div>
   <div class="case-grid">
    <figure>
     <video controls playsinline muted preload="none" aria-label="${escape(t('Reconstruction','Reconstrucción')+' · '+title)}" poster="/maple/media/course/${view?.poster||key}.webp" src="/maple/media/${view?.file||key+'.mp4'}"></video>
     <figcaption><b>${view?.label||(key==='lucas'?t('Continuous view','Toma continua'):t('Reconstruction','Reconstrucción'))}</b> · ${view?.caption||copy}</figcaption>
     ${view?`<div class="clip-cues" role="group" aria-label="${t('Play from','Reproducir desde')}" hidden>${view.cues.map(([sec,label,file])=>`<button type="button" data-seek="${sec}" ${file?`data-view="/maple/media/${file}"`:''}>${icon('play')}${label}</button>`).join('')}</div>`:''}
    </figure>
    <figure class="case-paper"><a href="${png}" class="case-image" data-diagram="${escape(title)}" aria-label="${action} · ${escape(title)}"><img loading="lazy" src="${png}" alt="${escape(t(a,b))}"><span>${icon('search')} ${action}</span></a>
    <figcaption>${label} · p. ${pg}<br><a class="case-pdf" href="${pdf}">${t('Crash report','Informe de choque')} #${number} (PDF)</a></figcaption></figure>
   </div>
  </div>`
 }
 const viewer=`<dialog class="diagram-viewer" aria-labelledby="diagram-title">
  <div class="diagram-controls"><h2 id="diagram-title">${label}</h2><button type="button" data-zoom aria-pressed="false">${t('Zoom','Ampliar')}</button><a data-original download>PNG ↓</a><form method="dialog"><button autofocus>${t('Close','Cerrar')} ×</button></form></div>
  <div class="diagram-pane" tabindex="0"><img alt=""></div>
 </dialog>`
 const playback=`<p class="notice">${warning}</p>${reportNote}${Array.from(records,([key,{title}])=>`${key==='four'?`<h2 id="ambulance">${t('Emergency access','Acceso de emergencias')}</h2>`:''}<details id="${key}" class="scene" name="maple-scene"><summary>${title}</summary>${scene(key,true)}</details>`).join('')}${viewer}`
 return {scene,playback,viewer,warning,reportNote,reports}
}
