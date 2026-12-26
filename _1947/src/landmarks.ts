// D48, D52. Elevations refitted to the survey. The frontage faces local -Z.
const horseX=728.4, horseY=124,horseZ=38.9
const mount=t=>[horseX,horseY,horseZ,mod(t-58802,80)*PI/40+.52]
function pegasus(){
 const g=new Batch()
 // Pairs of enamel silhouettes with individual bright neon runs. Local units in metres.
 const paths=[
 [[-3.43,.02],[-2.17,.5],[-.7,.75],[1.4,.63],[2.75,.25],[2.58,-.83],[1.8,-1.04],[-.29,-.52],[-1.58,-.98],[-2.9,-.84]],
 [[-3.37,-.51],[-4.19,1.4],[-3.84,2.22],[-2.86,1.93],[-1.24,.59],[-1.51,-.48]],
 [[-3.52,1.59],[-4.35,1.45],[-5.19,.98],[-5.54,1.47],[-4.45,2.55],[-3.67,2.78],[-3.46,2.35]],
 [[-4,2.52],[-3.59,3.35],[-3.5,2.47],[-3.15,2.02]],
 [[-3.62,2.5],[-2.45,2.09],[-1.66,1.28],[-2.46,1.52],[-1.45,.75],[-2.88,1.37]],
 [[-2.67,-.69],[-4.41,-.74],[-5.86,-1.64],[-6.03,-2.18],[-5.53,-2.1],[-4.19,-1.35],[-2.1,-1.4],[-1.66,-.68]],
 [[-1.39,-.5],[-1.43,-1.37],[-2.38,-1.96],[-2.55,-3.5],[-2.99,-3.86],[-3.11,-3.37],[-2.95,-1.67],[-2.26,-.81]],
 [[1.42,-.53],[2.5,-.28],[3.26,-1.41],[4.35,-1.66],[5.46,-2.44],[5.59,-2.86],[5.09,-2.72],[4.1,-2.12],[2.77,-2.02]],
 [[.38,-.12],[1.73,-.37],[1.48,-1.7],[2.28,-2.65],[2.54,-3.73],[2.08,-4.15],[1.77,-2.92],[.51,-1.83]],
 [[2.06,.28],[3.29,.83],[4.66,.4],[6.05,1.1],[5.56,.09],[4.33,-.3],[3.68,-.11],[4.64,-.67],[3.82,-.7],[2.89,.08],[2.42,-.14]],
 [[-2.15,.44],[-1.67,2.23],[-.2,3.7],[2.63,4.86],[1.97,3.59],[.9,2.73],[-.67,.32]],
 [[-1.74,.39],[-.48,2.43],[1.05,3.51],[4.91,4.54],[4.14,3.5],[3.21,3.14],[4.13,3.08],[3.27,2.45],[2.35,2.22],[3.13,2.19],[2.34,1.64],[1.06,1.37],[1.89,1.29],[.92,.71],[-.25,.19]]
 ]
 for(const s of [-1,1]){
  const z=s*2.134
  const point=([x,y],a=0)=>[x,y,z+s*a]
  function run(a,b,w=.083){
   const [x,y]=a,dx=b[0]-x,dy=b[1]-y,k=w/Math.hypot(dx,dy)
   const rim=(p,f)=>point([p[0]-dy*k*f,p[1]+dx*k*f],.052)
   g.quad([rim(a,1),rim(b,1),rim(b,-1),rim(a,-1)],'ff5533')
  }
  for(let [j,path] of paths.entries()){
   const o=point(path[0])
   for(let i=1;i<path.length-1;i++)g.quad([o,point(path[i]),point(path[i+1]),o],j===10?'ae1016':'dc0815')
   path.forEach((a,i)=>run(a,path[(i+1)%path.length]))
  }
  for(let [a,b] of [[[-1,1.1],[1.2,2.54]],[[1.2,2.54],[3.88,3.82]],[[-.5,.83],[2.61,2.03]],[[-4.42,2.03],[-4.21,2.13]],[[-3.75,1.32],[-3.1,.16]]])run(a,b,.06)
 }
 for(let i=1;i<g.uv.length;i+=2)g.uv[i]=-10
 for(let x of [-2.13,0,2.13]){
   g.block(x,-.12,0,.103,.106,4.29,'722f23')
   g.cable([x,-.12,-2],[0,-4,0],.09,'663f39')
   g.cable([x,-.12,2],[0,-4,0],.09,'663f39')
 }
 return g
}
function hotelStonework(g,kind,j=0){
 const ivory='e7d4b2',sand='d4b994',slate='35484b',bronze='967644',wine='691c27',granite='99938a'
 // Draw only the visible surfaces of repeated window surrounds.
 function arch(x,y,z,r,t,col,solid=false,stretch=1){
  const pt=(i,w)=>[x+w*cos(i*PI/16),y+stretch*w*sin(i*PI/16),z]
  for(let j=0;j<16;j++)g.quad([pt(j,r),pt(j+1,r),pt(j+1,solid?0:r-t),pt(j,solid?0:r-t)],col,.94+.055*sin(j))
 }
 function faces(x,z,w,d,fn){
  for(let j=0;j<4;j++){
   let a=j*PI/2
   g.set(x-sin(a)*w/2,z-cos(a)*d/2,a)
   fn(j%2?d:w,j)
  }
  g.set()
 }
 function band(x,z,w,d,y,warm=true){
   g.block(x,y-.26,z,w+.54,.28,d+.54,warm?'806147':'847761')
   g.block(x,y,z,w+1.14,.32,d+1.14,ivory)
   g.block(x,y+.25,z,w+.67,.14,d+.67,sand)
 }
 function windows(w,y,n,row,style){
  for(let k=0;k<n;k++){
   let a=w/n,x=(k-(n-1)/2)*a,u=a*(style===2?.53:.63)
   let hue=mod(row*7+k*3+k*row,11)
   g.front(x,y,-.021,u+.27,2.31,style===1?'efd7b4':'786551')
   g.front(x,y,-.047,u,2.11,hue<3?'66797b':hue<8?'394958':'465661')
   g.front(x,y+.24,-.075,u,.094,'b2a38a')
   if(style===1)g.front(x,y,-.083,.082,2.16,'b7aea0')
   g.front(x,y-1.17,-.08,u+.39,.122,ivory)
   if(style===2||style===1&&row>12){
    arch(x,y+1,-.045,u*.5,0,'394958',true)
    arch(x,y+1,-.098,u*.5+.23,.21,ivory)
   }
  }
 }
 function portal(x,y,w,h){
   g.front(x,y+h*.5,-.18,w,h,'293f45')
   arch(x,y+h,-.185,w*.5,0,'36454a',true)
   arch(x,y+h,-.21,w*.5+.34,.32,ivory)
   for(let i=-2;i<=2;i++){
    let u=i*w*.2
    g.front(x+u,y+h*.5,-.23,.083,h,bronze)
    g.cable([x,y+h,-.235],[x+w*.46*sin(.64*i),y+h+w*.46*cos(.64*i),-.235],.071,bronze)
   }
   for(let dy of [h,2.6,1.14])g.front(x,y+dy,-.26,w,.117,bronze)
   for(let s of [-1,1]){
    g.block(x+(w/2+.18)*s,y+h*.5,-.18,.38,h,.34,ivory)
    g.block(x+s*w*.15,1.51,-.31,.07,.54,.104,gold)
   }
 }
 function roof(x,z,w,d,y,r,h){
  faces(x,z,w,d,(a,j)=>{
   const f=(1-r)*(j%2?w:d)*.5
   g.quad([[-a/2,y,0],[a/2,y,0],[a*r/2,y+h,f],[-a*r/2,y+h,f]],slate,1.18-.22*j)
   for(let k=-4;k<=4;k++)g.cable([k*a*.103,y,-.05],[k*a*.103*r,y+h,f-.05],.077,'698280')
  })
  g.block(x,y+h,z,w*r,.32,d*r,'597065')
 }

 if(kind==='hotel'){
  const a=j===3?28:24
  for(let k=0;k<13;k++)windows(a,14.42+k*3.27,7,k+1,1)
  for(let i=-3;i<=3;i++){
   let x=i*a/7
   g.front(x,9.63,-.09,2.08,3.47,'394958')
   g.front(x,9.87,-.12,2.27,.15,ivory)
   portal(x,.21,2.6,4.67)
   if(Math.abs(i)===3)for(let k=0;k<20;k++)g.front(x+Math.sign(i)*(a/14-.214),13.6+k*2.14,-.137,.48,1.95,'d1af87')
  }
  for(let i=-3;i<=3;i++)g.block(i*a/7,11.84,-.213,1.88,.52,.56,'9a523e')
  for(let i=-14;i<=14;i++)g.block(i*a/30,56.77,-.3,.44,.56,.49,sand)
  if(j===3||j===0){
   let w=j===3?13:10
   g.block(0,3.91,-1.74,w,.39,3.49,wine)
   g.block(0,4.16,-1.74,w+.1,.1,3.59,gold)
   g.sign(0,3.94,-3.53,w,.854,'T H E   A D O L P H U S',cream,wine,'bold 73px Georgia')
   for(let k=-8;k<=8;k++)g.block(k*w/18,3.47,-3.41,.096,.121,.14,'fff6cb')
   for(let s of [-1,1]){
    g.pole(s*(w/2-.26),.18,-3,.096,3.6,bronze)
    g.pole(s*(w/2-.26),.18,-3,.2,.42,slate)
    g.cable([s*(w/2-.27),4.03,-3.14],[s*(w/2-.27),6.7,0],.07,bronze)
   }
   g.sign(0,8.88,-.28,w,1.21,'A D O L P H U S',ivory,'784130')
  }

  for(let y of [6.88,12.36,16.17,45.5,52.07,57.46])g.block(0,y,-.17,a+.43,.32,.62,ivory)
 }else if(kind==='base'){
  const w=j===0?34:32
  for(let k=-3;k<=3;k++){
    let x=k*w/7
    portal(x,.23,3.05,6.58)
    g.front(x,10.14,-.07,2.98,2.36,'394958')
    for(let n=-1;n<=1;n++)g.front(x+n*.91,10.13,-.1,.12,2.43,ivory)
  }
  for(let i=-3.5;i<=3.5;i++)for(let s of [-1,1]){
   let x=i*w/7+s*.28
   g.pole(x,.67,-.19,.206,10.73,ivory,7,.177)
   for(let y of [.42,1,11.13,11.59])g.block(x,y,-.18,.59,.34,.62,sand)
  }
  if(j===0){
    g.block(0,5.68,-.31,7.67,11.24,.56,'b79e7b')
    g.set(0,-.61)
    portal(0,.18,5.91,7.01)
    g.sign(0,10.73,-.29,7.38,.827,'M A G N O L I A',ink,ivory)
    g.block(0,3.57,-1.019,6.56,.21,2.04,slate)
    g.sign(0,3.65,-2.08,6.52,.58,'M A G N O L I A    B L D G .',gold,ink)
    for(let s of [-1,1])g.pole(s*3.47,3.8,-.39,.27,.97,'fff3cb')
  }

  g.block(0,12.39,-.11,w,.42,.54,ivory)
 }else if(kind==='dormers'){
  const hx=680,hz=26
 roof(hx,hz,24.7,28.7,57.7,.74,8.7)
 faces(hx,hz,24,28,(w,j)=>{
  for(let k=-1;k<=1;k++){
   const a=k*w*.31
   g.block(a,59.62,1.1,3.2,3.8,2.36,sand)
   g.front(a,60.13,-.144,2.5,2.92,ink)
   arch(a,61.52,-.144,1.25,0,ink,true)
   arch(a,61.52,-.175,1.66,.41,ivory)
   g.front(a,60.42,-.18,.15,3.7,bronze)
  }
  let inset=(j%2?24:28)*.13
  for(let i=-11;i<=11;i++)g.pole(i*w*.032,66.46,inset,.075,.92,bronze,4,.02)
  g.block(0,66.98,inset,w*.74,.106,.15,bronze)
 })
 for(let x of [671,689])for(let z of [15.4,36.6]){
  g.pole(x,66.1,z,.32,2.56,bronze,7,.064)
  g.pole(x,68.3,z,.236,.68,'607264',7,.025)
 }

 }else if(kind==='bridge'){
  const mx=733
 // D52 §II. The court opens south, screened by the seventeenth-floor bridge.
 g.set(mx,12)
 arch(0,55.79,-.139,5.25,.91,ivory,false,.65)
 for(let i=-5;i<=5;i++){
   let y=55.79+.65*Math.sqrt(27.5625-i*i)
   g.block(i,(60.04+y)*.5,.46,1,60.04-y,1,'c9ae8c')
   g.block(i,63.62,.11,.31,1.22,.44,ivory)
 }
 for(let i=-3;i<=3;i++){
   g.pole(1.514*i,60.18,.11,.216,2.84,ivory,7,.17)
   g.block(1.514*i,62.85,.11,.61,.31,.69,sand)
 }
 for(let y of [60.13,63.14,64.23])g.block(0,y,.26,10.36,.36,1.28,ivory)
 g.set()

 }
}
function akard(){
 const g=new Batch(),slate='35484b'
 g.block(horseX,104,horseZ,10.88,.6,8,slate)
 for(let s of [-1,1])g.block(horseX+s*4.83,101.6,horseZ,.68,4.91,7,slate)
 // Tapering steel derrick below the rotating sign.
 for(let x of [-1,1])for(let z of [-1,1]){
   let truss=(j,s=x)=>[horseX+s*(3.86-.76*j),104+j*1.83,horseZ+z*(3.32-.62*j)]
   g.rod(truss(0),truss(4),.156,slate,5,.102)
   for(let i=0;i<4;i++){
    g.cable(truss(i),truss(i+1,-x),.106,ink)
    g.cable(truss(i),truss(i,-x),.14,ink)
   }
 }
 g.pole(horseX,111.26,horseZ,.94,.33,slate)
 for(let j=1;j<g.p.length;j+=3)g.p[j]+=8.8
 return g
}
function akardStart(){
 mode='foot';walking=false;bench=null;crossing=null
 player={x:702,z:-67,yaw:.141,pitch:.551}
 notify('Look up at the skyline  ·  G for Pegasus')
}
function horseView(){
 // Interpretation from an elevated observation point across Commerce.
 return {x:705,y:114,z:-28,yaw:Math.atan2(horseX-705,horseZ+28),pitch:.145,zoom:Math.min(5.34,4.75*innerWidth/innerHeight)}
}

