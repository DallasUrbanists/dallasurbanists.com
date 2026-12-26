// Main at Ervay. Dimensions follow the pilot grid. Fronts look toward local -Z.
// D129–133 are the evidence notes. All display arrangements are inventions.
const china='f0e0c5',biscuit='d6c19d',claret='7d2333',brass='c29959',ebony='212b32'
function elevations(g,x,z,w,d,visit){
 for(let j=0;j<4;j++){
   let a=j*PI/2
   g.set(x-sin(a)*w/2,z-cos(a)*d/2,a)
   visit(j%2?d:w,j)
 }
 g.set()
}
function fan(g,x,y,z,r,h,c,n=16,start=0,sweep=2*PI){
 const q=j=>[x+r*cos(start+sweep*j/n),y+h*sin(start+sweep*j/n),z]
 for(let j=0;j<n;j++)g.quad([[x,y,z],q(j),q(j+1),[x,y,z]],c)
}
function oblique(g,a,b,w,c,z=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],k=.5*w/Math.hypot(dx,dy)
 let q=(p,s)=>[p[0]-s*dy*k,p[1]+s*dx*k,z]
 g.quad([q(a,1),q(b,1),q(b,-1),q(a,-1)],c)
}
function rosette(g,x,y,z,r){
 fan(g,x,y,z,r,r,'ad9066',12)
 for(let j=0;j<6;j++){
  let a=j*PI/3
  fan(g,x+.52*r*cos(a),y+.52*r*sin(a),z-.016,.32*r,.32*r,china,6)
 }
 fan(g,x,y,z-.031,.23*r,.23*r,brass,7)
}
const salonNames=['Spring tailoring','Travel goods','Millinery']
const vignettes=[
 {bg:'24625e',disc:'df9b65',dark:'1c403f',cloth:'aa3141',word:'SPRING   1947'},
 {bg:'964139',disc:'d89055',dark:'672938',cloth:'edc468',word:'BY   RAIL'},
 {bg:'404465',disc:'af7972',dark:'292c4c',cloth:'76b8a5',word:'MILLINERY'}
]
function windowSet(g,x,w,theme,full){
 const {bg,disc,dark,cloth,word}=vignettes[theme]
 g.front(x,2.027,1.145,w,3.31,bg)
 const side=w*.5
 for(let s of [-1,1])g.quad([[x+side*s,.39,-.04],[x+side*s,3.67,-.04],[x+side*s,3.67,1.16],[x+side*s,.39,1.16]],dark)
 g.block(x,.399,.51,w,.093,1.23,dark)
 g.block(x,3.74,.51,w,.13,1.23,dark)
 fan(g,x-.21,1.98,1.127,1.31,1.31,disc,30)
 for(let s of [-1,1])for(let i=0;i<3;i++){
   g.front(x+s*(side-.15-i*.124),2.03,1.081,.042,3.18,brass)
 }
 g.sign(x,3.327,1.035,2.17,.296,word,china,bg,'bold 72px Georgia')
 g.block(x,.54,.577,w*.79,.196,.89,china)
 g.block(x,.654,.577,w*.8,.04,.91,brass)
 function hat(a,y,z,r,color){
   g.pole(a,y,z,r,.038,color,12)
   g.pole(a,y+.032,z,r*.62,.139,color,12,r*.536)
   g.pole(a,y+.039,z,r*.627,.051,ebony,12)
   g.pole(a+.112,y+.072,z-.136,.051,.085,china,7,.08)
 }
 function model(a,z,fabric,accent){
   const bone='f2d9b5'
   for(let s of [-1,1]){
    g.rod([a+s*.095,.71,z],[a+s*.102,1.36,z],.047,bone,7,.077)
    g.block(a+s*.095,.707,z-.055,.127,.079,.228,ebony)
   }
   g.pole(a,1.02,z,.374,.669,fabric,12,.154)
   g.pole(a,1.666,z,.164,.341,fabric,10,.25)
   g.pole(a,2.007,z,.25,.106,fabric,10,.099)
   g.pole(a,1.66,z,.178,.054,accent,10,.173)
   for(let s of [-1,1]){
    const elbow=[a+s*.332,1.745,z-.066]
    g.rod([a+s*.2,2.014,z],elbow,.091,fabric,7,.067)
    g.rod(elbow,[a+s*.269,1.525,z-.191],.067,fabric,7,.056)
    g.pole(a+s*.265,1.39,z-.2,.041,.139,bone,6,.054)
    oblique(g,[a+s*.141,2.07],[a,1.754],.064,accent,z-.241)
   }
   g.pole(a,2.059,z,.075,.182,bone)
   g.pole(a,2.163,z,.079,.153,bone,10,.132)
   g.pole(a,2.316,z,.132,.131,bone,10,.104)
   hat(a,2.408,z,.263,fabric)
 }
 function caseAt(a,y,z,k,hue){
  g.block(a,y,z,k,.541*k,.361*k,hue)
  for(let s of [-1,1]){
   g.block(a+s*.302*k,y,z,k*.05,.559*k,.372*k,brass)
   g.block(a+s*.104*k,y+.306*k,z,.037,.084,.046,ebony)
  }
  g.block(a,y+.35*k,z,.239*k,.042,.047,ebony)
 }
 if(theme===0){
   model(x-.48,.593,cloth,china)
   model(x+.48,.603,'f5dcad',claret)
 }else if(theme===1){
   for(let i=0;i<4;i++)oblique(g,[x-1.23+i*.27,1.4],[x+1.01,2.83-i*.119],.029,china,1.095)
   caseAt(x-.34,1.008,.62,1.22,'8d472c')
   caseAt(x-.415,1.599,.61,.948,'b0723e')
   caseAt(x+.749,.932,.56,.924,'326a65')
   caseAt(x+.741,1.36,.57,.639,claret)
 }else{
   for(let i=-1;i<=1;i++){
    let a=x+i*.83,y=2.56-Math.abs(i)*.59+i*.22
    g.pole(a,.68,.6,.275,.054,ebony,10)
    g.pole(a,.72,.6,.038,y-.72,brass)
    g.pole(a,y-.411,.6,.069,.273,'f5d9aa',10,.151)
    g.pole(a,y-.138,.6,.151,.15,'f5d9aa',10,.116)
    hat(a,y,.6,.36,[cloth,claret,china][i+1])
   }
 }
 if(full){
  for(let i=-1;i<=1;i++)g.block(x+i*.93,3.616,.41,.39,.083,.245,'fffbd7')
  g.sign(x,.497,-.033,1.6,.164,'Neiman-Marcus',brass,ebony,'italic 78px Georgia')
 }
}
function neiman(g){
 // The store runs from Main to Commerce. Four floors before the westward enlargement.
 g.block(850,11.37,44,36,13.98,64,'e4d1ad')
 g.block(850,2.21,44,33.5,4.42,61.5,'1e3133')
 for(let [y,f,d,c] of [[.23,.21,.4,'513732'],[4.08,.19,.91,ebony],[4.64,.32,.23,brass],[5.01,.43,.48,china],[13.66,.31,.26,biscuit],[17.427,.42,.4,biscuit],[18.02,.94,.36,china],[18.36,1.45,.253,'d1b685'],[18.57,1.77,.175,china],[19.012,.29,.73,'ccb696'],[19.426,.47,.145,china]] as any)g.block(850,y,44,36+f,d,64+f,c)
 g.block(848,19.95,42,12,1.33,24,'ad9776')
 elevations(g,850,44,36,64,(span,j)=>{
   if(j===1)return
   let n=j===3?13:7,dw=span/n
   for(let i=0;i<n;i++){
    let x=(i-(n-1)*.5)*dw
    for(let k=0;k<3;k++){
     let y=[7.388,11.587,15.619][k],h=k===2?2.48:2.967
     let w=dw-.98
     g.front(x,y,-.025,w+.38,h+.41,'ad916d')
     g.front(x,y,-.04,w+.24,h+.28,china)
     g.front(x,y,-.064,w,h,'36444b')
     for(let m=-1;m<=1;m++){
      let a=x+m*w/3
      g.front(a,y,-.076,w/3-.111,h-.13,(k+2*i+m)%4?'394958':'66797b')
      g.front(a,y+.32,-.094,w/3,.085,ebony)
      g.front(a,y,-.099,.038,h-.093,'c4b7a1')
      if((k+i+m)%5===0)g.front(a,y+h/2-.311,-.111,w/3-.119,.582,'baa480')
     }
     g.block(x,y-h/2-.18,-.119,w+.43,.135,.33,biscuit)
    }
    g.front(x,9.45,-.1,dw-.6,.55,biscuit)
    for(let r of [-1,1])g.front(x+r*.98,9.45,-.12,1.21,.385,china)
    rosette(g,x,9.45,-.17,.383)
    for(let r=-2;r<=2;r++)g.block(x+r*dw*.187,17.811,-.19,.228,.26,.48,china)
    if(Math.abs(x)<.05){
      g.front(x,2.07,.744,dw,3.86,'202f30')
      for(let r=-1;r<=1;r++){
       let a=x+r*1.309
       g.front(a,1.73,.693,1.245,3.012,brass)
       g.front(a,1.802,.674,1.142,2.734,'243843')
       for(let s of [-1,1])g.block(a+s*.432,1.291,.585,.042,.71,.089,brass)
      }
      g.block(x,.177,.3,dw,.064,1.53,'cab19d')
      for(let s of [-1,1])g.cable([x+2.51*s,3.76,-2.493],[x+2.51*s,5.45,0],.054,brass)
      g.block(x,3.632,-1.253,6.847,.317,2.584,claret)
      g.block(x,3.458,-1.253,6.89,.064,2.62,brass)
      g.sign(x,3.69,-2.574,6.86,.635,'Neiman-Marcus',china,claret,'italic bold 84px Georgia')
      for(let r=-8;r<=8;r++)g.block(x+r*.358,3.388,-2.38,.084,.086,.074,'fff9d3')
    }else{
      windowSet(g,x,dw-.516,mod(i+(j===3?1:0),3),j===2||j===3)
      // Scalloped awnings with individual fabric panels.
      for(let m=0;m<12;m++){
       let a=x-dw*.5+.224+(dw-.448)*m/12,b=a+(dw-.448)/12
       let c=m%2?'862d36':'762632'
       g.quad([[a,4.007,-.12],[b,4.007,-.12],[b,3.47,-1.054],[a,3.47,-1.054]],c)
       g.front((a+b)/2,3.423,-1.054,b-a,.111,c)
       fan(g,(a+b)/2,3.386,-1.055,(b-a)/2,.114,c,7,PI,PI)
      }
    }
   }
   g.sign(0,4.123,-.138,13.912,.919,'N E I M A N  –  M A R C U S',china,ebony,'bold 82px Georgia')
   for(let i=0;i<=n;i++){
    let a=i*dw-span*.5
    g.block(a,2.083,.469,.532,3.91,1.395,ebony)
    g.block(a,2.119,-.241,.15,3.9,.043,brass)
    g.block(a,11.209,-.05,.436,12.41,.243,china)
    g.block(a,13.376,-.135,.69,.286,.316,china)
    g.block(a,5.458,-.122,.82,.511,.371,biscuit)
   }
 })
}


