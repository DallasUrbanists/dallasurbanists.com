// A user gesture begins capture. Do not recapture after an explicit Escape.
let wantsLook=true, fallbackLook=false, capturing=false, inFlight=0, suspended=false
function paintLook(){
 const on=capturing||fallbackLook
 $('lookBtn').setAttribute('aria-pressed',String(on))
 $('lookState').textContent=on?(fallbackLook?'Hover look':'Mouse look on'):'Mouse look off'
 $('lookBtn').title=on?'L · Release cursor':'L · Turn on mouse look'
}
function releaseLook(keep=false){
 inFlight++
 suspended=keep
 if(!keep)wantsLook=false
 fallbackLook=false;capturing=false;drag=null
 if(document.pointerLockElement===cvs)document.exitPointerLock()
 paintLook()
}
function tryLook(){
 if(!wantsLook||mode==='intro'||panel)return
 suspended=false
 if(document.pointerLockElement===cvs){capturing=true;paintLook();return}
 const id=++inFlight
 function hoverInstead(){
  if(id!==inFlight||!wantsLook||panel||mode==='intro'||document.pointerLockElement===cvs)return
  fallbackLook=true;paintLook()
  notify('Move the mouse over the scene to look · L turns it off')
 }
 if(!cvs.requestPointerLock)return hoverInstead()
 try{
   const promise=cvs.requestPointerLock()
   promise?.catch(hoverInstead)
 }catch{hoverInstead()}
}
function flipLook(){
 if(panel||mode==='intro')return
 if(capturing||fallbackLook||document.pointerLockElement===cvs){releaseLook();notify('Cursor free · L turns mouse look on')}
 else{wantsLook=true;tryLook()}
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===cvs){
  if(suspended||!wantsLook||panel||mode==='intro'){document.exitPointerLock();return}
  capturing=true;fallbackLook=false;drag=null
 }else if(capturing){
  capturing=false
  if(!panel&&!suspended){wantsLook=false;notify('Cursor free · L turns mouse look on')}
 }
 paintLook()
})
document.addEventListener('pointerlockerror',()=>{
 if(!suspended&&wantsLook&&!panel&&mode!=='intro'&&!capturing){fallbackLook=true;paintLook()}
})
$('lookBtn').onclick=flipLook
$('storeGuide').onclick=()=>show('map')
$('speaker').onclick=toggleAudio
$('visit').onclick=()=>{start();shopStart()}
addEventListener('keydown',(e:KeyboardEvent)=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||mode==='intro')return
 if(e.key.toLowerCase()==='l'&&!panel){e.preventDefault();flipLook()}
 if(e.key.toLowerCase()==='v'&&!panel)toggleAudio()
})
function beginSession(){
 // Request pointer lock directly inside the initiating click.
 if(window.matchMedia?.('(pointer:fine)').matches!==false)tryLook()
 enableAudio()
}
function soundAndLookOnClose(){
 if(mode!=='intro'&&wantsLook&&window.matchMedia?.('(pointer:fine)').matches!==false)tryLook()
 audioPause(false)
}
boot().catch(e=>{$('load').hidden=false;$('load').textContent=e.message;console.error(e)})
