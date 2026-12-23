// Source artwork from Part 3 Scene 5, Figures v6.
const walker = `<circle cx="55" cy="15" r="12.5" fill="var(--speed-survive)"/><path d="M20 57 Q33 33 50 38 Q58 40 67 49 Q72 53 81 53" fill="none" stroke="var(--speed-survive)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 37 L42 68 L74 121 M44 69 L28 121" fill="none" stroke="var(--speed-survive)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 41 L40 65" fill="none" stroke="var(--speed-survive)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`
const standing = `<circle cx="50" cy="15" r="12" fill="var(--speed-neutral)"/><path d="M36 43 Q36 30 50 30 Q64 30 64 43 L64 75 L36 75 Z" fill="var(--speed-neutral)"/><path d="M28 68 Q27 36 50 36 Q73 36 72 68" fill="none" stroke="var(--speed-neutral)" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 70 L42 121 M58 70 L58 121" fill="none" stroke="var(--speed-neutral)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`
const split = `<path d="M50 3 A12 12 0 0 0 50 27Z" fill="var(--speed-fatal)"/><path d="M50 3 A12 12 0 0 1 50 27Z" fill="var(--speed-survive)"/><path d="M50 30 Q21 30 23 68 A5.5 5.5 0 0 0 34 68 Q34 54 36 48 L36 121 A6.5 6.5 0 0 0 49 121 L49 76 L50 76Z" fill="var(--speed-fatal)"/><path d="M50 30 Q79 30 77 68 A5.5 5.5 0 0 1 66 68 Q66 54 64 48 L64 121 A6.5 6.5 0 0 1 51 121 L51 76 L50 76Z" fill="var(--speed-survive)"/>`
const cars = {
  20:`<path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/>`,
  30:`<path d="M54 68 L106 68" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 80 L100 80" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/>`,
  40:`<path d="M54 68 L106 68" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 80 L100 80" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 92 L94 92" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 104 L88 104" fill="none" stroke="var(--speed-motion)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 C264 53 278 51 300 60 Q319 68 321 88 Q323 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/>`
}

// Original vector drawings of the two poses in Scene 5 v6. Its 124-unit
// square starts four units down. The color break at 256 maps to x=50 in
// the figure's local coordinates, directly over the final bar boundary.
function pose(drawing) {
  return `<g transform="translate(-12 4) scale(0.2421875)" fill="url(#sg-split)">${drawing}</g>`
}
const split30 = pose(`
  <circle cx="365" cy="51" r="50"/>
  <path d="M322 118Q326 83 293 79C265 74 245 94 226 124Q192 171 185 211Q181 234 193 258L222 346Q232 372 255 366Q285 357 275 320L255 263L266 224L251 163L235 156L242 137Q252 107 276 105Q303 101 322 118Z"/>
  <path d="M270 367L253 488A28 28 0 0 1 197 480L210 392Q233 390 250 376Z"/>
  <path d="M207 324L227 371L176 343ZM170 350L217 378L188 392ZM162 346L172 382L126 361ZM122 368L170 397L139 411ZM113 368L132 418Q109 426 98 403Q90 380 113 368Z"/>
  <path d="M237 152L246 126Q252 113 264 112L274 111Q308 106 319 121L329 134Q332 142 320 144L313 137L301 127Q291 105 274 114Q264 119 257 140L256 154Q246 161 237 152Z"/>
  <g fill="none" stroke="url(#sg-split)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M283 130L311 265" stroke-width="37"/>
    <path class="sg-crutch" d="M256 150L292 313L328 348L345 305L313 145M286 274L298 271M324 265L337 262" stroke-width="11"/>
    <path d="M328 348L358 487" stroke-width="19"/>
  </g>`)
const split40 = pose(`
  <circle cx="286" cy="55" r="55"/>
  <path d="M137 322L116 192H92A17 17 0 0 1 92 158H130Q147 158 149 175L167 286Q148 302 137 322Z"/>
  <path d="M180 279V176Q180 124 232 124H291Q318 124 318 154V247Q309 245 305 233L294 202Q287 186 278 199L250 185L237 203V258Q204 261 180 279Z"/>
  <path d="M310 243H389Q413 243 410 264Q409 279 395 281L409 294L436 414H385L368 353Q357 318 350 312L318 278Z"/>
  <g fill="none" stroke="url(#sg-split)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M255 181L271 256L336 323" stroke-width="41"/>
    <path d="M346 353A103 103 0 1 1 253 289L266 303" stroke-width="31" stroke-linecap="butt"/>
    <circle cx="393" cy="468" r="30" stroke-width="24"/>
  </g>
  <circle cx="250" cy="393" r="26"/>`)
