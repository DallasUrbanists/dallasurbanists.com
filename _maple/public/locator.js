// North-up Part 5 locator. Pixel coordinates are the archived map5.py
// equirectangular projection at 1200 × 675. City streets and OSM stay separate.
export async function mount(root,es){
  const t=(en,spanish)=>es?spanish:en
  const places=[
    {
      name:'Maple Ave',id:'maple',color:'var(--gold)',x:344,y:273,angle:43,
      title:t('Dallas proposed a center turn lane','Dallas propuso un carril central de giro'),
      dates:[t('Four lanes today','Cuatro carriles hoy'),t('2024 proposal','Propuesta de 2024')],
      intro:t('In 2024, Dallas showed a design with one through lane each way, a center turn lane and space for bikes. The layout varies near intersections and driveways.','En 2024, Dallas presentó un diseño con un carril por sentido, un carril central de giro y espacio para bicicletas. El diseño varía cerca de intersecciones y entradas.'),
      limits:t('Maple from Mockingbird Ln to Oak Lawn Ave.','Maple desde Mockingbird Ln hasta Oak Lawn Ave.'),
      source:'https://dallascityhall.com/departments/transportation/Documents/Meeting%20presentations/Maple-Roll-Plot_Prop_reduced_040124.pdf',
      credit:t('Dallas concept plan · 2024','Plano preliminar de Dallas · 2024')
    },{
      name:'Greenville Ave',id:'greenville',color:'var(--map-connector)',x:963,y:220,angle:-90,
      title:t('Lowest Greenville went from four lanes to two','Lowest Greenville pasó de cuatro carriles a dos'),
      dates:[t('Before 2011','Antes de 2011'),t('Rebuilt street','Vía renovada')],
      intro:t('Work began in 2011. The city widened sidewalks, added crossings and kept one travel lane each way. Later phases extended the work through 2018. Late-night zoning rules changed too.','Las obras comenzaron en 2011. La ciudad amplió las banquetas, añadió cruces y dejó un carril por sentido. Las obras continuaron por etapas hasta 2018. También cambiaron las normas sobre horarios nocturnos.'),
      limits:t('The map highlights Greenville south of Mockingbird Ln. The redesign covered a shorter stretch between Ross Ave and Belmont Ave.','El mapa destaca Greenville al sur de Mockingbird Ln. La obra abarcó un tramo más corto entre Ross Ave y Belmont Ave.'),
      source:'https://www3.dallascityhall.com/council_Briefings/Briefings0112/CapitalBond2012_010412.pdf#page=26',
      credit:t('Dallas briefing · 2012, p. 26','Informe de Dallas · 2012, pág. 26')
    }
  ]
  const response=await fetch('/maple/data/locator.json')
  if(!response.ok)throw Error('Locator data '+response.status)
  const g=await response.json()
  const path=(d,color,w)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  root.innerHTML=`<section class="lc-compare" aria-label="${t('Two Dallas street designs','Dos diseños de calles de Dallas')}">
    <div class="lc-map">
      <svg viewBox="0 0 1200 675" role="img" aria-label="${t('Maple Avenue lies west of Greenville Avenue. Both cross Mockingbird Lane in Dallas.','Maple Avenue está al oeste de Greenville Avenue. Ambas cruzan Mockingbird Lane en Dallas.')}">
        <g fill="var(--paper)"><rect width="1200" height="675"/></g>
        <path d="${g.park}" fill="var(--map-park)"/><path d="${g.water}" fill="var(--map-water)"/>
        ${path(g.local,'var(--map-local)',1.15)+path(g.major,'var(--map-major)',2.5)+path(g.highway,'var(--map-major)',3.4)+path(g.city,'var(--map-major)',3.3)}
        <g class="lc-name" aria-hidden="true"><text transform="translate(448 548) rotate(-60)">Oak Lawn Ave</text><text x="682" y="53">Mockingbird Ln</text></g>
        <g transform="translate(1111 105)" fill="var(--ink)">
          <circle r="36" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>
          <path d="M0 -27L14 18 0 10 -14 18Z"/><text y="-45" text-anchor="middle" font-size="24" font-weight="800">N</text>
        </g>
        ${places.map(({id,color,x,y,angle,name})=>{
          const pts=g[id],d='M'+pts.map(p=>p.join(',')).join(' ')
          return `<g class="lc-road" data-street="${id}">
            ${path(d,'transparent',80)}${path(d,'var(--ink)',13)}${path(d,color,8)}
            ${[pts[0],pts[pts.length-1]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="8" stroke="var(--paper)" stroke-width="2" fill="var(--ink)"/>`).join('')}
            <text class="lc-name" transform="translate(${x} ${y}) rotate(${angle})">${name}</text>
          </g>`
        }).join('')}
      </svg>
      <p>${t('Centerlines','Ejes viales')} · <a href="https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer">City of Dallas</a> · <a href="https://www.openstreetmap.org/copyright">© ${t('OpenStreetMap contributors','colaboradores de OpenStreetMap')}</a></p>
    </div>
    <div class="lc-story">
      <div class="lc-choose" role="group" aria-label="${t('Choose a street','Elige una calle')}">${places.map(p=>`<button type="button">${p.name}</button>`).join('')}</div>
      <div class="lc-copy" aria-live="polite"></div>
      <div class="lc-switch" role="group" aria-label="${t('Compare motor vehicle lanes','Compara los carriles para autos')}"><button type="button"></button><button type="button"></button></div>
      <div class="lc-diagram" aria-hidden="true">
        ${[0,0,1,1].map(d=>`<div class="lc-lane"><svg viewBox="0 0 36 16" width="36" height="16"><path stroke="var(--white)" stroke-width="2.5" fill="none" transform="rotate(${180*d},18,8)" d="M31 8H5M12 2L5 8 12 14"/></svg></div>`).join('')}
        <div class="lc-center"><svg viewBox="0 0 70 18" width="70" height="18"><path stroke="var(--ink)" stroke-width="2" fill="none" d="M30 4H16Q10 4 10 11V15M5 10L10 15 15 10M40 14H54Q60 14 60 7V3M55 8L60 3 65 8"/></svg></div>
      </div>
      <div class="lc-key" aria-live="polite"></div>
    </div>
  </section>`
  const roads=[...root.querySelectorAll('.lc-road')],buttons=[...root.querySelectorAll('.lc-choose button')],toggles=[...root.querySelectorAll('.lc-switch button')]
  const initial=new URLSearchParams(location.search)
  let active=initial.get('street')==='greenville'?1:0,after=initial.get('layout')==='before'?0:1
  function layout(n){
    after=n
    const current=places[active]
    const url=new URL(location.href)
    url.searchParams.set('street',current.id)
    url.searchParams.set('layout',after?'after':'before')
    history.replaceState(null,'',url)
    toggles.forEach((btn,i)=>{btn.textContent=current.dates[i];btn.setAttribute('aria-pressed',i===after)})
    root.querySelector('.lc-diagram').dataset.mode=after?current.id:'before'
    const lanes=!after?t('Two lanes each way','Dos carriles por sentido'):
      active?t('One lane each way','Un carril por sentido'):t('One lane each way + center turn lane','Un carril por sentido y uno central de giro')
    root.querySelector('.lc-key').innerHTML=`<b>${lanes}</b><br>${t('Only motor vehicle lanes are shown. Widths are illustrative.','Solo carriles para autos. Esquema sin escala.')} <a href="${current.source}">${current.credit} ↗</a>`
  }
  function select(n){
    active=n
    const current=places[active]
    buttons.forEach((btn,i)=>{btn.setAttribute('aria-pressed',i===active);roads[i].classList.toggle('lc-active',i===active)})
    root.querySelector('.lc-copy').innerHTML=`<h2>${current.title}</h2><p>${current.intro}</p><p>${current.limits}</p>`
    layout(after)
  }
  buttons.forEach((btn,i)=>{btn.onclick=roads[i].onclick=()=>select(i)})
  toggles.forEach((btn,i)=>btn.onclick=()=>layout(i))
  select(active)
}
