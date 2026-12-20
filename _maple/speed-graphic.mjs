// Source artwork from Speedometer Light.svg and Part 3 Scene 5, Figures v6.
// The original markings use 4° per mph around a 500,500 pivot.
const dial = `<g>
    <path d="M111.155 724.5 C2.206 535.796 44.47 296.107 211.388 156.046 C378.307 15.985 621.693 15.985 788.612 156.046 C955.53 296.107 997.794 535.796 888.845 724.5 L855.07 705 C954.556 532.687 915.963 313.817 763.543 185.922 C611.123 58.026 388.877 58.026 236.457 185.922 C84.037 313.817 45.444 532.687 144.93 705 Z" fill="#22b3a1"/>
  </g>
  <g>
    <path d="M500 51 C660.412 51 808.639 136.579 888.845 275.5 C969.052 414.421 969.052 585.579 888.845 724.5 L855.07 705 C928.31 578.146 928.31 421.854 855.07 295 C781.831 168.146 646.479 90 500 90 Z" fill="#ed3944"/>
  </g>
  <g>
    <polygon points="199.391,679.33 161.286,701.33 156.286,692.67 194.391,670.67" fill="#152738"/>
    <polygon points="161.133,667.502 146.752,674.516 144.998,670.921 159.379,663.907" fill="#374d5d"/>
    <polygon points="150.274,643.456 135.439,649.449 133.94,645.741 148.775,639.747" fill="#374d5d"/>
    <polygon points="141.119,618.711 125.902,623.655 124.666,619.851 139.883,614.906" fill="#374d5d"/>
    <polygon points="133.712,593.387 118.187,597.258 117.22,593.377 132.744,589.506" fill="#374d5d"/>
    <polygon points="144.194,566.8 112.68,572.357 111.291,564.478 142.805,558.921" fill="#152738"/>
    <polygon points="124.28,541.501 108.367,543.173 107.949,539.195 123.862,537.523" fill="#374d5d"/>
    <polygon points="122.3,515.191 106.31,515.749 106.17,511.752 122.16,511.193" fill="#374d5d"/>
    <polygon points="122.16,488.807 106.17,488.248 106.31,484.251 122.3,484.809" fill="#374d5d"/>
    <polygon points="123.862,462.477 107.949,460.805 108.367,456.827 124.28,458.499" fill="#374d5d"/>
    <polygon points="154.449,444.147 111.118,436.507 112.854,426.659 156.185,434.299" fill="#152738"/>
    <polygon points="132.744,410.494 117.22,406.623 118.187,402.742 133.712,406.613" fill="#374d5d"/>
    <polygon points="139.883,385.094 124.666,380.149 125.902,376.345 141.119,381.289" fill="#374d5d"/>
    <polygon points="148.775,360.253 133.94,354.259 135.439,350.551 150.274,356.544" fill="#374d5d"/>
    <polygon points="159.379,336.093 144.998,329.079 146.752,325.484 161.133,332.498" fill="#374d5d"/>
    <polygon points="184.499,322.464 156.786,306.464 160.786,299.536 188.499,315.536" fill="#152738"/>
    <polygon points="185.505,290.283 172.241,281.336 174.478,278.02 187.742,286.967" fill="#374d5d"/>
    <polygon points="200.901,268.856 188.292,259.005 190.755,255.853 203.363,265.704" fill="#374d5d"/>
    <polygon points="217.753,248.555 205.863,237.849 208.539,234.876 220.429,245.582" fill="#374d5d"/>
    <polygon points="235.981,229.479 224.866,217.969 227.743,215.191 238.858,226.7" fill="#374d5d"/>
    <polygon points="271.194,235.098 242.911,201.392 250.572,194.965 278.855,228.671" fill="#152738"/>
    <polygon points="276.199,195.367 266.795,182.423 270.031,180.072 279.435,193.016" fill="#374d5d"/>
    <polygon points="297.994,180.498 289.516,166.929 292.908,164.809 301.387,178.378" fill="#374d5d"/>
    <polygon points="320.774,167.185 313.262,153.058 316.794,151.18 324.306,165.307" fill="#374d5d"/>
    <polygon points="344.426,155.493 337.919,140.877 341.573,139.25 348.081,153.866" fill="#374d5d"/>
    <polygon points="372.43,161.199 361.485,131.129 369.003,128.393 379.947,158.463" fill="#152738"/>
    <polygon points="393.887,137.194 389.476,121.814 393.321,120.712 397.732,136.092" fill="#374d5d"/>
    <polygon points="419.453,130.676 416.127,115.026 420.039,114.194 423.366,129.844" fill="#374d5d"/>
    <polygon points="445.412,125.957 443.185,110.113 447.146,109.556 449.373,125.4" fill="#374d5d"/>
    <polygon points="471.637,123.06 470.521,107.099 474.511,106.82 475.627,122.781" fill="#374d5d"/>
    <rect x="495" y="106" width="10" height="44" fill="#152738"/>
    <polygon points="524.373,122.781 525.489,106.82 529.479,107.099 528.363,123.06" fill="#374d5d"/>
    <polygon points="550.627,125.4 552.854,109.556 556.815,110.113 554.588,125.957" fill="#374d5d"/>
    <polygon points="576.634,129.844 579.961,114.194 583.874,115.026 580.547,130.676" fill="#374d5d"/>
    <polygon points="602.268,136.092 606.679,120.712 610.524,121.814 606.113,137.194" fill="#374d5d"/>
    <polygon points="620.053,158.463 630.997,128.393 638.515,131.129 627.57,161.199" fill="#152738"/>
    <polygon points="651.919,153.866 658.427,139.25 662.081,140.877 655.573,155.493" fill="#374d5d"/>
    <polygon points="675.694,165.307 683.206,151.18 686.738,153.058 679.226,167.185" fill="#374d5d"/>
    <polygon points="698.613,178.378 707.092,164.809 710.484,166.929 702.006,180.498" fill="#374d5d"/>
    <polygon points="720.565,193.016 729.969,180.072 733.205,182.423 723.801,195.367" fill="#374d5d"/>
    <polygon points="721.145,228.671 749.428,194.965 757.088,201.392 728.806,235.098" fill="#152738"/>
    <polygon points="761.142,226.7 772.257,215.191 775.134,217.969 764.019,229.479" fill="#374d5d"/>
    <polygon points="779.571,245.582 791.461,234.876 794.137,237.849 782.247,248.555" fill="#374d5d"/>
    <polygon points="796.637,265.704 809.245,255.853 811.708,259.005 799.099,268.856" fill="#374d5d"/>
    <polygon points="812.258,286.967 825.522,278.02 827.759,281.336 814.495,290.283" fill="#374d5d"/>
    <polygon points="811.501,315.536 839.214,299.536 843.214,306.464 815.501,322.464" fill="#152738"/>
    <polygon points="838.867,332.498 853.248,325.484 855.002,329.079 840.621,336.093" fill="#374d5d"/>
    <polygon points="849.726,356.544 864.561,350.551 866.06,354.259 851.225,360.253" fill="#374d5d"/>
    <polygon points="858.881,381.289 874.098,376.345 875.334,380.149 860.117,385.094" fill="#374d5d"/>
    <polygon points="866.288,406.613 881.813,402.742 882.78,406.623 867.256,410.494" fill="#374d5d"/>
    <polygon points="843.814,434.299 887.146,426.659 888.883,436.507 845.551,444.147" fill="#152738"/>
    <polygon points="875.72,458.499 891.633,456.827 892.051,460.805 876.138,462.477" fill="#374d5d"/>
    <polygon points="877.7,484.809 893.69,484.251 893.83,488.248 877.84,488.807" fill="#374d5d"/>
    <polygon points="877.84,511.193 893.83,511.752 893.69,515.749 877.7,515.191" fill="#374d5d"/>
    <polygon points="876.138,537.523 892.051,539.195 891.633,543.173 875.72,541.501" fill="#374d5d"/>
    <polygon points="857.195,558.921 888.709,564.478 887.32,572.357 855.806,566.8" fill="#152738"/>
    <polygon points="867.256,589.506 882.78,593.377 881.813,597.258 866.288,593.387" fill="#374d5d"/>
    <polygon points="860.117,614.906 875.334,619.851 874.098,623.655 858.881,618.711" fill="#374d5d"/>
    <polygon points="851.225,639.747 866.06,645.741 864.561,649.449 849.726,643.456" fill="#374d5d"/>
    <polygon points="840.621,663.907 855.002,670.921 853.248,674.516 838.867,667.502" fill="#374d5d"/>
    <polygon points="805.609,670.67 843.714,692.67 838.714,701.33 800.609,679.33" fill="#152738"/>
  </g>
  <g>
    <text transform="matrix(1 0 0 1 247.987 669.5)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">0</tspan></text>
    <text transform="matrix(1 0 0 1 213.421 473.468)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">10</tspan></text>
    <text transform="matrix(1 0 0 1 312.949 301.081)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">20</tspan></text>
    <text transform="matrix(1 0 0 1 500 233)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">30</tspan></text>
    <text transform="matrix(1 0 0 1 687.051 301.081)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">40</tspan></text>
    <text transform="matrix(1 0 0 1 786.579 473.468)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">50</tspan></text>
    <text transform="matrix(1 0 0 1 752.013 669.5)" x="0" y="0" font-size="68" font-weight="bold" fill="#152738" text-anchor="middle"><tspan x="0" y="0">60</tspan></text>
    <text transform="matrix(1 0 0 1 500 809)" x="0" y="0" font-size="46" font-weight="bold" fill="#293f50" text-anchor="middle"><tspan x="0" y="0">MPH</tspan></text>
  </g>`
