// Deterministic short trips. Historic destinations are tied to their surveyed
// block. Exact sidewalk entrances, travel choices and demand are illustrative.
let journeyMap=null, journeyClock=-1, journeyPlans=[]
function journeyBlock(map,p){
 let i=Math.floor(p.x/88),j=Math.floor(p.z/88),wide=1
 if((j===-2||j===-3)&&i>=4&&i<7){wide=3;i=4}
 else if((j===2||j===0)&&[8,9].includes(i)){i=8;wide=2}
 else if((j===2||j===1||j===-1)&&[4,5].includes(i)){i=4;wide=2}
 const id=i+20*(j+5)
 if(!map.blocks.has(id)){
  const x=i*88+9.68,z=j*88+9.68,w=wide*88-19.36,h=68.64
  map.blocks.set(id,{id,x,z,w,h,len:2*w+2*h,sites:[],stops:[]})
 }
 return map.blocks.get(id)
}
function journeyMark(b,p){
 const x=clamp(p.x-b.x,0,b.w),z=clamp(p.z-b.z,0,b.h),r=[z,b.w-x,b.h-z,x]
 const i=r.indexOf(Math.min(...r))
 return [x,b.w+z,2*b.w+b.h-x,b.len-z][i]
}
function journeyPoint(b,s,lane=0){
 const {w,h}=b,a=mod(s,b.len)
 const x=a<w?a:a<w+h?w:a<w+w+h?w+w+h-a:0
 const z=a<w?0:a<w+h?a-w:a<w+w+h?h:b.len-a
 return {x:b.x+x+lane*(1-2*x/w),z:b.z+z+lane*(1-2*z/h)}
}
function journeyDelta(b,a,c){return mod(c-a+b.len/2,b.len)-b.len/2}
function makeJourneyMap(){
 const map={blocks:new Map(),stops:[],sites:[]}
 // Block-facing points are curb references, never claims about an exact door.
 for(const [name,kind,x,z] of [
  ['Old Red','office',-32,78],['County offices','office',-58,98],['Sanger Brothers','shop',203,98],
  ['Greyhound','terminal',227,-10],['Kahn','office',303,98],['Main retail','shop',374,98],
  ['Hospitality','hotel',367,78],['Main storefronts','shop',493,98],['Rio Grande National','office',463,78],
  ['Southland Hotel','hotel',554,78],['Republic National','office',643,98],['First National','office',679,98],
  ['Adolphus','hotel',674,10],['Hotel arcade','shop',659,78],['Baker Hotel','hotel',730,-10],
  ['Magnolia','office',736,10],['Dallas National','office',781,78],['Neiman Marcus','shop',848,78],
  ['Kirby','office',733,98],['Wilson','office',853,98],['Mercantile','office',910,78],
  ['Titche-Goettinger','shop',997,98],['Cokesbury','shop',993,78],['City Hall','office',1066,38],
  ['Western Union','office',1118,78],['Palace Theatre','film',835,186],['Theatre Row','film',1008,186],
  ['Campbell Hotel','hotel',1088,166],['Santa Fe No. 1','industry',484,-10],
  ['Santa Fe No. 2','industry',481,-98],['Santa Fe No. 4','industry',518,-254],
  ['Interurban','terminal',818,-98],['Southwestern Bell','office',714,-127],
  ['DP&L','office',813,-78],['Carnegie Library','office',1039,-10],
  ['Electric Express','industry',34,-254],['Ferris Plaza','park',-37,-186],
  ['First Presbyterian','church',1035,-186],['South Ervay','office',896,-10]
 ] as any){
  const b=journeyBlock(map,{x,z}),s=journeyMark(b,{x,z})
  const site={name,kind,x,z,b,s}
  b.sites.push(site);map.sites.push(site)
 }
 function add(pose,door,width,dwell,line,route,index,final,at=0){
  const horiz=Math.abs(sin(pose.yaw))>.5
  const offset=horiz?pose.z-88*Math.round(pose.z/88):pose.x-88*Math.round(pose.x/88)
  const lift=9.25-offset*(horiz?-sin(pose.yaw):cos(pose.yaw))
  const p=world(pose,lift,door),b=journeyBlock(map,p),s=journeyMark(b,p)
  const tip=fromMetres(world(poseM(route?{...pose,kind:route.kind,route:route.index}:pose),width/2+.39,door))
  const edge=journeyPoint(b,s)
  const m=metres(edge),u=metres(tip),gap=Math.hypot(m.x-u.x,m.z-u.z)
  const stop={...p,tip,edge,gap,b,s,yaw:pose.yaw,dwell,line,route,index,final,at,id:map.stops.length}
  b.stops.push(stop);map.stops.push(stop)
 }
 for(const r of localRoutes)for(const [j,q] of r.stops.entries())
  add(q,r.door,r.width,q.dwell,r.line,r,j,j===r.stops.length-1,q.arrival)
 for(const ev of service){
  const p=transit(originTime+ev.at+.01)
  add(p,5.7,2.58,ev.dwell,'620',null,ev.j,false,ev.at)
 }
 return map
}
// A shortest walk never takes a diagonal through the block. Reference coordinates
// are converted to street metres on each leg, including turns around corners.
function journeyPath(b,a,c,lane){
 const d=journeyDelta(b,a,c),from=journeyPoint(b,a,lane)
 let prev=metres(from),last=from,len=0
 const edges=[]
 function add(s){
  const next=journeyPoint(b,s,lane),q=metres(next),l=Math.hypot(q.x-prev.x,q.z-prev.z)
  if(l>.001)edges.push({a:last,b:next,at:len,l})
  len+=l;prev=q;last=next
 }
 const steps=[0,b.w,b.w+b.h,b.w*2+b.h].map(s=>journeyDelta(b,a,s))
  .filter(x=>x*d>0&&Math.abs(x)<Math.abs(d)).sort((x,y)=>Math.abs(x)-Math.abs(y))
 for(const t of steps)add(a+t)
 add(c)
 return {from,to:last,len,edges}
}
function journeyLeg(a,b,t){
 return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),yaw:Math.atan2(b.x-a.x,b.z-a.z)}
}
function onJourney(path,length){
 for(const e of path.edges)if(length<=e.at+e.l)return journeyLeg(e.a,e.b,clamp((length-e.at)/e.l,0,1))
 return {...path.to,yaw:0}
}
function journeyWeight(kind,P){
 switch(kind){
  case 'office':return .026+.55*P.office+.62*P.commute+.38*P.lunch
  case 'shop':return P.shopping+.04
  case 'film':return P.cinema+.12*P.screen
  case 'park':return P.park+.03
  case 'hotel':return .18+P.stays+.28*P.meals
  case 'industry':return P.shipping+.45*P.factory+.035
  case 'church':return P.faith+.013
  case 'terminal':return .22+.26*(P.trips.train+P.trips.coach+P.trips.interurban)
 }
 return .1
}
function journeyTarget(b,s,k,P){
 let best=null,score=-1
 for(const site of b.sites){
  const d=Math.abs(journeyDelta(b,s,site.s))
  if(d<5||d>82)continue
  const f=journeyWeight(site.kind,P)*(.4+hash01(k+site.x*71))
  if(f>score){score=f;best=site}
 }
 if(best&&score>.15)return best
 const name=P.shopping>.5?'Shop entrance':P.lunch>.28?'Lunch counter':P.stays>.47?'Lodging':'Building entrance'
 return {name,s:s+(k%2?1:-1)*(13+hash01(k)*32)}
}
function journeyCalls(q,day,lo,hi,fn){
 if(!q.route){
  const base=originTime+q.at
  for(let t=base+Math.ceil((lo-base)/cycle)*cycle;t<=hi;t+=cycle)fn(t)
 }else for(let shift=lo-q.at<0?-1:0;shift<=(hi-q.at>=86400?1:0);shift++){
  const starts=localStarts(localDay(day,shift),q.route),offset=q.at+shift*86400
  for(let i=localSearch(starts,lo-offset-.001);i<starts.length&&starts[i]+offset<=hi;i++)fn(starts[i]+offset)
 }
}
// Build the local window only. No dependency on the camera, random seed or
// previous frame, and no accumulating a day's worth of pedestrian paths.
function planJourneys(sec,day){
 const lo=30*Math.floor(sec/30),hi=lo+30,active=[]
 for(const q of journeyMap.stops){
  const roster=new Map()
  journeyCalls(q,day,lo-156,hi+176,arrival=>{
   const cacheKey=day+'@'+arrival
   if(q.recent?.has(cacheKey)){roster.set(cacheKey,q.recent.get(cacheKey));return}
   const plans=[]
   roster.set(cacheKey,plans)
   const at=mod(arrival,86400),d=localDay(day,Math.floor(arrival/86400))
   const D=weekendDemand(at,d,q.x,q.z),P=weekendProfile(at,d)
   const base=200000+q.id*10000000+Math.round(at*10)*8
   const busy=D.walk*.73+.27*localFlow(at,d)
   const eager=q.route?hash01(base+5)<.27+busy:true
   const offN=eager?1+(busy>.51&&hash01(base+17)<.61?1:0):0
   const onN=q.final?0:eager?1+(busy>.34?1:0)+(busy>.61?1:0):hash01(base+7)<.46?1:0
   if(!onN&&!offN)return
   for(let j=0;j<offN+onN;j++){
    const board=j>=offN,n=board?j-offN:j,key=base+j,speed=1.12+.39*hash01(key+841)
    const lane=board?.43:-.36,stopS=q.s+(board?1.02+n*.84:-.55)
    const crossing=Math.min(5.55,Math.max(1.89,q.gap/1.43))
    const cross=arrival+(board?Math.min(q.dwell-crossing-.85,Math.max(2,1.78+crossing+(offN-1)*.87))+n*.84:.86+n*.92)
    const end=cross+crossing
    if(end>arrival+q.dwell-.25)continue
    const target=journeyTarget(q.b,q.s,key,P)
    const link='Line '+q.line,wait=board?10+hash01(key+233)*62:0
    let walk0=0,walk1=0,path,transfer=null,origin=board?target.name:link,dest=board?link:target.name
    // One actual compatible preceding trip on the same curb or round a
    // corner can supply a transfer. Never synthesize a guaranteed connection.
    if(board&&n===0&&q.route&&hash01(key+93)<.64){
     for(const source of q.b.stops){
      if(transfer||source.line===q.line||Math.abs(journeyDelta(q.b,q.s,source.s))>60)continue
      journeyCalls(source,day,arrival-145,arrival-27,t=>{
       const way=journeyPath(q.b,source.s,stopS,lane)
       const leave=t+3.03,clear=leave+clamp(source.gap/1.48,2,5.2)
       if(clear+way.len/speed>cross-5)return
       transfer={source,leave,clear}
       origin='Line '+source.line
       path=way
      })
     }
    }
    if(!transfer)path=journeyPath(q.b,board?target.s:stopS,board?stopS:target.s,lane)
    if(board){walk0=transfer?transfer.clear:cross-wait-path.len/speed;walk1=walk0+path.len/speed}
    else{walk0=end;walk1=end+path.len/speed}
    const first=transfer?transfer.leave:board?walk0:cross,last=board?end:walk1
    plans.push({first,last,walk0,walk1,path,cross,end,q,arrival,speed,key,board,transfer,origin,dest})
   }
  })
  q.recent=roster
  for(const group of roster.values())for(const plan of group)if(plan.first<=hi&&plan.last>=lo)active.push(plan)
 }
 return active
}

