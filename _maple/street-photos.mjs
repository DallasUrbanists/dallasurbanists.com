// Dallas Urbanists street catalog IDs. Keep a single image per source even
// when a photograph appears in multiple chapters or more than one sequence.
const photos={
 67:['street/m067',10,'A yellow school bus passes behind the playground fence.','Un autobús escolar amarillo pasa detrás de la cerca del área de juegos.'],
 80:['street/m080',10,'From the slides, the school bus is visible through the trees.','Desde los toboganes se ve el autobús escolar entre los árboles.'],
 89:['worth/m089',10,'Across Maple from El Rey, a person approaches the bus shelter at dusk.','Frente a El Rey, al otro lado de Maple, una persona se acerca a la parada al anochecer.'],
 179:['worth/m179',16,'El Rey Del Grill at Maple and Hawthorne, just after sunset.','El Rey Del Grill en Maple y Hawthorne, al anochecer.'],
 141:['neighborhood/shelter',15,'People wait at the shelter as a DART bus approaches.','Varias personas esperan en la parada mientras se acerca un autobús de DART.'],
 199:['street/m199',23,'A mural advertises Malibu Body Shop and Malibu Tacos.','Un mural anuncia Malibu Body Shop y Malibu Tacos.'],
 204:['street/m204',23,'The yellow ALPA Insurance storefront faces Maple.','La fachada amarilla de ALPA Insurance da a Maple.'],
 bike:['street/m192-crossing',22,'A cyclist crosses Maple in front of a delivery truck.','Un ciclista cruza Maple frente a un camión de reparto.'],
 shops:['street/m193-shops',22,'The view from the bus as it passes Liquid Zoo on Maple.','Vista desde el autobús al pasar frente a Liquid Zoo en Maple.'],
 underpass:['street/m193-underpass',22,'Storefronts along Maple seen from the bus under the overpass.','Locales de Maple vistos desde el autobús bajo el paso elevado.']
}
export function photoLink({t,escape},path,caption,width,height){
 const url='/maple/media/'+path+'.webp',alt=escape(caption)
 return `<a href="${url}" data-wd-image class="wd-img" aria-label="${t('Enlarge','Ampliar')} · ${alt}"><img src="${url}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${alt}"><span aria-hidden="true">⤢</span></a>`
}
export function streetPhotos(options,...keys){
 const {t}=options
 const cards=keys.map(key=>{
  const [path,day,en,es]=photos[key],isFrame=typeof key==='string'
  const credit=isFrame?t('Video frame','Fotograma'):t('Photo','Foto')
  const [w,h]=isFrame?[1280,720]:key===141?[950,535]:[89,179].includes(key)?[1120,631]:[1380,777]
  const date=t('Nov. '+day+', 2026',day+' de nov. de 2026')
  return `<figure>${photoLink(options,path,t(en,es),w,h)}<figcaption>${t(en,es)}<small>${credit} · Dallas Urbanists · ${date}</small></figcaption></figure>`
 })
 return `<div data-album class="street-photos">${cards.join('')}</div>`
}

// FilmCraft scenes 138 and 118 use the same burst. Catalog IDs are not
// chronological. The edit places M156 before M155 at the shared timestamp.
const crossing=[
 [150,'The group steps into Maple from the far curb.','El grupo empieza a cruzar Maple desde la acera de enfrente.'],
 [152,'A dark SUV approaches as the group enters the first lane.','Una camioneta oscura se acerca cuando el grupo entra al primer carril.'],
 [151,'The SUV passes between the group and the camera.','La camioneta pasa entre el grupo y la cámara.'],
 [153,'The SUV leaves the picture as the group keeps crossing.','La camioneta sale de la imagen mientras el grupo sigue cruzando.'],
 [156,'A white car approaches from the left.','Un auto blanco se acerca por la izquierda.'],
 [155,'The group moves farther into the street.','El grupo avanza por la calle.'],
 [154,'The group approaches the double yellow line.','El grupo se acerca a la doble línea amarilla.'],
 [158,'The white car draws closer to the crossing.','El auto blanco se acerca al cruce.'],
 [157,'The group is near the middle of Maple.','El grupo está cerca del centro de Maple.'],
 [160,'The white car blocks our view of the group.','El auto blanco nos tapa la vista del grupo.'],
 [159,'The group begins to emerge behind the white car.','El grupo empieza a aparecer detrás del auto blanco.'],
 [161,'The white car passes the group.','El auto blanco pasa junto al grupo.'],
 [162,'The white car leaves the picture on the right.','El auto blanco sale de la imagen por la derecha.'],
 [164,'The group is in clear view again.','El grupo vuelve a verse con claridad.'],
 [163,'The group enters the near half of Maple.','El grupo entra en la mitad más cercana de Maple.'],
 [165,'The group continues toward the near curb.','El grupo sigue hacia la acera más cercana.'],
 [166,'The group moves through the near lanes.','El grupo avanza por los carriles más cercanos.'],
 [167,'The group is approaching the edge of the street.','El grupo se acerca al borde de la calle.'],
 [168,'There is still a gap between the group and the curb.','Aún queda espacio entre el grupo y la acera.'],
 [169,'In the last photo, the group is still in the street.','En la última foto, el grupo todavía está en la calle.']
]
export function crossingPhotos(options){
 const {t}=options
 const frames=crossing.map(([id,en,es])=>photoLink(options,'road-diet/'+id,t(en,es),1380,777))
 return `<figure class="rd-photos" data-album>
  <div class="street-frames">${frames.join('')}</div>
  <div hidden class="rd-scrub"><button type="button" class="control">${t('Play','Reproducir')}</button><input aria-label="${t('Crossing photo','Foto del cruce')}" type="range" min="1" max="${frames.length}" value="1"><output>1 / ${frames.length}</output></div>
  <figcaption><b>${t('Crossing Maple near Lucas Drive','Al cruzar Maple cerca de Lucas Drive')}</b>
   <span>${t(...crossing[0].slice(1))}</span>
   <small>${t('Dallas Urbanists · Nov. 15, 2026','Dallas Urbanists · 15 de nov. de 2026')}</small>
   <em hidden>${t('Drag the slider to see all 20 photos from about ten seconds at the curb. Select a photo to enlarge it.','Desliza el control para ver las 20 fotos que tomamos en unos diez segundos desde la acera. Selecciona una foto para ampliarla.')}</em>
  </figcaption>
 </figure>`
}

export function photoViewer({t}){
 return `<dialog class="wd-view" aria-label="${t('Photos and documents','Fotos y documentos')}">
 <div class="wd-bar"><button data-back-photo aria-label="${t('Previous image','Imagen anterior')}">←</button><span data-index-photo></span><button data-next-photo aria-label="${t('Next image','Imagen siguiente')}">→</button>
 <button data-big aria-pressed="false">${t('Zoom','Ampliar')}</button><form method="dialog"><button autofocus>${t('Close','Cerrar')} ×</button></form></div>
 <div class="wd-pane" tabindex="0"><img alt=""></div><p aria-live="polite"></p></dialog>`
}
