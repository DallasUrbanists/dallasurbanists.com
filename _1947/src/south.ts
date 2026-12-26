// South of Commerce. Elevation patterns are fitted to exposed survey edges.
// Orientation is the wall's outward normal. The opposite side retains service bays.
const southernStone={gas:'c29c75',lonegas:'994e32',cotton:'a96c49',santatwo:'d6b984',power:'c69662',santafe:'c5986c',baker:'b77c51',freight:'b47d51',carnegie:'c0936c',bell:'b98c57',allen:'955f43',bluitt:'cb9969',interurban:'a65638',exchange:'965438'}
function southFront(g,r,w,j,close){
 const f=r.f,h=r.h,brick=southernStone[f],ivory='ebd4ac',oxide='426d62'
 if(!brick||w<2.2||h<6)return false
 const belt=(y,d=.21,depth=.33,c=ivory)=>g.block(0,y,-depth*.36,w+.05,d,depth,c)
 const pilaster=(x,y,a,d=.34,c=ivory)=>g.block(x,y,-.12,d,a,.34,c)
 const title=(label,y)=>g.sign(0,y,-.361,Math.min(.88*w,label.length*.49),.74,label,cream,'244239')
 const rhythm=(n,func)=>{for(let i=0;i<n;i++)func((i+.5-n/2)*w/n,w/n,i)}
 const arcade=(n,base,rise)=>rhythm(n,(x,d,k)=>{
  g.front(x,base/2,-.051,d*.716,base,glaze)
  arch(g,x,base,d*.716,rise,ivory)
  if(close)for(let a of [-.19,0,.19])g.front(x+d*a,base/2,-.087,.059,base,ivory)
  if(k===Math.floor(n/2)&&d>2)door(g,x,Math.min(2.12,d*.72),brass)
  for(let s of [-1,1])pilaster(x+s*d*.432,(base+rise)/2,base+rise,.24)
 })
 if(f==='gas'||f==='lonegas'){
  const deco=f==='gas',n=Math.max(1,Math.round(w/(deco?2.6:2.18))),t=deco?'e8d3ad':'c58d66'
  rhythm(n,(x,d,k)=>{
   g.front(x,2.23,-.043,d*.734,3.55,glaze)
   if(k===Math.floor(n/2)&&w>4)door(g,x,Math.min(1.94,d*.78),brass)
   else g.front(x,2.25,-.087,.058,3.59,brass)
   pilaster(x+d*.45,h*.5,h-.07,deco?.32:.22,t)
   if(deco)g.block(x+d*.45,h-.55,-.12,.45,1.59,.54,ivory)
  })
  lights(g,w,5.01,h-1.29,n,r.n-1,1,deco?'637877':'70594b')
  belt(4.43,.48,.45);belt(h-1.09,.2,.39,t);belt(h-.18,.32,.5)
  if(!deco)belt(15.05,.36,.56)
  if(!deco&&j===0&&w>9)title('LONE STAR GAS',4.45)
  return true
 }
 if(f==='cotton'||f==='santatwo'){
  const santa=f==='santatwo',count=Math.max(1,Math.round(w/(santa?4.17:4.54)))
  if(!r.y)rhythm(count,(x,d,i)=>{
   g.front(x,2.04,-.02,d*.83,3.76,'354549')
   if(!santa&&j===2&&i===0&&w>6)door(g,x,Math.min(2.12,d*.72),brass)
   else for(let n=0;n<4;n++)g.front(x,1.18+.47*n,-.062,d*.78,.433,'615345')
   pilaster(x+d*.465,2.18,4.34,.37,'ac9074')
  })
  if(r.y)rhythm(count,(x,d,i)=>{
   g.block(x+d*.452,2.27,.28,.39,4.48,.48,'b39d7d')
   g.block(x+d*.452,4.14,.28,.79,.55,.8,'dbc7a9')
  })
  const stripe=santa?'ccb383':'c78e63'
  belt(4.62,.38,.51);belt(h-1.12,.15,.42);belt(h-.12,.25,.47)
  lights(g,w,4.92,h-1.17,count,r.n-1,1,santa?'526059':'4b5756')
  rhythm(count,(x,d,k)=>{
   pilaster(x+d*.45,(h+3.36)/2,h-5.83,santa?.31:.42,stripe)
   if(close)for(let t of [-.21,.21])for(let i=0;i<r.n-1;i++){
    const step=(h-6.09)/(r.n-1)
    g.front(x+t*d,4.92+(i+.5)*step,-.14,.046,.66*step,'384345')
   }
  })
  if(santa&&j===0&&w>16)title('SANTA FE   •   No. 2',4.77)
  return true
 }
 if(f==='santafe'&&j===2&&w>12){
  // D99 and D147. Five paired groups between the two end bays.
  arcade(7,9.89,2.9);belt(13.32,.5,.62);belt(14.43,.26)
  rhythm(7,(x,d,k)=>{
   let bays=k===0||k===6?2:3
   g.front(x,47.52,-.052,d*.81,65.15,oxide)
   let o=g.origin
   let q=world(o,x,-.04);g.set(q.x,q.z,o.yaw)
   lights(g,d*.79,15.25,80.02,bays,15,1,'658677')
   g.origin=o
   for(let s of [-1,1])pilaster(x+s*d*.445,48.3,68.82,.31,'d7b782')
   if(close)for(let a=0;a<3;a++)g.block(x+(a-1)*.68,84.2,-.139,.34,2.11,.42,ivory)
  })
  belt(80.44,.54,.61);belt(86.86,.63,.98)
  for(let s of [-1,1])g.block(s*w*.422,h+.44,.74,w*.148,1.33,1.7,brick)
  return true
 }
 if(f==='baker'){
  let n=Math.max(2,Math.round(w/3.35))
  g.front(0,4.71,-.025,w,9.18,'ddc49e')
  arcade(n,5.51,1.52);belt(8.78,.53,.73);belt(9.42,.21)
  lights(g,w,9.82,h-3.1,n*2,r.n-3,1,brick)
  rhythm(n,(x,d,k)=>{
   pilaster(x-d*.5,h*.5+3,h-13,.22,brick)
   if(close)g.block(x,h-1.39,-.26,d*.31,1.61,.57,ivory)
  })
  belt(h-2.78,.56,1.03);belt(h-.3,.57,1.27);belt(h-2.11,.2,.84,'85583a')
  if(j===2&&w>19){title('THE BAKER',7.98);g.block(0,4.21,-1.32,w*.4,.31,2.67,oxide)}
  return true
 }
 if(f==='power'||f==='bell'||f==='allen'){
  const bell=f==='bell',power=f==='power',dark='423d39'
  const first=bell?8.68:power?5.89:10.47,cap=power?.95:3.04,n=Math.max(2,Math.round(w/(bell?3.78:3.05)))
  g.front(0,first/2,-.018,w,first,f==='allen'?ivory:power?dark:'544e43')
  if(f==='allen'){arcade(n,6.74,1.63);belt(first,.41,.76)}
  else{
   let main=bell&&j===1&&w>16||power&&r.id==='D5C-P02'&&j===2
   if(bell&&main)arcade(n,5.22,1.78)
   else lights(g,w,.82,first-.5,n,1,3,'6b6558')
   if(main){
    g.front(0,2.21,-.142,3.3,4.42,dark);door(g,0,2.21,brass)
    if(bell){
     // Small bell relief in the granite arch
     g.pole(0,4.64,-.283,.53,.89,'d2a45b',10,.28)
     g.pole(0,4.46,-.283,.165,.2,brass,8)
    }else title('POWER & LIGHT',4.91)
   }
   belt(first,.2,.38)
  }
  const end=h-cap,rows=Math.max(1,r.n-(power?1:bell?2:3))
  if(end>first+.4)lights(g,w,first+.21,end,n*2,rows,1,brick)
  rhythm(n,(x,d,k)=>{
   let top=h-(power?.22:.59)
   pilaster(x-d*.48,(first+top)/2,top-first,.38,brick)
   if(close||power)pilaster(x-d*.48,(first+top)/2,top-first-.81,.12,'e5c08d')
   if(!power)g.block(x,h-cap*.55,-.137,d*.81,cap*.75,.32,ivory)
   if(close)for(let k of [-1,0,1])g.front(x+k*d*.17,h-.88,-.311,.125,.84-.19*Math.abs(k),oxide)
  })
  belt(h-.22,.26,.44)
  return true
 }
 if(f==='carnegie'&&w>5){
  const n=Math.max(3,Math.round(w/3.65))
  belt(.78,.91,.49,'a17454');arcade(n,4.26,1.35)
  belt(6.06,.26,.49);lights(g,w,6.44,h-1.19,n,1,2,brick)
  belt(h-.98,.42,.64);belt(h-.19,.46,.89)
  if(j===3&&w>12){
   title('PUBLIC LIBRARY',6.04)
   for(let s of [-1,1])g.pole(1.8*s,.47,-.64,.221,5.06,stone,9)
   for(let i=0;i<3;i++)g.block(0,.19+.11*i,-.53,4.49,.146,2.04-.37*i,stone)
   g.block(0,5.59,-.499,4.59,.4,1.3,bone)
  }
  return true
 }
 if(f==='bluitt'&&j===2){
  // D255. Historic fabric only, without hospital signs or a later reconstruction.
  g.front(0,2.51,-.04,w-.26,4.65,glaze)
  door(g,-w*.21,1.17,brass)
  for(let k=-2;k<=2;k++)pilaster(w*.228*k,2.49,4.85,k%2===0?.115:.055)
  belt(3.68,.16,.17);belt(5.05);lights(g,w,5.37,h-1.61,4,1,1,brick)
  for(let s of [-1,1])pilaster(s*.47*w,5.47,10.1,.18)
  belt(h-1.29);belt(h-.15)
  g.block(0,h+.26,0,w*.72,.5,.38,brick);g.block(0,h+.64,0,w*.42,.28,.39,brick)
  return true
 }
 if(f==='interurban'&&j===2){
  const n=Math.max(1,Math.round(w/2.12))
  arcade(n,4.04,1.08);belt(6.07,.31,.52)
  lights(g,w,6.39,h-1.03,n,r.n-1,2,brick)
  rhythm(n,(x,d,k)=>pilaster(x+d*.48,(h+5.6)/2,h-6.32,.21,'b77954'))
  belt(h-.74,.33,.63);belt(h-.14,.24,.61)
  if(w>6&&w<10)title('INTERURBAN',5.57)
  return true
 }
 return false
}

