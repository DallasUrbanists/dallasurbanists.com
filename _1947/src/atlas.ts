// B10. Original palazzo from Main to Elm. Nine / sixteen / nine bays,
// display glazing under the second-floor arches, paired lights at the crown.
function titche(g,close){
 const limestone='f3e4ca',shadow='b29374',wine='842d39',bottle='20504a'
 g.block(998,16.5,132,36,33,64,limestone)
 g.block(998,33.04,132,34,.18,62,'968671')
 g.block(999,34,134,15,2,26,'ba9e7c')
 for(let y of [5.57,10.76,27.66,32.33,32.76,34.13]){
  const w=y>32?1.34:.72
  if(y>33)continue
  g.block(998,y,132,36+w,.25,64+w,y===32.33?shadow:bone)
 }
 elevations(g,998,132,36,64,(w,j)=>{
  const bays=w/4
  g.block(0,33.98,-.08,w+.44,.25,.48,bone)
  if(j===3)return
  g.front(0,2.69,-.026,w,5.03,bottle)
  for(let y of [5.24,10.51,27.36,32.07])g.front(0,y,-.038,w,.17,shadow)
  for(let i=0;i<=bays;i++){
   let x=4*i-w/2
   if(close||!(i%2)){
    g.block(x,33.39,0,.52,1.18,.51,limestone)
    g.block(x,34.1,0,.65,.27,.61,stone)
   }
   if(i===bays)break
   x+=2
   let entry=j===1?Math.abs(x)<3:x===0
   if(close){
    for(let t=-4;t<=4;t++)g.front(x+t*.39,33.44,-.093,.123,1.01,bone)
    for(let k=-2;k<=2;k++)g.block(x+k*.749,32.05,-.21,.32,.35,.54,stone)
   }
   for(let f=0;f<4;f++){
    const y=13.03+f*4.07
    sash(g,x,y,2.17,2.95,close,'bd9865')
    if(close){
     g.front(x,y+.83,-.097,2.17,.064,stone)
     g.front(x,y+1.55,-.092,2.54,.165,shadow)
     g.block(x,y-1.51,-.117,2.58,.139,.317,limestone)
     for(let s of [-1,1])g.front(x+s*1.17,y,-.095,.16,3.01,shadow)
    }
   }
   for(let s of [-1,1]){
    let u=x+s*.72
    sash(g,u,29.31,1.196,2.205,close,stone)
    arch(g,u,30.41,1.196,.74,shadow)
   }
   if(entry)continue
   sash(g,x,7.24,2.92,2.79,close,brass)
   arch(g,x,8.623,2.92,1.42,shadow)
   g.front(x,2.3,-.079,3.62,3.91,glaze)
   g.block(x-1.981,2.78,-.094,.326,5.48,.327,limestone)
   if(close){
    const style=mod(i+2*j,3),cloth=[wine,'ddaf65','427e77'][style]
    g.front(x,1.87,-.09,3.33,2.85,['2a4343','603e3b','364457'][style])
    fan(g,x,2.17,-.112,1.064,1.064,'dfbb85',18)
    for(let k of [-1,0,1]){
     const u=x+k*.856,y=1.94-.31*Math.abs(k)
     g.front(u,.71,-.13,.795,.47,bone)
     g.front(u,y-.13,-.136,.051,1.45,brass)
     fan(g,u,y+.48,-.142,.161,.212,'e4c3a5',9)
     fan(g,u,y+.65,-.15,.29,.061,cloth,8)
     const c=k===0?cloth:k<0?'f7e3c7':'223337'
     g.quad([[u-.21,y+.31,-.15],[u+.21,y+.31,-.15],[u+.137,y-.15,-.15],[u-.137,y-.15,-.15]],c)
     g.quad([[u-.137,y-.14,-.15],[u+.137,y-.14,-.15],[u+.38,1,-.15],[u-.38,1,-.15]],c)
    }
    for(let t of [-1,1])oblique(g,[x+t*.78-.57,.46],[x+t*.78+.57,3.29],.039,'aa9b83',-.16)
    g.front(x,.36,-.18,3.54,.277,bottle)
   }
   // Sloped canvas, gold piping and scalloped valance.
   for(let k=0;k<7;k++){
    let u=x-1.68+.48*k,c=k%2?'21594f':bottle
    g.quad([[u,4.23,-.16],[u+.48,4.23,-.16],[u+.48,3.41,-1.55],[u,3.41,-1.55]],c)
    g.front(u+.24,3.291,-1.55,.48,.24,c)
    if(close)fan(g,u+.24,3.177,-1.551,.24,.126,c,6,PI,PI)
   }
   g.front(x,3.39,-1.563,3.36,.053,brass)
   if(i%2===1)g.sign(x,4.808,-.166,3.334,.57,'Titche’s',cream,bottle,'italic bold 83px Georgia')
  }
  const radius=j===1?3.42:2.08
  for(let s of [-1,1]){
   g.block(s*(radius+.193),3.11,-.213,.58,6.22,.472,stone)
   g.block(s*(radius+.193),6.2,-.228,.801,.324,.61,bone)
   g.block(s*(w/2-.108),2.69,-.137,.47,5.38,.33,stone)
   if(close)for(let y=6;y<32;y+=.8)g.front(s*(w/2-.147),y,-.083,.66,.074,shadow)
  }
  g.front(0,3.12,-.283,radius*2,6.16,ink)
  for(let [dr,dz,col] of [[.48,.39,shadow],[.34,.43,bone],[.115,.46,brass],[0,.48,bottle]])fan(g,0,6.1,-dz,radius+dr,3.688+dr,col,24,0,PI)
  for(let k=0;k<17;k++){
   let a=k*PI/16
   oblique(g,[radius*cos(a),6.1+3.69*sin(a)],[(radius+.44)*cos(a),6.1+4.12*sin(a)],.067,shadow,-.505)
  }
  fan(g,0,7.74,-.497,1.16,1.16,brass,20)
  fan(g,0,7.74,-.515,1,1,wine,20)
  g.sign(0,7.72,-.54,1.232,1.485,'T',cream,wine,'italic bold 87px Georgia')
  for(let s of [-1,1]){
   g.block(s*radius*.484,1.82,-.305,radius*.94,3.542,.139,bottle)
   const before=g.origin,v=world(before,s*radius*.484,-.33)
   g.set(v.x,v.z,before.yaw);door(g,0,radius*.9,brass);g.origin=before
  }
  if(close)for(let s of [-1,1])tradeSeal(g,s*(radius+.235),2.31,2*j+Number(s>0))
  g.sign(0,5.381,-.508,radius*1.94,1.082,'TITCHE-GOETTINGER',cream,bottle)
  g.block(0,4.062,-1.233,2*radius+.75,.241,2.52,bottle)
  g.front(0,3.951,-2.51,2*radius+.74,.341,brass)
  g.sign(0,3.915,-2.525,2*radius+.56,.59,'T I T C H E ’ S',cream,wine)
  if(j===0||j===2)blade(g,j===0?-15.82:15.82,13.72,'TITCHE’S',wine)
 })
}

