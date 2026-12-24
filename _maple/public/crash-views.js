import {readColors} from './colors.js'
// Canvas and MapLibre need resolved colors rather than CSS var() expressions.
const palette=readColors({
  crashFatal:'--crash-fatal',
  crashSerious:'--crash-serious',
  crashMinor:'--crash-minor',
  crashPossible:'--crash-possible',
  crashUninjured:'--crash-uninjured',
  crashUnknown:'--crash-unknown',
  mapLabel:'--map-label',
  white:'--white',
  textStrong:'--text-strong',
  panel:'--panel',
  paper:'--paper',
  rule:'--rule',
  soft:'--soft',
  ruleStrong:'--rule-strong',
  ink:'--ink',
  gold:'--gold',
})
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const colors={K:palette.crashFatal,A:palette.crashSerious,B:palette.crashMinor,C:palette.crashPossible,N:palette.crashUninjured,'99':palette.crashUnknown}
const categories=['K','A','B','C','N','99']
const day=86400000
function drawSurface(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(2,devicePixelRatio||1)
 if(!w||!h)return
 canvas.width=w*scale;canvas.height=h*scale
 const ctx=canvas.getContext('2d')
 ctx.scale(scale,scale)
 return {ctx,w,h}
}
function gestures(canvas,{shift,zoom,choose,hover,leave}){
 const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 let from,dragging=false,span
 const touches=new Map()
 const distance=()=>Math.hypot(...[0,1].map(i=>[...touches.values()][0][i]-[...touches.values()][1][i]))
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  leave()
  const pt=local(e)
  touches.set(e.pointerId,pt)
  canvas.setPointerCapture(e.pointerId)
  if(touches.size===1){from=pt;dragging=false}
  if(touches.size===2){span=distance();dragging=true}
 }
 canvas.onpointermove=e=>{
  const pt=local(e)
  if(!touches.has(e.pointerId)){if(!touches.size&&e.pointerType==='mouse')hover(pt,e);return}
  touches.set(e.pointerId,pt)
  if(touches.size===2){
   const next=distance()
   if(span&&next)zoom(next/span,...[0,1].map(k=>[...touches.values()].reduce((a,b)=>a+b[k]/2,0)))
   span=next
  }else if(touches.size===1){
   const dx=pt[0]-from[0],dy=pt[1]-from[1]
   if(!dragging&&Math.hypot(dx,dy)<5)return
   dragging=true
   shift(dx,dy);from=pt
  }
 }
 canvas.onpointerup=e=>{
  if(!touches.delete(e.pointerId))return
  if(touches.size===1)from=[...touches.values()][0]
  if(!dragging)choose(local(e),e)
  if(!touches.size)dragging=false
 }
 canvas.onpointercancel=()=>{touches.clear();dragging=false;leave()}
 canvas.onpointerleave=leave
 canvas.onwheel=e=>{
  if(!e.ctrlKey&&!e.metaKey){
   // Some mice send Shift + wheel on Y, others translate it to X.
   const delta=e.shiftKey&&Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX
   if(!delta||(!e.shiftKey&&Math.abs(delta)<Math.abs(e.deltaY)))return
   e.preventDefault();leave()
   shift(-delta*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientWidth:1))
   return
  }
  e.preventDefault();leave()
  zoom(Math.exp(-e.deltaY*.006),...local(e))
 }
}
export function severityLegend({one,hide}){
 const items=Array.from(one('.ch-work').querySelectorAll('.ch-legend [data-sev]'),dot=>dot.parentElement)
 const listeners=[]
 let locked=null,emphasis=null
 function emphasize(key){
  emphasis=locked??key
  for(const item of items){
   const sev=item.firstElementChild.dataset.sev
   item.setAttribute('aria-pressed',String(locked===sev))
   item.classList.toggle('is-dimmed',!!emphasis&&emphasis!==sev)
  }
  hide()
  for(const notify of listeners)notify(emphasis)
 }
 for(const item of items){
  const key=item.firstElementChild.dataset.sev
  item.onpointerenter=e=>{if(!item.disabled&&!locked&&e.pointerType==='mouse')emphasize(key)}
  item.onpointerleave=()=>{if(!locked&&emphasis)emphasize(null)}
  item.onclick=()=>{
   locked=locked===key?null:key
   emphasize(null)
   if(item.closest('#crash-time'))one('#ch-timeline').focus({preventScroll:true})
  }
 }
 return {
  subscribe(fn){listeners.push(fn);if(emphasis)fn(emphasis)},
  setAllowed(severities){
   for(const item of items){
    item.disabled=!!severities&&!severities.includes(item.firstElementChild.dataset.sev)
   }
   if(emphasis&&severities&&!severities.includes(emphasis)){
    locked=null
    emphasize(null)
   }
  }
 }
}

