// One survey frame. Retain Sync004 addresses as the topology/selection keys.
// Apply continuous, invertible parcel and curb constraints at the render boundary.
const axes=[STREET.x,STREET.z], grids=[[],[]], knots=[0,3,7.7,12,76,80.3,85,88]
function station(m,i){
 const t=axes[m],lo=m?-4:-1,hi=m?4:13
 return i<lo?t[lo]+(i-lo)*88:i>hi?t[hi]+(i-hi)*88:t[i]
}
function section(m,i,j){return STREET.segments[m?'H/'+j+'/'+i:'V/'+i+'/'+j]}
for(let m=0;m<2;m++)for(let i=-5;i<=15;i++){
 let t=grids[m][i]=[]
 for(let j=-5;j<=14;j++){
  const a=station(m,i),b=station(m,i+1),p=section(m,i,j),q=section(m,i+1,j)
  const C=p?(m?p.cl:p.cr):7.7,D=q?(m?q.cr:q.cl):7.7
  const L=p?(m?p.pl:p.pr):12,R=q?(m?q.pr:q.pl):12
  let u=[a,a+3,a+C,a+L,b-R,b-D,b-3,b]
  if(p&&!p.active)for(let k=1;k<4;k++)u[k]=mix(a,b-R,knots[k]/76)
  if(q&&!q.active)for(let k=4;k<7;k++)u[k]=mix(a+L,b,(knots[k]-12)/76)
  t[j]=u
 }
}
function span(u,s){
 const k=s<3?0:s<7.7?1:s<12?2:s<76?3:s<80.3?4:s<85?5:6
 return mix(u[k],u[k+1],(s-knots[k])/(knots[k+1]-knots[k]))
}
function coord(m,v,h){
 const i=Math.floor(v/88),s=v-i*88,j=clamp(Math.floor(h/88),-4,13),w=h-88*j
 const grid=grids[m][i]
 if(!grid)return station(m,i)+s
 let a=span(grid[j],s)
 if(w<7.7)a=mix(a,span(grid[j-1],s),clamp((7.7-w)/15.4,0,.5))
 if(w>80.3)a=mix(a,span(grid[j+1],s),clamp((w-80.3)/15.4,0,.5))
 return m&&h< -97?mix(a,v,clamp((-97-h)/30,0,1)):!m&&v< -100?mix(a,v,clamp((-100-v)/27,0,1)):a
}
function metres(p){return {x:coord(0,p.x,p.z),z:coord(1,p.z,p.x)}}
function findAxis(m,v){
 let i=m?-4:-1
 while(i<(m?4:13)&&station(m,i+1)<v)i++
 return (i+(v-station(m,i))/(station(m,i+1)-station(m,i)))*88
}
function fromMetres(p){
 let x=findAxis(0,p.x),z=p.x< -96?p.z:findAxis(1,p.z)
 for(let j=0;j<8;j++){
  let a=coord(0,x,z),b=coord(1,z,x)
  if(Math.abs(a-p.x)+Math.abs(b-p.z)<.00001)break
  let ax=(coord(0,x+.001,z)-a)*1000,bx=(coord(1,z,x+.001)-b)*1000,
      az=(coord(0,x,z+.001)-a)*1000,bz=(coord(1,z+.001,x)-b)*1000,k=ax*bz-az*bx
  x+=((p.x-a)*bz-(p.z-b)*az)/k;z+=((p.z-b)*ax-(p.x-a)*bx)/k
 }
 return {x,z}
}
function poseM(p){
 if(Number.isFinite(p.s)&&(p.dir||p.kind))return articulatedM(p)
 let a=metres(p)
 if(Math.abs(sin(2*p.yaw))<.0001)return {...a,yaw:p.yaw}
 let b=metres(world(p,0,.12)),c=metres(world(p,0,-.12))
 return {...a,yaw:Math.atan2(b.x-c.x,b.z-c.z)}
}
function placement(v){
 let p=poseM({x:v[0],z:v[2],yaw:v[3]})
 return [p.x,v[1],p.z,p.yaw]
}
function projectBatch(b){
 // Coarse CPU geometry survives GPU eviction. A return visit must never transform it twice.
 if(b.surveyMetres)return b
 b.surveyMetres=true
 const a=b.p
 for(let n=0;n<a.length;n+=3){
  let x=a[n],z=a[n+2]
  a[n]=coord(0,x,z);a[n+2]=coord(1,z,x)
 }
 return b
}
function inCarM(p,tr){
 let a=local(tr,p),r=poseM(tr)
 return {...world(r,a.x,a.z),yaw:p.yaw+r.yaw-tr.yaw}
}
function projectedCamera(cam,tr){
 if(aboard()&&!crossing)return inCarM(cam,tr)
 if(mode==='local'&&riding)return inCarM(cam,riding)
 return {...metres(cam),yaw:cam.yaw}
}
// Approximate inverse for lighting only. Edge shade follows the measured blocks.
function shadeAxis(m){
 let v=m?'location.z':'location.x',s=''
 for(let j=m?-4:-1;j<(m?4:13);j++){
  let x=station(m,j),y=station(m,j+1)
  s+='('+v+'<'+y.toFixed(3)+'?('+v+' - '+x.toFixed(3)+')*'+(88/(y-x)).toFixed(6)+':'
 }
 return s+v+')'.repeat(m?8:14)
}