// Interpretations of the six trades flanking the entry doors (NR 96000586).
function tradeSeal(g,x,y,k){
 fan(g,x,y,-.501,.381,.381,brass,20)
 fan(g,x,y,-.512,.337,.337,ink,20)
 const line=(u,v,w,h,t=.033)=>oblique(g,[x+u,y+v],[x+w,y+h],t,gold,-.53)
 if(k===0){
  fan(g,x,y,-.526,.086,.163,brass,9)
  for(let s of [-1,1]){
   line(0,.088,s*.185,.113,.057);line(s*.185,.113,s*.27,.22)
  }
 }else if(k===1){
  for(let s of [-1,1])line(.179*s,-.204,.029*s,.251)
  for(let j=0;j<3;j++)line(-.17+.039*j,-.19+.137*j,.17-.039*j,-.19+.137*j)
  line(-.12,.16,.12,.16)
 }else if(k===2){
  line(0,-.215,0,.1)
  for(let s of [-1,0,1])fan(g,x+s*.108,y+.145-.097*Math.abs(s),-.538,.11,.103,cream,8)
 }else if(k===3){
  line(0,-.25,0,.241)
  for(let s of [-1,1])for(let i=0;i<4;i++)line(0,-.15+i*.093,s*.114,-.033+i*.087,.043)
 }else if(k===4){
  line(0,-.25,0,.23)
  for(let s of [-1,1])for(let j=0;j<3;j++)line(0,.24-.123*j,s*(.126+.041*j),.071-.108*j,.047)
 }else{
  for(let i=0;i<8;i++)line(.126*cos(i*PI/4),.126*sin(i*PI/4),.238*cos(i*PI/4),.238*sin(i*PI/4),.072)
  fan(g,x,y,-.55,.17,.17,gold);fan(g,x,y,-.56,.089,.089,ink)
 }
}
// Each building uses its own coordinate system, outward normal along -Z.
const terra='b56d4e',bone='efddbc',buff='d9b17b',oxide='426964',glaze='394958'
function blade(g,x,y,label,bg){
 const o=g.origin,h=1.24*label.length+.42
 g.block(x,y,-1.02,.34,h,1.92,bg)
 for(let s of [-1,1]){
  const v=world(o,x+s*.178,-1.06)
  g.set(v.x,v.z,o.yaw-s*PI/2)
  for(let j=0;j<label.length;j++)g.sign(0,y+h/2-.83-j*1.24,0,1.79,1.24,label[j],cream,bg,'bold 88px Georgia')
  for(let t of [-1,1])g.front(t*.88,y,-.02,.055,h,gold)
 }
 g.origin=o
}
function sash(g,x,y,w,h,detail,trim=bone){
 g.front(x,y,-.061,w,h,glaze)
 if(detail){
  g.front(x,y+h*.17,-.092,w,.061,trim)
  g.front(x,y,-.092,.059,h,trim)
  g.front(x,y-h/2,-.1,w+.16,.12,trim)
 }
}
function arch(g,x,y,w,r,trim=bone){
 fan(g,x,y,-.073,w*.5+.17,r+.17,trim,10,0,PI)
 fan(g,x,y,-.092,w*.5,r,glaze,10,0,PI)
 for(let i=1;i<6;i++)oblique(g,[x,y],[x+cos(i*PI/6)*w/2,y+sin(i*PI/6)*r],.053,trim,-.107)
 g.front(x,y,-.12,w+.16,.091,trim)
}
function door(g,x,w,trim){
 g.front(x,1.88,-.156,w,3.44,ink)
 for(let s of [-1,1]){
  let q=x+s*w*.244
  g.front(q,1.64,-.171,.457*w,2.87,trim)
  g.front(q,1.87,-.18,.394*w,2.21,glaze)
  g.front(x+s*.136,1.52,-.19,.065,.6,gold)
 }
 g.front(x,3.32,-.17,w-.16,.39,'bf9564')
}
const surveyNames={'B4-P01':'E. M. KAHN & CO.','B4-P02':'E. M. KAHN & CO.','B4-P04':'PRINTING','B4-P05':'STUDIO','B4-P06':'BANK','B4-P07':'HOTEL MAURICE','B5-P07':'HATS','B5-P21':'RESTAURANT','C4-P08':'LORCH','C4-P09':'HATS','C4-P12':'FOX COFFEY','C5-P01':'FIDELITY','C5-P02':'FIDELITY','C5-P08':'ST. GEORGE','C5-P09':'WHITMORE HOTEL','C6-P01':'RIO GRANDE NATIONAL','C6-P07':'CHAMBER OF COMMERCE','C7-P01':'HOTEL SOUTHLAND'}
const surveyGrid={'3/1':'B4','4/1':'B5','6/1':'B6','7/1':'B7W','3/0':'C4','4/0':'C5','5/0':'C6','6/0':'C7'}
// Ear clipping for the concave roof outlines. Retain collinear vertices in walls.
function roofOutline(g,pts,h){
 const a=pts.slice(),turn=([x,z],[u,v],[j,k])=>(u-x)*(k-z)-(v-z)*(j-x)
 while(a.length>2){
  const i=a.findIndex((q,i)=>{
   let p=a[mod(i-1,a.length)],r=a[(i+1)%a.length]
   if(Math.abs(turn(p,q,r))<1e-6)return true
   if(turn(p,q,r)<0)return false
   return !a.some(t=>t!==p&&t!==q&&t!==r&&turn(p,q,t)>=-1e-7&&turn(q,r,t)>=-1e-7&&turn(r,p,t)>=-1e-7)
  })
  if(i<0)throw Error('Invalid roof '+JSON.stringify(pts))
  for(let j of [i-1,i,i+1]){
   let [x,z]=a[mod(j,a.length)]
   g.vert([x,h,z],rgb('8a7a6b'),[-1,-1])
  }
  a.splice(i,1)
 }
}
function traceSection(g,r,zone,close){
 const {p,n,h,id}=r,back=id.includes('-R'),k=Number(id.slice(-2)),bank=zone==='B7W'&&k>=9&&!back
 const wall=bank?'e2c79f':back?'9b765e':r.stone?stone:[terra,'a15a42','ba8964','965443','c29371','bc8160'][k%6]
 g.set()
 roofOutline(g,p,h)
 const first=Math.min(4.65,h-.35),floor=(h-first)/Math.max(1,n-1)
 for(let i=0;i<p.length;i++){
  let [x,z]=p[i],[u,v]=p[(i+1)%p.length],w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
  g.set((x+u)/2,(z+v)/2,a)
  g.quad([[-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0]],wall,.84+.14*cos(a-.6))
  if(back||w<1.8)continue
  const edge=(x,z)=>Math.min(Math.abs(x-(zone==='B7W'?667:1e6)),curb({x,z}))
  const street=edge(x,z)<13.6&&edge(u,v)<13.6&&edge((x+u)/2,(z+v)/2)<14
  if(!street&&!bank&&n<4)continue
  const bays=Math.max(1,Math.round(w/(bank?2.64:3.06))),pitch=w/bays,detail=close&&street
  if(detail||n>4){
   g.block(0,h-.19,-.058,w,.285,.38,bone)
   g.front(0,h-.53,-.064,w,.11,stone)
  }
  for(let b=0;b<bays;b++){
    const x=(b-(bays-1)/2)*pitch
    if(bank||n>=6&&detail)g.front(x,first+(h-first)/2,-.027,pitch*.76,h-first-.8,bank?'907759':'805745')
    for(let f=1;f<n;f++){
     let y=first+(f-.5)*floor
     sash(g,x,y,pitch*.58,floor*.618,detail&&(f<5||bank),bank?biscuit:stone)
     if(detail&&f===n-1&&n>2)arch(g,x,y+floor*.22,pitch*.58,.44)
    }
    if(street){
     sash(g,x,1.985,pitch-.31,3.14,detail,ink)
     if(detail&&bank)g.pole(x-pitch*.445,.19,-.14,.166,4.5,bone,8)
    }
  }
  if(!street||w<3.2)continue
  const sign=bank?'REPUBLIC NATIONAL BANK':surveyNames[id]||namesByRow[zone[0]==='B'?0:1][1+mod(k*3+i+n,11)]
  let bg=bank?ink:palette[mod(k+n,5)]
  g.front(0,3.98,-.16,w,.96,bg)
  if(w>=5||!bank)g.sign(0,3.99,-.184,Math.min(w*.88,Math.max(3,sign.length*.685)),.79,sign,cream,bg)
  if(detail){
   door(g,0,Math.min(2.25,w*.5),bank?brass:ebony)
   if(!bank&&k%3!==2){
    g.block(0,3.27,-.79,w-.24,.17,1.53,bg)
    g.front(0,3.18,-1.57,w-.24,.205,bg)
    g.front(0,3.094,-1.588,w-.24,.048,cream)
   }
   if(w>6&&n>=3&&k%3===1)escapeLadder(g,0,h)
  }
  if(id==='B4-P07'&&cos(a)>.99)blade(g,w*.32,11,'MAURICE','832421')
  if(id==='C7-P01'&&cos(a)<-.98)blade(g,-w*.35,12,'SOUTHLAND','832421')
 }
 g.set()
}
function lantern(g,x,y,z,r,c){
 g.pole(x,y,z,r*.85,r*.98,bone,12)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  g.pole(x+r*.84*cos(a),y,z+r*.84*sin(a),r*.075,r,stone,6)
 }
 for(let j=0;j<5;j++)g.pole(x,y+r*(1+j*.2),z,r*cos(j*PI/10),r*.21,c,12,r*cos((j+1)*PI/10))
 g.pole(x,y+1.93*r,z,.13,1.43,brass)
}