const dents = {
  20:`<path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 Q263 53 274 53 L286 58 Q292 60 298 59 Q312 63 319 77 L316 86 L320 94 Q320 102 309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/><path d="M315 82 L307 84 L313 88" fill="none" stroke="var(--panel)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  30:`<path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 Q260 51 267 49 L280 59 L291 62 L302 57 L313 68 L307 79 L316 84 L313 92 L317 99 L309 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/><path d="M302 75 L295 70 L284 71 L273 64" fill="none" stroke="var(--panel)" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M311 85 L304 88 L311 92" fill="none" stroke="var(--panel)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  40:`<path d="M65 100 Q61 96 65 82 L69 66 Q71 57 83 54 L103 48 C129 40 140 17 187 17 Q221 17 252 43 L260 52 L271 49 L280 63 L293 65 L302 54 L311 62 L303 76 L312 80 L306 91 L313 98 L308 102 L296 102 A26 26 0 0 0 244 102 L143 102 A26 26 0 0 0 91 102 L76 102 Q68 102 65 100Z" fill="var(--speed-car)"/><path d="M119 52 Q144 28 177 28 L179 52Z M187 28 Q215 28 241 52 L189 52Z" fill="var(--panel)"/><circle cx="117" cy="102" r="21" fill="var(--speed-car)"/><circle cx="270" cy="102" r="21" fill="var(--speed-car)"/><path d="M302 75 L295 70 L284 71 L273 64" fill="none" stroke="var(--panel)" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M311 85 L304 88 L311 92" fill="none" stroke="var(--panel)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M235 45 L226 41 L218 43 L207 36 M226 41 L222 51 M226 41 L230 36 M218 43 L212 50" fill="none" stroke="var(--speed-car)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M249 48 L241 46 L244 40 M241 46 L239 54 M241 46 L234 48" fill="none" stroke="var(--panel)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M289 71 L285 76" fill="none" stroke="var(--panel)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`
}

// Approach and fill lengths in the original 30 fps composition.
const rows = [
  {mph:20, fatal:5,  mid:split,   approach:30, fill:56},
  {mph:30, fatal:45, mid:split30, approach:20, fill:76},
  {mph:40, fatal:85, mid:split40, approach:15, fill:57}
]

