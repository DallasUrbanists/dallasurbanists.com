// Northeast corner at Commerce and Record. Interior and counter are interpretive.
const threshold={x:18.4,z:12},counter={x:18.4,z:19.55},clerk={x:18.43,z:20.47}
const inStore=(p:Point)=>p.x>=12&&p.z>=12&&p.x<=24.74&&p.z<=23.9
function storeWalk(p){
 const x=p.x,z=p.z
 if(x<12.47||x>24.21||z>23.51)return false
 if(z<12.51&&Math.abs(x-18.4)>.79)return false
 if(z<13.27&&Math.abs(x-18.4)>1.09)return false
 if(z>18.71||x<13.09||x>23.5)return false
 if(x>21.27&&z>14.12&&z<17.34)return false
 if(x<15.55&&z>14.7&&z<17.38)return false
 return true
}
function shopStart(){
 player={x:18.4,z:8.52,yaw:0,pitch:.049}
 mode='foot';bench=null;crossing=null
 notify('Walk through the striped awning to meet the clerk')
}
function storeAction(){
 if(mode!=='foot')return ''
 if(inStore(player)){
  if(dist(player,counter)<2.82)return 'Talk to Ruth'
  if(player.z<13.56)return 'Step outside'
  if(player.x<15.83)return 'Read the counter menu'
  if(player.x>20.86)return 'Inspect the display'
  return 'About Skillern’s'
 }
 if(dist(player,threshold)<2.9)return 'Enter Skillern’s'
 return ''
}
let served=false
function handleStore(cmd){
 if(cmd==='Enter Skillern’s'){Object.assign(player,{x:18.4,z:13.61,yaw:0,pitch:0});chime();notify('Skillern’s · Walk up to the soda fountain')}
 if(cmd==='Step outside'){Object.assign(player,{x:18.4,z:10.69,yaw:PI,pitch:0});chime()}
 if(cmd==='Talk to Ruth'){
  const compact=innerWidth<=600
  const side=compact?0:Math.atan((innerWidth/innerHeight)*.38/1.61)
  player.yaw=Math.atan2(clerk.x-player.x,clerk.z-player.z)-side
  player.pitch=compact?-.368:-.116
  show('talk')
 }
 if(cmd==='Read the counter menu')show('menu')
 if(cmd==='Inspect the display')show('goods')
 if(cmd==='About Skillern’s')show('history')
}
function shopPage(which){
 let out=$('contents')
 const close='<button class="primary" id="done">Keep exploring</button>'
 let body=''
 if(which==='history')body='<h2>The corner drugstore</h2><p>Look for the lamp at the northeast corner of Commerce and Record. In Richard H. Young’s May 1946 photo, Skillern’s is just behind it. Across Commerce were Yonack Liquor and the Plaza Hotel.</p><p>The corner location is documented. The shop plan, soda fountain, clerk and Sunday hours are imagined. The shelves take a cue from a newspaper ad that featured Pyrex bowls.</p><p>Segregation shaped where Black Dallasites could sit, shop and eat. This scene does not establish who was served at this counter.</p><div class="micro">D22 · D23 &nbsp; / &nbsp; May 10, 1946</div>'
 if(which==='menu')body='<h2>At the fountain</h2><p>From the counter card</p>'+[['Chocolate malt','Cold'],['Cherry phosphate','Fizzy'],['Vanilla soda','Ice cream'],['Coffee','Hot']].map(([a,b])=>'<div class="row"><strong>'+a+'</strong><i>'+b+'</i></div>').join('')+'<p>Ask Ruth about a cherry phosphate at the center of the counter.</p><p class="tag">Illustrative menu</p>'
 if(which==='goods')body='<h2>Bowls in the window</h2><p>The advertisement reproduced alongside Young’s photograph promotes Pyrex bowls. A drugstore could sell a great deal more than prescriptions.</p><p>These colors and this display are an interpretation. The ad alone cannot tell us what this branch stocked on March 2.</p><div class="micro">D23 · Skillern’s newspaper advertisement</div>'
 if(body){
  out.innerHTML='<div class="micro">Skillern’s &nbsp; / &nbsp; Commerce Street</div>'+body+close
  $('done').onclick=resume
  return
 }
 if(draw&&(which==='talk'||which==='soda'))draw(sec,camera(),train,travelers,traffic)
 const intro='<div class="nameplate"><i>R</i><div><h2>Ruth</h2><small>Fountain clerk · Fictional character</small></div></div>'
 let arrival=arrivalIn(CORNER,sec)+.69
 const directions='Step out the way you came, turn left and follow the awnings. You’ll see the stop beside the bench. '
 let message={
  talk:served?'Back for another look around? You can see a good stretch of Commerce from the front window.':sec<43200?'Morning! If you’re waiting on the Seventh car, I can keep an eye out from here.':'Come on in. Are you here for a soda, or are you waiting for the Seventh car?',
  route:directions+(train.i===CORNER&&train.sec<.69?'The car is pulling in now.':train.i===CORNER&&train.open?'The doors are open now. You have '+Math.ceil(train.left)+' seconds before the car moves.':'The next one gets here in about '+waitText(arrival)+'.'),
  soda:'A dash of cherry syrup, a little tang, then soda water right up to the rim. Here you go!',
  town:'See that bend in the rails? The car comes down Commerce and swings south on Record. You can watch the whole turn from our corner.',
  shop:'Those colored bowls on display are for the kitchen. Folks come in for one thing and go home with three.'
 }[which]
 let opts=[['route','Where do I catch the streetcar?'],['town','Which way does the car turn?'],['shop','What’s in the window?'],['soda','A cherry phosphate, please.']].filter(v=>v[0]!==which&&!(served&&v[0]==='soda'))
 out.innerHTML=intro+'<p class="quote">“'+message+'”</p>'+opts.map(([id,m])=>'<button class="reply" id="say-'+id+'">'+m+'</button>').join('')+'<button class="primary" id="done">Thanks, Ruth</button>'
 for(let [id] of opts)$('say-'+id).onclick=()=>{
  if(id==='soda'){served=true;pourSoda()}
  shopPage(id);$('done').focus()
 }
 $('done').onclick=resume
}
function buildStore(g:Batch){
 const ivory='faeacb',green='174e45',mint='85b6a0',oak='8b5236',walnut='5f3929',metal='b3b7a8',cherry='a63326',brass='e4b968'
 g.set()
 // Masonry upper story, cornice and pilasters
 g.block(18.4,7.97,18.4,12.8,7.3,12.8,'ab6445')
 g.block(18.4,11.69,18.4,13.18,.32,13.18,ivory)
 g.block(18.4,11.96,18.4,12.91,.23,12.91,green)
 g.block(18.4,12.25,18.4,12.8,.42,12.8,'b57754')
 for(let side of [0,1]){
  g.set(18.4,18.4,side*PI/2)
  for(let y of [6.19,9.46]){
   for(let i=-2;i<=2;i++){
    const x=i*2.47
    g.front(x,y,-6.41,1.81,2.47,'613e37')
    g.front(x,y,-6.44,1.58,2.28,'324c54')
    g.front(x,y+.43,-6.46,1.46,1.02,'89a4a2')
    g.block(x,y,-6.5,.072,2.34,.065,ivory)
    g.block(x,y-.084,-6.5,1.62,.07,.077,ivory)
    g.block(x,y-1.21,-6.54,1.98,.134,.27,ivory)
    g.block(x,y+1.21,-6.54,1.98,.16,.27,stone)
   }
  }
  for(let x=-6;x<=6;x+=.5)g.block(x,11.4,-6.46,.22,.29,.25,ivory)
  g.block(0,4.48,-6.43,12.88,.18,.54,ivory)
  g.block(0,3.74,-6.43,12.79,1.32,.32,green)
  g.sign(0,3.78,-6.609,7.84,1.08,'Skillern’s',ivory,green,'italic bold 91px Georgia')
  for(let i of [-1,1]){
   g.sign(i*5.15,3.78,-6.61,2.16,.505,'DRUGS',gold,green,'bold 87px Georgia')
   g.block(0,3.75+i*.579,-6.624,12.72,.045,.06,brass)
  }
  for(let i=0;i<32;i++){
    let x=-6.4+i*.4,col=i%2?green:ivory
    g.quad([[x,3.16,-6.54],[x+.4,3.16,-6.54],[x+.4,2.872,-7.64],[x,2.872,-7.64]],col)
    g.front(x+.2,2.753,-7.64,.402,.24,col)
  }
  for(let i=-1;i<=1;i+=2){
   g.block(i*6.22,1.65,-6.32,.39,3.09,.39,ivory)
   let mid=i*3.65
   g.block(mid,.475,-6.31,4.88,.64,.31,green)
   g.block(mid,.808,-6.32,4.94,.085,.52,brass)
   for(let v of [-2.43,0,2.43])g.block(mid+v,1.84,-6.36,.095,2.35,.109,brass)
   g.block(mid,2.519,-6.36,4.85,.068,.104,brass)
   g.block(mid,.796,-5.976,4.8,.12,.71,oak)
   for(let j=0;j<6;j++){
    let x=mid-1.87+j*.73,c=[cherry,green,'d99c4b','68959c'][j%4]
    g.block(x,1.09,-6.021,.49,.465,.31,c)
    g.front(x,1.09,-6.18,.34,.168,ivory)
   }
  }
  if(side===1){
   g.block(0,1.6,-6.33,2.4,2.99,.11,green)
   g.sign(0,1.8,-6.402,2.26,.72,'RX',ivory,green,'bold 83px Georgia')
  }else{
   g.block(0,2.91,-6.32,2.37,.35,.15,green)
   g.sign(0,2.909,-6.405,2.21,.283,'SODA  FOUNTAIN',ivory,green,'bold 69px Georgia')
   for(let side of [-1,1])g.block(side*1.19,1.64,-6.37,.12,3,.27,green)
  }
 }
 g.set()
 // Curved canopy lights and a freestanding corner blade.
 g.block(12.52,5.93,10.76,.18,5.06,1.61,cherry)
 for(let i=0;i<2;i++)g.block(12.52,5.7+i*2.68,11.63,.12,.097,1.24,ink)
 for(let i of [-1,1]){
  g.set(12.52+i*.104,10.76,-i*PI/2)
  for(let j=0;j<5;j++)g.sign(0,7.825-j*.937,-.025,1.41,.899,'DRUGS'[j],ivory,cherry,'bold 91px Arial')
 }
 g.set()
 // Rest of envelope
 g.block(18.4,2.25,23.81,12.8,4.27,.28,'ebd8ae')
 g.block(24.55,2.25,18.4,.46,4.27,12.8,'dfc699')
 g.block(18.4,4.196,18.4,12.78,.162,12.8,ivory)
 g.tile(18.4,18.4,12.8,12.8,.155,'e7d7b2')
 for(let x=0;x<24;x++)for(let z=0;z<24;z++)if((x+z)%2===0)g.tile(12.26+x*.525,12.26+z*.525,.521,.521,.161,'325953')
 g.tile(18.4,12.57,1.93,1.14,.174,walnut)
 for(let i=-3;i<=3;i++)g.tile(18.4,12.57+i*.123,1.7,.037,.179,'cda46e')
 for(let x of [14.4,18.4,22.4])for(let z of [14.3,18.2,21.94]){
  g.pole(x,3.46,z,.03,.66,walnut)
  g.pole(x,3.34,z,.31,.21,brass,12,.078)
  g.pole(x,3.12,z,.19,.22,'fff6c8',12,.292)
  g.pole(x,3.06,z,.122,.072,'fff6c8',12,.196)
 }
 for(let i=0;i<8;i++)g.block(12.8+i*1.6,4.055,18.42,.102,.124,12.56,stone)
 // Prescription wall
 g.block(18.4,2,23.41,11.91,3.64,.42,walnut)
 g.sign(18.4,3.39,23.179,6.24,.776,'PRESCRIPTIONS',ivory,green,'bold 76px Georgia')
 for(let n=0;n<5;n++){
   g.block(18.4,.65+n*.467,23.11,11.84,.063,.54,oak)
   for(let j=0;j<37;j++){
    let x=12.86+j*.305,y=.693+n*.467,ht=.24+.07*((j+n)%3)
    let c=['9d5328','255446','c2a980','784126'][Math.floor(j/4+n)%4]
    g.pole(x,y,23.02,.102,ht,c,6)
    g.pole(x,y+.056,23.02,.104,.127,ivory,6)
    g.pole(x,y+ht,23.02,.069,.048,metal,6)
   }
 }
 for(let i=0;i<6;i++)g.block(12.67+i*2.28,1.69,22.981,.098,2.63,.39,oak)
 // Long marble counter and chrome stools
 g.block(18.4,.635,19.66,9.03,1,.808,green)
 for(let i=0;i<9;i++)g.front(14.4+i,.63,19.235,.926,.744,mint)
 g.block(18.4,1.132,19.61,9.29,.121,1.01,ivory)
 g.block(18.4,1.05,19.115,9.26,.046,.081,brass)
 g.block(18.4,.328,18.953,8.88,.052,.052,metal)
 for(let x of [14.78,15.93,17.08,19.72,20.87,22.02]){
  g.pole(x,.174,18.55,.272,.066,metal,14,.225)
  g.pole(x,.235,18.55,.065,.566,metal)
  g.pole(x,.73,18.55,.268,.092,brass,14)
  g.pole(x,.821,18.55,.255,.135,cherry,14,.239)
 }
 for(let x of [14.82,17.03,20.46]){
   g.block(x,1.316,19.665,.263,.24,.161,metal)
   g.front(x,1.354,19.58,.207,.06,ivory)
   g.pole(x+.263,1.201,19.752,.061,.143,cherry)
 }
 for(let x of [19.27,19.5,19.73]){
  g.pole(x,1.193,19.846,.037,.431,metal)
  g.pole(x,1.625,19.846,.064,.1,green)
  g.block(x,1.558,19.753,.04,.04,.211,metal)
 }
 g.block(16.24,1.376,19.77,.762,.38,.492,'776451')
 g.block(16.24,1.649,19.84,.652,.18,.242,brass)
 g.sign(16.24,1.651,19.712,.504,.116,'0  0  0',ivory,ink)
 for(let x of [14.217,21.79]){
  g.block(x,2.025,21.649,2.335,1.46,.121,brass)
  g.front(x,2.025,21.574,2.237,1.37,green)
  ;['SODA   FOUNTAIN','CHERRY  PHOSPHATE','VANILLA  SODA','CHOCOLATE  MALT'].forEach((txt,i)=>g.sign(x,2.5-i*.307,21.562,2.04,.244,txt,i?ivory:gold,green))
  for(let d of [-1,1])g.pole(x+.88*d,.166,21.691,.04,1.29,brass)
 }
 g.set(14.28,16.12,-PI/4)
 g.block(0,.673,0,1.139,1.022,.505,oak)
 g.block(0,1.544,0,1.328,1.134,.185,brass)
 g.front(0,1.544,-.105,1.223,1.027,green)
 ;['FOUNTAIN','MALTS','SODAS'].forEach((txt,i)=>g.sign(0,1.835-i*.298,-.124,1.057,.246,txt,ivory,green))
 g.set(22.442,15.8,0)
 g.block(0,.618,0,1.622,.899,2.24,green)
 g.block(0,1.102,0,1.739,.101,2.34,ivory)
 for(let n=0;n<4;n++){
  let x=n%2===0?.405:-.405,z=n>1?.58:-.58
  for(let j=0;j<3;j++)g.pole(x,1.154+j*.125,z,.14+j*.018,.153,['e1ae37','307f75',cherry,'5277a6'][(n+j)%4],14,.256+j*.022)
 }
 g.set()
}

function sodaGlass(){
 let g=new Batch()
 g.pole(0,0,0,.079,.022,'dbd9cc',12)
 g.pole(0,.018,0,.033,.062,metalTint)
 g.pole(0,.072,0,.052,.187,'ae2921',12,.086)
 g.pole(0,.257,0,.086,.037,'fff8d6',12,.067)
 g.rod([0,.26,0],[.069,.446,0],.009,cream)
 return g
}
const metalTint='adbab1'
function clerkPose(t,cam){
 let facing=Math.atan2(cam.x-clerk.x,cam.z-clerk.z)
 return {x:clerk.x+.025*sin(t*1.8),z:clerk.z,yaw:dist(cam,clerk)<5?PI+clamp(mod(facing,PI*2)-PI,-.79,.79):PI+.173*sin(.762*t)}
}
