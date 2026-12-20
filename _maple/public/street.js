export async function mount(root,es){
 const t=(a,b)=>es?b:a
 const items=[
 ['4','Four lanes','Cuatro carriles','Existing layout. Two travel lanes in each direction, each about 11 feet wide. Follow the inside lane where a driver would wait to turn left.','Diseño actual. Dos carriles por sentido de unos 11 pies cada uno. Sigue el carril interior donde se espera para girar a la izquierda.'],
 ['3','Three lanes','Tres carriles','City proposal. One through lane each way, a shared center turn lane and a bicycle lane about six feet wide on each side. Watch left-turning drivers move to the center.','Propuesta municipal. Un carril por sentido, un carril central compartido para giros y ciclovías de unos seis pies a cada lado. Observa cómo se mueven al centro quienes van a girar.'],
 ['2','Two lanes','Dos carriles','Our alternative. The bicycle lanes widen, but there is no center turn lane. Watch the spacing behind a driver slowing for a left turn.','Nuestra alternativa. Se ensanchan las ciclovías y desaparece el carril central. Observa el espacio detrás de quien reduce la velocidad para girar.'],
 ['island','Crossing','Cruce','Watch the crossing between Bomar and Stutz change. Look for the moment one driver starts moving while the person is still crossing.','Observa cómo cambia el cruce entre Bomar y Stutz. Fíjate cuándo arranca un auto mientras la persona todavía está cruzando.'],
 ['lip','Raised sidewalk','Banqueta desnivelada','Rotate to a low view. See what happens when a small front wheel reaches a raised joint.','Gira hasta una vista baja. Observa qué sucede cuando una rueda pequeña llega a una junta levantada.'],
 ['flat','Repaired sidewalk','Banqueta reparada','Compare the same wheelchair trip with a level surface.','Compara el mismo recorrido en silla de ruedas con la superficie a nivel.'],
 ['clara','Bus stop','Parada de autobús','Maple at Clara and Denton. Look for the stop in relation to the marked crossing. Timing is compressed for the illustration.','Maple en Clara y Denton. Observa la ubicación de la parada respecto al cruce marcado. Comprimimos el tiempo para la ilustración.']]
 root.innerHTML=`<p>${t('Pick a scene, then drag to rotate or use the camera controls. The lane comparisons share the same eight-second clock.','Elige una escena y arrastra para girar o usa los controles de cámara. Las tres opciones de carriles comparten un reloj de ocho segundos.')}</p>
 <div class="choices">${items.map(([id,a,b])=>`<button data-model="${id}">${t(a,b)}</button>`).join('')}</div>
 <div class="modelbox"><div class="stage"><span role="status"></span></div>
 <div class="transport"><button class="control" id="play3d" disabled></button><input aria-label="${t('Animation time','Tiempo de animación')}" type="range" min="0" step=".01" value="0"><output></output></div>
 <div class="choices camera">${[['reset','Reset view','Restablecer'],['top','Overhead','Desde arriba'],['side','Low angle','Ángulo bajo'],['turn','Rotate','Girar'],['zoom','Zoom in','Acercar'],['back','Zoom out','Alejar']].map(([id,a,b])=>`<button data-view="${id}">${t(a,b)}</button>`).join('')}</div></div>
 <div class="paper"><p class="modelnote" aria-live="polite"></p><p class="fine">${t('Dallas Urbanists · Original Blender models, sampled for browser playback. All three layouts use about 44 feet from curb to curb. Vehicle movements, speeds and dimensions are illustrations. The two-lane option is our comparison.','Dallas Urbanists · Modelos originales de Blender adaptados al navegador. Las tres opciones ocupan unos 44 pies de borde a borde. Movimientos, velocidades y medidas son ilustrativos. La opción de dos carriles es nuestra comparación.')}</p></div>
 <details class="scene"><summary>${t('Watch the three lane layouts side by side','Ver las tres opciones juntas')}</summary><video controls playsinline muted preload="none" poster="/maple/media/lanes.webp" src="/maple/media/layouts.mp4"></video></details>`
 const q=s=>root.querySelector(s),state={timer:q('output')}
 const find=k=>items.find(a=>a[0]===k)
 let active
 const init=import('./viewer.js').then(({start})=>start(q('.stage'),q('input'),q('#play3d'),t,state))
 async function show(id){
  active=id
  const data=find(id)
  root.querySelectorAll('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===id))
  q('.modelnote').textContent=t(data[3],data[4])
  const url=new URL(location.href);url.searchParams.set('model',id);history.replaceState(null,'',url)
  q('.stage span').textContent=t('Loading the 3D scene…','Cargando la escena 3D…')
  try{
   const load=await init
   await load(id)
   if(active===id)q('.stage span').textContent=''
  }catch(error){
   console.warn(error)
   q('.stage span').textContent=t('3D unavailable. See the comparison video and descriptions below.','Vista 3D no disponible. Consulta el video comparativo y las descripciones.')
   q('details').open=true
  }
 }
 root.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>show(b.dataset.model))
 root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>state.view?.(b.dataset.view))
 const key=new URL(location.href).searchParams.get('model')
 await show(find(key)?key:'3')
}
