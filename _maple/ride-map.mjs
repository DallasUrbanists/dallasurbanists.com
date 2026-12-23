import {sources as resourceLinks} from './library.mjs'
import {readFileSync} from 'node:fs'

// Neighborhood Context, district-08. The bike, streets and district are projected
// from ride.json and rev.json in the same EPSG:26914 frame (x east, y north).
// One metre from the Maple/Hawthorne origin maps to .195 units from (540,205).
const {trail,hospital,uptown}=JSON.parse(readFileSync(new URL('./public/media/ride-map/trail.json',import.meta.url),'utf8'))

export function rideMap({t,es,escape,icon}) {
  const aria=t('An illustrative bike ride from Uptown to the Southwestern Medical District. The green line follows streets from State and Allen, along Maple Avenue and into the Parkland campus. The yellow area marks the city’s medical tax increment financing district.',
    'Recorrido de ejemplo en bicicleta de Uptown al Southwestern Medical District. La línea verde va desde State y Allen, por Maple Avenue hasta el campus de Parkland. El área amarilla marca el distrito de financiamiento por incremento fiscal de la zona médica.')
  const spokes=x=>`<g transform="translate(${x} 5)"><circle r="9.3" stroke-width="3"/><path class="rm-spoke" stroke-width="1" d="M-8 0H8 M0 -8V8 M-5.6 -5.6L5.6 5.6 M-5.6 5.6L5.6 -5.6"/></g>`
  return `<figure class="ride-map" data-ride-map lang="${es?'es':'en'}">
    <div class="rm-window">
      <svg class="rm-scene" role="img" aria-label="${escape(aria)}" viewBox="0 0 1200 675">
        <g class="rm-geography">
        <image href="/maple/media/ride-map/streets.svg" x="0" y="-175" width="1200" height="1025"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path class="rm-track" d="${trail}" stroke="var(--map-connector)" stroke-width="5" stroke-dasharray="7 10"/>
          <path class="rm-trace" d="${trail}" stroke="var(--map-connector)" stroke-width="7" stroke-dasharray="0 1200" visibility="hidden"/>
        </g>
        <g transform="translate(${uptown})"><g class="rm-anchor">
          <circle r="10" fill="var(--white)" stroke="var(--map-connector)" stroke-width="5"/>
          <text class="rm-uptown" y="48" text-anchor="middle">Uptown</text>
        </g></g>
        <g transform="translate(695 394) rotate(43.6)">
          <text class="rm-avenue" text-anchor="middle">Maple Ave</text>
        </g>
        <g transform="translate(${hospital})"><g class="rm-hospital">
          <rect x="-21" y="-21" width="42" height="42" fill="var(--blue)" stroke="var(--white)" stroke-width="5" rx="7"/>
          <path fill="var(--white)" d="M-9 -11H-4V-2.5H4V-11H9V11H4V2.5H-4V11H-9Z"/>
        </g></g>
        <g class="rm-area">
          <path class="rm-lead" d="M159 146V178L249 216" stroke="var(--ink)" stroke-width="2.5" fill="none"/>
          <circle cx="249" cy="216" r="5" fill="var(--ink)"/>
          <g class="rm-box" transform="translate(159 113)">
            <rect x="-112" y="-38" width="224" height="76" fill="var(--ink)" rx="5"/>
            <text fill="var(--white)" text-anchor="middle" font-weight="600" font-size="23">
              <tspan x="0" y="-4">Southwestern</tspan><tspan x="0" y="21">Medical District</tspan>
            </text>
          </g>
        </g>
        </g>
        <g class="rm-compass">
          <circle r="36" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>
          <path transform="rotate(-1.18)" fill="var(--ink)" d="M0 -27L11 15L0 8L-11 15Z"/>
          <text text-anchor="middle" y="-46" font-size="21" font-weight="800" stroke="var(--paper)" stroke-width="6" paint-order="stroke">N</text>
        </g>
        <g class="rm-geography">
        <g class="rm-bike" transform="translate(${uptown})" aria-hidden="true">
          <g class="rm-marker" stroke="var(--map-connector)" fill="var(--white)" stroke-linejoin="round" stroke-linecap="round">
            <path d="M-12 -23L0 0L12 -23" fill="var(--map-connector)" stroke="var(--white)" stroke-width="5"/>
            <circle r="4.5" fill="var(--map-connector)" stroke="var(--white)" stroke-width="2"/>
            <g transform="translate(0 -49)">
              <circle r="33" stroke="var(--white)" stroke-width="5"/>
              <circle r="32" stroke-width="3.5"/>
              ${spokes(-15)}${spokes(15)}
              <path d="M-15 5L-8 -14H-14M-10 -9L4 5H15L8 -9H-10M4 5L9 -13M5 -14H13" stroke-width="3.25" fill="none"/>
              <circle cx="4" cy="5" r="2.3" fill="var(--map-connector)"/>
            </g>
          </g>
        </g>
        </g>
      </svg>
      <div class="rm-stat">
        <div class="rm-length">
          <span>${t('Illustrated route','Ruta de ejemplo')}</span>
          <strong>${t('3.15 miles','3.15 millas')}</strong>
        </div>
        <div class="rm-estimate" hidden>
          <svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="var(--map-connector)" stroke-width="4">
            <circle cx="40" cy="40" r="34"/><path d="M40 17V40H58" stroke-linecap="round"/>
            <path class="rm-hand" d="M40 6A34 34 0 0 1 74 40" stroke-width="8" stroke-linecap="round"/>
          </svg>
          <div><span>${t('Jacob’s estimate','Según Jacob')}</span>
          <strong>${t('About 15 minutes','Unos 15 minutos')}</strong>
          <span>${t('by bike','en bicicleta')}</span></div>
        </div>
      </div>
    </div>
    <div class="rm-controls" hidden>
      <button type="button" class="rm-play" data-play="${t('Play ride','Ver recorrido')}" data-pause="${t('Pause','Pausa')}" data-replay="${t('Replay','Repetir')}">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3L21 12L6 21Z"/></svg>
        <span>${t('Play ride','Ver recorrido')}</span>
      </button>
      <input type="range" min="0" max="20" value="0" step="0.1" aria-label="${t('Seek through the illustrated ride','Avanzar o retroceder en el recorrido ilustrado')}">
      <span class="rm-counter" dir="ltr" aria-hidden="true">0:00 / 0:20</span>
      <div class="rm-jumps" role="group" aria-label="${t('Jump to a point on the ride','Ir a un punto del recorrido')}">
        <button type="button" data-seek="4.25">Uptown</button>${icon('arrow')}
        <button type="button" data-seek="8.25">Maple Ave</button>${icon('arrow')}
        <button type="button" data-seek="12.4">Parkland</button>
      </div>
    </div>
    <figcaption>
      <p>${t('Jacob Marek puts his bike commute at just under three miles and about 15 minutes. We illustrated a 3.15-mile route along Maple from State and Allen in Uptown to the Parkland campus. We chose those endpoints for the film. We don’t know Jacob’s exact route.',
      'Jacob Marek calcula que recorre poco menos de tres millas y tarda unos 15 minutos en bicicleta. Para ilustrar su viaje, trazamos una ruta de 3.15 millas por Maple desde State y Allen, en Uptown, hasta el campus de Parkland. Elegimos esos puntos para el documental. Desconocemos el recorrido exacto de Jacob.')}</p>
      <small>${t('Yellow shading shows the','El área amarilla muestra el')} <a href="${resourceLinks[85][2]}">${t('Southwestern Medical TIF district','distrito de financiamiento por incremento fiscal de Southwestern Medical')}</a>. © <a href="https://www.openstreetmap.org/copyright">${t('OpenStreetMap contributors','colaboradores de OpenStreetMap')}</a> · <a href="${resourceLinks[80][2]}">DART</a> · <a href="${resourceLinks[81][2]}">TRE</a> · ${t('December 2026','Diciembre de 2026')}</small>
    </figcaption>
  </figure>`
}
