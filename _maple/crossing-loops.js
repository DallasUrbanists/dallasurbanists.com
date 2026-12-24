// Chapter 3 only. The island GLB is a single Blender take, with each
// body part animated in street coordinates (X along Maple, Y across).
// Keep its authored poses and sample each group on its own clock so the
// next arrival can overlap the previous departure, even when scrubbing.
const mod=(x,n)=>((x%n)+n)%n
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))

export function crossingLoop(scene,clip,refuge){
 const parts=[]
 scene.traverse(o=>{
  if(o.name.startsWith('part_'))parts[Number(o.name.slice(5))]=o
 })
 const tracks=parts.map(()=>({}))
 for(const track of clip.tracks){
  const [name,key]=track.name.split('.')
  tracks[Number(name.slice(5))][key]=track.createInterpolant()
 }
 function pose(mesh,id,time){
  for(const key in tracks[id])mesh[key].fromArray(tracks[id][key].evaluate(time))
 }
 // Hold the geometry on the correct side of the film's road conversion.
 for(let i=0;i<parts.length;i++){
  if(i<32)pose(parts[i],i,refuge?26:7)
  else parts[i].visible=false
 }
 const updates=[]
 function group(first,count,copy=false){
  return parts.slice(first,first+count).map(original=>{
   const mesh=copy?original.clone():original
   if(copy)original.parent.add(mesh)
   mesh.visible=true
   return mesh
  })
 }
 // Extend the sidewalk legs with the film's straight walking cycles.
 // Blend local limb poses into the turn, keeping each person's proportions.
 function walker(first,offset,approach,exit,copy=false,speed=1.55,end=36.9,lead=18){
  const body=group(first,12,copy)
  const start=refuge?26:0
  const stride=parts[91].position.clone()
  const rotation=parts[91].quaternion.clone()
  const duration=refuge?60:69
  updates.push(clock=>{
   const age=mod(clock-offset+lead,duration)-lead
   const time=start+age
   const sample=clamp(time,start,end)
   const delta=time-sample
   const direction=delta<0?approach:exit
   const dx=delta*direction*speed
   const x=tracks[first].position.evaluate(sample)[0]+dx
   const visible=Math.abs(x)<26
   for(const mesh of body)mesh.visible=visible
   if(!visible)return
   const base=direction>0?91:163
   const mix=Math.min(1,Math.abs(delta)*3)
   const factor=tracks[first].scale?.evaluate(sample)[0]??body[0].scale.x
   const ratio=factor/parts[base].scale.x
   const gait=2+mod(delta*speed/(ratio*(direction>0?1.12:1.29)),direction>0?1.31:1.09)
   const origin=tracks[base].position.evaluate(gait)
   for(let i=0;i<body.length;i++){
    const mesh=body[i]
    pose(mesh,first+i,sample)
    mesh.position.x+=dx
    if(!mix)continue
    const limb=tracks[base+i]
    stride.fromArray(limb.position.evaluate(gait))
    stride.set(x+(stride.x-origin[0])*ratio,body[0].position.y+(stride.y-origin[1])*ratio,
     .165+(stride.z-.165)*ratio)
    mesh.position.lerp(stride,mix)
    if(tracks[first+i].quaternion){
     mesh.quaternion.slerp(limb.quaternion?rotation.fromArray(limb.quaternion.evaluate(gait)):parts[base+i].quaternion,mix)
    }
   }
  })
 }
 // Carry departing traffic beyond the model's clipping planes before
 // wrapping. Cars accelerate from their final recorded velocity.
 function traffic(first,count,time,end,velocity,acceleration=0){
  const meshes=group(first,count)
  updates.push(clock=>{
   const t=time(clock)
   const dt=Math.max(0,t-end)
   const dx=dt*(velocity+.5*acceleration*dt)+Math.min(0,t)*velocity
   for(let i=0;i<count;i++){
    pose(meshes[i],first+i,clamp(t,0,end))
    meshes[i].position.x+=dx
   }
  })
 }
 if(!refuge){
  // Start at film second seven. Three copies span approach, crossing and
  // exit. They exchange roles every 23 seconds outside the viewer's notice.
  for(const offset of [-7,16,39]){
   walker(79,offset,1,-1,offset!==-7,1.44,36,10)
   // The two outside sidewalk paths continue past the crossing.
   walker(91,offset,1,1,offset!==-7,1.12,36,10)
   walker(151,offset,1,1,offset!==-7,1.077,29,20)
  }
  // Car 38 is already entering at source time zero.
  traffic(38,1,t=>mod(t+8,23)-1,23,11.5)
  for(const id of [32,33,36,37,40,41,44,45,46,47,50,52,54,56,58,60,62,64,66,68,69]){
   const paired=id>=50&&id<=66
   const late=id>=62
   const velocity=({62:-6.5,64:-4.2,66:-1.7,69:-9.45})[id]||0
   traffic(id,paired?2:1,t=>late?9+mod(t-2,23):mod(t+7,23),23,velocity,
    id>=62&&id<=66?-2.4:0)
  }
 }else{
  // Each wave occupies 20 seconds. The first pair approaches from +Y,
  // the other from -Y. Each returns in just one of the two solo waves.
  for(const first of [283,295,307,319]){
   const direction=first===283||first===319?1:-1
   walker(first,0,direction,-direction)
   walker(first,first<307?20:40,direction,-direction,true)
  }
  // Signal and brake-light timing comes from the original take. During
  // flashing red, release only the side the last pedestrian has cleared.
  const phase=t=>mod(t+3,20)-3
  updates.push(t=>{
   const time=clamp(26+phase(t),25.7,36.9)
   for(let i=15;i<=30;i++)pose(parts[i],i,time)
  })
  traffic(70,1,t=>26+phase(t),36.9,0)
  for(const [car,bike,sign,wave] of [[75,331,-1,1],[71,361,1,2]]){
   function lane(t){
    const s=phase(t)
    const early=Math.floor((t+3)/20)%3===wave
    return 26+s+(early&&s>=5.5?3.75:0)
   }
   traffic(car,2,lane,36.9,sign*5,sign*2.6)
   traffic(car+2,2,lane,36.9,sign*3.6,sign*2.6)
   // The take fades in the cyclists already on screen. Bring them in
   // from the edge instead and keep their queue spacing on departure.
   for(const first of [bike,bike+15]){
    const rider=group(first,15)
    updates.push(t=>{
     const time=lane(t)
     const sample=clamp(time,26,36.9),dt=time-sample
     const dx=sign*dt*(dt<0?4:3+.7*dt)
     for(let i=0;i<15;i++){
      pose(rider[i],first+i,sample)
      rider[i].position.x+=dx
     }
    })
   }
  }
 }
 return {duration:refuge?60:23,seek(time){for(const update of updates)update(time)}}
}
