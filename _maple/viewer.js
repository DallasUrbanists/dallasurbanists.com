import * as T from 'three'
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
 let mixer,actor,clip,clock=2.15,running=false,token=0,span=48,limit=17.2,model,previous=0,raf
 canvas.setAttribute('aria-label',t('Rotatable street model. Use the view controls below.','Modelo giratorio. Usa los controles de vista.'))
 canvas.setAttribute('role','img')
 stage.prepend(canvas)
 const render=()=>renderer.render(scene,camera)
 function update(){
  if(!mixer)return
  mixer.setTime(clock)
  slider.value=clock
  state.timer.textContent=clock.toFixed(1)+' s'
  render()
 }
 function draw(ms){
  if(!running)return
  if(!previous)previous=ms
  if(ms-previous>=32){clock=(clock+Math.min(ms-previous,130)*.001)%clip.duration;previous=ms;update()}
  raf=requestAnimationFrame(draw)
 }
 function toggle(on){
  running=on
  play.textContent=running?t('Pause','Pausa'):t('Play','Reproducir')
  play.setAttribute('aria-pressed',on)
  cancelAnimationFrame(raf)
  previous=0
  if(running)raf=requestAnimationFrame(draw)
 }
 function size(){
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  const aspect=w/h,width=Math.max(span,span*.72*aspect)
  renderer.setSize(w,h,false)
  Object.assign(camera,{left:-width/2,right:width/2,top:width/(2*aspect),bottom:-width/(2*aspect)})
  camera.updateProjectionMatrix()
  render()
 }
 const ro=new ResizeObserver(size);ro.observe(stage)
 controls.addEventListener('change',render)
 slider.oninput=()=>{toggle(false);clock=+slider.value;update()}
 play.onclick=()=>toggle(!running)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)toggle(false)})
 state.view=function(which){
  if(which==='turn')camera.position.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/6)
  else if(which==='zoom')camera.zoom=Math.min(3.7,camera.zoom*1.25)
  else if(which==='back')camera.zoom=Math.max(.68,camera.zoom/1.25)
  else{
   camera.zoom=1
   controls.target.set(0,model==='flat'||model==='lip'?1:.3,0)
   if(which==='top')camera.position.set(0,80,.02)
   else if(which==='side')camera.position.set(-17,12,72)
   else camera.position.set(23,56,53)
  }
  controls.update();camera.updateProjectionMatrix();render()
 }
 return async function load(id){
  const current=++token
  toggle(false)
  slider.disabled=play.disabled=true
  const gltf=await loader.loadAsync('/maple/media/street-'+id+'.glb')
  if(current!==token)return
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
  clip=gltf.animations[0];mixer.clipAction(clip).play()
  slider.max=Math.max(.1,clip.duration-.025)
  clock=Math.min(clock,clip.duration-.05)
  slider.disabled=play.disabled=false
  state.view('reset');size();update()
 }
}
