// Maple Avenue, driving decisions. The trajectories and car graphics are from
// Scene 8 - Interactive storyboard v2.html, the sampler used by animate_v4.py.
// Geometry is in metres. The camera looks up the avenue at a 57-degree pitch.
// Supports the static chapter build and the interactive SVGs on the page.

'use strict';
const fps=30,st=[1,271,616,901,1222,1635,2048],hit=[243,873,1547],
  H=hit.map((f,i)=>(f-st[i*2])/fps),
  mph=.44704,pi=Math.PI,L=4.4,B=1.84,I=1.65,O=4.95,T=3.30,
  clamp=(n,l=0,h=1)=>Math.max(l,Math.min(n,h)),mix=(x,y,q)=>x+(y-x)*q,
  ramp=(v,k,d)=>clamp((v-k)/d),smooth=x=>x*x*(3-2*x),ease=(v,k,d)=>smooth(ramp(v,k,d)),
  round=v=>Math.round(v*100)/100;

function car(id,col,x,y,a=0,v=0,brake=false,signal=false){return {id,col,x,y,a,v,brake,signal}}
function stop(t,end,len,speed){let u=Math.max(end-t,0),v=speed*mph;return {d:v*(u<len?u*u/(2*len):u-len*.5),v:v*clamp(u/len)}}
function gain(t,begin,len){let d=Math.max(t-begin,0);return d<len?d*d/(2*len):d-len*.5}
function lane(t,k,dt,from,to){let u=ramp(t,k,dt);return [mix(from,to,smooth(u)),(to-from)*6*u*(1-u)/dt]}
function axes(c){return [[Math.cos(c.a),-Math.sin(c.a)],[Math.sin(c.a),Math.cos(c.a)]]}
function sep(c,d){
 const a=axes(c),b=axes(d),dot=(p,q)=>p[0]*q[0]+p[1]*q[1],
 ext=(x,p)=>Math.abs(dot(x[0],p))*B/2+Math.abs(dot(x[1],p))*L/2;
 return Math.max(...a.concat(b).map(p=>Math.abs(dot(p,[d.x-c.x,d.y-c.y]))-ext(a,p)-ext(b,p)))
}
function solve(low,high,fn){for(let i=0;i<50;i++){let m=(low+high)/2;if(fn(m)>0)high=m;else low=m}return (low+high)/2}
function turner(t,after){
 const finish=3.45,z=stop(t,finish,3.15,26),[x,vx]=after?lane(t,.25,2.05,T,0):[I,0],
 r=after?6.35:7.1,depart=after?H[0]+.73:4.46,acc=after?1.88:2.28,vt=after?5.58:4.15,
 d=gain(t,depart,acc)*vt,q=Math.min(d/r,pi/2),u=Math.max(0,d-r*pi/2);
 return car('red','r',x-r*(1-Math.cos(q))-u,(after?-5.6:-6.35)-z.d+r*Math.sin(q),
 -q+Math.atan2(vx,z.v||1),Math.hypot(z.v,vx)+vt*ramp(t,depart,acc),t>=finish-3.15&&t<depart,q<1.49)
}
const yHit=solve(0,10,y=>sep(turner(H[0],false),car('yel','y',-O,y,pi)));
const north=[.67,2.96,4.39,5.86,7.37,8.89,10.37,11.99,13.50],
 south=[.82,2.74,4.10,5.49,H[0],12.38,13.96];
