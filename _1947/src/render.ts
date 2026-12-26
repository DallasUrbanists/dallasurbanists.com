// Same geometry, shaders and camera for Babylon.js and stand-alone WebGL.
const vs=`
precision highp float;
attribute vec3 position;
attribute vec3 tint;
attribute vec2 uv;
uniform vec4 eye;
uniform vec4 lens;
uniform vec4 place;
varying vec3 paint;
varying vec2 letter;
varying vec3 location;
varying vec3 delta;
void main(){
 vec3 w=vec3(cos(place.w)*position.x+sin(place.w)*position.z,position.y,-sin(place.w)*position.x+cos(place.w)*position.z)+place.xyz;
 location=w;
 vec3 v=w-eye.xyz;
 delta=v;
 float d=v.x*sin(eye.w)+v.z*cos(eye.w);
 float f=d*cos(lens.x)+v.y*sin(lens.x);
 float y=-d*sin(lens.x)+v.y*cos(lens.x);
 gl_Position=vec4((v.x*cos(eye.w)-v.z*sin(eye.w))*lens.y/lens.z,y*lens.y,1.00036*f-.118,f);
 paint=tint;letter=uv;
}`
const fs=`
precision highp float;
varying vec3 paint;
varying vec2 letter;
varying vec3 location;
varying vec3 delta;
uniform sampler2D page;
uniform vec4 sun;
float hash2(vec2 x){return fract(sin(dot(x,vec2(17.213,71.619)))*4401.395);}
void main(){
 vec3 ray=normalize(delta);
 float d=length(delta);
 float day=sun.x;
 float warm=sun.y;
 float glow=pow(max(dot(ray,normalize(vec3(.64,.33,-.49))),0.),9.);
 float up=smoothstep(-.02,.66,ray.y);
 vec3 horizon=mix(vec3(.082,.125,.197),mix(vec3(1.,.9,.727),vec3(1.,.76,.52),warm),day);
 vec3 zenith=mix(vec3(.015,.037,.09),mix(vec3(.22,.535,.697),vec3(.247,.476,.639),warm),day);
 vec3 air=mix(horizon,zenith,up)+day*glow*vec3(.24,.173,.092);
 vec3 col=paint;
 if(letter.x>=0.)col=texture2D(page,letter).rgb;
 // Texture coordinates on the two street grids.
 vec2 wall=vec2(location.x+location.z,location.y);
 if(letter.x< -8.){
  // Procedural bay instances use the same grid at every detail distance.
  vec2 grid=vec2(-10.-letter.x,mod(letter.y,100.));
  float kind=floor(letter.y/100.);
  vec2 local=abs(fract(grid)-.5);
  vec2 span=vec2(kind==1.?.241:kind==3.?.406:.332,kind==3.?.382:.338);
  vec2 edge=local-span;
  float rim=max(edge.x,edge.y);
  if(rim>.055)discard;
  float k=hash2(floor(grid)+floor(location.xz*.017));
  float fade=1.-smoothstep(29.,112.,d);
  if(rim>0.)col*=rim<.027?.59:1.094;
  else{
    float v=fract(grid.y);
    col=mix(vec3(.165,.217,.246),vec3(.33,.389,.41),k*.77+v*.16);
    col*=.89+.11*step(.065,span.x-local.x)*step(.08,span.y-local.y);
    if(k>.69&&v>.95-k*.354)col=mix(col,vec3(.69,.576,.434),.76);
    else if(k>.46)col+=vec3(.79,.504,.216)*(1.-day);
    float vertical=kind==3.?abs(fract(grid.x*4.)-.5):kind==2.?min(local.x,abs(local.x-.18)):local.x;
    if(vertical<(kind==3.?.058:.017)||abs(v-.568)<.016||kind==3.&&abs(v-.32)<.02)col=mix(col,paint*1.16,fade);
    if(v<.187)col*=.71;
  }
 }else if(letter.x< -3.5){
  vec2 cob=location.xz*vec2(3.88,7.78);
  cob.x+=.5*mod(floor(cob.y),2.);
  vec2 seam=abs(fract(cob)-.5);
  float detail=1.-smoothstep(4.,18.,d);
  col*=1.+detail*(.077*(hash2(floor(cob))-.5)-.117*smoothstep(.429,.483,max(seam.x,seam.y)));
 }else if(letter.x< -2.5){
  col*=.72+.32*smoothstep(.1,.56,fract(location.y/3.24+.068));
  col+=vec3(.052,.068,.084)*smoothstep(.87,.91,fract(wall.x*.6+wall.y*.77));
 }else if(letter.x< -1.5){
  vec2 bricks=wall*vec2(4.03,11.3);
  bricks.x+=.5*mod(floor(bricks.y),2.);
  vec2 edges=abs(fract(bricks)-.5);
  float fade=1.-smoothstep(8.,26.,d);
  float mortar=smoothstep(.42,.49,max(edges.x,edges.y));
  col*=.943+.12*hash2(floor(bricks))*fade;
  col=mix(col,vec3(.81,.707,.599),.52*mortar*fade);
 }
 vec3 light=mix(vec3(.242,.323,.49),vec3(1.09,1.033,.934),day);
 light+=warm*day*vec3(.061,-.02,-.08);
 float lamps=letter.y< -7.?0.:smoothstep(.784,.95,col.r)*smoothstep(.73,.91,col.g);
 vec3 res=col*light;
 vec2 cell=abs(mod(vec2(${shadeAxis(0)},${shadeAxis(1)})+44.,88.)-44.);
 if(location.y<.177){
  float edge=max(abs(location.x),abs(location.z));
  float shade=smoothstep(9.,9.5,cell.x)*smoothstep(6.,6.6,cell.y);
  float tile=fract((location.x+location.z*.81)*.085);
  res*=mix(vec3(1.),vec3(.75,.805,.897),shade*day);
  res*=1.-.10*smoothstep(10.3,12.,min(cell.x,cell.y));
  res+=.018*tile;
 } else {
  res+=lamps*(1.-day)*vec3(.76,.47,.123);
  if(location.y>4.8 && letter.x< -2.5 && letter.x> -3.5){
    // A window with explicit occupancy keeps its arch and lower panes in sync.
    bool lit=letter.y>=0. ? letter.y>.5 : fract(sin(dot(floor(location*.313),vec3(3.,13.,37.)))*939.15)>.62;
    if(lit)res+=vec3(.76,.45,.112)*(1.-day);
  }
 }
 float m=min(cell.x,cell.y);
 if(location.y<.177 && m>7.7 && m<12.)res*=1.-.28*smoothstep(10.4,11.61,m)*day;
 if(location.y>.2 && location.y<3.04 && m>11.7 && m<12.07)res*=.74+.18*(1.-smoothstep(1.9,2.99,location.y));
 if(location.x>12. && location.x<24.75 && location.z>12. && location.z<23.92 && location.y<4.25){
  float pool=length(mod(location.xz-vec2(.4,.3),vec2(4.,3.82))-vec2(2.,1.91));
  res=mix(res,col*vec3(1.093,.977,.819)*(.985-.17*smoothstep(.6,2.54,pool)),.87);
 }
 if(day<.94){
  // Interior pools behind the recessed storefront windows, and a lit clock dial.
  if(location.x>892. && location.x<937. && location.z>12. && location.z<76. && location.y<3.788){
   res=mix(res,col*vec3(1.11,.926,.692),.86*(1.-day));
  }
  if(location.x>959. && location.x<1002. && location.z>36. && location.z<52. && location.y>108. && location.y<119. && col.r>.995){
   res=mix(res,vec3(1.,.787,.452),.95*(1.-day));
  }
  vec2 grid=cell;
  if(grid.x>grid.y)grid=grid.yx;
  float l=min(min(abs(grid.y-10.6),abs(grid.y-29.)),min(abs(grid.y-56.),abs(grid.y-75.)));
  float pool=length(vec2(grid.x-8.34,l));
  res+=(1.-day)*vec3(.46,.29,.1)*exp(-.127*pool*pool)*max(0.,1.-.116*location.y);
  if(letter.x>=0. && col.r>.75 && col.g>.6)res+=vec3(.53,.32,.089)*(1.-day);
 }
 float haze=1.-exp(-.00265*max(d-6.,0.)-.000021*d*d);
 res=mix(res,air,haze*(1.-.69*smoothstep(16.,88.,location.y)));
 if(paint.r>2.)res=air;
 if(paint.r>2. || location.y>92.){
   vec3 toSign=vec3(${coord(0,728.4,38.9).toFixed(3)},124.,${coord(1,38.9,728.4).toFixed(3)})-(location-delta);
   float off=length(ray*length(toSign)-toSign);
   res+=vec3(.345,.024,.006)*(1.-day)*exp(-off*.188)*smoothstep(5.,19.,d);
 }
 if(letter.y< -9.)res=mix(col*vec3(1.35,1.25,1.2),air,haze*.079);

 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 gl_FragColor=vec4(res+noise*.019,1.);
}`
let cvs=document.getElementById('view') as HTMLCanvasElement
function direct(){
 const gl=cvs.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true})!
 if(!gl)throw Error('WebGL is unavailable. Enable hardware acceleration or use a WebGL browser.')
 const program=gl.createProgram()
 for(let [t,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as any){
  let shader=gl.createShader(t);gl.shaderSource(shader,source);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.enable(gl.DEPTH_TEST)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.generateMipmap(gl.TEXTURE_2D)
 const uniform=name=>gl.getUniformLocation(program,name)
 let eu=uniform('eye'),lu=uniform('lens'),su=uniform('sun'),pu=uniform('place')
 return {
  resize(w,h){cvs.width=w;cvs.height=h;gl.viewport(0,0,w,h)},
  start(e,l,s){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4fv(eu,e);gl.uniform4fv(lu,l);gl.uniform4fv(su,s)},
  create(b){
   let binds=[],buffers=[]
   for(let [attr,arr,k] of [['position',b.p,3],['tint',b.c,3],['uv',b.uv,2]] as any){
    let buf=gl.createBuffer(),a=gl.getAttribLocation(program,attr)
    buffers.push(buf);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,arr instanceof Float32Array?arr:new Float32Array(arr),b.dynamic&&attr==='position'?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
    gl.enableVertexAttribArray(a)
    binds.push(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);if(b.dirty&&attr==='position'){gl.bufferSubData(gl.ARRAY_BUFFER,0,b.p);b.dirty=false}gl.vertexAttribPointer(a,k,gl.FLOAT,false,0,0)})
   }
   const n=b.p.length/3
   const submit=p=>{gl.uniform4fv(pu,p);for(let f of binds)f();gl.drawArrays(gl.TRIANGLES,0,n)}
   submit.dispose=()=>{for(const b of buffers)gl.deleteBuffer(b)}
   return submit
  },end(){}
 }
}
function babylon(B){
 const engine=new B.Engine(cvs,true,{preserveDrawingBuffer:true,stencil:false})
 const scene=new B.Scene(engine)
 scene.activeCamera=new B.FreeCamera('Rider',new B.Vector3(0,1,0),scene)
 const opts={attributes:['position','tint','uv'],uniforms:['eye','lens','sun','place'],samplers:['page']}
 let tex=new B.DynamicTexture('Storefront signs',atlas,scene,true,B.Texture.TRILINEAR_SAMPLINGMODE)
 tex.update(false)
 let eye,lens,sun
 const list=[]
 return {
  resize(w,h){engine.setSize(w,h)},
  start(e,l,s){eye=e;lens=l;sun=s;for(let record of list)record.n=0},
  create(b){
   let record={n:0,pool:[]};list.push(record)
   let base=new B.Mesh('District',scene);base.setEnabled(false)
   base.setVerticesData('position',b.p,!!b.dynamic,3);base.setVerticesData('tint',b.c,false,3);base.setVerticesData('uv',b.uv,false,2)
   base.setIndices(Array.from({length:b.p.length/3},(_,i)=>i))
   const submit=p=>{
    let i=record.n++
    if(b.dirty){base.updateVerticesData('position',b.p,false,false);b.dirty=false}
    if(!record.pool[i]){
     let mesh=i?base.clone('Instance'):base
     let mat=new B.ShaderMaterial('Ink',scene,{vertexSource:vs,fragmentSource:fs},opts)
     mesh.material=mat;mat.backFaceCulling=false
     mat.setTexture('page',tex);mesh.alwaysSelectAsActiveMesh=true;mesh.isPickable=false
     record.pool.push(mesh)
    }
    let m=record.pool[i];m.setEnabled(true)
    for(let [k,v] of [['eye',eye],['sun',sun],['lens',lens],['place',p]] as any)m.material.setVector4(k,B.Vector4.FromArray(v))
   }
   submit.dispose=()=>{
     list.splice(list.indexOf(record),1)
     if(!record.pool.length)base.dispose()
     for(const m of record.pool){m.material.dispose();m.dispose()}
   }
   return submit
  },
  end(){
    for(let rec of list)for(let i=rec.n;i<rec.pool.length;i++)rec.pool[i].setEnabled(false)
    engine.beginFrame();scene.render();engine.endFrame()
  }
 }
}
// Keep rough silhouettes in the district. Swap in full façades on approach.
// Hysteresis avoids reloading a mesh on each frame at the threshold.
let detailedCount=0
function makeBlockCache(r,coarse){
 const full=new Map()
 const pos=[0,0,0,0]
 // Reserve sign UVs at startup, but only upload districts in sight.
 // Compact the CPU copy for reuse after the camera returns.
 const base=new Map()
 for(const b of coarse)for(const key of ['p','c','uv'])b[key]=Float32Array.from(b[key])
 const queue=new Map()
 const update=cam=>{
  const want=[]
  for(let j=0;j<blocks.length;j++){
    let b=blocks[j],d=blockDistance(b,cam)
    if(d>364&&base.has(j)){base.get(j).dispose();base.delete(j)}
    if(d>96&&full.has(j)){full.get(j).dispose();full.delete(j)}
    if(d>84)queue.delete(j)
    if(d<73&&!full.has(j))want.push({j,d})
  }
  // Advance one nearby block at a time. Finish visible close-ups immediately
  // on a map jump. On a moving ride each store is built well ahead of arrival.
  want.sort((a,b)=>a.d-b.d)
  let budget=3
  for(let {j,d} of want){
    if(d>16&&budget<=0)break
    if(!queue.has(j))queue.set(j,blockParts(blocks[j],true))
    while(d<=16||budget>0){
      let part=queue.get(j).next();budget--
      if(part.done){
        full.set(j,r.create(projectBatch(part.value)));queue.delete(j);break
      }
    }
  }
  for(let j=0;j<blocks.length;j++){
    const block=blocks[j],d=blockDistance(block,cam)
    // Keep animated rooftop anchors and supporting geometry in the same view.
    if(d>206&&!(block.b===0&&(block.a===8||block.a===10)&&d<364))continue
    if(!full.has(j)&&!base.has(j))base.set(j,r.create(projectBatch(coarse[j])))
    const submit=full.get(j)||base.get(j)
    submit(pos)
  }
  detailedCount=full.size
 }
 update.loaded=()=>full.size
 return update
}
function graphics(useBabylon){
 seed=1947
 const sky=new Batch()
 sky.block(0,0,0,396,396,396,'ffffff')
 sky.c.fill(4)
 const hands=[clockHand(true),clockHand(false)]
 setHands(hands,0)
 const models=[sky,town(),buildTram(),doorPanel(),...[0,1,2,3,4].map(sedan),sodaGlass(),akard(),pegasus(),terminal(),railcar(true),railcar(false),coachDoor(),eastEnd(),...hands]
 for(let k of [1,10,12,16])projectBatch(models[k])
 const body=new Map()
 for(const r of localRoutes)for(let open of [true,false]){
   const b=new Batch();drawLocalVehicle(b,{route:r.index,open})
   body.set(r.index*2+Number(open),b)
 }
 if(MILESTONE>=4)for(let kind of ['train','coach','interurban','lorry','handcart']){
   const b=new Batch();drawRegional(b,kind)
   body.set(kind,b)
 }
 for(let key of [5,6,7])body.set('auto'+key,roadModel(key))
 const drawCast=population(),castBatches=new Map()
 function submit(b,place){
   if(!castBatches.has(b))castBatches.set(b,r.create(b))
   let q=place[4]===1?place.slice(0,4):placement(place)
   if(place[1]===1.355){
    let pt=inCarM({x:place[0],z:place[2],yaw:place[3]},train)
    q=[pt.x,place[1],pt.z,pt.yaw]
   }
   castBatches.get(b)(q)
 }
 // Reserve every close-up sign before uploading the fixed texture.
 for(let k=0;k<16;k++)if(k%3===2)shop(new Batch(),0,12.77,8,k,true,'TAILOR')
 const coarse=blocks.map(b=>districtBlock(b,false))
 const r=useBabylon?babylon((window as any).BABYLON):direct()
 const draws=models.map(b=>r.create(b))
 const vehicles=new Map()
 function moving(k,v){
   const q=poseM(v)
   if(!vehicles.has(k))vehicles.set(k,r.create(body.get(k)))
   vehicles.get(k)([q.x,0,q.z,q.yaw])
 }
 const wires=new Map(),signals=new Map()
 const neighborhoods=makeBlockCache(r,coarse)
 function resize(){
   let factor=Math.min(window.devicePixelRatio,1.5,1950/innerWidth)
   r.resize(Math.round(innerWidth*factor),Math.round(innerHeight*factor))
 }
 resize();addEventListener('resize',resize)
 return (t,cam,train,persons,cars)=>{
   let bright=phase(t),warm=1-clamp(1.25-Math.abs(12-t/3600)*.206,0,1)
   let eye=projectedCamera(cam,train),tr=poseM(train)
   r.start([eye.x,cam.y,eye.z,eye.yaw],[cam.pitch,cam.zoom,innerWidth/innerHeight,0],[bright,warm,0,0])
   draws[0]([eye.x,cam.y,eye.z,0]);draws[1]([0,0,0,0]);neighborhoods(cam);draws[2]([tr.x,0,tr.z,tr.yaw])
   for(let s of [-1,1])for(let e of [-1,1])for(let j of [-1,1]){
     let p=world(tr,s*1.204,5.697*e+j*(.286+(s===1?train.door:0)*.538))
     draws[3]([p.x,0,p.z,tr.yaw])
   }
   for(let p of cars)if(dist(cam,p)<128){if(p.key>4)moving('auto'+p.key,p);else draws[4+p.key](placement([p.x,0,p.z,p.yaw]))}
   if(blockDistance({x:792,z:44,joined:true},cam)<364){
    draws[10]([0,0,0,0]);draws[11](placement(mount(t)))
   }
   if(blockDistance({x:924,z:44},cam)<364){
    draws[16]([0,0,0,0])
    setHands(hands,t)
    for(let p of clockPlacements(t))draws[17+p.k](placement([p.x,p.y,p.z,p.yaw]))
   }
   if(cam.x<106){
    draws[12]([0,0,0,0])
    for(const [i,p] of consist(t).entries()){
      draws[i?14:13]([p.x,0,p.z,p.yaw])
      if(i){let q=doorPose(p,t);draws[15]([q.x,0,q.z,q.yaw])}
    }
   }
   const nearby=services.filter(v=>dist(v,cam)<188)
   for(let v of nearby)moving(v.route*2+Number(v.open),v)
   for(let a of regional)if(a.kind!=='person'&&dist(a,cam)<155){
     if(a.kind==='taxi')draws[7](placement([a.x,0,a.z,a.yaw]))
     else moving(a.kind,a)
   }
   if(typeof drawSignalPhase==='function'){
    const aspect=motorAspect(t,true)*3+motorAspect(t,false)
    if(!signals.has(aspect)){
      const heads=new Batch();drawSignalPhase(heads,t,null)
      signals.set(aspect,r.create(projectBatch(heads)))
    }
    signals.get(aspect)([0,0,0,0])
   }
   const g=new Batch();drawLocalPoles(g,nearby,train)
   const id=g.p.length
   if(id){
     if(!wires.has(id)){
      const b={...g,p:new Float32Array(g.p),dynamic:true,dirty:false}
      wires.set(id,[b,r.create(b)])
     }
     const [b,f]=wires.get(id);b.p.set(g.p);b.dirty=true;f([0,0,0,0])
   }
   drawCast(t,cam,train,persons,submit)
   if(served)draws[9](placement([18.062,1.196,19.315,0]))
   r.end()
 }
}
