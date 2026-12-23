import {readFileSync} from 'node:fs'

// FilmCraft 115–117 revises 049–050. rev.json and network.json projected by atlas.py and
// clipped as in Final 107-118/maps.py with the bounds camera and trimmed bus tails.
// Coordinates in the original 1920 × 1080 transit view, rounded to 0.01 px.
const {routes, stations, board, maple, north} = JSON.parse(
  readFileSync(new URL('./public/media/transit-map/lines.json', import.meta.url),'utf8')
)
const stops = ['Inwood/Love Field','SW Medical District/Parkland','Market Center','Medical/Market Center']
const shared = ['Medical District & Maple','Maple & Clara','Maple & Kings','Maple & Hawthorne','Maple & Lucas','Maple & Hondo']
const tripStops = {
  '001':[...shared,'Maple & Wycliff','Maple & Douglas','Maple & Knight','Maple & Reagan'],
  '023':[...shared,'Wycliff & Congress','Cedar Springs & Knight','Cedar Springs & Throckmorton','Cedar Springs & Reagan','Oak Lawn & Hall','Oak Lawn & Lemmon','Oak Lawn & Holland','Blackburn & Oak Lawn','Blackburn & Turtle Creek','Blackburn & Travis','Blackburn & Cole','Blackburn & McKinney','Cityplace/Uptown East','Haskell & State','Haskell & Office'],
  Green:stops.slice(0,3),
  Orange:stops.slice(0,3).reverse(),
  TRE:stops.slice(3)
}
const colors = {Green:'var(--transit-green)',Orange:'var(--transit-orange)',TRE:'var(--transit-tre)','001':'var(--gold)','023':'var(--gold)'}
const offsets = {Green:-6,Orange:6,TRE:0,'001':-5,'023':5}
const keys = Object.keys(colors)

function pin(k) {
  if (k==='TRE') return '<rect x="-58" y="-36" width="116" height="72" rx="9" fill="var(--transit-tre)" stroke="var(--white)" stroke-width="5"/><text fill="var(--white)" y="13" font-size="40">TRE</text>'
  if (k[0]==='0') return `<path class="tm-leader" stroke="var(--ink)" stroke-width="5"/><circle r="8" fill="var(--ink)"/><g class="tm-flag"><circle r="45" fill="var(--gold)" stroke="var(--ink)" stroke-width="5"/><text fill="var(--ink)" font-size="48" y="16">${Number(k)}</text></g>`
  return `<path class="tm-leader" stroke="var(--ink)" stroke-width="4"/><g class="tm-flag" stroke="var(--white)" stroke-width="5">
    <circle r="43" fill="${colors[k]}"/><rect x="-16" y="-24" width="32" height="36" rx="7" fill="var(--white)"/>
    <rect x="-13" y="-20" width="26" height="15" fill="var(--route-ink)" stroke="none"/>
    <path d="M-9 12l-7 12M9 12l7 12M-11 20h22"/><path d="M-9 4h1M8 4h1" stroke="var(--route-ink)" stroke-width="7" stroke-linecap="round"/></g>`
}

