// Require real, enclosed backing walls across the Wilson street facade and both lower courts.
function checkWilson(){
 const r=SECTIONS.B8E.filter(t=>t.f==='wilson')
 const batch=districtBlock(blocks.find(b=>b.a===9&&b.b===1),true)
 for(const i of ['P08','P09','P10','R05','R06']){
  const part=r.find(t=>t.id==='B8E-'+i)
  assert(part&&part.h>10)
  for(const [a,b,x,z,y,h] of part.edges){
   if(x<867.99||a<867.99||h<7)continue
   let solid=false
   for(let k=0;k<batch.p.length;k+=9){
    if(Math.abs(batch.p[k]-a)>.001||Math.abs(batch.p[k+2]-b)>.001||Math.abs(batch.p[k+1]-y)>.001)continue
    if(Math.abs(batch.p[k+3]-x)<.001&&Math.abs(batch.p[k+5]-z)<.001&&Math.abs(batch.p[k+7]-h)<.001){solid=true;break}
   }
   assert(solid,'Missing backing wall '+part.id)
  }
 }
 for(let z=104;z<160;z+=.25)assert(!surveyWalk({x:867.9,z}))
 console.log('Wilson three wings and both lower court returns checked')
}
function run(){
 checkWilson()
 start()
 assert.equal(cycle,960)
 assert.equal(train.i,CORNER)
 assert(canBoard());assert(openPoint(player))
 for(let n=0;n<86400;n+=5){
    let car=transit(n)
    assert(Number.isFinite(car.x+car.z+car.yaw+car.door))
    assert(car.s>=0&&car.s<=TRIPS.span+.001)
    assert.equal(car.open,transit(n+cycle).open)
    if(car.open)assert(car.waiting)
    for(let i=0;i<stops.length;i++){
     let v=transit(n+arrivalIn(i,n)+1)
     assert(v.i===i&&v.open)
    }
 }
 console.log('17,280 day samples and 241,920 arrival checks')
 for(const ev of service){
  start();sec=originTime+ev.at+1;refresh();leave(ev.i)
  assert.equal(train.i,ev.i)
  assert(openPoint(player));assert(canBoard())
  assert(dist(world(train,1.204,5.7),player)<5.31)
  interact();assert(aboard());assert(crossing)
  for(let f=0;f<=10;f++){
   let pos=interpolate(camera(),crossing.start+f*130)
   assert(Number.isFinite(pos.x+pos.y+pos.z+pos.yaw+pos.pitch))
  }
  assert(!crossing)
  interact();assert.equal(mode,'seat')
  for(let q=0;q<800;q++){
   sec+=.1;refresh()
   assert(dist(camera(),train)<5)
   if(train.open&&train.i===ev.next)break
  }
  assert(action().startsWith('Step off'))
  interact();assert.equal(mode,'foot');assert.equal(nearPlatform(),ev.next)
  for(let dir of [-1,1]){
   if(ev.i+dir<0||ev.i+dir>LAST)continue
   sec=86395;refresh()
   meet(ev.i,dir)
   assert(canBoard());assert.equal(train.dir,dir)
  }
 }
 console.log('All 26 directions checked at 14 stops, including Sunday rollover')
 start()
 for(let b of benches){
   Object.assign(player,world(b,0,1.15));sec=60001;refresh()
   if(canBoard()) {sec=60033;refresh()}
   assert.equal(action(),'Sit on bench')
   interact();assert.equal(mode,'bench');interact();assert.equal(mode,'foot')
 }
 start(true);jump(19*3600+42);assert.equal(mode,'foot');assert.equal(sec,68442)
 let x=player.x;keys.add('d');move(.02);assert(player.x!==x);keys.clear()
 let min=1e6,minCar=1e6
 for(let n=0;n<cycle*10;n++){
  let tm=43200+n*.1,tr=transit(tm),cars=automobiles(tm)
  for(let [j,car] of cars.entries()){
    let q=local(tr,car)
    min=Math.min(min,Math.hypot(Math.max(0,Math.abs(q.x)-1.27),Math.max(0,Math.abs(q.z)-7.163)))
    for(let k=0;k<j;k++){
     const dx=car.x-cars[k].x,dz=car.z-cars[k].z
     if(dx*dx+dz*dz<minCar*minCar)minCar=Math.sqrt(dx*dx+dz*dz)
    }
  }
 }
 console.log('Minimum sedan center clearances, car 620 and other sedans',min,minCar)
 assert(min>2.7&&minCar>5)
 start();shopStart()
 const forward=n=>{keys.add('w');for(let j=0;j<n;j++)move(.025);keys.clear()}
 forward(240)
 assert(inStore(player));assert.equal(action(),'Talk to Ruth')
 assert(player.z<=18.71&&player.z>=18.64)
 assert(!openPoint({x:14,z:12.1}))
 interact();assert.equal(panel,'talk')
 $('say-route').onclick();assert($('contents').innerHTML.includes('doors are open'))
 $('say-soda').onclick();assert(served);assert(!$('contents').innerHTML.includes('say-soda'))
 $('done').onclick();assert.equal(panel,'')
 player.yaw=PI;forward(206);assert(!inStore(player))
 shopStart();forward(130);player.x=15.77;interact();assert.equal(panel,'menu');resume()
 player.x=21.03;interact();assert.equal(panel,'goods');resume()
 player.x=18.4;interact();assert.equal(panel,'history');resume()
 sec=61230;refresh();player.z=17.74;interact();$('say-route').onclick()
 assert($('contents').innerHTML.includes(waitText(arrivalIn(CORNER,sec)+.69)));resume()
 console.log('Checked store entry and exit, collision, clerk, soda, exhibits and live directions')
 // A 1 m footpath search with the moving vehicles removed checks that every
 // station, junction and entrance belongs to one connected walking area.
 traffic=[];train={x:1000,z:1000,yaw:0}
 const visited=new Set(),queue=[[0,0]]
 const cell=(x,z)=>1000*x+z
 for(let q=0;q<queue.length;q++){
   let [x,z]=queue[q]
   for(let [a,b] of [[x-1,z],[x+1,z],[x,z+1],[x,z-1]]){
     if(visited.has(cell(a,b))||!openPoint({x:a,z:b}))continue
     visited.add(cell(a,b));queue.push([a,b])
   }
 }
 for(let i=0;i<14;i++)for(let j=-2;j<5;j++)assert(visited.has(cell(i*88,88*(1-j))))
 for(let p of [...platforms,threshold,berth,{x:695,z:26},{x:733,z:10},{x:864,z:79},{x:910,z:79},{x:889,z:44}])assert(visited.has(cell(Math.round(p.x),Math.round(p.z))))
 assert(visited.has(cell(18,18)))
 assert.equal(visits.length,72)
 for(let i=0;i<visits.length;i++){
   visitSite(i)
   const {x,z}=player
   assert(!lampSites.some(q=>{const v=local(player,q);return v.z>0&&v.z<6&&Math.abs(v.x)<v.z*.34}),visits[i][1]+' blocked by lamp')
   assert(curb(player)>=7.7&&openPoint(player)&&visited.has(cell(Math.round(x),Math.round(z))),visits[i][1])
 }
 const parts=Object.values(SECTIONS).flat()
 const manifest=JSON.parse(io.readFileSync('tests/survey.json','utf8'))
 assert.equal(Object.keys(SECTIONS).length,manifest.count.traced_blocks)
 assert.equal(manifest.features.length,manifest.count.feature_rows)
 for(const f of manifest.features){
  if(['excluded','withheld','metadata'].includes(f.disposition))assert(!parts.some(p=>p.id===f.id))
  else if('PR'.includes(f.role))assert(parts.some(p=>p.id===f.id),f.id)
 }
 for(const r of parts){
  const area=p=>p.reduce((s,[x,z],i)=>{let [a,b]=p[(i+1)%p.length];return s+x*b-z*a},0)
  const target=area(r.p)+(r.holes||[]).reduce((a,p)=>a+area(p),0)
  let total=0
  for(let i=0;i<r.t.length;i+=6){
   let [x,z,a,c,d,f]=r.t.slice(i,i+6)
   total+=Math.abs((a-x)*(f-z)-(c-z)*(d-x))
  }
  assert(target>0&&Math.abs(target-total)<.001,r.id)
 }
 for(let z=96;z<168;z++)assert(visited.has(cell(660,z)))
 for(let z=-80;z<=0;z++)assert(visited.has(cell(227,z)),'Greyhound drive')
 for(let z=180;z<=260;z++)assert(visited.has(cell(1100,z)),'Olive Street')
 for(const [x,name] of [[837,'Lane'],[928,'Prather'],[528,'Kendall']])
  for(let z=-80;z<=-8;z++)assert(visited.has(cell(x,z)),name+' passage '+z)
 for(let z=-165;z<=-115;z++)assert(visited.has(cell(818,z)),'terminal aisle '+z)
 for(const p of [[756,-35],[738,-113],[395,-60]])assert(visited.has(cell(...p)),'court/lot '+p)
 for(const x of [485,491,476])for(let z=-166;z< -155;z++)assert(visited.has(cell(x,z)),'Wood freight bay '+x+','+z)
 for(let z=-99;z>=-108;z--)assert(visited.has(cell(485,z)),'Jackson freight bay '+z)
 for(const xy of [[395,-118],[685,-146],[653,-119]])assert(visited.has(cell(...xy)),'E4 yard '+xy)
 assert(!blocks.some(v=>v.b===-2&&[5,6].includes(v.a)))
 assert(!parts.some(v=>['E4Ca-P02','E4Ca-P03','E4E-P07'].includes(v.id)))
 for(let x=1034;x<=1045;x++)assert(openPoint({x,z:-133}),'gas link '+x)
 assert(!SECTIONS.E8.some(q=>q.id==='E8-O01'))
 assert(!SECTIONS.D6E.some(x=>x.id==='D6E-P01'))
 for(let i=5;i<=10;i++)assert(SECTIONS.E5E.some(r=>r.id==='E5E-R'+String(i).padStart(2,'0')&&r.y>4))
 assert(SECTIONS.D4C.some(r=>r.id==='D4Ca-P01')&&SECTIONS.D4C.some(r=>r.id==='D4Cb-P01'))
 console.log('Terminal aisle, yard roofs, three courts, Lane, Prather, Kendall and two-sheet join passed')
 for(let z=-255;z<=-185;z++)assert(visited.has(cell(1011,z)),'Park Ave '+z)
 for(let x=980;x<=1008;x++)assert(visited.has(cell(x,-220)),'F7W alley '+x)
 for(const xy of [[905,-214],[933,-220],[1085,-217],[1019,-241],[1003,-196]])assert(visited.has(cell(...xy)),'F court '+xy)
 for(const k of ['F7W-P02','F7E-P03','F7E-R01','F7E-O03','F6-P12','F6-R06','F8-P08','F8-R03'])assert(!parts.some(v=>v.id===k))
 const ports=SECTIONS.F7E.filter(r=>r.f==='portico')
 assert.equal(ports.length,2)
 for(const p of ports)for(const [x,z] of p.columns)assert(!openPoint({x,z}))
 for(const xy of [[841,-211],[822,-203],[751,-200],[741,-225]])assert(visited.has(cell(...xy)),'F5 opening '+xy)
 assert.equal(SECTIONS.F5W.find(r=>r.id==='F5W-I01').h,30.48)
 console.log('Six Wood–Young blocks, both porticoes, Park Avenue, alleys, parking and exclusions passed')
 const check={}
 for(const b in PARCELS.frames){
  const [left,low,right,high]=PARCELS.frames[b]
  let samples=0,hits=0
  const inspect=(x,z)=>{
   const ok=openPoint({x,z})
   // Guide probes one metre outside plot lines. The two ends of Exchange
   // remain pedestrians' access. Lamps are at a different offset.
   assert(ok,b+' blocked perimeter '+x+','+z)
   samples++
  }
  for(let x=left;x<right;x+=.5){inspect(x,low-1);inspect(x,high+1)}
  for(let z=low;z<high;z+=.5){inspect(left-1,z);inspect(right+1,z)}
  const r=SECTIONS[b]
  for(let part of r)if(part.n&&!part.y){
    for(let i=0;i<part.t.length;i+=6){
     const [x,y,u,v,w,h]=part.t.slice(i,i+6)
     if(Math.abs((x-u)*(y-h)-(x-w)*(y-v))<.007)continue
     assert(!openPoint({x:(x+u+w)/3,z:(y+v+h)/3}),part.id+' penetrable solid')
     hits++
    }
  }
  const [a,d]=PARCELS.cells[b]
  assert(blocks.filter(x=>x.a===a&&x.b===d).length===1)
  assert(byCell.get(a+'/'+d).filter(k=>k===b).length===1)
  check[b]={sidewalk:samples,interior:hits,meshes:r.length}
 }
 for(let x=1098;x<=1133;x++)assert(visited.has(cell(x,43)),'Pearl alley '+x)
 if(io.existsSync('reports'))io.writeFileSync('reports/collision.json',JSON.stringify(check))
 console.log('Exchange Place connected, all guide views on reachable sidewalks, all roof meshes checked')
 assert(openPoint({x:440,z:122})&&visited.has(cell(440,122))) // B5-O01 parking
 assert.equal(locationName({x:440,z:97}),'Main Street')
 player={x:981,z:98.12,yaw:0,pitch:.17};interact();assert.equal(panel,'titche');resume()
 console.log('Connected walkable grid at 1 m resolution:',visited.size,'samples, 98 junctions, 14 car stops, Union Terminal, both pairs of landmarks and the counter')
 start()
 const g=town(),t=buildTram()
 for(let k=0;k<16;k++)if(k%3===2)shop(new Batch(),0,12.77,8,k,true,'TAILOR')
 assert(!openPoint({x:792,z:52})); assert(!openPoint({x:792,z:24}))
 for(let t=0;t<cycle;t+=4)for(const p of people(sec+t))assert(curb(p)<12,'Pedestrian reached building interior: '+p.key)
 const east=eastEnd(),hands=[clockHand(true),clockHand(false)]
 for(let t of [0,43200,3*3600,6*3600,9*3600,12*3600+900,86399]){
  setHands(hands,t)
  for(let b of hands)assert(b.p.every(Number.isFinite))
  assert.equal(clockPlacements(t).length,8)
  if(t===10800){assert(hands[0].p[7]<.3);assert(hands[0].p[6]>1.8)}
  if(t===43200){assert(hands[1].p[7]>3.9);assert(hands[0].p[7]>2.6)}
 }
 const drawCast=population(),towers=akard(),horse=pegasus(),station=terminal(),engine=railcar(true),coach=railcar(false)
 sodaGlass()
 assert.equal(cast.length,6)
 const outfits=new Set(people(sec).map(p=>p.id+':'+p.v))
 assert.equal(outfits.size,24)
 for(let j=0;j<6;j++){
   const man=actor(j,0)
   for(let clip of Object.keys(cast[j].clips))assert(man.pose(clip,17).p.every(Number.isFinite))
 }
 akardStart();assert(openPoint(player));toggleView();assert.equal(camera().y,114);toggleView()
 meetTrain();assert(openPoint(player));interact();assert.equal(mode,'coach')
 let gap=0
 for(let k=0;k<1200;k++){
  let [a,b,c]=consist(k/10)
  for(let [p,q] of [[a,b],[b,c]])gap=Math.max(gap,dist(world(p,0,-10.4),world(q,0,10.4)))
  if(trainTime(k/10).open)assert(Math.abs(b.x+151)<.001&&Math.abs(b.z+240)<.001)
 }
 assert(gap<.19)
 sec+=25;interact();assert(coachSeat);assert(coachRiders.every(([s,q])=>s!==coachSeat||Math.abs(q-coachZ)>.2));assert(Number.isFinite(camera().x));interact();assert(!coachSeat)
 sec+=95;interact();assert.equal(mode,'foot')
 console.log('Six animated characters, 24 outfits, Union Terminal ride and return. Max coupler separation',gap)
 start()
 for(let b of blocks)districtBlock(b,false)
 const atlasSize=signs.size;assert(atlasSize<=448)
 for(let b of blocks){
  let near=districtBlock(b,true)
  assert(near.p.every(Number.isFinite)&&near.c.every(Number.isFinite))
  assert.equal(near.p.length,near.c.length)
  assert.equal(near.p.length*2,near.uv.length*3)
  assert.equal(signs.size,atlasSize)
 }
 console.log('All '+blocks.length+' streamed blocks plus the Akard and Ervay landmarks use the preloaded sign atlas')
 console.log(g.p.length/9,'city triangles',t.p.length/9,'tram triangles',signs.size,'signs')
 for(let b of [g,t,towers,horse,station,engine,coach,east,...hands]){assert.equal(b.p.length,b.c.length);assert.equal(b.uv.length*3,b.p.length*2);assert(b.p.every(Number.isFinite));assert(b.c.every(Number.isFinite))}
 if(process.argv.includes('--frames')){
 const dir='./.renders/'
 io.mkdirSync(dir,{recursive:true})
 function capture(name){
  const data=[]
  function add(b,p={x:0,z:0,yaw:0},y=0){
    const a=b.p
    for(let i=0;i<a.length;i+=3){
     let q=world(p,a[i],a[i+2])
     data.push(q.x,y+a[i+1],q.z,b.c[i],b.c[i+1],b.c[i+2],b.uv[i/3*2],b.uv[i/3*2+1])
    }
  }
  const sky=new Batch()
  sky.block(0,0,0,396,396,396,'ffffff');sky.c.fill(4)
  const cam=camera()
  add(sky,{x:cam.x,z:cam.z,yaw:0});add(g); add(t,train)
  for(let b of blocks)if(blockDistance(b,cam)<206)add(districtBlock(b,blockDistance(b,cam)<73))
  if(cam.x>413){add(towers);let [x,y,z,yaw]=mount(sec);add(horse,{x,z,yaw},y)}
  if(cam.x>535){add(east);setHands(hands,sec);for(let p of clockPlacements(sec))add(hands[p.k],p,p.y)}
  if(cam.x<106){add(station);consist(sec).forEach((p,i)=>{add(i?coach:engine,p);if(i)add(coachDoor(),doorPose(p,sec))})}
  if(served)add(sodaGlass(),{x:18.38,z:19.315,yaw:0},1.196)
  for(let s of [-1,1])for(let e of [-1,1])for(let j of [-1,1]){
   let p=world(train,s*1.204,5.697*e+j*(.286+(s===1?train.door:0)*.538))
   add(doorPanel(),{...p,yaw:train.yaw})
  }
  for(let car of traffic)if(dist(cam,car)<128)add(sedan(car.key),car)
  drawCast(sec,cam,train,travelers,(b,[x,y,z,yaw])=>add(b,{x,z,yaw},y))
  io.writeFileSync(dir+name+'.bin',Buffer.from(new Float32Array(data).buffer))
  io.writeFileSync(dir+name+'.json',JSON.stringify({camera:camera(),signs:[...signs.keys()]}))
 }
 start();mode='intro';sec=originTime+3;refresh();capture('title')
 start(true);capture('main')
 const shot=(name,x,z,yaw,pitch)=>{mode='foot';player={x,z,yaw,pitch};capture(name)}
 start();sec=originTime+3;refresh();visitSite(0);capture('titche')
 shot('display',988,78,.34,.281)
 for(let [i,name] of [[10,'courthouse'],[1,'hall'],[23,'republic'],[16,'santafe'],[15,'interurban'],[21,'row'],[12,'baker'],[5,'kirby']]){visitSite(i);capture(name)}
 start();sec=originTime+service[1].at+3;refresh();ervayStart();capture('ervay')
 shot('neiman',887.8,98.61,PI+1.038,.258)
 shot('bank',881.28,98.53,PI-.912,.314)
 shot('portal',911,98.23,PI+.052,.415)
 shot('streetcar',893,97,2.109,.098)
 sec=originTime+service[1].at+31.25;refresh();shot('crossing',879.5,106,PI-.162,.141)
 sec=originTime+service[1].at+32.15;refresh();shot('passage',889.5,97.65,PI+.889,.208)
 start();toggleView('bank');capture('clock')
 sec=70200;refresh();capture('late');toggleView('bank')
 start();visitNeiman(true);capture('dresses');browseWindows(1);capture('cases');browseWindows(1);capture('hats');toggleView('windows')
 start();sec=58844;refresh()
 shot('wilson',885.6,116.96,-1.337,.519)
 shot('wings',889.14,135.36,-1.573,.536)
 shot('curve',883,90.6,-.876,.483);sec=70200;refresh()
 shot('wilsonNight',885.6,116.96,-1.337,.519);
 start();akardStart();capture('akard')
  shot('ruth',18.4,18.19,0,-.121)
 meetTrain();capture('terminal')
 }
}
run()