function symbols({mph, fatal, mid}) {
  const whole = Math.floor(fatal/10)
  const figures = Array.from({length:10},(_,i) => `
    <g transform="translate(${328+i*116+8} 0)" data-figure>
      <use class="sg-ready" href="#sg-neutral"/>
      <use class="sg-survivor" href="#sg-walker"/>
      ${i===whole ? `<g class="sg-boundary">${mid}</g>` : ''}
      ${i<whole ? `<g class="sg-flight" fill="var(--speed-fatal)" stroke="var(--speed-fatal)" stroke-linecap="round" stroke-linejoin="round">
        <circle r="12" stroke="none"/><path stroke-width="18"/><path fill="none" stroke-width="10"/><path fill="none" stroke-width="9"/>
      </g>` : ''}
    </g>`)
  return `<svg class="sg-pictures" viewBox="0 0 1488 132" aria-hidden="true" focusable="false">
    ${mph===20?`<defs>
     <g id="sg-walker">${walker}</g><g id="sg-neutral">${standing}</g>
     <linearGradient id="sg-split" gradientUnits="userSpaceOnUse" x1="0" x2="512"><stop offset="50%" stop-color="var(--speed-fatal)"/><stop offset="50%" stop-color="var(--speed-survive)"/></linearGradient>
    </defs>`:''}
    <g class="sg-car" transform="translate(-445 0)"><g class="sg-approach">${cars[mph]}</g><g class="sg-impact-car">${dents[mph]}</g></g>
    ${figures.join('')}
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

  const labels = [
    t('Likely <br>survive','Suele <br>sobrevivir'),
    t('Toss <br>up','Casi <br>50/50'),
    t('Likely <br>fatal','Suele <br>morir')
  ]
  const impact = `<figure class="sg sg-impact" data-speed-impact lang="${lang}" aria-label="${t('Pedestrian survival by impact speed','Supervivencia de peatones según la velocidad del impacto')}">
    <div class="sg-panel">
      <div class="sg-heading">
        <h3>${t('Pedestrian survival by impact speed','Supervivencia según la velocidad del impacto')}</h3>
        <div class="sg-key"><span>${t('Fatality','Muerte')}</span><span>${t('Survival','Supervivencia')}</span></div>
      </div>
      <div class="sg-static">${rows.map(({mph,fatal})=>`<p><b>${mph} mph</b> · ${outcome(fatal)}</p>`).join('')}</div>
      <div class="sg-interactive" hidden>
        <div class="sg-instructions">
          <p class="sg-help">${t('Choose a row to see the impact. Choose it again to replay.','Elige una fila para ver el impacto. Tócala de nuevo para repetirlo.')}</p>
          <button type="button" class="sg-reset" disabled>${t('Reset chart','Reiniciar gráfica')}</button>
        </div>
        <span class="sg-outcome estimate" role="status" aria-live="polite" aria-atomic="true"></span>
        ${rows.map((row,i)=>{
          const {mph,fatal,approach,fill}=row
          return `<button class="sg-row" type="button" data-speed="${mph}" data-mph="${mph}" data-fatal="${fatal}" data-approach="${approach}" data-fill="${fill}"
            data-result="${mph} mph · ${outcome(fatal)}" aria-label="${t('Play impact at','Ver impacto a')} ${mph} mph" data-replay="${t('Replay impact at','Repetir impacto a')} ${mph} mph">
            <span class="sg-scene" aria-hidden="true">
              ${symbols(row)}
              <span class="sg-chart">
                <b class="sg-speed">${mph} <small>MPH</small></b>
                <span class="sg-track">
                  <span class="sg-lost"><span class="sg-amount"><b></b><span>${t('killed','murió')}</span></span></span>
                  <span class="sg-alive"><span class="sg-amount"><b></b><span>${t('survive','sobrevivió')}</span></span></span>
                  <span class="sg-start"><svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor"><path d="M4 2 17 10 4 18Z"/></svg>${t('Play impact','Ver impacto')}</span>
                </span>
              </span>
            </span>
            <span class="sg-caption" aria-hidden="true">
              <strong>${labels[i]}</strong>
              <span class="sg-play">↻ ${t('Replay','Repetir')}</span>
            </span>
          </button>`
        }).join('')}
      </div>
      <p class="sg-units">${t('Each row represents 100 people. Each figure stands for ten people. A half-red, half-blue figure represents five deaths and five survivors.',
        'Cada fila representa a 100 personas. Cada figura equivale a diez personas. Una figura mitad roja y mitad azul representa cinco muertes y cinco sobrevivientes.')}</p>
    </div>
    <figcaption>
      <p>${t('The European Transport Safety Council reviewed these estimates in 1995. The U.S. National Transportation Safety Board cited the same figures in 2017. We calculated survival by subtracting each fatality percentage from 100%.',
        'El Consejo Europeo de Seguridad en el Transporte revisó estas estimaciones en 1995. La Junta Nacional de Seguridad en el Transporte de EE. UU. citó las mismas cifras en 2017. Restamos el porcentaje de muertes del 100 % para calcular la supervivencia.')}</p>
      <p class="sg-note">${t('Survival includes people with injuries. The motion, crutch and wheelchair are illustrative. These estimates cannot predict any person’s injuries or chances of survival. We did not measure survival on Maple.',
        'La supervivencia incluye a personas lesionadas. El movimiento, la muleta y la silla de ruedas son ilustrativos. Estas cifras no permiten predecir las lesiones de una persona ni sus probabilidades de sobrevivir. No medimos la supervivencia en Maple.')}</p>
      <div class="sg-reports">${report(21,12,t('ETSC review, 1995 · p. 12','Revisión del ETSC, 1995 · pág. 12'))}
        ${report(22,23,t('NTSB report, 2017 · p. 11','Informe de la NTSB, 2017 · pág. 11'))}</div>
    </figcaption>
  </figure>`
  return {traffic, impact}
}