export function mapView(api){
 const {one,t,act,open,group,tooltip,hide,short,fmt}=api
const gl=window.maplibregl,container=one('#ch-gl'),markers=one('.ch-markers')
 const overlay=one('.ch-map-overlay')
 const error=one('#ch-tile-error')
 // Chapter 2 endpoints, in MapLibre longitude/latitude order.
 const ends=[[-96.81433347,32.80419939],[-96.84451191,32.82807392]]
 const project=p=>gl.MercatorCoordinate.fromLngLat(p)
 const [a,b]=ends.map(project)
 const bearing=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
 const map=new gl.Map({
  container,style:{version:8,sources:{},layers:[]},center:[-96.82395,32.81256],
  bearing,zoom:13,minZoom:9,maxZoom:19,maxPitch:0,dragRotate:true,
  pitchWithRotate:false,touchPitch:false,attributionControl:false,renderWorldCopies:false
 })
 map.getCanvasContainer().append(markers)
 let current='street',rows=[],frame,fitMode=true
 const satellite={
  version:8,sources:{aerial:{type:'raster',tileSize:256,maxzoom:16,
   tiles:['https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}']}},
  layers:[{id:'aerial',type:'raster',source:'aerial'}]
 }
 let street
 async function streetStyle(){
  const response=await fetch('https://tiles.openfreemap.org/styles/liberty')
  if(!response.ok)throw Error('Map style '+response.status)
  const style=await response.json()
  for(const layer of style.layers){
   const layout=layer.layout
   if(layer.type!=='symbol'||!layout?.['text-field'])continue
   // Some transportation features have no route number. Skip these before
   // evaluating the style's numeric length filter. Longer interstate numbers
   // don't always have a matching shield sprite, so label them as text.
   if(layer.id.includes('shield')&&layer.filter){
    layer.filter=['all',['has','ref_length'],layer.filter]
    if(layer.id==='highway-shield-us-interstate'){
     delete layout['icon-image']
     layout['text-field']=['concat','I-',['get','ref']]
     layer.paint={'text-color':palette.mapLabel,'text-halo-color':palette.white,'text-halo-width':2}
    }
   }
   if(layer.id.startsWith('highway-name-')){
    layer.paint={...layer.paint,'text-color':palette.textStrong,'text-halo-color':palette.panel,'text-halo-width':1.8}
   }
   // Follow road geometry, flipping the text when it would be upside down.
   // Place names, points of interest and route shields face the viewer.
   if(['line','line-center'].includes(layout['symbol-placement'])&&layout['text-rotation-alignment']!=='viewport'){
    layout['text-rotation-alignment']='map'
    layout['text-keep-upright']=true
   }else layout['text-rotation-alignment']='viewport'
  }
  return style
 }
 async function base(key){
  current=key
  error.hidden=true
  for(const name of ['street','satellite']){
   one('[data-act="'+name+'"]').setAttribute('aria-pressed',key===name)
   one('#ch-'+name+'-credit').hidden=key!==name
  }
  try{
   const style=key==='satellite'?satellite:await (street??=streetStyle())
   if(current===key)map.setStyle(style,{diff:false})
  }catch(e){
   if(key==='street')street=null
   if(current===key)error.hidden=false
   console.error(e)
  }
 }
 map.on('error',e=>{if(e.error?.name!=='AbortError'){error.hidden=false;console.warn(e.error)}})
 for(const key of ['street','satellite'])act(key,()=>base(key))
 base('street')
 function fit(angle=map.getBearing()){
  const pts=rows.length?rows.map(r=>r.lngLat):ends
  const rad=-angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad)
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(const pt of pts){
   const {x,y}=project(pt),u=c*x-s*y,v=s*x+c*y
   left=Math.min(left,u);right=Math.max(right,u)
   top=Math.min(top,v);bottom=Math.max(bottom,v)
  }
  const u=(left+right)/2,v=(top+bottom)/2
  const center=new gl.MercatorCoordinate(c*u+s*v,c*v-s*u).toLngLat()
  const inset=overlay.offsetHeight
  const scale=Math.min((container.clientWidth-44)/Math.max(1e-9,right-left),(container.clientHeight-inset-44)/Math.max(1e-9,bottom-top))
  map.jumpTo({center,padding:{bottom:inset},bearing:angle,zoom:clamp(Math.log2(Math.max(1,scale)/512),9,16)})
  fitMode=true
  draw()
 }

 // Approximate Chapter 2 locations from data/map-places.csv. Maria Luna
 // Park uses the neighborhood-data.json film pin (73.4, -20.6) registered
 // to the 87 shop positions shared by map.json and map-places.csv.
 const places=[
  ['Sunshine Cleaners',[-96.816963,32.807185],-1],
  ['Maria Luna Park',[-96.823175,32.812365],-1],
  ['El Rey Del Grill',[-96.824018,32.812176],1],
  ['Avila’s Mexican Restaurant',[-96.825434,32.814251],-1],
  [t('School campus','Campus escolar'),[-96.834749,32.819832],1]
 ].map(([name,point,side])=>{
  const label=document.createElement('button'),line=document.createElement('i')
  label.type='button'
  label.className='ch-place'
  label.style.width='max-content'
  label.textContent=name
  label.title=t('Zoom to ','Acercar a ')+name
  label.onclick=()=>{
   fitMode=false
   map.jumpTo({center:point,zoom:Math.max(16.5,map.getZoom())})
  }
  line.className='ch-leader'
  line.setAttribute('aria-hidden','true')
  map.getCanvasContainer().append(line)
  container.parentElement.append(label)
  return {label,line,point,side}
 })
 const filmToggle=one('[data-act=film-locations]')
 act('film-locations',()=>{
  filmToggle.setAttribute('aria-pressed',String(filmToggle.getAttribute('aria-pressed')!=='true'))
  draw()
 })
 function drawPlaces(width,height,occupied){
  if(filmToggle.getAttribute('aria-pressed')==='false'){
   for(const {label,line} of places)label.hidden=line.hidden=true
   return
  }
  // Position labels in screen space so they stay upright after rotation.
  const crashes=occupied.slice()
  const visible=places.map(place=>({...place,...map.project(place.point)}))
  for(const {x,y,label,line} of visible){
   label.hidden=line.hidden=x<0||x>width||y<0||y>height
   if(!label.hidden)occupied.push({x,y,w:14,h:14})
  }
  for(const {x,y,label,line,side} of visible){
   if(label.hidden)continue
   const w=label.offsetWidth,h=label.offsetHeight
   let best
   for(const dir of [side,-side]){
    for(let dy=height<200||width<480?44:64;dy<height;dy+=width<480?10:22){
     const cy=y+dy*dir
     if(cy<h/2+4||cy>height-h/2-4)continue
     for(const dx of [0,-20,20,-40,40,-60,60,-80,80,-100,100,-120,120,-140,140,-160,160]){
      const cx=clamp(x+dx,w/2+4,width-w/2-4)
      if(occupied.some(p=>Math.abs(p.x-cx)<(p.w+w)/2+4&&Math.abs(p.y-cy)<(p.h+h)/2+4))continue
      const score=dy+Math.abs(cx-x)*.7+(dir===side?0:20)+(Math.abs(cx-x)<30&&occupied.some(p=>p.h>=30&&p.w>60&&Math.abs(p.x-x)<40)?120:0)
      if(!best||score<best.score)best={x:cx,y:cy,w,h,score}
     }
    }
   }
   line.style.left=x+'px'
   line.style.top=y+'px'
   label.hidden=!best
   line.style.width=best?Math.hypot(best.x-x,best.y-y)+'px':'0'
   if(!best){line.style.removeProperty('--pin-offset');continue}
   occupied.push(best)
   // If the pin falls under a crash, move its diamond onto the leader.
   const distance=Math.hypot(best.x-x,best.y-y)
   let offset=0
   while(offset<distance-h/2&&crashes.some(p=>Math.hypot(p.x-x-offset*(best.x-x)/distance,p.y-y-offset*(best.y-y)/distance)<p.w/2+7))offset+=3
   line.style.setProperty('--pin-offset',offset+'px')
   line.style.transform='rotate('+Math.atan2(best.y-y,best.x-x)+'rad)'
   label.style.left=best.x+'px'
   label.style.top=best.y+'px'
  }
 }
 let emphasis=null
 api.legend.subscribe(key=>{emphasis=key;draw()})
 function schedule(){
  hide()
  if(!frame)frame=requestAnimationFrame(()=>{frame=null;draw()})
 }
 function draw(){
  const w=container.clientWidth,h=container.clientHeight
  const clusters=[]
  for(const r of rows){
   const {x,y}=map.project(r.lngLat)
   if(x<0||x>w||y<0||y>h)continue
   let cluster=clusters.find(c=>Math.hypot(c.x-x,c.y-y)<40)
   if(!cluster){cluster={x,y,list:[]};clusters.push(cluster)}
   cluster.list.push(r)
  }
  const fragment=document.createDocumentFragment()
  for(const {x,y,list} of clusters){
   const btn=document.createElement('button'),single=list.length===1
   btn.className='ch-marker'+(single?' is-single':'')
   const matches=emphasis?list.filter(r=>r.sev===emphasis):[]
   const active=matches.length>0
   btn.classList.toggle('is-dimmed',!!emphasis&&!active)
   btn.classList.toggle('is-match',active)
   const summary=active?fmt(matches.length)+' '+api.severity(emphasis)+' · ':''
   const label=single?short(list[0]):summary+fmt(list.length)+t(' crashes. Open list.',' choques. Abrir lista.')
   btn.setAttribute('aria-label',label)
   btn.style.left=clamp(x,16,w-16)+'px';btn.style.top=clamp(y,16,h-16)+'px'
   let total=0
   const stops=categories.flatMap(k=>{
    const n=list.filter(r=>r.sev===k).length
    if(!n)return []
    const p=total;total+=n*100/list.length
    return colors[k]+' '+p+'% '+total+'%'
   })
   btn.style.background=single?colors[list[0].sev]:'conic-gradient('+stops.join(',')+')'
   if(active)btn.style.background=colors[emphasis]
   if(!single)btn.innerHTML='<b>'+(active?matches.length:list.length)+'</b>'
   btn.onclick=()=>{hide();if(single)open(list[0]);else group(active?[...matches,...list.filter(r=>r.sev!==emphasis)]:list,()=>{zoomTo(list)})}
   btn.onmouseenter=e=>tooltip(label,e.clientX,e.clientY)
   btn.onfocus=()=>{const b=btn.getBoundingClientRect();tooltip(label,b.x+b.width/2,b.y)}
   btn.onmouseleave=btn.onblur=hide
   fragment.append(btn)
  }
  drawPlaces(w,h-overlay.offsetHeight,clusters.map(({x,y,list})=>{
   const size=list.length===1?22:38
   return {x:clamp(x,16,w-16),y:clamp(y,16,h-16),w:size,h:size}
  }))
  markers.replaceChildren(fragment)
  one('[data-act="in"]').disabled=map.getZoom()>=map.getMaxZoom()
  one('[data-act="out"]').disabled=map.getZoom()<=map.getMinZoom()
  const degrees=Math.round((360-map.getBearing())%360)%360
  one('[data-act=north] svg').style.transform='rotate('+degrees+'deg)'
  one('[data-act=north] span').textContent=degrees+'°'
 }
