import fs from 'node:fs'
import {sources} from '../library.mjs'
import {stories,extraNews} from '../public/crash-stories.js'

export function crashHistory({t,es,escape:h,base}){
 const rows=JSON.parse(fs.readFileSync(new URL('../public/data/crash-history.json',import.meta.url),'utf8'))
 const news={}
 for(const [id,ids] of Object.entries(extraNews)){
  news[id]=ids.map(i=>[sources[i][Number(es)],sources[i][2]])
 }
 const link=(id,label)=>`<a class="ch-profile" id="case-${id}" href="#case-${id}"><img src="/maple/media/crash-history/${stories[id].photo}.jpg" alt=""><span><b>${label}</b><small>${stories[id].age} ${t('years old','años')} · ${stories[id].place}</small></span><span aria-hidden="true">↗</span></a>`
 const years=[...new Set(rows.map(r=>r.date.slice(0,4)))]
 const select=(id,label,options)=>{
  const show=id==='severity'||id==='media'
  return `<fieldset class="ch-set" id="ch-${id}">
  <legend><button type="button" aria-controls="choices-${id}" aria-expanded="${show}">${label} <span></span></button></legend>
  <div id="choices-${id}" ${show?'':'hidden'}>
   <div class="ch-bulk">
    <button type="button" data-check="all">${t('Select all','Marcar todo')}</button>
    <button type="button" data-check="none">${t('Deselect all','Desmarcar todo')}</button>
   </div>
   ${options.filter(([key])=>key).map(([key,name])=>`<label><input type="checkbox"${id==='scope'&&key==='outside'?'':' checked'} name="${id}" value="${key}"><span>${id==='severity'?`<i data-sev="${key}"></i>`:''}${name}</span></label>`).join('')}</div>
 </fieldset>`
 }
 const button=(id,label,text=label)=>`<button type="button" data-act="${id}" aria-label="${label}" title="${label}">${text}</button>`
 const fullscreen=(id,label)=>`<button type="button" class="ch-full" aria-controls="${id}" aria-label="${label}" title="${label}">
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>
   <path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>
  </svg></button>`
 const all=t('All','Todos')
 const severity=[['',t('All severities','Toda gravedad')],['K',t('Fatal','Mortal')],['A',t('Suspected serious injury','Posible lesión grave')],['B',t('Suspected minor injury','Posible lesión leve')],['C',t('Possible injury','Posible lesión')],['N',t('No reported injury','Sin lesiones reportadas')],['99',t('Unknown','Sin determinar')]]
 const legend=severity.slice(1).map(([key,name])=>`<button type="button" aria-pressed="false"><i data-sev="${key}"></i>${name}</button>`).join('')
 const first=t('Street, person, date or report number','Calle, nombre, fecha o número de informe')
 const sort=(key,label)=>`<th scope="col"><button type="button" data-sort="${key}">${label} <span aria-hidden="true">↕</span></button></th>`
 return `<section id="crash-history" class="ch" data-news="${h(JSON.stringify(news))}">
  <aside class="ch-stories" aria-labelledby="ch-remember">
   <div><h2 id="ch-remember">${t('In their memory','En su memoria')}</h2><p>${t('Meet three of the people behind these records.','Conoce a tres personas detrás de estas cifras.')}</p></div>
   ${['21595302','18813906','21751799'].map(id=>link(id,stories[id].short)).join('')}
  </aside>
  <nav class="ch-jumps" aria-label="${t('Explore crash history','Explorar el historial')}">
   <a href="#crash-time">${t('Timeline','Cronología')}</a><a href="#crash-map">${t('Map','Mapa')}</a><a href="#records">${t('Table','Tabla')}</a><a href="#scope">${t('About the data','Datos y fuentes')}</a>
   <div class="ch-filter-actions">
    <button hidden id="ch-reset-all" type="reset" form="search-cases">${t('Reset all','Restablecer todo')}</button>
    <button type="button" data-act="filters" aria-controls="search-cases" aria-expanded="false">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h18l-7 8v7l-4 2v-9z"/></svg>
    ${t('Filters','Filtros')}<span hidden></span>
    </button>
   </div>
  </nav>
  <div class="ch-work">
   <form id="search-cases" role="search" aria-label="${t('Filters','Filtros')}" hidden>
    <div class="ch-drawer-head"><strong>${t('Filters','Filtros')}</strong>${button('dismiss',t('Close filters','Cerrar filtros'),'×')}
     <div><span id="ch-matches"></span><button type="reset">${t('Reset','Restablecer')}</button></div>
    </div>
    <div class="ch-options">
    <label class="ch-search">${t('Search crashes','Buscar choques')}<input type="search" id="ch-query" autocomplete="off" placeholder="${first}"></label>
    <p>${t('We initially exclude crashes outside or likely outside the corridor. Uncheck options to narrow results to any remaining choice in that group. Clearing a whole group shows no records.','Al inicio excluimos los choques que ocurrieron o probablemente ocurrieron fuera del corredor. Desmarca opciones para ver las coincidencias con las que quedan en ese grupo. Si desmarcas todo un grupo, no habrá resultados.')}</p>
    ${select('severity',t('Severity','Gravedad'),severity)}
    ${select('media',t('Available material','Material disponible'),[['',t('All records','Todos los registros')],['report',t('Police report & diagram','Informe y diagrama')],['animation',t('Any animation','Cualquier animación')],['scene',t('Dedicated scene','Escena individual')],['reel',t('Shared animation','Animación conjunta')],['story',t('In their memory','En su memoria')],['news',t('News coverage','Noticias')]])}
    ${select('scope',t('Location review','Ubicación'),[['',t('All locations','Todos los lugares')],['include',t('On Maple','En Maple')],['nearby',t('Nearby deaths','Muertes cercanas')],['likely_include',t('Likely on Maple','Probablemente en Maple')],['review',t('Uncertain','Ubicación incierta')],['outside',t('Outside or likely outside','Fuera o probablemente fuera')]])}
    ${select('series',t('Collection','Colección'),[['',t('All searches','Todas las búsquedas')],['film',t('Original film map','Mapa original del documental')],['primary',t('Maple as primary street','Maple como calle principal')],['study',t('58-month injury study','Estudio de lesiones de 58 meses')],['december',t('December 2026 search','Búsqueda de diciembre de 2026')],['fars',t('Federal fatal records','Registros mortales federales')]])}
    ${select('mode',t('People involved','Personas involucradas'),[['',all],['walk',t('Pedestrian','Peatón')],['bike',t('Cyclist','Ciclista')],['moto',t('Motorcyclist','Motociclista')]])}
    ${select('year',t('Year','Año'),[['',t('All years','Todos los años')],...years.map(y=>[y,y])])}
    <div class="ch-dates">
    <label>${t('From','Desde')}<input type="date" id="ch-from" min="2001-01-01"></label>
    <label>${t('Through','Hasta')}<input type="date" id="ch-to" min="2001-01-01"></label>
    </div>
    </div>
   </form>
   <div class="ch-main">
   <div class="ch-overview">
    <div class="ch-stats" aria-hidden="true">
     ${['crashes','injuries','deaths'].map(key=>`<div id="ch-${key}" hidden><strong>0</strong> <span></span></div>`).join('')}
    </div>
    <div role="status" aria-atomic="true" id="ch-count">${t('Loading records…','Cargando registros…')}</div>
    <p id="ch-caption"><span id="ch-total"></span>${t('Filters apply to the timeline, map and table. Our records include nearby streets and possible matches outside the corridor.','Los filtros se aplican a la cronología, al mapa y a la tabla. Incluimos calles cercanas y posibles coincidencias fuera del corredor.')} <span id="ch-injury-note"></span><a href="#scope">${t('Coverage and limits','Cobertura y límites')}</a></p>
   </div>
  <noscript><p>${t('Enable JavaScript to explore the records.','Activa JavaScript para explorar los registros.')} <a href="/maple/data/crash-history.json">${t('Download the data','Descargar datos')} (JSON)</a></p></noscript>
  <div class="ch-empty" hidden><b>${t('No crashes match these filters.','No hay coincidencias.')}</b> <button data-act="clear">${t('Reset filters','Restablecer filtros')}</button></div>
  <section class="ch-panel" id="crash-time">
   <div class="ch-top"><div><h2>${t('When crashes happened','Cuándo ocurrieron los choques')}</h2><p><span class="ch-mouse-help">${t('One dot per crash. Hover or tap for details. Drag, scroll horizontally or use Shift + wheel to pan.','Un punto por choque. Pasa el cursor o toca un punto. Selecciona una categoría de gravedad para resaltarla y vuelve a seleccionarla para quitar el resaltado. Arrastra, desplázate horizontalmente o usa Mayús + rueda para recorrer las fechas. Usa ← y → para elegir un choque o Mayús + flecha para saltar por fecha.')}</span><span class="ch-touch-help">${t('Tap a dot for crash details. Drag sideways to move through time or pinch to zoom. Tap a severity below to highlight it in both views.','Toca un punto para ver el choque. Desliza hacia los lados para recorrer las fechas o usa dos dedos para cambiar el zoom. Toca una categoría de gravedad para resaltarla en ambas vistas.')}</span> ${t('Dark shading marks 2001–2015, when we have only fatal crash records from FARS. Yellow marks the City’s 58-month study period (January 2019–October 2023). A gap can also mean missing data.','El sombreado oscuro indica 2001–2015, cuando solo tenemos registros de choques mortales de FARS. El amarillo indica los 58 meses del estudio municipal (enero de 2019 a octubre de 2023). Los espacios vacíos pueden indicar datos incompletos.')}</p></div></div>

   <div class="compact-toolbar ch-time-tools" role="group" aria-label="${t('Timeline controls','Controles de la cronología')}">
    <div class="ch-tools ch-scale">
     <div class="ch-ruler">
      <div class="ch-ticks">${[['all','since 2001','desde 2001'],['since2016','since 2016','desde 2016'],['yr','Year','Año'],['mo','Month','Mes'],['wk','Week','Semana']].map(([key,en,es])=>button(key,t(en,es))).join('')}</div>
      <input id="ch-zoom" aria-label="${t('Timeline zoom','Escala de tiempo')}" type="range" min="0" max="1000" step="1" value="0">
     </div>
    </div>
    <label>${t('Jump to','Ir a')} <input type="date" id="ch-jump" min="2001-01-01"></label>
    <label class="ch-follow"><input type="checkbox" id="ch-follow">${t('Filter all charts by visible timeline range','Filtrar todos los gráficos por el intervalo visible en la cronología')}</label>
    ${fullscreen('crash-time',t('View timeline fullscreen','Ver cronología en pantalla completa'))}
   </div>
   <div class="ch-track"><canvas id="ch-timeline" tabindex="0" role="group" aria-label="${t('Crash timeline. Arrow keys move between crashes. Shift plus an arrow jumps by date. Press Enter to open a record.','Cronología. Usa las flechas para recorrer los choques. Mayús y una flecha saltan por fecha. Pulsa Intro para abrir un registro.')}"></canvas>
    <button type="button" id="ch-study-zoom" hidden aria-controls="ch-timeline" aria-label="${t('Zoom to the City study, January 2019 through October 2023','Ampliar el estudio municipal de enero de 2019 a octubre de 2023')}"></button>
    <div class="ch-time-status"><div class="ch-legend">${legend}</div><span id="ch-range" aria-live="polite"></span><span id="ch-visible"></span></div>
   </div>
  </section>
  <section class="ch-panel" id="crash-map">
    <div class="ch-top"><div><h2>${t('Where crashes happened','Dónde ocurrieron los choques')}</h2>
    <p>${t('Drag to pan. Use the arrows or twist with two fingers to rotate. Select a dot for a crash or a number for a group. Select a black label to zoom to a place in the film. Yellow diamonds mark approximate locations.','Arrastra para mover el mapa. Usa las flechas o gira con dos dedos para rotarlo. Selecciona un punto para ver un choque o un número para ver un grupo. Selecciona una etiqueta negra para acercarte a un lugar del documental. Los rombos amarillos indican ubicaciones aproximadas.')}</p></div></div>
    <div class="compact-toolbar ch-map-tools" role="group" aria-label="${t('Map controls','Controles del mapa')}">
     <div class="ch-tools">${button('street',t('Street','Calles'))}${button('satellite',t('Satellite','Satélite'))}</div>
     <div class="ch-tools">${button('left',t('Rotate counterclockwise','Girar a la izquierda'),'↶')}${button('north',t('Reset north up','Restablecer el norte arriba'),'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="var(--alert)" d="M10 0 16 11 10 9 4 11Z"/><path fill="currentColor" d="M10 20 16 11 10 9 4 11Z"/></svg><span>0°</span>')}${button('right',t('Rotate clockwise','Girar a la derecha'),'↷')}</div>
     <div class="ch-tools">${button('out',t('Zoom map out','Alejar mapa'),'−')}${button('in',t('Zoom map in','Acercar mapa'),'+')}${button('fit',t('Fit map','Ajustar mapa'))}${fullscreen('crash-map',t('View map fullscreen','Ver mapa en pantalla completa'))}</div>
    </div>
    <div id="ch-map"><div id="ch-gl" role="region" aria-label="${t('Maple Avenue crash map','Mapa de choques de Maple Avenue')}"></div><div class="ch-markers"></div>
    <div class="ch-map-overlay"><div class="ch-legend">${legend}
     <button type="button" data-act="film-locations" aria-pressed="true"><i aria-hidden="true"></i>${t('Film locations','Lugares del documental')}</button>
    </div><span id="ch-map-count"></span><span><a href="https://maplibre.org/">MapLibre</a> · <span id="ch-street-credit"><a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></span><a id="ch-satellite-credit" hidden href="https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer">USDA, USGS The National Map</a></span></div>
    </div>
    <p role="status" hidden id="ch-tile-error">${t('Some tiles could not load. Try switching map views.','Faltan partes del mapa. Prueba cambiar de vista.')}</p>
  </section>
  <section id="records" class="ch-panel">
   <div class="ch-top"><div><h2>${t('Crash records','Registros de choques')}</h2><p>${t('Choose a row to open its record. Select a heading to sort. A dash means we have no file. Shared animations show several crashes together.','Selecciona una fila para abrir el registro o una columna para ordenar. Una raya indica que no tenemos el archivo. Las animaciones conjuntas muestran varios choques.')}</p></div>
   </div>
   <table class="ch-table"><thead><tr>${sort('date',t('Date & time','Fecha y hora'))}${sort('location',t('Location','Lugar'))}${sort('sev',t('Severity','Gravedad'))}${sort('report',t('Report','Informe'))}${sort('animation',t('Animation','Animación'))}</tr></thead><tbody></tbody></table>
   <div class="compact-toolbar ch-pages" role="group" aria-label="${t('Crash record pages','Páginas de registros')}"></div>
  </section>
  <details id="scope"><summary>${t('What do these records cover?','¿Qué cubren estos registros?')}</summary>
   <p>${t('We combined federal fatal crash records from 2001 onward with Texas crash searches beginning in 2016. The most recent search was processed December 21, 2026. It includes a December 6 crash on Maple and candidates through December 8. The timeline extends to today. Empty periods can reflect missing coverage or delayed reporting.','Combinamos registros federales de choques mortales desde 2001 con búsquedas de Texas desde 2016. La última consulta se procesó el 21 de diciembre de 2026. Incluye un choque en Maple el 6 de diciembre y casos candidatos hasta el 8. La cronología llega hasta hoy. Los períodos vacíos pueden reflejar falta de datos o informes tardíos.')}</p>
   <p>${t('One record represents one crash, even if several people died. We matched overlapping searches by crash ID. The full collection includes nearby and excluded cases so you can inspect the boundaries. Use Filters to limit the results to Maple or to the collection used in the film.','Cada registro representa un choque, incluso si murieron varias personas. Unimos búsquedas por número de choque. Se incluyen casos cercanos y descartados para revisar los límites. Usa Filtros para limitar los resultados a Maple o a la colección del documental.')}</p>
   <p>${t('The original film map combined 746 nonfatal crashes with 18 fatal crashes on or near Maple. The Kings Road death was added later. The separate primary-street series has 685 records. Do not add the series together.','El mapa original combinó 746 choques sin muertes con 18 mortales en Maple o sus inmediaciones. El caso mortal de Kings Road se añadió después. La serie con Maple como calle principal tiene 685 registros. Las series se superponen.')}</p>
   <p>${t('For the 58-month study, we searched Texas records independently of the City of Dallas. From January 2019 through October 2023, we found 109 nonfatal injury crashes listing Maple as the primary street. Seven were marked as suspected serious. The Shipp Channel reported eight. Slight differences in the search criteria could explain the gap.','Para el estudio de 58 meses, consultamos los registros de Texas independientemente de la Ciudad de Dallas. Entre enero de 2019 y octubre de 2023 encontramos 109 choques con lesiones sin muertes que indican Maple como calle principal. Siete se clasificaron como posibles lesiones graves. The Shipp Channel informó de ocho. Pequeñas diferencias en los criterios de búsqueda podrían explicar la diferencia.')}</p>
   <p>${t('Police severity codes describe the initial report. They may differ from medical findings. Road user and vehicle data are incomplete. Pins are approximate, particularly at intersections. Five early cases lack confirmed coordinates.','La gravedad corresponde al informe policial inicial y puede diferir del diagnóstico médico. La información de usuarios y vehículos es incompleta. Los puntos son aproximados, sobre todo en los cruces. Cinco casos antiguos no tienen coordenadas confirmadas.')}</p>
   <p><a href="https://cris.dot.state.tx.us/public/Query/app/home">TxDOT CRIS</a> · <a href="https://www.nhtsa.gov/research-data/fatality-analysis-reporting-system-fars">NHTSA FARS</a> · <a href="${base}sources/">${t('Research Library','Biblioteca de investigación')}</a> · <a href="/maple/data/crash-history.json" download>${t('All records','Todos los registros')} (JSON)</a></p>
  </details>
   </div>
  </div>
  <dialog class="ch-dialog" aria-labelledby="ch-title"><div class="ch-dock"><button type="button" data-act="back" hidden>← ${t('Group','Grupo')}</button><button type="button" data-act="copy">${t('Copy link','Copiar enlace')}</button><span role="status" id="ch-notice"></span>${button('close',t('Close','Cerrar'),'×')}</div><div class="ch-content"></div></dialog>
  <div id="ch-tip" role="tooltip" hidden></div>
 </section>`
}