// Walk between parked vehicles and real sites in the same block. Arrival
// and return are keyed to the bay's parking clock, not independent loops.
function journeyParking(sec,day,offer){
 for(const car of traffic)if(car.parked&&car.bayKey){
  const age=car.parkedAge,left=car.parkedDuration-age,into=age<left
  const t=(into?age:left)-7.4
  if(t<0||t>93)continue
  const key=2600000000+car.bayKey,loading=car.key===6
  const b=journeyBlock(journeyMap,car)
  const start=journeyMark(b,car)
  // Pick once by bay. A minute changing while walking cannot reroute a shopper.
  const target=b.sites.find(v=>Math.abs(journeyDelta(b,start,v.s))>6&&Math.abs(journeyDelta(b,start,v.s))<56)||
   {name:loading?'Delivery entrance':'Building entrance',s:start+(key%2?1:-1)*(13+hash01(key)*32)}
  const speed=loading?1.14:1.14+.36*hash01(key+98)
  const travel=journeyPath(b,start,target.s,.26)
  if(t>travel.len/speed)continue
  const pose=onJourney(travel,t*speed)
  if(!into)pose.yaw+=Math.PI
  const label=loading?'Delivery truck':car.key===5?'Taxi':'Parked automobile'
  offer({...pose,...gait(key,speed,sec),idle:false,origin:into?label:target.name,dest:into?target.name:label,activity:loading?'delivery':'parking'})
 }
}
// An office lunch, an errand from the hotel, a shopper returning to the
// restaurant or a churchgoer arriving from a corner. Each walk has two ends.
function journeyVisits(sec,day,offer){
 const P=weekendProfile(sec,day),A=journeyMap.sites
 for(let j=0;j<A.length;j++){
  const site=A[j],b=site.b,w=journeyWeight(site.kind,P)
  if(w<.072)continue
  const companions=site.kind==='shop'||site.kind==='film'||site.kind==='church'
  const rate=companions?7:site.kind==='office'?5:4
  for(let i=0;i<rate;i++){
    const key=2700000000+100*j+i*3
    const t=mod(sec+hash01(key+7)*104,104)
    if(t>87||hash01(key+191)>w)continue
    const into=i%2===0,duo=companions&&hash01(key+71)<.47
    const span=(i%3?1:-1)*(13+hash01(key+177)*38)
    const other=site.s+span
    const speed=1.1+hash01(key+157)*.35
    const label=site.kind==='office'&&P.lunch>.23?'Lunch counter':site.kind==='hotel'?'Hotel taxi stand':site.kind==='industry'?'Loading entrance':'Street corner'
    for(let m=0;m<=(duo?1:0);m++){
     const path=journeyPath(b,into?other:site.s,into?site.s:other,(into?1:-1)*.52+(m?-.89:0))
     const at=t-.62*m
     if(at<0||at>path.len/speed)continue
     const p=onJourney(path,at*speed)
     offer({...p,...gait(key+m,speed,sec),idle:false,origin:into?label:site.name,dest:into?site.name:label,activity:site.kind})
    }
  }
 }
}
function streetJourneys(sec,dayIndex,offer){
 if(!journeyMap)journeyMap=makeJourneyMap()
 const stamp=dayIndex*2880+Math.floor(sec/30)
 if(journeyClock!==stamp){
   journeyClock=stamp
   journeyPlans=planJourneys(sec,dayIndex)
 }
 function open(q){
  return q.route?services.some(v=>v.route===q.route.index&&v.stop===q.index&&v.open):train.j===q.index&&train.open
 }
 for(const r of journeyPlans){
   if(sec<r.first||sec>=r.last)continue
   const {q,path,board,transfer,cross,end,walk0,walk1,speed,key,origin,dest}=r
   let pos,idle=false,activity='walking'
   if(transfer&&sec<walk0){
     if(!open(transfer.source))continue
     pos=journeyLeg(transfer.source.tip,path.from,(sec-r.first)/(walk0-r.first))
     activity='alighting'
   }else if(sec>=cross&&sec<end){
     if(!open(q))continue
     pos=board?journeyLeg(path.to,q.tip,(sec-cross)/(end-cross)):journeyLeg(q.tip,path.from,(sec-cross)/(end-cross))
     activity=board?'boarding':'alighting'
   }else if(sec>=walk0&&sec<walk1){
     pos=onJourney(path,(sec-walk0)*speed)
     activity=transfer?'transfer':board?'approach':'onward'
   }else if(board&&sec<cross){
     pos={...path.to,yaw:q.yaw-1.21}
     activity='queue';idle=true
   }else continue
   offer({...pos,...gait(key,speed,sec),idle,origin,dest,activity})
 }
 journeyParking(sec,dayIndex,offer)
 journeyVisits(sec,dayIndex,offer)
}
