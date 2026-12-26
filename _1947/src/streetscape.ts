// Recorded widths in STREET. Return radius, concrete scoring, gutter tone and vehicle trim are simulations.
const fixtures=[],obstacleBuckets=new Map()
function registerFixture(p,r){
 let m=metres(p)
 const k=spotKey(m.x,m.z)
 for(let x=-1;x<=1;x++)for(let j=-1;j<=1;j++){
  let u=k+x*10000+j
  if(!obstacleBuckets.has(u))obstacleBuckets.set(u,[])
  obstacleBuckets.get(u).push({...m,r})
 }
 fixtures.push(p)
}
function roundedWalk(g,b){
 const pts=[]
 let depart=[]
 for(let [sx,sz,alpha] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
   const x=b.x+sx*44,z=b.z+sz*44
   const seg=section(0,x/88,Math.floor(b.z/88))
   const r=seg?.active===false?.03:seg?.lanes>=4?2.48:1.94
   const corner=metres({x:x-sx*7.7,z:z-sz*7.7})
   for(let i=0;i<=6;i++){
     const t=(alpha+i/6)*PI/2
     const p={x:corner.x-sx*r,z:corner.z-sz*r}
     const at=d=>fromMetres({x:p.x+d*cos(t),z:p.z+d*sin(t)})
     pts.push([at(r),at(r-.27),at(r+.32)])
   }
 }
 const v=(p,y)=>[p.x,y,p.z]
 for(let j=0;j<pts.length;j++){
  let [a,c,e]=pts[j],[d,h,f]=pts[(j+1)%pts.length]
  g.quad([v(a,.15),v(d,.15),v(b,.15),v(b,.15)],'cfbfa4',1.06)
  g.quad([v(a,-.01),v(d,-.01),v(d,.15),v(a,.15)],'928575')
  g.quad([v(a,.156),v(d,.156),v(h,.156),v(c,.156)],'ecdcbe')
  g.quad([v(a,.006),v(d,.006),v(f,.006),v(e,.006)],'665f56')
 }
}
function roadModel(key){
 if(key===5){
  let b=sedan(3)
  b.block(0,1.847,.23,.61,.21,.285,'ffc365')
  b.set(0,0,PI);b.sign(0,1.848,-.38,.53,.154,'TAXI',ink,'ffcf6b')
  for(let s of [-1,1])for(let j=-5;j<=5;j++)b.block(s*.888,1.035,j*.17,.03,.092,.168,j%2?ink:cream)
  return b
 }
 if(key===6){
  let b=sedan(2)
  b.block(0,1.412,-.918,2.06,1.782,3.37,'76806a')
  b.block(0,2.328,-.918,2.11,.116,3.45,'5c6552')
  for(let side of [-1,1]){
   b.block(.48*side,1.41,-2.621,.93,1.58,.07,'b29b6c')
   for(let z=-2.46;z<.77;z+=.52)b.block(side*1.051,1.38,z,.045,1.759,.051,'485445')
   b.block(side*.173,1.28,-2.673,.145,.053,.053,ink)
  }
  b.block(0,.359,-2.551,2.042,.12,.34,ink)
  return b
 }
 // Upright single-speed bicycle with carrier, fenders and a capped courier.
 const b=new Batch()
 for(let z of [-.58,.58]){
  const rim=(a,r,x=0)=>[x,.363+r*cos(a),z+r*sin(a)]
  for(let i=0;i<18;i++){
   const a=i*PI/9,c=a+PI/9
   b.quad([rim(a,.36),rim(c,.36),rim(c,.311),rim(a,.311)],'312f29')
   b.cable(rim(a,.32),rim(a,0),.009,'bba98c')
  }
 }
 for(let [a,c] of [[[-.01,.36,-.58],[0,.31,0]],[[0,.31,0],[0,.82,-.16]],[[0,.36,-.58],[0,.82,-.16]],[[0,.31,0],[0,.74,.43]],[[0,.36,.58],[0,1.08,.36]],[[0,.77,-.17],[0,.74,.43]]] as any)b.cable(a,c,.04,'595037')
 b.block(0,.82,-.14,.22,.066,.27,'4b3128')
 b.block(0,.83,-.57,.49,.25,.34,'987652')
 b.block(0,1.062,.365,.55,.042,.056,ink)
 b.block(0,1.17,.002,.405,.55,.29,'667472')
 for(let i of [-1,1]){
   b.cable([i*.166,1.31,.02],[i*.235,1.05,.36],.104,'727e76')
   b.cable([i*.109,.927,-.12],[i*.125,.68+.129*i,.15],.149,'353a46')
   b.cable([i*.125,.68+.129*i,.15],[i*.125,.34+.14*i,0],.111,'414553')
   b.block(i*.125,.313+i*.14,.046,.14,.119,.249,'35291e')
 }
 b.pole(0,1.39,.092,.133,.248,'be8055')
 b.pole(0,1.611,.097,.153,.083,'37414a')
 b.block(0,1.625,.237,.235,.046,.146,'313937')
 return b
}
function plazaWalk(t){
 let pool=new Map()
 travelers=[]
 function offer(p){
   let m=metres(p),k=spotKey(m.x,m.z),y=m.z
   if(blockedByTransport(p)||p.x>=-91&&curb(p)>11.59&&!surveyWalk(p))return false
   const sites=obstacleBuckets.get(k)
   if(sites?.some(q=>Math.abs(q.x-m.x)<q.r&&Math.abs(q.z-y)<q.r))return false
   if(pool.get(k)?.some(q=>(q.x-m.x)**2+(q.z-y)**2<.55**2))return false
   for(let i of [0,mod(m.x,18)<.55?-1:mod(m.x,18)>17.45?1:0])for(let j of [0,mod(y,18)<.55?-1:mod(y,18)>17.45?1:0]){
     const h=k+i*10000+j
     if(!pool.has(h))pool.set(h,[])
     if(pool.get(h).at(-1)!==m)pool.get(h).push(m)
   }
   travelers.push(p);return true
 }
 for(let p of regional)if(p.kind==='person')offer(p)
 if(typeof streetJourneys==='function')streetJourneys(t,activeDay,offer)
 for(let p of people(t)){
  if(hash01(p.key)>.11+weekendDemand(t,activeDay,p.x,p.z).walk*.97)continue
  if(!offer(p)&&p.key<1500){
    for(let side of [-.76,.76]){
      let q=world(p,side,0)
      if(curb(q)>8.52&&curb(q)<11.25&&offer({...p,...q}))break
    }
  }
 }
}