export function transitMap({t,es,escape}) {
  const labels = {
    all:t('All routes','Todas'), '001':t('Bus 1','Autobús 1'), '023':t('Bus 23','Autobús 23'),
    Green:t('Green Line','Línea Verde'), Orange:t('Orange Line','Línea Naranja'), TRE:'TRE'
  }
  const notes = {
    all:t('Both buses leave SW Medical District/Parkland and follow Maple together to Wycliff. The trains run on two separate rail corridors.',
      'Los dos autobuses salen de SW Medical District/Parkland y comparten el tramo de Maple hasta Wycliff. Los trenes recorren dos corredores ferroviarios distintos.'),
    '001':t('At Wycliff, bus 1 stays on Maple. Follow it past Douglas, Knight and Reagan.',
      'Al llegar a Wycliff, el autobús 1 sigue por Maple. Pasa por Douglas, Knight y Reagan.'),
    '023':t('Bus 23 turns off Maple at Wycliff. Find its next stop at Wycliff and Congress.',
      'El autobús 23 deja Maple y dobla en Wycliff. Su siguiente parada está en Wycliff y Congress.'),
    Green:t('The Green Line passes Inwood/Love Field, SW Medical District/Parkland and Market Center. The Orange Line serves the same three stations.',
      'La Línea Verde pasa por Inwood/Love Field, SW Medical District/Parkland y Market Center. La Línea Naranja también para en esas tres estaciones.'),
    Orange:t('Follow the Orange Line from Market Center toward Inwood/Love Field. At SW Medical District/Parkland, riders can transfer to either Maple bus.',
      'Sigue la Línea Naranja desde Market Center hacia Inwood/Love Field. En SW Medical District/Parkland puedes tomar cualquiera de los dos autobuses de Maple.'),
    TRE:t('Trinity Railway Express stops at Medical/Market Center. DART’s Market Center station is farther east on a separate line.',
      'El Trinity Railway Express para en Medical/Market Center. La estación Market Center de DART está más al este, en otra línea.')
  }
  const stationLabels = [
    [1180,315,410], [340,492,654], [1470,1040,365], [334,922,622]
  ]
  const choice = ['all','001','023','Green','Orange','TRE'].map(k=>`<button type="button" data-line="${k}" aria-pressed="${k==='all'}">${k==='all'?'':`<i style="--tm-dot:${colors[k]}" aria-hidden="true"></i>`}${labels[k]}</button>`).join('')
  const railLabels = stations.map(([x,y],i)=>{
    const [cx,cy,w]=stationLabels[i]
    const name = stops[i]+(i===3?' · TRE':'')
    return `<g class="tm-station" data-station="${i}">
      <path d="M${x},${y} L${cx},${cy}" stroke="var(--ink)" stroke-width="4"/>
      <circle cx="${x}" cy="${y}" r="16" fill="var(--white)" stroke="var(--ink)" stroke-width="6"/>
      <g transform="translate(${cx},${cy})">
        <g class="tm-full"><rect x="${-w/2}" y="-31" width="${w}" height="62" rx="7"/><text y="12" font-size="36" fill="var(--white)">${name}</text></g>
        <g class="tm-small"><circle r="55"/><text y="23" font-size="68" fill="var(--white)">${'ABCD'[i]}</text></g>
      </g></g>`
  }).join('')
  return `<section class="tm" id="transit" data-transit-map lang="${es?'es':'en'}" aria-labelledby="tm-heading">
    <h2 id="tm-heading">${t('Where do Maple’s buses meet the trains?','¿Dónde conectan los autobuses de Maple con el tren?')}</h2>
    <p>${t('Routes 1 and 23 connect Maple Avenue to DART Rail at SW Medical District/Parkland. The map shows three DART stations and one separate Trinity Railway Express (TRE) station.','Las rutas 1 y 23 conectan Maple Avenue con los trenes de DART en SW Medical District/Parkland. El mapa muestra tres estaciones de DART y una estación aparte del Trinity Railway Express (TRE).')}</p>
    <p class="tm-help" hidden>${t('Pick a route, then play or drag the slider. Choose a stop to pause there.','Elige una ruta y pulsa Reproducir o mueve el control. Selecciona una parada para detenerte ahí.')}</p>
    <div class="tm-modes" role="group" aria-label="${t('Highlight a route','Resaltar una ruta')}" hidden>${choice}</div>
    <div class="tm-view">
      <svg viewBox="-60 40 2040 1090" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="tm-map-title tm-map-desc">
        <title id="tm-map-title">${t('Two bus routes and three train lines near Maple Avenue','Dos rutas de autobús y tres líneas de tren cerca de Maple Avenue')}</title>
        <desc id="tm-map-desc">${Object.values(notes).map(s=>escape(s)).join(' ')}</desc>
        <image x="-60" y="40" width="2040" height="1090" href="/maple/media/transit-map/streets.svg"/>
        <g stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="${maple}" stroke="var(--ink)" stroke-width="23"/>
          <path d="${maple}" stroke="var(--gold)" stroke-width="14"/>
          ${keys.map(k=>`<g data-trace="${k}" transform="translate(${offsets[k]} 0)">
            <defs><path id="tm-path-${k}" d="${routes[k].track}"/></defs>
            <use href="#tm-path-${k}" stroke="var(--ink)" stroke-width="19"/>
            <path data-motion="${k}" d="${routes[k].d}" stroke="none"/>
            <use href="#tm-path-${k}" stroke="${colors[k]}" stroke-width="13"/>
          </g>`).join('')}
        </g>
        <g font-weight="700" fill="var(--ink)">
          <text x="22" y="165" font-size="68">Dallas, TX</text>
          <text x="635" y="396" text-anchor="middle" transform="rotate(43.5 635 368)" fill="var(--white)" font-size="40" stroke="var(--ink)" stroke-width="11" stroke-linejoin="round" paint-order="stroke">Maple Ave</text>
          <g transform="translate(1850 161)"><circle r="75" stroke="var(--ink)" stroke-width="3" fill="var(--paper)"/><text font-size="34" text-anchor="middle" y="-28">N</text><path d="M0 -34 L21 35 0 21 -21 35Z" transform="translate(0 15) rotate(${north})"/></g>
          <g text-anchor="middle">${railLabels}</g>
          <circle cx="${board[0]}" cy="${board[1]}" r="14" fill="var(--gold)" stroke="var(--ink)" stroke-width="5"/>
          <g text-anchor="middle" style="display:none" data-markers>
            ${keys.map(k=>`<g data-marker="${k}"><g class="tm-size">${pin(k)}</g></g>`).join('')}
          </g>
        </g>
      </svg>
      <div class="tm-controls" hidden>
        <button type="button" class="tm-play">${t('Play','Reproducir')}</button>
        <input type="range" min="0" max="332" value="0" step="1" aria-label="${t('Progress through the illustration','Avance de la ilustración')}">
        <button type="button" class="tm-reset" aria-label="${t('Reset the map','Restablecer el mapa')}" title="${t('Reset the map','Restablecer el mapa')}">↺</button>
      </div>
    </div>
    <ol class="tm-key">${stops.map((name,i)=>`<li><b>${'ABCD'[i]}</b> ${name} · ${i===3?'TRE':'DART'}</li>`).join('')}</ol>
    <label class="tm-jump" hidden>${t('Jump to a stop','Ir a una parada')}
      <select>
        <option value="">${t('Choose a stop','Elige una parada')}</option>
        ${keys.map(k=>`<optgroup label="${labels[k]}" data-group="${k}">
          ${(k[0]==='0' ? [stops[1],...tripStops[k]]:tripStops[k]).map((s,i)=>`<option value="${k}-${i}">${escape(s)}</option>`).join('')}
        </optgroup>`).join('')}
      </select>
    </label>
    <div class="tm-report" aria-live="polite" aria-atomic="true">
      ${Object.keys(notes).map(k=>`<p data-note="${k}"${k==='all'?'':' hidden'}>${notes[k]}</p>`).join('')}
    </div>
    <p class="tm-source">${t('DART and TRE service data, December 3–20, 2026. We show portions of routes. Motion and pauses illustrate the stops and do not represent a schedule.','Datos de servicio de DART y TRE del 3 al 20 de diciembre de 2026. Mostramos tramos de las rutas. El movimiento y las pausas ilustran las paradas y no representan un horario.')} © <a href="https://www.openstreetmap.org/copyright">${t('OpenStreetMap contributors','OpenStreetMap y sus colaboradores')}</a>.</p>
    <script type="application/json" data-stop-data>${JSON.stringify(Object.fromEntries(keys.map(k=>[k,{length:routes[k].length,pauses:routes[k].pauses}])) )}</script>
  </section>`
}
