import {pairs,picture,sample} from './public/media/conflicts/model.mjs'

export function conflictScene({t,es},key){
  const pair=pairs[key]
  if (!pair) throw Error('Unknown maneuver')
  const {title,red,yellow,steps,note}={
    visibility:{
      title:t('What can the driver turning left see?','¿Qué ve quien va a girar a la izquierda?'),
      red:t('Turning left','Gira a la izquierda'),
      yellow:t('Oncoming','Viene de frente'),
      steps:[
        [t('Line up','Posición'),
         t('Two drivers waiting to turn face each other in the inside lanes.','Dos conductores que van a girar se encuentran frente a frente en los carriles interiores.'),
         t('Both drivers move to the center to wait.','Ambos conductores pasan al centro para esperar.')],
        [t('Sightline','Visibilidad'),
         t('The gray car blocks the red driver’s view of the yellow car in the outside lane.','El auto gris le impide a quien conduce el rojo ver el auto amarillo en el carril exterior.'),
         t('The yellow car approaches in one through lane, in view of the red driver.','El auto amarillo se acerca por el único carril de paso, a la vista de quien conduce el rojo.')],
        [t('Crossing paths','Cruce'),
         t('The red driver turns into the yellow car’s path.','El auto rojo gira y se cruza en el camino del amarillo.'),
         t('The red driver waits in the center while the yellow car passes.','El auto rojo espera en el centro mientras pasa el amarillo.')],
        [t('Outcome','Resultado'),
         t('The yellow car strikes the side of the red car.','El auto amarillo golpea el costado del rojo.'),
         t('The red driver turns after the yellow car clears the intersection.','El auto rojo gira después de que el amarillo cruza la intersección.')]
      ],
      note:t('The shaded areas show the blocked view on four lanes and the line of sight on three. Both approaches use the same 30 mph oncoming car.',
       'Las áreas sombreadas muestran la zona oculta con cuatro carriles y la línea de visión con tres. En ambos casos, el auto amarillo se acerca a 30 mph.')
    },
    braking:{
      title:t('Where does the driver slow down?','¿Dónde reduce la velocidad quien va a girar?'),
      red:t('Following','Va detrás'),
      yellow:t('Turning left','Gira a la izquierda'),
      steps:[
        [t('Signal','Direccional'),
         t('The yellow driver signals for a left turn in the inside lane.','En el carril interior, el auto amarillo indica que girará a la izquierda.'),
         t('The yellow driver moves into the center lane before braking.','El auto amarillo pasa al carril central antes de frenar.')],
        [t('Wait','Espera'),
         t('The yellow car stops in a through lane to wait for a gap.','El auto amarillo se detiene en un carril de paso para esperar un espacio.'),
         t('The yellow car stops in the center. Through traffic can keep moving.','El auto amarillo se detiene en el centro. Los demás pueden seguir de frente.')],
        [t('Closing gap','Distancia'),
         t('The red car approaches at 30 mph. The driver brakes just half a second before impact.','El auto rojo se acerca a 30 mph. Quien conduce frena apenas medio segundo antes del impacto.'),
         t('The red car approaches at the same 30 mph in an open lane.','El auto rojo se acerca a la misma velocidad de 30 mph por un carril despejado.')],
        [t('Outcome','Resultado'),
         t('The red car hits the stopped yellow car from behind.','El auto rojo choca por detrás al amarillo que esperaba para girar.'),
         t('The red car passes the waiting car without changing lanes.','El auto rojo pasa junto al amarillo sin cambiar de carril.')]
      ],
      note:t('In both layouts, the yellow car waits for oncoming traffic. Watch the space between the bumpers as the red car approaches.',
        'En ambos diseños, el auto amarillo espera a que pase el tráfico de frente. Fíjate en la distancia entre las defensas cuando se acerca el auto rojo.')
    },
    weaving:{
      title:t('Is there room to pass?','¿Hay espacio para rebasar?'),
      red:t('Trying to pass','Intenta rebasar'),
      yellow:t('Holding its lane','Sigue en su carril'),
      steps:[
        [t('Pass','Rebase'),
         t('The red driver accelerates from 30 to 38 mph and moves left to pass a gray car.','El auto rojo acelera de 30 a 38 mph y se mueve a la izquierda para rebasar al gris.'),
         t('The red driver has one through lane. The center lane is for turns.','Quien conduce el auto rojo tiene un solo carril de paso. El central es para girar.')],
        [t('Switch lanes','Cambio'),
         t('The red driver moves back to the right to pass the yellow car.','El auto rojo vuelve al carril derecho para rebasar al amarillo.'),
         t('The red car stays behind the yellow car.','El auto rojo se mantiene detrás del amarillo.')],
        [t('The gap','El espacio'),
         t('The opening between gray and yellow is 4.0 m. The red car is 4.4 m long.','Quedan 4.0 m entre el auto gris y el amarillo. El rojo mide 4.4 m de largo.'),
         t('The red driver eases off the accelerator and follows the yellow car.','Quien conduce el auto rojo suelta el acelerador y sigue al amarillo.')],
        [t('Outcome','Resultado'),
         t('The red car cuts back left and clips the front corner of the yellow car.','El auto rojo vuelve demasiado pronto a la izquierda y roza la esquina delantera del amarillo.'),
         t('Both cars continue in line at 26 mph.','Los dos autos siguen uno detrás del otro a 26 mph.')]
      ],
      note:t('The three-lane animation is shorter. It starts later so you can compare how the drivers react to the yellow car.',
        'La animación de tres carriles es más corta. Empieza más tarde para que puedas comparar cómo reaccionan los conductores ante el auto amarillo.')
    }
  }[key]
  const stage=key==='visibility'?1:2
  const pane=mode=>{
    const id='cf-'+key+'-'
    const name=mode?t('3 lanes','3 carriles'):t('4 lanes','4 carriles')
    const layout=mode?t('Proposed','Propuesta'):t('Today','Actual')
    return `<div class="cf-side">
      <div class="cf-label"><strong>${name}</strong> <span>${layout}</span></div>
      ${picture(sample(key,pair.preview,mode),id)}
      <div class="cf-text">${steps.map((row,i)=>`<p${i===stage?'':' hidden'}>${row[mode+1]}</p>`).join('')}</div>
    </div>`
  }
  return `<figure class="cf" data-conflict="${key}" aria-label="${title}" lang="${es?'es':'en'}">
    <div class="cf-instruction"><b>${title}</b>
      <span class="cf-key"><i class="cf-red"></i>${t('Red','Rojo')} · ${red}</span>
      <span class="cf-key"><i class="cf-yellow"></i>${t('Yellow','Amarillo')} · ${yellow}</span>
    </div>
    <div class="cf-grid">${pane(0)}${pane(1)}</div>
    <div class="cf-tools" hidden>
      <div class="cf-playback">
        <button type="button" class="cf-play" data-start="${t('Play both','Ver ambos')}" data-pause="${t('Pause','Pausa')}" data-resume="${t('Resume','Continuar')}" data-replay="${t('Replay','Repetir')}">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3L21 12L6 21Z"/></svg>
          <span>${t('Play both','Ver ambos')}</span>
        </button>
        <input type="range" min="0" max="${pair.last}" value="${pair.preview}" step="1" aria-label="${t('Compare the two layouts frame by frame','Comparar los dos diseños cuadro por cuadro')}">
        <label><input type="checkbox" checked>${t('Guides','Guías')}</label>
      </div>
      <div class="cf-jumps" role="group" aria-label="${t('Inspect a moment','Examinar un momento')}">
        ${steps.map(([label],i)=>`<button type="button" data-cue="${i}" aria-pressed="${i===stage}"><b>${i+1}</b>${label}</button>`).join('')}
      </div>
      <span class="cf-status" role="status"></span>
    </div>
    <figcaption>${note} ${t('These are scripted examples.','Son ejemplos ilustrativos.')}</figcaption>
  </figure>`
}
