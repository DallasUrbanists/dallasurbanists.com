export function pickupLoop(t,stacked,chapter=false){
  const title=stacked?t('What changes with a second lane?','¿Qué cambia con un segundo carril?'):t('Where does through traffic wait?','¿Dónde espera el tráfico de paso?')
  const caption=stacked?t('Above, white cars wait behind the pickup line. Below, they can pass in the center lane.','Arriba, los autos blancos esperan detrás de la fila. Abajo, pueden pasar por el carril central.'):t('White cars wait behind families picking up students because the center lane is reserved for left turns.','Los autos blancos esperan detrás de las familias porque el carril central está reservado para girar a la izquierda.')
  return `<figure class="pu-loop">
   <h3>${title}</h3>
   <canvas width="480" height="${stacked?270:121}" role="img" aria-label="${caption}">${caption}</canvas>
   <button class="pu-play" hidden></button>
   <figcaption>${caption} ${chapter?t('This illustration shows both schools. Dallas would need to review turns, crossings and the merge before trying the temporary lane.','La ilustración muestra ambas escuelas. Dallas tendría que evaluar los giros, los cruces y la incorporación antes de probar el carril temporal.'):t('The illustration shows both schools. The estimates below cover Montessori only.','La ilustración muestra ambas escuelas. Las cifras de abajo solo incluyen a Montessori.')}</figcaption>
  </figure>`
 }
