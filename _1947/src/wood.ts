// Wood to Young. Mapped plan outlines take priority over the inferred trim.
function woodFace(g,r,w,j,close,lo,hi,front){
 const id=r.id,h=r.h,pale='e7d8b8',brown='87513e'
 if(r.f==="reserve"){
  g.front(0,h/2,-.015,w,h,"dfd3bb")
  for(let y of [1.1,5.43,18.94,19.44,20.49,28.3])g.block(0,y,-.1,w+.06,y===19.44?.58:.24,y===19.44?1.08:.46,"f5e8cd")
  if(w<1)return true
  let n=Math.max(1,Math.round(w/2.73)),step=w/n
  for(let k=0;k<n;k++){
   let x=step*(k+.5-n/2)
   for(let y of [3.12,7.48,10.59,13.7,16.81,22.53,26.08])sash(g,x,y,step*.54,y<4?2.97:2.03,close,"b2a58e")
   if(close&&step>1)rosette(g,x,18.53,-.103,.31)
   if(w>6)g.block(x-step*.47,11.95,-.087,.17,13.12,.28,"c9b89b")
  }
  return true
 }
 if(r.f==='sanctuary'){
  g.front(0,(lo+hi)/2,-.012,w,hi-lo,'d8ccb3')
  for(const y of [.71,2.14,10.62,11.1,12.5,13.36])g.block(0,y,-.1,w,.23,.33,pale)
  if(w<2)return true
  const entry=(j===2&&w>5)||(j===3&&w>10)
  const n=entry?3:Math.max(1,Math.floor(w/3.25)),step=w/n
  for(let k=0;k<n;k++){
   const x=(k-(n-1)*.5)*step,a=Math.min(2.04,step*.64)
   if(entry)door(g,x,Math.min(step*.65,1.66),brown)
   const base=entry?4.4:2.63
   g.front(x,(base+8.57)/2,-.07,a,8.57-base,'293d53')
   arch(g,x,8.57,a,a/2,pale)
   for(let t=-1;t<=1;t++){
    const b=x+t*a*.284
    g.front(b,(base+8.57)/2,-.115,.047,8.57-base,pale)
    if(close)for(let v=0;v<4;v++){
     const y=base+(v+.5)*(8.57-base)/4
     g.front(b,y,-.123,a*.172,(8.57-base)/5,['49687a','714441','577172','bd884b'][(t+v+1)%4])
     fan(g,b,y,-.131,.081,.13,brass,6)
    }
   }
   g.block(x-step*.48,6.34,-.15,.26,8.51,.29,pale)
  }
  return true
 }
 if(!front||w<2.1)return false
 if(id==='F6-P11'&&j===1){
  g.front(0,2.19,-.01,w,4.15,brown)
  g.block(0,h-.17,-.131,w,.34,.36,pale)
  const a=w*.46
  g.quad([[-a,h,-.12],[a,h,-.12],[0,h+.85,-.12],[0,h+.85,-.12]],'ccb891')
  for(let s of [-1,1])oblique(g,[a*s,h],[0,h+.85],.19,pale,-.19)
  g.front(-w*.322,1.58,-.09,1.16,2.85,ink)
  g.front(-w*.322,1.92,-.104,.96,1.82,glaze)
  g.front(w*.121,1.88,-.092,w*.59,2.24,'314f5b')
  for(let k=0;k<4;k++)g.front(w*(-.17+k*.194),1.88,-.124,.059,2.27,pale)
  for(let k=0;k<7;k++)g.front(w*(k-3)*.12,3.32,-.096,w*.112,.52,'51707c')
  return true
 }
 if(id==='F6-P21'||id==='F8-P04'||id==='F7W-P01'||id==='F7W-P08'||id==='F8-P01'){
  const n=Math.max(2,Math.round(w/2.49)),step=w/n,dk=id==='F7W-P01'
  g.front(0,(h+.12)/2,-.018,w,h-.12,dk?'a17e62':brown)
  for(let k=0;k<=n;k++){
   const x=(k-n/2)*step
   g.block(x,h/2,-.139,.24,h,.31,pale)
   if(k===n)continue
   if(k===Math.floor(n/2))door(g,x+step/2,Math.min(step*.82,2.1),brass)
   else sash(g,x+step/2,2,step*.78,2.68,close,pale)
   for(let q=1;q<r.n;q++)sash(g,x+step/2,4+(q-.5)*(h-4.7)/(r.n-1),step*.7,(h-4.7)/(r.n-1)*.72,close,pale)
  }
  for(const y of [3.71,h-.71,h-.13])g.block(0,y,-.12,w+.18,.23,.47,pale)
  if(id==='F6-P21')g.sign(0,4.09,-.22,w*.87,.55,'LABOR TEMPLE',ebony,'d7bd93')
  return true
 }
 return false
}
function portico(g,r){
 const [a,b]=r.front,w=trimEdge(g,...a,...b),x=w*.53,d=r.id==='F7E-X01'?2.5:1.53
 const pale='ede0c1',cream2='cfbb98'
 for(let i=0;i<4;i++)g.block(0,.204+i*.123,(d-1.48+i*.28)/2,w+.42,.134,d+1.48-i*.28,cream2)
 for(let k of [.09,.36,.64,.91]){
  const u=(k-.5)*w,rad=Math.min(.364,w*.055)
  g.block(u,.75,0,rad*2.65,.38,rad*2.65,pale)
  g.pole(u,.94,0,rad,9.16,pale,16,rad*.81)
  for(const y of [1,1.19,9.87,10.21,10.44,10.7])g.pole(u,y,0,rad*(y<9?1.12:1.28),.14,cream2,16)
  for(let j=0;j<8;j++){
   let a=j*PI/4
   g.pole(u+cos(a)*rad,10.006,sin(a)*rad,.048,.65,pale,6,.145)
  }
  g.block(u,10.81,0,rad*2.95,.21,rad*2.95,pale)
 }
 for(const [y,h,c] of [[11.02,.26,pale],[11.56,.84,cream2],[12.08,.21,pale]])
  g.block(0,y,d*.5-.24,w+.58,h,d+.66,c)
 if(r.id==='F7E-X02')g.sign(0,11.55,-.581,4.65,.5,'G O D   I S   L O V E','594938',cream2)
 g.quad([[-x,12.18,-.58],[x,12.18,-.58],[0,r.h,-.58],[0,r.h,-.58]],'d1c19e')
 for(const s of [-1,1]){
  oblique(g,[x*s,12.18],[0,r.h],.2,pale,-.64)
  g.quad([[x*s,12.18,-.6],[x*s,12.18,d],[0,r.h,d],[0,r.h,-.6]],'948a77')
 }
}
function sanctuaryRoof(g,r){
 const [x,z,u,v]=surveyBounds(r),cx=(x+u)/2,cz=(z+v)/2
 const ring=(i,y,f)=>[cx+(u-x)*.5*cos(i*PI/16)*f,y,cz+(v-z)*.5*sin(i*PI/16)*f]
 for(let i=0;i<32;i++){
  const band=(y,h,t,k,c)=>g.quad([ring(i,y,t),ring(i+1,y,t),ring(i+1,h,k),ring(i,h,k)],c,.85+.14*cos(i*PI/16))
  band(r.y,15.9,1,1,i%2?'887861':'dfd2b6')
  band(15.87,16.18,1.06,1.06,'f0dcb4')
  for(let a=0;a<8;a++){
   const p=a*PI/16,q=p+PI/16
   band(16.18+3.936*sin(p),16.18+3.936*sin(q),cos(p),cos(q),i%4?'677674':'536761')
  }
 }
}

function reserveEntry(g,r){
 g.set(716,-200.315,PI/2)
 for(const [x,z] of r.columns){
  const a=-z-200.315
  g.block(a,.54,.12,.92,.86,.91,'cbbca4')
  g.pole(a,.9,.12,.409,17.22,'e9dbc1',12,.354)
  for(const y of [1,1.29,17.87,18.14,18.5])g.pole(a,y,.12,.5,.22,'d6c5aa',12)
  g.block(a,18.8,.12,1,.31,1,'ede2c8')
 }
 g.block(0,22.87,.97,8.38,7.905,2.16,'d7c9b4')
 for(const y of [19.13,20.46,26.71])g.block(0,y,.86,8.91,.37,2.67,'f3e8cd')
 g.sign(0,19.84,-.16,8,.71,'FEDERAL RESERVE BANK',ink,'d7c9b4')
 for(let j=-1;j<=1;j++)for(let y of [22.04,24.95]){
  g.front(2.31*j,y,-.16,1.32,1.94,'384757')
  g.front(2.31*j,y,-.19,.067,1.94,'d7c9b4')
 }
}
