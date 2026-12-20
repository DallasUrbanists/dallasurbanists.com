export async function mount(root,es){
 const t=(a,b)=>es?b:a
 const items=[
 ['4','Four lanes','Cuatro carriles','Existing layout. Two travel lanes in each direction, each about 11 feet wide. Follow the inside lane where a driver would wait to turn left.','Diseño actual. Dos carriles por sentido de unos 11 pies cada uno. Sigue el carril interior donde se espera para girar a la izquierda.'],
 ['3','Three lanes','Tres carriles','City proposal. One through lane each way, a shared center turn lane and a bicycle lane about six feet wide on each side. Watch left-turning drivers move to the center.','Propuesta municipal. Un carril por sentido, un carril central compartido para giros y ciclovías de unos seis pies a cada lado. Observa cómo se mueven al centro quienes van a girar.'],
 ['2','Two lanes','Dos carriles','Our alternative. The bicycle lanes widen, but there is no center turn lane. Watch the spacing behind a driver slowing for a left turn.','Nuestra alternativa. Se ensanchan las ciclovías y desaparece el carril central. Observa el espacio detrás de quien reduce la velocidad para girar.'],
 ['island','Crossing','Cruce','Watch the crossing between Bomar and Stutz change. Look for the moment one driver starts moving while the person is still crossing.','Observa cómo cambia el cruce entre Bomar y Stutz. Fíjate cuándo arranca un auto mientras la persona todavía está cruzando.'],
 ['lip','Uneven sidewalk','Banqueta elevada','Rotate to a low view. See what happens when a small front wheel reaches a raised joint.','Gira hasta una vista baja. Observa qué sucede cuando una rueda pequeña llega a una junta levantada.'],
 ['flat','Repaired sidewalk','Banqueta reparada','Compare the same wheelchair trip with a level surface.','Compara el mismo recorrido en silla de ruedas con la superficie a nivel.'],
 ['clara','Bus stop','Parada de autobús','Maple at Clara and Denton. Look for the stop in relation to the marked crossing. Timing is compressed for the illustration.','Maple en Clara y Denton. Observa la ubicación de la parada respecto al cruce marcado. Comprimimos el tiempo para la ilustración.']]

 const guide=[
 [t('Choose a scene','Elige una escena'),t('Start with three lanes and follow the red car.','Empieza con tres carriles y sigue el auto rojo.')],
 [t('Look closer','Mira de cerca'),t('Press Play, drag to rotate or choose an overhead view.','Pulsa Reproducir, arrastra para girar o mira desde arriba.')],
 [t('Compare the turn','Compara el giro'),t('Pause near 5 seconds and switch lane layouts at that moment.','Pausa cerca de los 5 segundos y cambia de diseño sin perder ese instante.')]
 ]
 const camera=[['reset','Reset view','Vista inicial'],['top','Overhead','Desde arriba'],['side','Low angle','Ángulo bajo'],['turn','Rotate 30°','Girar 30°'],['zoom','Zoom in','Acercar'],['back','Zoom out','Alejar']]
 const labels={
  4:t('Today · Where does a driver wait to turn left?','Hoy · ¿Dónde espera quien quiere girar a la izquierda?'),
  3:t('City proposal · What happens in the center lane?','Propuesta municipal · ¿Qué ocurre en el carril central?'),
  2:t('Two-lane alternative · Who waits behind the turning car?','Alternativa de dos carriles · ¿Quién espera detrás del auto que gira?'),
  island:t('Bomar to Stutz · Watch the crossing change','Entre Bomar y Stutz · Observa los cambios en el cruce'),
  lip:t('Raised joint · Follow the wheelchair’s front wheels','Junta elevada · Sigue las ruedas delanteras de la silla'),
  flat:t('Level pavement · Compare the same trip','Superficie nivelada · Compara el mismo recorrido'),
  clara:t('Clara and Denton · How far is the bus stop from the crossing?','Clara y Denton · ¿A qué distancia del cruce está la parada?')
 }
 root.classList.add('street-lab')
 root.innerHTML=`<style>
 .street-lab .modelset{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));margin:0 0 14px;gap:6px}
 .street-lab .modelset button{border-radius:6px;padding:7px 5px;min-height:44px;font-size:15px}
 .street-lab .question{margin:0;padding:10px 14px;font-size:17px;text-align:center;line-height:1.3;font-weight:650;background:#fffdf7;border-bottom:1px solid var(--rule)}
 .street-lab .camera{margin:0;gap:6px;padding:10px}
 .street-lab .camera button{font-size:15px;min-height:40px;padding:6px 11px}
 .street-lab .transport{padding:9px 12px;gap:10px}
 .street-lab .transport button{min-height:42px}
 .street-lab .transport input{height:30px;cursor:pointer}
 .street-lab .transport output{font-size:15px;min-width:84px;text-align:right}
 .street-lab #play3d{background:var(--green);color:white;min-width:105px;padding:9px 10px}
 .street-lab #play3d[aria-pressed=true]{background:var(--ink)}
 .street-lab .restart{border:1px solid var(--rule);border-radius:50%;width:42px;flex:none;display:grid;place-items:center}
 .street-lab :is(button,input):disabled{cursor:default;opacity:.5}
 .street-lab .stage canvas:focus-visible{outline:3px solid #1755ae;outline-offset:-4px}
 .street-lab .stage canvas[tabindex="-1"],.street-lab .stage[aria-busy=true] canvas{visibility:hidden}
 .street-lab .stage span{max-width:90%;text-align:center;line-height:1.3;font-size:16px}
 .street-lab .stage span:empty{display:none}
 .street-lab .stage[aria-busy=false]:has(span:not(:empty)){height:145px}
 .street-lab .lab-tools{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin:12px 0;font-size:15px}
 .street-lab .lab-tools button,.street-lab .lab-tools a{color:var(--green);text-decoration:underline;text-underline-offset:.2em;font-weight:650}
 .street-lab .modelnote{margin:14px 0 0;line-height:1.45}
 .street-lab .scene summary{justify-content:space-between}
 .street-lab .scene summary:after{content:'+'}
 .street-lab .scene[open] summary:after{content:'−'}
 @media(max-width:960px){
 .street-lab .modelset{grid-template-columns:repeat(12,minmax(0,1fr));gap:4px}
 .street-lab .modelset button{grid-column:span 3;font-size:14px;overflow-wrap:anywhere;padding:6px 2px}
 .street-lab .modelset button:nth-child(-n+3){grid-column:span 4}
 .street-lab .camera{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
 .street-lab .camera button{font-size:14px;padding:4px}
 }
 @media(max-width:520px){
 .street-lab .question{font-size:15px;padding:8px}
 .street-lab .modelset button{font-size:13px}
 .street-lab .transport{gap:6px;padding:8px}
 .street-lab .transport output{min-width:64px;font-size:13px}
 .street-lab #play3d{padding:6px;min-width:72px;font-size:14px}
 .street-lab .stage{height:clamp(206px,65vw,290px)}
 .street-lab .camera{gap:4px;padding:8px}
 .street-lab .modelnote{font-size:17px}
 }
 </style>
 <ol class="guide">${guide.map(([lead,detail])=>`<li><strong>${lead}</strong>${detail}</li>`).join('')}</ol>
 <div class="choices modelset" role="group" aria-label="${t('Scenes','Escenas')}">${items.map(([id,a,b])=>`<button type="button" data-model="${id}">${t(a,b)}</button>`).join('')}</div>
 <div class="modelbox">
  <h2 class="question" aria-live="polite"></h2>
  <div class="stage"><span role="status"></span></div>
  <div class="transport">
    <button class="control" id="play3d" disabled>${t('Play','Reproducir')}</button>
    <button class="restart" data-view="restart" title="${t('Back to the start','Volver al inicio')}" aria-label="${t('Back to the start','Volver al inicio')}" disabled><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.5 8.5 0 1 1 1.5 7M4 3v7h7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <input aria-label="${t('Animation time in seconds','Tiempo de animación en segundos')}" type="range" min="0" step=".05" value="0" disabled><output role="timer" aria-live="off"></output>
  </div>
  <div class="choices camera" role="group" aria-label="${t('View controls','Controles de cámara')}">${camera.map(([id,a,b])=>`<button data-view="${id}" disabled>${t(a,b)}</button>`).join('')}</div>
 </div>
 <div class="lab-tools">
  <a href="#lanes-video">${t('Compare the three layouts on video','Comparar los tres diseños en video')}</a>
  <button class="copy-view" aria-live="polite" disabled>${t('Copy view link','Copiar enlace a la vista')}</button>
  <button class="retry" hidden>${t('Retry 3D','Reintentar en 3D')}</button>
 </div>
 <div class="paper"><p class="modelnote"></p>
 <p class="fine">${t('We adapted our Blender models for the browser. All three layouts use about 44 feet between curbs. Dimensions, speed and movement illustrate possible situations. They do not predict travel times.','Adaptamos nuestros modelos de Blender para el navegador. Los tres diseños ocupan unos 44 pies entre bordillos. Las medidas, velocidades y movimientos ilustran situaciones posibles. No predicen tiempos de viaje.')}</p></div>
 <details class="scene" id="lanes-video"><summary>${t('Watch all three lane layouts together','Ver los tres diseños de carriles juntos')}</summary><video controls playsinline muted preload="none" aria-label="${t('Silent comparison of four, three and two lanes','Comparación sin sonido de cuatro, tres y dos carriles')}" poster="/maple/media/lanes.webp" src="/maple/media/layouts.mp4"></video></details>
 <details class="scene"><summary>${t('Keyboard controls','Controles de teclado')}</summary><p class="fine">${t('Tab to the model. Use Space to play or pause, the arrow keys to rotate or tilt, + and − to zoom, and Home to reset the camera. Tab to the time slider to step through the scene with the arrow keys.','Usa Tab para enfocar el modelo. La barra espaciadora inicia o pausa la animación. Las flechas giran e inclinan la cámara, + y − cambian el zoom e Inicio restablece la vista. Usa Tab para ir al control de tiempo y las flechas para avanzar o retroceder.')}</p></details>`
 const q=s=>root.querySelector(s)
 const timer=q('output'), stage=q('.stage'), status=q('.stage span'), slider=q('.transport input'), play=q('#play3d')
 const copy=q('.copy-view'), details=q('#lanes-video'), video=q('video')
 const find=k=>items.find(a=>a[0]===k)
 const params=new URL(location.href).searchParams
 const initial=Object.fromEntries(['sec','az','polar','z'].filter(k=>params.has(k)&&Number.isFinite(+params.get(k))).map(k=>[k,+params.get(k)]))
 let active,ready=false,token=0,saveTask,copyTask,init
 const state={
  timer,
  changed(){
   clearTimeout(saveTask)
   if(ready)saveTask=setTimeout(save,160)
  },
  progress(p){
   if(!ready)status.textContent=p>=100?t('Preparing the model…','Preparando el modelo…'):t(`Loading 3D · ${p}%`,`Cargando 3D · ${p}%`)
  },
  lost(){
   token++
   failed(true)
  }
 }
 function save(){
  if(!ready)return
  const url=new URL(location.href)
  url.searchParams.set('model',active)
  for(const [k,v] of Object.entries(state.snapshot()))url.searchParams.set(k,v)
  history.replaceState(history.state,'',url)
 }
 function controls(on){
  ready=on
  stage.setAttribute('aria-busy',String(!on))
  if(q('canvas'))q('canvas').tabIndex=on?0:-1
  play.disabled=slider.disabled=copy.disabled=!on
  root.querySelectorAll('[data-view]').forEach(b=>b.disabled=!on)
  if(!on)timer.textContent='—'
 }
 function failed(reload){
  controls(false)
  stage.setAttribute('aria-busy','false')
  status.textContent=t('The 3D view couldn’t load. Read the scene description or watch the lane comparison below.','No se pudo abrir la vista en 3D. Lee la descripción de la escena o mira el video comparativo de abajo.')
  details.open=true
  q('.retry').hidden=false
  q('.retry').onclick=()=>reload?location.reload():show(active)
 }
 async function show(id,first=false){
  const current=++token
  active=id
  const data=find(id)
  root.querySelectorAll('[data-model]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.model===id))
  q('.question').textContent=labels[id]
  q('.modelnote').textContent=t(data[3],data[4])
  video.pause()
  controls(false)
  q('.retry').hidden=true
  if(!first){
   const url=new URL(location.href)
   url.searchParams.set('model',id)
   for(const k of ['sec','az','polar','z'])url.searchParams.delete(k)
   url.hash=''
   history.replaceState(history.state,'',url)
  }
  status.textContent=t('Loading the 3D scene…','Cargando la escena 3D…')
  try{
   init??=import('./viewer.js').then(({start})=>start(stage,slider,play,t,state))
   const load=await init
   if(token!==current)return
   await load(id,first?initial:null)
   if(token!==current)return
   status.textContent=''
   controls(true)
   if(!first)save()
  }catch(error){
   if(token!==current)return
   console.warn(error)
   failed(!state.view)
  }
 }
 root.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>show(b.dataset.model))
 root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>state.view?.(b.dataset.view))
 copy.onclick=async()=>{
  state.pause()
  save()
  try{
   await navigator.clipboard.writeText(location.href)
   copy.textContent=t('Link copied','Enlace copiado')
   clearTimeout(copyTask)
   copyTask=setTimeout(()=>copy.textContent=t('Copy view link','Copiar enlace a la vista'),2200)
  }catch{window.prompt(t('Copy view link','Copiar enlace a la vista'),location.href)}
 }
 q('.lab-tools a').onclick=()=>{details.open=true}
 video.onplay=()=>state.pause?.()
 details.ontoggle=()=>{if(!details.open)video.pause()}
 if(location.hash==='#lanes-video')details.open=true
 document.querySelector('#language')?.addEventListener('click',save,{capture:true})
 const key=params.get('model')
 await show(find(key)?key:'3',true)
}