// D72, D134. A four-story stone podium with three-story portals, then the
// setback brick office floors. Attic dials belong below the later 1958 position.
const dialX=913,dialY=113.65,dialZ=44,dialR=4.81
function dialSide(j){
 const a=j*PI/2
 return {x:dialX-sin(a)*6.88,z:dialZ-cos(a)*6.88,yaw:a}
}
function mercantile(g){
 const pink='ba806f',pink2='965e55',light='decca9',metal='a77d48',sash='404e53',trim='d2bc95'
 // Four lower floors
 g.block(910,2.84,44,36,5.68,64,pink)
 g.block(910,16.45,44,36,21.62,64,light)
 for(let y of [.29,4.69,5.14,5.71,20.85,21.46,26.36,27.27]){
  g.block(910,y,44,36.52,y===.29?.41:.21,64.52,y<5?pink2:y<6?ebony:'b29a7b')
 }
 elevations(g,910,44,36,64,(a,j)=>{
  const n=j%2?16:9,k=a/n
  for(let i=0;i<n;i++){
   let x=(i-(n-1)/2)*k
   g.front(x,23.891,-.036,3.54,3.687,'765f4f')
   for(let s of [-1,1])g.front(x+.836*s,23.891,-.058,1.54,3.458,'394958')
   g.front(x,24.75,-.076,3.31,.101,trim)
   if(!(j%2)&&Math.abs(x)<5)continue
   g.front(x,2.58,-.038,3.45,3.879,ebony)
   for(let m=-1;m<=1;m++){
    g.front(x+m*1.11,2.57,-.064,1.061,3.714,'394958')
    g.front(x+m*1.11,3.47,-.081,1.061,.06,metal)
    g.front(x+m*1.11,1.49,-.082,1.061,.073,metal)
   }
   g.front(x,13.31,-.068,2.93,13.82,'8b7a66')
   for(let y of [9.4,16.577]){
     for(let s of [-1,1]){
       g.front(x+s*.681,y,-.09,1.229,5.018,i%3?'394958':'66797b')
     }
     for(let f of [-1,1])g.front(x,y+f*1.205,-.127,2.712,.088,sash)
   }
   g.front(x,13.01,-.139,2.76,1.87,'c5ac87')
   for(let s of [-1,1]){
    g.block(x+s*1.612,13.19,-.111,.327,14.121,.349,'eadabb')
    for(let r of [-1,0,1])g.front(x+1.612*s+r*.093,13.18,-.299,.036,13.864,'b9a788')
   }
  }
  if(j%2===0){
    g.block(0,10.32,-.237,12.01,20.504,.647,pink)
    g.front(0,9.807,-.58,9.781,18.587,ebony)
    for(let r=-3;r<=3;r++){
     g.front(r*1.315,11.827,-.62,1.154,13.758,'394958')
     g.block(r*1.315,11.728,-.686,.102,13.937,.133,metal)
    }
    for(let y of [6.45,10.28,14.11,17.49])g.front(0,y,-.776,9.312,.127,metal)
    for(let s of [-1,1]){
     g.block(s*5.524,10.497,-.481,1.17,20.91,.859,pink2)
     for(let i=-2;i<=2;i++)g.front(s*5.524+i*.186,10.59,-.92,.093,20.49,pink)
     g.block(s*4.53,3.321,-.98,.31,2.46,.36,'ffedad')
     for(let dy of [2,4.6])g.block(s*4.53,dy,-.98,.387,.192,.462,ebony)
    }
    for(let r=-2;r<=2;r++){
     let x=r*1.545
     g.front(x,2.16,-.72,1.41,3.98,metal)
     g.front(x,2.28,-.735,1.277,3.47,'243139')
     for(let s of [-1,1])g.block(x+s*.43,1.45,-.818,.053,.921,.1,metal)
    }
    g.block(0,4.521,-1.344,9.61,.288,2.209,ebony)
    g.front(0,4.51,-2.469,9.61,.073,brass)
    g.sign(0,5.642,-.807,9.486,.889,'MERCANTILE   NATIONAL   BANK',china,ebony,'bold 70px Georgia')
    for(let r=-5;r<=5;r++)g.block(r*.748,4.329,-2.023,.191,.115,.184,'fff6c5')
    rosette(g,0,15.493,-.829,1.44)
   }
   if(j===1){
    g.front(0,5.315,-.334,30,.936,pink2)
    g.sign(0,5.261,-.367,24,.942,'M E R C A N T I L E     N A T I O N A L     B A N K',china,pink2,'bold 67px Georgia')
   }
 })
 function tier(x,z,w,d,y,levels,shade,hidden=-1){
  const h=levels*3.39
  g.block(x,y+h*.5,z,w,h,d,shade)
  elevations(g,x,z,w,d,(a,j)=>{
    if(j===hidden)return
    let n=Math.max(2,Math.round(a/2.52))
    for(let i=0;i<n;i++){
     let k=(i-(n-1)*.5)*a/n
     g.front(k,y+.5*h,-.045,1.693,h-.36,'88745e')
     g.front(k+.662,y+.5*h,-.067,.21,h-.58,'b69f77')
     g.front(k-.882,y+.5*h,-.057,.14,h-.257,'ead4ae')
     for(let f=0;f<levels;f++){
       let yy=y+1.79+f*3.39
       g.front(k,yy,-.082,1.355,2.172,mod(i*11+f*17,9)>1?'394958':'66797b')
       g.front(k,yy+.31,-.098,1.401,.085,sash)
       g.front(k,yy-1.209,-.126,1.674,.168,'c2ab84')
     }
    }
  })
  g.block(x,y+h,z,w+.417,.242,d+.417,trim)
  g.block(x,y+h+.18,z,w+.17,.163,d+.17,'f0dcb3')
 }
 // Each attached mass meets the next with a small overlap at its concealed edge.
 tier(910,44,35.6,39.54,27.31,4,'c7ac81')
 for(let s of [-1,1]){
   tier(914,44+s*23.065,22,17.79,27.31,8,'c9b089',s<0?2:0)
   tier(902,44+s*19.08,6,10.34,27.31,6,'ceb388',3)
 }
 tier(914,44,25.621,29.38,40.87,19,'d3bd98')
 // Attic, clock block and stepped cap, deliberately without weather rings.
 tier(913,44,18.7,20.86,105.28,1,'cab389')
 g.block(dialX,114.39,44,13.68,11.652,13.68,'d8c399')
 for(let j=0;j<4;j++){
  let p=dialSide(j)
  g.set(p.x,p.z,p.yaw)
  for(let s of [-1,1]){
    g.block(5.92*s,114.413,.042,.703,11.77,.61,light)
    g.front(5.92*s,114.32,-.283,.27,11.297,'ba976c')
  }
  for(let [r,c,z] of [[5.406,'7e6446',-.05],[5.199,'e7cca0',-.088],[5.038,ebony,-.127],[dialR,'ffeac0',-.15]] as any)fan(g,0,dialY,z,r,r,c,64)
  for(let i=0;i<60;i++){
    let a=PI*i/30
    const rad=r=>[r*sin(a),dialY+r*cos(a)]
    oblique(g,rad(i%5===0?3.626:4.26),rad(4.63),i%5===0?.331:.098,ebony,-.21)
  }
  fan(g,0,dialY,-.51,.421,.421,brass,16)
 }
 g.set()
 for(let [y,w,h] of [[120.48,14.243,.63],[121.73,11.232,2.13],[124.567,8.27,3.584],[127.38,5.223,2.38],[129.68,3.3,2.28]]){
   g.block(913,y,44,w,h,w,'d0b895')
   g.block(913,y+h*.5,44,w+.49,.32,w+.49,light)
 }
 // Open lattice mast, circa 1943 silhouette
 for(let j=0;j<4;j++){
   g.set(913,44,j*PI/2)
   const truss=(k,s)=>[s*(1.49-.14*k),130.73+1.858*k,-1.49+.14*k]
   for(let s of [-1,1]){
    g.cable(truss(0,s),truss(9,s),.147,ebony)
    for(let k=0;k<9;k++)g.cable(truss(k,s),truss(k+1,-s),.078,ebony)
   }
 }
 g.set();g.pole(913,147.08,44,.122,3.7,ebony,6,.052)
 g.pole(913,150.69,44,.129,.183,'ffe4b5',6)
}
function clockHand(hour){
 const g=new Batch()
 // Local blade extends along positive Y. Rotate the two small buffers in the dial plane.
 const l=hour?2.775:3.965,r=hour?.253:.158
 g.front(0,l*.5-.398,0,2*r,l+.79,ebony)
 g.front(0,l*.5+.1,-.011,.064,l-.616,'b9884f')
 return g
}
function dialAngles(t){return [mod(t,43200)*PI/21600,mod(t,3600)*PI/1800]}
function clockPlacements(t){
 const out=[]
 for(const [k,q] of dialAngles(t).entries())for(let j=0;j<4;j++){
  const p=dialSide(j),a=world(p,0,-.31-.086*k)
  out.push({k,q,x:a.x,y:dialY,z:a.z,yaw:p.yaw})
 }
 return out
}

