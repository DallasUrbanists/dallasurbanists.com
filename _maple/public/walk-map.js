import {readColors} from './colors.js'
const host=document.querySelector('#walk-widget')
const es=document.documentElement.lang==='es'
const t=(en,sp)=>es?sp:en
const colors=readColors({area:'--walk-boundary',routes:'--walk-highlight',road:'--route-maple',ink:'--ink',white:'--white'})
async function init(){
 const css=document.createElement('link')
 css.rel='stylesheet'
 css.href='/maple/leaflet/leaflet.css'
 document.head.append(css)
 const data=await fetch('/maple/data/walk-map.json').then(r=>r.json())
 await import('./leaflet/leaflet.js')
 await import('./leaflet/leaflet-rotate.js')
 const L=window.L
 const map=L.map('walk-map',{rotate:true,touchRotate:true,rotateControl:false,zoomControl:false,zoomSnap:0.1,scrollWheelZoom:false,minZoom:10,maxZoom:19})
 const satellite=L.tileLayer('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:19,attribution:'USDA, USGS The National Map'})
 const street=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'})
 const by=k=>host.querySelector('[data-act="'+k+'"]')
 function base(sat){
  map.removeLayer(sat?street:satellite)
  map.getPane('tilePane').classList.toggle('walk-aerial',sat)
  by('street').setAttribute('aria-pressed',!sat)
  by('satellite').setAttribute('aria-pressed',sat)
  map.getContainer().classList.toggle('walk-street',!sat)
  map.addLayer(sat?satellite:street)
 }
 const bounds=L.latLngBounds(data.boundary[0])
 function fit(){map.setBearing(0);map.fitBounds(bounds,{padding:[12,12],animate:false})}
 fit()
 base(true)
 const common={interactive:false}
 L.polyline(data.maple,{...common,color:colors.ink,weight:5}).addTo(map)
 L.polyline(data.maple,{...common,color:colors.road,weight:3}).addTo(map)
 const layers={
  boundary:L.polygon(data.boundary,{...common,stroke:false,fillColor:colors.area,fillOpacity:.42}).addTo(map),
  routes:L.polyline(data.routes,{...common,color:colors.routes,weight:1.35,className:'walk-lines'}).addTo(map)
 }
 L.circleMarker(data.start,{...common,radius:6,color:colors.white,weight:2,fillColor:colors.road,fillOpacity:1}).addTo(map)
  .bindTooltip('Maria Luna Park',{permanent:true,direction:'bottom',offset:[0,10],className:'walk-origin'})
 for(const input of host.querySelectorAll('input')){
  input.onchange=()=>input.checked?map.addLayer(layers[input.value]):map.removeLayer(layers[input.value])
  input.onchange()
 }
 by('fit').onclick=fit
 by('street').onclick=()=>base(false)
 by('satellite').onclick=()=>base(true)
 by('in').onclick=()=>map.zoomIn(1)
 by('out').onclick=()=>map.zoomOut(1)
 by('left').onclick=()=>map.setBearing(map.getBearing()-15)
 by('right').onclick=()=>map.setBearing(map.getBearing()+15)
 by('north').onclick=()=>map.setBearing(0)
 map.on('rotate',()=>{
  const angle=Math.round(map.getBearing())
  by('north').querySelector('span').textContent=angle+'°'
  by('north').querySelector('svg').style.transform='rotate('+angle+'deg)'
 })
 const full=host.querySelector('.ch-full'),enter=full.title
 function resize(){
  const active=!!document.fullscreenElement||host.classList.contains('walk-expanded')
  full.title=active?t('Exit fullscreen','Salir de pantalla completa'):enter
  full.setAttribute('aria-label',full.title)
  map.invalidateSize()
 }
 full.onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen()
  if(host.requestFullscreen)try{await host.requestFullscreen();return}catch{}
  host.classList.toggle('walk-expanded');resize()
 }
 document.addEventListener('fullscreenchange',resize)
 host.addEventListener('keydown',e=>{if(e.key==='Escape'){host.classList.remove('walk-expanded');resize()}})
 new ResizeObserver(()=>map.invalidateSize()).observe(map.getContainer())
}
init().catch(error=>{
 console.error(error)
 host.textContent=t('The map could not load. Reload to try again.','No se pudo cargar el mapa. Recarga la página.')
})