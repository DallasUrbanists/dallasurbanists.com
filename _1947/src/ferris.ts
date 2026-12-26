// Estimated D01 / D275 landscape in the registered F1 garden. Objects used for
// contact tests and drawing share coordinates. None of these are survey masses.
const plazaTrees=[[-68,-195],[-57,-199],[-69,-207],[-60,-240],[-71,-244],[-31,-197],[-21,-201],[-32,-239],[-19,-244]]
const plazaLights=[[-26.35,-224.52],[-26.35,-214.74]]
const loadingPosts={'F2-P04':[[16,-209],[30,-209],[44,-209],[58,-209],[71,-209],[30,-222],[44,-222],[58,-222],[71,-222]],'F3E-P05':[[221,-250],[231,-250],[241,-250],[251,-250],[250,-233],[250,-241]]}
const plazaObstacles=[[-44.75,-219.85,7.39],...plazaTrees.map(p=>[...p,.46]),...plazaLights.map(p=>[...p,.34]),...Object.values(loadingPosts).flat().map(p=>[...p,.36])]
function marillaRoad(g){
 // Approximate center in the actual curved gap. Narrow at the sheet transition.
 const path=PARCELS.marilla
 const edge=(i,s)=>{
  let a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],q=path[i]
  let ang=Math.atan2(b[1]-a[1],b[0]-a[0]),w=(q[0]<535||q[0]>567?3.28:1.55)*s
  return [q[0]-sin(ang)*w,.175,q[1]+cos(ang)*w]
 }
 g.set()
 for(let i=1;i<path.length;i++){
  g.quad([edge(i-1,1),edge(i,1),edge(i,-1),edge(i-1,-1)],'77756e')
  for(let s of [-1,1])g.quad([edge(i-1,s),edge(i,s),edge(i,s*.94),edge(i-1,s*.94)],'e5cfa7')
 }
}
function plazaGarden(g,r){
 slab(g,r,.163,'73854c')
 const x=-44.75,z=-219.85
 g.tile(-50.9,z,50,7.76,.171,'ceb998')
 g.tile(x,z,3.82,62.1,.172,'ceb998')
 g.pole(x,.166,z,10.8,.022,'d5c2a4',40)
 g.pole(x,.19,z,7.2,.27,'94816a',40,7.18)
 g.pole(x,.46,z,7.24,.134,'eddbb5',40)
 g.pole(x,.594,z,6.83,.016,'638d8d',40)
 for(let i=0;i<4;i++){
  const a=i*PI/2,u=x+6.22*cos(a),v=z+6.22*sin(a)
  g.pole(u,.19,v,1.14,.395,'e5d4b5',16)
  g.pole(u,.585,v,.95,.026,'638d8d',16)
 }
 g.pole(x,.6,z,1.53,.32,'a09279',20,1.32)
 g.pole(x,.92,z,.94,1.42,'d9c8a4',16,.64)
 g.pole(x,2.34,z,.76,.64,'d3bd98',24,2.31)
 g.pole(x,2.98,z,2.34,.17,'efe0c0',24)
 g.pole(x,3.15,z,2.13,.022,'779c95',24)
 g.pole(x,3.17,z,.34,.6,'c6b090',12,.19)
 for(const [u,v] of plazaTrees){
  g.pole(u,.16,v,.189,3.91,'71543c',7,.115)
  for(let j=0;j<5;j++){
   const a=j*2.51,vx=u+cos(a)*1.34,vz=v+sin(a)*1.34
   g.cable([u,2.05,v],[vx,4.43,vz],.091,'6f503d')
   const h=3.27+j*.34,c=['515f37','637344','63733b','70864a','788c4b'][j]
   g.pole(vx,h,vz,1.12,1.76,c,7,2.25)
   g.pole(vx,h+1.76,vz,2.25,1.75,c,7,.41)
  }
 }
 for(const [u,v] of plazaLights){
  g.pole(u,.17,v,.21,.72,ink,8,.136)
  g.pole(u,.89,v,.09,2.15,ink)
  g.pole(u,3.04,v,.21,.13,ink)
  g.pole(u,3.17,v,.17,.32,cream,9,.258)
  g.pole(u,3.49,v,.258,.21,cream,9,.092)
 }
}
function westernDetail(g,r,close){
 if(r.f==='garden'){plazaGarden(g,r);return true}
 if(r.f==='apron'){
  slab(g,r,.22,'a5937e')
  for(let i=0;i<r.p.length;i++){
   let w=trimEdge(g,...r.p[i],...r.p[(i+1)%r.p.length])
   g.front(0,.18,0,w,.08,'776253')
  }
  if(r.id==='F1-X01'){g.set();for(let j=0;j<3;j++)g.block(-25.69+j*.84,.231+.036*j,-219.65,.85,.044,9.79,'d9c4a0')}
  return true
 }
 if(r.f==='passageRoof'||r.f==='loadingCover'){
  slab(g,r,r.h,'807465');slab(g,r,r.y,'c6b092')
  for(let i=0;i<r.p.length;i++){
   const w=trimEdge(g,...r.p[i],...r.p[(i+1)%r.p.length])
   g.front(0,r.h-.15,0,w,.3,'eed6ac')
  }
  g.set()
  for(const [x,z] of loadingPosts[r.id]||[])g.pole(x,.15,z,.112,r.y-.15,ink,8)
  if(r.f==='passageRoof'){
   for(const z of [-223.95,-215.33])g.block(-23.14,2.17,z,.52,4.15,.56,'9f5e43')
   g.block(-23.09,4.62,-219.61,.62,.42,18.56,'ba7956')
   g.block(-23.09,4.9,-219.61,.72,.15,18.63,cream)
   for(const z of [-226.8,-212.5]){
    for(let j=-4;j<=4;j++)g.block(-23.08,5.22,z+j*.43,.24,.53,.14,stone)
    g.block(-23.08,5.52,z,.47,.14,4.19,cream)
   }
  }
  return true
 }
 if(r.id==='F4Nb-P02'){
  let [a,b,c,d]=r.p
  if(Math.abs(a[0]-b[0])<10)[a,b,c,d]=[b,c,d,a]
  const apex=(u,v)=>[(u[0]+v[0])/2,8.534,(u[1]+v[1])/2],v=t=>[t[0],r.h,t[1]],l=apex(a,d),h=apex(b,c)
  g.quad([v(a),v(b),h,l],'887b6a');g.quad([v(c),v(d),l,h],'6e6359')
  g.quad([v(a),v(d),l,l],'a17153');g.quad([v(b),v(c),h,h],'a17153')
 }
 if(r.id==='F3W-I03'){
  surround(g,r);g.set()
  for(let i=0;i<=7;i++)g.block(126+i*1.83,r.h+.04,-220.55,.092,.1,12.45,ink)
  return true
 }
 if(r.id==='E3W-P02'||r.id==='E1-P11'){
  const [x,z,u,v]=surveyBounds(r),cx=(x+u)*.5,cz=r.id==='E1-P11'?z+1:v-1
  for(let k=-3;k<=3;k++)g.block(cx+k*2.6,r.h+1.3,cz,.091,2.6,.11,ink)
  for(let y of [.5,2.4])g.block(cx,r.h+y,cz,15.7,.092,.11,ink)
 }
 return false
}
function westWall(g,r,w,lo,hi,j,close){
 const f=r.f,hotel=f==='jefferson',four=f==='terminal4',shelter=f==='stationBay'||f==='stationOffice'
 const c=hotel?'dbc9a8':four?'d2b07c':f==='terminal3'?'a2674d':'ae654c'
 g.front(0,(lo+hi)/2,0,w,hi-lo,c)
 if(w<.49||hi-lo<.6)return
 if(shelter){
  g.front(0,hi-.16,-.03,w,.31,stone)
  if(w>3.2&&f==='stationBay'){
   const bays=w>6?2:1
   for(let k=0;k<bays;k++){
    const x=w*((k+.5)/bays-.5)
    fan(g,x,2.44,-.064,1.45,1.33,'e6c69e',12,0,PI)
    fan(g,x,2.44,-.09,1.27,1.16,'85442e',12,0,PI)
    g.front(x,1.35,-.055,2.54,2.2,'914c37')
    g.front(x,1.44,-.1,1.59,1.63,'513b33')
    g.front(x,.59,-.11,2.7,.17,cream)
   }
  }else if(w>1.3)sash(g,0,2,w*.74,1.85,close)
  return
 }
 if(hi<r.h-.1||w<1.08)return
 if(lo<.2){
  const bays=Math.max(1,Math.round(w/(hotel?3:5)))
  for(let k=0;k<bays;k++){
   let x=w*((k+.5)/bays-.5)
   if(w/bays>1.6)sash(g,x,2.19,w/bays*.73,2.98,close,hotel?stone:ink)
  }
 }
 if(four&&j===0&&w>24){
  for(let k=0;k<4;k++)g.block(-w/2+.33+6.408*k,15.43,-.09,.55,30.65,.24,'e2c596')
  g.sign(-1.72,4.43,-.21,15,.83,'SANTA FE   •   No. 4',cream,ink)
  door(g,-w/2+3.22,2.94,stone)
 }
 const bottom=4.84,top=r.h-.87
 if(r.n>1&&w>1.6){
  const n=four&&j===0&&w>24?8:Math.max(1,Math.round(w/(hotel?2.34:3.24)))
  if(four&&w>2){
   for(let k=0;k<n;k++)for(let l=0;l<7;l++){
    const x=w*((k+.5)/n-.5),y=bottom+(l+.5)*(top-bottom)/7,a=w/n*.81
    sash(g,x,y,a,2.12,false)
    for(let j=1;j<5;j++)g.front(x+a*(j/5-.5),y,-.105,.052,2.12,ink)
    for(const side of [-1,1])g.front(x,y+side*.353,-.109,a,.052,ink)
   }
  }else lights(g,w,bottom,top,n,r.n-1,1,'485e64')
 }
 if(r.n>1){
  g.block(0,r.h-.34,-.092,w,.35,.24,stone)
  if(four)g.block(0,r.h+.533,0,w,1.067,.29,'d3af79')
  if(hotel)for(let y of [4.41,r.h-3.75,r.h-.79])g.block(0,y,-.116,w,.21,.29,cream)
 }
}
