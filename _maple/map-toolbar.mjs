export const button=(id,label,text=label)=>`<button type="button" data-act="${id}" aria-label="${label}" title="${label}">${text}</button>`
export const fullscreen=(id,label)=>`<button type="button" class="ch-full" aria-controls="${id}" aria-label="${label}" title="${label}">
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>
   <path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>
  </svg></button>`
export function mapToolbar(t,id){
 return `<div class="compact-toolbar ch-map-tools" role="group" aria-label="${t('Map controls','Controles del mapa')}">
     <div class="ch-tools">${button('street',t('Street','Calles'))}${button('satellite',t('Satellite','Satélite'))}</div>
     <div class="ch-tools">${button('left',t('Rotate counterclockwise','Girar a la izquierda'),'↶')}${button('north',t('Reset north up','Restablecer el norte arriba'),'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path fill="var(--alert)" d="M10 0 16 11 10 9 4 11Z"/><path fill="currentColor" d="M10 20 16 11 10 9 4 11Z"/></svg><span>0°</span>')}${button('right',t('Rotate clockwise','Girar a la derecha'),'↷')}</div>
     <div class="ch-tools">${button('out',t('Zoom map out','Alejar mapa'),'−')}${button('in',t('Zoom map in','Acercar mapa'),'+')}${button('fit',t('Fit map','Ajustar mapa'))}${fullscreen(id,t('View map fullscreen','Ver mapa en pantalla completa'))}</div>
    </div>`
}
