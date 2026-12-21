import {readFileSync} from 'node:fs'
import {rollMap} from './research-library/archive.mjs'
const records=JSON.parse(readFileSync(new URL('./plan-crashes.json',import.meta.url),'utf8'))
// City PDF coordinates are points from the upper left. The two original strips
// meet at the yellow turn-lane markings at Matchline A. Keep both at one scale.
const sheets=[
 {id:'a',left:471,top:68,w:7093,h:433,x:0,y:610},
 {id:'b',left:471,top:540,w:8845,h:710,x:7061,y:0}
]
const width=sheets[1].x+sheets[1].w
const locate=(part,x,y)=>[part.x+x-part.left,part.y+y-part.top]
const streets=[
 [['Oak Lawn Ave',860,299],['Shelby Ave',1333,390],['Reagan St',1760,393],['Throckmorton St',2230,385],['Knight St',2731,373],['Douglas Ave',3181,365],['Vagas St',3620,355],['Wycliff Ave',4028,346],['Hondo Ave',4492,340],['Arroyo Ave',4928,331],['Lucas Dr',5288,326],['Hawthorne Ave',5946,313],['Kings Rd',6560,304],['Denton Dr / Clara St',7415,232]],
 [['Maple Springs Blvd',705,1014],['Medical District Dr',1010,863],['Parkland Blvd',1549,853],['Dr. John W. Anderson Way',2004,846],['Hudnall St',2960,830],['Butler St',3233,823],['Inwood Rd',4805,791],['Stutz Dr',5800,773],['Bomar Ave',7267,744],['Manor Way',7503,738],['W Mockingbird Ln',8962,715]]
].flatMap((rows,i)=>rows.map(([name,x,y])=>[name,...locate(sheets[i],x,y)]))
// Anchor each group to a recognizable part of the plan. Adjacent and disputed
// records have their own symbols. These anchors identify areas, never lanes.
const anchors=[
 [['Oak Lawn Ave',843,390,1,'CRIS-18644418'],
  ['Knight St',2749,373,1,'CRIS-20099164'],
  ['Arroyo Ave',5030,238,-1,'CRIS-15610471'],
  ['Lucas Dr',5542,320,1,'FARS-2002-483332','FARS-2015-481273','CRIS-21595302'],
  ['Hawthorne Ave',5944,313,1,'FARS-2001-483252','CRIS-16125984','CRIS-19940601'],
  ['Hawthorne Ave · NW',6120,309,-1,'FARS-2014-482320'],
  ['Kings Rd',6595,304,-1,'FARS-2004-481897','CRIS-19185034','CRIS-21751799'],
  ['Clara St',7386,230,1,'FARS-2014-482087']],
 [['Hudnall St',2950,988,-1,'CRIS-18813906'],
  ['Stutz Dr',5797,776,1,'FARS-2003-481522'],
  ['W Mockingbird Ln',8991,715,-1,'FARS-2008-482490'],
  ['W Mockingbird Ln',8946,740,1,'FARS-2003-480583']]
].flatMap((sites,i)=>sites.map(([name,x,y,side,...ids])=>{
 const entries=ids.map(id=>records.find(row=>row.id===id))
 if(!entries.every(r=>r&&r.status===entries[0].status))throw Error('Review crash group '+name)
 return {name,position:locate(sheets[i],x,y),side,entries,status:entries[0].status}
}))
if(new Set(anchors.flatMap(g=>g.entries)).size!==records.length)throw Error('Unmapped crash record')

