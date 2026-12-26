const $=(id:string)=>document.getElementById(id) as any
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const keys=new Set<string>()
let crossing=null
function crossDoor(from,into,dir){
 const localCam=local(train,from)
 let endSign=dir===1?Math.sign(localCam.z)||1:1
 const h=world(train,1.385,endSign*5.7)
 const a=world(train,.09,endSign*5.7)
 const street=world(train,2.5,endSign*5.7)
 if(!last||train.left<1.83||dist(from,into)>10.4){crossing=null;return}
 let path=[{...street,y:1.67},{...h,y:2.053},{...a,y:2.414}]
 crossing={from,points:[from,...(dir===1?path:path.reverse()),into],start:performance.now(),into}
}
function interpolate(cam,now){
 if(!crossing)return cam
 const t=clamp((now-crossing.start)/1290,0,1),u=(t*t*(3-2*t))*4,j=Math.min(3,Math.floor(u))
 let a=crossing.points[j],b=crossing.points[j+1],f=u-j
 const start=crossing.from,end=crossing.into
 let c={x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),yaw:start.yaw+(mod(end.yaw-start.yaw+PI,2*PI)-PI)*t,pitch:mix(start.pitch,end.pitch,t),zoom:mix(start.zoom,end.zoom,t)}
 if(t===1)crossing=null
 return c
}
function exitRide(){
 let cam=camera()
 leave(train.i)
 crossDoor(cam,camera(),-1)
 notify('You’re on '+stops[train.i])
}
let sec=originTime+3,mode='intro',panel='',last=0,noticeEnd=0,boardedAt=-1,seatSide=1,seatZ=0
let player={x:34.7,z:9.01,yaw:2.202,pitch:0},rideZ=4.19,bench=null,walkCycle=0,walking=false
let train=transit(sec),traffic=automobiles(sec),travelers=people(sec),draw,engineName=''
let viewing=false,windowNo=0
function toggleView(which='horse'){
 if(mode!=='foot'){notify('Step onto the street for a closer look');return}
 keys.clear();walking=false
 viewing=viewing===which?false:which
 if(!viewing){
  if(!openPoint(player))leave(nearest(player))
  notify('Back on foot  ·  '+locationName(player))
 }else{$('notify').hidden=true;noticeEnd=0}
}
function browseWindows(step){
 windowNo=mod(windowNo+step,3)
}
const aboard=()=>mode==='ride'||mode==='seat'
function clock(t,seconds=true){
 let h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=Math.floor(t)%60,fmt=i=>String(i).padStart(2,'0')
 return (h%12||12)+':'+fmt(m)+(seconds?':'+fmt(s):'')+(h<12?' AM':' PM')
}
function notify(msg){
 $('notify').textContent=msg;$('notify').hidden=false;noticeEnd=performance.now()+3200
}
function refresh(){
 train=transit(sec);services=localTraffic(sec,activeDay)
 regional=MILESTONE>=4?regionalActors(sec,activeDay):[]
 syncRider()
 streetFlow(sec)
}
function nearPlatform(){
 return platforms.findIndex(s=>dist(player,s)<5.12)
}
function nearDoor(){
 let q=local(train,player)
 return q.x>0&&q.x<4.7&&Math.abs(Math.abs(q.z)-5.7)<1.85
}
function canBoard(){return train.open&&(nearPlatform()===train.i||nearDoor())}
function board(){
 if(!canBoard())return
 let before=camera(),p=local(train,player)
 mode='ride';boardedAt=train.j;rideZ=p.z<0?-4.12:4.12
 player.yaw=train.dir<0?PI:0;player.pitch=-.039
 crossDoor(before,camera(),1)
 notify('On board  ·  Walk the aisle or take a seat')
}
function leave(i){
 viewing=false
 let s=platforms[i]
 player={x:s.x,z:s.z,yaw:i===0?1.03:i===1?PI+.947:i===2?PI-.87:i===3?PI+.68:s.vertical?1.18:PI-.48,pitch:i===0?.377:i<=2?.17:.012};mode='foot';bench=null
}
function start(direct=false){
 viewing=false;crossing=null;bench=null;served=false;walking=false;$('notify').hidden=true;noticeEnd=0
 sec=16*3600+20*60+2;refresh();keys.clear()
 player={x:34.7,z:9.01,yaw:2.202,pitch:0}
 mode='foot';last=performance.now();$('intro').hidden=true;$('hud').hidden=false
 if(direct){sec=originTime+1;refresh();leave(0);board();crossing=null}
 cvs.focus()
 beginSession()
}
function action(){
 if(viewing)return viewing==='windows'?'Leave the display':'Return to the street'
 if(mode==='local')return rideChoice()
 if(mode==='coach')return trainTime(sec).open?'Step off · Union Terminal':coachSeat?'Stand up':'Take a window seat'
 if(mode==='foot'){
   if(player.x< -91){
    if(dist(player,berth)<5.6)return trainTime(sec).open?'Board passenger train':'Meet the train'
    return ''
   }
   const a=openCar()
   if(a)return 'Board '+a.line+' · '+a.destination
   if(dist(player,{x:694.8,z:26})<5.1||dist(player,{x:680,z:9})<5.1)return 'Read about the Adolphus'
   if(dist(player,{x:728.4,z:9})<5.8)return 'Read about Magnolia'
   if(player.z>=76&&player.z<81.53&&player.x>852.38&&player.x<868.42)return 'Browse the windows'
   if((player.x>841&&player.x<852.38&&player.z>=76&&player.z<81.53)||
      (player.x>=868&&player.x<873&&player.z>12&&player.z<76)||
      (player.x>841&&player.x<868&&Math.abs(player.z-9.6)<2.6))return 'About Neiman Marcus'
   if((player.x>891&&player.x<910&&(Math.abs(player.z-78.52)<2.94||Math.abs(player.z-9.48)<2.94))||
      (player.x>886.9&&player.x<892&&player.z>12&&player.z<76))return 'See the Mercantile clock'
   if(storeAction())return storeAction()
   if(canBoard())return 'Board streetcar'
   if(benches.some(q=>dist(player,q)<2.53))return 'Sit on bench'
   if(nearPlatform()>=0)return 'Show next streetcar'
   if(nearestConnection(player,4))return 'See local departures'
   if(atTitche(player))return 'About Titche-Goettinger'
   if(dist(player,{x:0,z:0})<6)return 'Inspect the turn'
 }
 if(mode==='bench')return 'Stand up'
 if(aboard()){
   if(train.open&&train.j!==boardedAt)return 'Step off · '+stops[train.i]
   if(mode==='seat')return 'Stand up'
   return 'Take a window seat'
 }
 return ''
}
function interact(){
 if(panel||mode==='intro')return
 let cmd=action()
 if(viewing){toggleView(viewing);return}
 if(mode==='local'){
   if(cmd.startsWith('Step off'))stepDown()
   else {satDown=!satDown;player.yaw=satDown?-1.19:0;player.pitch=-.035}
   return
 }
 if(cmd==='See local departures'){show('lines');return}
 if(cmd.startsWith('Board ')&&cmd.includes(' · ')){joinCar(openCar());return}
 if(cmd==='About Titche-Goettinger'){show('titche');return}
 if(cmd==='Browse the windows'){windowNo=windowIndex(player);toggleView('windows');return}
 if(cmd==='See the Mercantile clock'){toggleView('bank');return}
 if(cmd==='About Neiman Marcus'){show('main');return}
 if(cmd==='Meet the train'){meetTrain();return}
 if(mode==='coach'&&trainTime(sec).open){atTerminal();return}
 if(cmd==='Board passenger train'||mode==='coach'){rideTrain();return}
 if(cmd.startsWith('Read about')){show('landmarks');return}
 if(cmd&&cmd===storeAction()){handleStore(cmd);return}
 if(cmd==='Board streetcar')board()
 else if(cmd==='Sit on bench'){
   bench=benches.find(b=>dist(player,b)<2.53)
   player.yaw=bench.yaw;player.pitch=-.045;mode='bench'
 }else if(cmd==='Show next streetcar')show('time')
 else if(cmd==='Inspect the turn')show('about')
 else if(mode==='bench'){
   Object.assign(player,world(bench,0,.86));mode='foot'
 }else if(aboard()){
   if(cmd.startsWith('Step off'))exitRide()
   else if(mode==='seat'){mode='ride';player.yaw=train.dir<0?PI:0;player.pitch=0}
   else{
    mode='seat'
    seatSide=sin(player.yaw)<-.01?-1:1;seatZ=vacantWindow(seatSide,rideZ,sec)
    player.yaw=(train.dir<0?PI:0)+(train.dir)*seatSide*1.455;player.pitch=-.065
   }
 }
}
function openPoint(p){
 if(blockedByTransport(p))return false
 if(p.x< -91)return stationWalk(p)&&!traffic.some(a=>Math.abs(p.x-a.x)<2.67&&Math.abs(p.z-a.z)<1.22)
 if(p.x<extent.west||p.x>extent.east||p.z<extent.south||p.z>extent.north)return false
 if(p.x>=12&&p.x<=24.8&&p.z>=12&&p.z<=24.8)return storeWalk(p)
 if(curb(p)>11.51)return surveyWalk(p)
 if(p.z>11.31&&p.z<12&&Math.abs(p.x-18.4)<1.8&&Math.abs(p.x-18.4)>.79)return false
 if(benches.some(b=>{let q=local(b,p);return Math.abs(q.z)<.614&&Math.abs(q.x)<1.32}))return false
 let q=local(train,p)
 if(Math.abs(q.x)<1.56&&Math.abs(q.z)<7.48)return false
 // Street traffic is tested in physical metres in blockedByTransport.
 const [u,v]=offsets(p),dx=Math.abs(u),dz=Math.abs(v)
 for(let k of [10.6,29])if(Math.hypot(dx-8.34,dz-k)<.44||Math.hypot(dz-8.34,dx-k)<.44)return false
 return true
}
function move(dt){
 if(viewing)return
 const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
 player.yaw+=axis('arrowright','arrowleft')*dt*1.87
 player.pitch=clamp(player.pitch+axis('arrowup','arrowdown')*dt*1.1,-1.32,1.3)
 let f=axis('w','s'),s=axis('d','a'),speed=keys.has('shift')?4.9:1.88
 walking=false
 if(mode==='local'){
  if(!satDown)aisle=clamp(aisle+(f*cos(player.yaw)-s*sin(player.yaw))*dt*1.42,-riding.half+1.55,riding.door-.62)
 }else if(mode==='coach'&&!coachSeat){
   coachZ=clamp(coachZ+(f*cos(player.yaw)-s*sin(player.yaw))*dt*1.5,-8.7,8.7)
 }else if(mode==='ride'){
  rideZ=clamp(rideZ+(f*(cos(player.yaw)>=0?1:-1)-s*sin(player.yaw))*dt*1.35,-5.74,5.74)
 }else if(mode==='foot'){
   let interior=inStore(player)
   let v=speed*dt/Math.max(1,Math.hypot(s,f))
   let pos=fromMetres(world({...metres(player),yaw:player.yaw},s*v,f*v))
   if(openPoint({x:pos.x,z:player.z}))player.x=pos.x
   if(openPoint({x:player.x,z:pos.z}))player.z=pos.z
   if(!openPoint(player)){
    for(let veh of [train,...services,...regional.filter(v=>v.kind!=='person'),...traffic]){
     const pose=poseM(veh),q=local(pose,metres(player)),isTrain=veh===train,w=isTrain?1.72:(veh.halfW||veh.width/2||1.12)+.35
     if(Math.abs(q.x)<w&&Math.abs(q.z)<(isTrain?7.68:(veh.halfL||veh.half||2.74)+.37)){
      let dest=fromMetres(world(pose,q.x<0?-w:w,q.z))
      if(openPoint(dest))Object.assign(player,dest)
     }
    }
    if(!openPoint(player))leave(nearest(player))
   }
   if(inStore(player)!==interior)chime()
   walking=!!(f||s)
   if(walking)walkCycle+=dt*speed*4.5
   if((player.x>=-91||player.x< -147)&&Math.min(player.x-extent.west,extent.east-player.x,player.z-extent.south,extent.north-player.z)<.35&&walking&&performance.now()>noticeEnd)notify('Edge of the district  ·  M opens the map')
 }
}
function camera(){
 if(viewing==='horse')return horseView()
 if(viewing==='bank')return bankView()
 if(viewing==='windows')return windowView(windowNo)
 let v={...player,y:1.636+(curb(player)>7.68?.15:0)+(walking?.024*sin(walkCycle):0),zoom:1.61}
 if(mode==='intro'){
   let aspect=innerWidth/innerHeight
   return {x:950,y:2.59,z:85.9,yaw:aspect<1?.943:.827,pitch:aspect<1?.212:.292,zoom:aspect<1?1.15:1.57}
 }
 if(mode==='foot'&&Math.abs(player.x-704)<12&&player.z<0&&player.z> -83)v.zoom=1.61-.233*clamp((v.pitch-.2)/.3,0,1)
 if(mode==='foot'&&Math.abs(player.x-880)<13&&player.z>93)v.zoom=1.36
 if(mode==='local')return passengerCamera(v)
 if(mode==='coach')return coachCamera(v)
 if(mode==='bench')return {...v,x:bench.x,z:bench.z,y:1.391}
 if(aboard()){
   let p=mode==='seat'?world(train,.764*seatSide,seatZ):world(train,0,rideZ)
   return {...v,...p,y:mode==='seat'?2.064:2.412,yaw:player.yaw+train.yaw,zoom:1.33}
 }
 return v
}
function updateHud(cam){
 const i=aboard()?train.i:nearest(player),txt=action()
 $('clock').textContent=(activeDay===3?'':dayLabel[activeDay].slice(0,3)+'  ')+clock(sec)
 $('hint').textContent=txt;$('prompt').hidden=!txt||!!crossing
 const d=Math.round(dist(metres(player),metres(platforms[i])))
 $('where').textContent=aboard()?'Car 620  ·  To '+destination(train.dir):mode==='bench'?'Seated on bench':locationName(player)
 $('route').textContent=aboard()?(train.waiting?stops[i]+'  ·  Departs in '+waitText(train.left):'Next  ·  '+stops[train.next]+' in '+waitText(train.eta)):d+' m to stop  ·  '+countdown(i)
 const inside=inStore(player)&&mode==='foot'&&!viewing
 const station=mode==='coach'||player.x< -91
 $('lineNo').textContent=viewing?'★':station?'UT':'16'
 $('skyBtn').hidden=mode!=='foot'||viewing
 $('bankBtn').hidden=mode!=='foot'||!!viewing
 $('windowTour').hidden=viewing!=='windows'
 if(viewing==='windows'){
   $('where').textContent='Neiman-Marcus'
   $('route').textContent='1618 Main  ·  Window '+(windowNo+1)+' of 3'
   $('windowName').textContent=salonNames[windowNo]
 }else if(viewing==='bank'){
   $('where').textContent='Mercantile National Bank'
   $('route').textContent='1943 clock  ·  T to change time  ·  C to return'
 }else if(viewing){
   $('where').textContent='Flying Red Horse'
   $('route').textContent='Magnolia Building  ·  G to return'
 }else if(station){
   let tt=trainTime(sec)
   $('where').textContent=mode==='coach'?'Union Terminal · Coach':'Union Terminal'
   $('route').textContent=(mode==='coach'?'':Math.round(dist(player,berth))+' m to train  ·  ')+(tt.open?'Departs in ':'Returns in ')+waitText(tt.remaining)
 }
 if(inside){
  $('where').textContent='Skillern’s'
  $('route').textContent=dist(player,counter)<2.82?'At the soda fountain':'Meet Ruth at the counter'
 }
 $('storeGuide').hidden=viewing||station||aboard()||mode==='bench'||inside||dist(player,threshold)<3
 $('storeGuide').textContent=(dist(player,threshold)<54?'Skillern’s · '+Math.round(dist(player,threshold))+' m':'Stop '+(i+1)+' · '+stops[i])+'  · Map [M]'
 if(player.x>950&&player.x<1035&&player.z>57&&player.z<190){
   $('storeGuide').textContent='Titche-Goettinger  ·  Field guide [B]'
 }else if(player.x>791&&player.x<=950&&player.z>=-12&&player.z<164){
   $('storeGuide').textContent=(player.z>102?'Walk south to Main':player.x<880?'Neiman Marcus  ·  1618 Main':'Mercantile  ·  C for clock')+'  ·  M'
 }else if(player.x>667&&player.z>39&&player.z<111){
   $('storeGuide').textContent=(player.x>716?'West to Akard':player.x<692?'East to Akard':'South to Commerce')+'  ·  Adolphus & Magnolia  ·  M'
 }else if(player.x>662&&player.x<810&&player.z>=-77&&player.z<=39){
   $('storeGuide').textContent='Adolphus & Magnolia  ·  G for Pegasus'
 }
 $('compass').textContent=['N','NE','E','SE','S','SW','W','NW'][mod(Math.round(cam.yaw*4/PI),8)]
 $('exit').hidden=!(mode==='coach'&&trainTime(sec).open)&&!(aboard()&&train.open&&train.j===boardedAt)
 routeStrip();connectionHud()
 if(performance.now()>noticeEnd)$('notify').hidden=true
}
function resume(){
 panel='';$('sheet').hidden=true;keys.clear();last=performance.now()
 if(mode!=='intro')cvs.focus()
 soundAndLookOnClose()
}
function jump(t,i=-1){
 if(mode==='local')stepDown()
 keys.clear()
 if(i>=0)leave(i)
 else if(aboard())leave(train.i)
 else if(mode==='coach')atTerminal()
 if(t>=86400&&activeDay<3)activeDay++
 sec=mod(t,86400);refresh()
 if(mode==='foot'&&!openPoint(player))leave(nearest(player))
 resume();notify(dayLabel[activeDay]+'  ·  '+clock(sec,false))
}
function show(which){
 keys.clear();crossing=null;panel=which
 releaseLook(true)
 audioPause(true)
 $('sheet').className=which==='talk'?'conversation':['map','guide','lines','departures'].includes(which)?'atlas':''
 $('sheet').hidden=false
 const out=$('contents')
 let i=aboard()?(train.waiting?train.i:train.next):nearest(player)
 let kicker='<div class="micro">Dallas 1947 &nbsp; / &nbsp; '+dayLabel[activeDay]+'</div>'
 if(which==='lines'){networkPage()}
 else if(which==='departures'){regionalPage()}
 else if(which==='guide'){fieldGuide()}
 else if(which==='titche'){
  out.innerHTML=kicker+'<h2>Titche-Goettinger</h2><p>The store opened here in 1929. Look up past the awnings for the arches of the second floor, then count the paired windows just below the roof.</p><p>Walk around the corner onto St. Paul. Sixteen bays carry the store all the way to Elm. The Main and Elm fronts each have nine.</p><p>Small medallions by the doors pair cattle with oil on Main, cotton with wheat on St. Paul, and timber with manufacturing on Elm.</p><p>The 1950s addition is omitted. The glass displays, colors, crests and signs are imagined. The store is an exterior only.</p><small>National Register · 96000586</small>'
 }else if(['talk','menu','goods','history'].includes(which)){
   shopPage(which)
 }else if(which==='main'){
  out.innerHTML=kicker+'<h2>Main at Ervay</h2><p><b>Neiman-Marcus</b> moved to this corner in 1914. New space opened in 1927 and 1928. From the Main Street sidewalk, look for four floors of cream terra cotta. The two extra stories came in the 1950s.</p><p><b>Across Ervay</b>, the Mercantile National Bank rose in 1943. Its pink granite entrances face Main and Commerce. The clock still had wooden faces in 1947. The weather spire came in 1958.</p><p>The two exteriors are interpretations. The merchandise and signs are original designs for this scene. Sunday opening hours are unknown.</p><button id="seeWindows" class="primary">Browse three window displays</button><button class="under" id="seeClock">View the bank clock</button>'
  $('seeWindows').onclick=()=>{resume();windowNo=0;toggleView('windows')}
  $('seeClock').onclick=()=>{resume();toggleView('bank')}
 }else if(which==='landmarks'){
  out.innerHTML=kicker+'<h2>Commerce at Akard</h2><p><b>The Adolphus</b> opened in 1912. Look up from Akard at the granite base, patterned brick, dormers and steep slate roof. The later wings extend toward Field and Main.</p><p><b>Magnolia Building</b> opened in 1922. By 1934, a rotating oil derrick sign crowned the tower. Two red enameled horses, each about 40 feet long, stood 14 feet apart.</p><p>These exterior studies follow the Dallas landmark nominations. The dimensions of the surrounding blocks and details of the signs are approximate.</p><button id="seeHorse" class="primary">View the flying red horse</button>'
  $('seeHorse').onclick=()=>{resume();toggleView()}
 }else if(which==='time'){
  out.innerHTML='<div class="micro">Dallas 1947 &nbsp; / &nbsp; Central time</div><h2>Day &amp; time</h2>'+calendarTabs()+'<p>The day runs in real time. Loading a time resets traffic and pedestrians.'+(aboard()?' You’ll return to the last stop.':mode==='coach'?' You’ll return to Union Terminal.':'')+'</p><input aria-label="Time of day" type="time" id="picker" required value="'+String(Math.floor(sec/3600)).padStart(2,'0')+':'+String(Math.floor(sec/60)%60).padStart(2,'0')+'"><button class="primary" id="go">Load time</button><p>Or start at the next boarding window.</p><button class="under" id="next">Meet the car at '+stops[i]+' →</button>'
  bindCalendar()
  $('go').onclick=()=>{let val=$('picker').valueAsNumber;if(Number.isFinite(val)){activeDay=markedDay;jump(val/1000)}else $('picker').reportValidity()}
  if(mode==='coach'||player.x< -91){
   $('next').textContent='Meet the train at Union Terminal →'
   $('next').onclick=()=>{activeDay=markedDay;meetTrain()}
  }else $('next').onclick=()=>{activeDay=markedDay;meet(i)}
 }else if(which==='map'){
  routeMap(i)
 }else if(which==='help'){
  out.innerHTML=kicker+'<h2>Explore Dallas</h2>'+[['Lines and connections','N'],['Walk / run','W A S D / Shift'],['Building field guide','B'],['Look around','Drag or arrow keys'],['Mouse look / release','L / Esc'],['Pegasus / Mercantile clock','G / C'],['Change window display','← / →'],['Toggle sound','V'],['Frame statistics','P'],['Talk, board, sit, stand or exit','E'],['Leave at an open door','X'],['Map / time / help','M / T / H']].map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p>Mouse look starts on desktop. Press L to toggle. On foot, press G to see Pegasus. Press G again to return. Set the time to 7 PM to see the neon. Press C for the Mercantile clock. Return with E. On Main, walk up to the Neiman-Marcus displays and press E to browse. Use the map for the landmarks, Skillern’s and Union Terminal.</p><p>Board beside a stop or an open door. Walk the aisle with W and S. Look toward a window and press E for a seat. Press E when the doors open at another stop to get off. Stay aboard for the return. On the map, pick a numbered stop and choose a direction to board there.</p><p>Walk west from Record at Young to Union Terminal. Find the train on the first platform or use the map to meet it. Press E to board, sit in motion, or step off on return.</p><button id="info" class="under">Reconstruction notes</button><button class="primary" id="home">Back to title</button>'
  $('info').onclick=()=>show('about')
  $('home').onclick=()=>{viewing=false;mode='intro';sec=originTime+3;refresh();resume();$('hud').hidden=true;$('intro').hidden=false}
 }else{
 out.innerHTML=kicker+'<h2>Dallas in motion</h2><p>Use N for the city lines, connections and terminal boards. Choose Friday, Saturday, Sunday or an illustrative day with T. Texas Independence Day falls on Sunday. No holiday change has been assumed.</p><p><b>The turn.</b> Richard H. Young photographed PCC 620 turning from Commerce onto Record on May 10, 1946. The turn is probable for March 1947.</p><p><b>The extension.</b> This ride follows the 1942 routing key via Main and Market. The 1953 key uses a different approach. Neither resolves the March 2 service. The southern limit at Young is a game boundary.</p><p><b>The street.</b> Main near Poydras draws on a view dated 1947. Skillern’s appears in 1946. The buildings, shop interiors, passengers and conversation are interpretations. Segregation shaped who could sit or travel where. The reconstruction leaves restrictions unenforced while carrier-specific rules and their application remain under study.</p><p><b>The timetable.</b> Fourteen illustrative stops connect Main at St. Paul to Record at Young on a reversible shuttle. The timetable and the assignment of car 620 are provisional.</p><p><b>St. Paul.</b> Look for Titche-Goettinger at Main. The guide (B) distinguishes provisional landmarks from footprints traced from Sanborn maps corrected through May 1950. No whole block is verified for this Sunday.</p><p><b>Ervay.</b> Neiman-Marcus has four floors and three imagined window displays. The Mercantile retains its earlier clock and spire. Both are exteriors.</p><p><b>Akard.</b> The hotel and Magnolia tower are exterior studies based on city landmark records. The Union Terminal train is a separate, invented two-minute demonstration. Sunday operations, streets and building dimensions remain approximate.</p><div class="micro">D19 / D22 / D23 / D35 / D48 / D52 / D53 / D54 / D64 / D72 / D78 / D120 / D129–134 / D139–140 / D201–209</div><small>Transport 01 · Private &nbsp;·&nbsp; '+engineName+' &nbsp;·&nbsp; SUMO + Blender</small>'
 }
 $('close').focus()
}

