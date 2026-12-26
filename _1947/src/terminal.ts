// Union Terminal test track. Nothing in this simulation is a passenger timetable.
const berth={x:-144.84,z:-234.8}
const coachRiders=[[-1,2.4,2,3],[1,5.6,1,4],[-1,7.2,0,2],[1,-.8,3,0],[-1,-5.6,1,1]]
function freeRailSeat(side,z){
 let rows=Array.from({length:10},(_,k)=>(k-4.5)*1.6)
 return rows.filter(p=>coachRiders.every(([s,q])=>s!==side||Math.abs(p-q)>.05)).sort((a,b)=>Math.abs(a-z)-Math.abs(b-z))[0]
}
function coachDoor(){
 const g=new Batch()
 g.block(0,2.226,0,.113,2.29,1.326,'204344')
 g.block(0,2.743,0,.119,.961,1.05,'394958')
 g.block(.067,2.07,.426,.047,.31,.047,gold)
 return g
}
function doorPose(p,t){
 const q=world(p,1.343,8.8-1.464*clamp(Math.min(t%120,22-t%120)*1.46,0,1))
 return {...q,yaw:p.yaw}
}
const trackX=z=>-151-29*Math.pow(clamp((z+181)/163,0,1),2)
function trainTime(t){
 const u=mod(t,120),r=clamp(Math.min(u-22,120-u)/45,0,1)
 return {u,open:u<22,progress:r*r*(3-2*r),remaining:u<22?22-u:120-u}
}
// Each car rides on two trucks. Solve the next leading coupler from the previous
// trailing coupler instead of sampling three evenly spaced z coordinates on bends.
function consist(t){
 let z=-219.2+trainTime(t).progress*144,pcs=[]
 const pose=z=>{
  let a=trackX(z-7.28),b=trackX(z+7.28)
  return {x:(a+b)*.5,z,yaw:Math.atan2(b-a,14.56)}
 }
 for(let i=0;i<3;i++){
   let p=pose(z);pcs.push(p)
   let back=world(p,0,-10.4)
   z-=20.8
   for(let k=0;k<3;k++)z+=back.z-world(pose(z),0,10.4).z
 }
 return pcs
}
function terminal(){
 let g=new Batch(),tan='c9a978',bal='b9a48a',iron='3a4846'
 g.tile(-182,-202,122,358,.018,'706553')
 // The ten track/five canopy arrangement is schematic. Only the first is operable.
 for(let i=0;i<10;i++){
  let dx=-Math.floor((i+1)/2)*12.4-(i%2? -4.5:0)
  for(let z=-344;z< -34;z+=2){
   let a=trackX(z)+dx,b=trackX(z+2)+dx
   g.set((a+b)/2,z+1,Math.atan2(b-a,2))
   g.tile(0,0,2.52,.32,.043,'514032')
   for(let s of [-.718,.718])g.tile(s,0,.117,2.22,.068,'bbb2a4')
  }
 }
 for(let i=0;i<5;i++){
   g.set(-146.95-i*12.4,-237)
   g.block(0,.104,0,4.54,.265,92,bal)
   for(let s of [-1,1]){
    g.tile(s*2.09,0,.28,92,.243,cream)
    g.quad([[0,5.28,-44],[s*3.24,6.02,-44],[s*3.24,6.02,44],[0,5.28,44]],iron)
    g.block(s*3.24,6,0,.14,.31,88,teal)
   }
   for(let j=-5;j<=5;j++){
    let z=j*8
    g.pole(0,.24,z,.138,5.19,teal,6)
    for(let s of [-1,1])g.rod([0,4.19,z],[s*2.9,5.91,z],.092,teal,5)
    g.block(0,5.08,z+2,.38,.137,1.34,'fff5cb')
    if(j%3===0)for(let s of [-1,1]){
     g.sign(.95*s,4.28,z-.16,1.02,.68,'TRACK '+(2*i+1),cream,ink)
    }
   }
 }
 g.set()
 g.block(-135,.096,-238,20,.28,88,bal)
 g.block(-109,.071,-238,34,.18,87,'c9b69a')
 g.block(-116,9.37,-220,19,18.74,71,'d3bf99')
 for(let y of [5,15.68,18.83])g.block(-116,y,-220,20.41,.58,72.1,cream)
 for(let s of [-1,1]){
  g.set(-116+s*9.5,-220,-s*PI/2)
  for(let j=-5;j<=5;j++){
   let x=j*6.2
   g.front(x,9.84,-.02,4.1,9.43,'394958')
   g.front(x,2.7,-.16,4.3,4.82,'5c4431')
   for(let a of [-1,0,1])g.front(x+a*1.42,9.84,-.05,.14,9.44,bronzeRail)
   for(let y of [2,3,8,10,12])g.front(x,y,-.18,4.19,.126,bronzeRail)
   g.pole(x+3,.19,-.17,.58,15.1,'e8d4ad',8,.43)
   g.pole(x+3,14.79,-.17,.69,.65,cream)
  }
  g.sign(0,17.18,-.11,26,2,'D A L L A S    •    U N I O N   T E R M I N A L',ink,'e3ceaa')
  g.block(0,4.65,-2.29,66,.33,4.6,iron)
 }
 g.set(-116,-255.57)
 g.sign(0,8,-.12,16,1.94,'UNION   TERMINAL',cream,teal)
 g.sign(0,4.54,-.11,9,.95,'←    TO   TRAINS',ink,'e7d9b3')
 g.set()
 g.block(-164,9.15,-208,79,4.66,5.5,tan)
 for(let i=0;i<24;i++)g.front(-127-i*3.15,9.31,-210.8,2.46,2.27,'394958')
 g.block(-164,11.53,-208,79.4,.257,5.94,teal)
 for(let i=0;i<5;i++)g.block(-146.95-i*12.4,3.74,-208,1.49,7.43,4.47,bal)
 return g
}
const bronzeRail='b89251'
function railcar(engine){
 const g=new Batch(),hull='214041',trim='dcb266',roof='464b4b',leather='823f30'
 g.block(0,1.05,0,3.02,.37,19.91,hull)
 g.block(0,.72,0,.3,.21,20.71,ink)
 for(let z of [-7.28,7.28]){
  g.block(0,.658,z,2.78,.56,3.88,ink)
  for(let x of [-1.38,1.38])for(let j of [-1.22,1.22])g.block(x,.51,z+j,.12,.83,.78,'363635')
 }
 g.block(0,4.12,0,3.14,.47,19.97,roof)
 g.block(0,4.4,0,2.49,.26,19.97,roof)
 if(engine){
   g.block(0,2.54,0,3.02,2.88,19.95,'93402a')
   g.block(0,2.9,9.99,2.84,1.18,.09,ink)
   g.block(0,1.95,10.03,2.92,.56,.12,trim)
   g.pole(0,3.56,10.04,.226,.35,'fff9cd')
   for(let z of [-5,2,5])g.pole(0,4.4,z,.73,.29,ink)
 }else{
   g.tile(0,0,3,19.89,1.242,'5a4134')
   for(let j=0;j<3;j++)g.block(1.657-.084*j,.495+.242*j,8.8,.214,.142,1.36,'715647')
   for(let z of [8.09,9.51])g.pole(1.608,.88,z,.038,2.04,trim,6)
   for(let s of [-1,1]){
    g.block(0,2.69,s*9.92,3,2.84,.14,'83503b')
    g.block(0,2.42,s*9.83,1.1,2.36,.09,'603122')
    g.block(0,2.76,s*9.77,.79,.93,.024,ink)
    for(let k=0;k<10;k++){
     let z=(k-4.5)*1.6
     g.block(s*.939,1.455,z,.98,.49,.74,leather)
     g.block(s*.939,1.913,z-.37,.98,.98,.16,leather)
     g.block(s*.939,2.29,z-.372,.76,.209,.178,cream)
     g.block(s*.447,1.792,z,.099,.111,.77,bronzeRail)
    }
    g.block(s*1.206,3.54,0,.516,.097,17.65,bronzeRail)
   }
   for(let z=-8;z<=8;z+=2)g.block(0,3.821,z,.43,.156,.68,'fff5ca')
 }
 for(let s of [-1,1]){
   g.set(0,0,-s*PI/2)
   if(engine||s<0)g.block(0,1.624,-1.477,19.94,.999,.14,hull)
   else{
    g.block(-.951,1.624,-1.477,18.038,.999,.14,hull)
    g.block(9.725,1.624,-1.477,.49,.999,.14,hull)
   }
   g.block(0,3.654,-1.477,19.94,.59,.14,hull)
   g.block(!engine&&s>0?-.96:0,2.061,-1.556,!engine&&s>0?18:19.91,.089,.06,trim)
   g.block(0,3.402,-1.556,19.91,.073,.06,trim)
   g.sign(0,3.718,-1.56,8,.39,'T E X A S     &     P A C I F I C',trim,hull,'bold 70px Georgia')
   for(let j=-6;j<=6;j++){
     g.block(j*1.6,2.78,-1.45,.25,1.46,.169,hull)
     if(engine)g.front(j*1.6,2.76,-1.59,1.23,.71,ink)
   }
   g.sign(0,1.56,-1.56,1.69,.376,engine?'  4 1  ':'  P U L L M A N  ',cream,hull)
 }
 return g
}
function stationWalk(p){
 if(p.x< -148.35||p.z< -281||p.z> -195)return false
 if(p.x< -105.94&&p.x> -126.12&&p.z> -256.14)return false
 if(Math.abs(p.x+146.95)<.46&&Math.abs(p.z+237)<=40.5&&Math.abs(mod(p.z+241,8)-4)<.47)return false
 if(Math.abs(p.x+146.95)<1.1&&Math.abs(p.z+208)<2.61)return false
 return true
}
let coachZ=0,coachSeat=0
function meetTrain(){
 viewing=false;atTerminal()
 jump(sec+mod(2-trainTime(sec).u,120))
 notify('Platform 1  ·  Press E to board')
}
function atTerminal(){
 mode='foot';bench=null;walking=false;crossing=null
 player={...berth,yaw:-.849,pitch:.077}
}
function coachCamera(v){
 const car=consist(sec)[1]
 return {...v,...world(car,coachSeat*.916,coachZ),y:coachSeat?2.46:2.892,yaw:car.yaw+player.yaw,zoom:1.34}
}
function rideTrain(){
 if(mode!=='coach'){
   mode='coach';coachZ=-4;coachSeat=0;player.yaw=.43;player.pitch=-.121
   notify('Union Terminal  ·  X to exit when the train returns')
 }else if(coachSeat){coachSeat=0;player.yaw=0}
 else{
   coachSeat=sin(player.yaw)<0?-1:1
   coachZ=freeRailSeat(coachSeat,coachZ)
   player.yaw=coachSeat*1.454;player.pitch=-.075
 }
}
