import {readFileSync} from 'node:fs'
const sizes=JSON.parse(readFileSync(new URL('./worth-assets.json',import.meta.url),'utf8'))

// Order, descriptions and local assets for the photo sections of Part Five.
const images={
 hunt:['Angela Hunt, District 14','Angela Hunt, distrito 14'],
 medrano:['Pauline Medrano, District 2','Pauline Medrano, distrito 2'],
 g04:['Bike racks, street trees and parked cars along Greenville.','Bicicleteros, árboles y autos estacionados en Greenville.'],
 g07:['A market at the corner beside a storefront.','Un mercado en la esquina junto a un local.'],
 g05:['Tables along the sidewalk outside Alamo Club.','Mesas en la banqueta frente a Alamo Club.'],
 g06:['People crossing Greenville near the market tents.','Personas cruzando Greenville cerca de las carpas del mercado.'],
 market04:['Shoppers walk between vendors’ tents.','Los compradores recorren los puestos del mercado.'],
 market06:['Two vendors with their display of crystals.','Dos vendedores con su exhibición de cristales.'],
 market11:['A vendor displays terrariums under a canopy.','Un vendedor presenta terrarios bajo una carpa.'],
 market17:['A seller with a table of beeswax products.','Una vendedora con productos de cera de abeja.'],
 m201:['A “For Lease” sign on a chain-link fence on Maple.','Un letrero de alquiler en una cerca de malla en Maple.'],
 m208:['Boarded storefront with an old liquor store sign.','Local tapiado bajo el antiguo letrero de una licorería.'],
 m019:['Lit El Rey sign and decorative lamps beside the sidewalk.','Letrero iluminado de El Rey y faroles junto a la banqueta.'],
 m022:['La Torre de la Amistad and the bus shelter across Maple.','La Torre de la Amistad y la parada de autobús al otro lado de Maple.'],
 m023:['Looking along the sidewalk at El Rey after dark.','La banqueta junto a El Rey al anochecer.'],
 m024:['Decorative lighting along Maple near Hawthorne.','Alumbrado decorativo de Maple cerca de Hawthorne.'],
 m025:['El Rey Del Grill on the corner of Maple and Hawthorne.','El Rey Del Grill en la esquina de Maple y Hawthorne.'],
 m089:['A pedestrian crosses Maple at dusk between the bus stop and El Rey.','Una persona cruza Maple al atardecer entre la parada y El Rey.'],
 m101:['A bus passes the shelter across from El Rey.','Un autobús pasa por la parada frente a El Rey.'],
 m148:['The plaque at La Torre de la Amistad, dated June 7, 1987.','La placa de La Torre de la Amistad del 7 de junio de 1987.'],
 m179:['The yellow sign at El Rey says 10:30 a.m. to 5 p.m. Monday through Saturday, closed Sunday.','El letrero amarillo en El Rey anuncia un horario de lunes a sábado de 10:30 a. m. a 5 p. m., cerrado los domingos.'],
 council:['Dallas Council briefing, January 2012. Three photos of the changes to Greenville.','Sesión del Concejo de Dallas, enero de 2012. Tres fotos de los cambios en Greenville.'],
 retail:['1953 Special Census of Business, Table 4. Retail establishments in selected Dallas shopping areas.','Censo especial de negocios de 1953, tabla 4. Establecimientos minoristas en zonas comerciales de Dallas.'],
 model:['Historic Dallas, January–February 1986. A proposed tree-lined street with lights and seating on Maple.','Historic Dallas, enero y febrero de 1986. Propuesta para Maple con árboles, alumbrado y asientos.'],
 approval:['Council action 96-3862, December 11, 1996. An agreement with the Greater Dallas Hispanic Chamber of Commerce.','Acuerdo 96-3862 del Concejo con la Cámara de Comercio Hispana del Gran Dallas, 11 de diciembre de 1996.'],
 city1:['City memorandum for the Maple Avenue Project, May 26, 2009.','Memorando de la Ciudad para el proyecto de Maple Avenue, 26 de mayo de 2009.'],
 city13:['Signs covering shop windows.','Letreros cubren los escaparates.'],
 city14:['The same windows after the signs came down.','Los mismos escaparates una vez retirados los letreros.'],
 city15:['Litter along a brick building.','Basura junto a un edificio de ladrillo.'],
 city16:['The same building after cleanup.','El mismo edificio después de la limpieza.'],
 city19:['Graffiti on a red brick wall.','Grafiti en una pared de ladrillo rojo.'],
 city20:['The brick wall after graffiti removal.','La pared de ladrillo después de quitar el grafiti.'],
 city21:['A sign above the awning of a business.','Un letrero encima del toldo de un negocio.'],
 city22:['The changed signage at the same business.','Los nuevos letreros del mismo negocio.']
}
export function worthScenes({t,es,escape,sources},source,documents){
 const img=(key,large=true)=>{
  const [width,height]=sizes[key],alt=escape(t(...images[key])),url=`/maple/media/worth/${key}.webp`
  const tag=`<img loading="lazy" decoding="async" alt="${alt}" width="${width}" height="${height}" src="${url}">`
  return large?`<a href="${url}" data-wd-image class="wd-img" aria-label="${t('Enlarge','Ampliar')} · ${alt}">${tag}<span aria-hidden="true">⤢</span></a>`:tag
 }
 const gallery=(keys,caption,variant='')=>`<figure class="wd-photo ${variant}" data-album>
  <div class="wd-grid wd-grid-${keys.length}">${keys.map(k=>img(k)).join('')}</div><figcaption>${caption}</figcaption>
 </figure>`
 const dialog=`<dialog class="wd-view" aria-label="${t('Photos and documents','Fotos y documentos')}">
 <div class="wd-bar"><button data-back-photo aria-label="${t('Previous image','Imagen anterior')}">←</button><span data-index-photo></span><button data-next-photo aria-label="${t('Next image','Imagen siguiente')}">→</button>
 <button data-big aria-pressed="false">${t('Zoom','Ampliar')}</button><form method="dialog"><button autofocus>${t('Close','Cerrar')} ×</button></form></div>
 <div class="wd-pane" tabindex="0"><img alt=""></div><p aria-live="polite"></p></dialog>`
 const person=(key)=>`<div class="wd-face">${img(key,false)}<div><b>${key==='hunt'?'Angela Hunt':'Pauline Medrano'}</b><span>${t('District','Distrito')} ${key==='hunt'?'14':'2'}</span></div></div>`
 const portraits=`<figure class="wd-people" data-reveal>
  <div>${person('hunt')}${person('medrano')}</div>
  <figcaption>${t('Dallas City Council at the time of the Greenville project. Portraits from','Concejo de Dallas en tiempos del proyecto de Greenville. Retratos de')} ${source(57,t('Dallas Delivers · Winter/Spring 2009, pp. 5 and 17','Dallas Delivers · invierno y primavera de 2009, págs. 5 y 17'))}</figcaption>
 </figure>`
 const clock=`<figure class="wd-plate wd-clock" data-reveal>
  <h3>${t('How long does it take to go one tenth of a mile?','¿Cuánto toma recorrer una décima de milla?')}</h3>
  <p>${t('That’s 528 feet. The first two rows show how long the same distance takes at a steady speed. The last row is the trip Hexel timed.','Son 528 pies. Las primeras dos filas muestran cuánto se tarda a una velocidad constante. La última muestra el recorrido que cronometró Hexel.')}</p>
  ${[
   [t('Typical estimate','Velocidad típica estimada'),'20–25 mph',t('14–18 seconds','14–18 segundos'),3],
   [t('Slow traffic','Tráfico lento'),'3 mph',t('2 minutes','2 minutos'),20],
   [t('One car on Greenville','Un auto en Greenville'),t('Before parking','Antes de estacionarse'),t('Over 10 minutes','Más de 10 minutos'),100]
  ].map(([name,speed,value,w],i)=>`<div class="wd-timing" style="--i:${i}"><div><b>${name}</b><small>${speed}</small></div><div class="wd-track"><i style="width:${w}%"></i></div><strong>${value}</strong></div>`).join('')}
  <figcaption>${t('The 20–25 mph figure is an estimate. The 3 mph crawl and the timed trip are separate observations. The queue shown at 9:27 p.m. on November 21, 2026 illustrates the traffic. It does not document the full timed trip.','La cifra de 20 a 25 mph es una estimación. El avance a 3 mph y el trayecto cronometrado son observaciones distintas. La fila que se ve a las 9:27 p. m. del 21 de noviembre de 2026 ilustra el tráfico. No muestra todo el trayecto cronometrado.')} ${source(49,t('CNU · Street redesign','CNU · Rediseño de la calle'))}</figcaption>
 </figure>`
 const areas=[['Maple Avenue',71,73],['Highland Park Village',31,37],['Snider Plaza',55,68],['Knox–McKinney',55,68],['Oak Lawn / Cedar Springs',98,103],['Lovers Lane Miracle Mile',70,140]]
 const census=`<figure class="wd-plate wd-census" data-reveal data-album>
  <div class="wd-retail"><div><h3>${t('Retail establishments in 1953','Comercios minoristas en 1953')}</h3>
   <p>${t('The census counted stores between Oak Lawn and Inwood on Maple. Choose a year to compare the four areas in the film, then add two more to see how Maple ranked.','El censo contó los comercios de Maple entre Oak Lawn e Inwood. Elige un año para comparar las cuatro zonas de la película y añade dos más para ver en qué lugar queda Maple.')}</p>
   <div class="wd-switch" hidden><button data-year-wd aria-pressed="false">1948</button><button data-year-wd aria-pressed="true">1953</button>
    <label><input type="checkbox" data-more-retail> ${t('Add two larger districts','Añadir dos zonas más grandes')}</label></div>
   <div class="wd-bars">${areas.map(([name,old,n],i)=>`<div class="wd-retailer" style="--i:${i};--n:${n/80*100}%" data-retail="${old},${n}" ${i>3?'hidden':''}><b>${name}</b><div class="wd-track"><i></i></div><strong>${n}</strong></div>`).join('')}</div>
   <p class="wd-retail-note" aria-live="polite">${t('Maple had five more retailers than Snider Plaza and Knox–McKinney each.','Maple tenía cinco comercios más que Snider Plaza y cinco más que Knox–McKinney.')}</p>
  </div>${documents.table()}</div>
  <figcaption>${t('We selected these districts for comparison. Their sizes differ, and the count measures establishments, not revenue. Select the page to enlarge it.','Elegimos estas zonas para comparar. Tienen diferentes tamaños y las cifras cuentan establecimientos, no ingresos. Selecciona la página para ampliarla.')} ${source(53,t('U.S. Census Bureau · Table 4','Oficina del Censo · Tabla 4'))}</figcaption>
 </figure>`
 const timeline=`<figure class="wd-history" data-album data-reveal>
 <h3>${t('Four attempts to bring business back','Cuatro iniciativas para reactivar el comercio')}</h3>
 <p class="wd-hint">${t('Select an exhibit to read the original page.','Selecciona un documento para ampliar la página original.')}</p>
 <ol>${[
  [1983,null,t('Commercial study','Estudio comercial'),t('Dallas studied how to bring commercial activity back to Maple. The municipal archives list the work among the city’s revitalization plans.','Dallas estudió cómo reactivar el comercio en Maple. El archivo municipal incluye este trabajo entre los planes de revitalización.'),54,t('City archives','Archivo municipal')],
  [1986,'model',t('A street for walking','Una calle para caminar'),t('The proposed streetscape included trees, seating, lighting and wider sidewalks. The drawing shows the proposal.','La propuesta incluía árboles, asientos, alumbrado y banquetas más amplias. La ilustración muestra el diseño propuesto.'),55,'Historic Dallas · p. 6'],
  [1996,'approval',t('A Main Street program','Un programa de tipo Main Street'),t('The City Council authorized up to $50,000 for a 1997 agreement with the Greater Dallas Hispanic Chamber of Commerce.','El Concejo autorizó hasta $50,000 para un acuerdo de 1997 con la Cámara de Comercio Hispana del Gran Dallas.'),56,t('Council · Item 70','Concejo · Punto 70')],
  [2008,'city1',t('The Maple Avenue Project','El proyecto de Maple Avenue'),t('Pauline Medrano led an effort that reached about 200 businesses with bilingual letters. Inspections followed that December.','Pauline Medrano encabezó una iniciativa que envió cartas bilingües a unos 200 negocios. Las inspecciones comenzaron en diciembre.'),58,t('City report · 2009','Informe municipal · 2009')]
 ].map(([year,key,title,desc,id,link],i)=>`<li style="--i:${i}"><span>${year}</span>${key?img(key):''}<div><h4>${title}</h4><p>${desc}</p>${source(id,link)}</div></li>`).join('')}</ol></figure>`
 const pairs=[[13,t('Window signs','Letreros en ventanas')],[15,t('Litter','Basura')],[17,t('Fence','Cerca')],[19,t('Graffiti','Grafiti')],[21,t('Storefront sign','Rótulo comercial')]]
 const cleanup=`<figure class="wd-clean" data-album><h3>${t('What changed on the block?','¿Qué cambió en la cuadra?')}</h3>
 <p>${t('By March 2009, Dallas reported closing all 169 code cases. Choose an example to compare the City’s photos.','En marzo de 2009, Dallas informó que había resuelto los 169 casos de infracciones. Elige un ejemplo para comparar las fotos de la Ciudad.')}</p>
 <div class="wd-switch" hidden>${pairs.map(([,label],i)=>`<button data-pair="${i}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
 ${pairs.map(([n,label],i)=>`<div class="wd-pair" data-pair-view="${i}" aria-label="${label}">${documents.comparison(n,t('Before','Antes')+' · '+label)}${documents.comparison(n+1,t('After','Después')+' · '+label)}</div>`).join('')}
 <figcaption>${t('The photographs show changes at these addresses. The City counted resolved violations and did not track long-term retail sales in this report.','Las fotografías muestran cambios en estos lugares. La Ciudad registró las infracciones resueltas y no midió las ventas a largo plazo en este informe.')} ${source(58,t('May 2009 briefing · Original photographs','Informe de mayo de 2009 · Fotografías originales'))}</figcaption></figure>`
 const comparison=`<figure class="wd-plate wd-compare" data-reveal>
  <h3>${t('What did both avenues try?','¿Qué se intentó en las dos avenidas?')}</h3>
  <table><thead><tr><th scope="col">${t('Approach','Medida')}</th><th scope="col">Lower Greenville</th><th scope="col">Maple Ave</th></tr></thead>
  <tbody>${[t('Merchant outreach','Contacto con comerciantes'),t('Streetscape improvements','Mejoras en la calle'),t('Neighborhood cleanup','Limpieza del barrio'),t('Public safety efforts','Seguridad pública'),t('Road diet','Reducción de carriles')].map((title,i)=>`<tr style="--i:${i}"><th scope="row">${title}</th>${[true,i<4].map(yes=>`<td><span class="${yes?'':'wd-no'}">${yes?t('✓ Yes','✓ Sí'):t('× No','× No')}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
  <figcaption>${t('Our comparison at the time of filming. The scale and timing differed. Greenville narrowed to two through lanes on the rebuilt blocks. Dallas had proposed three lanes on Maple.','Nuestra comparación al filmar. La escala y las fechas fueron distintas. Greenville pasó a dos carriles de circulación en las cuadras reconstruidas. Dallas había propuesto tres carriles en Maple.')} ${source(49,'Greenville')} · ${source(25,'Maple')}</figcaption>
 </figure>`
 return {img,gallery,dialog,portraits,person,clock,census,timeline,cleanup,comparison}
}