const pointer = `<polygon points="286.324,619.902 488.5,480.081 561.282,446.144 577.282,473.856 511.5,519.919 289.324,625.098" fill="#db182c"/>
    <circle cx="500" cy="500" r="49" fill="#db182c"/>
    <circle cx="500" cy="500" r="28" fill="#112130"/>
    <circle cx="500" cy="500" r="13" fill="#db182c"/>`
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

function gauges() {
  const face = (speed,x) => `<g transform="translate(${x} 0)">
      <use href="#sg-face"/>
      <g data-needle="${speed}" transform="rotate(${speed*4} 500 500)">${pointer}</g>
    </g>`
  return `<svg class="sg-gauges" viewBox="0 0 2500 860" aria-hidden="true" focusable="false">
    <defs><g id="sg-face">${dial}</g></defs>
    ${face(38,0)}
    <g transform="translate(1040 112)" text-anchor="middle" fill="#171815">
      <rect width="420" height="548" rx="36" fill="white" stroke="#171815" stroke-width="7"/>
      <rect x="18" y="18" width="384" height="512" rx="27" fill="none" stroke="#171815" stroke-width="14"/>
      <g font-family="Arial, sans-serif" font-weight="700">
        <text x="210" y="129" font-size="86" letter-spacing="1">SPEED</text>
        <text x="210" y="228" font-size="86" letter-spacing="9">LIMIT</text>
        <text x="210" y="470" font-size="272" letter-spacing="-7">30</text>
      </g>
    </g>
    ${face(30,1500)}
  </svg>`
}

