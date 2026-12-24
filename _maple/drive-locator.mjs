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
const area=[ross,...greenville.filter(([,y])=>y<ross[1])]

export function driveLocator({t,es,escape,sources}){
  const source=(i,name)=>`<a href="${escape(sources[i][2])}">${name}</a>`
  const description=t('Maple runs from Mockingbird to Oak Lawn. On Greenville, the 2007 reports cover Mockingbird to Ross. Dallas rebuilt only the stretch from Belmont to Ross.','Maple va de Mockingbird a Oak Lawn. En Greenville, las cifras de 2007 abarcan de Mockingbird a Ross. Dallas renovó solo el tramo de Belmont a Ross.')
  const text=(name,x,y,angle=0,extra='')=>`<text transform="translate(${x} ${y}) rotate(${angle})" ${extra}>${name}</text>`
  const cross=(name,x,y,side)=>text(name,x,y,0,side==='l'?'text-anchor="end" dx="-.8em"':'text-anchor="start" dx=".8em"')
  const yellow='var(--gold)',green='var(--map-connector)',blue='var(--blue)'
  return `<figure class="drive-locator" data-drive-locator lang="${es?'es':'en'}">
    <div class="dl-stage">
      <svg class="dl-map" viewBox="0 0 1200 675" role="img" aria-label="${description}" xmlns="http://www.w3.org/2000/svg">
        <g class="dl-base" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path data-layer="park" fill="var(--map-park)"/><path data-layer="water" fill="var(--map-water)"/>
          <path data-layer="local" stroke="var(--map-local)" stroke-width=".95"/><path data-layer="major" stroke="var(--map-major)" stroke-width="2"/>
          <path data-layer="highway" stroke="var(--map-major)" stroke-width="3"/><path d="${city}" stroke="var(--map-highway)" stroke-width="3.1"/>
        </g>
        <g class="dl-lines" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <g class="dl-maple">${route(maple,yellow)}${ends(maple)}</g>
          <g class="dl-greenville">${route(greenville,'var(--map-major)')}${ends(greenville)}</g>
          <g class="dl-report">${route(area,blue)}${ends(area)}</g>
          <g class="dl-work">
            <path class="dl-bracket" stroke="${green}" d="M997 ${belmont[1]}h22V${ross[1]}h-22"/>
          </g>
        </g>
        <g class="dl-labels" text-anchor="middle" dominant-baseline="central" aria-hidden="true">
          ${text('Mockingbird Ln',616,36)}
          ${text('Maple Ave',346,278,43,'class="dl-inline"')}
          ${text('Inwood Rd',275,217.9,-45,'class="dl-wide" text-anchor="start" dx=".85em"')}
          ${text('Wycliff Ave',447,367,-45,'class="dl-wide" text-anchor="end" dx="-.85em"')}
          ${text('Oak Lawn Ave',448,530,-59,'class="dl-wide"')}${text('Oak Lawn Ave',509.3,433.5,-38,'class="dl-compact" text-anchor="end" dx="-.85em"')}
          ${text('Greenville Ave',978,145,-90,'class="dl-wide"')}
          ${text('Greenville Ave',1060,485,0,'class="dl-compact" text-anchor="end"')}
          ${cross('Belmont Ave',978.5,267.21,'l')}${cross('Ross Ave',978.2,345.77,'l')}
        </g>
      </svg>
      <svg class="dl-north" viewBox="0 0 72 98" aria-hidden="true">
        <text x="36" y="17" text-anchor="middle" font-size="21" font-weight="900">N</text>
        <circle cx="36" cy="62" r="32" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>
        <path d="M36 38L50 79L36 71L22 79Z"/>
      </svg>
    </div>
    <figcaption>
      <b>${t('Two shopping streets in Dallas.','Dos calles comerciales de Dallas.')}</b> ${t('Before 2010, both had four lanes of traffic.','Antes de 2010, ambas tenían cuatro carriles.')}
      <ul class="dl-layers">
        <li style="--key:${yellow}"><b>${t('Maple plan','Plan de Maple')}</b> · ${t('Mockingbird to Oak Lawn. Dallas proposed one through lane each way and a center turn lane.','De Mockingbird a Oak Lawn. Dallas propuso un carril por sentido y uno central para dar vuelta.')} ${source(25,t('2024 plan','Plano de 2024'))}</li>
        <li style="--key:${green}"><b>${t('Greenville work','Obras en Greenville')}</b> · ${t('The bracket marks Belmont to Ross, where Dallas rebuilt the street with two lanes and wider sidewalks. Work started between Bell and Alta in 2011.','La llave marca el tramo de Belmont a Ross, donde Dallas dejó dos carriles y amplió las banquetas. Las obras empezaron entre Bell y Alta en 2011.')} ${source(49,t('Street sections','Cortes de la calle'))}</li>
        <li style="--key:${blue}"><b>${t('2007 reports','Cifras de 2007')}</b> · ${t('The crime figures cover a longer stretch of Greenville, from Mockingbird to Ross.','Las cifras de delitos abarcan un tramo más largo de Greenville, de Mockingbird a Ross.')} ${source(48,'Advocate')}</li>
      </ul>
      <div class="dl-credit">
        ${t('Street centerlines','Ejes viales')} · <a href="${resourceLinks[88][2]}">${t('City of Dallas','Ciudad de Dallas')}</a>
        · ${source(32,t('© OpenStreetMap contributors','© Colaboradores de OpenStreetMap'))}
      </div>
      <div class="dl-error" role="status" hidden>${t('Only the main streets loaded.','Solo se cargaron las calles principales.')} <button type="button">${t('Retry','Reintentar')}</button></div>
    </figcaption>
  </figure>`
}
