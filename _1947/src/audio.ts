// Live, position-dependent Web Audio sources. No samples or music.
let acoustics=null,muted=false
function makeAudio(Ctx){
 const ac=new Ctx(),master=ac.createGain(),limit=ac.createDynamicsCompressor()
 master.gain.value=.57;master.connect(limit);limit.connect(ac.destination)
 const buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 let samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function source(type,hz){
   if(type==='noise'){
     const n=ac.createBufferSource();n.buffer=buffer;n.loop=true;return n
   }
   let o=ac.createOscillator();o.type=type;o.frequency.value=hz;return o
 }
 function channel(){
  let pan=ac.createStereoPanner(),gain=ac.createGain()
  gain.gain.value=0;gain.connect(pan);pan.connect(master)
  function place(left,volume){
   pan.pan.setTargetAtTime(clamp(left,-.97,.97),ac.currentTime,.058)
   gain.gain.setTargetAtTime(volume,ac.currentTime,.083)
  }
  function loop(type,freq,amount,cut){
    let n=source(type,freq),filter=ac.createBiquadFilter(),g=ac.createGain()
    filter.type='lowpass';filter.frequency.value=cut;g.gain.value=amount
    n.connect(filter);filter.connect(g);g.connect(gain);n.start()
    return hz=>n.frequency?.setTargetAtTime(hz,ac.currentTime,.06)
  }
  function event(type,hz,level,duration,delay=0,cut=6000){
   const at=ac.currentTime+delay,n=source(type,hz),v=ac.createGain(),f=ac.createBiquadFilter()
   f.frequency.value=cut;v.gain.setValueAtTime(.0001,at)
   v.gain.exponentialRampToValueAtTime(level,at+.008)
   v.gain.exponentialRampToValueAtTime(.0001,at+duration)
   n.connect(f);f.connect(v);v.connect(gain);n.start(at);n.stop(at+duration+.01)
  }
  return {place,loop,event}
 }
 const own=channel(),street=channel(),motor=channel(),bell=channel(),road=channel(),room=channel()
 own.place(0,1)
 const traction=channel(),whine=traction.loop('sine',89,.07,760)
 traction.loop('noise',0,.134,790)
 street.loop('noise',0,.097,440);street.loop('noise',0,.017,1450)
 const engine=road.loop('triangle',65,.121,120),gears=road.loop('sawtooth',82,.041,230)
 road.loop('noise',0,.3,425)
 const rail=motor.loop('sine',105,.093,610),wheel=motor.loop('triangle',50,.075,420)
 motor.loop('noise',0,.28,1740)
 room.loop('noise',0,.04,960);room.loop('sine',118,.012,250)
 let prev=-2,lastStep=-1,lastJoint=-1,lastClink=-1
 function step(cam){
   let inside=inStore(cam),riding=aboard(),d=dist(cam,train),speed=Math.abs(transit(sec+.05).s-train.s)*20
   const passenger=mode==='coach'||cam.x< -91
   if(passenger){
    riding=mode==='coach';d=dist(cam,consist(sec)[1]);speed=Math.abs(trainTime(sec+.05).progress-trainTime(sec).progress)*2880
   }
   const bearing=o=>clamp(local(cam,o).x/(dist(o,cam)+.1),-1,1)
   let k=riding?1:Math.min(1,7/(d+1))*(inside?.18:1)
   street.place(0,(inside?.08:riding?.32:1)*(.22+.78*phase(sec)))
   room.place(0,inside?.93:0)
   bell.place(riding?0:bearing(train),passenger?0:k)
   let speedScale=Math.min(1,speed/7.7)
   motor.place(riding?0:bearing(passenger?consist(sec)[1]:train),k*(passenger?.21+.72*speedScale:speedScale))
   rail(passenger?39+speed*4:62+speed*23);wheel(passenger?61+speed*7:39+speed*6.5)
   const nearby=services.reduce((a,b)=>!a||dist(b,cam)<dist(a,cam)?b:a,null)
   if(nearby){
     const d=dist(cam,nearby),r=localRoutes[nearby.route]
     const q=localPose(r,Math.min(r.duration,nearby.age+.05)),dv=(q.s-nearby.s)*20
     traction.place(mode==='local'?0:bearing(nearby),Math.min(.79,7/(d+1))*(inside?.14:1)*(.18+dv*.09))
     whine((nearby.kind==='bus'?47:91)+dv*(nearby.kind==='bus'?5:17))
     if(nearby.open&&nearby.left<=1.25&&nearby.left+sec-prev>1.25&&sec-prev<.35&&d<36)traction.event('noise',0,.38,.47,0,2740)
   }else traction.place(0,0)
   let nearest=traffic.filter(p=>!p.parked&&p.key!==7).reduce((a,b)=>!a||dist(b,cam)<dist(a,cam)?b:a,null)
   if(nearest){
     let closing=dist(nearest,cam)-dist(world(nearest,0,1),cam)
     engine(64+closing*6);gears(114+closing*11)
     road.place(bearing(nearest),Math.min(.8,5/(dist(nearest,cam)+1))*(inside?.09:riding?.28:1))
   }else road.place(0,0)
   let joint=Math.floor(passenger?trainTime(sec).progress*24:train.s/6)
   if(prev>=0&&Math.abs(prev-sec)<.35){
    let prior=transit(prev).sec,dwell=train.dwell
    if(prior<dwell-2.7&&train.sec>=dwell-2.7){
     for(let delay of [0,.329]){
      for(let [freq,level,tail] of [[758,.134,1.69],[1296,.083,1.09],[2049,.041,.96],[3428,.031,.38]])bell.event('sine',freq,level,tail,delay)
      bell.event('noise',0,.096,.067,delay,3150)
     }
    }
    if(prior>train.sec||(prior<dwell-.83&&train.sec>=dwell-.83)){
      bell.event('noise',0,.24,.851,0,2620)
      bell.event('triangle',90,.13,.18,.56)
    }
    if(lastJoint!==joint&&speed>.4)for(let delay of [0,.106])motor.event('noise',0,.47,.19,delay,475)
    if(!passenger&&speed>.2&&Math.abs(sin(train.yaw*2))>.25&&Math.floor(prev*1.4)!==Math.floor(sec*1.4))motor.event('sine',1225+speed*25,.016,.34)
   }
   if(walking&&mode==='foot'&&lastStep!==Math.floor(walkCycle/PI)){
     own.event('noise',0,.143,.166,0,inside?1760:916)
     own.event('triangle',inside?124:83,.061,.091)
   }
   if(inside&&lastClink!==Math.floor(sec/8)){
    room.event('sine',2477,.023,.32);room.event('sine',1823,.021,.32,.096)
   }
   lastJoint=joint;lastStep=Math.floor(walkCycle/PI);prev=sec;lastClink=Math.floor(sec/8)
 }
 return{ac,master,own,step}
}
function enableAudio(){
 const Ctx=(window as any).AudioContext||(window as any).webkitAudioContext
 if(!Ctx)return
 try{
  if(!acoustics)acoustics=makeAudio(Ctx)
  if(acoustics.ac.state==='suspended')acoustics.ac.resume().catch(()=>{})
  audioPause(false)
 }catch{muted=true}
}
function audioPause(pause){
 if(!acoustics)return
 const a=acoustics
 const level=panel==='talk'?.29:pause?0:.57
 a.master.gain.setTargetAtTime(muted||document.hidden||mode==='intro'?0:level,a.ac.currentTime,.048)
}
function toggleAudio(){
 muted=!muted
 if(!muted)enableAudio()
 $('speaker').setAttribute('aria-pressed',String(!muted))
 $('waves').setAttribute('d',muted?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')
 audioPause(!!panel)
 notify(muted?'Sound off · V to restore':'Sound on · V to mute')
}
function chime(){
 if(acoustics&&!muted){
  acoustics.own.event('sine',1840,.059,.67);acoustics.own.event('sine',2380,.036,.54,.07)
 }
}
function pourSoda(){
 if(acoustics&&!muted){
  acoustics.own.event('noise',0,.075,1.78,0,3800)
  acoustics.own.event('sine',1820,.023,.312,.54)
 }
}
function soundFrame(cam){if(acoustics&&!muted)acoustics.step(cam)}