const exitButton=document.createElement('button')
exitButton.id='exit';exitButton.className='tbtn';exitButton.textContent='X · Exit'
exitButton.style.cssText='pointer-events:auto;position:absolute;bottom:21%;left:50%;transform:translateX(-50%)';exitButton.hidden=true
$('hud').append(exitButton)
$('journey').onclick=()=>show(mode==='local'?'lines':'map')
$('networkBtn').onclick=()=>show('lines')
$('tour').onclick=()=>{start();show('lines')}
$('dates').onclick=()=>{start();show('time')}
$('skyBtn').onclick=()=>toggleView()
$('bankBtn').onclick=()=>toggleView('bank')
$('windowPrev').onclick=()=>browseWindows(-1)
$('windowNext').onclick=()=>browseWindows(1)
$('stpaul').onclick=()=>{start();sec=originTime+3;refresh();visitSite(0)}
$('guide').onclick=()=>show('guide')
$('ervay').onclick=()=>{start();sec=originTime+service[1].at+3;refresh();ervayStart()}
$('shopWindows').onclick=()=>{start();visitNeiman(true)}
$('akard').onclick=()=>{start();akardStart()}
exitButton.onclick=()=>{if(mode==='local'&&riding.open){stepDown();return}if(mode==='coach'&&trainTime(sec).open)atTerminal();else if(aboard()&&train.open)exitRide()}
$('enter').onclick=()=>start()
$('quick').onclick=()=>start(true)
$('prompt').onclick=()=>{if(!crossing)interact();if(!panel)cvs.focus()}
for(let [id,p] of [['timeBtn','time'],['mapBtn','map'],['helpBtn','help'],['about','about']])$(id).onclick=()=>show(p)
$('sheet').onclick=e=>{if(e.target===$('sheet'))resume()}
$('close').onclick=resume
addEventListener('keydown',(e:KeyboardEvent)=>{
 let k=e.key.toLowerCase()
 if(k==='escape'){if(panel)resume();else if(mode!=='intro')releaseLook();return}
 if(panel==='guide'&&k==='b'){resume();return}
 if(panel){if(k==='enter'&&panel==='time'&&document.activeElement===$('picker'))$('go').click();return}
 if(mode==='intro')return
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(k==='p'&&!e.repeat){
  diagnostics=!diagnostics;framesMs=[];slow=0;runSeconds=0;reportAt=0
  $('stats').hidden=!diagnostics;$('stats').textContent='Sampling frames…'
 }
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','e','n','m','h','t','x','g','c','b'].includes(k)){
   e.preventDefault()
   if(e.repeat)return
   keys.add(k)
   if(viewing==='windows'&&(k==='arrowright'||k==='arrowleft'))browseWindows(k==='arrowright'?1:-1)
   if(k==='c'&&!crossing)toggleView('bank')
   if(k==='g'&&!crossing)toggleView()
   if(k==='e'&&!crossing)interact()
   if(k==='x')exitButton.onclick()
   if(k==='m')show('map')
   if(k==='n')show('lines')
   if(k==='b')show('guide')
   if(k==='t')show('time')
   if(k==='h')show('help')
 }
})
addEventListener('keyup',(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>{keys.clear();drag=null})
document.addEventListener('visibilitychange',()=>{keys.clear();last=performance.now();audioPause(document.hidden||!!panel)})
let drag=null
function look(dx,dy){
 if(viewing||mode==='intro'||panel||crossing)return
 player.yaw+=dx*.004;player.pitch=clamp(player.pitch-dy*.003,-1.32,1.3)
}
cvs.onpointerdown=e=>{
 if(document.pointerLockElement||panel||mode==='intro')return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};cvs.setPointerCapture(e.pointerId)
}
cvs.onpointermove=e=>{
 if(fallbackLook&&e.pointerType==='mouse'&&!document.pointerLockElement){look(e.movementX||0,e.movementY||0);return}
 if(!drag||drag.id!==e.pointerId||document.pointerLockElement)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy)
 look(-dx,dy)
}
cvs.onpointerup=e=>{
 if(drag&&drag.moved<5&&e.pointerType==='mouse'&&!fallbackLook)flipLook()
 drag=null
}
cvs.onpointercancel=()=>drag=null
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===cvs)look(e.movementX,e.movementY)})
for(let el of document.querySelectorAll<HTMLElement>('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)}
 el.onlostpointercapture=()=>keys.delete(el.dataset.key)
}
let diagnostics=false,runSeconds=0,framesMs=[],slow=0,reportAt=0
function recordFrame(delta,now){
 if(!diagnostics||delta<=0)return
 runSeconds+=delta
 framesMs.push(delta*1000)
 if(delta>.05)slow++
 if(now-reportAt>=1000){
   const n=framesMs.length,mean=framesMs.reduce((a,b)=>a+b,0)/n
   const p95=framesMs.sort((a,b)=>a-b)[Math.floor(n*.95)]
   $('stats').textContent=engineName+' · '+Math.round(1000/mean)+' fps · p95 '+Math.round(p95)+' ms · '+detailedCount+' blocks · '+slow+' frames over 50 ms · '+waitText(runSeconds)
   framesMs=[];reportAt=now
 }
}
function tick(now){
 let delta=Math.max(0,(now-last)/1000);last=now
 if(!panel&&!document.hidden){
  if(mode!=='intro'){
    changeClock(delta)
    refresh()
    let dt=Math.min(delta,.16)
    while(dt>0&&!crossing){move(Math.min(.025,dt));dt-=.025}
  }
  const cam=interpolate(camera(),now)
  draw(sec,cam,train,travelers,traffic)
  if(mode!=='intro'){updateHud(cam);soundFrame(cam);recordFrame(delta,now)}
 }
 requestAnimationFrame(tick)
}
async function boot(){
 // Packaged HTML works offline. URL-hosted builds can also use the Babylon engine.
 let useB=false
 if(navigator.onLine&&location.hash!=='#offline'&&(location.protocol!=='file:'||location.hash==='#babylon')){
  useB=await new Promise(resolve=>{
   let s=document.createElement('script')
   s.src='https://cdn.jsdelivr.net/npm/babylonjs@8.46.0/babylon.js'
   s.onload=()=>resolve(!!(window as any).BABYLON);s.onerror=()=>resolve(false)
   document.head.append(s);setTimeout(()=>resolve(false),3300)
  })
 }
 function prepare(enabled){
   refresh()
   draw=graphics(enabled)
   engineName=enabled?'Babylon.js':'WebGL offline renderer'
   draw(sec,camera(),train,travelers,traffic)
 }
 try{prepare(useB)}catch(err){
   if(!useB)throw err
   console.warn('Falling back to embedded WebGL',err)
   let old=cvs,next=old.cloneNode(false) as HTMLCanvasElement
   next.onpointerdown=old.onpointerdown;next.onpointerup=old.onpointerup;next.onpointermove=old.onpointermove;next.onpointercancel=old.onpointercancel
   old.replaceWith(next);cvs=next
   prepare(false)
 }
 $('load').hidden=true;$('actions').hidden=false
 requestAnimationFrame(tick)
}