// Shared structural bays. Style, wall returns, entrance face and floor count
// are selected separately for each mass. Rear party walls stay blank.
function masonry(g,close,x,z,w,d,n,h,color,kind,title='',face=0,omit=-1,base=0){
 g.set()
 g.block(x,base+h*.5,z,w,h,d,color)
 const deco=kind==='deco',gothic=kind==='gothic',mill=kind==='mill',arcade=kind==='arcade',hotel=kind==='hotel',ice=kind==='cold'
 const trim=gothic?china:mill?stone:deco?buff:bone
 if(!deco){
  g.block(x,base+h-.28,z,w+.73,.34,d+.73,trim)
  g.block(x,base+h-.722,z,w+.36,.21,d+.36,stone)
 }
 elevations(g,x,z,w,d,(span,j)=>{
  if(j===omit)return
  const ground=base?0:Math.min(h*.5,4.9),step=(h-ground)/(n-(base?0:1))
  const bays=Math.max(2,Math.round(span/(mill?5.7:arcade?4.6:hotel?2.83:3.49))),bw=span/bays
  const front=face===j,archway=arcade&&front,det=close&&(front||!mill)
  const rail=deco||gothic||arcade
  if(!base){
    g.front(0,4.68,-.105,span,.36,trim)
    g.front(0,.51,-.107,span,.71,stone)
  }
  for(let k=0;k<bays;k++){
   const t=bw*(k+.5-bays/2),x=t-bw/2
   let start=archway?4:base?0:1
   if(!base){
    if(mill||ice){
     g.front(t,2.42,-.08,bw*.82,3.65,ebony)
     if(close){
      for(let m=0;m<6;m++)g.front(t,1+m*.51,-.118,bw*.783,.427,'665952')
      g.block(t,.608,-.48,bw*.92,.55,.98,'90795f')
     }
    }else{
     sash(g,t,2.192,bw*.826,3.952,det,brass)
     if(det&&k%3===1)door(g,t,bw*.56,brass)
    }
   }
   if(ice&&k>0&&k<bays-1)continue
   if(archway){
     sash(g,t,8.09,bw*.71,7.11,det,oxide)
     arch(g,t,11.6,bw*.71,2.13)
     for(let r=0;r<3;r++)g.front(t,5+r*3.07,-.1,bw*.82,.64,oxide)
   }
   if(rail){
    let y=base+ground
    g.front(t,(base+h+y)/2,-.032,bw*.768,h-ground-.93,arcade?oxide:deco?'644639':'ae8c68')
    let crown=gothic?1.4+Number(k%3===0)*1.54:deco?.48+Number(k%3===0)*.96:0
    g.block(x+.15,base+(h+crown)/2,-.093,.35,h+crown,.47,gothic?china:color)
    if(gothic)g.pole(x+.15,h+crown,-.145,.345,1.35,stone,4,.037)
    if(close){
     g.front(x+.15,base+h*.52,-.343,.092,h*.9,trim)
     for(let s of [-1,1])g.front(t+s*bw*.394,base+h*.52,-.11,.085,h*.928,trim)
    }
   }
   for(let f=start;f<n;f++){
    const y=base+ground+step*(f-(base?0:1)+.47)
    const wide=bw*(mill?.81:rail?.64:hotel?.51:.59),high=step*(mill?.52:.624)
    sash(g,t,y,wide,high,det&&(f<6||f>=n-2),mill?ink:gothic?bone:stone)
    if(f===n-1&&(hotel||gothic||arcade||kind==='roman'))arch(g,t,y+.28*step,wide,.52,trim)
    if(mill&&close)for(let s of [-1,1])g.front(t+s*wide*.25,y,-.11,.067,high,ink)
    if(gothic&&front&&det&&f%3===1)g.front(t,y-step*.401,-.136,bw*.727,.18,bone)
   }
   if(close&&!rail&&!mill&&!ice)g.block(t,h-.921,-.143,.4,.45,.43,trim)
  }
  if(front&&title){
   const wide=Math.min(span*.92,Math.max(9,title.length*.863)),bg=hotel?claret:deco?ink:oxide
   if(close)for(let i of [-1,0,1])door(g,i*2.23,2.16,brass)
   g.block(0,4.028,-.81,wide,.38,1.773,bg)
   g.sign(0,4.1,-1.71,wide,1.014,title,cream,bg)
   g.front(0,4.598,-1.727,wide,.052,brass)
   if(hotel)blade(g,span*.37,12.6,'HOTEL',claret)
  }
 })
}
function county(g,close){
 masonry(g,close,-60,116,31,32,5,22,'b09078','roman','CRIMINAL COURTS',0)
 masonry(g,close,-28,132,31.75,64,6,24.84,'d1bd9f','civic','COUNTY RECORDS',3)
 masonry(g,close,-60,150,30.8,27,3,14,'a88d74','civic')
 g.set(-60,100)
 for(let i=-3;i<=3;i++){
   g.pole(i*3.116,4.91,-.412,.434,12.76,bone,10,.341)
   for(let y of [5.13,17.69])g.block(i*3.116,y,-.422,1.03,.47,1.05,bone)
 }
 g.block(0,18.28,-.288,21.2,.82,1.61,stone)
 g.set()
}
function oldRed(g,close){
 const red='a84229',pinkStone='d89069',slate='3c4b54'
 masonry(g,close,-44,44,40,46,4,21.9,red,'roman')
 // Hipped roof and corner towers. No central clock in the study period.
 const ring=[[-65,22,20],[-23,22,20],[-23,22,68],[-65,22,68]]
 for(let i=0;i<4;i++){
   const q=ring[i],r=ring[(i+1)%4],ridge=p=>[-44,31,44+Math.sign(p[2]-44)*8]
   g.quad([q,r,ridge(r),ridge(q)],slate,.75+.1*i)
   g.pole(q[0],0,q[2],4.287,23.32,red,16)
   for(let y of [1.4,5.14,10.6,16.21,21.5,23.31])g.pole(q[0],y,q[2],4.44,.36,y>20?pinkStone:'877c73',16)
   for(let k=0;k<12;k++){
    const a=k*PI/6
    g.set(q[0]-sin(a)*4.18,q[2]-cos(a)*4.18,a)
    for(let f=0;f<4;f++){
      sash(g,0,3.14+f*5.3,1.21,2.74,close,pinkStone)
      if(f===3||close)arch(g,0,4.49+f*5.3,1.21,.62,pinkStone)
    }
   }
   g.set()
   g.pole(q[0],23.66,q[2],4.74,1.85,slate,16,3.45)
   g.pole(q[0],25.51,q[2],3.45,9.14,slate,16,.05)
   g.pole(q[0],34.65,q[2],.108,1.36,brass)
 }
 elevations(g,-44,44,40,46,(w,j)=>{
  g.block(0,10.9,-1.83,15,21.8,4.39,red)
  g.quad([[-7.5,21.8,-4.02],[7.5,21.8,-4.02],[0,30,-4.02],[0,30,-4.02]],red)
  const prev=g.origin,p=world(prev,0,-4.03)
  g.set(p.x,p.z,prev.yaw)
  for(let s of [-1,1])oblique(g,[s*7.85,21.52],[0,30.2],.55,slate,-.16)
  rosette(g,0,24.6,-.11,1.44)
  for(let y of [1.6,6.36,11.56,16.36,21.55])g.block(0,y,0,15.11,.35,.346,pinkStone)
  if(close)for(let m=1;m<40;m++)g.front(0,.54*m,-.012,14.96,.047,'773a30')
  for(let k=-1;k<=1;k++){
   for(let y of [8.42,13.38,18.31]){
    sash(g,k*4.47,y,2.5,2.46,close,pinkStone)
    arch(g,k*4.47,y+1.22,2.5,1.14,pinkStone)
   }
   arch(g,k*4.44,3.55,3.7,1.95,stone);door(g,k*4.44,3.67,terra)
   g.pole(k*4.44-2.14,.13,-.2,.285,3.51,'867569')
  }
  g.sign(0,6.21,-.25,12.4,.779,'DALLAS COUNTY',bone,'833a28')
 })
}
function cityHall(g,close){
 masonry(g,close,1100,44,52,54,5,24.89,'ddd0ae','civic','',1,1)
 g.set(1074,44,PI/2)
 for(let i=0;i<14;i++)g.block(0,.16+i*.148,-5.46+i*.302,27,.22,1.02,stone)
 for(let i=-6;i<=6;i++){
  for(let m=0;m<4;m++)sash(g,i*4,4.53+m*4.45,2.58,2.986,close,brass)
  if(Math.abs(i)<=1){g.front(i*4,4.02,-.169,3.23,3.61,brass);g.front(i*4,4.16,-.18,3,2.83,ink);g.front(i*4,4.16,-.19,.108,2.83,brass)}
 }
 for(let x of [-13,-9.5,-6,-2.5,2.5,6,9.5,13]){
   g.pole(x,2.03,-2.18,.838,15.53,bone,12,.656)
   for(let y of [2.12,2.58,17.24,17.78])g.pole(x,y,-2.18,.984,.47,stone,12)
 }
 for(let y of [2.18,6.58,11.02,15.48,22.91])g.block(0,y,-.135,54,.194,.406,stone)
 for(let s of [-1,1])for(let i=0;i<3;i++)for(let j=1;j<4;j++)g.block(s*(16+i*4),2.95+j*4.451,-.166,2.99,.22,.403,bone)
 g.block(0,19.24,-1.71,29.62,2.77,3.47,bone)
 g.sign(0,19.33,-3.46,18,1.41,'MUNICIPAL BUILDING','715039',bone)
 for(let x=-14;x<=14;x++)g.block(x,20.7,-3.28,.48,.51,.619,stone)
 g.block(0,21.15,-1.6,30.4,.474,4.62,bone)
 g.set()
}

