// A strip diagram of the two stops. The vehicle facing left serves the moved stop.
function coach(x, y, direction) {
  return `<g data-coach="${direction}" transform="translate(${x} ${y})">
    <g transform="scale(${direction} 1)">
      <rect x="-44" y="-23" width="76" height="9" rx="4" fill="var(--bus-roof)" stroke="var(--bus-outline)" stroke-width="2"/>
      <path d="M-59 -18H49Q55 -18 55 -11V13H-64V-5Q-64 -18 -59 -18Z" fill="var(--bus-body)" stroke="var(--bus-outline)" stroke-width="3"/>
      <path d="M-62 5H54V12H-62Z" fill="var(--blue)"/>
      <path d="M-55 -12H47V0H-59Z" fill="var(--bus-window)"/>
      <path d="M-38 -12V1M-21 -12V1M-4 -12V1M13 -12V1M30 -12V1" stroke="var(--bus-reflection)" stroke-width="2"/>
      <path d="M-62 3H-54" stroke="var(--white)" stroke-width="4"/>
      <path d="M51 4H55" stroke="var(--alert-text)" stroke-width="6"/>
      <path d="M-51 -12H-41V11H-51ZM17 -12H29V11H17Z" fill="var(--bus-door)" stroke="var(--bus-outline)" stroke-width="2"/>
      <circle cx="-30" cy="13" r="7" fill="var(--bus-wheel)" stroke="var(--bus-outline)" stroke-width="5"/>
      <circle cx="39" cy="13" r="7" fill="var(--bus-wheel)" stroke="var(--bus-outline)" stroke-width="5"/>
    </g>
  </g>`
}