// Sheet 52. Timber shelter roofs on slender steel posts with an open spine.
// Support positions are inferred. Keep the passenger passage under the links clear.
function terminalCover(g,r,close){
 const [l,t,u,v]=surveyBounds(r),y=r.y
 slab(g,r,y,'695440');slab(g,r,r.h,'556260')
 for(let k=0;k<r.p.length;k++){
  const len=trimEdge(g,...r.p[k],...r.p[(k+1)%r.p.length])
  g.front(0,(r.h+y)*.5,0,len,r.h-y,'405755')
 }
 g.set()
 if(r.f==='shed'){
  const z=(v+t)*.5
  for(const x of [l+.73,(l+u)*.5,u-.73]){
   g.pole(x,.15,z,.111,y-.15,ink,7)
   g.block(x,y-.16,z,.2,.32,v-t-.28,ink)
   if(close)for(let a of [-1,1])g.cable([x,y-1.39,z],[x,y-.3,z+a*1.96],.093,ink)
  }
  g.block((l+u)*.5,y-.16,z,u-l-.36,.31,.27,ink)
  if(close)for(let x=l+1.1;x<u-.3;x+=1.63)g.block(x,y-.075,z,.09,.137,v-t-.52,'816446')
 }
}

// Jackson crossing and station rooftop. No inferred antenna array.
function freightRoof(g,r){
 const [l,t,u,v]=surveyBounds(r),x=(l+u)/2,z=(t+v)/2,w=u-l,d=v-t
 g.set()
 if(r.f==='skybridge'){
  g.block(x,r.y+.18,z,w,.36,d,'806753')
  g.block(x,r.h-.14,z,w+.2,.28,d,'b19675')
  for(let s of [-1,1]){
   g.block(x+s*(w-.21)/2,r.y+.64,z,.19,.81,d,'b78c65')
   for(let i=0;i<5;i++)g.block(x+s*(w-.21)/2,r.y+1.8,z+(i-2)*d/5,.2,3.4,.23,'987552')
   g.block(x+s*(w-.31)/2,r.y+2.21,z,.11,2.29,d,'526263')
  }
  return
 }
 const b=r.y,h=r.h-1.91
 g.block(x,b+1.54,z,w*.37,3.09,d*.54,'bc885b')
 g.block(x,b+3.14,z,w*.39,.21,d*.54,'80796a')
 for(let s of [-1,1]){
  const cx=x+w*.264*s,a=w*.198,q=d*.414
  g.block(cx,(b+h)/2,z,2*a,h-b,q*2,'ceac7a')
  for(let k of [-1,1]){
   for(let i=-1;i<2;i++)g.block(cx+i*a*.57,b+2.04,z+k*q,a*.43,2.18,.09,'475957')
   for(let i=-3;i<=3;i++)g.block(cx+k*a,b+2.04,z+i*q*.26,.1,2.18,1.92,'475957')
  }
  for(let k of [-1,1]){
   const ridge=[cx,r.h,z+k*(q-a)],p=[cx-a-.2,h,z+k*(q+.2)],q1=[cx+a+.2,h,z+k*(q+.2)]
   g.quad([p,q1,ridge,ridge],'984832')
   g.quad([[cx+k*(a+.2),h,z-q-.2],[cx+k*(a+.2),h,z+q+.2],[cx,r.h,z+q-a],[cx,r.h,z-q+a]],'ad6240')
  }
 }
}
