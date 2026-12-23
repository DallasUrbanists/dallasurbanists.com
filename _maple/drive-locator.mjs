import {sources as resourceLinks} from './library.mjs'
import {readFileSync} from 'node:fs'

// Same north-up map5.py projection as the Chapter 5 artwork and /compare/.
// The city centerlines remain readable even if the detailed basemap fails.
const {maple,greenville,city}=JSON.parse(readFileSync(new URL('./public/data/locator.json',import.meta.url),'utf8'))
const line=pts=>'M'+pts.map(p=>p.join(',')).join(' ')
const route=(pts,color)=>`<path d="${line(pts)}" class="dl-edge"/><path d="${line(pts)}" class="dl-street" stroke="${color}"/>`
const ends=pts=>[pts[0],pts.at(-1)].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.5"/>`).join('')
// Project the archived OSM intersections onto the City of Dallas line.
// In map5.py units at 1200 × 675, y = 337.5 - 12625 × (lat - 32.8118).
const at=y=>{
  const i=greenville.findIndex(p=>p[1]<=y)
  const [x0,y0]=greenville[i-1], [x1,y1]=greenville[i]
  return [+(x0+(x1-x0)*(y-y0)/(y1-y0)).toFixed(2),y]
}
const ross=at(345.77), belmont=at(267.21)
const work=[ross,...greenville.filter(([,y])=>y<ross[1]&&y>belmont[1]),belmont]
const area=[ross,...greenville.filter(([,y])=>y<ross[1])]