function shelter(x, y, color) {
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round">
    <rect x="-31" y="-16" width="62" height="29" fill="var(--white)" stroke-width="2"/>
    <path d="M-40 -15L-32 -21H32L40 -15Z" fill="${color}"/>
    <path d="M-31 -14V15M31 -14V15M-19 4H19M-13 4V14M13 4V14"/>
  </g>`
}

function rider(x, y, color) {
  return `<g data-passenger transform="translate(${x} ${y})" stroke-linecap="round" stroke-linejoin="round">
    <circle r="18" fill="var(--white)" stroke="${color}" stroke-width="2.5"/>
    <circle cy="-10" r="3.6" fill="${color}"/>
    <path d="M-8 -1L-1 -5L5 -1L9 -2M-1 -5L-2 3L-8 11M-2 3L4 6L6 12" stroke="${color}" stroke-width="4" fill="none"/>
  </g>`
}

export function busStop({t,es}) {
  const title=t('From the bus to the crosswalk','De la parada al cruce peatonal')
  const south=t('Moving the southbound stop puts riders closer to the marked crossing on Maple. The northbound stop stays in place.','La nueva parada rumbo al sur quedaría más cerca del cruce peatonal de Maple. La parada rumbo al norte se quedaría en su lugar.')
  const stages=[
    [0, t('Before','Antes'), t('The dashed line shows the walk from the original southbound stop to the crossing.','La línea discontinua muestra el camino desde la parada original rumbo al sur hasta el cruce.')],
    [7.8, t('New stop','Nueva parada'), t('A rider steps off at the proposed stop. The other bus serves the stop across Maple.','Una persona baja en la parada propuesta. El otro autobús se detiene en la parada del lado opuesto de Maple.')],
    [11.9, t('Crossing','Cruce'), t('After a short walk back to the crosswalk, the rider crosses the first half of Maple.','Tras caminar un poco de regreso al cruce, la persona atraviesa la primera mitad de Maple.')],
    [14.43, t('Island','Refugio'), t('The island offers a place to wait between the two directions of traffic.','La isla de refugio ofrece un lugar para esperar entre los dos sentidos del tránsito.')],
    [23, t('Clara St','Clara St'), t('The rider reaches the opposite sidewalk and continues along Clara Street.','La persona llega a la banqueta del otro lado y sigue por Clara Street.')]
  ]
  const dots=Array.from({length:12},(_,i)=>`<path d="M${i*60} 31v61m0 128v62"/>`).join('')
  const bars=Array.from({length:10},(_,i)=>`<rect x="231" y="${96+i*10+(i>4?24:0)}" width="46" height="5"/>`).join('')
  return `<figure class="clara-walk" data-clara-walk lang="${es?'es':'en'}">
    <figcaption><h3>${title}</h3><p>${south}</p></figcaption>
    <div class="cw-panel">
      <svg class="cw-strip" viewBox="0 0 720 290" role="img" aria-label="${t('The proposed stop is just past the crossing. The passenger walks back to the crosswalk, crosses Maple via the island and heads toward Clara Street.','La parada propuesta queda justo después del cruce. La persona regresa al cruce, atraviesa Maple por la isla de refugio y sigue hacia Clara Street.')}">
        <rect width="720" height="290" fill="var(--route-paper)"/>
        <path d="M0 35H720M0 278H720" stroke="var(--map-local)" stroke-width="2"/>
        <g stroke="var(--rule-light)">${dots}</g>
        <rect y="92" width="720" height="128" fill="var(--bus-detail)"/>
        <path d="M0 92H720M0 220H720" stroke="var(--bus-tire)" stroke-width="4"/>
        <path d="M0 155H211M297 155H720" stroke="var(--bus-marker)" stroke-width="6"/>
        <path d="M0 155H211M297 155H720" stroke="var(--bus-detail)" stroke-width="2"/>
        <g fill="var(--white)">${bars}</g>
        <g fill="var(--bus-glass)"><path d="M558 122l22 -11v7h31v8h-31v7Z"/><path d="M157 188l-22 -11v7h-31v8h31v7Z"/></g>
        <rect x="203" y="142" width="102" height="26" rx="13" fill="var(--bus-stripe)" stroke="var(--route-ink)" stroke-width="3"/>
        <path d="M233 155H275" stroke="var(--bus-light)" stroke-width="23"/>
        <rect x="20" y="137" width="151" height="36" rx="6" fill="var(--route-ink)"/>
        <text x="95" y="164" fill="var(--white)" font-size="26">Maple Ave</text>
        <path d="M506 81H254" fill="none" stroke="var(--bus-curb)" stroke-width="4" stroke-dasharray="9 7"/>
        <path d="M191 81H254V232H328V269" fill="none" stroke="var(--white)" stroke-width="10" stroke-linejoin="round"/>
        <path d="M191 81H254V232H328V269" fill="none" stroke="var(--green)" stroke-width="6" stroke-linejoin="round"/>
        <path d="M316 261L328 278L340 261Z" fill="var(--green)"/>
        <text x="213" y="268" fill="var(--route-ink)" font-size="25">Clara St</text>
        <text x="165" y="26" fill="var(--green)" font-size="26">${t('Proposed','Propuesta')}</text>
        <text x="506" y="26" fill="var(--bus-pavement)" font-size="26">${t('Original','Original')}</text>
        <g data-old-stop opacity=".48">${shelter(506,56,'var(--bus-pavement)')}</g>
        <g data-new-stop>${shelter(165,56,'var(--green)')}</g>
        <g data-moving-stop opacity="0">${shelter(0,56,'var(--green)')}</g>
        ${shelter(530,243,'var(--bus-text)')}
        <text x="530" y="284" font-size="25" fill="var(--bus-text)">${t('Unchanged','Sin cambio')}</text>
        ${coach(165,122,1)}${coach(485,188,-1)}
        ${rider(254,155,'var(--alert-text)')}${rider(575,237,'var(--blue)')}
      </svg>
      <div class="cw-tools" hidden>
        <div class="cw-playback">
          <button type="button" class="cw-play" data-play="${t('Play','Reproducir')}" data-pause="${t('Pause','Pausar')}" data-replay="${t('Replay','Repetir')}">${t('Play','Reproducir')}</button>
          <input type="range" min="0" max="28" step=".01" value="0" aria-label="${t('Passenger journey','Recorrido del pasajero')}">
        </div>
        <div class="cw-steps" role="group" aria-label="${t('Inspect a step','Ver un paso')}">${stages.map(([at,step])=>`<button type="button" data-at="${at}">${step}</button>`).join('')}</div>
        <p class="cw-note" aria-live="polite" aria-atomic="true">${stages.map(([, ,caption])=>`<span hidden>${caption}</span>`).join('')}</p>
      </div>
    </div>
    <p class="cw-credit">${t('Clara Street and Denton Drive · Illustrative sequence. Distances and timing are schematic.','Clara Street y Denton Drive · Ejemplo ilustrativo. Las distancias y los tiempos no están a escala.')}</p>
  </figure>`
}
