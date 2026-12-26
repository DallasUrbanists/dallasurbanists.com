// Supplemental road traffic in the existing reference grid. The static profile is a
// deterministic, compact analogue of transport/streets/network.py, not a SUMO replay.
const motorJunctions=[]
for(let i of [-1,0,1,3,7,8,10,11,12])for(let j of [0,1,2]){
 if(['V/'+i+'/'+(j-1),'V/'+i+'/'+j,'H/'+(i-1)+'/'+j,'H/'+i+'/'+j].every(k=>STREET.segments[k]?.active)){
  motorJunctions.push({i,j,x:i*88,z:j*88})
 }
}
// 1,234 complete cycles per civil day. The tiny stretch avoids a discontinuity at midnight.
const motorClock=t=>t*(1234*70/86400)
const motorGreenAge=(u,h)=>mod(u+(h?0:35),70)
function motorAspect(t,h){
 const a=motorGreenAge(motorClock(t),h)
 return a<32?2:a<35?1:0
}
function motorFixtures(g){
 for(const node of motorJunctions)for(let k=0;k<4;k++){
  const yaw=k*PI/2,p=world({...node,yaw},8.89,8.91)
  if(typeof registerFixture==='function')registerFixture(p,.43)
  g.set(p.x,p.z,yaw)
  g.pole(0,.15,0,.145,.324,'35423c',6,.115)
  g.pole(0,.455,0,.068,2.87,'34443b',6,.059)
  g.block(0,3.495,0,.365,1.036,.285,'977037')
  g.block(0,3.5,-.147,.307,.979,.05,'30312b')
  for(let j=0;j<3;j++){
   const y=3.81-.312*j
   g.block(0,y+.127,-.229,.26,.029,.17,'413e2d')
   g.front(0,y,-.175,.213,.207,'1f2422')
  }
  g.pole(0,4.018,0,.089,.072,'33382f',6,.046)
 }
 g.set()
}
function drawSignalPhase(g,t,cam){
 for(const node of motorJunctions){
  if(cam&&Math.hypot(node.x-cam.x,node.z-cam.z)>170)continue
  for(let k=0;k<4;k++){
   const yaw=k*PI/2,p=world({...node,yaw},8.89,8.91)
   if(cam&&(cam.x-p.x)*sin(yaw)+(cam.z-p.z)*cos(yaw)>0)continue
   const j=motorAspect(t,k%2===1),color=['ff4432','ffc43d','52fba2'][j],y=3.81-.312*j
   g.set(p.x,p.z,yaw)
   const xy=i=>[.113*sin(i*PI/4),y+.113*cos(i*PI/4),-.18]
   for(let i=0;i<4;i++)g.quad([[0,y,-.18],xy(i*2),xy(i*2+1),xy(i*2+2)],color)
  }
 }
 g.set()
}
const motorWays=[]
function motorWay(name,path,type,velocity,weight,phaseOffset){
 const nodes=[],gates=[],turn=path.length>2,rad=6.1
 function add(x,z){
  const p=nodes[nodes.length-1]
  nodes.push({x,z,s:p?p.s+Math.hypot(x-p.x,z-p.z):0})
 }
 function straight(endX,endZ,cut){
  const p=nodes[nodes.length-1],dx=Math.sign(endX-p.x),dz=Math.sign(endZ-p.z)
  // A stop line is the vehicle's center with its nose clear of the crossing.
  for(const q of motorJunctions){
   const cross=Math.abs(dx*(q.z-p.z)-dz*(q.x-p.x))
   const along=dx*(q.x-p.x)+dz*(q.z-p.z)
   if(cross>7||along<15||along>Math.hypot(endX-p.x,endZ-p.z)+6)continue
   gates.push({s:p.s+along-13.85,h:dx!==0,junction:[q.i,q.j]})
  }
  add(endX-dx*cut,endZ-dz*cut)
 }
 add(...path[0])
 if(turn){
  const [x,z]=path[1],[a,b]=path[0],[u,v]=path[2]
  const dx=Math.sign(x-a),dz=Math.sign(z-b),ex=Math.sign(u-x),ez=Math.sign(v-z)
  straight(x,z,rad)
  for(let i=1;i<=18;i++){
   const h=PI*i/36
   add(x-rad*dx*(1-sin(h))+rad*ex*(1-cos(h)),z-rad*dz*(1-sin(h))+rad*ez*(1-cos(h)))
  }
 }
 const end=path[path.length-1]
 straight(end[0],end[1],0)
 const length=nodes[nodes.length-1].s
 // Solve for each green pass or standing queue once. Reuse the profile with new trip seeds.
 const legs=[],a=type==='cycle'?.74:1.3,b=type==='cycle'?1.45:3.1
 let s0=0,t0=0,launch=false
 gates.sort((a,b)=>a.s-b.s)
 for(const gate of [...gates,{s:length,h:true,junction:null}]){
  const d=gate.s-s0,ta=launch?velocity/a:0,tb=gate.junction?velocity/b:0
  const at=t0+d/velocity+ta/2,age=motorGreenAge(at+phaseOffset,gate.h)
  // Reserve the latter part of the green for followers and junction clearance.
  if(gate.junction&&age<(type==='main'?25:type==='cross'?26:27))continue
  const arrived=at+tb/2,release=gate.junction?Math.max(arrived+.45,at+70-age+.62):arrived
  legs.push({s0,s1:gate.s,t0,ta,tb,arrived,release,gate})
  s0=gate.s;t0=release;launch=true
 }
 motorWays.push({id:motorWays.length,name,nodes,gates,type,velocity,weight,legs,length,duration:t0,phaseOffset,turn,cache:[]})
}
for(const sign of [1,-1]){
 const lo=sign>0?-157:1215,hi=sign>0?1215:-157
 for(const j of [-3,-2,-1,0,1,2,3]){
  const core=j>=0&&j<=2,z=j*88-sign*(core?4.31:2.31)
  motorWay('H'+j+'/'+sign,[[lo,z],[hi,z]],core?'main':'minor',core?8.4:7.44,core?1:.41,mod(j*19+sign*8,70))
 }
 for(const i of [-1,0,1,3,7,8,10,11,12,13]){
  const x=i*88+sign*(i<=3?4.32:i===11||i===12?4.07:2.39)
  motorWay('V'+i+'/'+sign,[[x,sign>0?-408:335],[x,sign>0?335:-408]],'cross',7.51,i===13?.5:.82,mod(i*7+sign*17,70))
 }
 for(const j of [-2,-3]){
  const z=j*88-sign*4.72
  motorWay('pedal'+j+'/'+sign,[[lo,z],[hi,z]],'cycle',4.46,.71,9+j*3+sign*3)
 }
}
motorWay('Market to Main',[[92.32,-408],[92.32,83.69],[1215,83.69]],'cab',5.67,.76,29)
motorWay('Jackson to Lamar',[[-157,-90.31],[259.68,-90.31],[259.68,-408]],'van',5.36,1,47)
motorWay('Harwood to Commerce',[[1051.93,335],[1051.93,4.31],[-157,4.31]],'cab',5.84,.57,12)
function motorDistance(r,t){
 if(t<0||t>=r.duration)return null
 const leg=r.legs.find(p=>t<p.release)
 if(!leg)return null
 const {s0,s1,t0,ta,tb,arrived}=leg,u=t-t0,v=r.velocity
 if(t>=arrived)return s1
 if(u<ta)return s0+.5*v*u*u/ta
 if(t>arrived-tb)return s1-.5*v*(arrived-t)**2/tb
 return s0+v*(u-ta/2)
}
function motorPoint(r,s){
 const p=localAlong(r.nodes,s)
 if(r.turn){
  const a=localAlong(r.nodes,s-1.36),b=localAlong(r.nodes,s+1.36)
  p.yaw=Math.atan2(b.x-a.x,b.z-a.z)
 }
 return p
}
function streetMotors(t,dayIndex,offer){
 const now=motorClock(t)
 for(const r of motorWays){
  for(let cycleIndex=Math.floor((now-r.phaseOffset)/70);;cycleIndex--){
   const start=cycleIndex*70+r.phaseOffset,age=now-start
   if(age>r.duration+8)break
   const seed=mod(cycleIndex,1234)*127+r.id*1557
   // Choose the whole platoon on entry. No mid-block reseeding at time-band boundaries.
   const sec=mod(start*86400/(1234*70),86400)
   const day=dayIndex===3?3:Math.max(0,dayIndex-(start<0?1:0))
   const slot=mod(cycleIndex,16),stamp=day*100000+cycleIndex
   if(r.cache[slot]?.stamp!==stamp)r.cache[slot]={stamp,demand:weekendDemand(sec,day,r.nodes[0].x,r.nodes[0].z)}
   const d=r.cache[slot].demand
   const count=r.type==='main'?4:r.type==='cross'?3:r.type==='minor'?2:1
   let intensity=r.type==='van'?d.freight:r.type==='cycle'?d.walk:d.car
   const target=count*r.weight*clamp(.051+1.46*intensity,.055,1)
   const n=Math.min(count,Math.floor(target+hash01(seed)))
   for(let j=0;j<n;j++){
    const age0=age-j*.68,lead=motorDistance(r,age0)
    if(lead===null)continue
    const s=lead-8.84*j
    if(s<0)continue
    const p=motorPoint(r,s)
    if(p.x<extent.west-24||p.x>extent.east+24||p.z<extent.south-24||p.z>extent.north+24)continue
    const coin=hash01(seed*17+j*29)
    const key=r.type==='cycle'?7:r.type==='van'?6:r.type==='cab'?5:coin<.112?5:coin<.115+.15*d.freight?6:Math.floor(5*hash01(seed*37+j*23+1))
    offer({...p,key,motor:r.id,trip:seed,member:j})
   }
  }
 }
}