function images({t}){
 return sheets.map(({id,w,h,x,y})=>{
  const tiles=[]
  for(let dx=0;dx<w;dx+=1024){
   const length=Math.min(w-dx,1024)
   tiles.push(`<img loading="lazy" decoding="async" draggable="false" width="${length*2}" height="${h*2}" src="/maple/media/roll/${id}${dx/1024}.webp" alt="" style="width:${length/w*100}%">`)
  }
  return `<div class="roll-piece" style="--x:${x};--y:${y};--w:${w};--h:${h}" role="img" aria-label="${id==='a'?t('City plan from Oak Lawn past Clara Street to the bend at Matchline A','Plano municipal de Oak Lawn a la curva después de Clara Street, línea de unión A'):t('Continuation past Medical District and Inwood to West Mockingbird Lane','Continuación por Medical District e Inwood hasta West Mockingbird Lane')}">${tiles.join('')}</div>`
 }).join('')
}
function legend({t}){
 const keys=[
  [225,'Sidewalk or shared path','Banqueta o sendero compartido'],[315,'Bike lane','Ciclovía'],[407,'Raised bike lane','Ciclovía elevada'],[494,'Curb or median','Bordillo o camellón'],
  [1101,'Existing bus stop','Parada de autobús actual'],[878,'Pedestrian hybrid beacon','Semáforo híbrido peatonal'],[982,'Rapid flashing beacon','Baliza de destello rápido'],[773,'New traffic signal','Semáforo nuevo'],
  [589,'Signal equipment upgrade','Mejora del equipo del semáforo'],[676,'Signal timing change','Cambio de tiempos del semáforo'],[1225,'School zone','Zona escolar'],[1329,'New lighting','Alumbrado nuevo'],
  [38,'Existing curb','Bordillo existente'],[129,'Curb to be removed','Bordillo que se retiraría'],[1101,'Bus stop to be removed','Parada que se retiraría']
 ]
 const item=([pos,en,sp],i)=>`<li><i class="rk-icon${i===14?' rk-removed':''}" style="background-position:center ${15-pos/3}px" aria-hidden="true"></i>${t(en,sp)}</li>`
 return `<div class="roll-key">
  <ul>${keys.slice(0,4).map(item).join('')}</ul>
  <details><summary>${t('City symbols and signs','Símbolos y señales de la Ciudad')}</summary><ul>${keys.map(item).slice(4).join('')}</ul></details>
 </div>`
}
function documents({sources,t,escape}){
 const presentation=sources[78][2]
 const pdf=i=>sources[i][2].split('#')[0]
 const links=[[pdf(26),t('Meeting boards','Paneles de la reunión')],[pdf(27),t('City FAQ','Preguntas frecuentes')],[presentation,t('Presentation','Presentación')],[pdf(25),t('Original roll map','Plano original')]]
 return `<div id="city-docs" class="roll-docs">
  <b>${t('City of Dallas · 2024 PDFs','Ciudad de Dallas · PDF de 2024')}</b>
  ${links.map(([href,label])=>`<a href="${escape(href)}" target="_blank" rel="noopener">${label} ↗</a>`).join('')}
  <a href="${rollMap.path}" download>${t('Download archived map','Descargar plano archivado')} · ${(rollMap.bytes/1e6).toFixed(1)} MB ↓</a>
 </div>`
}
export function rollPlan(ctx){
 const {es,t,escape}=ctx
 const date=new Intl.DateTimeFormat(es?'es-US':'en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 const status={maple:t('On Maple','En Maple'),nearby:t('Nearby','En los alrededores'),possible:t('Unconfirmed intersection','Cruce sin confirmar')}
 const label=site=>site.name+' · '+status[site.status]+' · '+(site.entries.length>1?site.entries.length+t(' crashes',' choques'):site.entries[0].date.slice(0,4))
 const pin=({status,position:[x,y],side,entries},i)=>`<button class="roll-pin rp-${status}" data-site="${i}" style="--x:${x};--y:${y};--side:${side}" aria-controls="roll-records" aria-pressed="false" aria-label="${label(anchors[i])}"><span>${status==='possible'?'?':entries.length}</span></button>`
 const record=({date:day,id,en,es:spanish,link,fars})=>{
  const source=fars?t('Annual FARS data · ZIP','Datos anuales de FARS · ZIP'):t('Crash report · PDF','Informe policial · PDF')
  return `<li data-incident="${id}"><b>${date.format(new Date(day))}</b> ${escape(t(en,spanish))}
   <small>${fars?`${t('Federal case','Caso federal')} ${fars} · `:''}<a href="${escape(link)}">${source} ↗</a></small></li>`
 }
 const entry=(site,i)=>`<div data-group="${i}"><h4>${label(site)}</h4><ul>${site.entries.map(record).join('')}</ul></div>`
 const select=`<select aria-label="${t('Jump to a street','Ir a una calle')}" data-street>${streets.map(([name,x,y])=>`<option value="${x}" data-y="${y}">${name}</option>`).join('')}</select>`
 const prev=t('Previous street','Calle anterior'),next=t('Next street','Siguiente calle')
 return `<figure class="rd-plan" id="roll-map" data-roll lang="${es?'es':'en'}">
 <h3>${t('Maple Avenue from Oak Lawn to Mockingbird','Maple Avenue de Oak Lawn a Mockingbird')}</h3>
 <p class="roll-guide">${t('Drag the plan sideways or choose a cross street. Select a numbered marker to read about the crashes in that area.','Desliza el plano de lado a lado o elige una calle transversal. Selecciona un marcador numerado para leer sobre los choques en esa zona.')}</p>
 <div class="roll-box">
  <div class="roll-tools" hidden>
   <div class="roll-streets"><button data-back aria-label="${prev}" title="${prev}">←</button>${select}<button data-next aria-label="${next}" title="${next}">→</button></div>
   <div class="roll-zoom"><button data-minus aria-label="${t('Zoom out','Alejar')}">−</button><button data-home title="${t('Reset zoom','Restablecer escala')}">100%</button><button data-plus aria-label="${t('Zoom in','Acercar')}">+</button></div>
   <label><input type="checkbox" checked data-show>${t('Fatal crashes','Choques mortales')}</label>
  </div>
  <div class="roll-frame">
  <div class="roll-scroll" role="region" aria-label="${t('Maple Avenue plan. Arrow keys to pan, Home and End for the two ends.','Plano de Maple Avenue. Usa las flechas para moverte e Inicio y Fin para llegar a los extremos.')}" tabindex="0">
   <div class="roll-world" style="--length:${width}">
    ${images(ctx)}
    <div class="roll-seam">${t('Matchline A','Unión A')}</div>
    <div class="roll-pins" hidden>${anchors.map(pin).join('')}</div>
   </div>
  </div>
  <svg class="roll-north" viewBox="0 0 46 46" role="img" aria-label="${t('North points down and right','El norte queda abajo a la derecha')}"><circle cx="23" cy="23" r="22" fill="#fffef9" stroke="#171815"/><path d="M27 27L9 19L16 16L19 9Z" fill="#171815"/><text x="26" y="37" font-size="12" font-weight="bold" fill="#171815">N</text></svg>
  </div>
  <div class="roll-scale" hidden>
   <span>Oak Lawn</span><div><input data-position type="range" min="0" max="10000" value="0" aria-label="${t('Position along Maple Avenue','Posición en Maple Avenue')}"></div><span>Mockingbird</span>
  </div>
  <div class="roll-crashes">
   <div class="roll-filter">
    <span class="rp-maple"><i>1</i>${t('On Maple','En Maple')}</span>
    <span class="rp-nearby"><i>1</i>${t('Nearby','Cerca')}</span>
    <span class="rp-possible"><i>?</i>${t('Unconfirmed','Sin confirmar')}</span>
    <select data-incident-menu hidden aria-label="${t('Find a fatal crash','Buscar un choque mortal')}">
     <option value="">${t('Find a fatal crash…','Buscar un choque mortal…')}</option>
     ${anchors.map((g,i)=>`<option value="${i}">${label(g)}</option>`).join('')}
    </select>
   </div>
   <div id="roll-records" aria-live="polite">
    <button hidden data-clear aria-label="${t('Close crash details','Cerrar detalles')}">×</button>
    ${anchors.map(entry).join('')}
   </div>
   <p class="roll-explain">${t('Numbers count crashes, not deaths. We found 14 fatal crashes on Maple, three nearby and one that may have been at Mockingbird. Markers show approximate areas.','Los números indican choques, no víctimas. Encontramos 14 choques mortales en Maple, tres cerca y uno que pudo ocurrir en el cruce con Mockingbird. Las ubicaciones son aproximadas.')}</p>
  </div>
  ${legend(ctx)}
 </div>
 <figcaption><b>${t('City of Dallas · Preliminary proposal, April 2024.','Ciudad de Dallas · Propuesta preliminar, abril de 2024.')}</b>
 ${t('We joined the two sections at Matchline A. The colors and street symbols are the City’s. Dallas Urbanists added the crash markers using federal and Texas records from January 2001 through November 14, 2026. This update includes the November crash at Kings and excludes a driveway crash west of Maple on Mockingbird.','Unimos las dos secciones en la línea A. Los colores y símbolos viales son de la Ciudad. Dallas Urbanists agregó los marcadores con registros federales y de Texas de enero de 2001 al 14 de noviembre de 2026. Esta actualización incluye el choque de noviembre en Kings y excluye uno en una entrada de vehículos en Mockingbird al oeste de Maple.')}</figcaption>
 ${documents(ctx)}
 </figure>`
}
