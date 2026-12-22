// Three steps per exhibit, localized at build time so instructions are available before JS loads.
export const guide=steps=>`<ol class="guide">${steps.map(([h,p])=>`<li><strong>${h}</strong>${p}</li>`).join('')}</ol>`
export function tools({t,es,url,ref,link,icon,historyHTML,related,name,page}){
 const jumps=(id,links)=>`<nav class="jumps" aria-label="${id}">${links.map(([to,label])=>`<a href="#${to}">${label}</a>`).join('')}</nav>`
 const math=`${jumps(name('math'),[['crash-types',t('Crash types','Tipos de choque')],['totals',t('Different totals','Totales distintos')],['deaths',t('19 deaths','19 muertes')],['injuries',t('7 or 8?','¿7 u 8?')],['distance',t('85% off Maple?','¿85% fuera de Maple?')],['forecast',t('Traffic forecasts','Pronósticos')]])}
 <section id="crash-types"><h2>${t('Four types of crashes','Cuatro tipos de choque')}</h2>
 <p>${t('From January 2018 through June 2023, Dallas recorded 463 crashes on Maple between Oak Lawn and Mockingbird. Four types accounted for <strong>379 of 463 crashes (81.9%)</strong>.','De enero de 2018 a junio de 2023, Dallas registró 463 choques en Maple entre Oak Lawn y Mockingbird. Cuatro tipos sumaron <strong>379 de los 463 choques (81.9 %)</strong>.')}</p>
 <p>${t('The city counted 126 right-angle crashes, 113 left-turn crashes, 82 rear-end crashes and 58 sideswipes.','La ciudad contó 126 choques en ángulo recto, 113 por giro a la izquierda, 82 por alcance y 58 roces laterales.')}</p>
 <div class="proof">${ref(26,t('City crash table, page 4','Tabla municipal de choques, pág. 4')).replace('#page=9','#page=4')}<a download href="/maple/data/types.csv">${t('Download crash counts (CSV)','Descargar conteos de choques (CSV)')} ${icon('down')}</a></div>
 </section>
 <h2 class="readingtitle">${t('Other numbers in the film','Otras cifras de la película')}</h2>`
 const timeline=`${guide(t([['Choose a topic','See all events or follow one thread, like street design.'],['Narrow the dates','Pick an era, or search for a year, place or name.'],['Follow an event','Use its date to link to it. Related links open documents or exhibits.']],[['Elige un tema','Consulta todo o sigue un tema como el diseño vial.'],['Acota las fechas','Elige una época o busca un año, un lugar o un nombre.'],['Sigue un evento','La fecha enlaza al evento. Los enlaces relacionados abren documentos o exhibiciones.']]))}
 <div class="history-tools"><div class="choices" id="topics" role="group" aria-label="${t('Topic','Tema')}"></div>
 <label>${t('Period','Período')}<select id="era"><option value="">${t('All years','Todos los años')}</option><option>1922–1999</option><option>2000–2009</option><option>2010–2019</option><option>2020–2026</option><option>2027–2045</option></select></label>
 <label>${t('Find an event','Buscar un evento')}<input type="search" id="event-query" placeholder="${t('Year, place or topic','Año, lugar o tema')}"></label>
 <button class="textbtn" id="reset-history">${t('Reset filters','Quitar filtros')}</button></div>
 <div class="history-status"><span id="found" role="status"></span><a href="#topics">${t('Change filters','Cambiar filtros')} ↑</a></div>
 <div class="paper" id="history">${historyHTML}</div>${related(['worth-the-drive','sources','downloads'])}`
 const steps={
 compare:guide(t([['Choose a street','Select Maple or Greenville to locate it on the map.'],['Compare the lanes','Switch between the layouts. Only Greenville shows a completed change.'],['Check the trend','Below the map, compare beverage receipts in 2019 and 2025.']],[['Elige una calle','Selecciona Maple o Greenville para ubicarla.'],['Compara carriles','Alterna los diseños. Solo Greenville muestra un cambio ya realizado.'],['Mira la tendencia','Bajo el mapa compara los ingresos por bebidas en 2019 y 2025.']])),
 action:guide(t([
  ['Watch Maple Avenue','See the full documentary on YouTube.'],
  ['Choose what to send','Share just the link or personalize the invitation below.'],
  ['Share the film','Use your phone’s share menu or copy and paste into a text or email.']
 ],[
  ['Mira Maple Avenue','Ve el documental completo en YouTube.'],
  ['Elige qué enviar','Comparte solo el enlace o personaliza la invitación de abajo.'],
  ['Comparte el documental','Usa el menú de tu teléfono para compartir o copia y pega el texto en un mensaje o correo.']
 ])),
 playback:guide(t([['Pick a scene','Choose a location or an ambulance layout.'],['Press play','The clips are silent. Drag the time bar to revisit a moment.'],['Read the context','See the notes for each clip and the related chapters below.']],[['Elige una escena','Busca un lugar o un caso de ambulancia.'],['Pulsa reproducir','Los videos no tienen sonido. Arrastra la barra para volver a un momento.'],['Consulta el contexto','Lee la nota de cada video y los capítulos relacionados al final.']]))
 }
 return {math,timeline,steps}
}
