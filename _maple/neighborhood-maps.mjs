import {sources as resourceLinks} from './library.mjs'
import fs from 'node:fs'
// Coordinates are local to Maple and Hawthorne, NAD83 / UTM 14N.
// See the 041–051 map guide. One projection registers the photos, paths and pins.
const read=file=>JSON.parse(fs.readFileSync(new URL(file,import.meta.url),'utf8'))
const A={...read('public/data/map.json'),...read('neighborhood-data.json')}
const dir='/maple/media/neighborhood/'
const sum=A.cross.reduce((n,c)=>n+c[1],0)
const busiest=A.cross.map(row=>row[1]).sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0)
const r=Math.round,fmt=n=>n.toLocaleString('en-US')
const path=lines=>lines.map(points=>'M'+points.map(q=>q.join(' ')).join('L')).join('')
export function camera(w,h,x,y,k,angle=0){
 const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180)
 const point=([u,v])=>[r(x+k*(u*c+v*s)),r(y+k*(u*s-v*c))]
 const lines=all=>path(all.map(a=>a.map(point)))
 const rot=angle+Math.atan2(A.north[0],A.north[1])*180/Math.PI
 const compass=`<g transform="translate(${w-51} 52)" class="nc-north"><circle r="36" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><text y="-17" font-size="15">N</text><path transform="translate(0 6) rotate(${rot.toFixed(2)})" d="M0-20 11 15 0 9 -11 15Z"/></g>`
 const label=(p,text,tilt=0,size=21)=>`<text class="nc-road" font-size="${size}" transform="translate(${point(p).join(' ')}) rotate(${tilt})">${text}</text>`
 function roadLabel(name,target,short=name){
  const rows=name==='Maple Ave'?A.maple:name==='Medical District Dr'?A.med:A.names[name]
  let best=Infinity,pos
  for(const row of rows)for(let i=1;i<row.length;i++){
   const [a,b]=point(row[i-1]),[u,v]=point(row[i]),dx=u-a,dy=v-b
   const t=Math.max(0,Math.min(1,((target[0]-a)*dx+(target[1]-b)*dy)/(dx*dx+dy*dy)))
   const xx=a+t*dx,yy=b+t*dy,d=Math.hypot(xx-target[0],yy-target[1])
   if(d<best){best=d;pos=[xx,yy,Math.atan2(dy,dx)*180/Math.PI]}
  }
  const [xx,yy,tilt]=pos
  return `<text transform="translate(${r(xx)} ${r(yy)}) rotate(${r((tilt+270)%180-90)})" class="nc-road" font-size="19">${short}</text>`
 }
 const frame=(title,contents,kind='')=>`<svg xmlns="http://www.w3.org/2000/svg" class="nc-map ${kind}" viewBox="0 0 ${w} ${h}" aria-label="${title}" role="group"><title>${title}</title>${contents}${compass}</svg>`
 function aerial(photo='area'){
  const side=(photo==='area'?10400:2400)*k
  const road=lines(A.maple)
  return `<image href="${dir}${photo}.webp" transform="translate(${x} ${y}) rotate(${angle})" x="${-side/2}" y="${-side/2}" width="${side}" height="${side}"/>
   <rect width="${w}" height="${h}" fill="var(--route-label)" opacity=".36"/>
   <path d="${road}" stroke="var(--ink)" stroke-width="11" fill="none"/><path d="${road}" stroke="var(--route-maple)" stroke-width="7" fill="none"/>`
 }
 return {point,lines,frame,label,roadLabel,aerial}
}