function zoomTo(list){
  fitMode=false
  map.jumpTo({center:list[0].lngLat,zoom:Math.min(map.getZoom()+2,map.getMaxZoom())})
 }
 map.on('movestart',e=>{if(e.originalEvent)fitMode=false})
 map.on('move',schedule)
 act('fit',()=>fit(bearing))
 for(const [key,step] of [['in',1],['out',-1]])act(key,()=>{
  fitMode=false
  map.setZoom(map.getZoom()+step)
 })
 for(const [key,change] of [['left',15],['right',-15],['north',0]])act(key,()=>{
  const angle=change?map.getBearing()+change:0
  if(fitMode)fit(angle)
  else map.setBearing(angle)
 })
 const resizeMap=new ResizeObserver(()=>{
  map.resize()
  if(fitMode)fit()
  else schedule()
 })
 resizeMap.observe(container)
 resizeMap.observe(overlay)
 return list=>{
  rows=list.filter(r=>r.coords)
  for(const r of rows)r.lngLat=[r.coords[1],r.coords[0]]

  const missing=list.length-rows.length
  one('#ch-map-count').textContent=fmt(rows.length)+t(' mapped',' con ubicación')+(missing?' · '+missing+t(' without a reliable point',' sin coordenadas fiables'):'')
  fit()
 }
}

