// Re-station centre lines after survey projection. Metric profiles are shared by rigid
// bodies, rail heads and pole shoes. The operating clock stays in the old reference frame.
const fleetProfiles=new Map()
function fleetProfile(index){
 if(fleetProfiles.has(index))return fleetProfiles.get(index)
 let path
 if(index<0){
  const end=TRIPS.span+119
  path=[{...rail(-80),s:-80},...len.map((l,j)=>({x:route[j][0],z:route[j][1],s:l-TRIPS.offset})).filter(p=>p.s> -80&&p.s<end),{...rail(end),s:end}]
 }else path=localRoutes[index].points
 const p=[]
 function add(x,z,ref){
  const m=metres({x,z}),a=p[p.length-1],s=a?a.s+Math.hypot(a.x-m.x,a.z-m.z):0
  p.push({...m,s,ref,lx:x,lz:z})
 }
 add(path[0].x,path[0].z,path[0].s)
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],n=Math.ceil((b.s-a.s)/4)
  for(let k=1;k<=n;k++)add(mix(a.x,b.x,k/n),mix(a.z,b.z,k/n),mix(a.s,b.s,k/n))
 }
 for(let j=0;j<p.length;j++){
  const a=p[Math.max(0,j-1)],b=p[Math.min(p.length-1,j+1)]
  p[j].yaw=Math.atan2(b.x-a.x,b.z-a.z)
 }
 fleetProfiles.set(index,p)
 return p
}
function fleetStation(p,t){
 let lo=0,hi=p.length-1
 while(hi>lo+1){const mid=(hi+lo)>>1;if(p[mid].ref<t)lo=mid;else hi=mid}
 return mix(p[lo].s,p[hi].s,(t-p[lo].ref)/(p[hi].ref-p[lo].ref))
}
function articulatedM(v){
 const p=fleetProfile(v.kind?v.route:-1),s=fleetStation(p,v.s),h=v.kind?localRoutes[v.route].truck:4.44
 let d=h,a,b
 for(let k=0;k<5;k++){
  a=localAlong(p,s-d);b=localAlong(p,s+d)
  const c=Math.hypot(b.x-a.x,b.z-a.z)
  if(Math.abs(c-2*h)<.00002)break
  d*=2*h/c
 }
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(b.x-a.x,b.z-a.z),front:b,rear:a}
}
function drawFixed(g,p,q,tram){
 const {railCenters,headGap,wire}=LOCAL_DATA
 function at(a,offset,y){
  const xy=fromMetres(world(a,offset,0))
  return [xy.x,y,xy.z]
 }
 function strip(x,w,y,c){
  g.quad([at(p,x-w/2,y),at(q,x-w/2,y),at(q,x+w/2,y),at(p,x+w/2,y)],c)
 }
 if(tram)for(const x of [-railCenters/2,railCenters/2]){
  strip(x,.171,.009,'373735')
  strip(x,.0649,.014,'e1cfad')
 }
 for(const x of tram?[0]:[-headGap/2,headGap/2]){
  g.cable(at(p,x-.02,wire-.019),at(q,x-.02,wire-.019),.043,ink)
 }
}
function drawReferenceRails(g){
 g.set()
 const p=fleetProfile(-1)
 for(let j=1;j<p.length;j++)drawFixed(g,p[j-1],p[j],true)
}
// Tangents are split where track ownership changes. Curves share the same samples as motion.
function localWires(g){
 const drawn=new Set(),runs=new Map()
 g.set()
 function draw(a,b,tram){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/4)
  let start=a.ref!==undefined?a:metres(a)
  for(let j=1;j<=n;j++){
   const end=b.ref!==undefined?b:metres({x:mix(a.x,b.x,j/n),z:mix(a.z,b.z,j/n)})
   const yaw=Math.atan2(end.x-start.x,end.z-start.z)
   drawFixed(g,{yaw,...start},{yaw,...end},tram)
   start=end
  }
 }
 function mark(a,b,tram,prior){
  const h=Math.abs(a.z-b.z)<.0001,t=h?'x':'z',f=h?'z':'x',c=a[f]
  const key=(tram?'r':'c')+t+c.toFixed(2),u=Math.min(a[t],b[t]),v=Math.max(a[t],b[t])
  const parts=runs.get(key)||[]
  let rest=[[u,v]]
  for(const [s,e] of parts){
   const next=[]
   for(const [p,q] of rest)if(q<=s||p>=e)next.push([p,q]);else{
    if(p<s)next.push([p,s])
    if(q>e)next.push([e,q])
   }
   rest=next
  }
  if(!prior)for(const [p,q] of rest)if(q-p>.001)draw({[t]:p,[f]:c},{[t]:q,[f]:c},tram)
  runs.set(key,[...parts,...rest])
 }
 // The original 620 spline owns its entire western curve and both long approaches.
 mark({x:101.9,z:90.1},rail(-80),true,true)
 mark({x:13.9,z:2.1},{x:69.9,z:2.1},true,true)
 mark({x:-2.1,z:-13.9},rail(TRIPS.span+119),true,true)
 for(const r of localRoutes){
  if(r.kind==='bus')continue
  const tram=r.kind==='tram'
  for(let j=1;j<r.points.length;j++){
   const a=r.points[j-1],b=r.points[j]
   if(!b.curve){mark(a,b,tram,false);continue}
   if(tram&&b.x<14&&b.z<2.101&&b.z> -14&&a.x>b.x)continue
   const key=[a.x,a.z,b.x,b.z].map(n=>n.toFixed(2)).join()
   if(drawn.has(key))continue
   drawn.add(key)
   const mp=fleetProfile(r.index)
   const ix=mp.findIndex(p=>Math.abs(p.ref-b.s)<.0001)
   drawFixed(g,mp[ix-1],mp[ix],tram)
  }
 }
 g.set()
 // Additional span wires use existing curbside standards. Main and Commerce have existing spans.
 for(const p of lampSites){
  if(!p.axis||p.s!==1)continue
  const x=Math.round(p.x/88)
  if(!(x===2&&p.z>0&&p.z<88||x===3||[11,12].includes(x)&&p.z>=176))continue
  g.cable([p.x,5.79,p.z],[p.x-16.68,5.79,p.z],.028,ink)
 }
 const stations=[]
 for(const r of localRoutes)for(const q of r.stops){
  const group=stations.find(u=>u.q.name===q.name&&Math.hypot(u.q.sideX-q.sideX,u.q.sideZ-q.sideZ)<6)
  if(group)group.lines.push(r.line)
  else stations.push({q,lines:[r.line],kind:r.kind})
 }
 for(const {q,lines,kind} of stations){
  const rail=kind==='tram',shade=rail?'802f21':kind==='trolley'?'1c5947':'2d4f60'
  g.set(q.sideX,q.sideZ,q.yaw)
  let z=-2.8
  for(const offset of [-2.8,-1.9,-3.8,2.7,-5.1]){
   const p=world(g.origin,-.72,offset)
   if(lampSites.every(l=>Math.hypot(p.x-l.x,p.z-l.z)>.75)&&platforms.every(l=>Math.hypot(p.x-l.x,p.z-l.z)>2.6)){z=offset;break}
  }
  g.pole(-.72,.15,z,.045,2.67,ink,6)
  g.block(-.72,2.61,z,.79,.63,.092,cream)
  const p=world(g.origin,-.72,z)
  for(const face of [0,PI]){
   g.set(p.x,p.z,q.yaw+face)
   g.sign(0,2.75,-.048,.736,.26,rail?'CAR STOP':'BUS STOP',cream,shade,'bold 76px Arial')
   g.sign(0,2.465,-.048,.72,.24,lines.join('  '),shade,cream,'bold 76px Arial')
  }
 }
 // D153 and D154 describe two rows of safety-zone discs near Elm and St. Paul.
 // Centers provisional. Paint only: no raised island in the car/coach envelope.
 g.set(929,176-3.61,PI/2)
 for(const side of [0,-1.47])for(let k=-7;k<=7;k++)g.tile(side,k*.96,.16,.205,.021,'ebd8a4')
 g.set()
}
function localWireContact(v,offset){
 const p=fleetProfile(v.kind?v.route:-1),s=fleetStation(p,v.s)-(v.kind?(v.kind==='tram'?5.12:5.46):6.46)
 return world(localAlong(p,s),offset,0)
}
function drawLocalPoles(g,vehicles,train){
 g.set()
 function connect(v){
  if(v.kind==='bus')return
  const ref=!v.kind,tram=ref||v.kind==='tram',gap=LOCAL_DATA.headGap*.5,pose=articulatedM(v)
  for(const side of tram?[0]:[-gap,gap]){
   const a=world(pose,side,ref?-1.85:tram?-1.05:-.93),b=localWireContact(v,side)
   const y=ref?3.51:tram?3.76:3.34
   g.cable([a.x,y,a.z],[b.x,LOCAL_DATA.wire-.055,b.z],.062,ink)
   g.block(b.x,LOCAL_DATA.wire-.045,b.z,.144,.11,.144,'392e21')
  }
 }
 for(const v of vehicles)connect(v)
 if(train)connect(train)
}
// Dynamic models are authored in metres, +Z forward, +X towards the passenger's door.
// One mesh per route and door state. The lookup number is a route key, never a fleet serial.
function drawLocalVehicle(g,v){
 const r=localRoutes[v.route],rail=r.kind==='tram',electric=r.kind==='trolley',
  side=1.21,h=r.half,door=r.door,truck=r.truck,roof=rail?3.29:3.07
 const paint=rail?'9d3425':electric?'265d51':'354d61',stripe=rail?'e9b557':electric?'ecbd62':'bb5237',
  ivory='eedcb4',rubber='202528',metal='a69b85',oak='83573a',trim='503d30',inside='d8bc8b'
 g.set()
 g.block(0,.53,0,1.81,.27,2*h-.87,'282929')
 g.block(0,.842,0,2.37,.156,2*h-.26,trim)
 g.block(-.24,.932,0,.48,.015,2*h-1.14,'755d47')
 // Rimmed wheel faces, hubs, spring packs, skirts.
 const wheel=(x,z,rad,y,shade)=>{
  let f=(i,t)=>[t,y+rad*cos(PI*i/6),z+rad*sin(PI*i/6)]
  for(let i=0;i<12;i++){
   g.quad([[x,y,z],f(i,x),f(i+1,x),[x,y,z]],shade,.95+.045*sin(i))
   if(rad>.3)g.quad([f(i,x),f(i,x-.15*Math.sign(x)),f(i+1,x-.15*Math.sign(x)),f(i+1,x)],shade,.8)
  }
 }
 for(const s of [-1,1]){
  for(const j of [-1,1]){
   if(rail){
    g.block(s*.815,.46,j*truck,.185,.43,2.23,rubber)
    g.block(s*.931,.432,j*truck,.06,.135,1.92,metal)
   }
   for(const d of rail?[-.73,.73]:[0]){
    const x=s*(rail?.823:1.176),z=j*truck+d,rad=rail?.365:.421
    wheel(x,z,rad,rad+.016,rubber)
    wheel(x+s*.011,z,rad*.56,rad+.016,metal)
    wheel(x+s*.024,z,rad*.32,rad+.016,paint)
   }
  }
  // Sides in two long sheets around an actual open entrance.
  const wall=(a,b)=>{
   if(b<=a)return
   const z=(a+b)/2,l=b-a
   g.block(s*1.15,1.16,z,.101,.68,l,paint)
   if(rail)g.block(s*1.146,.733,z,.095,.192,l,paint)
   g.block(s*1.16,1.48,z,.099,.076,l,stripe)
   g.block(s*1.148,1.567,z,.116,.106,l,ivory)
   g.block(s*1.172,roof-.238,z,.064,.343,l,ivory)
   g.block(s*1.17,roof-.083,z,.073,.072,l,paint)
   const n=Math.max(1,Math.round(l/(rail?.869:1.037)))
   for(let j=0;j<=n;j++)g.block(s*1.157,(roof+1.197)/2,a+l*j/n,.096,roof-1.941,.084,ivory)
   g.block(s*1.154,roof-.637,z,.077,.044,l,metal)
   if(rail)g.block(s*1.154,roof-.715,z,.075,.045,l,oak)
   else g.block(s*1.16,1.013,z,.09,.06,l,metal)
  }
  if(s===1){wall(-h+.254,door-.55);wall(door+.55,h-.251)}
  else wall(-h+.254,h-.251)
  // Bevelled corners, windscreen framing, recessed marker lights and bumper.
  g.block(0,1.157,s*(h-.093),2.028,.72,.143,paint)
  g.block(0,1.511,s*(h-.094),2.041,.088,.149,stripe)
  g.block(0,roof-.259,s*(h-.093),2.021,.462,.136,ivory)
  g.block(0,(roof+1.04)*.5,s*(h-.096),.06,roof-1.96,.091,metal)
  g.block(0,.67,s*(h-.067),2.199,.143,.124,metal)
  for(const a of [1,-1]){
   g.block(a*.973,(roof+1.43)*.5,s*(h-.1),.123,roof-1.568,.132,ivory)
   g.block(a*.816,1.102,s*(h-.021),.207,.21,.069,metal)
   g.block(a*.816,1.102,s*h,.165,.166,.06,s>0?'fff6bd':'bd3524')
   g.block(a*.77,roof-.148,s*(h-.015),.108,.088,.048,s>0?gold:rust)
   for(const [lo,hi,col] of [[rail?.636:.82,1.45,paint],[1.45,1.545,stripe],[1.545,roof-.068,ivory]]){
    g.quad([[a*.973,lo,s*(h-.02)],[a*1.201,lo,s*(h-.265)],[a*1.201,hi,s*(h-.265)],[a*.973,hi,s*(h-.02)]],col,.91)
   }
  }
  g.set(0,0,s===1?PI:0)
  g.sign(0,roof-.258,-h-.008,1.691,.365,r.line+'  '+r.destination.toUpperCase(),cream,'151e20','bold 75px Arial')
  g.set(0,0,-PI/2*s)
  g.sign(0,1.19,-1.203,3.151,.239,'DALLAS  RAILWAY  &  TERMINAL',ivory,paint,'bold 65px Georgia')
  g.sign(s*1.91,roof-.238,-1.211,1.846,.285,r.line+'  '+r.destination.toUpperCase(),cream,'151e20','bold 75px Arial')
  g.set()
 }
 for(const s of [-1,1]){
  g.block(1.15,1.781,door+s*.541,.117,2.276,.082,ivory)
  g.pole(1.025,.461,door+s*.50,.023,1.52,metal,6)
 }
 for(let i=0;i<3;i++)g.block(1.143-.138*i,.278+i*.242,door,.22,.075,1,metal)
 if(!v.open)for(const j of [-1,1]){
  g.block(1.171,1.608,door+j*.26,.056,2.46,.496,trim)
  g.block(1.204,2.134,door+j*.258,.009,1.167,.366,'35434b')
  g.block(1.205,.954,door+j*.258,.008,.853,.353,paint)
 }
 g.block(0,roof-.028,0,2.36,.099,2*h-.18,inside)
 g.block(0,roof+.045,0,2.42,.118,2*h-.32,rail?'8f8f83':'a9a28e')
 g.block(0,roof+.154,0,2.094,.134,2*h-.685,rail?'7c7d74':'bbb6a4')
 if(rail){
  g.block(0,roof+.277,0,1.15,.159,2*h-1.62,'494339')
  g.block(0,roof+.354,0,1.392,.104,2*h-1.5,metal)
  for(let j=-5;j<=5;j++)g.block(0,roof+.274,j*.868,1.169,.12,.093,ivory)
 }else for(let j=-1;j<=1;j++)g.block(0,roof+.23,j*2,.68,.092,.64,metal)
 if(rail||electric)g.block(0,rail?3.73:3.315,rail?-1.05:-.93,.874,.096,.506,ink)
 for(let j=-1;j<=1;j++)g.block(0,roof-.104,j*2.52,.312,.06,.67,'fff0b3')
 const seat=(x,z)=>{
  g.block(x,1.131,z,.117,.416,.198,metal)
  g.block(x,1.335,z,.805,.123,.493,'755035')
  g.block(x,1.573,z-.232,.803,.507,.081,rail?oak:'614131')
  g.block(x,1.835,z-.24,.782,.034,.056,metal)
 }
 for(let i=rail?-3:-2;i<=(rail?6:5);i++)for(const s of [-1,1])seat(s*.72,-1.9+i*.888)
 g.block(-.589,1.361,h-.553,.87,.214,.383,trim)
 g.block(-.63,1.494,h-.62,.45,.051,.235,metal)
 g.block(-.57,1.934,h-1,.391,.642,.272,'414a51')
 g.block(-.57,2.361,h-1,.247,.295,.224,'b98059')
 g.block(-.57,2.496,h-1,.306,.097,.329,'2b373b')
 g.block(.31,1.462,door,.19,.372,.235,metal)
 if(!rail)for(let j=-2;j<=2;j++)g.block(0,1.124+j*.087,-h-.007,1.199,.038,.031,metal)
 g.set()
}