function freightFour(g,close){
 const p=[[632,-252],[673,-252],[689,-197],[628,-189]]
 roofOutline(g,p,29.35)
 for(let i=0;i<4;i++){
  const [x,z]=p[i],[u,v]=p[(i+1)%4],w=Math.hypot(u-x,v-z),n=i===0?6:9
  g.set((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
  g.front(0,14.675,0,w,29.35,i%2?'bd9667':'d9b888')
  for(let j=0;j<n;j++){
   let t=w*((j+.5)/n-.5)
   g.block(t-w/n/2,14.72,-.073,.62,29.44,.36,buff)
   for(let k=1;k<8;k++){
    sash(g,t,3.347+3.359*k,w/n-.97,1.93,close,ink)
    if(close)for(let m of [-2,-1,1,2])g.front(t+m*(w/n-.97)/6,3.347+3.359*k,-.11,.055,1.93,ink)
   }
   g.front(t,2.41,-.074,w/n-1.12,3.56,i===0&&j>=4?ink:'806049')
   g.block(t,.637,-.614,w/n-.64,.88,1.29,stone)
  }
  g.block(0,28.96,0,w,.547,.548,bone)
  if(!i)g.sign(-6.22,4.54,-.337,15,.96,'SANTA FE   •   No. 4',cream,ink)
  g.set()
 }
}
function* heritage(g,a,b,close){
 const key=a+'/'+b,zone=surveyGrid[key]
 const mass=(...args)=>masonry(g,close,...args)
 if(zone){
  for(const r of SECTIONS[zone]){
    traceSection(g,r,zone,close)
    if(close&&r.id.includes('-P'))yield null
  }
  if(zone==='B7W'){
   lantern(g,657.23,70.71,111,4.91,oxide)
   mass(681.5,132,21,64,4,17.14,'b48761','roman')
  }
  return true
 }
 switch(key){
  case '11/1':
   titche(g,close)
   yield null
   mass(1030.15,114,27.63,28,3,14.34,'ca9768','roman','',0,1)
   mass(1030.15,146,27.63,35.83,14,54.92,'ba8261','hotel','WHITE PLAZA',2,1)
   break
  case '-1/2':
   mass(-52,212,48,48,7,29.7,'9f5337','mill','501  ELM')
   g.block(-52,5.384,187.97,48.61,.44,.873,stone)
   g.block(-52,28.46,212,49.13,.68,49.13,'86462f')
   roofTank(g,-65,215,29.7)
   break
  case '-1/1':county(g,close);break
  case '-1/0':oldRed(g,close);break
  case '8/1':
   mass(731,116,30,32,17,65.34,'e3cca5','gothic','KIRBY BUILDING')
   yield null
   for(let s of [-1,1]){
    g.block(731+12*s,66.11,115,5.32,2.08,29.522,china)
    for(let z of [101,129])g.pole(731+12*s,67.15,z,1.76,4.02,stone,4,.135)
   }
   mass(763.17,116,33.63,32,4,17.41,'b47858','roman')
   mass(748,148.15,64,31.57,5,21.31,'c69976','roman')
   break
  case '12/0':cityHall(g,close);break
  case '5/-1':
   mass(484,-27.2,62,30.4,20,76,'c6986b','arcade','SANTA  FE',2,0)
   yield null
   mass(484,-59.3,62,33.42,10,39.97,'b88352','mill','',0,2)
   g.block(484,76.48,-27.2,56,1.24,27,stone)
   for(let s of [-1,1]){
    g.block(484+s*27,77,-27,7,2.61,28,buff)
    g.pole(484+s*27,78.14,-16,4.75,3.8,terra,4,.3)
   }
   break
  case '5/-2':
   mass(484,-132,62,64,10,40.7,'a46747','mill','SANTA FE   •   No. 2',2)
   g.block(462,41.54,-144,13,2.38,19,terra);roofTank(g,471,-123,40.7);break
  case '5/-3':
   mass(484,-220,56,59,8,31.4,'ae7757','cold','COLD STORAGE',2)
   g.block(484,33,-224,17,3.4,16,'a66e51')
   for(let k=-2;k<=2;k++)g.pole(484+k*2.4,34.7,-223,.551,1.68,ink)
   break
  case '7/-3':freightFour(g,close);break
  case '8/-1':
   mass(732,-44,32,64,18,68.3,'bf8964','hotel','THE  BAKER',2)
   for(let y of [5.34,12.04,55.76,66.9])g.block(732,y,-44,32.94,.44,64.86,bone)
   g.block(732,69.133,-41,22,2.76,32,stone)
   for(let k=0;k<5;k++)g.pole(715.44,.15,-14.4-k*3.45,.24,4.33,stone,8)
   g.block(715.59,4.49,-21.17,1.83,.26,17,stone)
   yield null
   mass(764.12,-44,31.76,64,3,14,'c9a078','deco','DALLAS POWER & LIGHT',2)
   mass(764.12,-61,29.77,29.93,12,43.6,'be9257','deco','',0,-1,14)
   mass(764.12,-61,24.04,24.12,3,10.49,'c19959','deco','',0,-1,57.6)
   mass(764.12,-61,15,17,2,7.7,'cba258','deco','',0,-1,68.09)
   g.set(764.12,-12,PI)
   for(let x of [-13,-8,-3,3,8,13])g.block(x,7.14,-.43,.963,14.27,.92,buff)
   g.set()
   break
  case '8/-2':
   mass(741,-132,50,59,5,22.07,'bc8662','deco','SOUTHWESTERN BELL',1)
   mass(737,-132,40,33,13,47.1,'b58557','deco','',1,-1,22.07)
   mass(737,-132,31,25,3,11,'c49468','deco','',1,-1,69.17)
   g.block(737,82.17,-132,16,4.61,16,'b38965')
   for(let k of [-1,1])g.block(737+11.61*k,81.71,-132,3.41,3.21,24,stone)
   break
  case '9/-2':
   mass(836,-113,64,26,8,33.385,'a65638','roman','INTERURBAN BUILDING',2)
   g.set(836,-100,PI)
   g.block(0,3.72,-.82,62,.22,1.91,oxide)
   for(let i=-9;i<=9;i++)g.cable([i*3.16,5.19,0],[i*3.16,3.84,-1.74],.046,ink)
   g.set()
   for(let t of [-1,0,1]){
    const x=836+t*19.86
    for(let s of [-1,1]){
     for(let k=0;k<5;k++)g.pole(x+s*8.63,.16,-130.2-7.71*k,.177,5.02,ink,6)
     g.quad([[x+s*9.91,5,-126],[x+s*9.91,5,-163],[x,7,-163],[x,7,-126]],'536162')
    }
    g.block(x,2.4,-145,15,4.8,32,'734e3a')
    g.front(x,2.29,-161.038,13,4.1,ink)
   }
   break
  default:return false
 }
 return true
}

