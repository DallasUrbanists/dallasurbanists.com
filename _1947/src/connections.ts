// A trip key, not a spawn, is held while riding. No route is generated on demand.
let activeDay=3,services=[],regional=[],riding=null,satDown=false,aisle=0,chosenLine=0,chosenStop=0
const dayLabel=['Fri · Feb 28','Sat · Mar 1','Sun · Mar 2','Typical Dallas']
const lineInk={tram:'#973722',trolley:'#19605c',bus:'#355582'}
const typeLabel={tram:'Streetcar',trolley:'Trolley coach',bus:'Motor bus'}
function setLine(i,j){
 chosenLine=i;chosenStop=j
}
function stopSpot(q){return {x:q.sideX,z:q.sideZ}}
function localStreet(i,j,meet=false){
 const r=localRoutes[i],q=r.stops[j],next=localNext(sec,activeDay,i,j)
 if(mode==='intro')start()
 if(meet&&next){activeDay=next.day;sec=next.time}
 setLine(i,j);placePassenger(q)
 refresh();resume()
 notify(r.line+'  ·  '+r.destination+'  /  '+q.name)
}
function placePassenger(q){
 riding=null;mode='foot';viewing=false;crossing=null;bench=null;walking=false;keys.clear()
 const base={...stopSpot(q),yaw:q.yaw}
 player={...base,yaw:q.yaw-1.94,pitch:.015}
 for(let j of [0,-.65,.65,-1.3,1.3,-2.1,2.1]){
  const p=world(base,0,j)
  if(openPoint(p)){Object.assign(player,p);break}
 }
}
function nearestConnection(p,limit=5.1){
 let best=null,d=limit
 for(let r of localRoutes)for(let j=0;j<r.stops.length-1;j++){
  let q=r.stops[j],l=Math.abs(p.x-q.sideX)+Math.abs(p.z-q.sideZ)
  if(l<d){d=l;best=[r.index,j]}
 }
 return best
}
function openCar(){
 let near=null,d=1e5
 for(let v of services){
  if(!v.open||v.final||v.left<.45)continue
  let at=dist(player,stopSpot(v)),door=dist(player,{x:v.doorX,z:v.doorZ})
  if((at<=4.55||door<=2.4&&local(v,player).x>0)&&at<d){d=at;near=v}
 }
 return near
}
function rideChoice(){
 if(!riding)return ''
 if(riding.open&&riding.stop!==chosenBoard)return 'Step off · '+riding.name
 return satDown?'Stand up':'Sit by the window'
}
let chosenBoard=0
function joinCar(v){
 if(!v)return
 const before=camera(),r=localRoutes[v.route]
 riding=v;chosenBoard=v.stop;mode='local';satDown=false;aisle=v.door-.91
 player.yaw=0;player.pitch=-.03
 if(last&&v.left>2.3){
   let q=world(v,v.width*.5,v.door),into=camera()
   crossing={from:before,points:[before,{...world(v,v.width*.5+1.35,v.door),y:1.65},{...q,y:1.98},{...world(v,.43,v.door),y:into.y},into],into,start:performance.now()}
 }
 notify(r.line+'  ·  '+r.destination+'   /   W S to walk, E to sit')
}
function stepDown(){
 const v=riding
 if(!v)return
 const r=localRoutes[v.route],j=Math.min(v.stop,r.stops.length-1),q=r.stops[j]
 placePassenger(q);notify(q.name+'  ·  N for connections')
}
function syncRider(){
 if(mode!=='local'){riding=null;return}
 let next=services.find(v=>v.key===riding?.key)
 if(!next||next.stop>=localRoutes[next.route].stops.length){if(riding)stepDown();return}
 riding=next
 if(next.open&&next.final&&next.left<4)stepDown()
}
function passengerCamera(v){
 const a=riding
 return {...v,...world(a,satDown?-.72:0,satDown?-1.9:aisle),y:a.floor+(satDown?1.15:1.6),yaw:a.yaw+player.yaw,zoom:1.25}
}
function connectionHud(){
 if(mode==='local'&&riding){
   let a=riding,r=localRoutes[a.route]
   $('where').textContent=r.destination
   $('route').textContent=a.name+' · '+(a.open?'Doors open ':'in ')+waitText(a.left)
   $('lineNo').textContent=r.line
   $('storeGuide').hidden=true
   $('exit').hidden=!a.open
   $('journey').hidden=false
   $('endOfLine').textContent=(a.open?'At ':'Next ')+(a.stop+1)+' of '+r.stops.length+' · N for connections'
   $('routeRun').style.width=clamp(100*(a.s-r.stops[0].s)/(r.stops.at(-1).s-r.stops[0].s),0,100)+'%'
   $('bead').style.left=$('routeRun').style.width
 }else if(mode==='foot'&&!viewing){
   const a=nearestConnection(player,9)
   if(a){
    let r=localRoutes[a[0]],v=localNext(sec,activeDay,...a)
    $('storeGuide').hidden=false
    $('storeGuide').textContent=r.line+'  '+r.destination+' · '+(!v?'No service':v.wait?'Due '+waitText(v.wait):'At stop')+' · N'
   }
 }
}
function changeClock(dt){
 let t=sec+dt
 if(t>=86400&&activeDay!==3){
  if(activeDay===2){activeDay=3;notify('Monday boundary · continuing in Typical Dallas')}
  else activeDay++
 }
 sec=mod(t,86400)
}
function boardMap(r,j){
 const to=(x,z)=>[(coord(0,x,z)+114)*.602+7,189-coord(1,z,x)*.553]
 let s='<svg class="dispatchMap" viewBox="0 0 950 290" role="img" aria-label="Downtown routes. Selected route and boarding point emphasized."><rect width="950" height="290" fill="#e3d6b6"/>'
 for(const [key,a] of Object.entries(STREET.segments) as any){
  if(!a.active)continue
  let [dir,i,k]=key.split('/'),p=to(i*88,k*88),q=to(i*88+(dir==='H'?88:0),k*88+(dir==='H'?0:88))
  s+='<path d="M'+p+' L'+q+'" stroke="#fff4d8" stroke-width="10"/>'
 }
 const line=(pts,c,w,o)=>'<polyline points="'+pts.map(p=>to(p.x,p.z).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+o+'"/>'
 for(let l of localRoutes)if(l!==r)s+=line(l.points,lineInk[l.kind],2,.27)
 s+=line(route.map(([x,z])=>({x,z})),'#805821',2,.65)
 s+=line(r.points,lineInk[r.kind],5,1)
 const dot=(p,c,size)=>{let [x,y]=to(p.x,p.z);return '<circle cx="'+x+'" cy="'+y+'" r="'+size+'" fill="'+c+'" stroke="#fff9dc" stroke-width="2"/>'}
 for(let q of r.stops)s+=dot(q,lineInk[r.kind],4)
 for(let a of services)if(a.route===r.index)s+=dot(a,'#081f22',6)
 s+=dot(r.stops[j],'#dc7e13',8)+dot(riding||(aboard()?train:player),'#057485',6)
 for(let i of [-1,0,1,3,4,7,8,10,11,12,13]){
  let [x]=to(i*88,0)
  s+='<text x="'+x+'" y="'+(i%2===0?18:30)+'" font-size="12.5" text-anchor="middle">'+(streets[i]||'Houston')+'</text>'
 }
 for(let k=0;k<5;k++)s+='<text x="6" y="'+(to(0,(3-k)*88)[1]+4)+'" font-size="11">'+avenues[k-2]+'</text>'
 return s+'</svg>'
}
function dispatchView(i=chosenLine,j=chosenStop){
 setLine(i,j)
 const r=localRoutes[i],q=r.stops[j],next=localNext(sec,activeDay,i,j)
 const chip=(id,text,sel)=>'<button class="chip '+(sel?'picked':'')+'" id="'+id+'">'+text+'</button>'
 const picks=localRoutes.map((a,k)=>chip('line'+k,a.line+' · '+a.destination,k===i)).join('')
 const calls=r.stops.map((s,k)=>chip('call'+k,s.name+(k===r.stops.length-1?' · End':''),k===j)).join('')
 let nearby=[]
 for(const other of localRoutes)if(other!==r)other.stops.slice(0,-1).forEach((v,n)=>{
   let d=dist(metres(stopSpot(v)),metres(stopSpot(q)))
   if(d<110)nearby.push({d,other,n})
 })
 nearby.sort((a,b)=>a.d-b.d)
 const links=nearby.slice(0,4).map(({d,other},k)=>chip('link'+k,other.line+' '+other.destination+' · '+Math.round(d)+' m',false)).join('')
 const last=j===r.stops.length-1
 const out=$('contents')
 out.innerHTML='<div class="micro">Dallas Railway &amp; Terminal Co. &nbsp; / &nbsp; '+dayLabel[activeDay]+' &nbsp; · &nbsp; '+clock(sec,false)+'</div>'+
 '<div class="navBar"><h2>City lines</h2><button class="under" id="pcc">16 · Seventh</button><button class="under" id="depot">Terminals</button><button class="under" id="days">Day &amp; time</button></div>'+
 '<div class="selectors">'+picks+'</div>'+boardMap(r,j)+
 '<div class="keyline"><span>● You &nbsp; <b style="color:#a96009">● Selected</b> &nbsp; <b style="color:#081f22">● In service</b></span><span>North ↑ &nbsp; / &nbsp; Estimated service</span></div>'+
 '<div class="navBar"><h3 style="color:'+lineInk[r.kind]+'">'+r.line+' &nbsp; '+r.destination+'</h3><b>'+typeLabel[r.kind]+' · '+(last?'Alight only':next?next.wait?'Due in '+waitText(next.wait):'Boarding':'No service')+'</b></div>'+
 '<div class="selectors">'+calls+'</div><div class="navBar"><button class="under" id="goSide">Visit '+q.name+'</button>'+
 (!last&&next?'<button class="primary" id="goCar">Meet this '+typeLabel[r.kind].toLowerCase()+' · '+clock(next.time,false)+' →</button>':'')+'</div>'+
 (links?'<div class="selectors">Nearby &nbsp; '+links+'</div>':'')+
 '<details><summary>Route evidence &amp; access</summary><p>'+r.note+' '+r.ids+' · '+r.confidence+'. Stops, intervals, assignment and loads are modeled. Nearby distances are straight-line estimates. Use E to board, sit or leave and X to leave at any open stop. Cars continue beyond this window of downtown.</p><p>Segregation constrained Black passengers’ access and seating in Dallas. The game does not enforce racial restrictions. Vehicle-specific rules, fares and transfer eligibility remain unresolved. A connection here indicates proximity only.</p></details>'
 localRoutes.forEach((a,k)=>$('line'+k).onclick=()=>{
   let near=0,p=riding||(aboard()?train:player)
   a.stops.slice(0,-1).forEach((v,n)=>{if(dist(p,v)<dist(p,a.stops[near]))near=n})
   dispatchView(k,near)
 })
 r.stops.forEach((q,k)=>$('call'+k).onclick=()=>dispatchView(i,k))
 nearby.slice(0,4).forEach(({other,n},k)=>$('link'+k).onclick=()=>dispatchView(other.index,n))
 $('goSide').onclick=()=>localStreet(i,j)
 if(!last&&next)$('goCar').onclick=()=>localStreet(i,j,true)
 $('pcc').onclick=()=>show('map');$('days').onclick=()=>show('time');$('depot').onclick=()=>show('departures')
}
function networkPage(){
 const q=mode==='local'&&riding?[riding.route,riding.stop]:nearestConnection(player,16)
 if(q)setLine(...q)
 dispatchView()
}
