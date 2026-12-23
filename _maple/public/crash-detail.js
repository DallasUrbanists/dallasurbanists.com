import {stories,cases,reports,scenes} from './crash-stories.js'

const media='/maple/media/'
const folder=media+'crash-history/'
const tx='https://www.txdot.gov/data-maps/crash-reports-records.html'

export function detailView(api){
 const {one,act,t,es,h,short,locationName,when,severity,scope,hide,fmt}=api
 const dialog=one('.ch-dialog'),body=one('.ch-content'),back=one('[data-act=back]'),copy=one('[data-act=copy]')
 const link=(url,text)=>`<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(text)} ↗</a>`
 const bullet=(r)=>`<i data-sev="${r.sev}"></i>`
 const list=items=>`<ul>${items.map(([label,url])=>'<li>'+link(url,label)+'</li>').join('')}</ul>`
 const fields=pairs=>`<dl>${pairs.filter(([,v])=>v!==null&&v!==undefined&&v!=='').map(([label,value])=>`<div><dt>${h(label)}</dt><dd>${h(value)}</dd></div>`).join('')}</dl>`
 const role={Driver:'Conductor',Pedestrian:'Peatón',Passenger:'Pasajero',Motorcyclist:'Motociclista'}
 const labels={
  number:t('Unit number','Número de unidad'),occupants:t('People reported','Personas registradas'),base:t('Road base','Base de la vía'),bridge:t('Bridge','Puente'),
  nearest:t('Nearest named junction','Cruce más cercano'),endpoint:t('Closest endpoint','Extremo más cercano'),
  distance:t('Distance to Maple centerline (ft)','Distancia al eje de Maple (pies)'),junctionDistance:t('Distance to junction (ft)','Distancia al cruce (pies)'),endDistance:t('Distance to endpoint (ft)','Distancia al extremo (pies)'),
  street:t('Street','Calle'),block:t('Number','Número'),cross:t('Cross street','Calle transversal'),
  junction:t('Intersection relation','Relación con el cruce'),at:t('At intersection','En el cruce'),road:t('Roadway relation','Lugar en la vía'),
  light:t('Lighting','Iluminación'),weather:t('Weather','Clima'),limit:t('Speed limit (mph)','Límite de velocidad (mph)'),
  school:t('Active school zone','Zona escolar activa'),factors:t('Reported factors','Factores reportados'),
  codes:t('Factor codes','Códigos de factores'),participants:t('People and injuries','Personas y lesiones'),hitRun:t('Hit and run','Fuga'),
  unit:t('Road user','Usuario vial'),type:t('Vehicle type','Tipo de vehículo'),make:t('Make','Marca'),model:t('Model','Modelo'),year:t('Year','Año'),
  direction:t('Direction','Dirección'),involved:t('Involved','Involucrado'),factor:t('Reported factor','Factor reportado')
 }
 const codes=obj=>Object.entries(obj||{}).map(([k,v])=>[labels[k]||k,v])
 const sources={
  original_export:t('Original Texas export','Exportación original de Texas'),screened_maple_primary:t('Primary street screening','Revisión de la calle principal'),
  independent_audit:t('Cross-street review','Revisión de cruces'),fatality_review:t('Fatal crash review','Revisión de muertes'),
  polygon_candidates:t('Area search','Búsqueda por zona'),historical_fars:t('Historical FARS','FARS histórico'),
  film:t('Original film map','Mapa del documental'),primary:t('Maple as primary street','Maple como calle principal'),
  december:t('December 2026 search','Búsqueda de diciembre de 2026'),study:t('58-month injury study','Estudio de lesiones de 58 meses')
 }
 function records(r){
  const series=[...(r.source||[]),...['december','primary','film','study'].filter(k=>r[k])].map(k=>sources[k]).join(' · ')
  const raw=r.url&&!r.url.includes('cbsnews')?r.url:'https://cris.dot.state.tx.us/public/Query/app/home'
  return `<h3>${t('Record details','Datos del registro')}</h3>
   ${fields([[t('Crash ID','ID del choque'),r.id],[t('Police case','Caso policial'),r.case],['FARS',r.fars],[t('Location review','Ubicación'),scope(r)],
    [t('Coordinates','Coordenadas'),r.coords?.join(', ')||t('No reliable point for this record','Sin coordenadas fiables')],
    [t('People killed','Fallecidos'),r.killed],...(r.person||[]).map(([type,age])=>[t('Person who died','Persona fallecida'),(es?role[type]:type)+(age!=null?', '+age+t(' years old',' años'):'')]),
    [t('People injured','Lesionados'),r.injured],[t('Suspected serious','Posibles lesiones graves'),r.serious],[t('Suspected minor','Posibles lesiones leves'),r.minor],[t('Possible injury','Posibles lesiones'),r.possible],
    [t('Collections','Colecciones'),series]])}
    <p class="ch-note">${t('Fields below retain the wording in the source records. Missing fields are omitted. Reported factors are not findings of fault.','Los campos siguientes conservan el texto original en inglés. Omitimos los campos ausentes. Los factores reportados no determinan la responsabilidad.')}</p>
    ${fields([[t('First harmful event','Primer evento dañino'),r.event],[t('Collision type','Tipo de colisión'),r.collision],...codes(r.facts),
     [t('Research notes','Notas de investigación'),r.narrative],[t('Location evidence','Evidencia de ubicación'),r.evidence],
     [t('Area screening','Selección por zona'),r.screening],[t('Earlier location review','Revisión anterior'),r.reason],[t('December review','Revisión de diciembre'),r.december]])}
    ${r.federal?'<details><summary>'+t('Federal record codes','Códigos del registro federal')+'</summary>'+fields(Object.entries(r.federal))+'</details>':''}
    ${(r.vehicles||[]).map((v,i)=>`<h4>${t('Unit','Unidad')} ${h(v.number||i+1)}</h4>${fields(codes(v))}`).join('')}
    <p>${link(raw,raw.endsWith('.zip')?'NHTSA FARS (ZIP)':raw.includes('nhtsa')?'NHTSA FARS (JSON)':'TxDOT CRIS')} · ${link(tx,t('Request a police report','Solicitar un informe policial'))}</p>`
 }
 function memorial(s){
  return `<div class="ch-person"><figure><img src="${folder}${s.photo}.jpg" alt="${h(s.name)}"><figcaption>${h(s.credit)}</figcaption></figure>
   <div><b>${s.age} ${t('years old','años')}</b><p>${h(s.copy[+es])}</p>${list(s.links.map(([en,sp,url])=>[t(en,sp),url]))}</div></div>`
 }
 function diagram(r){
  const key=reports[r.id],excerpt=key===true,url=excerpt?folder+r.id:media+'diagrams/'+key
  const title=t('Police diagram','Diagrama policial')
  return `<h3>${title}</h3><a href="${url}.png" target="_blank" rel="noopener"><img class="ch-diagram" src="${url}.png" alt="${title} · ${r.id}">${t('Enlarge diagram','Ampliar diagrama')} ↗</a>
   <p>${excerpt?t('These excerpts show the location, diagram and investigator’s account. We omitted personal details.','Estos extractos muestran el lugar, el diagrama y el relato policial. Omitimos datos personales.'):t('We removed personal information from this copy.','Eliminamos datos personales de esta copia.')}</p>
   <div class="ch-tools"><a class="ch-read" aria-haspopup="dialog" href="${url}.pdf" data-chapter-pdf data-document="${t('Police report','Informe policial')} · ${r.id}" data-total="${['lucas','kings'].includes(key)?3:2}" data-page-number="1" data-images="${folder}${excerpt?r.id:key}" data-pdf="${url}.pdf">${t('Read here','Leer aquí')}</a>
   ${link(url+'.pdf',excerpt?t('Police report excerpts (PDF)','Extractos del informe (PDF)'):t('Redacted police report (PDF)','Informe con datos ocultos (PDF)'))}</div>`
 }
 function playback(r){
  const key=scenes[r.id],shared=!!r.replay,clip=key==='insert'||shared
  const contact=shared?(r.replay[0]-1)/30:0
  const start=shared?contact-1.1:42.8,end=shared?contact+1:56.4
  const src=clip?folder+'vehicle-study.mp4#t='+start+','+end:media+key+'.mp4'
  const extras=key==='hudnall'?[[t('Two views and slow motion','Dos vistas y cámara lenta'),folder+'hudnall-review.mp4']]:
   key==='lucas'?[[t('Other camera angles','Otros ángulos'),media+'course/lucas-angles.mp4'],[t('Visibility study','Estudio de visibilidad'),media+'course/hazards.mp4']]:[]
  return `<h3>${shared?t('Shared reconstruction','Reconstrucción conjunta'):t('Animated reconstruction','Reconstrucción animada')}</h3>
   <p>${t('This illustration depicts a crash and may be upsetting. Movements and speeds are approximate.','Esta ilustración muestra un choque y puede causar malestar. Los movimientos y velocidades son aproximados.')}</p>
   ${shared?'<p>'+t('Several crashes appear together. The yellow ring marks this record at the estimated moment of contact.','Aparecen varios choques a la vez. El círculo amarillo identifica este caso en el momento estimado del impacto.')+'</p>':''}
   <div class="ch-video ${clip?'ch-vertical':''}"><video playsinline controls preload="${clip?'metadata':'none'}" aria-label="${h(locationName(r))}" src="${src}"></video>
   ${shared?`<span hidden style="left:${r.replay[1]}%;top:${r.replay[2]}%"></span>`:''}</div>
   ${clip?`<div class="ch-tools"><button data-rewind>${t('Play this scene','Reproducir esta escena')}</button>${shared?'<button data-still>'+t('Pause at contact','Pausar en el impacto')+'</button>':''}</div>`:''}
   ${list(extras)}
   ${shared?'<details><summary>'+t('How we illustrated this record','Cómo ilustramos este caso')+'</summary><p>'+t('The notes below distinguish records from staging choices. The connecting paths, timing and camera are illustrative.','Las notas originales en inglés distinguen los registros de las decisiones de animación. Las trayectorias, el ritmo y la cámara son ilustrativos.')+'</p><p>'+h(r.sequence)+'</p>'+r.staging.map(m=>'<p>'+h(m)+'</p>').join('')+'</details>':''}`
 }
 function wire(r){
  // The shared viewer delegates all subsequent document clicks to the page.
  if(one('[data-chapter-pdf]'))import('./chapter-docs.js')
  const replay=one('[data-rewind]')
  if(!replay)return
  const movie=one('.ch-video video'),ring=one('.ch-video span')
  const [a,b]=movie.src.split('#t=')[1].split(',').map(Number)
  const frame=r.replay?(r.replay[0]-1)/30:0
  function tick(){
   if(ring)ring.hidden=Math.abs(movie.currentTime-frame)>.36
   if(!movie.paused&&movie.currentTime>=b)movie.pause()
  }
  movie.ontimeupdate=movie.onseeked=tick
  movie.onplay=()=>{if(movie.currentTime<a-.05||movie.currentTime>=b-.05)movie.currentTime=a}
  replay.onclick=()=>{movie.currentTime=a;movie.play().catch(()=>{})}
  if(ring)one('[data-still]').onclick=()=>{movie.pause();movie.currentTime=frame;tick()}
 }
 let previous,returnHash='',active
 function show(markup,hash){
  hide()
  if(!dialog.open)returnHash=location.hash.startsWith('#case-')?'':location.hash
  history.replaceState(history.state,'',location.pathname+location.search+(hash||returnHash))
  body.innerHTML=markup
  one('#ch-notice').textContent=''
  copy.hidden=!hash
  back.hidden=!hash||!previous
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  one('#ch-title').focus({preventScroll:true})
 }
 function open(r,fromGroup=false){
  if(!fromGroup)previous=null
  active=r
  const s=stories[r.id],news=r.news
  show(`<h2 id="ch-title" tabindex="-1">${h(s?.name||locationName(r))}</h2>
   ${s?memorial(s):''}
   <div class="ch-summary"><b>${bullet(r)}${severity(r)}</b> · ${when(r)}${s?' · '+h(locationName(r)):''}</div>
   ${cases[r.id]?'<p>'+h(cases[r.id][+es])+'</p>':''}
   ${news.length?'<h3>'+t('News and related sources','Noticias y fuentes relacionadas')+'</h3>'+list(news):''}
   ${reports[r.id]?diagram(r):''}
   ${r.replay||scenes[r.id]?playback(r):''}
   ${records(r)}`,'#case-'+r.id)
  wire(r)
 }
 function group(rows,zoom){
  const y=dialog.open?previous?.y||0:0
  previous={rows,zoom,y}
  show(`<h2 id="ch-title" tabindex="-1">${fmt(rows.length)} ${t('crashes','choques')}</h2>
   <button data-zoom>${t('Zoom in here','Acercar aquí')}</button>
   <div class="ch-choices">${rows.map(r=>`<button data-id="${r.id}">${bullet(r)}<span>${h(short(r))}${stories[r.id]?'<b>'+h(stories[r.id].short)+'</b>':''}</span></button>`).join('')}</div>`)
  dialog.scrollTop=y
  one('[data-zoom]').onclick=()=>{dialog.close();zoom()}
  one('.ch-choices').onclick=e=>{
   const btn=e.target.closest('[data-id]')
   if(btn){previous.y=dialog.scrollTop;open(rows.find(r=>r.id===btn.dataset.id),true)}
  }
 }
 act('back',()=>group(previous.rows,previous.zoom))
 act('close',()=>dialog.close())
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0&&(e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right||e.clientY<dialog.getBoundingClientRect().top||e.clientY>dialog.getBoundingClientRect().bottom))dialog.close()}
 dialog.onclose=()=>{
  if(dialog.open)return
  body.replaceChildren();previous=null
  if(location.hash==='#case-'+active?.id)history.replaceState(history.state,'',location.pathname+location.search+returnHash)
  hide()
 }
 act('copy',async()=>{
  try{await navigator.clipboard.writeText(location.href);one('#ch-notice').textContent=t('Copied','Copiado')}
  catch{window.prompt(t('Copy link','Copiar enlace'),location.href)}
 })
 return {open,group}
}