function left(t,p){
 const h=H[0],dt=t-h,post=p?0:clamp(dt,0,.58),hold=p?t:Math.min(t,h),
 cars=[],a=p?T:O,z=stop(hold,3.11,3,25),[x,vx]=p?lane(hold,.12,1.97,-T,0):[-I,0],
 gray=car('block','g',x,5.98+z.d,pi-Math.atan2(vx,z.v||1),Math.hypot(z.v,vx),t>.11,true),red=turner(hold,p);
 if(post>0){const e=1-(1-post/.58)**2;red.x-=.97*e;red.y-=1.48*e;red.a-=.38*e;red.v=Math.hypot(.97,1.48)*2/.58*(1-post/.58);red.brake=true}
 cars.push(gray);
 north.forEach((s,i)=>cars.push(car('n'+i,'g',a,-1.1+(t-s)*29*mph,0,29*mph)));
 south.forEach((s,i)=>{
 const hero=s===h;
 let y=yHit+((hero?hold:t)-s)*-30*mph;
 if(hero&&post>0)y-=1.21*(1-(1-post/.58)**2);
 cars.push(car(hero?'yel':'s'+i,hero?'y':'g',-a-(hero?post*.52:0),y,pi+(hero?post*.12:0),hero&&post?Math.hypot(.52,2.42/.58*(1-post/.58))*(post<.58):30*mph,!!(hero&&post)))});
 cars.push(red);
 let zoom=ease(t,5.85,2.22), reach=ease(t,2.88,2.50)*(1-zoom);
 return {cars,cy:mix(-10.3,.2,ease(t,-.26,2.97))+zoom*.25+13.8*reach,span:42-5*ease(t,1.7,2.5)+13*reach-(p?7:11)*zoom,spot:[-O-B/2-post*.52,yHit-L/2-1.21*(1-(1-post/.58)**2)],dt}
}
function rear(t,p){
 const h=H[1],dt=t-h,post=p?0:clamp(dt,0,.65),q=p?t:Math.min(h,t),t0=5.32,z=stop(q,t0,3.38,27),
 [x,vx]=p?lane(q,.03,1.9,T,0):[I,0],push=post*(1-post/1.3),line=-5.8,
 yellow=car('yel','y',x-.29*push,line-z.d+5.58*push,-.31*push+Math.atan2(vx,z.v||1),Math.hypot(vx,z.v)+5.58*(1-post/.65)*(post>0),q>=1.94,true),
 lag=.52,acc=7.65,v=30*mph,
 yr=p?line+v*dt:line-L+v*Math.min(dt,0)+acc*(lag*lag-clamp(dt+lag,0,lag)**2)/2+5.18*push,
 red=car('red','r',p?T:I,yr,0,p?v:dt<=0?v-acc*clamp(dt+lag,0,lag):5.18*(1-post/.65),!p&&dt>=-lag),
 cars=[yellow,red];
 for(let j=-16;j<=9;j++){
 const outer=!!(j%2),speed=(p?16.5:outer?11.6:9.4)*mph,when=h+j*1.335;
 cars.push(car('opp'+j,'g',p?-T:outer?-O:-I,1.35-speed*(t-when),pi,speed))}
 const times=p?[.65,2.32,4.95,6.47,10.35,11.96,13.48]:[.40,1.99,3.61,5.28,6.94,8.59,10.19,11.87,13.51];
 times.forEach((s,i)=>{let speed=(p?28:15.5)*mph;cars.push(car('n'+i,'g',p?T:O,line+speed*(t-s),0,speed))});
 const wide=ease(t,3.1,2.5)*(1-ease(t,5.84,2.67));
 const follow=p?Math.max(0,yr-line)*ease(dt,0,1.92):0;
 return {cars,cy:line-z.d+4.5-7.55*ease(t,3.2,2.35)+follow-15.5*wide,span:40+14*wide+3.1*ease(t,4.8,1.8)-8.2*ease(t,7.56,1.25),spot:[I,line-L/2+5.55*push],dt}
}
const gap=4.0,lead=3.04,groupSpeed=26*mph;
function passSpeed(t){return (30+8*ramp(t,.50,2.94))*mph}
const cutTime=1.76,cutU=solve(0,1,q=>{
 const dx=-(O-I)*6*q*(1-q)/cutTime;
 return -sep(car('red','r',mix(O,I,smooth(q)),lead,Math.asin(dx/(38*mph))),car('yel','y',I,0))
});
const cut=H[2]-cutU*cutTime;
function weaveX(u){
 if(u<4.64)return lane(u,1.07,2.04,O,I);
 if(u<cut)return lane(u,4.64,2.02,I,O);
 return lane(u,cut,cutTime,O,I)
}
// Integrate forward travel after allocating the lateral component of each lane change.
const stride=300,travel=[0];
for(let j=1;j<=Math.ceil((H[2]+.25)*stride);j++){
 const u=(j-.5)/stride,v=passSpeed(u),vx=weaveX(u)[1];
 travel.push(travel[j-1]+Math.sqrt(v*v-vx*vx)/stride)
}
function run(t){const x=t*stride,i=Math.floor(x);return mix(travel[i],travel[i+1],x-i)}
function side(t,p){
 let h=H[2],dt=t-h,post=clamp(dt,0,.10),u=Math.min(t,h+.10),cy=0,span=0,cars=[],spot=[];
 if(p){
 // Approach at 30 mph at the original cue and match the yellow car
 // when the four-lane collision happens. Integrate both speed ramps.
 const local=t-231/fps,extra=4*mph,accel=1.5
 const approach=extra*(gain(local,-accel,accel)-accel/2-gain(local,.38,2.75))
 const y=t*groupSpeed,sy=y-21.3+approach
 const speed=groupSpeed+extra*(ramp(local,-accel,accel)-ramp(local,.38,2.75))
 cars.push(car('yel','y',T,y,0,groupSpeed),car('red','r',T,sy,0,speed,local>.38&&local<3.13),car('lead','g',T,y+17.6,0,groupSpeed),car('slow','g',T,sy-20,0,speed))
 cy=y-1.3;span=49-4.1*ease(t,0,3.5);u=t;
 }else{
 const base=run(h)-lead,yy=base+(u-h)*groupSpeed,[x,vx]=weaveX(Math.min(h,u)),v=passSpeed(u),
 ry=run(u)-post*post*4.8,slide=post/.20,
 red=car('red','r',x+vx*post*(0.95-slide*.72),ry,Math.asin(vx*(1-slide*.98)/v),v-9.6*post,post>0),
 yellow=car('yel','y',I-.28*slide*(.94+.06*slide),yy-1.7*post*post,-.106*slide,groupSpeed-3.4*post,post>0);
 cars.push(car('slow','g',O,18.2+u*21*mph,0,21*mph),car('lead','g',O,yy+L+gap,0,groupSpeed),yellow,red);
 cy=ry+6.7-(5.2*ease(u,8.58,2.38));span=43-7*ease(u,3,3)-12*ease(u,8.46,2.24);
 spot=[yellow.x+B/2, yellow.y+L/2];
 }
 for(let j=-4;j<15;j++){
 let v=29*mph;
 cars.unshift(car('opp'+j,'g',p?-T:j%2?-O:-I,12+j*34.7-u*v,pi,v))
 }
 return {cars,cy,span,spot,dt:p?null:dt}
}
export function frame(f){
 const s=st.findIndex(k=>k>f)-1,which=Math.floor(s/2),p=!!(s%2),t=(f-st[s])/fps,
 obj=[left,rear,side][which](t,p),C=Object.fromEntries(obj.cars.map(c=>[c.id,c]));
 return {...obj,C,which,s,p,t,f,at:(f-1)/fps,scale:648/obj.span}
}

