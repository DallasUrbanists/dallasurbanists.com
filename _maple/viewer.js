import * as T from 'three'
import {crossingLoop} from './crossing-loops.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export async function start(stage,slider,play,t,state) {
 const canvas=document.createElement('canvas')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.localClippingEnabled=true
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene()
 const sun=new T.DirectionalLight(0xfff8ec,2.05)
 sun.position.set(-28,60,23)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-39,top:39,right:39,bottom:-39,near:1,far:130})
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.bias=-.00023
 sun.shadow.normalBias=.03
 scene.add(new T.HemisphereLight(0xfffaff,0xebe3cf,1.93),sun)
 const floor=new T.Mesh(new T.PlaneGeometry(210,210),new T.ShadowMaterial({opacity:.11}))
 floor.receiveShadow=true;floor.position.y=-.18;floor.rotation.x=-Math.PI/2
 scene.add(floor)
 const camera=new T.OrthographicCamera(-25,25,20,-20,.01,240)
 const controls=new OrbitControls(camera,canvas)
 controls.maxPolarAngle=Math.PI*.483;controls.enablePan=false
 controls.minZoom=.68;controls.maxZoom=3.7;controls.zoomSpeed=.8
 const loader=new GLTFLoader()
 let mixer,actor,clip,duration,clock=0,running=false,token=0,span=48,limit=17.2,model,previous=0,raf
 const family=id=>['2','3','4'].includes(id)?'lanes':['flat','lip'].includes(id)?'walk':id
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
 canvas.setAttribute('aria-label',t('Street model. Arrow keys rotate, plus and minus zoom, Space plays or pauses, Home resets.','Modelo de calle. Gira con las flechas, usa más y menos para el zoom, la barra espaciadora para reproducir o pausar e Inicio para restablecer.'))
 canvas.setAttribute('role','img')
 canvas.tabIndex=0
 stage.prepend(canvas)
 const render=()=>renderer.render(scene,camera)
 let crossing
 let firstView
 function watchCrossing(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  firstView=new IntersectionObserver(entries=>{
   if(entries.at(-1).intersectionRatio>=.25&&!document.hidden&&firstView)toggle(true)
  },{threshold:.25})
  firstView.observe(stage)
 }
 function update(){
  if(!mixer)return
  if(crossing)crossing.seek(clock)
  else mixer.setTime((state.range?.[0]??0)+clock)
  slider.value=clock
  state.timer.textContent=clock.toFixed(1)+' / '+Number(duration.toFixed(1))+' s'
  slider.setAttribute('aria-valuetext',clock.toFixed(1)+t(' seconds of ',' segundos de ')+Number(duration.toFixed(1)))
  render()
 }
 function draw(ms){
  if(!running)return
  if(!previous)previous=ms
  if(ms-previous>=32){clock=(clock+Math.min(ms-previous,130)*.001)%duration;previous=ms;update()}
  raf=requestAnimationFrame(draw)
 }
 function toggle(on){
  // Playing, pausing or scrubbing manually takes precedence over autoplay.
  firstView?.disconnect()
  firstView=null
  running=on
  play.textContent=running?t('Pause','Pausar'):t('Play','Reproducir')
  play.setAttribute('aria-pressed',on)
  cancelAnimationFrame(raf)
  previous=0
  if(running)raf=requestAnimationFrame(draw)
  else if(clip)state.changed()
 }
 const viewWidth=aspect=>Math.max(span,span*.72*aspect)
 function size(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  const aspect=w/h,width=viewWidth(aspect)
  renderer.setSize(w,h,false)
  Object.assign(camera,{left:-width/2,right:width/2,top:width/(2*aspect),bottom:-width/(2*aspect)})
  camera.updateProjectionMatrix()
  render()
 }
 const ro=new ResizeObserver(size);ro.observe(stage)
 controls.addEventListener('change',()=>{render();if(clip)state.changed()})
 slider.oninput=()=>{clock=+slider.value;toggle(false);update()}
 play.onclick=()=>toggle(!running)
 state.pause=()=>{if(running)toggle(false)}
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)state.pause()
  else if(firstView){firstView.disconnect();watchCrossing()}
 })
 state.snapshot=()=>({
  sec:Math.round(clock*100)/100,
  az:Math.round(controls.getAzimuthalAngle()*1000)/1000,
  polar:Math.round(controls.getPolarAngle()*1000)/1000,
  z:Math.round(camera.zoom*100)/100
 })
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  toggle(false)
  state.lost()
 })
 state.view=function(which){
  if(which==='restart'){clock=0;toggle(false);update();return}
  if(which==='turn'||which==='left')camera.position.applyAxisAngle(new T.Vector3(0,1,0),which==='left'?-Math.PI/6:Math.PI/6)
  else if(which==='up'||which==='down'){
   const offset=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
   offset.phi=clamp(offset.phi+(which==='up'?-.18:.18),.001,controls.maxPolarAngle)
   camera.position.setFromSpherical(offset).add(controls.target)
  }
  else if(which==='zoom')camera.zoom=Math.min(3.7,camera.zoom*1.25)
  else if(which==='back')camera.zoom=Math.max(.68,camera.zoom/1.25)
  else{
   camera.zoom=1
   controls.target.set(0,model==='flat'||model==='lip'?1:.3,0)
   if(which==='top')camera.position.set(0,80,.02)
   else if(which==='side')camera.position.set(-17,12,72)
   else if(crossing&&state.range[0]===0){
    // Look along the four lanes from behind the stopped cars.
    camera.position.set(-78,13.9,-8.6)
    camera.zoom=Math.min(3.52,viewWidth(stage.clientWidth/(stage.clientHeight||1))/23.25)
   }
   else if(crossing&&state.range[0]===26){
    // Face the refuge diagonally so both crosswalks and waiting lanes stay visible.
    camera.position.set(-39,38,59)
    camera.zoom=Math.min(controls.maxZoom,viewWidth(stage.clientWidth/(stage.clientHeight||1))/28)
   }
   else camera.position.set(23,56,53)
  }
  controls.update();camera.updateProjectionMatrix();render()
 }
 canvas.addEventListener('keydown',e=>{
  if(play.disabled||e.altKey||e.metaKey||e.ctrlKey)return
  const action={ArrowLeft:'left',ArrowRight:'turn',ArrowUp:'up',ArrowDown:'down','+':'zoom','=':'zoom','-':'back',Home:'reset'}[e.key]
  if(action)state.view(action)
  else if(e.key===' '&&!e.repeat)toggle(!running)
  else return
  e.preventDefault()
 })
 return async function load(id,initial){
  const current=++token
  toggle(false)
  const retain=model&&family(id)===family(model)
  slider.disabled=play.disabled=true
  const gltf=await loader.loadAsync('/maple/media/street-'+id+'.glb',e=>{
   if(current===token&&e.total>0)state.progress(Math.round(100*e.loaded/e.total))
  })
  if(current!==token){
   gltf.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
   return
  }
  if(actor){
   scene.remove(actor)
   actor.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
   mixer.stopAllAction();mixer.uncacheRoot(actor)
  }
  model=id
  actor=gltf.scene
  limit=({flat:3.91,lip:3.91,clara:31,island:24})[id]||17.2
  span=limit===3.91?11.3:limit*2+10
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide,clippingPlanes:[new T.Plane(new T.Vector3(1,0,0),limit+.05),new T.Plane(new T.Vector3(-1,0,0),limit+.05)],clipShadows:true})
  actor.traverse(o=>{if(o.isMesh){o.material=material;o.castShadow=true;o.receiveShadow=true}})
  scene.add(actor);mixer=new T.AnimationMixer(actor)
  clip=gltf.animations[0]
  crossing=id==='island'&&state.range?crossingLoop(actor,clip,state.range[0]===26):null
  if(!crossing)mixer.clipAction(clip).play()
  const [from=0,to=clip.duration]=state.range||[]
  duration=crossing?.duration??(to-from)
  slider.max=Math.max(.1,duration-.025)
  clock=clamp(initial?.sec??(retain?clock:0),0,duration-.025)
  slider.disabled=play.disabled=false
  if(!retain)state.view('reset')
  if(initial?.az!=null&&initial?.polar!=null){
   camera.position.setFromSphericalCoords(80,clamp(initial.polar,.0001,controls.maxPolarAngle),clamp(initial.az,-Math.PI,Math.PI)).add(controls.target)
   camera.zoom=clamp(initial.z??1,controls.minZoom,controls.maxZoom)
   controls.update()
  }
  size();update()
  if(crossing)watchCrossing()
 }
}
