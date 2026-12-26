// Test the packaged module against a minimal DOM and a recording WebGL interface.
// This checks event wiring and draw submission. It cannot check browser support.
const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm')
const html=fs.readFileSync('dist/index.html','utf8')
const code=html.split('<script type="module">')[1].split('</script>')[0]
const handlers={},docs={},noop=()=>{}
const register=(obj,k,v)=>(obj[k]??=[]).push(v)
const listeners=new Proxy({},{get:(obj,k)=>e=>handlers[k]?.forEach(f=>f(e))})
let frame,calls=0,live=0,peak=0,released=0,uploads=0,bytes=0,peakBytes=0,bound
const buffers=new Map()
const gl=new Proxy({
 createBuffer(){const b={};buffers.set(b,0);live++;peak=Math.max(peak,live);return b},
 bindBuffer(_,b){bound=b},
 bufferData(_,data){assert(buffers.has(bound));bytes+=data.byteLength;buffers.set(bound,data.byteLength);uploads++;peakBytes=Math.max(peakBytes,bytes)},
 deleteBuffer(b){assert(buffers.has(b));live--;bytes-=buffers.get(b);buffers.delete(b);released++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 uniform4fv:(u,v)=>assert(v.length===4&&v.every(Number.isFinite)),
 drawArrays:(mode,start,n)=>{assert(n>0);calls++}
},{get:(obj,p)=>p in obj?obj[p]:noop})
const el=()=>({style:{},setAttribute(k,v){this[k]=v},append:child=>{ids[child.id]=child},focus:noop,getContext:s=>s==='2d'?{fillRect:noop,fillText:noop}:gl})
const ids=Object.fromEntries([...html.matchAll(/ id="(.*?)"/g)].map(r=>[r[1],el()]))
for(let i=0;i<14;i++){ids['marker'+i]=el();ids['pick'+i]=el()}
for(let name of ['take1','take-1','land','gotoTitche','showGuide','gotoErvay','gotoBank','gotoStore','gotoHorse','gotoAkard','gotoRail'])ids[name]=el()
for(let i=0;i<4;i++)ids['day'+i]=el()
for(let i=0;i<8;i++)ids['chapter'+i]=el()
for(let i=0;i<84;i++)ids['view'+i]=el()
let document={getElementById:k=>ids[k],createElement:el,querySelectorAll:()=>[],addEventListener:(k,v)=>register(docs,k,v)}
function changeLock(e){document.pointerLockElement=e;docs.pointerlockchange.forEach(f=>f())}
ids.view.requestPointerLock=()=>changeLock(ids.view)
document.exitPointerLock=()=>changeLock(null)
let tones=0,changes=0,masterGain
class AudioContext {
 constructor(){this.sampleRate=8000;this.currentTime=0;this.destination={}}
 createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
 node(){
   const param={value:0,setTargetAtTime(n,t,d){assert(Number.isFinite(n+t+d));this.value=n;changes++},setValueAtTime:noop,exponentialRampToValueAtTime:noop}
   return {pan:{...param},gain:{...param},frequency:{...param},connect:noop,start(){tones++},stop:noop}
 }
 createGain(){const n=this.node();masterGain??=n.gain;return n}
 createBiquadFilter(){return this.node()}
 createStereoPanner(){return this.node()}
 createDynamicsCompressor(){return this.node()}
 createOscillator(){return this.node()}
 createBufferSource(){return this.node()}
}
const env={atob,console,document,window:{devicePixelRatio:1,AudioContext},performance:{now:()=>t},navigator:{onLine:false},location:{hash:''},addEventListener:(k,v)=>register(handlers,k,v),innerWidth:1280,innerHeight:720,requestAnimationFrame:f=>frame=f}
let t=performance.now()
vm.runInNewContext(code,env)
assert.equal(ids.actions.hidden,false)
frame(t)
ids.quick.onclick()
frame(t+=25)
if(process.argv.includes('--soak')){
 const seen=new Set(),durations=[]
 for(let i=0;i<75;i++)frame(t+=2)
 const initial=live
 for(let j=0;j<4800;j++){
  let began=performance.now()
  frame(t+=250);durations.push(performance.now()-began)
  assert.match(ids.where.textContent,/620/);assert(ids.journey.hidden===false)
  if(ids.route.textContent.includes('Departs'))seen.add(ids.route.textContent.split('  ·')[0])
  if(j%480===0)assert(live<600)
 }
 assert.equal(seen.size,14);assert(released>0);assert(peak<600)
 assert.equal(live,uploads-released)
 durations.sort((a,b)=>a-b)
 console.log('20 simulated minutes · 4 Hz mock draw submission ·',seen.size,'stops reached')
 console.log({initial,peak,live,released,uploads,peakGeometryMiB:(peakBytes/1048576).toFixed(1),p95CPU:durations[4560].toFixed(2),slowestCPU:durations.at(-1).toFixed(2)})
 for(let hr of [8,14,22,9,18,6]){
   press('t');ids.picker.valueAsNumber=hr*3600000;ids.go.onclick();frame(t+=20)
   assert.equal(ids.journey.hidden,true)
   press('m');ids.pick3.onclick();ids.take1.onclick();frame(t+=15)
   assert.match(ids.where.textContent,/620/)
 }
 console.log('Day, evening and reverse clock seeks passed.')
 process.exit(0)
}
assert.equal(ids.hud.hidden,false)
assert.match(ids.where.textContent,/620/)
assert(calls>10)
function press(key){listeners.keydown({key,preventDefault:noop});listeners.keyup({key})}
assert.equal(document.pointerLockElement,ids.view)
assert(tones>=10&&changes>10)
press('p');frame(t+=1030);assert.match(ids.stats.textContent,/fps/);press('p');assert(ids.stats.hidden)
press('v');assert(masterGain.value===0);press('v');assert(masterGain.value>0)
press('m');assert.equal(document.pointerLockElement,null);assert(masterGain.value===0)
ids.close.onclick();assert.equal(document.pointerLockElement,ids.view);assert(masterGain.value>0)
press('l');assert.equal(document.pointerLockElement,null)
press('h');ids.close.onclick();assert.equal(document.pointerLockElement,null)
press('l');assert.equal(document.pointerLockElement,ids.view)
press('Escape');assert.equal(document.pointerLockElement,null)
ids.lookBtn.onclick();assert.equal(document.pointerLockElement,ids.view)
docs.mousemove.forEach(f=>f({movementX:20,movementY:2}))
press('e');frame(t+=30)
assert.equal(ids.hint.textContent,'Stand up')
frame(t+=27200)
assert.match(ids.route.textContent,/Ervay/)
frame(t+=16100)
assert.match(ids.hint.textContent,/Step off/)
press('e')
frame(t+=1800)
assert.match(ids.where.textContent,/Main/)
press('m');ids.pick11.onclick();ids['take-1'].onclick();frame(t+=14)
assert.match(ids.where.textContent,/St. Paul/)
assert.match(ids.route.textContent,/Jackson/)
press('m');ids.pick13.onclick();ids.land.onclick();frame(t+=18)
assert.match(ids.storeGuide.textContent,/Young/)
press('m');ids.gotoStore.onclick();frame(t+=16)
assert.match(ids.where.textContent,/Commerce/)

ids.stpaul.onclick();frame(t+=15)
assert.match(ids.storeGuide.textContent,/Titche/)
press('b');ids.chapter7.onclick();assert.match(ids.contents.innerHTML,/Ferris Plaza/);ids.chapter2.onclick();assert.match(ids.contents.innerHTML,/Hotel Southland/)
ids.chapter6.onclick();assert.match(ids.contents.innerHTML,/First Presbyterian/);ids.chapter5.onclick();assert.match(ids.contents.innerHTML,/Interurban yard/);ids.chapter3.onclick();assert.match(ids.contents.innerHTML,/Cokesbury/);ids.chapter2.onclick();ids.view23.onclick();frame(t+=25);assert.equal(ids.sheet.hidden,true)
press('m');ids.showGuide.onclick();ids.chapter1.onclick();ids.view19.onclick();frame(t+=25)
press('m');ids.gotoTitche.onclick();frame(t+=25);assert.match(ids.storeGuide.textContent,/Titche/)
ids.ervay.onclick();frame(t+=15)
assert.match(ids.where.textContent,/Ervay/)
press('c');frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('e');frame(t+=25);assert.match(ids.where.textContent,/Ervay/)
press('m');ids.gotoErvay.onclick();frame(t+=25);assert.match(ids.hint.textContent,/Browse/)
press('e');frame(t+=25);assert.match(ids.windowName.textContent,/Spring/)
press('ArrowRight');frame(t+=22);assert.match(ids.windowName.textContent,/Travel/)
ids.windowNext.onclick();frame(t+=25);assert.match(ids.windowName.textContent,/Millinery/)
press('e');frame(t+=25)
press('m');ids.gotoBank.onclick();frame(t+=25);assert.match(ids.where.textContent,/Mercantile/)
press('c');frame(t+=20);assert.match(ids.hint.textContent,/clock/)
ids.akard.onclick();frame(t+=20)
press('g');frame(t+=16);assert.match(ids.where.textContent,/Flying/)
press('t');ids.picker.valueAsNumber=19*3600000;ids.go.onclick();frame(t+=24)
assert.match(ids.where.textContent,/Flying/)
press('e');frame(t+=20);assert.match(ids.where.textContent,/Akard/)
press('m');ids.gotoRail.onclick();frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
press('e');frame(t+=32000);assert.match(ids.where.textContent,/Coach/)
press('e');frame(t+=16);assert.match(ids.hint.textContent,/Stand up/)
frame(t+=88000);press('x');frame(t+=16);assert.match(ids.hint.textContent,/Board passenger/)
const prior=tones
ids.visit.onclick();frame(t+=25)
listeners.keydown({key:'w',preventDefault:noop})
for(let j=0;j<40;j++)frame(t+=150)
listeners.keyup({key:'w'});frame(t+=22)
assert.equal(ids.hint.textContent,'Talk to Ruth')
for(const key of ['route','shop','town','soda'])ids['say-'+key]=el()
press('e');assert.equal(document.pointerLockElement,null)
assert(masterGain.value>0&&masterGain.value<.57)
ids['say-soda'].onclick();assert(tones>=prior+4);ids.done.onclick()
assert.equal(document.pointerLockElement,ids.view)
changeLock(null);assert.equal(ids.lookBtn['aria-pressed'],'false')
ids.view.requestPointerLock=undefined;press('l');assert.equal(ids.lookState.textContent,'Hover look')
ids.view.onpointermove({pointerType:'mouse',movementX:16,movementY:0})
press('l');assert.equal(ids.lookBtn['aria-pressed'],'false')
console.log('Verified look toggle, release, menus, fallback, fountain visit and audio event wiring')
console.log('Packaged offline module: launched, drew scene, boarded, seated and exited via controls.',calls,'draw calls across test frames.')
