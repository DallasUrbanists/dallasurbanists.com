import {readColors} from '../colors.js'
// Resolve the CSS palette once for the canvas renderer.
const palette=readColors({
  routePaper:'--route-paper',
  routeInk:'--route-ink',
  routeMuted:'--route-muted',
  green:'--green',
  routeCar:'--route-car',
  routeMaple:'--route-maple',
  routeBorder:'--route-border',
  panel:'--panel',
  routeSecondary:'--route-secondary',
  paper:'--paper',
  ink:'--ink',
  mapConnector:'--map-connector',
  gold:'--gold',
  mapPark:'--map-park',
  mapLocal:'--map-local',
  mapMajor:'--map-major',
})
// Dallas Urbanists. Avila’s v15 canvas illustration, adapted from Lunch.cjs.
// Route and street geometry © OpenStreetMap contributors (ODbL).
export function createScene(out, streets, routes, t) {
const c = out.getContext('2d')
function createCanvas(width,height) {
  return Object.assign(document.createElement('canvas'),{width,height})
}
let mph = 22.4
const bg=palette.routePaper,ink=palette.routeInk,sub=palette.routeMuted,green=palette.green,yellow=palette.routeCar,mapleRed=palette.routeMaple,hair=palette.routeBorder,black='#191914',white=palette.panel,blue=palette.routeSecondary
const clip=x=>Math.max(0,Math.min(1,x)),ez=x=>clip(x)**2*(3-2*clip(x)),ramp=(s,a,b)=>ez((s-a)/(b-a)),mix=(x,y,p)=>x+(y-x)*p
const draw=(a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=clip(a);fn();c.restore()}
const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(x,y,X,Y,col=hair,size=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=size;c.strokeStyle=col;c.stroke()}
function circ(x,y,r,col,st,l=1){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill();if(st){c.lineWidth=l;c.strokeStyle=st;c.stroke()}}
function text(s,x,y,size=32,w=400,col=ink,al='left',max=1700){c.font=w+' '+size+'px "Segoe UI", Arial, sans-serif';c.fillStyle=col;c.textAlign=al;c.textBaseline='alphabetic';c.fillText(s,x,y,max)}
const config=[
 {name:'Downtown',label:'Bank of America Plaza',tot:'3.2 mi',drive:'9–18 min',maple:'0.5 mi',f:.5/3.2,mi:3.2,tag:[1413,531,400]},
 {name:'Medical District',label:'Clements University Hospital',tot:'1.9 mi',drive:'6–14 min',maple:'0.2 mi',f:.2/1.9,mi:1.9,tag:[100,816,428]},
 {name:'Oak Lawn Heights',label:'Hudnall St & Maple Springs Blvd',tot:'0.8 mi',drive:'3 min',maple:'453 ft',f:453/(5280*.8),mi:.8,tag:[100,150,467]}
]
const wide=[720,463,.248]
const screen=([x,y],m)=>{
 let a=-Math.PI/15
 return [m[0]+m[2]*(x*Math.cos(a)-y*Math.sin(a)),m[1]+m[2]*(x*Math.sin(a)+y*Math.cos(a))]
}
const paths=routes.map(([pts,k])=>[pts.slice(0,k+1),pts.slice(k)].map(p=>{
 let len=[0];for(let i=1;i<p.length;i++)len.push(len[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 return p.map((q,i)=>[...q,len[i]/len.at(-1)])
}))
// Find the first visible point of each trip so that the three lines
// emerge together despite different amounts of road under each circle.
const badgeRadius=49
const approachStart=paths.map(([route])=>{
 const [a,b]=screen(route[0],wide)
 const distance=([x,y])=>Math.hypot(x-a,y-b)
 // Skip the short driveway hidden under the hospital marker.
 const exit=route===paths[1][0]?55:badgeRadius-12
 for(let i=1;i<route.length;i++){
  const d=distance(screen(route[i],wide))
  if(d>exit){
   let u=screen(route[i-1],wide),v=screen(route[i],wide)
   let lo=0,hi=1
   for(let k=0;k<14;k++){
    let t=.5*(lo+hi)
    if(distance([mix(u[0],v[0],t),mix(u[1],v[1],t)])<exit)lo=t
    else hi=t
   }
   return mix(route[i-1][2],route[i][2],hi)
  }
 }
 return 0
})
function segment(i,j,cam,frac,bend=0){
 let M=config[i],P=paths[i][j],a=[],b=clip(frac)
 if(b<=0)return []
 for(let l=0;l<P.length;l++){
  let v=P[l],u=v
  if(v[2]>b){let prev=P[l-1],z=(b-prev[2])/(v[2]-prev[2]);u=[mix(prev[0],v[0],z),mix(prev[1],v[1],z),b]}
  let [x,y]=screen(u,cam)
  let xbar=98+535*M.mi*(j?(1-M.f)+M.f*u[2]:(1-M.f)*u[2])
  let along=(xbar-98)/(535*M.mi)
  let arc=i===0?Math.sin(Math.PI*bend)*(136-355*along):0
  a.push([mix(x,xbar,bend),mix(y,358+i*245,bend)+arc])
  if(v[2]>=b)break
 }
 return a
}
function stroke(path,col,width,bend=0){
 if(path.length<2)return
 c.beginPath();c.moveTo(...path[0])
 for(let i=1;i<path.length;i++)c.lineTo(...path[i])
 c.lineCap='butt';c.lineJoin='round';c.lineWidth=width;c.strokeStyle=col;c.stroke()
 // Compress round ends along the path tangent so the width stays intact.
 // The incoming line tucks under the red end until they align.
 if(bend<1){
  const r=width/2,roundness=1-ramp(bend,.45,1)
  const cap=([x,y],[a,b],depth)=>{
   c.beginPath()
   c.ellipse(x,y,r*depth,r,Math.atan2(b-y,a-x),0,Math.PI*2)
   c.fillStyle=col;c.fill()
  }
  cap(path[0],path[1],roundness)
  cap(path.at(-1),path.at(-2),Math.max(roundness,1-bend))
 }
}


const mapLayer=createCanvas(1920,1080)
const paper=palette.paper,mapInk=palette.ink,route=palette.mapConnector,main=palette.gold
function prepareMap(){
 c.save()
 box(0,0,1920,1080,paper)
 for(const path of streets.park){
  c.beginPath()
  for(const [x,y] of path)c.lineTo(x,y)
  c.fillStyle=palette.mapPark; c.fill()
 }
 for(const path of streets.local) stroke(path,palette.mapLocal,2.1)
 for(const path of streets.major) stroke(path,palette.mapMajor,4.5)
 for(const path of streets.maple) stroke(path,mapInk,20.8)
 for(const path of streets.maple) stroke(path,main,12.8)
 const shade=c.createLinearGradient(0,0,0,1080)
 for (const [k,a] of [[0,1],[.09,.96],[.23,0],[.8,0],[.94,.96],[1,1]]) shade.addColorStop(k,'rgba(248,245,235,'+a+')')
 box(0,0,1920,1080,shade)
 circ(1771,264,57,paper,mapInk,3)
 text('N',1771,195,32,700,mapInk,'center')
 c.save();c.translate(1771,264);c.rotate(-42*Math.PI/180)
 c.beginPath();c.moveTo(0,-42);c.lineTo(18,25);c.lineTo(0,15);c.lineTo(-18,25);c.closePath();c.fillStyle=mapInk;c.fill();c.restore()
 text(t('Other streets','Otras calles'),1377,105,32,600,mapInk)
 text('Maple Ave',1684,105,32,600,mapInk)
 line(1304,93,1354,93,route,17)
 line(1611,93,1661,93,mapInk,22)
 line(1611,93,1661,93,main,14)
 text(t('Noon estimates   /   Google Maps, Dec. 17, 2026','Viajes al mediodía   /   Google Maps, 17 dic 2026'),94,1020,30,500,mapInk)
 text(t('Map data © OpenStreetMap contributors','Datos © colaboradores de OpenStreetMap'),1826,1020,30,500,mapInk,'right',890)
 c.restore()
 mapLayer.getContext('2d').drawImage(out,0,0)
}
function background(){c.drawImage(mapLayer,0,0)}
function marker(i,s){
 let m=config[i], [x,y,w]=m.tag, [a,b]=screen(paths[i][0][0],wide)
 let ty=i===1?y:y+104
 const start=b+Math.sign(ty-b)*(badgeRadius-1)
 line(a,start,a,ty,ink,9);line(a,start,a,ty,white,4)
 c.save();c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=16;c.shadowOffsetY=5
 box(x,y,w,104,mapInk);c.restore()
 text(m.name,x+20,y+47,39,700,white,'left',w-40)
 text(m.label,x+20,y+84,28,500,white,'left',w-40)
 // Use the same trip distance as the Full drive column.
 c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=12;c.shadowOffsetY=3
 circ(a,b,badgeRadius,ink,white,5);c.restore()
 draw(1-ramp(s,13.92,14.10),()=>{
  text(m.tot,a,b+10,28,700,white,'center',80)
 })
}
// Center each label on a straight stretch and read left to right,
// including on routes driven westward. Endpoints follow the actual trace.
const timeSpans=[[1226,1400],[381,564],[539,660]].map(([left,right],i)=>{
 const road=paths[i][0].map(p=>screen(p,wide))
 const near=x=>road.reduce((best,p)=>Math.abs(p[0]-x)<Math.abs(best[0]-x)?p:best)
 const a=near(left),b=near(right)
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,angle:Math.atan2(b[1]-a[1],b[0]-a[0]),w:i===2?108:174}
})
function travelTimes(s){
 const appear=ramp(s,9,9.34)
 draw(appear*(1-ramp(s,13.76,14)),()=>{
  for(const [i,m] of config.entries()){
   const {x,y,angle,w}=timeSpans[i]
   c.save()
   c.translate(x,y);c.rotate(angle)
   c.beginPath();c.roundRect(-w/2,-25,w,50,18)
   c.strokeStyle=ink;c.lineWidth=7;c.stroke()
   c.fillStyle=white;c.fill()
   c.restore()
   // Join the white fill to the original route on both sides.
   const pts=paths[i][0].map(p=>screen(p,wide))
   c.save();c.beginPath();c.rect(x-w/2-6,y-42,w+12,84);c.clip()
   /* Keep the white time card opaque. */
   c.restore()
   c.save();c.translate(x,y);c.rotate(angle)
   text(m.drive,0,11,32,700,ink,'center',w-20)
   c.restore()
  }
 })
}
function destination(){
 let [x,y]=wide
 line(x,y,x+68,y-109,ink,8);line(x,y,x+68,y-109,white,4)
 box(x+2,y-177,196,79,black)
 text('Avila’s',x+100,y-121,48,700,bg,'center')
 circ(x,y,18,black,white,4);circ(x,y,8,main)
}
// Thicken the edge inward while the background gets lighter. The same
// polyline stays opaque and continuous all the way to the bar chart.
function routePaint(s,bend){
 const p=ramp(s,14.22,14.91)
 const rgb=[20,41,52].map((v,i)=>Math.round(mix(v,[0,105,81][i],p)))
 return {
  edge:p===1?green:'rgb('+rgb.join(',')+')',
  outer:mix(23,30,bend)+52*ramp(bend,.70,1),
  inner:15*(1-ramp(s,14.22,14.81)),
  maple:mix(17,30,bend)+52*ramp(bend,.70,1)
 }
}
// A roof view of a compact car, nose to the right. Render oversize for
// clean diagonals on rotation and composite as a unit on arrival.
function makeCar(){
 const tile=createCanvas(360,264),p=tile.getContext('2d')
 p.scale(3,3);p.translate(60,44)
 p.lineJoin='round';p.lineCap='round'
 const edge='#0b202a',tire='#0b1b22',glass='#173746',gold='#ffcb32'
 function path(d,color,border=null,width=1){
  const q=new Path2D(d)
  if(border){p.lineWidth=width;p.strokeStyle=border;p.stroke(q)}
  p.fillStyle=color;p.fill(q)
 }
 function rect(x,y,w,h,r,color){
  p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=color;p.fill()
 }
 const body='M-37 -10 Q-36 -18 -28 -19 L17 -19 Q33 -19 36 -12 Q40 0 36 12 Q33 19 17 19 L-28 19 Q-36 18 -37 10 Z'
 p.save();p.shadowColor='rgba(0,0,0,.68)';p.shadowBlur=11;p.shadowOffsetY=7
 path(body,edge,white,10)
 p.restore()
 for(let k of [-1,1]){
  rect(-29,20*k-3,15,6,2.5,tire)
  rect(16,20*k-3,14,6,2.5,tire)
  rect(7,21*k-5,7,10,3,edge)
  rect(9,21*k-3,3.6,6,1.8,yellow)
 }
 path(body,gold,edge,6)
 path('M-34 -12 Q-33 -16 -23 -16 L21 -16 Q35 -16 36 -8 L36 7 Q35 15 21 15 L-24 15 Q-34 15 -34 10Z',yellow)
 // A broad raked windshield, small rear glass and a yellow roof.
 path('M-25 -12 Q-24 -16 -19 -16 L10 -16 L18 -13 Q23 0 18 13 L10 16 L-19 16 Q-24 16 -25 12 Q-28 0 -25 -12Z',glass)
 path('M12 -11 L17 -9 L19 2 L12 -4Z','#6c9ca8')
 path('M-24 -9 L-21 -13 L-18 -10 L-21 -4Z','#608b96')
 path('M-20 -16 L-15 -10 H6 L12 -16 L11 -16 L4 -12 H-14 L-17 -16Z',gold)
 path('M-20 16 L-15 10 H6 L12 16 L11 16 L4 12 H-14 L-17 16Z',gold)
 rect(-16,-11,23,22,4.5,yellow)
 rect(-14,-10,18,3,1.5,'#fff49d')
 for(let k of [-1,1]){
  rect(-36,k*10-4.5,5.5,9,2,palette.routeMaple)
  rect(30,k*10-4.5,5.5,9,2.7,white)
 }
 rect(35,-5.5,2.5,11,1.2,edge)
 return tile
}
const carTile=makeCar()
// Join the two portions at the turn onto Maple. Sample by road distance,
// not by vertex number, so map nodes do not cause steering jitter.
const carRoads=paths.map(pair=>{
 const pts=pair[0].concat(pair[1].slice(1)).map(p=>screen(p,wide))
 const lengths=[0]
 for(let j=1;j<pts.length;j++)lengths.push(lengths[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]))
 const turn=lengths[pair[0].length-1],end=lengths.at(-1)
 function at(dist){
  const d=Math.max(0,Math.min(end,dist))
  let lo=0,hi=pts.length-1
  while(hi>lo+1){
   const mid=(lo+hi)>>1
   if(lengths[mid]<d)lo=mid;else hi=mid
  }
  const t=(d-lengths[lo])/(lengths[hi]-lengths[lo]||1)
  return [mix(pts[lo][0],pts[hi][0],t),mix(pts[lo][1],pts[hi][1],t)]
 }
 return {at,turn,end}
})
// Ease into the two sharpest corners, then accelerate out. Use this
// same parameter for the stroke and the car so their positions agree.
function approach(i,s){
 const dt=s-[8.293,7.84,6.68][i]
 const slowing=[.76,.46,0][i]
 const t=s-dt*slowing*Math.exp(-((dt/.227)**2))
 return mix(approachStart[i],1,ramp(t,6.16,9))
}
function progress(i,s){
 const {turn,end}=carRoads[i]
 return s<9?turn*approach(i,s):mix(turn,end,ramp(s,9,10.3))
}
function carPose(i,s){
 const {at,end}=carRoads[i],d=progress(i,s),remaining=end-d
 const drawIn=ramp(s,6.16,6.49)
 const arrival=ramp(remaining,16,33)
 // The short approach reaches the common block first. Let it tuck
 // under the pin before the next car arrives from the Medical District.
 const clear=i===2?1-ramp(s,8.96,9.35):1
 const q=at(d)
 const separation=Math.hypot(q[0]-wide[0],q[1]-wide[1])
 const scale=Math.min(1,.28+.72*ramp(separation,20,i===1?104:85),Math.max(.05,(separation-13)/43))*(.64+.36*drawIn)*(.25+.75*clear)
 const alpha=drawIn*arrival*clear
 const axis=(dd)=>{
  const span=14+8*scale
  const a=at(dd-span),b=at(dd+span),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  return [(b[0]-a[0])/l,(b[1]-a[1])/l]
 }
 // Average headings across a few frames, unwrapping across +/- pi.
 const u=axis(d)
 let delta=0,total=0
 for(let k=-7;k<=7;k++){
  const v=axis(progress(i,s+k/30)),w=Math.exp(-k*k/14)
  delta+=w*Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])
  total+=w
 }
 const back=at(d-21*scale),front=at(d+21*scale)
 const x=.42*q[0]+.29*(back[0]+front[0]),y=.42*q[1]+.29*(back[1]+front[1])
 return {x,y,angle:Math.atan2(u[1],u[0])+delta/total,scale,alpha}
}
function paintCar(i,s){
 const {x,y,angle,scale,alpha}=carPose(i,s)
 draw(alpha,()=>{
  c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(carTile,-60,-44,120,88)
 })
}
function together(s){
 const f=ramp(s,6.16,9), h=ramp(s,9,10.3), bend=ramp(s,14,15.38)
 let fade=ramp(s,14.02,15.05),labels=1-ramp(s,13.95,14.33)
 draw(1-fade,background)
 // Keep one opaque heading above both backgrounds. Switch directly at
 // the contrast crossover to avoid a washed-out frame during the fade.
 c.save()
 const darkType=true
 if(!darkType){
  c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=8;c.shadowOffsetY=2
 }else if(fade<.80){
  c.shadowColor='rgba(249,247,240,'+(.8*(1-ramp(fade,.415,.80)))+')'
  c.shadowBlur=7
 }
 text(t('How much of the drive is on Maple?','¿Cuánto del viaje se hace por Maple?'),92,112,64,700,darkType?ink:bg,'left',1260)
 c.restore()
 draw(ramp(s,15.02,15.5),()=>{
   text(t('Dec. 17, 2026 at noon','17 dic 2026, mediodía'),1828,106,35,500,sub,'right',495)
   line(94,160,1826,160)
   line(94,968,1826,968)
   text(t('Google Maps   /   Six origins at noon on two weekdays','Google Maps   /   Seis puntos de partida en dos días hábiles'),94,1027,27,400,sub)
   text(mph===22.4?t('On Maple   /   22.4 mph, TxDOT 2024 midday average','En Maple   /   22.4 mph, promedio del mediodía de TxDOT, 2024'):t('On Maple   /   Assumed speed of ','En Maple   /   Velocidad hipotética de ')+mph+' mph',1826,1027,27,400,sub,'right')
 })
 let G=[],maple=[]
 for(let i=0;i<3;i++){
  G.push(segment(i,0,wide,f>0?approach(i,s):0,bend))
  maple.push(segment(i,1,wide,h,bend))
 }
 const paint=routePaint(s,bend)
 for(let A of G)stroke(A,paint.edge,paint.outer,bend)
 if(paint.inner>.05)for(let A of G)stroke(A,route,paint.inner,bend)
 for(let B of maple)stroke(B,black,paint.maple+8*(1-bend),bend)
 for(let B of maple)stroke(B,bend>.65?mapleRed:main,paint.maple,bend)
 // Keep the entire red distance. Draw a fine divider on the approach
 // side so the junction is also visible without color.
 draw(ramp(s,15.32,15.58),()=>{
  for(const B of maple){
   const [x,y]=B[0]
   box(x-5,y-paint.maple/2,5,paint.maple,bg)
  }
 })
 if(f>0&&h<1)for(let i=0;i<3;i++)paintCar(i,s)
 travelTimes(s)
 draw(labels,()=>{for(let i=0;i<3;i++)marker(i,s);destination()})
 draw(ramp(s,15.23,15.66),()=>{
  for(let [i,m]of config.entries()){
   const y=358+i*245
   text(m.name,96,y-70,49,700,ink)
   const offset=96+c.measureText(m.name).width
   const sep='  \u00b7  '
   const miles=m.tot.replace(' mi',m.mi<1?t(' mile',' milla'):t(' miles',' millas'))
   text(sep+miles+sep+m.drive.replace(' min',t(' minutes',' minutos')),offset,y-70,45,600,sub)
   const sec=Math.round(3600*m.mi*m.f/mph)
   const end=98+535*m.mi
   const redWidth=535*m.mi*m.f
   const label=sec+t(' seconds',' segundos')
   draw(ramp(s,15.38,15.76),()=>{
    if(redWidth>=255)text(label,end-redWidth/2,y+15,43,700,white,'center',redWidth-30)
    else text(label,end+26,y+15,43,700,mapleRed)
   })
  }
  box(1262,833,63,30,mapleRed);text(t('On Maple','En Maple'),1344,861,37,600,ink)
  box(1560,833,63,30,green);text(t('Off Maple','Fuera de Maple'),1642,861,37,600,ink,'left',248)
 })
}

prepareMap()
return function drawAt(time,speed) {
  mph=speed
  c.save()
  box(0,0,1920,1080,bg)
  together(5.5+time)
  c.restore()
}
}
