// Map and timetable are driven by the same schedule as the wheels and doors.
const destination=dir=>dir===1?'Young':'St. Paul'
function waitText(t){
 const n=Math.ceil(t)
 return n<60?n+'s':Math.floor(n/60)+'m '+String(n%60).padStart(2,'0')+'s'
}
function nextArrival(i,t){
 let dir=arrivalIn(i,t,1)<arrivalIn(i,t,-1)?1:-1
 if(i===0)dir=1
 if(i===LAST)dir=-1
 return {dir,seconds:arrivalIn(i,t,dir)}
}
function waitUntilOpen(i,dir=0){
 // Open the chosen stop one second after arrival. Advance civil dates
 // on rollover. The reference shuttle repeats its 960 s cycle.
 if(train.i===i&&(!dir||dir===train.dir)&&train.open&&train.left>4)return 0
 if(train.i===i&&(!dir||dir===train.dir)&&train.sec<1)return 1-train.sec
 return arrivalIn(i,sec,dir)+1
}
function meet(i,dir=0){jump(sec+waitUntilOpen(i,dir),i)}
function countdown(i){
 if(train.i===i&&train.waiting)return destination(train.dir)+' · '+(train.open?'Departs in '+waitText(train.left):train.sec<1?'Arriving':'Closing')
 let next=nextArrival(i,sec)
 return destination(next.dir)+' · Due in '+waitText(next.seconds)
}
function routeStrip(){
 const el=$('journey')
 el.hidden=!aboard()
 if(el.hidden)return
 const i=train.i,d=train.dir,p=Math.abs((train.s-platforms[i].s)/(platforms[train.next].s-platforms[i].s))
 $('endOfLine').textContent=(train.waiting?'Stop '+(i+1):'Next '+(train.next+1))+' of '+stops.length
 $('routeRun').style.width=((i+d*p)/LAST*100)+'%'
 $('bead').style.left=$('routeRun').style.width
 const title=train.waiting?stops[i]:'Next · '+stops[train.next]
 el.title=title+'   /   M for all stops'
}
function visitNeiman(tour=false){
 ervayStart()
 player={x:863.74,z:79.264,yaw:PI+.466,pitch:.16}
 if(tour){windowNo=0;toggleView('windows')}
 else notify('Neiman Marcus  ·  Press E to browse the displays')
}
const stopNotes=[
 'Titche-Goettinger is on the north side of Main. Follow its arched storefronts up St. Paul to Elm.',
 'Step off at Ervay. On the south side of Main, Neiman Marcus is west of Ervay and the Mercantile is east.',
 'Look east along Main for the Wilson Building and the display windows of Neiman Marcus.',
 'Walk south on Akard to Commerce for the Adolphus and Magnolia. Press G on foot for a close look at Pegasus.',
 'Look east toward Akard. The Adolphus arcade opens onto the south side of Main.',
 'Follow the string of shops on Main between Martin and Field.',
 'Travel west toward Poydras through the older street grid.',
 'Start on Main near the hotel signs. The car runs west toward Lamar.',
 'Pass the theater marquee on Main. Walk one block south to Commerce for the bus terminal.',
 'Stay aboard to follow the two bends through Market and onto Commerce.',
 'Find Skillern’s beneath the striped awning. The track turns south at Record.',
 'Follow Record south past print shops and the first loading doors.',
 'Look for water tanks and freight sheds between Wood and Young.',
 'Walk west via Young to Union Terminal or stay aboard to return to St. Paul.'
]
function routeMap(chosen){
 const p=viewing?player:camera(),out=$('contents'),q=platforms[chosen]
 let line=[rail(0),...route.slice(1,-1).map(([x,z])=>({x,z})),rail(TRIPS.span)].map(p=>[p.x,p.z]).map(([x,z])=>x+','+(-z)).join(' ')
 let pick=platforms.map(s=>rail(s.s))
 let html='<div class="micro">Dallas Railway &amp; Terminal &nbsp; / &nbsp; Route study</div><h2 class="lineTitle"><span>16</span> Seventh line</h2>'
 html+='<div class="routeGrid"><div><svg id="map" viewBox="-194 -282 1364 630" aria-label="Downtown Dallas. North up. Select a stop." role="group">'
 html+='<defs><pattern id="blocks" x="0" y="0" width="88" height="88" patternUnits="userSpaceOnUse"><rect x="9" y="9" width="70" height="70" rx="4" fill="#dbc8a2" stroke="#c2ac82"/><rect x="13" y="13" width="62" height="62" rx="2" fill="none" stroke="#cfb88e"/></pattern></defs><rect x="-90" y="-273" width="1242" height="611" fill="url(#blocks)"/><rect x="772" y="-79" width="40" height="70" fill="#dbc8a2"/>'
 html+='<rect x="427" y="-167" width="26" height="70" fill="#dbc8a2"/>'
 html+='<rect x="427" y="9" width="26" height="70" fill="#dbc8a2"/><path d="M837 9v70 M928 9v70" stroke="#f4e4c6" stroke-width="5"/>'
 for(const x of [440,528])html+='<rect x="'+(x-13)+'" y="97" width="26" height="70" fill="#dbc8a2"/>'
 for(const x of [440,528])html+='<rect x="'+(x-13)+'" y="185" width="26" height="70" fill="#dbc8a2"/>'
 html+='<polyline points="'+PARCELS.marilla.map(([x,z])=>x+','+-z).join(' ')+'" fill="none" stroke="#f4e4c6" stroke-width="4"/><rect x="-76" y="188" width="64" height="64" fill="#a1b981"/><circle cx="-44.75" cy="219.85" r="7.2" fill="#517a80"/>'
 for(const x of [440,792])html+='<rect x="'+(x-13)+'" y="-255" width="26" height="70" fill="#dbc8a2"/>'
 html+='<path d="M1011 184v72" stroke="#f4e4c6" stroke-width="5"/>'
 for(const area of Object.values(SECTIONS) as any[])for(const r of area)if(r.n)html+='<polygon points="'+r.p.map(([x,z])=>x+','+-z).join(' ')+'" fill="'+(r.id.includes('-P')?'#709f8b':'#b9c5a7')+'" stroke="#f4e4c6" stroke-width=".53"/>'
 html+='<text x="988" y="-127" text-anchor="middle" fill="#173539" font-size="20" font-weight="bold">T</text>'
 const label=(x,y,s,rot=0)=>'<text transform="translate('+x+' '+y+') rotate('+rot+')" font-size="17" fill="#4c463a" text-anchor="middle" font-weight="600">'+s+'</text>'
 for(let k=-2;k<5;k++){
  html+=label(k===0?240:395,88*(k-1)+4.7,avenues[k])
 }
 for(let k=0;k<14;k++)html+=label(88*k+5,143,streets[k],-90)
 html+=label(792,-135,'Stone')
 html+=label(660,-132,'Exchange Pl.',-90)+label(855,-39,'N')+label(902,-40,'B')
 html+='<path d="M-178 48 Q-151 158 -151 200L-151 306" fill="none" stroke="#2f4b48" stroke-width="5"/><rect x="-140" y="191" width="37" height="65" fill="#366558"/>'+label(-119,285,'Union')+label(-119,305,'Terminal')
 html+=label(679,-29,'A')+label(729,-26,'M')
 for(let [i,car] of consist(sec).entries())html+='<rect x="-4" y="-9" width="8" height="18" fill="'+(i?'#396360':'#992f1c')+'" transform="translate('+car.x+' '+(-car.z)+') rotate('+(car.yaw*180/PI)+')"/>'
 html+='<polyline points="'+line+'" fill="none" stroke="#fdf3d6" stroke-width="12"/><polyline points="'+line+'" fill="none" stroke="#ac402b" stroke-linejoin="round" stroke-width="7"/>'
 html+='<path d="M-58 -126l8 -27 9 27-9 -6z" fill="#192d2c"/>'+label(-50,-106,'N')
 html+='<rect x="11.5" y="-25" width="14" height="14" fill="#14604b"/><text x="18" y="-32" font-weight="bold" fill="#124537" font-size="17">Skillern’s</text>'
 for(let [i,r] of pick.entries()){
   let x=r.x,z=-r.z
   html+='<g id="marker'+i+'" style="cursor:pointer"><circle cx="'+x+'" cy="'+z+'" r="'+(i===chosen?22:18)+'" fill="'+(i===chosen?'#ffca63':'#fff9e9')+'" stroke="#8e3428" stroke-width="3"/><text x="'+x+'" y="'+(z+5.4)+'" text-anchor="middle" fill="#622c21" font-weight="bold" font-size="20">'+(i+1)+'</text></g>'
 }
 html+='<g pointer-events="none"><g transform="translate('+train.x+' '+(-train.z)+') rotate('+(train.yaw*180/PI)+')"><rect x="-6" y="-11" width="12" height="22" rx="4" fill="#a32818" stroke="white" stroke-width="2"/><path d="M-4 -3h8M-4 3h8" stroke="white" stroke-width="2"/></g>'
 html+='<path d="M0 -14L9 10L0 6L-9 10Z" transform="translate('+p.x+' '+(-p.z)+') rotate('+(p.yaw*180/PI)+')" fill="#006758" stroke="#fff" stroke-width="2.4"/></g></svg>'
 html+='<div class="legend"><b>▲ You</b> &nbsp; <span>▮ Car 620</span> &nbsp; · &nbsp; '+clock(sec)+'</div><div class="sights"><button id="gotoTitche">T · Titche’s</button><button id="showGuide">Field guide · B</button><button id="gotoErvay">N · Neiman Marcus</button><button id="gotoBank">B · Mercantile clock</button><button id="gotoAkard">A · Adolphus</button><button id="gotoHorse">M · Pegasus</button><button id="gotoStore">Skillern’s</button><button id="gotoRail">Meet the train · Union Terminal</button></div></div><div class="stopList">'
 for(let i=0;i<stops.length;i++){
  html+='<button data-stop="'+i+'" id="pick'+i+'" class="pick" aria-pressed="'+(i===chosen)+'"><i>'+(i+1)+'</i>'+stops[i]+'<small>'+(train.waiting&&train.i===i?'Here':waitText(arrivalIn(i,sec)))+'</small></button>'
 }
 html+='</div></div><div class="plan"><div><b>'+stops[chosen]+'</b> · '+Math.round(dist(p,q))+' m away<small>'+stopNotes[chosen]+'</small></div><div class="choices"><button id="land">Explore on foot</button>'
 for(let d of [1,-1])if(chosen+d>=0&&chosen+d<=LAST){
   const wait=waitUntilOpen(chosen,d)
   html+='<button class="rideHere" id="take'+d+'">Ride to '+destination(d)+'<small>'+(wait?'Load '+clock(mod(sec+wait,86400)):'Board now')+'</small></button>'
 }
 out.innerHTML='<button id="linesMap" class="under">All city lines &amp; terminals →</button>'+html+'</div></div><div class="fine">Green outlines follow 1950 map corrections. Stops and timing are illustrative. A ride loads its boarding time.</div>'
 $('linesMap').onclick=()=>show('lines')
 for(let i=0;i<stops.length;i++)for(let id of ['pick','marker'])$(id+i).onclick=()=>{routeMap(i);$('pick'+i).focus({preventScroll:true})}
 $('land').onclick=()=>{leave(chosen);resume();notify(stops[chosen])}
 $('showGuide').onclick=()=>show('guide')
 $('gotoTitche').onclick=()=>visitSite(0)
 $('gotoErvay').onclick=()=>{visitNeiman();resume()}
 $('gotoBank').onclick=()=>{ervayStart();player={x:901,z:79.162,pitch:.335,yaw:PI};resume();toggleView('bank')}
 $('gotoStore').onclick=()=>{viewing=false;shopStart();resume()}
 $('gotoRail').onclick=meetTrain
 $('gotoAkard').onclick=()=>{viewing=false;akardStart();player={x:708.7,z:5.8,yaw:-.979,pitch:.416};resume();notify('Adolphus Hotel  ·  Walk north to the Akard entrance')}
 $('gotoHorse').onclick=()=>{viewing=false;akardStart();resume();toggleView();notify('Pegasus  ·  E to return to Akard')}
 for(let dir of [1,-1])if(chosen+dir>=0&&chosen+dir<=LAST)$('take'+dir).onclick=()=>{
   meet(chosen,dir)
   board();crossing=null
 }
}
