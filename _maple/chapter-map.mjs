export function chapterMap({t,es}) {
  const exhibit='/maple/'+(es?'es/':'')+'crash-history/'
  return `<section id="crash-map" class="cm" data-chapter-map lang="${es?'es':'en'}" aria-label="${t('Crash map','Mapa de choques')}">
    <p>${t('In the film, 11 crashes along just 0.4 miles of Maple took 12 of the 19 lives we counted. This interactive map includes later reports and nearby streets.','En el documental, 11 choques en apenas 0.4 millas de Maple se cobraron 12 de las 19 vidas que contamos. Este mapa interactivo incluye informes posteriores y calles cercanas.')}</p>
    <iframe data-crash-map src="${exhibit}" loading="lazy" allowfullscreen title="${t('Interactive Maple Avenue crash map','Mapa interactivo de choques en Maple Avenue')}"></iframe>
    <p>${t('The film’s map included 746 reported nonfatal crashes from January 2016 through November 3, 2026, about 1.3 per week. Locations are approximate.','El mapa del documental incluyó 746 choques sin víctimas mortales desde enero de 2016 hasta el 3 de noviembre de 2026, unos 1.3 por semana. Las ubicaciones son aproximadas.')}</p>
    <p><a href="${exhibit}#crash-map">${t('Explore the full crash history and filters','Explora el historial completo y los filtros')} →</a></p>
    <a href="/maple/${es?'es/':''}downloads/#file-1">${t('Get the nonfatal crash data by year and street section','Consulta los datos de choques sin víctimas mortales por año y por tramo')} →</a>
  </section>`
}