export function driveLocator({t,es,escape,sources}){
  const source=(i,name)=>`<a href="${escape(sources[i][2])}">${name}</a>`
  const views=[
    [t('Both streets','Ambas calles'),
      t('Maple Avenue is west of Greenville Avenue. Both highlights start at Mockingbird Lane and run south.','Maple Avenue está al oeste de Greenville Avenue. Los dos tramos parten de Mockingbird Lane hacia el sur.'),
      t('Two shopping streets in Dallas.','Dos calles comerciales de Dallas.'),
      t('Before 2010, both had four lanes of traffic. Choose a street to see where the projects differ.','Antes de 2010, ambas tenían cuatro carriles. Elige una calle para ver en qué se diferencian los proyectos.')],
    [t('Maple plan','Plan de Maple'),
      t('Maple Avenue runs southeast from Mockingbird Lane to Oak Lawn Avenue, crossing Inwood Road and Wycliff Avenue.','Maple Avenue va al sureste desde Mockingbird Lane hasta Oak Lawn Avenue y cruza Inwood Road y Wycliff Avenue.'),
      t('Mockingbird to Oak Lawn.','De Mockingbird a Oak Lawn.'),
      t('Dallas proposed one through lane each way on Maple, with a center lane for left turns.','Dallas propuso un carril por sentido en Maple, con un carril central para dar vuelta a la izquierda.'),
      source(25,t('2024 plan','Plano de 2024'))],
    [t('Greenville work','Obras en Greenville'),
      t('The rebuilt section of Greenville runs between Belmont and Ross. The first work was between Bell and Alta.','El tramo renovado de Greenville va de Belmont a Ross. Las obras empezaron entre Bell y Alta.'),
      t('Belmont to Ross.','De Belmont a Ross.'),
      t('Dallas rebuilt this shorter stretch of Greenville with two lanes and wider sidewalks. Work began between Bell and Alta in 2011.','Dallas renovó este tramo más corto de Greenville con dos carriles y banquetas más anchas. Las obras empezaron entre Bell y Alta en 2011.'),
      source(49,t('Street sections','Cortes de la calle'))],
    [t('2007 reports','Cifras de 2007'),
      t('The blue line from Mockingbird to Ross shows the extent of the crime figures. The green bracket from Belmont to Ross marks the shorter street project.','La línea azul de Mockingbird a Ross indica el alcance de las cifras de delitos. La llave verde de Belmont a Ross señala el tramo más corto de las obras.'),
      t('Mockingbird to Ross.','De Mockingbird a Ross.'),
      t('The 2007 crime figures cover the broader area along the blue line. The green bracket marks the blocks Dallas later rebuilt.','Las cifras de delitos de 2007 abarcan toda la zona a lo largo de la línea azul. La llave verde señala las cuadras que Dallas renovó después.'),
      source(48,'Advocate')]]
  const words=([,desc,heading,body,link])=>`<b>${heading}</b> ${body}${link?' '+link:''}`
  const text=(name,x,y,angle=0,extra='')=>`<text transform="translate(${x} ${y}) rotate(${angle})" ${extra}>${name}</text>`
  const cross=(name,x,y,side)=>text(name,x,y,0,side==='l'?'text-anchor="end" dx="-.8em"':'text-anchor="start" dx=".8em"')
  const yellow='var(--gold)',green='var(--map-connector)',blue='var(--blue)'
  return `<figure class="drive-locator" data-drive-locator lang="${es?'es':'en'}">
    <div class="dl-switch" role="group" aria-label="${t('Choose a map view','Elige una vista del mapa')}" hidden>
      ${views.map(([label],i)=>`<button type="button" aria-pressed="${!i}">${label}</button>`).join('')}
    </div>
    <div class="dl-stage">
      <svg class="dl-map" viewBox="0 0 1200 675" role="img" aria-label="${views[0][1]}" xmlns="http://www.w3.org/2000/svg">
        <g class="dl-base" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path data-layer="park" fill="var(--map-park)"/><path data-layer="water" fill="var(--map-water)"/>
          <path data-layer="local" stroke="var(--map-local)" stroke-width=".95"/><path data-layer="major" stroke="var(--map-major)" stroke-width="2"/>
          <path data-layer="highway" stroke="var(--map-major)" stroke-width="3"/><path d="${city}" stroke="var(--map-highway)" stroke-width="3.1"/>
        </g>
        <g class="dl-lines" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <g class="dl-maple">${route(maple,yellow)}${ends(maple)}</g>
          <g class="dl-greenville">${route(greenville,green)}${ends(greenville)}</g>
          <g class="dl-work" opacity="0">
            ${route(work,green)}${ends(work)}
            <path class="dl-bracket" stroke="var(--ink)" d="M985 291.62h3.5v25.83H985"/>
          </g>
          <g class="dl-report" opacity="0">
            ${route(area,blue)}${ends(area)}
            <path class="dl-bracket" stroke="${green}" d="M990 267.21h10v78.56h-10"/>
          </g>
        </g>
        <g class="dl-labels" text-anchor="middle" dominant-baseline="central" aria-hidden="true">
          <g>
            ${text('Mockingbird Ln',616,25)}${text('Maple Ave',346,278,43,'class="dl-inline"')}
            ${text('Oak Lawn Ave',448,530,-59,'class="dl-wide"')}${text('Oak Lawn Ave',509.3,433.5,-45,'class="dl-compact" text-anchor="start" dx=".9em"')}
            ${text('Greenville Ave',978,220,-90,'class="dl-inline"')}
          </g>
          <g opacity="0">
            ${text('Mockingbird Ln',189.2,132.6,-44,'text-anchor="end" dx="-.8em"')}${text('Maple Ave',347,279,43)}
            ${text('Inwood Rd',275,217.9,-45,'text-anchor="start" dx=".85em"')}${text('Wycliff Ave',447,367,-45,'text-anchor="end" dx="-.85em"')}
            ${text('Oak Lawn Ave',509.3,433.5,-45,'text-anchor="start" dx=".8em"')}
          </g>
          <g opacity="0">
            ${cross('Belmont Ave',978.5,267.21,'l')}${cross('Ross Ave',978.2,345.77,'l')}
            ${cross('Bell Ave',978.3,291.62,'l')}${cross('Alta Ave',978.2,317.45,'l')}
            ${text('Greenville Ave',978.25,305,-90)}
            ${cross('2011',988.5,304.54,'r')}
          </g>
          <g opacity="0">
            ${cross('Mockingbird Ln',979.2,24.7,'l')}${cross('Belmont Ave',978.5,267.21,'l')}
            ${cross('Ross Ave',978.2,345.77,'l')}${text('Greenville Ave',978.5,151,-90,'class="dl-aside"')}
            ${cross(t('Rebuilt','Obras'),1000,306,'r')}
          </g>
        </g>
      </svg>
      <svg class="dl-north" viewBox="0 0 72 98" aria-hidden="true">
        <text x="36" y="17" text-anchor="middle" font-size="21" font-weight="900">N</text>
        <circle cx="36" cy="62" r="32" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>
        <path d="M36 38L50 79L36 71L22 79Z"/>
      </svg>
    </div>
    <figcaption>
      <div class="dl-copy" aria-live="polite" aria-atomic="true"><b>${views[0][2]}</b> ${views[0][1]}</div>
      <div class="dl-credit">
        ${t('Street centerlines','Ejes viales')} · <a href="${resourceLinks[88][2]}">${t('City of Dallas','Ciudad de Dallas')}</a>
        · ${source(32,t('© OpenStreetMap contributors','© Colaboradores de OpenStreetMap'))}
      </div>
      <div class="dl-error" role="status" hidden>${t('Only the main streets loaded.','Solo se cargaron las calles principales.')} <button type="button">${t('Retry','Reintentar')}</button></div>
    </figcaption>
    ${views.map(v=>`<template data-alt="${v[1]}">${words(v)}</template>`).join('')}
  </figure>`
}
