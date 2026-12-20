export function chapterMap({t,es}) {
  const stops = [
    [0,219,t('19 deaths','19 muertes'),
     t('Each red dot represents one person killed. From January 2001 through August 7, 2026, 18 crashes took 19 lives. Two people died in the same crash in June 2004.',
       'Cada punto rojo representa a una persona que murió. Entre enero de 2001 y el 7 de agosto de 2026, 19 personas murieron en 18 choques. En junio de 2004, dos personas murieron en un mismo choque.')],
    [230,324,t('0.4 miles','0.4 millas'),
     t('The oval marks about 0.4 miles of Maple. Eleven crashes here took 12 of those 19 lives. We separated nearby dots so you can see each one.',
       'El óvalo abarca unas 0.4 millas de Maple. En ese tramo, 11 choques se cobraron 12 de las 19 vidas. Separamos los puntos cercanos para que se distinga cada uno.')],
    [430,606,t('680+ crashes','680+ choques'),
     t('Each blue dot represents one reported nonfatal crash. The film says “over 680.” We mapped 746 from January 2016 through November 3, 2026.',
       'Cada punto azul representa un choque registrado sin víctimas mortales. La película dice «más de 680». En el mapa aparecen 746, desde enero de 2016 hasta el 3 de noviembre de 2026.')],
    [666,748,t('Per week','Por semana'),
     t('Over those nearly 11 years, 746 reported nonfatal crashes come to about 1.3 a week. This is an average across the whole stretch from Mockingbird Lane to Oak Lawn Avenue.',
       'Durante esos casi 11 años, los 746 choques registrados sin víctimas mortales equivalen a unos 1.3 por semana. Es el promedio de todo el tramo entre Mockingbird Lane y Oak Lawn Avenue.')]
  ]
  return `<section id="crash-map" class="cm" data-chapter-map lang="${es?'es':'en'}" aria-labelledby="cm-title">
    <h2 id="cm-title">${t('Where did the crashes happen?','¿Dónde ocurrieron los choques?')}</h2>
    <p>${t('Twelve of the 19 people on this map died in crashes along just 0.4 miles of Maple.','Doce de las 19 personas que aparecen en este mapa murieron en choques en apenas 0.4 millas de Maple.')}</p>
    <p class="cm-tip" hidden>${t('Play the map or choose a moment to pause there. Drag the slider to look closer.','Reproduce el mapa o elige un momento para detenerlo ahí. Mueve el control para examinarlo paso a paso.')}</p>
    <div class="cm-stage">
      <video controls muted playsinline preload="none" width="1280" height="720" poster="/maple/media/chapter-map/cluster.webp" aria-label="${t('Map of crashes on Maple Avenue. Silent film excerpt in English.','Mapa de choques en Maple Avenue. Fragmento sin sonido, con texto en inglés.')}" aria-describedby="cm-copy" src="/maple/media/chapter-map/crashes.mp4"></video>
      <div class="cm-controls" hidden>
        <button type="button" class="cm-toggle">${t('Play','Reproducir')}</button>
        <input type="range" min="0" max="26.53" step="0.01" value="0" aria-label="${t('Position in map animation','Posición en la animación del mapa')}">
        <span class="cm-time" aria-hidden="true">0:00 / 0:26</span>
        <button type="button" class="cm-slow" aria-label="${t('Half speed','Media velocidad')}" aria-pressed="false">½×</button>
      </div>
    </div>
    <div class="cm-stops" role="group" aria-label="${t('Pause at a moment','Pausar en un momento')}" hidden>
      ${stops.map(([start,frame,title],i)=>`<button type="button" data-start="${start}" data-frame="${frame}" aria-pressed="${!i}" aria-controls="cm-copy">${title}</button>`).join('')}
    </div>
    <div class="cm-copy" id="cm-copy" aria-live="polite" aria-atomic="true">${stops.map(([,,title,copy])=>`<p><b>${title}. </b>${copy}</p>`).join('')}</div>
    <p class="cm-source">${t('Locations are approximate. Crash records from NHTSA FARS and TxDOT CRIS.','Las ubicaciones son aproximadas. Datos de choques de NHTSA FARS y TxDOT CRIS.')} © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap ${t('contributors','y sus colaboradores')}</a>.</p>
    <a href="/maple/${es?'es/':''}downloads/#file-1">${t('Get the nonfatal crash data by year and street section','Consulta los datos de choques sin víctimas mortales por año y por tramo')} →</a>
  </section>`
}
