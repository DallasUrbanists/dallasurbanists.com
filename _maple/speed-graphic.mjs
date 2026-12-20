// Source artwork from Part 3 Scene 5, Figures v6.
const walker = `<circle cx="55" cy="15" r="12.5" fill="#007db6"/><path d="M20 57 Q33 33 50 38 Q58 40 67 49 Q72 53 81 53" fill="none" stroke="#007db6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 37 L42 68 L74 121 M44 69 L28 121" fill="none" stroke="#007db6" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 41 L40 65" fill="none" stroke="#007db6" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`
const standing = `<circle cx="50" cy="15" r="12" fill="#e54f3b"/><path d="M36 43 Q36 30 50 30 Q64 30 64 43 L64 75 L36 75 Z" fill="#e54f3b"/><path d="M28 68 Q27 36 50 36 Q73 36 72 68" fill="none" stroke="#e54f3b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 70 L42 121 M58 70 L58 121" fill="none" stroke="#e54f3b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
const split = `<path d="M50 3 A12 12 0 0 0 50 27Z" fill="#e54f3b"/><path d="M50 3 A12 12 0 0 1 50 27Z" fill="#007db6"/><path d="M50 30 Q21 30 23 68 A5.5 5.5 0 0 0 34 68 Q34 54 36 48 L36 121 A6.5 6.5 0 0 0 49 121 L49 76 L50 76Z" fill="#e54f3b"/><path d="M50 30 Q79 30 77 68 A5.5 5.5 0 0 1 66 68 Q66 54 64 48 L64 121 A6.5 6.5 0 0 1 51 121 L51 76 L50 76Z" fill="#007db6"/>`
const cars = {
  20:`<path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="#a1988c"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="#fcfbf8"/><circle cx="117" cy="102" r="21" fill="#a1988c"/><circle cx="270" cy="102" r="21" fill="#a1988c"/>`,
  30:`<path d="M54 68 L106 68" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 80 L100 80" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="#a1988c"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="#fcfbf8"/><circle cx="117" cy="102" r="21" fill="#a1988c"/><circle cx="270" cy="102" r="21" fill="#a1988c"/>`,
  40:`<path d="M54 68 L106 68" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 80 L100 80" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 92 L94 92" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 104 L88 104" fill="none" stroke="#c8c1b8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="#a1988c"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="#fcfbf8"/><circle cx="117" cy="102" r="21" fill="#a1988c"/><circle cx="270" cy="102" r="21" fill="#a1988c"/>`
}

// New vector silhouettes for the two split figures. The original raster
// silhouettes had no established republication terms.
const split30 = `<g fill="url(#sg-split)">
  <circle cx="50" cy="15" r="12"/>
  <path d="M37 42Q37 30 50 30T63 42V72H37Z"/>
  <path d="M18 61L35 34H65L82 60M42 69L34 121M57 70L73 90L57 108" fill="none" stroke="url(#sg-split)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M17 45 28 45M21 46 9 124M71 45H82M77 46 90 124" fill="none" stroke="#566775" stroke-width="5" stroke-linecap="round"/>
</g>`
const split40 = `<g fill="url(#sg-split)">
  <circle cx="50" cy="18" r="12"/>
  <path d="M46 38L52 80H78L92 112M47 45L61 59H80" fill="none" stroke="url(#sg-split)" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M30 66A30 30 0 1 0 69 93" fill="none" stroke="url(#sg-split)" stroke-width="9" stroke-linecap="round"/>
</g>`
const rows = [[20,5,split],[30,45,split30],[40,85,split40]]

function symbols(mph, fatal, mid) {
  const icons = Array.from({length:10},(_,i) => {
    const figure = i === Math.floor(fatal/10) ? mid : i < fatal/10 ? '<use href="#sg-fatal"/>' : '<use href="#sg-walker"/>'
    return `<g transform="translate(${i*116+8} 0)">${figure}</g>`
  })
  return `<svg class="sg-pictures" viewBox="0 0 1488 132" aria-hidden="true" focusable="false">
    ${mph===20?`<defs><g id="sg-walker">${walker}</g><g id="sg-fatal">${standing}</g><linearGradient id="sg-split" gradientUnits="userSpaceOnUse" x1="0" x2="100"><stop offset="50%" stop-color="#e54f3b"/><stop offset="50%" stop-color="#007db6"/></linearGradient></defs>`:''}
    <g class="sg-car">${cars[mph]}</g>
    <g transform="translate(328 0)">${icons.join('')}</g>
  </svg>`
}

