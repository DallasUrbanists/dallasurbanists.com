// Shared triangle batches for Babylon and the embedded offline renderer.
const V=(x,y,z)=>[x,y,z], rgb=(h:string)=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)
const ink='253439',cream='f9e7be',gold='eeb355',teal='16615e',rust='a03926',stone='d6bd96'
const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=4096
const pen=atlas.getContext('2d'),signs=new Map()
function letters(txt,fg,bg,font){
 let key=[txt,fg,bg,font].join('|')
 if(!signs.has(key)){
   const k=signs.size,x=k%8*256,y=Math.floor(k/8)*72
   if(y>=4032)throw Error('Sign atlas full')
   pen.fillStyle='#'+bg;pen.fillRect(x,y,256,72);pen.fillStyle='#'+fg
   pen.font=font.replace(/(\d+)px/,(_,px)=>Math.round(px*.813)+'px');pen.textAlign='center';pen.textBaseline='middle'
   pen.fillText(txt,x+128,y+38,248)
   signs.set(key,[[x+2,y+70],[x+254,y+70],[x+254,y+2],[x+2,y+2]].map(q=>[q[0]/2048,q[1]/4096]))
 }
 return signs.get(key)
}
class Batch{
 p:number[]=[]; c:number[]=[]; uv:number[]=[]
 origin:Pose={x:0,z:0,yaw:0}
 set(x=0,z=0,yaw=0){this.origin={x,z,yaw};return this}
 vert(a,col,uv){
   const p=world(this.origin,a[0],a[2]);this.p.push(p.x,a[1],p.z);this.c.push(...col);this.uv.push(...uv)
 }
 quad(v,c,f=1,u=null){
  let col=rgb(c).map(k=>k*f)
  for(let i of [0,1,2,0,2,3]) this.vert(v[i],col,u?u[i]:[wallSet.has(c)?-2:c==='394958'||c==='819492'||c==='66797b'?-3:c==='7a7974'?-4:-1,-1])
 }
 block(x,y,z,w,h,d,c){
  let a=x-w/2,b=x+w/2,g=y-h/2,j=y+h/2,r=z-d/2,s=z+d/2
  let A=[a,g,r],B=[b,g,r],C=[b,g,s],D=[a,g,s],E=[a,j,r],F=[b,j,r],G=[b,j,s],H=[a,j,s]
  // Fixed western light, build-time shading in world coordinates.
  const angle=this.origin.yaw
  let shade=q=>.82+.16*cos(angle+q-.6)
  this.quad([A,B,F,E],c,shade(0));this.quad([C,D,H,G],c,shade(PI));this.quad([D,A,E,H],c,shade(PI/2));this.quad([B,C,G,F],c,shade(-PI/2));this.quad([E,F,G,H],c,1.06);this.quad([D,C,B,A],c,.6)
 }
 tile(x,z,w,d,y,c){this.quad([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],c)}
 front(x,y,z,w,h,c,uv=null){this.quad([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],c,1,uv)}
 sign(x,y,z,w,h,txt,fg=cream,bg=ink,font='bold 75px Georgia'){
  this.front(x,y,z,w,h,'ffffff',letters(txt,fg,bg,font))
 }
 rod(a,b,r,c,n=6,r2=r){
  let p=(v,i,rad)=>[v[0]+rad*cos(i*2*PI/n),v[1],v[2]+rad*sin(i*2*PI/n)]
  for(let i=0;i<n;i++){
   this.quad([p(a,i,r),p(a,i+1,r),p(b,i+1,r2),p(b,i,r2)],c,.84+.16*cos(i*2*PI/n+2))
   this.quad([p(b,i,r2),p(b,i+1,r2),b,b],c)
  }
 }
 pole(x,y,z,r,h,c,n=8,r2=r){this.rod([x,y,z],[x,y+h,z],r,c,n,r2)}
 cable(a,b,w,c){
  let off=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z]
  this.quad([a,b,off(b,0,w,0),off(a,0,w,0)],c)
  this.quad([a,b,off(b,w,0,w),off(a,w,0,w)],c)
 }
}
function buildTram(){
 let g=new Batch()
 for(let [color,positions,idx] of PCC){
  for(let k=0;k<idx.length;k+=3){
   let [a,b,c]=idx.slice(k,k+3).map(i=>positions.slice(i*3,i*3+3))
   const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i])
   let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0]
   const f=.81+.18*(Math.abs(nx)+ny*.75+Math.abs(nz)*.65)/(Math.hypot(nx,ny,nz)||1)
   const col=rgb(color).map(q=>q*f)
   for(let p of [a,b,c])g.vert(p,col,[-1,-1])
  }
 }
 for(let side of [-1,1]){
  g.set(0,0,side===1?PI:0)
  g.sign(0,2.868,-7.213,1.56,.343,'16  SEVENTH',cream,'151d1c','bold 77px Arial')
  g.sign(.46,.975,-7.177,.415,.193,'620',cream,'aa211a')
  g.set(0,0,-PI/2*side)
  g.sign(0,1.048,-1.272,3.39,.252,'DALLAS  RAILWAY  &  TERMINAL',cream,'a41d17','bold 65px Georgia')
  g.sign(3.98,1.04,-1.274,.63,.29,'620',cream,'a41d17')
  g.sign(-3.2,2.87,-1.275,1.84,.276,'16   SEVENTH',cream,ink,'bold 78px Arial')
 }
 g.set()
 for(let z of [-4,-2,0,2,4])g.block(0,2.99,z,.25,.08,.87,'fff5c5')
 for(let x of [-1,1]) for(let i=-4;i<=4;i++)g.block(x*.694,2.56,i+.35,.032,.38,.042,'694735')
 g.cable([0,3.51,-1.85],[0,5.7,-6.46],.072,ink)
 g.block(0,5.66,-6.46,.24,.094,.25,ink)
 for(let e of [-1,1]){
   g.set(0,0,e===1?0:PI)
   g.block(-.47,1.139,6.46,.57,.6,.37,'53534b')
   g.pole(-.53,1.52,6.416,.091,.142,'b18446')
   g.block(-.42,1.69,6.42,.331,.044,.046,'6d5434')
   g.pole(-.257,1.69,6.42,.039,.09,ink)
   g.pole(.63,.83,5.128,.069,.65,ink)
   g.block(.63,1.60,5.128,.28,.34,.24,'645143')
   g.block(.63,1.79,5.128,.31,.064,.267,gold)
   g.sign(0,2.856,7.043,1.55,.35,'PLEASE  HOLD  ON',cream,teal,'bold 68px Arial')
   g.block(0,1.222,6.84,1.82,.75,.047,'824234')
   g.sign(.457,1.278,6.81,.61,.22,'NO SMOKING',cream,rust,'bold 72px Arial')
 }
 g.set()
 g.tile(.22,0,2.94,14.45,.022,'464442')
 return g
}
function doorPanel(){
 let b=new Batch()
 b.block(0,1.08,0,.064,.94,.54,'ac211b');b.block(0,2.85,0,.064,.47,.54,cream)
 for(let v of [-1,1])b.block(0,2.06,v*.242,.068,1.2,.059,ink)
 b.block(0,2.21,0,.066,.046,.51,ink);b.block(0,1.553,0,.074,.072,.53,cream)
 return b
}
let seed=1947
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const shops=['WESTERN UNION','DRUGS','CIGARS','CAFÉ','HOTEL','RECORD PRINTING','COFFEE SHOP','SHOES','LUNCH ROOM','TAILOR','BOOKS','OPTICAL','HARDWARE','NEWS','HATS','DALLAS TRUST']
const walls=['b97c61','d2a77d','dabb8d','aa6850','efe0bc','a78770','c88e6e','d7cbac']
const wallSet=new Set([...walls,'ab6445','b57754','ad8069'])
function shop(g:Batch,x,w,h,k,detailed=true,custom=""){
 const paint=walls[k%8],band=shopColor(k,custom),z=0
 g.block(x,h/2,z+6,w,h,12,paint)
 g.block(x,h-.25,z,w+.13,.53,.58,stone)
 g.block(x,h-.68,z,w+.07,.14,.34,'765341')
 g.block(x,4.57,z,w,.24,.65,'e7cda2')
 const count=Math.floor(w/2.85),dw=w/count
 for(let y=6.28;y<h-.85;y+=3.24){
   for(let i=0;i<count;i++){
     let u=x-w/2+(i+.5)*dw
     if(detailed){
      g.front(u,y,-.018,1.76,2.34,'7d6555')
      g.front(u,y+1.191,-.041,1.94,.102,stone)
      g.front(u,y+1.047,-.048,1.65,.109,'533f37')
      g.front(u,y-1.218,-.05,1.86,.15,'856248')
     }
     g.front(u,y,-.033,1.53,2.13,rand()>.22?'394958':'66797b')
     g.front(u,y+.47,-.043,1.39,.9,rand()>.19?'819492':'c5ac84')
     if(detailed){
       g.front(u,y,-.051,.08,2.13,'cdb494')
       g.block(u,y-1.094,-.088,1.86,.12,.24,stone)
     }
   }
 }
 if(!detailed){
  g.front(x,2.29,-.016,w-.85,3.7,'545458')
  for(let i=-2;i<3;i++)g.front(x+3.4*i,2.18,-.025,.37,4.1,stone)
  return
 }
 for(let i=-1;i<=1;i+=2)g.block(x+i*(w/2-.24),2.2,-.075,.49,4.4,.31,stone)
 for(let sign of [-1,1]){
  g.block(x+sign*(w*.5-.255),.546,-.146,.552,.772,.396,'bca98d')
  g.block(x+sign*(w*.5-.255),4.175,-.119,.596,.275,.461,'dbc7a0')
 }
 for(let j=0;j<11;j++)g.block(x+(j-5)*w/11,h-.608,-.172,.269,.232,.22,stone)
 let f=w-1.14
 g.front(x,2.1,-.042,f,4.13,band)
 g.front(x,1.88,-.055,f-.3,2.45,'2b3c41')
 g.front(x,2.58,-.066,f-.35,.88,'526664')
 for(let i=0;i<Math.floor(w*.4);i++){
   let a=x-f/2+.63+i*2.32
   g.front(a,1.18,-.075,.72,.62,['9d6950','aa8d57','477070'][i%3])
   g.front(a,1.27,-.081,.53,.053,'dbbd81')
   g.block(a+.56,1.89,-.092,.087,2.7,.12,band)
 }
 g.block(x,1.52,-.103,1.54,2.96,.12,'47382e')
 g.front(x,1.82,-.174,1.23,2.08,'24343a')
 g.front(x+.46,1.21,-.185,.07,.36,gold)
 g.sign(x,3.93,-.11,f-.23,.93,custom||shops[k%shops.length],cream,band,'bold 78px Georgia')
 if(k%3!=2){
  let n=Math.ceil(w/.52)
  for(let i=0;i<n;i++){
   let a=x-f/2+i*f/n,b=a+f/n,cl=i%2?band:cream
   g.quad([[a,3.44,0],[a,2.93,-1.27],[b,2.93,-1.27],[b,3.44,0]],cl)
   g.front((a+b)/2,2.83,-1.27,b-a,.21,cl)
  }
 }
 if(k%3===2){
   let label=custom==='ELKO  CAMERA'?'ELKO':custom==='ADOLPHUS  BAR'?'BAR':['HOTEL','CAFÉ','DRUGS'][k%7%3]
   let xx=x-w*.37
   g.block(xx,6.55,-1,.32,4.82,1.88,band)
   g.block(xx,6.55,-1.96,.32,4.82,.07,gold)
   const o=g.origin
   for(let side of [-1,1]){
    let pos=world(o,xx+side*.171,-1.06)
    g.set(pos.x,pos.z,o.yaw-side*PI/2)
    for(let j=0;j<label.length;j++)g.sign(0,8.28-j*.86,0,1.65,.82,label[j],cream,rust,'900 89px Arial')
   }
   g.origin=o
 }
}

