// Local line fragments. Also evaluated by dispatch.cjs. Keep these functions engine-independent.
// Positions are the same street reference coordinates used by car 620. Clock times are civil seconds.
function localAlong(points,s){
 let lo=0,hi=points.length-1
 while(hi>lo+1){const mid=(hi+lo)>>1;if(points[mid].s<=s)lo=mid;else hi=mid}
 const a=points[lo],b=points[hi],u=(s-a.s)/(b.s-a.s)
 return {x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),yaw:Math.atan2(b.x-a.x,b.z-a.z)}
}
function localLine(b,index){
 const f=LOCAL_DATA.fleet[b.kind],r=Array.isArray(b.turn)?Math.min(...b.turn):b.turn||f.radius,points=[],runs=[],path=b.path
 function add(x,z,curve=false){
  const last=points[points.length-1],s=last?last.s+Math.hypot(x-last.x,z-last.z):0
  const p={x,z,s,curve}
  if(last&&!curve)runs.push([last,p])
  points.push(p)
 }
 add(...path[0])
 for(let i=1;i<path.length-1;i++){
  const [x,z]=path[i], [u,v]=path[i-1],[a,c]=path[i+1],
   dx=Math.sign(x-u),dz=Math.sign(z-v),ex=Math.sign(a-x),ez=Math.sign(c-z)
  const turn=Array.isArray(b.turn)?b.turn[i-1]:r
  add(x-turn*dx,z-turn*dz)
  for(let j=1;j<=32;j++){
   const h=PI*j/64
   add(x-turn*dx*(1-sin(h))+turn*ex*(1-cos(h)),z-turn*dz*(1-sin(h))+turn*ez*(1-cos(h)),true)
  }
 }
 add(...path[path.length-1])
 const length=points[points.length-1].s
 let after=0
 const stops=b.stops.split('|').map((a,j)=>{
  const sep=a.indexOf(' '),coord=a[0]==='V'?'z':'x',val=Number(a.slice(1,sep)),label=a.slice(sep+1)
  const pair=runs.find(([p,q])=>p[coord]!==q[coord]&&q.s>after&&Math.min(p[coord],q[coord])<=val&&Math.max(p[coord],q[coord])>=val)
  if(!pair)throw Error('Unreachable stop '+b.line+' '+a)
  const [p,q]=pair,s=p.s+Math.abs(p[coord]-val),pose=localAlong(points,s)
  if(s<=after)throw Error('Stop sequence '+b.line+' '+a)
  after=s
  const door=world(pose,f.width/2,f.door),side=world(pose,LOCAL_DATA.sidewalk-(b.lane||f.lateral),f.door)
  const street=coord==='x'?avenues[row(pose.z)]:streetAt(pose)
  return {...pose,s,name:street+' & '+label,doorX:door.x,doorZ:door.z,sideX:side.x,sideZ:side.z,
   dwell:f.dwell+(['Lamar','Field','Akard','Ervay','St. Paul','Commerce','Main','Elm'].includes(label)?3:0)}
 })
 // In both directions bound every speed sample by braking distance, tractive acceleration and curvature.
 const legs=[]
 let time=0
 for(let j=0;j<=stops.length;j++){
  const s0=j===0?0:stops[j-1].s,s1=j===stops.length?length:stops[j].s,n=Math.ceil(s1-s0),ds=(s1-s0)/n
  const speed=[],clock=[0]
  let edge=1
  for(let k=0;k<=n;k++){
   const s=s0+ds*k
   while(edge<points.length-1&&points[edge].s<s)edge++
   const limit=points[edge].curve?Math.sqrt(.99*r):f.v
   speed[k]=(k===0&&j>0)||(k===n&&j<stops.length)?0:k>0?Math.min(limit,Math.sqrt(speed[k-1]**2+2*ds*f.a)):limit
  }
  for(let k=n-1;k>=0;k--)speed[k]=Math.min(speed[k],Math.sqrt(speed[k+1]**2+2*ds*f.a))
  for(let k=1;k<=n;k++)clock[k]=clock[k-1]+2*ds/(speed[k]+speed[k-1])
  legs.push({from:time,until:time+clock[n],s0,ds,clock,speed})
  time+=clock[n]
  if(stops[j]){
   stops[j].arrival=time
   time+=stops[j].dwell
   stops[j].departure=time
  }
 }
 return {...b,...f,points,stops,legs,index,length,duration:time}
}
const localRoutes=LOCAL_DATA.branches.map(localLine)
function localPose(r,t){
 let stop=0
 while(stop<r.stops.length&&t>=r.stops[stop].departure)stop++
 const q=r.stops[stop],open=!!q&&t>=q.arrival,leg=r.legs[stop]
 let s
 if(open)s=q.s
 else {
  const {from,ds,s0,speed,clock}=leg,u=t-from
  let lo=0,hi=clock.length-1
  while(hi>lo+1){const mid=(lo+hi)>>1;if(clock[mid]<=u)lo=mid;else hi=mid}
  const dt=u-clock[lo]
  s=s0+ds*lo+dt*(speed[lo]+.5*dt*(speed[hi]-speed[lo])/(clock[hi]-clock[lo]))
 }
 // A rigid body follows the chord between the two trucks. Compute wheelbase, not arc length.
 let d=r.truck,a=localAlong(r.points,s-d),b=localAlong(r.points,s+d)
 const c=Math.hypot(b.x-a.x,b.z-a.z)
 if(c<2*d-.0001){d*=2*d/c;a=localAlong(r.points,s-d);b=localAlong(r.points,s+d)}
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(b.x-a.x,b.z-a.z),s,open,stop,
  final:!!q&&stop===r.stops.length-1,left:q?(open?q.departure:q.arrival)-t:r.duration-t}
}
function localDay(d,step){
 if(d===3)return 3
 return clamp(d+step,0,2)
}
function localStarts(day,r){return LOCAL_DATA.days[day][r.index]||[]}
function localSearch(a,s){
 let lo=0,hi=a.length
 while(lo<hi){const mid=(lo+hi)>>1;if(a[mid]<=s)lo=mid+1;else hi=mid}
 return lo
}
function localKey(r,start){return r.index+'@'+mod(start,86400)}
function localFlow(t,day){
 const h=mod(t,86400)/3600
 let i=0
 while(LOCAL_DATA.bands[i+1]<=h)i++
 return clamp(6/LOCAL_DATA.patterns[day][i],.08,.94)
}
function localTraffic(sec,dayIndex=3){
 const out=[],t=mod(sec,86400)
 for(const r of localRoutes){
  for(let shift=t<r.duration?-1:0;shift<=0;shift++){
   const starts=localStarts(localDay(dayIndex,shift),r),at=t-shift*86400
   for(let i=localSearch(starts,at)-1;i>=0&&starts[i]>at-r.duration;i--){
    const start=starts[i],age=at-start,v=localPose(r,age),q=r.stops[Math.min(v.stop,r.stops.length-1)]
    const door=world(v,r.width/2,r.door)
    const wave=mod(start/5+13*r.index+7*v.stop,23)/23
    const load=Math.round(r.capacity*clamp(localFlow(t,dayIndex)*(.74+.36*wave)+.06,0,.98))
    out.push({...v,key:localKey(r,start),route:r.index,line:r.line,destination:r.destination,kind:r.kind,age,
     name:q.name,doorX:door.x,doorZ:door.z,sideX:q.sideX,sideZ:q.sideZ,load,capacity:r.capacity,
     half:r.half,width:r.width,door:r.door,floor:r.floor,truck:r.truck})
   }
  }
 }
 return out
}
function localVehicle(sec,dayIndex,key){return localTraffic(sec,dayIndex).find(v=>v.key===key)||null}
function localNext(sec,dayIndex,routeIndex,stopIndex=0){
 const r=localRoutes[routeIndex],q=r?.stops[stopIndex],t=mod(sec,86400)
 if(!q)return null
 for(let shift=-1;shift<=1;shift++){
  const starts=localStarts(localDay(dayIndex,shift),r),i=localSearch(starts,t-shift*86400-q.departure)
  if(i>=starts.length)continue
  const start=starts[i]+shift*86400,arrival=start+q.arrival,departure=start+q.departure
  if(departure<=t)continue
  const now=arrival<=t?t:arrival+1
  return {wait:Math.max(0,arrival-t),key:localKey(r,start),time:mod(now,86400),day:localDay(dayIndex,Math.floor(now/86400)),arrival,departure}
 }
 return null
}
function localDepartures(sec,dayIndex,routeIndex,stopIndex=0){
 return localNext(sec,dayIndex,routeIndex,stopIndex)?.wait??Infinity
}
