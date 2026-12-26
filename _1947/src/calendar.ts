let markedDay=3
function calendarTabs(){
 markedDay=activeDay
 return '<div class="selectors">'+dayLabel.map((v,i)=>'<button id="day'+i+'" class="chip '+(i===markedDay?'picked':'')+'">'+v+'</button>').join('')+'</div><div id="today" class="notice"></div>'
}
function bindCalendar(){
 function describe(){
   let value=$('picker').valueAsNumber,t=Number.isFinite(value)?value/1000:sec
   $('today').textContent=dayLabel[markedDay]+'  ·  '+weekendDemand(t,markedDay,player.x,player.z).reason+'  /  '+weekendNotice(t,markedDay)
 }
 dayLabel.forEach((v,k)=>$('day'+k).onclick=()=>{
   markedDay=k
   dayLabel.forEach((v,j)=>$('day'+j).className='chip '+(j===k?'picked':''))
   describe()
 })
 $('picker').oninput=describe;describe()
}
const terminalViews={'Union Terminal':[-145.7,-224,-2.04,-.035],'Greyhound':[227.3,-19,2.99,.036],'Interurban':[820.5,-151,.9,.03]}
function goTerminal(key,call=null){
 if(call){
   const off=call.action==='Depart'?Math.max(-24,-call.sec):4
   if(sec+call.delta+off>=86400&&activeDay<2)activeDay++
   sec=mod(sec+call.delta+off,86400)
 }
 let [x,z,yaw,pitch]=terminalViews[key]
 player={x,z,yaw,pitch};mode='foot';viewing=false;bench=null;crossing=null
 refresh()
 if(!openPoint(player)){
   for(let x1 of [x-1,x+1,x-2,x+2])if(openPoint({x:x1,z})){player.x=x1;break}
 }
 resume();notify(key+'  ·  '+(call?call.line:'N for services'))
}
function regionalPage(key='Union Terminal',page=0){
 const names=Object.keys(terminalViews),board=regionalBoard(sec,activeDay).filter(a=>a.terminal===key)
 const calls=board.slice(page*7,page*7+7)
 $('contents').innerHTML='<div class="micro">Connections &nbsp; / &nbsp; '+dayLabel[activeDay]+'  ·  '+clock(sec,false)+'</div>'+
 '<div class="navBar"><h2>Terminal board</h2><button class="under" id="backlines">City lines</button><button class="under" id="cal">Day &amp; time</button></div>'+
 '<div class="selectors">'+names.map((v,i)=>'<button class="chip '+(v===key?'picked':'')+'" id="dep'+i+'">'+v+'</button>').join('')+'</div>'+
 '<div class="notice">'+(key==='Interurban'?'Texas Electric · The Jackson &amp; Browder movements are illustrative.':key==='Greyhound'?'Bus calls are staged here for comparison. Exact bay, operator and terminal use remain uncertain.':'Track 1 runs a separate rideable demonstration. Other tracks show representative equipment.')+' Watch from the platform. Listings do not establish an actual trip, access or a guaranteed transfer.</div>'+
 (calls.map((c,i)=>'<div class="dep"><b>'+clock(c.sec,false)+(sec+c.delta>=86400?' +1':'')+'</b><span><b>'+c.line+'  ·  '+c.action+' '+(c.action==='Arrive'?'from':'for')+' '+c.dest+'</b><small>'+c.detail+' · '+c.source+' &nbsp; / &nbsp; '+(activeDay===3?'Illustrative':c.confidence)+'</small></span><button class="chip" id="see'+i+'">Observe →</button></div>').join('')||'<p>No more calls on this date.</p>')+
 '<div class="navBar"><button class="under" id="later">'+(board.length>(page+1)*7?'Later calls →':'First calls')+'</button><button class="primary" id="here">Visit now →</button></div>'
 names.forEach((v,i)=>$('dep'+i).onclick=()=>regionalPage(v))
 $('here').onclick=()=>goTerminal(key)
 $('later').onclick=()=>regionalPage(key,board.length>(page+1)*7?page+1:0)
 $('backlines').onclick=()=>show('lines')
 $('cal').onclick=()=>show('time')
 calls.forEach((c,j)=>$('see'+j).onclick=()=>goTerminal(key,c))
}