function town(){
 let g=new Batch()
 buildStore(g)
 g.set()
 g.tile(490,-30,1980,1300,-.002,'7a7974')
 for(const b of cells){
   g.set();g.block(b.x,.055,b.z,72.6,.19,72.6,'cfbfa4')
   for(let i=0;i<4;i++){
    if(b.z===132&&(b.x===396&&i===3||b.x===484&&i===1)||b.z===44&&(b.x===748&&i===3||b.x===836&&i===1))continue
    g.set(b.x,b.z,i*PI/2)
    for(let j=-36;j<=36;j+=2)g.tile(j,-34.13,.022,4.3,.154,'9e9082')
    g.tile(0,-36.13,72.6,.32,.156,'ecdcbe')
    g.tile(0,-32.24,64,.47,.156,'a49783')
    g.tile(0,-36.57,72.6,.36,.006,'665f56')
   }
 }
 g.set()
 for(const [cx,cz] of [[440,132],[792,44]]){
 g.block(cx,.055,cz,15.41,.19,72.6,'cfbfa4')
 for(let s of [-1,1]){
  g.tile(cx,cz+s*36.13,15.41,.32,.156,'ecdcbe')
  g.tile(cx,cz+s*32.24,15.41,.47,.156,'a49783')
  for(let x=-6;x<8;x+=2)g.tile(cx+x,cz+s*34.13,.022,4.3,.154,'9e9082')
 }
 }
 // A distant layer continues each street vista outside the study limits.
 for(let i=-4;i<=15;i++)for(let j=-6;j<=5;j++){
  if(i>=-3&&i<=13&&j>=-4&&j<=3)continue
  let x=88*i+44,z=88*j+44,h=15+rand()*43
  g.block(x,h/2,z,65,h,64,'af9785');g.block(x,h+1,z,44,5,47,'c6a67e')
  for(let u of [-1,1])g.block(x+u*16,h*.54,z,22,h*1.14,61,'b08065')
 }
 for(let p of lampSites){
   const {axis,d,s}=p
   g.set(p.x,p.z,axis?PI/2:0)
   g.pole(0,.15,0,.204,.4,ink,6)
   g.pole(0,.53,0,.159,.7,ink,6,.095)
   g.pole(0,1.19,0,.08,4.97,ink,6,.064)
   g.pole(0,6.12,0,.22,.34,'fff2cc',8,.32)
   g.pole(0,6.46,0,.36,.246,ink,8,.056)
   if(Math.abs(d)===10.6){
     const label=(axis?streetAt(p):avenues[row(p.z)]).toUpperCase()+' ST'
     g.block(0,3.19,0,2.094,.41,.158,'164542')
     for(let side of [0,PI]){
       g.set(p.x,p.z,(axis?PI/2:0)+side)
       g.sign(0,3.19,-.083,2.04,.36,label,cream,'164542','bold 75px Arial')
     }
   }
   if(s===1 && (axis?col(p.x)<2:row(p.z)<2)){
     let end=axis?[p.x-16.68,5.79,p.z]:[p.x,5.79,p.z-16.68]
     g.cable([p.x,5.79,p.z],end,.028,ink)
   }
 }
 // Short samples on curves and longer ones on tangents.
 for(let i=-80;i<TRIPS.span+119;){
   let p=rail(i),far=rail(i+4),m=rail(i+2)
   let step=Math.hypot(far.x+p.x-2*m.x,far.z+p.z-2*m.z)>.001?.67:4
   let q=rail(i+step),l=Math.hypot(q.x-p.x,q.z-p.z)
   g.set((p.x+q.x)/2,(p.z+q.z)/2,Math.atan2(q.x-p.x,q.z-p.z))
   for(let side of [-.718,.718]){
    g.tile(side,0,.166,l+.067,.009,'3a3a36')
    g.tile(side-.02,0,.066,l+.067,.014,'ddcdb0')
   }
   g.block(0,5.74,0,.042,.045,l+.03,ink)
   i+=step
 }
 for(let i=0;i<platforms.length;i++){
   let p=platforms[i]
   g.set(p.x,p.z,p.vertical?PI/2:PI)
   // Faces passengers on the pavement
   g.pole(-2.38,.155,.45,.052,3.165,ink)
   g.block(-2.38,2.97,.45,.88,1.04,.075,cream)
   g.block(-2.38,2.97,.493,.81,.96,.01,teal)
   const saved=g.origin
   g.set(saved.x,saved.z,saved.yaw+PI)
   g.sign(2.38,3.2,-.502,.8,.31,'CAR STOP',cream,teal,'bold 77px Arial')
   g.sign(2.38,2.79,-.502,.78,.49,'16',cream,teal,'bold 82px Arial')
   g.origin=saved
   g.sign(-2.38,3.241,.406,.808,.363,'CAR STOP',cream,rust,'bold 79px Arial')
   g.sign(-2.38,2.788,.406,.808,.517,'16',ink,cream,'900 90px Arial')
   g.block(-2.38,1.67,.45,.47,.653,.116,stone)
   for(let j=0;j<7;j++)g.front(-2.38,1.83-j*.06,.387,.345,.017,ink)
 }
 for(let p of benches){
  g.set(p.x,p.z,p.yaw)
  for(let x of [-.85,.85]){
    g.block(x,.38,0,.09,.46,.54,ink)
    g.block(x,.94,-.27,.077,.73,.083,ink)
    g.block(x,.8,.015,.08,.086,.58,ink)
    g.block(x,.7,.24,.063,.24,.056,ink)
  }
  for(let j=0;j<4;j++){
    g.block(0,.62,-.2+j*.14,2.17,.084,.125,'a96338')
    g.block(0,.817+j*.14,-.251,2.17,.117,.069,'954925')
  }
 }
 return g
}
function sedan(i){
 let b=new Batch(),paint=['204847','83382a','364254','bf8e58','353637'][i]
 b.tile(.13,0,2.07,4.84,.018,'53514a')
 b.block(0,.729,0,1.76,.713,4.49,paint)
 b.block(0,1.287,-.36,1.46,.65,2.44,'577076')
 b.block(0,1.62,-.35,1.61,.16,2.54,paint)
 b.block(0,1.725,-.37,1.42,.095,2.32,paint)
 b.block(0,1.117,1.556,1.311,.151,1.323,paint)
 b.block(0,1.211,1.56,.039,.052,1.327,'e0d8c8')
 b.block(0,1.325,.879,.046,.501,.04,'c4b9a6')
 b.block(0,1.018,0,1.798,.052,4.39,'dfd5c3')
 b.block(0,.652,-2.257,.478,.169,.026,'ddac5f')
 b.block(0,.871,-1.989,1.663,.474,.51,paint)
 for(let side of [-1,1]){
  for(let j of [-1,0,1])b.block(.74*side,1.33,j*1.19-.36,.058,.67,.089,paint)
  for(let j of [-1,1]){
   b.block(.81*side,.684,j*1.43,.36,.56,1.345,paint)
   b.block(.818*side,.969,j*1.43,.282,.086,1.16,paint)
   b.block(.901*side,.925,j*.64,.046,.048,.201,'e0d8cc')
   for(let [r,c,x] of [[.395,'242527',.924],[.276,'decfb1',.994],[.2,'797970',1.004]] as any){
    for(let n=0;n<12;n++){
     let p=t=>[side*x,.416+r*cos(t*PI/6),1.42*j+r*sin(t*PI/6)]
     b.quad([p(n),p(n+1),[side*x,.416,1.42*j],[side*x,.416,1.42*j]],c)
    }
   }
  }
  b.block(0,.428,side*2.276,1.92,.13,.152,'c7c5b8')
  b.block(.652*side,.854,2.267,.294,.234,.078,'fff1be')
  b.block(.679*side,.743,-2.26,.18,.103,.064,'e94527')
 }
 for(let i=-4;i<=4;i++)b.block(i*.085,.765,2.266,.035,.49,.08,'d2d4cc')
 return b
}
