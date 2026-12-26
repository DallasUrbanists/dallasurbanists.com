// Animated Poly Molly figures. The same articulated vertex stream drives both renderers.
// A pose is 25 affine skin matrices. Positions are shared even at flat-shaded seams.
function readCast(){
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const signed=s=>new Int16Array(bytes(s).buffer)
 return PEOPLE.map(g=>{
  const clips={}
  for(const [name,[duration,n,raw]] of Object.entries(g.clips) as any){
   clips[name]={duration,n,mat:signed(raw)}
  }
  return {name:g.name,pos:Float32Array.from(signed(g.xyz),v=>v/8192),jw:bytes(g.jw),
    index:new Uint16Array(bytes(g.index).buffer),colors:bytes(g.color),tone:bytes(g.tone),palette:g.palette,clips}
 })
}
const cast=readCast()
// Each group replaces a fabric's highlights, middle tones and dark folds together.
// Jackets, dresses, millinery and accessories can be edited without a model rebuild.
const tailoring=[
 [[17,15,14,11],[19,18,12],[8,7,5],[24],[16,13],[6,4]],
 [[9,8,6,4],[16,14,11],[18,13,12],[17],[2],[10]],
 [[12,11,9,6],[8,5,2],[18,15,14],[20],[10],[7,4]],
 [[10,8,6,3,2],[12,9,7,5],[16,15,13,11],[20],[19,18],[14]],
 [[6,5,4,3],[12,11,10],[],[13],[8,7],[]],
 [[13,12,11,6],[7,5,3],[14],[22],[19,16],[]]
]
// wool / second fabric / accent / complexion / hair / hosiery or trousers
const colorways=[
 ['47536a 79614b 9c392f e7b28c 493129 303747','785341 4f3b30 234750 9b6041 30241d 483e37','333b40 354146 96652c c5855e 201c19 383f41','94826a 695442 6d2931 edc3a6 795138 675244','435a52 504238 9e4a28 72452d 211b19 303938','5e4b56 393031 355462 e1ab84 9b8e7c 4a3a41'],
 ['204960 254157 a63039 7d4a32 281c1d 593e37','933e30 543138 d5a451 e8b48e 643829 634536','317875 364947 9a4634 a76847 28211b 4f4035','987245 464358 36485e f5ceac 42352b 75533d','743943 5b3038 2b3b42 cd865f 261d1d 54322a','365274 3b4757 ce975b 5f3e2b 211919 3a2826'],
 ['795438 524336 9b3726 e4ac80 3b2a20 413c38','44556a 393e46 975f23 774227 231c19 423b30','596349 45442f 70333b cb8250 2c2219 423426','6b4e47 312b28 285350 996344 28201d 3b3835','544635 493129 973e25 f1c7a1 674838 454a4a','814c37 54423b 385365 9e623e 39241e 49443d'],
 ['8a4041 463948 bb854b e5af8c b3a08c 6c462d','506255 95805e 593933 976649 948677 40312a','4c5571 734451 b49c7f d19065 c8bdb1 57463e','ab7441 513537 853738 6e432f b5aa9d 32261f','586d74 344552 b45d45 f5cfab cfc1ab 7b6350','4e756d 493b32 754533 b77f56 807971 473930'],
 ['2b716e f4e5c9 000000 d6956e 5d3325 000000'],
 ['263a53 223147 c79748 dfa47f 9e9686 000000']
]
function dress(g,id,variant){
 let fabric=colorways[id][variant%colorways[id].length].split(' ').map(rgb)
 let pal=g.palette.map(rgb)
 tailoring[id].forEach((indices,j)=>{
  indices.forEach((k,r)=>pal[k]=fabric[j].map(v=>v*(1-r*.107)))
 })
 const col=new Float32Array(g.index.length*3)
 for(let i=0;i<g.index.length;i++){
   const c=pal[g.colors[i]],f=g.tone[i]/230
   col[i*3]=c[0]*f;col[i*3+1]=c[1]*f;col[i*3+2]=c[2]*f
 }
 return col
}
function actor(id,variant){
 const g=cast[id],q=new Float32Array(g.pos.length),m=new Float32Array(25*12)
 const p=new Float32Array(g.index.length*3),uv=new Float32Array(g.index.length*2).fill(-1)
 for(let j=1;j<uv.length;j+=2)uv[j]=-8
 const b={p,uv,c:dress(g,id,variant),dynamic:true,dirty:true}
 let prev='',at=-1
 const scale=id>=4?1:[1,.983,1.023,1.007,.971,1.016][variant%6]
 function pose(clip,time,range=0){
  const anim=g.clips[clip]
  // At distance keep travel smooth while updating limb motion less frequently.
  const fps=range>36?8:range>16?15:clip==='walk'?60:24
  const tick=Math.floor(time*fps)
  if(clip===prev && tick/fps===at)return b
  prev=clip;at=tick/fps
  const phase=mod(at,anim.duration)*anim.n/anim.duration
  const a=Math.floor(phase)%anim.n,z=(a+1)%anim.n,frac=phase-Math.floor(phase)
  const mat=anim.mat
  for(let j=0;j<m.length;j++)m[j]=mix(mat[300*a+j],mat[300*z+j],frac)/8192
  const P=g.pos,J=g.jw,I=g.index
  for(let i=0,k=0;i<P.length;i+=3,k+=8){
   const x=P[i],y=P[i+1],z=P[i+2]
   let xx=0,yy=0,zz=0
   for(let l=k;l<k+4;l++){
    const w=J[l+4];if(!w)continue
    const j=J[l]*12
    xx+=w*(m[j]*x+m[j+1]*y+m[j+2]*z+m[j+3])
    yy+=w*(m[j+4]*x+m[j+5]*y+m[j+6]*z+m[j+7])
    zz+=w*(m[j+8]*x+m[j+9]*y+m[j+10]*z+m[j+11])
   }
   q[i]=xx*scale/255;q[i+1]=yy*scale/255;q[i+2]=zz*scale/255
  }
  for(let i=0,j=0;i<I.length;i++,j+=3){
    const v=I[i]*3;p[j]=q[v];p[j+1]=q[v+1];p[j+2]=q[v+2]
  }
  b.dirty=true
  return b
 }
 return {pose,b}
}
// Window seats face the fixed positive end of car 620. The operator changes cabs.
const riders=[
 {side:-1,row:2.5,id:1,v:0},{side:1,row:1.5,id:2,v:2},
 {side:1,row:-2.5,id:3,v:1},{side:-1,row:-1.5,id:0,v:2},
 {side:1,row:-.5,id:1,v:3},{side:-1,row:4.5,id:2,v:4}
]
function hasPassenger(side,row,t){
 return riders.some((r,k)=>r.side===side&&r.row===row&&(k<2||phase(t)>=.45))
}
function vacantWindow(side,z,t){
 let best=0,closest=Infinity
 for(let row=-3.5;row<=3.5;row++){
  const gap=Math.abs(row*.975-z)
  if(gap<closest&&!hasPassenger(side,row,t)){best=row*.975;closest=gap}
 }
 return best
}
function contact(){
 const b=new Batch()
 for(let j=0;j<18;j++){
  const rim=(i,r)=>[.332*r*cos(i*PI/9),0,.25*r*sin(i*PI/9)]
  for(const [i,r] of [[j,1],[j+1,1],[j,0]])b.vert(rim(i,r),rgb(r?'c9baa0':'654a3b'),[-1,-1])
 }
 return b
}
function population(){
 const pool=new Map(),shade=contact(),pin=new Batch()
 pin.set(0,0,PI)
 pin.sign(-.092,1.158,-.164,.124,.046,'RUTH','fff4dc','903222','bold 84px Arial')
 function renderPeople(t,cam,tr,persons,submit){
  const sy=sin(cam.yaw),cy=cos(cam.yaw),spread=Math.min(1.53,Math.atan(innerWidth/innerHeight/cam.zoom)+Math.abs(cam.pitch)*.66+.16)
  const cosView=cos(spread),slots=new Map()
  function show(key,id,v,clip,time,x,y,z,yaw,shadow=false,metric=null){
   let dx=x-cam.x,dz=z-cam.z,d=Math.hypot(dx,dz)
   if(d>83||d>.9&&dx*sy+dz*cy<cosView*d-1.65)return
   if(shadow&&d<.42)return
   // Reuse the same pose buffers across city blocks, even after a map jump.
   let style=id*6+v,slot=slots.get(style)||0
   slots.set(style,slot+1);key=style+32*slot
   if(!pool.has(key))pool.set(key,actor(id,v))
   let a=pool.get(key)
   submit(a.pose(clip,time,d),metric||[x,y,z,yaw])
   if(shadow&&y>.1&&d<26)submit(shade,[x,.159,z,yaw])
  }
  for(const p of persons){
   // Keep the narrow strip between the display camera and glass clear.
   if(viewing==='windows' && dist(p,cam)<4)continue
   let id=p.id, ground=curb(p)<7.7?.013:.155
   show('street'+p.key,id,p.v,p.idle?'idle':'walk',p.anim,p.x,ground,p.z,p.yaw,true)
  }
  // Sample the modeled load on fixed seats. Keep the player's seat and aisle free.
  // Culling uses reference coordinates, placement follows the rigid truck chord in metres.
  const localSeats=[[1,2],[-1,4],[-1,-2],[1,0],[-1,1],[1,4],[1,-2],[-1,3],[1,1],[-1,-1]]
  for(const vehicle of services){
   if(dist(cam,vehicle)>45)continue
   const p=poseM(vehicle),seed=vehicle.route+Number(vehicle.key.split('@')[1])/5
   const count=Math.min(localSeats.length,Math.max(1,Math.round(vehicle.load/vehicle.capacity*12)))
   for(let j=0;j<count;j++){
    const [s,i]=localSeats[j],x=s*.72,z=-1.9+i*.888
    const q=world(vehicle,x,z),actual=world(p,x,z)
    show('local'+j,mod(seed+3*j,4),mod(seed+j,6),'sit',t+1.317*j,q.x,1.396,q.z,vehicle.yaw,false,
      [actual.x,1.396,actual.z,p.yaw,1])
   }
  }
  const ruth=clerkPose(t,cam)
  show('ruth',4,0,'idle',t,ruth.x,.169,ruth.z,ruth.yaw)
  if(dist(cam,ruth)<9)submit(pin,[ruth.x,.169,ruth.z,ruth.yaw])
  riders.forEach(({side,row,id,v},j)=>{
    if(j>=2&&phase(t)<.45 || mode==='seat'&&seatSide===side&&Math.abs(seatZ-row*.975)<.1)return
    const pt=world(tr,side*.79,row*.975)
    show('rider'+j,id,v,'sit',t+j*1.31,pt.x,1.355,pt.z,tr.yaw)
  })
  if(cam.x< -60){
   const cars=consist(t)
   for(let j=1;j<=2;j++)for(let [side,row,id,v] of coachRiders){
    const p=world(cars[j],side*.925,row)
    show('coach',id,(v+j-1)%6,'sit',t+row+j*.9,p.x,1.691,p.z,cars[j].yaw)
   }
  }
  const end=tr.dir,pt=world(tr,-.51*end,5.921*end)
  show('operator',5,0,'sit_desk',t,pt.x,1.355,pt.z,tr.yaw+(end<0?PI:0))
 }
 return renderPeople
}
