// Each block is regenerated from its own seed. Doorways, names and rooflines
// stay fixed at the detail boundary. All coordinates are in the pilot grid.
const blocks=[],cells=[]
for(let a=-1;a<=13;a++)for(let b=-4;b<=3;b++){
 const x=a*88+44,z=b*88+44
 cells.push({x,z})
 if((b===-2||b===-3)&&(a===5||a===6)||b===2&&(a===5||a===9)||b===0&&a===9||(b===1||b===-1)&&a===5)continue
 const joined=b===2&&(a===4||a===8)||(b===1||b===-1)&&a===4||b===0&&a===8
 const triple=(b===-2||b===-3)&&a===4
 blocks.push({a,b,x:triple?x+88:joined?x+44:x,z,joined,triple})
}
function blockDistance(b,c){return Math.hypot(Math.max(0,Math.abs(b.x-c.x)-(b.triple?120:b.joined?76:32)),Math.max(0,Math.abs(b.z-c.z)-32))}
const lampSites=[]
for(let x=0;x<14;x++)for(let z=-2;z<5;z++){
 for(let axis=0;axis<2;axis++)for(let d of [-29,-10.6,10.6,29])for(let s of [-1,1]){
   const cross=z-(d<0?0:1)
   if(axis&&((cross===2||cross===3)&&(x===5||x===6)||cross===-2&&(x===5||x===9)||x===9&&cross===0||x===5&&Math.abs(cross)===1))continue
   lampSites.push({x:x*88+(axis?s*8.34:d),z:88-z*88+(axis?d:s*8.34),axis,d,s})
 }
}
const namesByRow=[
 ['SANGER’S','HOSIERY','WOOLENS','HATS','JEWELER','LUNCHEON','BAKERY','SHOES','OPTICAL','TAILOR','CAMERAS','RECORDS'],
 ['TICKETS','LUNCH ROOM','CIGARS','SHOE REPAIR','COFFEE SHOP','FLOWERS','HOTEL','PHARMACY','SHOES','LAUNDRY','NEWS','TELEGRAPH'],
 ['PRINTING','TYPEWRITERS','GROCERY','HARDWARE','CAFE','PAPER CO.','BILLIARDS','BARBER','HOTEL','FURNITURE','BOOKS','UPHOLSTERY'],
 ['EXPRESS','COLD STORAGE','SUPPLY CO.','MOTOR PARTS','DRY GOODS','OIL & GAS','HARDWARE','COFFEE','GLASS','PAINTS','FREIGHT','WAREHOUSE'],
 ['TAXI','TICKETS','TELEGRAPH','BAGGAGE','TOURIST HOTEL','DINER','POSTCARDS','COFFEE','HATS','ROOMS','DRUGS','LAUNDRY']
]
function shopColor(k,name){return palette[name?[...name].reduce((t,c)=>t+c.charCodeAt(0),0)%5:k%5]}
const palette=[ink,rust,'386356','8e4728','284955']
function roofTank(g,x,z,y){
 for(let side of [-1,1])for(let j of [-1,1]){
  g.rod([x+side*1.32,y,z+j*1.32],[x+side,y+3.8,z+j],.097,ink,4)
  g.cable([x+side*1.3,y,z+1.3*j],[x+side,y+3.6,z-j],.106,ink)
 }
 g.pole(x,y+3.5,z,1.94,3.57,'8f624b',12)
 for(let h of [3.67,4.7,5.67,6.92])g.pole(x,y+h,z,1.969,.085,ink,12)
 g.pole(x,y+7,z,2.15,1.33,'51545a',12,.047)
}
function highRise(g,b){
 // Distinct roof forms make the turn onto Market legible from Main.
 const {a,x,z}=b
 const h=a===1?37:a===3?52:29
 g.set(x,z)
 g.block(0,h/2,0,37,h,31,a===1?'b97c61':'d2a77d')
 for(let side=0;side<4;side++){
  g.set(x,z,side*PI/2)
  let w=side%2?31:37,d=side%2?18.5:15.5
  for(let j=-4;j<=4;j++){
   let u=j*w/10
   g.front(u,h/2+5,-d-.06,1.95,h-13,'6e5549')
   for(let y=11;y<h-1;y+=3.1)g.front(u,y,-d-.12,1.75,2.16,'66797b')
  }
  for(let offset of [0,1.17,3.72])g.block(0,h-offset,-d,w+.8,.37,1,cream)
 }
 g.set(x,z)
 for(let i=0;i<3;i++)g.block(0,h+i*3,0,26-i*6,4,21-i*5,'d7cbac')
 if(a===3){
  g.block(0,h+12,0,8,9,8,'c88e6e')
  for(let side=0;side<4;side++){
   g.set(x,z,side*PI/2)
   g.sign(0,h+12,-4.12,5,5,'◷',cream,ink,'89px Georgia')
  }
  g.set(x,z);g.pole(0,h+16,0,.87,13,ink,6,.09)
 }
}
function marquee(g,x,w){
 g.block(x,3.45,-1.84,w,.28,3.7,'6f2022')
 g.block(x,4.16,-3.5,w,1.57,.46,cream)
 g.sign(x,4.43,-3.76,w-.52,.56,'SUNDAY    •    MATINEE',rust,cream,'bold 79px Arial')
 g.sign(x,3.84,-3.76,w-.52,.5,'NEWSREEL    AND    SHORTS',ink,cream,'bold 74px Arial')
 g.block(x,5.12,-3.01,w+.37,.27,1.71,rust)
 g.block(x,5.78,-3.39,w*.75,1.36,.92,'923226')
 g.sign(x,5.78,-3.862,w*.72,1.14,'T H E A T R E',cream,'923226','bold 82px Georgia')
 for(let i=-12;i<=12;i++)for(let y of [3.4,5.12])g.block(x+i*w/25,y,-3.911,.13,.13,.123,'fff9bf')
 for(let j of [-1,1])for(let k=1;k<=4;k++)g.block(x+w*.47*j,3.29,-k*.7,.22,.135,.21,'fffbe8')
}
function depot(g,x,w,name){
 g.front(x,1.9,-.27,w-.72,3.52,'44413f')
 for(let j=0;j<13;j++)g.front(x,.53+j*.221,-.294,w-1.02,.17,'736b62')
 g.block(x,3.7,-.88,w-.59,.18,1.82,'405052')
 g.sign(x,4.31,-.6,w-.91,.85,name,cream,'40382f','bold 78px Georgia')
 for(let s of [-1,1]){
   g.block(x+s*w*.41,.69,-.42,.12,1.29,.16,gold)
   g.cable([x+s*w*.41,5.1,-.12],[x+s*w*.41,3.78,-1.64],.06,ink)
 }
}
function escapeLadder(g,x,h){
 for(let y=5.18;y<h-2;y+=3.24){
  g.block(x,y,-.71,4.1,.089,1.35,ink)
  for(let j=-5;j<=5;j++)g.block(x+j*.39,y+.495,-1.35,.043,1,.046,ink)
  g.block(x,y+.99,-1.35,4.1,.06,.08,ink)
  for(let j=0;j<10;j++)g.block(x-1.22+j*.244,y+.324*j,-.71,.255,.087,.83,'373639')
 }
}
function districtBlock(b,close){
 const work=blockParts(b,close)
 let part=work.next()
 while(!part.done)part=work.next()
 return part.value
}
function* blockParts(b,close){
 let g=new Batch(),{a,x,z}=b,d=b.b
 seed=1947+113*(a+2)+2039*(d+5)
 const zones=byCell.get(a+'/'+d)
 if(zones)return yield* districtSurvey(g,zones,close)
 if(yield* heritage(g,a,d,close)){g.set();return g}
 if(a>=0&&d===0&&[1,3].includes(a)||a===2&&d===1)highRise(g,b)
 else{
   const h=(d< -1?6:12)+rand()*9
   g.set(x,z);g.block(0,h/2,0,42,h,42,walls[(a-d+9)%8])
   if((a+d)%2===0)roofTank(g,-12,10,h)
 }
 for(let face=0;face<4;face++){
  const yaw=face*PI/2,u=x-32*sin(yaw),v=z-32*cos(yaw)
  let district=clamp(Math.round(1-v/88),0,4)
  const industrial=d<=-2&&d>=-3&&!(a===-1&&face===3)
  for(let k=0;k<5;k++){
   g.set(u,v,yaw)
   if(!a&&!d&&((face===0&&k===0)||(face===1&&k===4)))continue
   const q=-25.6+12.8*k,hash=mod((a+4)*73+(d+5)*13+face*23+k*7,101)
   seed=7+hash*571
   let style=hash%16,h=8+3.24*(mod(hash*3+Math.floor(hash/5)+k*2,industrial?2:district===0?7:4))
   let name=namesByRow[district][hash%12]
   if(name==='SANGER’S')name='LINENS'
   const maurice=a===3&&d===1&&face===0&&k===3
   const theater=a===2&&d===1&&face===0&&k===3
   const katy=a===0&&d===0&&((face===0&&k>2)||(face===3&&k<2))
   const grey=a===2&&d===-1&&face===2&&k===0
   if(!a&&d===-1){
    if(face===2&&k===4||face===1&&k===0){name='YONACK  LIQUOR';style=6;h=20.96}
    if(face===1&&k===1||face===2&&k===3){name=face===1?'PLAZA  HOTEL':'TRAVEL  BUREAU';style=6;h=20.96}
   }
   if(katy){name=face===0?'KATY  BUILDING':'M • K • T';style=3;h=30.68}
   if(grey){name='GREYHOUND';style=4;h=11.24}
   if(theater){name='CINEMA';style=1;h=20.96}
   if(maurice){name='HOTEL  MAURICE';style=1;h=24.2}
   if(a===3&&d===1&&face===0&&k===0){name='SANGER’S';style=0;h=24.2}
   if(industrial&&style%3===2)style=6
   shop(g,q,12.77,h,style,close,name)
   if(!close){
    g.front(q,3.33,-.12,12.1,1.8,shopColor(style,name))
    g.sign(q,3.93,-.14,11.32,.93,name,cream,shopColor(style,name),'bold 78px Georgia')
   }
   if(maurice||name==='SANGER’S'){
    const title=maurice?'MAURICE':'SANGER’S'
    let base=g.origin
    g.block(q-4.8,11.9,-1.09,.36,13.6,2.21,'832421')
    g.block(q-4.8,11.9,-2.24,.41,13.6,.1,gold)
    for(let f of [-1,1]){
      let spot=world(base,q-4.8+.19*f,-1.16)
      g.set(spot.x,spot.z,base.yaw-f*PI/2)
      for(let j=0;j<title.length;j++)g.sign(0,17.4-j*1.61,0,2.03,1.56,title[j],cream,'832421','bold 87px Georgia')
    }
    g.origin=base
   }
   if(theater)marquee(g,q,12.62)
   if(grey){
    g.block(q,3.1,-1.43,12.72,.26,2.86,'356082')
    g.sign(q,3.11,-2.93,12.72,.56,'812    •    BUS  TERMINAL    •    812',cream,'194264')
   }
   if(maurice||katy&&k===3||grey){
    g.block(q,h+1.09,.13,12.47,2.34,.41,ink)
    g.sign(q,h+1.12,-.112,12.24,2.15,name,cream,ink)
   }
   if(industrial&&k%2===0)depot(g,q,12.72,name)
   if(close&&hash%7===0&&h>10&&!theater&&!katy&&k>0&&k<4)escapeLadder(g,q,h)
   if(close)yield null
  }
 }
 return g
}