export function speedGraphic({t,es,escape,sources}) {
  const lang = es ? 'es' : 'en'
  const report = (id,page,name) =>
    `<a href="${escape(sources[id][2].split('#')[0])}#page=${page}">${name}</a>`
  const traffic = `<figure class="sg sg-traffic" data-speed-dials lang="${lang}" aria-label="${t('Traffic speeds on Maple Avenue','Velocidades de circulación en Maple Avenue')}">
    <div class="sg-panel">
      ${gauges()}
      <div class="sg-labels">
        <div><strong>38 mph</strong>${t('85th percentile','Percentil 85')}</div>
        <div><strong>30 mph</strong>${t('Posted limit','Límite indicado')}</div>
      </div>
      <div class="sg-run" hidden>
        <button type="button">${t('Run the dials','Ver los diales')}</button>
        <input type="range" min="0" max="120" step="1" value="120" aria-label="${t('Move both speedometer needles','Mover las dos agujas')}">
      </div>
      <p class="sg-motion" hidden>${t('Drag the slider to compare the needles. We drew these movements to illustrate the two speeds.','Mueve el control para comparar las agujas. Dibujamos los movimientos para ilustrar las dos velocidades.')}</p>
    </div>
    <figcaption>
      <p>${t('City staff put the 85th percentile at 38 mph on four-lane Maple, 8 mph above the limit. About 85% of drivers traveled at or below 38 mph. The other 15% went faster.',
        'Según el personal municipal, en Maple con cuatro carriles el percentil 85 fue de 38 mph, 8 mph por encima del límite. Cerca del 85 % de los conductores circulaba a 38 mph o menos. El otro 15 % iba más rápido.')}</p>
      <p class="sg-note">${t('The film cites the City’s summary. We don’t have the individual speed readings. A driver may slow down before a collision, so the impact speed can differ.',
        'La película cita el resumen de la Ciudad. No tenemos las mediciones individuales. Si el conductor frena antes de un choque, la velocidad del impacto puede ser menor.')}</p>
    </figcaption>
  </figure>`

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
