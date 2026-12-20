// The plain links keep each passage playable even without the player API.
export const youtubeAt=(id,sec)=>'https://www.youtube.com/watch?v='+id+'&amp;t='+Math.floor(sec)+'s'

export function timeLink({id,t,time},stamp){
 const sec=Math.floor(stamp)
 const label=id?t('Play from','Reproducir desde'):t('Read from','Leer desde')
 return `<a class="stamp" href="${id?youtubeAt(id,sec):'#t'+sec}" aria-label="${label} ${time(sec)}">${id?'<span aria-hidden="true">▶</span>':''}<time datetime="PT${stamp}S">${time(sec)}</time></a>`
}

export function shareLink({t,time},stamp){
 const copy=t('Copy passage link','Copiar enlace al pasaje')
 return `<button class="share-cue film-js" type="button" title="${copy}" aria-label="${copy} · ${time(stamp)}">
     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 .4l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.4l-4 4a5 5 0 0 0 7 7l2-2"/></svg>
    </button>`
}

export function readerActions(t,id,start=0){
 return `<div class="reader-actions">
     <label class="follow" hidden title="${t('Keep the current passage in view. Scrolling on your own turns this off.','Mantén a la vista el pasaje actual. Al desplazarte por tu cuenta, esta opción se desactiva.')}"><input type="checkbox" id="follow-film"> ${t('Follow film','Seguir la película')}</label>
     <a class="on-youtube" href="${youtubeAt(id,start)}" target="_blank" rel="noopener">YouTube ↗</a>
     <button class="close-film" hidden aria-label="${t('Close player','Cerrar reproductor')}">×</button>
    </div>
    <p class="player-message" role="status" hidden></p>`
}
