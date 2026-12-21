// FilmCraft Part Five, 2007 counts, street sections, reported changes.
// Dimensions follow the two published CNU sections. Both total 76 feet.
const paths = '/maple/media/greenville-change/'
const sections = [
  [['walk',8],['park',16],['lane',11,'↓'],['lane',11,'↓'],['lane',11,'↑'],['lane',11,'↑'],['walk',8]],
  [['walk',20],['park',10],['lane',11,'↓'],['lane',11,'↑'],['park',10],['walk',14]]
]

export function greenvilleChange({t,es,escape,sources}) {
  const lang = es ? 'es' : 'en'
  const link = (id,text)=>`<a href="${escape(sources[id][2])}" hreflang="en">${text}</a>`
  const adv = link(48,t('Advocate · Night and Day (2014)','Advocate · Night and Day (2014)'))
  const pps = link(51,t('Project for Public Spaces (2020)','Project for Public Spaces (2020)'))
  const cnu = link(49,'Congress for the New Urbanism (2017)')
  const phase = [t('Before','Antes'),t('After','Después')]
  const renderPhoto = (file,width,height,alt) => `<img loading="lazy" decoding="async" width="${width}" height="${height}" src="${paths}${file}" alt="${escape(alt)}">`
  const before = `<figure class="gc gc-count" lang="${lang}" aria-labelledby="gc-count-title">
    <div class="gc-count-main">
      ${renderPhoto('day-night.jpg',640,330,t('A paired daytime and nighttime view of Greenville Avenue from a rooftop.','Dos vistas de Greenville Avenue desde una azotea, de día y de noche.'))}
      <div class="gc-count-body">
        <strong class="gc-heading" id="gc-count-title">${t('Police reports in 2007','Reportes policiales de 2007')}</strong>
        <span class="gc-boundary">Mockingbird Ln ${t('to','a')} Ross Ave</span>
        <dl><div><dt>${t('Violent crimes','Delitos violentos')}</dt><dd>98</dd></div>
        <div><dt>${t('Nonviolent crimes','Delitos no violentos')}</dt><dd>1,077</dd></div></dl>
      </div>
    </div>
    <figcaption class="gc-credit">${t('The counts cover a longer stretch of Greenville than the street redesign. Danny Fulgencio’s day and night photographs appeared in the same 2014 article.','Los datos abarcan un tramo de Greenville más largo que el de la remodelación. Las fotos de día y de noche de Danny Fulgencio aparecieron en el mismo artículo de 2014.')} ${adv}</figcaption>
  </figure>`

  const areas = [
    ['lane',t('Travel lanes','Carriles'),t('44 → 22 ft','44 → 22 pies'),t('Each lane stayed 11 feet wide. The design went from two lanes in each direction to one.','Cada carril conservó sus 11 pies de ancho. Se pasó de dos carriles por sentido a uno.')],
    ['walk',t('Sidewalks','Banquetas'),t('16 → 34 ft','16 → 34 pies'),t('The two sidewalks were 8 feet each. They grew to 20 and 14 feet, making room for trees.','Las banquetas medían 8 pies cada una. Se ampliaron a 20 y 14 pies, con espacio para árboles.')],
    ['park',t('Parking','Estacionamiento'),t('16 → 20 ft','16 → 20 pies'),t('One 16-foot parking strip became two 10-foot strips, one on each side. These widths do not tell us how many cars can park.','Una franja de 16 pies se convirtió en dos de 10 pies, una por lado. Esas medidas no indican cuántos autos caben.')]
  ]
  const description = [
    t('Two 8-foot sidewalks, one 16-foot parking strip and four 11-foot travel lanes.','Dos banquetas de 8 pies, una franja de estacionamiento de 16 pies y cuatro carriles de 11 pies.'),
    t('Sidewalks of 20 and 14 feet, two 10-foot parking strips and two 11-foot travel lanes.','Banquetas de 20 y 14 pies, dos franjas de estacionamiento de 10 pies y dos carriles de 11 pies.')
  ]
  const road = (segments,i)=>`<div class="gc-section" role="img" aria-label="${phase[i]}. ${description[i]}">
    <b>${phase[i]}</b><div class="gc-bands" aria-hidden="true">
    ${segments.map(([type,feet,arrow])=>`<span class="gc-${type}" data-band="${type}" style="flex:${feet}">${arrow || (type==='park'?'P':'')}</span>`).join('')}</div></div>`

  const after = `<figure class="gc gc-change" lang="${lang}" data-gc-change aria-labelledby="gc-change-title">
    <strong class="gc-heading" id="gc-change-title">${t('Greenville, from four lanes to two','Greenville, de cuatro a dos carriles')}</strong>
    <p class="gc-tip" hidden>${t('Drag the yellow divider or choose a view. Compare the cars parked at an angle with the parallel spaces along the new sidewalks.','Arrastra la línea amarilla o elige una vista. Compara los autos estacionados en diagonal con los espacios en paralelo junto a las nuevas banquetas.')}</p>
    <div class="gc-buttons" role="group" aria-label="${t('Street photo view','Vista de la calle')}" hidden>
      ${[phase[0],t('Compare','Comparar'),phase[1]].map((name,i)=>`<button type="button" data-gc-view="${[100,50,0][i]}" aria-pressed="${i===1}">${name}</button>`).join('')}
    </div>
    <div class="gc-images">
      <div class="gc-original">${renderPhoto('greenville-before.jpg',1200,900,t('Four traffic lanes on Greenville with angled parking in front of storefronts.','Cuatro carriles en Greenville con estacionamiento en diagonal frente a las tiendas.'))}<span>${phase[0]}</span></div>
      <div class="gc-rebuilt">${renderPhoto('greenville-after.jpg',1880,1200,t('A narrower two-lane street with curb extensions, street trees and parallel parking.','Calle más angosta con dos carriles, banquetas extendidas en los cruces, árboles y estacionamiento en paralelo.'))}<span>${phase[1]}</span></div>
      <div class="gc-divider" aria-hidden="true" hidden><b>↔</b></div>
      <input type="range" aria-label="${t('How much of the earlier photo to show','Cuánto mostrar de la foto anterior')}" min="0" max="100" step="1" value="50" hidden>
    </div>
    <div class="gc-plan">
      <strong class="gc-heading">${t('Where did the extra 22 feet go?','¿Cómo se usaron los 22 pies que quedaron libres?')}</strong>
      <p>${t('In these 76-foot street sections, sidewalks gained 18 feet and parking gained 4.','En estos perfiles de 76 pies de ancho, las banquetas ganaron 18 pies y el estacionamiento ganó 4.')}</p>
      ${sections.map(road).join('')}
      <p class="gc-tip" hidden>${t('Choose a use to highlight its total width on both sides of the street.','Elige un uso para resaltar el ancho total que ocupa a ambos lados de la calle.')}</p>
      <div class="gc-area-buttons" role="group" aria-label="${t('Compare total widths','Comparar anchos totales')}" hidden>
        ${areas.map(([id,label,value],i)=>`<button type="button" data-area="${id}" aria-pressed="${i===0}"><i class="gc-${id}" aria-hidden="true"></i>${label}<b>${value}</b></button>`).join('')}
      </div>
      <div aria-live="polite" aria-atomic="true">${areas.map(([id,,,note])=>`<p class="gc-explain" data-explain="${id}">${note}</p>`).join('')}</div>
    </div>
    <figcaption>
      <details name="maple-content"><summary>${t('See the original cross sections','Ver los perfiles originales')}</summary>
        ${description.map((desc,i)=>`<strong>${phase[i]}</strong>${renderPhoto(i?'section-after.png':'section-before.png',1200,i?803:655,desc)}`).join('')}
      </details>
      <p class="gc-credit">${t('Work began in 2011 and continued in phases. These drawings show one street layout. The photo viewpoints differ slightly. Photographs and dimensions from','Las obras empezaron en 2011 y continuaron por etapas. Los perfiles muestran un ejemplo del diseño. Las fotos se tomaron desde ángulos ligeramente diferentes. Fotografías y medidas de')} ${cnu}.</p>
    </figcaption>
  </figure>`

  const measures = [
    [t('All crime','Total de delitos'),80,t('About 80%','Alrededor del 80 %'),
      t('Project for Public Spaces summarizes the drop in the broader area. The case study does not give a precise boundary for that figure.','Project for Public Spaces resume la caída en la zona más amplia. Su estudio de caso no precisa los límites del área para esa cifra.'),pps],
    [t('Violent crime','Delitos violentos'),90,t('Nearly 90%','Casi el 90 %'),
      t('The Advocate reported a decline of nearly 90% from 2007 to 2013. Police had recorded 98 violent crimes in 2007 between Mockingbird and Ross.','Según el Advocate, los delitos violentos bajaron casi un 90 % entre 2007 y 2013. En 2007, la policía había registrado 98 entre Mockingbird y Ross.'),adv],
    [t('Nonviolent crime','Delitos no violentos'),80,t('Nearly 80%','Casi el 80 %'),
      t('The Advocate reported a decline of nearly 80% from 2007 to 2013. The 2007 count was 1,077 nonviolent crimes along that broader stretch.','Según el Advocate, los delitos no violentos bajaron casi un 80 % entre 2007 y 2013. En 2007 se registraron 1,077 en ese tramo más amplio.'),adv]
  ]
  const crime = `<figure class="gc gc-crime" data-gc-crime lang="${lang}" aria-labelledby="gc-crime-title">
    <strong class="gc-heading" id="gc-crime-title">${t('Reported declines in crime on Lower Greenville','Descenso de los delitos reportados en Lower Greenville')}</strong>
    <p class="gc-tip" hidden>${t('Select a bar to see where the estimate came from. Longer bars show a larger percentage decline.','Elige una barra para conocer la fuente. Una barra más larga indica una mayor reducción porcentual.')}</p>
    <div class="gc-measures">
      ${measures.map(([label,n,estimate],i)=>`<button type="button" disabled data-measure="${i}" aria-pressed="${i===0}">
        <span>${label}</span><b>${estimate}</b><i aria-hidden="true"><span style="width:${n}%"></span></i>
      </button>`).join('')}
      <div class="gc-axis" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
    </div>
    <div class="gc-responses" aria-live="polite" aria-atomic="true">
      ${measures.map(([,,,note,source],i)=>`<p data-answer="${i}">${note} ${source}</p>`).join('')}
    </div>
    <figcaption class="gc-credit">${t('These are rounded figures from two accounts. The street work overlapped with new rules for late-night businesses and changes in policing. We can’t separate the effect of removing lanes.','Son cifras redondeadas de dos fuentes. Las obras coincidieron con nuevas reglas para los negocios nocturnos y cambios en la vigilancia policial. No podemos aislar el efecto de quitar carriles.')}</figcaption>
  </figure>`

  const development = `<figure class="gc gc-development" lang="${lang}" aria-labelledby="gc-development-title">
    <div class="gc-stat">
      <strong>+212%</strong>
      <span id="gc-development-title">${t('Increase in development reported by Project for Public Spaces','Aumento del desarrollo según Project for Public Spaces')}</span>
    </div>
    <div class="gc-pair">
      ${renderPhoto('development.jpg',1030,687,t('Greenville in 2008, above, and 2018, below. The later view shows a patio with umbrellas, trees and parked cars.','Greenville en 2008, arriba, y 2018, abajo. En la segunda vista se ven una terraza con sombrillas, árboles y autos estacionados.'))}
      <span>2008</span><span>2018</span>
    </div>
    <figcaption>
      <p class="gc-credit">${t('Google Street View images via','Imágenes de Google Street View publicadas por')} ${pps}.</p>
      <p>${t('The case study doesn’t define “development,” give a starting value or draw a boundary for the calculation. The dates label the photos. We can’t use the 212% figure to estimate sales or predict what would happen on Maple.','El estudio no define «desarrollo», no da una cifra inicial ni delimita el área del cálculo. Las fechas corresponden a las imágenes. El 212 % no permite estimar las ventas ni predecir qué pasaría en Maple.')}</p>
    </figcaption>
  </figure>`
  return {before,after,crime,development}
}