export function neighborhoodMaps({t,es,escape,icon,sources}){
 const site=(n,label)=>`<a href="${escape(sources[n][2])}">${label}</a>`
 const credit=`<small class="nc-credit">${site(33,t('Imagery','Imágenes'))} © Esri, Vantor, Earthstar Geographics &amp; GIS community · ${t('Retrieved Dec. 18, 2026','Consulta del 18 dic 2026')} · © ${site(32,'OpenStreetMap')}</small>`
 const scroll=(svg,name,init=0.5)=>`<div class="nc-scroll" tabindex="0" role="region" aria-label="${name}" data-center="${init}">${svg}</div>`
 const player=(name,max,prefix)=>`<div class="nc-player" hidden>
  <button type="button" data-play>${t('Play','Reproducir')}</button>
  <input type="range" min="0" step="1" max="${max}" value="${max}" aria-label="${name}">
  <output>${prefix}</output>
 </div>`
 function crossings(){
  const cam=camera(1200,410,435,225,.27,134)
  // Clip the city's street network to the crossing map's frame.
  const subset=lines=>cam.lines(lines.filter(row=>row.some(p=>{
   const [x,y]=cam.point(p)
   return x>=-80&&x<=1280&&y>=-100&&y<=510
  })))
  const road=cam.lines(A.maple)
  const group=A.cross.map(([name,n,x,y],i)=>{
   const [px,py]=cam.point([x,y]),top=i%2===0
   const dx=[-12,-12,-13,0,-4,-12,-14,0,1,3,10,3][i],by=top?106:292
   const text=name.split('–'),accessible=name+', '+n+' '+t('crossings','cruces')
   return `<g class="nc-count" data-idx="${i}" style="--order:${i}" role="button" tabindex="0" aria-pressed="${i===3}" aria-label="${accessible}">
    <path d="M${px} ${py}L${px+dx} ${by}" stroke-width="2.5" stroke="var(--ink)"/>
    <circle cx="${px}" cy="${py}" r="6" fill="var(--gold)" stroke="var(--ink)" stroke-width="3"/>
    <circle class="nc-ring" cx="${px}" cy="${py}" r="18" stroke-width="5" fill="none"/>
    <g transform="translate(${px+dx} ${by})"><rect x="-45" y="-27" width="90" height="54" rx="4"/>
    <text class="nc-number" y="10">${n}${i===4?'*':''}</text>
    ${text.map((line,j)=>`<text y="${(top?-43-22*(text.length-1):56)+22*j}" class="nc-name">${escape(line)}</text>`).join('')}</g>
   </g>`
  }).join('')
  const title=t('Crossings on Maple from Oak Lawn to Mockingbird','Cruces de Maple desde Oak Lawn hasta Mockingbird')
  const svg=cam.frame(title,`<path fill="var(--map-park)" d="${subset(A.parks)}"/><g fill="none"><path stroke="var(--map-local)" stroke-width="1.7" d="${subset(A.roads)}"/><path stroke="var(--map-major)" stroke-width="3.1" d="${subset(A.major)}"/>
    <path d="${road}" stroke="var(--ink)" stroke-width="13"/><path d="${road}" stroke="var(--gold)" stroke-width="8"/></g>
    ${cam.roadLabel('Maple Ave',[311,223])}
    ${cam.roadLabel('Oak Lawn Ave',[85,301])}${cam.roadLabel('Mockingbird Ln',[1139,173])}
    ${group}`,'nc-crossing-svg')
  const details=A.cross.map(([name,n],i)=>`<span data-detail="${i}" ${i!==3?'hidden':''}><b>${escape(name)} · ${n}${i===4?'*':''}</b> ${i===4?t('Weekend','Fin de semana'):t('Weekday','Entre semana')} · ${(100*n/sum).toFixed(1)}% ${t('of crossings counted','del total de cruces')}</span>`).join('')
  return `<figure class="nc-cross" data-reveal>
    <div class="nc-topline"><strong>${fmt(sum)}</strong> ${t('crossings on foot or by bike at 12 unprotected locations','cruces a pie o en bici en 12 puntos sin protección')}</div>
    <p class="nc-instruction">${t('Choose a number to compare crossings along Maple. Hawthorne had the highest count.','Selecciona una cifra para comparar los cruces de Maple. Hawthorne tuvo el conteo más alto.')}</p>
    ${scroll(svg,title,.38)}
    <div class="nc-selection" hidden><button type="button" data-shift="-1" aria-label="${t('Previous crossing','Cruce anterior')}">←</button><div aria-live="polite">${details}</div><button type="button" data-shift="1" aria-label="${t('Next crossing','Siguiente cruce')}">→</button></div>
    <figcaption><b>${t('Hawthorne, Clara and Parkland Blvd','Hawthorne, Clara y Parkland Blvd')}</b> ${t('together accounted for','sumaron')} ${fmt(busiest)} ${t('crossings','cruces')} (${(100*busiest/sum).toFixed(1)}%).<br><b>${t('* Clara was counted on a weekend.','* El conteo de Clara fue en fin de semana.')}</b> ${t('Dallas counted the other 11 locations on weekdays. The 1,700 in the film rounds this sum. The 12 counts don’t measure an average day across the whole corridor. One person can cross more than once.','Dallas contó los otros 11 puntos entre semana. La película redondea la suma a 1,700. Los 12 conteos no miden el promedio diario de todo el corredor. Una persona puede cruzar varias veces.')}</figcaption>
    <small class="nc-credit"><a href="${escape(sources[26][2].split('#')[0])}#page=2">${t('City of Dallas · July 2024, board 1','Ciudad de Dallas · Julio de 2024, panel 1')} ↗</a> · <a href="/maple/data/map-crossings.csv" download>${t('12 counts (CSV)','12 conteos (CSV)')}</a> · © ${site(32,'OpenStreetMap')}</small>
  </figure>`
 }
 function hawthorne(){
  const cam=camera(1200,675,582.5,348.75,.76875,48)
  const title=t('Hawthorne Avenue from Production Drive to Cedar Springs Road','Hawthorne Avenue de Production Drive a Cedar Springs Road')
  const points=[
   [5,256,284,'Cedar Branch'],[15,411,921,t('Medrano Elementary','Primaria Medrano')],
   [0,539,375,t('Single-family homes','Casas unifamiliares')],[1,577,765,t('Homes','Viviendas')],
   [9,844,840,'El Rey Del Grill'],[10,761,286,'Ojeda’s'],[11,1175,300,'Ana’s Restaurant'],[12,1165,825,'Maria Luna Park'],
   [8,1515,937,'2909 Lucas'],[7,1530,270,'Westside Condos'],[6,1738,380,'The Dylan']
  ]
  const calls=points.map(([id,x,y,label],i)=>{
   const [a,b]=cam.point(A.pins[id].slice(2)),cx=r(x*.625),cy=r(y*.625),h=Math.max(0,Math.min(Math.abs(cx-a),Math.abs(cy-b)-25)),xx=a+h*Math.sign(cx-a),yy=b+h*Math.sign(cy-b)
   const width=Math.max(96,label.length*10.3+27)
   const leader=`M${a} ${b}L${xx} ${yy}V${cy}H${cx}`
   return `<g data-arrive="${[4,4,28,28,49,49,49,49,89,95,95][i]}"><path class="nc-leader" d="${leader}"/><path class="nc-thin" d="${leader}"/><circle cx="${a}" cy="${b}" r="6" fill="var(--gold)" stroke="var(--ink)" stroke-width="2"/>
    <rect x="${cx-width/2}" y="${cy-19}" width="${width}" height="38" rx="4" fill="var(--ink)"/><text x="${cx}" y="${cy+7}" class="nc-tag">${label}</text></g>`
  }).join('')
  const road=cam.lines(A.haw)
  const svg=cam.frame(title,`${cam.aerial('hawthorne')}
   <path d="${road}" stroke="var(--ink)" stroke-width="13" fill="none"/><path d="${road}" stroke="var(--panel)" stroke-width="8" fill="none"/>
   <path d="${cam.lines([[A.haw[0].at(-1),A.haw[1][0]]])}" stroke="var(--white)" stroke-dasharray="5 6" stroke-width="4" fill="none"/>
   <path data-route d="${cam.lines([A.haw.flat()])}" fill="none"/>
   ${cam.label([-240,-257],'Hawthorne Ave',1)}${cam.label([-161,152],'Maple Ave',-88)}
   ${calls}
   <g data-walker visibility="hidden"><circle r="22" stroke="var(--ink)" stroke-width="2.5" fill="var(--gold)"/><circle cx="1" cy="-12" r="3.5"/><path d="M0-7 -3 2 -9 13 M-3 2 4 6 6 13 M-9 0 0-6 9 1" fill="none" stroke="var(--ink)" stroke-width="3.5" stroke-linecap="round"/></g>
   <text x="30" y="635" text-anchor="start" class="nc-end">Production Dr</text><text x="1170" y="635" text-anchor="end" class="nc-end">Cedar Springs Rd</text>`,'nc-haw')
  return `<figure class="nc-walkthrough" data-motion-map="haw">
    <p class="nc-instruction">${t('Press Play or move the walker along Hawthorne. The labels show places on both sides of Maple.','Pulsa Reproducir o mueve al peatón por Hawthorne. Los rótulos muestran lugares a ambos lados de Maple.')}</p>
    ${scroll(svg,title)}
    ${player(t('Position along Hawthorne','Posición en Hawthorne'),100,'100%')}
    <figcaption>${t('From Production Drive to Cedar Springs Road, we’ve marked examples of housing, the school, restaurants and the park. The film’s three-quarter-mile description is approximate. The dashed line connects the two sections of Hawthorne.','De Production Drive a Cedar Springs Road marcamos ejemplos de viviendas, la escuela, restaurantes y el parque. Los tres cuartos de milla que menciona la película son aproximados. La línea punteada une los dos tramos de Hawthorne.')}</figcaption>
    ${credit}
  </figure>`
 }
 function rangeMap(){
  const cam=camera(800,654,400,325,.245)
  const title=t('A 15-minute walk from Maple and Hawthorne','Una caminata de 15 minutos desde Maple y Hawthorne')
  const [x,y]=cam.point(A.start)
  const svg=cam.frame(title,`${cam.aerial()}
   <path class="nc-footprint" fill="var(--walk-boundary)" fill-opacity=".42" d="${cam.lines(A.w15)}"/>
   <g transform="translate(400 325) scale(.245)" stroke="var(--walk-highlight)" fill="none" stroke-width="6" stroke-linecap="round">
    ${Array.from({length:15},(_,i)=>`<use href="${dir}walk.svg#minute${i+1}" data-minute="${i+1}"/>`).join('')}
   </g>
   ${cam.roadLabel('Maple Ave',[220,165])}${cam.roadLabel('Hawthorne Ave',[531,196])}
   ${cam.roadLabel('Inwood Rd',[92,174])}${cam.roadLabel('Cedar Springs Rd',[490,110])}
   ${cam.roadLabel('Medical District Dr',[170,447])}${cam.roadLabel('Oak Lawn Ave',[666,461])}
   <g transform="translate(${x} ${y})"><circle r="11" fill="var(--route-maple)" stroke="var(--white)" stroke-width="4"/><path d="M0 12L0 45" stroke="var(--white)" stroke-width="2"/><rect x="-99" y="45" width="198" height="39" rx="5" fill="var(--ink)"/><text y="71" class="nc-tag">Maria Luna Park</text></g>`)
  const horizon=`<a href="${resourceLinks[82][2]}">HorizonMapper ↗</a>`
  const downtown=`<a href="${resourceLinks[83][2]}">Downtown Dallas, Inc. ↗</a>`
  return `<div class="nc-paired">
   <figure data-motion-map="range">
    <p class="nc-instruction">${t('Start at the park corner. Move the slider to see how far the paths reach at about 3 mph.','Empieza en la esquina del parque. Mueve el control para ver hasta dónde llegan los caminos a unas 3 mph.')}</p>
    ${scroll(svg,title)}
    ${player(t('Minutes on foot','Minutos a pie'),15,'15 min')}
    <figcaption>${t('In 15 minutes you can cover roughly three-quarters of a mile along the connected paths. The green area shows the full 15-minute population estimate. A missing ramp or a long wait to cross can cut a walk short.','En 15 minutos son unos tres cuartos de milla. Las líneas siguen caminos conectados. A los 15 minutos, el área verde muestra dónde contamos a los residentes. La falta de una rampa o una espera larga en un cruce puede acortar la caminata.')}</figcaption>
    ${credit}
   </figure>
   <aside class="nc-estimates" data-reveal>
    <h3>${t('How many neighbors?','¿Cuántos vecinos?')}</h3>
    <p><strong>17,000+</strong>${t('residents within a 15-minute walk of the park corner','habitantes a 15 minutos a pie de la esquina del parque')}</p>
    <small>${horizon} · ${t('2020 population grid','Datos de población de 2020')}</small>
    <p><strong>16,000+</strong>${t('residents across downtown Dallas','habitantes en todo el centro de Dallas')}</p>
    <small>${downtown}</small>
    <p class="nc-limit">${t('Our two walking-area estimates were 17,452 and 17,371. Both support “over 17,000.” Downtown’s figure is a lower bound from a different source. The film’s comparison gives a sense of scale. We can’t establish an exact gap of 1,000 residents.','Las dos estimaciones de población a 15 minutos fueron 17,452 y 17,371. Ambas superan los 17,000. La cifra del centro es un mínimo de otra fuente. La comparación da una idea de la escala, pero no podemos confirmar una diferencia exacta de 1,000 habitantes.')}</p>
   </aside>
  </div>`
 }
 const districtInfo=[
  [t('Oak Lawn','Oak Lawn'),'var(--district-sky)',t('The blue line follows Dallas zoning district PD 193. The pink line approximates the Oak Lawn outline shown on Google Maps. The intersection of Maple and Hawthorne falls inside the zoning district and outside the pink outline.','La línea azul sigue el distrito de zonificación PD 193 de Dallas. La rosa aproxima el contorno de Oak Lawn en Google Maps. El cruce de Maple y Hawthorne queda dentro del distrito y fuera del contorno rosa.'),resourceLinks[84][2],'Dallas GIS · PD 193'],
  [t('Medical District','Distrito Médico'),'var(--district-marigold)',t('The city uses this boundary to finance improvements in the Southwestern Medical District. It covers part of the neighborhood along Maple.','La ciudad usa este límite para financiar mejoras en el Distrito Médico del Suroeste. Abarca una parte del barrio a lo largo de Maple.'),resourceLinks[85][2],'Dallas GIS · TIF 10'],
  ['Maple Lawn','var(--district-orange)',t('Maple Lawn was the name we heard most often. We drew this approximate area from short walks along the corridor, between Harry Hines, W Mockingbird, Lemmon and Oak Lawn. Residents may draw it differently.','Maple Lawn fue el nombre que más escuchamos. Trazamos esta zona aproximada a partir de caminatas cortas por el corredor, entre Harry Hines, W Mockingbird, Lemmon y Oak Lawn. Los vecinos pueden definirla de otra manera.')]
 ]
 function boundaries(){
  const cam=camera(930,660,426,373,.143)
  const title=t('Three ways to draw the neighborhood','Tres formas de delimitar el barrio')
  const area=(lines,color,alpha,thick)=>`<path d="${cam.lines(lines)}Z" fill="${color}" fill-opacity="${alpha}" stroke="${color}" stroke-width="${thick}"/>`
  const svg=cam.frame(title,`${cam.aerial()}
   <g data-shape="0">${area(A.PD,'var(--district-sky)',.23,3)}${area([A.google],'var(--district-pink)',.18,4)}</g>
   <g data-shape="1" style="display:none">${area(A.TIF,'var(--district-marigold)',.41,3)}</g>
   <g data-shape="2" style="display:none">${area(A.ML,'var(--map-annotation)',.30,2)}<text x="318" y="189" class="nc-lawn">Maple Lawn</text></g>
   ${cam.roadLabel('Maple Ave',[540,466])}${cam.roadLabel('Inwood Rd',[204,236])}
   ${cam.roadLabel('Lemmon Ave',[615,126])}${cam.roadLabel('Harry Hines Blvd',[287,426])}
   ${cam.roadLabel('Oak Lawn Ave',[668,343])}${cam.roadLabel('Mockingbird Ln',[143,143],'W Mockingbird Ln')}
   <circle cx="426" cy="373" r="8" fill="var(--gold)" stroke="var(--ink)" stroke-width="3"/>`)
  return `<figure class="nc-district">
   <p class="nc-instruction">${t('Choose an outline. Keep your eye on the yellow dot at Maple and Hawthorne.','Elige un límite. Sigue el punto amarillo en Maple y Hawthorne.')}</p>
   <div class="nc-paired">
    ${scroll(svg,title)}
    <div><div class="nc-buttons" hidden>${districtInfo.map(([name,color],i)=>`<button type="button" data-area="${i}" aria-pressed="${!i}" style="--swatch:${color}">${name}</button>`).join('')}</div>
    <div aria-live="polite">${districtInfo.map(([name,color,detail,url,source],i)=>`<div data-boundary="${i}"><h3>${name}</h3>
     ${i===0?`<div class="nc-legend"><span>PD 193</span><span>${t('Google Maps · approximate','Google Maps · aproximado')}</span></div>`:''}
     <p>${detail}</p>${url?`<a href="${url}">${source} ↗</a>`:''}</div>`).join('')}</div>
    </div>
   </div>
   <figcaption>${t('Zoning and financing districts serve different purposes. Neither fixes the name or boundaries of a neighborhood. The film simplifies the outlines and omits internal exclusions.','Los distritos de zonificación y financiamiento cumplen funciones distintas. Ninguno define el nombre ni los límites de un barrio. La película simplifica los contornos y omite las exclusiones interiores.')}</figcaption>
   ${credit}
  </figure>`
 }
 const groups=[
  ['school','var(--blue)',t('Schools','Escuelas'),t('Four public schools share three campuses. Obadiah Knight and the Montessori Academy at Onésimo Hernández are both at 5555 Maple.','Cuatro escuelas públicas comparten tres planteles. Obadiah Knight y la Academia Montessori en Onésimo Hernández están en 5555 Maple.')],
  ['food','var(--errand-food)',t('Food & drink','Comida y bebida'),t('These are examples from our inventory of restaurants, cafés and bars. Records span several years. Some places may have changed.','Estos restaurantes, cafés y bares son ejemplos de nuestro inventario. Los datos abarcan varios años. Algunos lugares pueden haber cambiado.')],
  ['grocery','var(--errand-grocery)',t('Groceries','Supermercados'),t('Three full-service supermarkets serve the area. Find the two Kroger stores and El Rio Grande.','Hay tres supermercados de servicio completo. Ubica los dos Kroger y El Rio Grande.')],
  ['park','var(--map-connector)',t('Parks','Parques'),t('Maria Luna Park sits at the corner where our 15-minute walk began. Two more parks appear in the film.','En la esquina del parque Maria Luna empezó la caminata de 15 minutos. La película muestra otros dos parques.')],
  ['other','var(--errand-other)',t('Other errands','Otros mandados'),t('A pharmacy, banks and neighborhood markets are among the other everyday destinations.','Una farmacia, bancos y mercados locales son otros destinos cotidianos.')],
  ['score','var(--gold)','Walk Score®',t('Both addresses were rated “Very Walkable.” Walk Score says most errands here can be done on foot. These ratings describe individual addresses, not the condition of every crossing.','Las dos direcciones recibieron la calificación «Muy caminable». Según Walk Score, la mayoría de los mandados se pueden hacer a pie. Las calificaciones son por dirección y no evalúan cada cruce.')]
 ]
 function destinations(){
  const cam=camera(820,690,452,445,.16,-5)
  const title=t('Destinations in Maple Lawn','Destinos en Maple Lawn')
  const places=groups.map(([key])=>{
   if(key==='score')return A.score.map(([x,y],i)=>[i?'5522 Maple Ave':'2502 Hawthorne Ave',x,y])
   if(key==='school')return A.schools
   return A.pins.filter(([,kind,,,scene])=>kind===key&&(scene===8||key==='park')).map(([name,,x,y])=>[name==='Kroger'?'Kroger · Maple Ave':name,x,y])
  })
  const pins=places.map((group,i)=>`<g data-pins="${i}" ${i?'style="display:none"':''}>${group.map(([name,x,y],j)=>{
   const [u,v]=cam.point([x,y])
   return `<g transform="translate(${u} ${v})" data-pin="${j}" aria-label="${escape(name)}" role="button" tabindex="0">
    <title>${escape(name)}</title>${i===5?`<path d="M0 -16V-44" stroke="var(--white)" stroke-width="3"/><rect x="-30" y="-77" width="60" height="40" rx="5" fill="var(--ink)"/><text y="-47" font-size="30" fill="var(--white)">${j?74:82}</text>`:''}<circle r="19" fill="transparent" class="nc-halo"/><circle r="${i===1?8:12}" fill="${groups[i][1]}" stroke="var(--white)" stroke-width="2.5"/>
   </g>`
  }).join('')}</g>`).join('')
  const svg=cam.frame(title,`${cam.aerial()}
   <path d="${cam.lines(A.ML)}Z" fill="var(--map-annotation)" fill-opacity=".30" stroke="var(--map-annotation)" stroke-width="2"/>
   ${cam.roadLabel('Maple Ave',[244,238])}${cam.roadLabel('Lemmon Ave',[568,148])}${cam.roadLabel('Oak Lawn Ave',[658,398])}
   ${pins}`)
  return `<figure class="nc-places">
   <p class="nc-instruction">${t('Choose a category. Select a dot or a place name to find it on the map.','Elige una categoría. Selecciona un punto o un nombre para ubicarlo en el mapa.')}</p>
   <div class="nc-buttons" hidden>${groups.map(([,color,label],i)=>`<button type="button" style="--swatch:${color}" data-group="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
   <div class="nc-paired">
    ${scroll(svg,title)}
    <div>${groups.map(([,color,label,description],i)=>`<div data-places="${i}">
      <h3>${label}</h3><p>${description}</p>
      <label>${t('Find a place','Busca un lugar')}<select data-picker>${places[i].map(([name],j)=>`<option value="${j}">${escape(name)}</option>`).join('')}</select></label>
      <p class="nc-selected" aria-live="polite">${escape(places[i][0][0])}</p>
     </div>`).join('')}</div>
   </div>
   <figcaption>${t('These are the places shown in the film. We marked approximate locations, including one dot for the two schools at 5555 Maple.','Son los lugares que aparecen en la película. Los tres cuartos de milla que menciona la película son aproximados. La línea punteada une los dos tramos de Hawthorne. Un solo punto representa las dos escuelas de 5555 Maple.')}</figcaption>
   ${credit}
  </figure>`
 }
 function scores(){
  const scores=['2502 Hawthorne Ave','5522 Maple Ave'].map((address,i)=>{
   const rating=i?74:82,url=i?'5522-maple-ave-dallas-tx-75235':'2502-hawthorne-ave-dallas-tx-75219'
   return `<a href="https://www.walkscore.com/score/${url}"><img width="83" height="83" src="${dir}${rating}.svg" alt="${rating}/100"><span><strong>${address} ↗</strong> ${t('Very Walkable','Muy caminable')}</span></a>`
  }).join('')
  return `<aside class="nc-scores"><div><h3>Walk Score®</h3><p>${t('Both addresses were rated “Very Walkable” in the film. A score describes what’s nearby at that address. It doesn’t measure how often people walk.','Las dos direcciones se calificaron como «Muy caminables» en la película. El puntaje refleja lo que hay cerca de cada dirección. No mide con qué frecuencia camina la gente.')}</p></div>${scores}</aside>`
 }
 return {crossings,hawthorne,rangeMap,boundaries,destinations,scores}
}