export function timelineView(api){
 const {one,t,act,open,group,tooltip,hide,short,fmt,locale}=api
 const canvas=one('#ch-timeline'),slider=one('#ch-zoom')
 const date=(d,options={month:'short',day:'numeric',year:'numeric'})=>new Date(d).toLocaleDateString(locale,{...options,timeZone:'UTC'})
 const iso=ms=>new Date(ms).toISOString().slice(0,10)
 const margin=15
 let all=[],rows=[],points=[],start,end,lo,hi,span,selected=null,cursor=null
 const presets={yr:365*day,mo:30*day,wk:7*day}
 let emphasis=null
 api.legend.subscribe(key=>{emphasis=key;selected=null;draw()})
 const jumpTo=one('#ch-jump')
 let tween=0,goal
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const since2016=Date.UTC(2016,0,1)
 // Exclusive end dates keep the bands aligned with the timeline's UTC scale.
 const studyStart=Date.UTC(2019,0,1),studyEnd=Date.UTC(2023,10,1)
 const studyButton=one('#ch-study-zoom')
 studyButton.title=studyButton.getAttribute('aria-label')
 studyButton.onclick=()=>update(studyEnd-studyStart,studyStart,0)
 const periods=[
  [Date.UTC(2001,0,1),since2016,palette.ink,.26,[t('FARS only','Solo FARS'),'FARS']],
  [studyStart,studyEnd,palette.gold,.46,[
   t('City study · Jan 2019 – Oct 2023','Estudio municipal · ene 2019 – oct 2023'),
   t('City study · 58 months','Estudio de 58 meses'),t('City study','Estudio municipal'),t('Study','Estudio')]]
 ]
 // Leave room for the two long-range labels. Interpolate logarithmically
 // between the same anchors in both directions, down to a one-day view.
 const ticks=[['all',0],['since2016',230],['yr',460],['mo',670],['wk',880]]
 let scale
 function configureScale(){
  scale=ticks.map(([key,pos])=>{
   one('[data-act="'+key+'"]').style.left=pos/10+'%'
   return [pos, presets[key]??(hi-(key==='all'?lo:since2016))]
  })
  scale.push([1000,day])
 }
 function sliderPosition(length){
  const i=scale.findIndex(([,duration])=>duration<=length)
  if(i<=0)return i===0?0:1000
  const [a,long]=scale[i-1],[b,short]=scale[i]
  return a+(b-a)*Math.log(long/length)/Math.log(long/short)
 }
 function sliderSpan(pos){
  const i=scale.findIndex(([x])=>x>=pos)
  if(i===0)return hi-lo
  const [a,long]=scale[i-1],[b,short]=scale[i]
  return long*Math.pow(short/long,(pos-a)/(b-a))
 }
 function stopZoom(){
  cancelAnimationFrame(tween)
  tween=0
  goal=null
 }
 function update(range,center,ratio=.5,animate=true){
  const initialLoad=!span
  stopZoom()
  const target=clamp(range,day,hi-lo)
  const left=clamp(center-target*ratio,lo,hi-target)
  hide()
  selected=null
  function paint(length,offset){
   span=length
   start=clamp(offset,lo,hi-span)
   end=start+span
   draw()
   syncResults(!animate || initialLoad)
  }
  if(!animate||!span||target===span||reduced.matches){paint(target,left);return}
  const initial=span,origin=start,begin=performance.now()
  goal=target
  function frame(now){
   const t=clamp((now-begin)/320,0,1)
   if(t===1){stopZoom();paint(target,left);return}
   // Interpolate the zoom logarithmically. Keep the chosen date anchored
   // as its on-screen position moves toward the requested window.
   const length=initial*Math.pow(target/initial,t*t*(3-2*t))
   const progress=(length-initial)/(target-initial)
   paint(length,origin+(left-origin)*progress)
   tween=requestAnimationFrame(frame)
  }
  tween=requestAnimationFrame(frame)
 }
 function zoom(f,x=canvas.clientWidth/2){
  const fraction=clamp((x-margin)/(canvas.clientWidth-2*margin),0,1)
  update((goal??span)/f,start+span*fraction,fraction)
 }
 let layout
 function dotPitch(width,height){
  if(layout?.span===span&&layout.width===width&&layout.height===height&&layout.data===all)return layout.pitch
  let pitch=17
  for(;pitch>1;pitch-=.5){
   const interval=pitch*span/width
   let first=0,max=0
   for(let i=0;i<all.length;i++){
    while(all[i].at-all[first].at>interval)first++
    max=Math.max(max,i-first+1)
   }
   if(max*pitch<=height-74)break
  }
  layout={data:all,width,height,span,pitch}
  return pitch
 }
 function draw(){
  if(!lo||!canvas.clientWidth)return
  rows=all.filter(r=>r.at>=start&&r.at<end)
  const w=canvas.clientWidth,inner=w-margin*2
  const x=at=>margin+inner*(at-start)/span
  const dateEnd=end-1
  one('#ch-range').textContent=date(start)+' – '+date(dateEnd)
  one('#ch-visible').textContent=fmt(rows.length)+t(' in view · ',' a la vista · ')+fmt(all.length)+t(' filtered',' filtrados')
  for(const [i,[key]] of ticks.entries()){
   const active=Math.abs(span-scale[i][1])<2&&(key!=='since2016'||Math.abs(end-hi)<2)
   one('[data-act="'+key+'"]').setAttribute('aria-pressed',active)
  }
  slider.value=sliderPosition(span)
  slider.setAttribute('aria-valuetext',Math.round(span/day)+t(' days',' días'))
  // The viewport height depends on scale alone. Use the densest interval
  // in the whole selection to size dots once for every window at this scale.
  const height=canvas.closest('.ch-fullscreen')
   ?Math.max(112,canvas.parentElement.clientHeight-one('.ch-time-status').offsetHeight-16)
   :Math.round(162+120*Math.log(span/day)/Math.log((hi-lo)/day))
  const pitch=dotPitch(inner,height)
  const occupied=[]
  points=rows.map(r=>{
   const px=x(r.at)
   let level=occupied.findIndex(v=>px-v>=pitch)
   if(level<0)level=occupied.length
   occupied[level]=px
   return {x:px,level,r}
  })
  canvas.style.height=height+'px'
  const surf=drawSurface(canvas);if(!surf)return
  const g=surf.ctx
  g.font='600 13px "Segoe UI",sans-serif';g.textAlign='left';g.textBaseline='top'
  g.fillStyle=palette.paper;g.fillRect(0,0,w,height)
  const bands=[]
  for(const [from,to,color,opacity,labels] of periods){
   if(from>=end||to<=start)continue
   const left=from<=start?0:x(from),right=to>=end?w:x(to)
   g.globalAlpha=opacity
   g.fillStyle=color
   g.fillRect(left,0,right-left,height)
   g.globalAlpha=1
   bands.push({left,right,labels,from})
  }
  const days=span/day,step=days*(days>1000?54:83)/inner
  const tick=new Date(start);tick.setUTCHours(0,0,0,0)
  let unit,advance
  if(step>160){
   const jump=[1,2,5,10,20].find(v=>v*365>=step)||25
   tick.setUTCFullYear(Math.floor(tick.getUTCFullYear()/jump)*jump,0,1)
   unit={year:'numeric'};advance=()=>tick.setUTCFullYear(tick.getUTCFullYear()+jump)
  }else if(step>17){
   const jump=step<=32?1:step<=90?3:6
   tick.setUTCMonth(Math.floor(tick.getUTCMonth()/jump)*jump,1)
   unit={month:'short',year:'2-digit'};advance=()=>tick.setUTCMonth(tick.getUTCMonth()+jump)
  }else if(step>=1){
   const jump=[1,2,4,7,14,21].find(v=>v>=step)
   unit={month:'short',day:'numeric'};advance=()=>tick.setUTCDate(tick.getUTCDate()+jump)
  }else{
   const jump=[1,2,3,6,12,24].find(v=>v>=step*24)
   unit={hour:'numeric'};advance=()=>tick.setUTCHours(tick.getUTCHours()+jump)
  }
  for(;tick<end;advance()){
   const px=x(tick)
   if(px<margin)continue
   g.fillStyle=palette.rule;g.fillRect(px,0,1,height)
   g.fillStyle=palette.ink
   const name=date(tick,unit)
   if(px+g.measureText(name).width<w-6)g.fillText(name,px+5,9)
  }
  g.save()
  g.font='700 12px "Segoe UI",sans-serif'
  g.textAlign='center'
  g.fillStyle=palette.ink
  let studyVisible=false
  for(const {left,right,labels,from} of bands){
   const label=labels.find(text=>g.measureText(text).width+4<=right-left)
   if(!label)continue
   const mid=(left+right)/2
   if(from===studyStart){
    studyVisible=true
    studyButton.style.left=mid+'px'
    if(studyButton.textContent!==label)studyButton.textContent=label
   }else g.fillText(label,mid,30)
  }
  studyButton.hidden=!studyVisible
  g.restore()
  g.fillStyle=palette.ruleStrong;g.fillRect(0,height-14,w,1)
  for(const pt of points){
   pt.y=height-18-pitch*(pt.level+.5)
   g.globalAlpha=emphasis&&pt.r.sev!==emphasis&&pt.r!==selected ? .22 : 1
   g.fillStyle=colors[pt.r.sev];g.beginPath();g.arc(pt.x,pt.y,pitch*.425,0,Math.PI*2);g.fill()
   if(pt.r===selected){g.strokeStyle=palette.ink;g.lineWidth=2;g.stroke()}
  }
  g.globalAlpha=1
  if(!rows.length){g.textAlign='center';g.fillStyle=palette.soft;g.fillText(t('No matching records in this window','No hay registros en este período'),w/2,height/2)}
  if(cursor!=null&&cursor>=start&&cursor<end){
   g.fillStyle=palette.ink;g.fillRect(x(cursor),0,1,height-16)
  }
  const value=cursor==null?'':iso(cursor)
  if(jumpTo.value!==value)jumpTo.value=value
 }
 function near([x,y],radius=8){
  return points.map(p=>[Math.hypot(p.x-x,p.y-y),p]).filter(([d])=>d<=radius).sort(([d],[e])=>d-e)
 }
 function highlight(p){
  selected=p?.r||null
  if(p){
   const rect=canvas.getBoundingClientRect()
   tooltip(short(p.r),p.x+rect.x,p.y+rect.y)
   canvas.setAttribute('aria-description',short(p.r))
  }else hide()
  canvas.style.cursor=p?'pointer':'grab';draw()
 }
 function selectDate(at,y){
  cursor=at
  if(at<start||at>=end)update(span,at)
  else{stopZoom();selected=null;draw()}
  const rect=canvas.getBoundingClientRect()
  const x=rect.left+margin+(rect.width-2*margin)*(at-start)/span
  tooltip(date(at),x,y??rect.top+rect.height/2)
  canvas.setAttribute('aria-description',date(at))
 }
 gestures(canvas,{
  shift:dx=>update(span,start-span*dx/(canvas.clientWidth-2*margin),0),zoom,
  choose:([px,py],e)=>{
   const hits=near([px,py],e.pointerType==='touch'?14:7)
   if(hits.length){
    hide();const chosen=hits[0][1].r;cursor=chosen.at
    if(e.pointerType==='touch'&&hits.length>1)group(hits.map(([,p])=>p.r),()=>update(7*day,cursor))
    else open(chosen)
   }else selectDate(clamp(start+span*(px-margin)/(canvas.clientWidth-2*margin),start,end-1),e.clientY)
  },hover:p=>{const hit=near(p)[0]?.[1];if(hit?.r!==(selected||undefined))highlight(hit)},
  leave:()=>{hide();if(selected){selected=null;draw()}}
 })
 function jumpDate(dir){
  const anchor=selected?.at??(cursor>=start&&cursor<end?cursor:start+span/2)
  const next=new Date(anchor)
  if(span>=60*day){
   // Use calendar months, clamping Jan 31 and leap days to the last valid day.
   const dateOfMonth=next.getUTCDate()
   next.setUTCMonth(next.getUTCMonth()+dir*(span>presets.yr?12:1),1)
   const last=new Date(Date.UTC(next.getUTCFullYear(),next.getUTCMonth()+1,0))
   next.setUTCDate(Math.min(dateOfMonth,last.getUTCDate()))
  }else next.setUTCDate(next.getUTCDate()+dir*(span>=14*day?7:1))
  cursor=clamp(+next,lo,hi-1)
  update(span,start+(cursor-anchor),0)
  canvas.setAttribute('aria-description',date(cursor))
 }
 canvas.onkeydown=e=>{
  if(e.key==='Enter'&&selected){e.preventDefault();open(selected);return}
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
  e.preventDefault()
  stopZoom()
  const dir=e.key==='ArrowRight'?1:-1
  if(e.shiftKey&&e.key.startsWith('Arrow')){jumpDate(dir);return}
  const eligible=r=>!emphasis||r.sev===emphasis
  const records=emphasis?all.filter(eligible):all
  if(!records.length)return
  let record
  if(e.key==='Home')record=rows.find(eligible)??records[0]
  else if(e.key==='End')record=rows.findLast(eligible)??records.at(-1)
  else if(selected&&eligible(selected))record=records[clamp(records.indexOf(selected)+dir,0,records.length-1)]
  else{
   const at=selected?.at??(cursor>=start&&cursor<end?cursor:dir>0?start:end-1)
   record=dir>0?records.find(r=>r.at>=at):records.findLast(r=>r.at<=at)
  }
  if(!record)return
  cursor=record.at
  if(cursor<start||cursor>=end)update(span,cursor,dir>0?.2:.8)
  highlight(points.find(p=>p.r===record))
 }
 canvas.onblur=hide
 canvas.ondblclick=e=>zoom(2,e.clientX-canvas.getBoundingClientRect().x)
 function focus(){
  if(cursor>=start&&cursor<end)return cursor
  if(span>=hi-lo-1&&rows.length)return rows.at(-1).at
  return start+span/2
 }
 act('since2016',()=>{update(hi-since2016,since2016,0)})
 act('all',()=>{update(hi-lo,lo,0)})
 for(const [key,len] of Object.entries(presets))act(key,()=>{cursor=focus();update(len,Math.floor(cursor/day)*day+(len% (2*day)?day/2:0))})
 jumpTo.onchange=()=>{
  if(!jumpTo.value||!jumpTo.validity.valid)return
  selectDate(Date.parse(jumpTo.value)+day/2)
 }
 const follow=one('#ch-follow')
 let refresh
 function syncResults(immediate=false){
  clearTimeout(refresh)
  const sync=()=>api.filterDates(follow.checked?rows:all)
  if(immediate)sync()
  else if(follow.checked)refresh=setTimeout(sync,90)
 }
 follow.onchange=()=>syncResults(true)
 slider.oninput=()=>{cursor=focus();update(sliderSpan(+slider.value),cursor,.5,false)}
 new ResizeObserver(()=>draw()).observe(canvas.parentElement)
 return (list,from,to,keepWindow)=>{
  stopZoom()
  all=list.slice().sort((a,b)=>a.at-b.at)
  lo=Date.UTC(2001,0,1)
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago'}).format(new Date())
  hi=Math.max(Date.parse(today)+day,api.lastDay)
  configureScale()
  jumpTo.max=iso(hi-1)
  selected=null
  if(keepWindow&&span){hide();draw();syncResults(true);return}
  cursor=all.at(-1)?.at??null
  const a=from?Date.parse(from):lo,b=to?Date.parse(to)+day:hi
  if((from||to)&&b>a)update(b-a,a,0,false)
  else update(hi-since2016,since2016,0,false)
 }
}