export function speedGraphic({t,es,escape,sources}) {
  const lang = es ? 'es' : 'en'
  const report = (id,page,name) =>
    `<a href="${escape(sources[id][2].split('#')[0])}#page=${page}">${name}</a>`
  const traffic = `<p class="sg-traffic" lang="${lang}">${t(
    'The posted limit on Maple was 30 mph. City staff reported an 85th percentile speed of 38 mph. About 85% of drivers traveled at or below that speed and 15% went faster. We don’t have the individual speed readings.',
    'El límite indicado en Maple era de 30 mph. Según el personal municipal, el percentil 85 fue de 38 mph. Cerca del 85 % de los conductores circulaba a esa velocidad o menos y el 15 % iba más rápido. No tenemos las mediciones individuales.'
  )}</p>`

  const outcome = (fatal) => t(`${100-fatal}% survived · ${fatal}% died`,`${100-fatal} % sobrevivió · ${fatal} % murió`)
  const impact = `<figure class="sg sg-impact" data-speed-impact lang="${lang}" aria-label="${t('Pedestrian survival by impact speed','Supervivencia de peatones según la velocidad del impacto')}">
    <div class="sg-panel">
      <p class="sg-help">${t('Choose an impact speed to highlight one row. Each row represents 100 pedestrians struck at that speed, based on historical estimates. Each figure represents ten people, five per half.',
        'Elige una velocidad de impacto para resaltar una fila. Cada fila representa a 100 peatones atropellados a esa velocidad, según estimaciones históricas. Cada figura equivale a diez personas, cinco por mitad.')}</p>
      <div class="sg-choice" role="group" aria-label="${t('Highlight an impact speed','Resaltar una velocidad de impacto')}" hidden>
        ${rows.map(([mph],i)=>`<button type="button" data-speed="${mph}" aria-pressed="${i===0}">${mph} mph</button>`).join('')}
      </div>
      <div class="sg-outcome estimate" role="status" aria-live="polite" aria-atomic="true" hidden></div>
      <div class="sg-key" aria-hidden="true">
        <span>${t('Died','Murieron')}</span><span>${t('Survived','Sobrevivieron')}</span>
      </div>
      ${rows.map(([mph,fatal,mid])=>`<div class="sg-row" data-mph="${mph}" aria-label="${mph} mph · ${outcome(fatal)}" role="img">
        ${symbols(mph,fatal,mid)}
        <div class="sg-chart" aria-hidden="true">
          <b>${mph} mph</b>
          <span class="sg-track"><i style="width:${fatal}%"></i></span>
          <span class="sg-values"><b>${fatal}%</b><b>${100-fatal}%</b></span>
        </div>
      </div>`).join('')}
    </div>
    <figcaption>
      <p>${t('The European Transport Safety Council reviewed these estimates in 1995. The U.S. National Transportation Safety Board cited the same figures in 2017. We calculated survival by subtracting each fatality percentage from 100%.',
        'El Consejo Europeo de Seguridad en el Transporte revisó estas estimaciones en 1995. La Junta Nacional de Seguridad en el Transporte de EE. UU. citó las mismas cifras en 2017. Restamos el porcentaje de muertes del 100 % para calcular la supervivencia.')}</p>
      <p class="sg-note">${t('Survival includes people with injuries. The crutch and wheelchair are illustrations. These estimates cannot predict any person’s injuries or chances of survival. We did not measure survival on Maple.',
        'La supervivencia incluye a personas lesionadas. La muleta y la silla de ruedas son ilustraciones. Estas cifras no permiten predecir las lesiones de una persona ni sus probabilidades de sobrevivir. No medimos la supervivencia en Maple.')}</p>
      <div class="sg-reports">${report(21,12,t('ETSC review, 1995 · p. 12','Revisión del ETSC, 1995 · pág. 12'))}
        ${report(22,23,t('NTSB report, 2017 · p. 11','Informe de la NTSB, 2017 · pág. 11'))}</div>
    </figcaption>
  </figure>`
  return {traffic, impact}
}
