// East +X, north +Z, Y up. Seconds are always local to one Sunday.
type Point = {x:number,z:number}
type Pose = Point & {yaw:number}
const PI=Math.PI, sin=Math.sin,cos=Math.cos, clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
const mod=(x,n)=>((x%n)+n)%n, mix=(a,b,t)=>a+(b-a)*t
function sample(a:number[],time:number){let t=clamp(time*10,0,a.length-1),i=Math.floor(t);return mix(a[i],a[Math.min(i+1,a.length-1)],t-i)}
const len=[0],route=TRIPS.rail
for(let i=1;i<route.length;i++)len[i]=len[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1])
function rail(s:number):Point{
 s+=TRIPS.offset
 let a=0,k=len.length-1
 while(k>a+1){let j=(a+k)>>1;if(len[j]<s)a=j;else k=j}
 const f=(s-len[a])/(len[k]-len[a])
 return {x:mix(route[a][0],route[k][0],f),z:mix(route[a][1],route[k][1],f)}
}
function world(p:Pose,x:number,z:number):Point{return{x:p.x+x*cos(p.yaw)+z*sin(p.yaw),z:p.z-x*sin(p.yaw)+z*cos(p.yaw)}}
function local(p:Pose,v:Point){return world({x:0,z:0,yaw:-p.yaw},v.x-p.x,v.z-p.z)}
const streets=['Record','Market','Austin','Lamar','Poydras','Martin','Murphy','Field','Akard','Browder','Ervay','St. Paul','Harwood','Pearl'],avenues=['Main','Commerce','Jackson','Wood','Young']
Object.assign(avenues,{'-1':'Elm','-2':'Pacific'})
const extent={west:-91,east:1152,north:273,south:-338}
const col=x=>clamp(Math.round(x/88),-1,13),row=z=>clamp(Math.round(1-z/88),-2,4)
const closedCross=p=>(p.z<-88&&p.z>-264&&[5,6].includes(col(p.x)))||(col(p.x)===5&&p.z<0&&p.z>-88)||(p.z>176&&p.z<264&&[5,9].includes(col(p.x)))||(col(p.x)===5&&p.z>=88&&p.z<=176)||(col(p.x)===9&&p.z>=0&&p.z<=88)
function offsets(p){return [closedCross(p)?88:p.x-88*col(p.x),p.z-88*(1-row(p.z))]}
const streetAt=p=>col(p.x)===6&&p.z<0&&p.z>-88?'Kendall':col(p.x)===9&&p.z>44?'Stone':streets[col(p.x)]||'Houston'
function curb(p){
 if(p.x>364&&p.x<604&&p.z>-264&&p.z< -176)return Math.min(p.x-352,616-p.x,-p.z-176,p.z+264)
 if(p.x>364&&p.x<604&&p.z>-176&&p.z< -88)return Math.min(p.x-352,616-p.x,-p.z-88,p.z+176)
 if(p.x>364&&p.x<516&&p.z>-88&&p.z<0)return Math.min(p.x-352,528-p.x,-p.z,p.z+88)
 if(p.z>176&&p.z<264)for(let a of [352,704])if(p.x>a+12&&p.x<a+164)return Math.min(p.x-a,a+176-p.x,p.z-176,264-p.z)
 if(p.x>364&&p.x<516&&p.z>88&&p.z<176)return Math.min(p.x-352,528-p.x,p.z-88,176-p.z)
 if(p.x>716&&p.x<868&&p.z>0&&p.z<88)return Math.min(p.x-704,880-p.x,p.z,88-p.z)
 return Math.min(Math.abs(p.x-88*Math.round(p.x/88)),Math.abs(p.z-88*Math.round(p.z/88)))
}
function locationName(p){
 if(p.z< -187&&p.z> -253&&p.x> -77&&p.x< -11)return 'Ferris Plaza'
 if(p.z< -184&&p.z> -256&&p.x>431&&p.x<579){
  for(let j=1;j<PARCELS.marilla.length;j++){
   const [a,b]=PARCELS.marilla[j-1],[u,v]=PARCELS.marilla[j]
   if(p.x>=a&&p.x<=u&&Math.abs(p.z-mix(b,v,(p.x-a)/(u-a)))<3.4)return 'Marilla Street'
  }
 }
 if(p.z< -184&&p.z> -256&&Math.abs(p.x-1011)<3)return 'Park Avenue'
 if(p.z< -8&&p.z> -80){
  if(Math.abs(p.x-837)<4)return 'Lane Street'
  if(Math.abs(p.x-928)<4)return 'Prather Street'
 }
 if(p.x>813.6&&p.x<832&&p.z< -112&&p.z> -131)return 'Interurban concourse'
 if(p.x>809&&p.x<840&&p.z< -131&&p.z> -164)return 'Interurban yard'
 if(p.x>1097&&p.x<1103&&p.z>185&&p.z<255)return 'Olive Street'
 if(p.x>892&&p.x<948&&p.z>188&&p.z<252&&Math.abs(p.z-p.x+703)<8)return 'Live Oak Street'
 if(p.x>657.45&&p.x<663.24&&p.z>96&&p.z<168)return 'Exchange Place'
 const [x,z]=offsets(p),a=avenues[row(p.z)],b=streetAt(p)
 return Math.max(Math.abs(x),Math.abs(z))<20?a+' & '+b:(Math.abs(x)<Math.abs(z)?b:a)+' Street'
}
const platforms=TRIPS.stations,stops=platforms.map(v=>v.name)
const benches=platforms.map(p=>p.vertical?{x:-10.38,z:p.z+5.7,yaw:PI/2}:{x:p.x+5.7,z:p.z+1.83,yaw:PI})
benches.push({x:-20,z:-10.38,yaw:0},{x:10.38,z:28,yaw:-PI/2},{x:235,z:10.38,yaw:PI},{x:77.62,z:38,yaw:PI/2})
const nearest=(p:Point)=>platforms.reduce((n,q,j)=>dist(p,q)<dist(p,platforms[n])?j:n,0)
const service=[],CORNER=10,LAST=stops.length-1
let cycle=0
for(let j=0;j<2*LAST;j++){
 const dir=j<LAST?1:-1,i=dir>0?j:2*LAST-j,next=i+dir,leg=TRIPS.legs[Math.min(i,next)]
 const dwell=i===CORNER?22.5:i===3?21.4:i===1?24:i===0||i===LAST?25:15
 const duration=Math.round((dwell+leg.duration)*10)/10
 service.push({j,i,next,dir,dwell,at:cycle,duration,leg})
 cycle=Math.round((cycle+duration)*10)/10
}
// The reference clock shows car 620 at the old starting point at 4:20.
const originTime=58800-service[CORNER].at
const serviceTime=t=>mod(t-originTime,cycle)
function arrivalIn(i,t,dir=0){
 const at=serviceTime(t)
 return Math.min(...service.filter(q=>q.i===i&&(!dir||dir===q.dir)).map(q=>mod(q.at-at,cycle)))
}
function transit(t:number){
 const u=serviceTime(t)
 const ev=service.findLast(q=>q.at<=u)||service[0]
 const {i,dir,next,dwell,leg}=ev,sec=u-ev.at
 const progress=sample(leg.distance,sec-dwell)
 const s=clamp(platforms[i].s+dir*progress,0,TRIPS.span)
 const a=rail(s-4.44),b=rail(s+4.44)
 let door=clamp(Math.min(sec,dwell-sec)*1.35,0,1)
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(b.x-a.x,b.z-a.z),s,i,sec,door,
  dir,next,dwell,j:ev.j,waiting:sec<dwell,open:door>.92,left:Math.max(0,dwell-sec),eta:ev.duration-sec}
}
const phase=t=>clamp((t/3600-5.96)/1.15,0,1)*clamp((19-t/3600)/1.33,0,1)
const trafficPlan=[]
function carPose(tr,age){
 const u=sample(tr.axis?TRIPS.north:TRIPS.east,age*tr.factor)
 return tr.axis?{x:tr.cross+4.8,z:u,yaw:0,key:tr.key}:{x:u,z:tr.cross-4.8,yaw:PI/2,key:tr.key}
}
// Phase the two sets of SUMO through trips. Omit a whole trip if the railcar
// would enter its swept path. This is deterministic even when seeking backwards.
function prepareTraffic(){
 const sweep=Array.from({length:cycle*4},(_,i)=>transit(i/4))
 for(let axis=0;axis<2;axis++)for(let j=axis?0:-2;j<(axis?14:5);j++)for(let k=0;k<cycle/12;k++){
  if(axis&&(j===9||j===5||j===6))continue // No through movements from Browder to Stone.
  let path=axis?TRIPS.north:TRIPS.east,cross=axis?j*88:(1-j)*88
  let span=(path[path.length-1]-path[0])/8
  let tr={cross,axis,key:mod(j*3+k+axis,5),start:Math.round((12*k+cross/8-(axis?1.75:0))*4)/4,span,factor:(path.length-1)/10/span,night:!mod(k+j,3)}
  let conflict=false
  for(let s=0;s<span*4;s++){
   let a=sweep[mod(tr.start*4+s,sweep.length)],b=carPose(tr,s/4)
   if(Math.abs(a.x-b.x)>13||Math.abs(a.z-b.z)>13)continue
   let p=local(a,b)
   if(Math.abs(p.z)<11.6&&Math.abs(p.x)<5.35){conflict=true;break}
  }
  if(!conflict)trafficPlan.push(tr)
 }
}
prepareTraffic()
function automobiles(t){
 const cars=[],dark=phase(t)<.38
 for(let tr of trafficPlan){
   const age=mod(t-tr.start,cycle)
   if(age<tr.span&&(!dark||tr.night)){
    let p=carPose(tr,age)
    if(p.x< -100&&p.z< -195)continue
    cars.push(p)
   }
 }
 return cars
}
const gait=(key,s,t)=>{const id=mod(key+Math.floor(key/13),4);return {key,id,v:Math.floor(key/4)%6,anim:t*s/[1.54,1.43,1.48,1.36][id]+key*.317}}
const walks=[]
for(let x=-1;x<=13;x++)for(let z=-4;z<=3;z++){
 if((z===-2||z===-3)&&(x===5||x===6)||z===2&&(x===5||x===9)||x===9&&z===0||x===5&&Math.abs(z)===1)continue
 const triple=(z===-2||z===-3)&&x===4
 let long=z===2&&(x===4||x===8)||x===8&&z===0||x===4&&Math.abs(z)===1
 for(let j=0;j<(triple?27:long?20:9);j++){
 let k=walks.length
 walks.push({x:x*88+(triple?132:long?88:44),triple,long,z:z*88+44,k,speed:1.06+.048*(k%7),delay:(k*71)%271,r:34.52+.29*(j%3),dir:j%2?1:-1})
}}
function people(t){
 let out=[],dark=phase(t)<.45
 for(let w of walks){
  if(w.k%4&&dark)continue
  let {x,z,r,dir,k}=w
  let a=r+(w.triple?88:w.long?44:0),half=2*(r+a),u=mod(t*w.speed*dir+w.delay,half*2)
  let side=u<2*a?0:u<half?1:u<half+2*a?2:3
  let f=u%half
  let p={x:x+[f-a,a,a-f,-a][side],z:z+[-r,f-2*a-r,r,r+2*a-f][side],yaw:(1-side)*PI/2+(dir<0?PI:0),...gait(k,w.speed,t)}
  out.push(p)
 }
 // Cross at the north curb between sedan slots. Keep clear of the two
 // approaches where the track curves over a north crosswalk.
 for(let i=0;i<14;i++)for(let j=-2;j<5;j++){
   if((i===5||i===6)&&(j===3||j===4)||(!i&&j)||i===5&&(j===0||j===2)||i===9&&j===1||i===1&&j===1||dark&&(i+j)%3)continue
   let z=88*(1-j)+9.39,x=88*i+4.8
   let hit=i*11-1.75+(z-TRIPS.north[0])/8
   let a=mod(t-hit+6+12*(i+j),48)
   let u=a<12?a:a<36?24-a:a-48
   out.push({x:x+u*1.43,z,yaw:a<12||a>=36?PI/2:-PI/2,...gait(1500+i*7+j,1.43,t)})
 }
 for(let i=0;i<=LAST;i++){
   let p=platforms[i],side=p.vertical
   if(dark&&i%2)continue
   out.push({x:p.x+(side?-.53:-1.73),z:p.z+(side?-1.73:.49),yaw:(side?PI/2:PI)+.32*sin(t*.39+i),...gait(2000+i,1,t),idle:true})
 }
 return out
}