function setHands(hands,t){
 const angles=dialAngles(t)
 for(let k=0;k<2;k++){
   const b=hands[k],q=angles[k]
   if(!b.initial){
     b.initial=b.p.slice();b.p=new Float32Array(b.initial);b.dynamic=true
   }
   if(b.angle===q)continue
   b.angle=q
   for(let i=0;i<b.p.length;i+=3){
     const x=b.initial[i],y=b.initial[i+1]
     b.p[i]=x*cos(q)+y*sin(q)
     b.p[i+1]=y*cos(q)-x*sin(q)
   }
   b.dirty=true
 }
}
function wilson(g){
 // D132, D133. Three wings over a continuous retail floor. The two open
 // light courts start above the shop cornice, nine metres back from Ervay.
 const face='c9ab82',pale='e4ccaa'
 const wings=[[109,121],[129,141],[149,164]],courts=[[121,129],[141,149]]
 // Finish all solids in world space before rotating any façade coordinates.
 g.set()
 g.block(838.5,16.63,132,41,33.26,64,face)
 g.block(863.5,3.07,136.5,9,6.14,55,face)
 for(const [lo,hi] of wings)g.block(863.5,19.7,(lo+hi)/2,9,27.12,hi-lo,face)
 g.block(842,34.17,138,21,2.52,25,'937b65')

 // Use the same occupancy for every pane and the arch of one window.
 // The second texture coordinate overrides the city lighting grid on glass.
 function lightWindow(start,lit){
   for(let j=start;j<g.uv.length;j+=2)if(g.uv[j]===-3)g.uv[j+1]=lit?1:0
 }
 function shops(w,n,entrance=false){
   const start=g.uv.length
   const b=w/n
   for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*b
     g.front(a,2.779,-.081,b-.42,4.727,'394958')
     g.front(a,3.93,-.117,b-.32,.148,ebony)
     g.front(a,.282,-.11,b-.27,.283,ebony)
     for(let s of [-1,1])g.pole(a+s*(b/2-.151),.12,-.188,.137,5.2,ebony,6,.105)
     if(entrance&&i===(n-1)/2){
       g.front(a,1.734,-.145,b-.4,3.18,ebony)
       for(let s of [-1,1]){
         const x=a+s*.508
         g.front(x,1.747,-.169,.981,3.08,brass)
         g.front(x,1.857,-.188,.82,2.64,'394958')
         g.front(x,1.25,-.209,.82,.103,brass)
         g.block(a+s*.174,1.29,-.241,.054,.55,.072,china)
       }
       g.block(a,3.408,-.301,b-.23,.16,.616,brass)
     }
   }
   lightWindow(start,false)
   for(let y of [5.44,6.13])g.block(0,y,-.115,w+.13,.262,.59,pale)
 }
 function offices(w,n,left=0,right=0){
   const b=w/n
   for(let i=0;i<n;i++){
     const a=(i-(n-1)/2)*b
     for(let row=0;row<7;row++){
       const start=g.uv.length
       const y=7.81+3.66*row,arched=row===4||row===6
       const top=arched?.963:1.36
       g.front(a,y+(top-1.49)/2,-.037,b-.48,top+1.49,'916f56')
       g.front(a,y+(top-1.36)/2,-.079,b-.646,top+1.36,'394958')
       for(let s of [-1,1])g.front(a+s*(b-.644)*.5,y+(top-1.43)/2,-.114,.135,top+1.43,pale)
       if(arched){
         fan(g,a,y+top,-.109,b/2-.191,.754,pale,12,0,PI)
         fan(g,a,y+top,-.125,b/2-.323,.602,'394958',12,0,PI)
       }
       g.front(a,y+(arched?.093:0),-.134,.102,arched?2.926:2.795,pale)
       g.front(a,y+.271,-.129,b-.675,.091,pale)
       g.front(a,y-1.492,-.114,b-.299,.144,pale)
       const p=world(g.origin,a,0)
       lightWindow(start,mod(Math.sin(p.x*35+p.z*19+row*71)*13579,1)<.38)
     }
     g.block(a,32.181,-.44,.362,.687,.784,pale)
   }
   for(let y of [13.02,24.345,31.969,32.72]){
     // Continue the overhang to the next face around each outside corner.
     const depth=y>32?1.54:.59,run=.115+depth/2
     g.block((right-left)*run/2,y,-.115,w+(left+right)*run,y>32?.55:.262,depth,pale)
   }
 }
 const bend=Math.tan(PI/20)
 for(const [lo,hi] of wings){
   const w=hi-lo
   g.set(868,(lo+hi)/2,-PI/2)
   shops(w,w/3);offices(w,w/3,lo===109?bend:1,hi===164?0:1)
 }
 for(const [lo,hi] of courts){
   const z=(lo+hi)/2,w=hi-lo
   g.set(868,z,-PI/2);shops(w,3,true)
   const first=g.p.length
   g.set(859,z,-PI/2);offices(w,3)
   // Return the windows and cornices along both sides of each light court.
   g.set(863.5,lo,PI);offices(9,3)
   g.set(863.5,hi);offices(9,3)
   // Less skylight reaches the lower, deeper windows of each court.
   for(let i=first;i<g.p.length;i+=3){
     const shade=1-clamp((868-g.p[i])/9,0,1)*(.35-.008*g.p[i+1])
     for(let j=i;j<i+3;j++)g.c[j]*=shade
   }
 }
 g.set(838.5,100);shops(41,12);offices(41,12,0,bend)
 g.set(838,100);g.sign(0,4.919,-.283,16.3,.82,'F I V E   &   T E N',china,'1f534c')
 const arcWidth=18*bend
 for(let k=0;k<5;k++){
   const a=-(k+.5)*PI/10
   g.set(859-9*sin(a),109-9*cos(a),a)
   g.block(0,16.63,4.565,arcWidth+.01,33.26,9.13,face)
   shops(arcWidth,1);offices(arcWidth,1,bend,bend)
 }
 g.set()
}
function eastEnd(){
 const g=new Batch()
 seed=1618
 // A continuous block runs from Akard to Ervay. Stone and Browder stop on opposite sides.
 for(let f of [0,1]){
  g.set(806,f?76:12,f?PI:0)
  for(let i=0;i<4;i++)shop(g,(i-1.5)*13,12.974,[17.831,14.59,24.19,11.32][i],3+i,true,namesByRow[f?0:1][i+5])
 }
 g.set(809,44);g.block(0,7.84,0,46,15.68,40,'ad8069')
 for(let f of [0,1]){
   g.set(942,f?76:12,f?PI:0)
   for(let i=0;i<2;i++)shop(g,(i-.5)*14,13.967,11.3+3.24*i,3+i,true,namesByRow[1][i+1])
 }
 g.set(957,44,-PI/2)
 for(let i=-1;i<=1;i++)shop(g,i*13,12.95,14.61,4,true,namesByRow[2][i+4])
 g.set(811,100);shop(g,0,13.96,15.19,3,true,'BOOKS')
 g.set(804,132,PI/2)
 for(let i=-2;i<=2;i++)shop(g,i*12.8,12.75,11.3,3,true,namesByRow[0][i+3])
 g.set()
 neiman(g);mercantile(g);wilson(g)
 return g
}
function ervayStart(){
 viewing=false;mode='foot';walking=false;bench=null;crossing=null
 player={x:878.79,z:136,yaw:PI-.112,pitch:.488}
 notify('Ervay Street  ·  Walk south to Main')
}
function bankView(){
 return {x:843,y:110,z:127,yaw:Math.atan2(70,-83),pitch:.065,zoom:Math.min(4.1,4.5*innerWidth/innerHeight)}
}
function windowView(k){
 return {x:850+(3-k)*36/7,z:79.57,y:1.865,yaw:PI,pitch:-.04,zoom:Math.min(1.81,1.265*innerWidth/innerHeight)}
}
function windowIndex(p){
 return clamp(Math.round(3-(p.x-850)*7/36),0,2)
}