export function vision(o){
 const {red:r,block:b,yel:y}=o.C,
 ex=r.x-.43*Math.cos(r.a)+.64*Math.sin(r.a),ey=r.y+.43*Math.sin(r.a)+.64*Math.cos(r.a);
 const slopes=[-1,1].flatMap(d=>[-1,1].map(k=>(b.x+d*B/2-ex)/(b.y+k*L/2-ey)));
 let lo=Math.min(...slopes),hi=Math.max(...slopes),ratio=(y.x-ex)/(y.y-ey);
 return {ex,ey,lo,hi,hidden:y.y>b.y&&ratio>=lo&&ratio<=hi}
}


const paint='#fffeed',asphalt='#4c5966',treeGreen='#70a66b';
const rect=(x,y,w,h,c,r=0,ext='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+ext+'/>',
dot=(x,y,r,c,ext='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+ext+'/>',
path=(d,c='none',s='none',w=0,ext='')=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" '+ext+'/>',
line=(d,c,w=.09,dash='',ext='')=>path(d,'none',c,w,'stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'" ':'')+ext),

tr=(s,transform,extra='')=>'<g transform="'+transform+'" '+extra+'>'+s+'</g>',
move=(x,y,v,a=0,z=1)=>tr(v,'translate('+round(x)+' '+round(y)+') rotate('+round(a)+') scale('+z+')'),
use=(s,x=0,y=0)=>'<use href="#'+s+'" x="'+x+'" y="'+y+'"/>',
sym=(id,v)=>'<g id="'+id+'">'+v+'</g>',
arrow=(x,y,a,c,z=1)=>move(x,y,path('M0 -.53 .38 .42 0 .23 -.38 .42Z',c),a,z),
tile=(w,h,c)=>rect(-w/2,-h/2,w,h,c);
function vehicle(col){
 const [base,lo,hi]=({r:['var(--street-danger)','#ad211f','#ff7763'],y:['var(--street-warning)','#cd870c','#ffef72'],g:['#aebbc3','#768593','#dae1e4'],k:['#93a3ae','#63788a','#b9cbd0']})[col];
 let v=rect(-.80,-2.08,1.96,4.48,'#142735',.34,'opacity=".40"');
 for(let n of [-1,1]){
 v+=rect(n*.86-.105,-1.61,.21,.75,'#1e2a30',.06)+rect(n*.86-.105,.94,.21,.74,'#1e2a30',.06);
 v+=rect(n*.94-.125,-.79,.25,.22,'#263640',.04)+rect(n*.94-.10,-.8,.20,.15,base,.05)
 }
 v+=rect(-.92,-2.2,1.84,4.4,lo,.32,'stroke="#203440" stroke-width=".056"')+rect(-.86,-2.16,1.72,4.23,base,.31);
 v+=path('M-.8 -1.78L-.63 -1.94H.61L.77 -1.79 .66 -1.27 -.65 -1.27Z',hi)+path('M-.76 -1.77L-.62 -1.93H.6L.76 -1.78 .61 -1.21 -.6 -1.2Z',base);
 v+=path('M-.805 -1Q0 -1.24 .805 -1V1.36Q0 1.69 -.805 1.36Z','#192f40');
 v+=path('M-.725 -.966Q0 -1.118 .725 -.966L.56 -.403H-.56Z','#41657a')+path('M-.72 -.95L-.02 -1.03 -.43 -.42 -.56 -.42Z','#537b90')+path('M-.594 .94L.594 .94 .72 1.32Q0 1.54 -.72 1.32Z','#345569');
 v+=rect(-.665,-.342,1.33,col==='k'?1.66:1.35,lo,.18)+rect(-.65,-.369,1.28,col==='k'?1.58:1.30,base,.175)+line('M-.52 .75V-.23H.39',hi,.052)+line('M-.735 .29H-.8M.735 .29H.8',base,.08);
 v+=line('M-.71 -1.22Q0 -1.38 .71 -1.22',lo,.036)+line('M-.52 1.8H.52',lo,.044)+rect(-.22,2.03,.44,.093,'#213744',.025);
 for(let j of [-1,1])v+=rect(j*.566-.18,-2.116,.36,.16,'#fffbdf',.055)+rect(j*.57-.195,1.93,.39,.184,'#982b2b',.044);
 return sym('car'+col,v)
}
function definitions(){
 let v=['r','y','g','k'].map(vehicle).join('');
 let a='',b='';
 for(let i of [-1,1])a+=dot(i*.58,2.02,.52,'#ff3b2b','opacity=".25"')+rect(i*.585-.206,1.928,.412,.21,'#ff231e',.065)+rect(i*.59-.14,1.988,.28,.083,'#fff9d1',.02);
 for(let y of [-2.04,2.01])b+=dot(-.705,y,.52,'#ffbe00','opacity=".42"')+dot(-.705,y,.25,'#ff9806')+dot(-.705,y,.126,'#fff98c');
 v+=sym('brake',a+line('M-.33 1.49H.33','#ff3929',.104))+sym('signal',b);
 v+=sym('tree',dot(.48,.65,1.62,'#345045','opacity=".15"')+path('M-1.5 -.68L-.76 -1.56 .63 -1.55 1.62 -.52 1.46 .74 .41 1.67 -.64 1.55 -1.54 .63Z','#578965')+path('M-1.5 -.68L-.76 -1.56 .63 -1.55 1.49 -.66 .93 .57 -.01 1.12 -1.26 .7Z',treeGreen)+path('M-1.5 -.68L-.76 -1.56 .63 -1.55 .79 -.54 -.25 .35 -1.05 .02Z','#93b97a')+path('M-1.5 -.68L-.76 -1.56 .63 -1.55 -.35 -.67Z','#aaca8d'));
 v+=sym('shop',rect(12.9,-6.7,12.9,13.4,'var(--black)',.16,'opacity=".14"')+
  rect(12.5,-6.6,13,13.2,'#fff2d5',.13)+rect(12.94,-6.19,12.2,12.38,'#d9d3c6',.12)+
  rect(11.95,-5.4,.65,10.8,'#41787a',.10)+rect(16,-3.3,2.2,2.1,'#beb8ac',.1)+
  rect(15.85,-3.45,2.2,2.1,'#ebe6da',.1)+dot(16.96,-2.41,.68,'#9da6a5'))

 v+=sym('turnArrow',line('M.49 1.63V.78Q.49 .07 -.39 .07',paint,.20)+arrow(-.55,.07,-90,paint,.99));
 v+=sym('straight',arrow(0,-.4,0,'#dce3e3',.93)+line('M0 -.12V1.2','#dce3e3',.17));
 v+=sym('bike',dot(0,-.59,.27,'none','stroke="#e7f3e8" stroke-width=".07"')+dot(0,.59,.27,'none','stroke="#e7f3e8" stroke-width=".07"')+line('M0 -.59L-.15 .15 .16 .16 0 .59 -.15 .15M-.25 -.32H.25','#e7f3e8',.062)+arrow(0,-1.38,0,'#e7f3e8',.56));
 return '<defs>'+v+'</defs>'
}

// Each pair shares a 30 fps clock through the outcome.
export const pairs={
 visibility:{index:0,last:344,preview:209,stages:[80,209,236,323]},
 braking:{index:1,last:320,preview:241,stages:[40,160,241,257]},
 weaving:{index:2,last:412,preview:288,stages:[63,174,288,325]}
}
export function sample(key,tick,proposed){
 const n=pairs[key].index*2 + Number(proposed)
 return frame(clamp(st[n]+tick,st[n],st[n+1]-1))
}

const pitch=Math.sin(57*pi/180), goldLine='#ffca39'
function view(o){
 const t=o.t
 if(o.which===0)return [4,0,57.2]
 if(o.which===1){
  const a=ramp(t,2.94,2)
  const d=Math.min(t,2.94)+2*(a-a**3+.5*a**4)
  return [-34.4+23.7*d/3.94,0,57.2]
 }
 // Both the camera and cars use the storyboard's relative road origin.
 return o.p?[-1.5+groupSpeed*t,1.2,66.8]:[6.75+15.92*Math.min(t,328/30),1.2,50.5]
}
function street(p,long){
 const lo=long?-226:-32,hi=long?65:68
 const ranges=long?[[lo,hi]]:[[lo,-3.75],[3.75,hi]]
 let road=rect(-38,lo,76,hi-lo,'var(--street-grass)')
 if(long){
  for(const k of [-1,1])road+=tr(
    rect(9.43,lo,.24,hi-lo,'#b8d492')+rect(12.4,lo,1.6,hi-lo,'#dfddca')+
    rect(14,lo,2.6,hi-lo,'#7caa70')+rect(14.92,lo,.93,hi-lo,'#589264')+
    rect(17.5,lo,10,hi-lo,'#a9c58c'),'scale('+k+' 1)')
 }
 // The model uses curb lines at ±6.73 m. Striping and bike lanes match v4.
 road+=rect(-8.57,lo,17.14,hi-lo,'#f3ead8')+rect(-6.93,lo,13.86,hi-lo,'#c6bfb1')
 if(!long)road+=rect(-40,-5.48,80,10.96,'#f3ead8')+rect(-40,-3.8,80,7.6,'#c6bfb1')
 road+=rect(-6.73,lo,13.46,hi-lo,asphalt)
 for(const side of [-1,1]){
  for(const [left,right] of ranges){
   const len=right-left
   const stripe=(off,w,c,d='')=>line('M'+side*off+' '+left+'v'+len,c,w,d)
   if(p){
    road+=rect(side*5.75-.87,left,1.74,len,'#329f7d')+stripe(4.88,.14,paint)+
      stripe(1.575,.126,goldLine)+stripe(1.31,.113,goldLine,'1.98 2.02')
   }else road+=stripe(.11,.123,goldLine)+stripe(3.30,.153,paint,'2.45 3.55')
   road+=stripe(6.64,.096,paint)
   for(let j=Math.floor((left-9)/18)*18+9;j<right-2;j+=18){
    if(j<left+2)continue
    if(p)road+=move(0,j+1.21*side,use('turnArrow'),side>0?0:180)+
       move(side*5.78,j-.8*side,use('bike'),side>0?0:180)
   }
  }
  let seams=''
  for(let j=lo;j<hi;j+=2){
   if(long||Math.abs(j)>5.48)seams+='M'+6.93*side+' '+j+'h'+1.64*side
  }
  road+=line(seams,'#c7bfae',.048)
  if(long)continue
  let corner=rect(0,-3.60,36,7.20,asphalt)
  for(const s of [-1,1]){
   corner+=tr(
    path('M6.73 3.6H8Q6.73 3.6 6.73 4.87Z',asphalt)+
    line('M6.91 0V3.27',paint,.12)+line('M7.3 .11H36',goldLine,.115)+
    line('M8 3.51H36',paint,.1),'scale(1 '+s+')')
   let joints=''
   for(let x=9;x<34;x+=2)joints+='M'+x+' '+3.8*s+'v'+1.68*s
   corner+=line(joints,'#c7bfae',.046)
   for(let i=12;i<65;i+=16){
    let shop=use('shop',0,i)
    for(let j of [-1,1])shop+=move(10.62,i+j*3.8,use('tree'),i*side+j*18,1.19)
    corner+=tr(shop,'scale(1 '+s+')')
   }
  }
  road+=tr(corner,'scale('+side+' 1)')
 }
 return road
}
const point=(x,y)=>round(x)+' '+round(-y)
function paths(o,on){
 const {t,C,p,which,dt}=o
 const {red:r,yel:y,lead:g}=C
 let under='',over=''
 if(!on)return [under,over]
 const trace=(d,c)=>line(d,'#213443',.29,'.65 .48')+line(d,c,.185,'.65 .48')
 if(which===0){
  if(t>=2.90&&t<(p?8.3:7.15)){
   const {ex,ey,lo,hi}=vision(o)
   const far=p?Math.max(ey+.44,Math.min(24,y.y)):24
   const a=point(ex,ey)
   const l=point(p?-4.24:Math.max(-12,ex+(far-ey)*lo),far)
   const h=point(p?-2.64:ex+(far-ey)*hi,far)
   over+=path('M'+l+'L'+a+'L'+h+'Z',p?'#60e3bd':'#ff6145','none',0,'opacity=".24"')+
    line('M'+l+'L'+a+'L'+h,p?'#9af6d4':'#ff957a',.19,'.64 .47')+
    dot(ex,-ey,.33,'var(--white)')+dot(ex,-ey,.205,p?'var(--map-connector)':'#a03525')
  }
  if(t>2.65&&(p||dt<0)){
   const rad=p?6.35:7.1
   under+=trace('M'+point(p?0:I,p?-5.6:-6.35)+'a'+rad+' '+rad+' 0 0 0 '+(-rad)+' '+(-rad)+'H-10.3',p?'#c2ffe7':'#ffd8cb')+arrow(-10.5,-.75,-90,paint,1.39)
  }
 }
 if(which===1){
  if(t>3.20&&(p||dt<0))under+=trace('M'+point(p?0:I,-5.8)+' Q'+(p?0:I)+' -.75 -6.5 -.75H-9.5','#fff1b5')+arrow(-9.7,-.75,-90,paint,1.39)
  if(!p&&t>=7.01&&dt<0)over+=line('M1 '+round(2.2-y.y)+'H.50V'+round(-r.y-2.2)+'H1','#fff1be',.21)
  if(p&&t>6.5&&t<9.8)under+=trace('M3.3 19V-6','#9af6d4')+arrow(3.30,-6,0,'#9af6d4',1.42)
 }
 if(which===2){
  if(!p&&dt<0){
   const pts=[]
   for(let u=Math.max(0,t-1.4);u<t;u+=.04)pts.push(point(weaveX(u)[0],run(u)))
   if(pts.length>1)under+=trace('M'+pts.join('L'),'#ffb098')
   if(t>7.8){
    const top=-g.y+2.2,bottom=-y.y-2.2
    under+=rect(I,top,6.02-I,bottom-top,'#ffda36',0,'opacity=".38"')+
     line('M1.65 '+top+'H6.02V'+bottom+'H1.65','#fff1be',.18,'.48 .24')
    if(t>8.04)under+=trace('M'+point(O,y.y-1.7)+'c0 -4 -3.30 -4 -3.30 -10.0','#fff1be')+
      arrow(I,-y.y-8.8,0,'#fff1be',1.18)
   }
  }else if(p){
   under+=trace('M'+point(T,r.y+2.5)+'L'+point(T,y.y-3.6),'#9af6d4')+arrow(T,3.4-y.y,0,'#9af6d4',1.3)
  }
 }
 return [under,over]
}
function collision(o){
 if(o.p||o.dt<0)return ''
 const [x,y]=o.spot
 const star=Array.from({length:18},(_,i)=>{
  const radius=[2.1,.82,2.0,.79,2.46,.84,1.91,.82,2.36,.74,1.93,.8,2.18,.78,1.91,.7,2.19,.75][i]
  return point(Math.cos(i*pi/9+.13)*radius,Math.sin(i*pi/9+.13)*radius)
 })
 return move(x,-y,path('M'+star.join('L')+'Z','var(--panel)','#dc412e',.30)+dot(0,0,.39,'#f05738'))
}
function traffic(o,cx,w){
 let html=''
 for(const c of o.cars){
  if(Math.abs(c.y-cx)>w*.28125/pitch+4)continue
  const wagon=c.col==='g'&&(['block','lead','slow'].includes(c.id)||c.id.charCodeAt(c.id.length-1)%3===0)
  let v=use('car'+(wagon?'k':c.col))
  if(c.brake)v+=use('brake')
  if(c.signal&&(o.f+(c.id==='block'?8:0))%21<11)v+=use('signal')
  html+=move(c.x,-c.y,v,c.a*180/pi)
 }
 return html
}
function prefix(source,id){
 return source.replaceAll('id="','id="'+id).replaceAll('href="#','href="#'+id)
}
export function drawing(o,id,guides=true){
 const [cx,cy,w]=view(o)
 const [under,over]=paths(o,guides)
 return {
   pose:'scale(1 '+pitch+') translate('+(-cy)+' '+cx+')',
   actors:under+prefix(traffic(o,cx,w),id)+over+collision(o),
   width:w
 }
}
export function picture(o,id){
 const {pose,actors,width:w}=drawing(o,id)
 return '<svg aria-hidden="true" class="cf-scene" viewBox="'+(-w/2)+' '+(-w*.28125)+' '+w+' '+(w*.5625)+'" preserveAspectRatio="xMidYMid slice">'+
  (o.p?'':prefix(definitions(),id))+'<g data-pose transform="'+pose+'">'+prefix(street(o.p,o.which===2),id)+'<g data-actors>'+actors+'</g></g></svg>'
}
