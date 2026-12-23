// Public, browser-only corridor explorer. Coordinates are meters from Maple & Hawthorne.
// The streets and point data come from the same source files as the film.
const background = "var(--paper)", ink = "var(--ink)", alertColor = "var(--alert)";
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const sum = rows => rows.reduce((a,b) => a + b, 0);
const src = (text, url) => '<a href="' + url + '">' + text + '</a>';
const arrows = {
  prev: "M15 5l-7 7 7 7", next: "M9 5l7 7-7 7", plus: "M4 12h16 M12 4v16", minus: "M4 12h16",
  fit: "M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6",
  share: "M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-2 2 M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l2-2"
};
const icon = id => '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="'+arrows[id]+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconButton = (action, label) => '<button type="button" data-act="'+action+'" title="'+label+'" aria-label="'+label+'">'+icon(action)+'</button>';
const routePath = lines => lines.map(line => "M"+line.join("L")).join("");
const maDot = color => '<span class="ma-dot" style="--accent:'+color+'" aria-hidden="true"></span>';

function layersFor(A, t, year) {
  const week = t('Weekday','Entre semana'), weekend=t('Weekend','Fin de semana')
  const count = totals => year ? totals[year-2016] : sum(totals)
  const campuses=A.schools.map(([n,x,y],idx)=>[n,x,y,idx===2?t('Two schools on the 5555 Maple campus.','Dos escuelas en el plantel de 5555 Maple.'):t('Dallas ISD elementary school.','Escuela primaria de Dallas ISD.')])
  const places = t('Places','Lugares'), geographic=t('Approximate location','Ubicación aproximada')
  const pin=(n,x,y,detail)=>({n,x,y,detail})
  const methods=t('Dallas Urbanists project inventory','Inventario de Dallas Urbanists')
  const gtfs=src('DART GTFS','https://www.dart.org/about/about-dart/fixed-route-schedule')
  const osm=src('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright')
  const parkTypes={surface:t('Surface lots','Lotes al aire libre'),garage:t('Garages','Edificios'),covered:t('Carports / sheds','Cocheras'),unknown:t('Unspecified','Sin clasificar')}
  const base={
    crossings:{
      label:t('Crossings','Cruces'),color:'var(--map-muted)', file:'crossings',
      description:t('We added the pedestrian and bicycle counts at 12 unprotected locations. The city counted Clara on a weekend and the other 11 on weekdays. The sum of 1,709 mixes count days. The same person may cross more than once. Locations are approximate.','Sumamos los cruces a pie y en bicicleta en 12 puntos sin protección. La ciudad contó los de Clara en fin de semana y los otros 11 entre semana. La suma de 1,709 combina distintos días. Una misma persona puede cruzar varias veces. Las ubicaciones son aproximadas.'),
      source:src(t('City of Dallas, July 2024 open house, board 1','Ciudad de Dallas, reunión de julio de 2024, panel 1'),'https://dallascityhall.com/departments/transportation/Documents/Meeting%20presentations/Maple_Oak-Lawn-to-Mockingbird_Open-House-Boards_073124.pdf#page=2'),
      features:A.cross.map(([n,c,x,y],i)=>({...pin(n,x,y,
        `${i===4?'* '+weekend:week} · ${t('On foot or by bike','A pie o en bicicleta')} · ${Math.round(1000*c/1709)/10}% ${t('of all 12 counts','de la suma de los 12 conteos')}`),
        value:c+(i===4?'*':''), title:`${c} ${t('crossings','cruces')} · ${n}`
      })),
      table:[[t('Location','Punto'),t('Day','Día'),t('Count','Conteo')],...A.cross.map(([name,c],i)=>[name,i===4?weekend:week,c])]
    },
    crashes:{
      label:t('Crashes','Choques'),color:alertColor,file:'crashes',
      description:t('We grouped 746 reported nonfatal crashes from Part One by the nearest of four sections of Maple. The records run from January 2016 through November 3, 2026. The sections have different lengths, and their counts do not measure individual risk. We excluded fatal crashes and kept the film’s separate fatality review out of these totals.','Agrupamos 746 choques registrados sin víctimas mortales de la primera parte según el tramo más cercano de Maple. Los registros abarcan de enero de 2016 al 3 de noviembre de 2026. Los tramos son de distinta longitud y los conteos no miden el riesgo individual. Excluimos los choques mortales, que analizamos por separado en el documental.'),
      source:'TxDOT CRIS · Dallas Urbanists · '+t('Part One map, revision 02','Mapa de la primera parte, revisión 02'),
      features:A.crashes.map(([n,x,y,counts])=>({...pin(n,x,y,`${count(counts)} ${t('nonfatal crashes','choques sin víctimas mortales')} · ${year||'2016–2026'}${year===2026||!year?t(' (through Nov 3)',' (hasta el 3 de nov.)'):''}`),value:count(counts)})),
      table:[[t('Section','Tramo'),t('Nonfatal crashes','Choques sin víctimas mortales')],...A.crashes.map(([n,,,totals])=>[n,count(totals)]),['Total',sum(A.crashes.map(([,,,v])=>count(v)))]]
    },
    schools:{
      label:t('Schools','Escuelas'),color:'var(--blue)',file:'places',
      description:t('Four schools share three campuses in this view. In the film’s school pickup example, Obadiah Knight and Onésimo Hernández share the 5555 Maple campus. The markers show general locations, not entrances or pickup routes.','Mostramos cuatro escuelas en tres planteles. En el ejemplo de la hora de salida del documental, Obadiah Knight y Onésimo Hernández comparten el plantel de 5555 Maple. Los puntos representan ubicaciones aproximadas y no indican accesos ni rutas de recogida.'),
      source:`Dallas ISD · ${src('Onésimo Hernández','https://hernandez.dallasisd.org/')} · ${src('Obadiah Knight','https://knight.dallasisd.org/')}`,
      features:campuses.map(v=>pin(...v)),
      table:[[t('Campus','Plantel'),t('Schools','Escuelas')],...campuses.map(([n],i)=>[n,i===2?2:1])]
    },
    transit:{
      label:t('Transit','Transporte'),color:'var(--map-transit)',file:'places',
      description:t('Gold lines trace selected outbound bus trips, with routes 1 and 23 highlighted. Green and orange mark DART light rail, and navy marks the Trinity Railway Express. We show portions of routes from the December 3–20, 2026 schedule. Line width carries no information about frequency.','Las líneas doradas trazan recorridos de autobús en un solo sentido y destacan las rutas 1 y 23. El verde y el naranja indican el tren ligero de DART y el azul marino el Trinity Railway Express. Mostramos tramos del horario del 3 al 20 de diciembre de 2026. El grosor de la línea no representa la frecuencia.'),
      source:gtfs+' · V772-218-220-20261203',
      features:A.stations.map(([n,x,y],idx)=>pin(n,x,y,idx===3?'Trinity Railway Express':t('DART · Green and Orange lines','DART · Líneas Verde y Naranja'))),
      table:[[t('Station','Estación'),t('System','Sistema')],...A.stations.map(([n],i)=>[n,i===3?'TRE':'DART']),[t('Bus routes','Rutas de autobús'),Object.keys(A.buses).join(', ')]]
    },
    walk:{
      label:t('15-min walk','A 15 min a pie'),color:'var(--map-connector)',
      description:t('We traced a 15-minute walk from the park corner at Maple and Hawthorne. Both estimates place more than 17,000 residents within reach. We used the boundary of the saved December 14 run, which estimated 17,371 using a 2020 grid. The earlier estimate was 17,452. Sidewalk conditions, crossing delays and walking speeds vary.','Trazamos una caminata de 15 minutos desde la esquina del parque en Maple y Hawthorne. Ambas estimaciones sitúan a más de 17,000 residentes dentro de esa zona. Usamos el límite del análisis del 14 de diciembre, que estimó 17,371 residentes con datos de 2020. La estimación anterior fue de 17,452. Varían el estado de las banquetas, las esperas para cruzar y el ritmo de cada persona.'),
      source:src('HorizonMapper','https://horizonmapper.com/app')+' · '+t('Dec 14, 2026','14 dic 2026'),
      features:[pin('Maple Ave × Hawthorne Ave',...A.start,t('15 minutes on foot from the east corner by Maria Luna Park.','15 minutos a pie desde la esquina este junto al parque Maria Luna.'))]
    },
    shops:{
      label:t('Businesses','Negocios'),color:'var(--map-business)',file:'places',
      description:t('Our November 18, 2026 inventory marked 87 businesses as verified along the corridor. This snapshot includes offices and businesses with limited public access. Multiple tenants may share a pin. Choose a name to isolate it on the map. Check current hours before visiting.','En nuestro inventario del 18 de noviembre de 2026 marcamos 87 negocios verificados en la avenida. La lista incluye oficinas y negocios con acceso limitado al público. Varios locales pueden compartir un punto. Elige un nombre para ubicarlo. Consulta el horario actual antes de ir.'),
      source:methods+' · '+t('Nov 18, 2026','18 nov 2026'),
      features:A.shops.map(p=>pin(...p)),
      table:[[t('Business','Negocio'),t('Address','Dirección')],...A.shops.map(([n,,,address])=>[n,address])]
    },
    housing:{
      label:t('Housing','Vivienda'),color:'var(--map-housing)',file:'places',
      description:t('We selected four examples of housing near Hawthorne, including condominiums and townhouses. Map points show each development’s approximate location. This sample cannot tell us how many homes are occupied.','Elegimos cuatro ejemplos de vivienda cerca de Hawthorne, entre ellos condominios y casas adosadas. Los puntos indican la ubicación aproximada de cada conjunto. Esta muestra no permite saber cuántas viviendas están ocupadas.'),
      source:`${methods} · ${osm}`,
      features:A.housing.map(([n,x,y])=>pin(n,x,y,geographic)),
      table:[[places],...A.housing.map(([n])=>[n])]
    },
    parking:{
      label:t('Parking','Estacionar'),color:'var(--map-parking)',file:'parking',
      description:t('We mapped 69 parking features, including surface lots, garages and covered spaces. Each dot marks a feature, regardless of the number of stalls. The inventory is incomplete and does not establish whether the public can park there.','Identificamos 69 elementos de estacionamiento, entre ellos lotes al aire libre, edificios y cocheras. Cada punto indica un elemento sin importar el número de cajones. El inventario es parcial y no indica si hay acceso público.'),
      source:`${methods} · ${osm} · ${t('Nov 2026','nov 2026')}`,
      features:A.parking.map(([k,rings],i)=>{
        const r=rings[0]
        return pin(`${parkTypes[k]} · ${i+1}`,sum(r.map(p=>p[0]))/r.length,sum(r.map(p=>p[1]))/r.length,geographic)
      }),
      table:[[t('Type','Tipo'),t('Mapped','En el mapa')],...Object.entries(parkTypes).map(([k,label])=>[label,A.parking.filter(([key])=>key===k).length])]
    }
  }
  return base
}

export async function mount(root,es=false) {
  const t=(en,espanol)=>es?espanol:en
  root.classList.add("maple-atlas")
  root.setAttribute("role","status")
  root.textContent=t("Loading the map…","Cargando el mapa…")
  let A
  try{
    const response=await fetch('/maple/data/map.json')
    if (!response.ok) throw Error(response.status)
    A=await response.json()
  }catch{
    root.innerHTML=t('The map could not load.','No se pudo cargar el mapa.')+' '+src(t('Download crossing counts (CSV)','Descargar los conteos de cruces (CSV)'),'/maple/data/map-crossings.csv')
    const retry=document.createElement('button')
    retry.textContent=t('Retry','Reintentar')
    retry.onclick=()=>mount(root,es)
    root.append(' ',retry)
    return
  }
  root.removeAttribute('role')
  const params=new URL(location.href).searchParams
  let year=clamp(Math.floor(Number(params.get('year'))||0),0,2026)
  if(year<2016)year=0
  let layers=layersFor(A,t,year)
  const keys=Object.keys(layers)
  const list=(params.get('layers')||'crossings').split(',').filter(key=>keys.includes(key))
  const active=new Set(list.length?list:params.get('layers')==='none'?[]:['crossings'])
  if(active.has('crashes')&&active.has('crossings'))active.delete(list.lastIndexOf('crashes')>list.lastIndexOf('crossings')?'crossings':'crashes')
  function addBase(){
    layers.base={label:'Maple Avenue',features:[{n:'Maple Ave · Dallas',x:0,y:0,detail:t('Choose a layer above to explore the corridor.','Elige una capa arriba para explorar la avenida.')}]}
  }
  addBase()
  let focus=Array.from(active).at(-1)||'base'
  let selected=clamp(Math.floor(Number(params.get('point')??(focus==='crossings'?3:0)))||0,0,layers[focus].features.length-1)
  let zoom=1,panX=0,panY=0,drag=null,view=null,frame=0,moved=false
  const $=query=>root.querySelector(query)
  const copyTitle=t('Copy map link','Copiar enlace al mapa')
  const selectTitle=t('Select a map feature','Elige un punto en el mapa')
  const hints=t('Zoom in with +, then drag or use arrow keys. Home fits the corridor.','Acerca con + y arrastra o usa las flechas. Inicio muestra todo el corredor.')
  const guide=[
    [t('Choose layers','Elige capas'),t('Turn on schools or transit to see what lies near the crossings.','Activa Escuelas o Transporte para ver qué hay cerca de los cruces.')],
    [t('Inspect a point','Explora un punto'),t('Tap a dot or choose a location below the map to see its details.','Toca un punto o elige un lugar bajo el mapa para ver los detalles.')],
    [t('Check the counts','Revisa los datos'),t('Compare the count days and download the tables below.','Compara los días de conteo y descarga las tablas más abajo.')]
  ]
  const overview={
    crossings:t('1,709 crossings at 12 sites · *Clara was counted on a weekend','1,709 cruces en 12 puntos · *Clara se contó en fin de semana'),
    schools:t('4 schools on 3 campuses','4 escuelas en 3 planteles'),
    transit:t('13 bus routes and 4 stations · December 2026','13 rutas y 4 estaciones · diciembre de 2026'),
    walk:t('Over 17,000 residents within a modeled 15-minute walk','Más de 17,000 residentes a 15 minutos a pie según el modelo'),
    shops:t('87 verified businesses · November 2026','87 negocios verificados · noviembre de 2026'),
    parking:t('69 parking features · Dots mark facilities, not individual spaces','69 puntos de estacionamiento · Cada punto representa una instalación'),
    housing:t('4 examples of housing near Hawthorne','4 ejemplos de vivienda cerca de Hawthorne'),
    base:t('Maple Avenue · Oak Lawn to Mockingbird','Maple Avenue · De Oak Lawn a Mockingbird')
  }
  root.innerHTML=`
    <ol class="guide">${guide.map(([a,b])=>`<li><strong>${a}</strong>${b}</li>`).join('')}</ol>
    <div class="ma-menu" role="group" aria-label="${t('Map layers','Capas del mapa')}">${keys.map(key=>`<button type="button" data-layer="${key}">${maDot(layers[key].color)}${layers[key].label}</button>`).join('')}</div>
    <figure class="ma-card">
      <div class="ma-overview"><b aria-live="polite"></b><label hidden>${t('Year','Año')} <select data-year><option value="0">2016–2026</option>${Array.from({length:11},(_,i)=>`<option value="${2016+i}">${2016+i}</option>`).join('')}</select></label><button type="button" data-act="reset">${t('Reset map','Restablecer')}</button></div>
      <div class="ma-viewport">
        <svg class="ma-drawing" role="img" tabindex="0" aria-label="${t('Maple Avenue from Oak Lawn to Mockingbird.','Maple Avenue desde Oak Lawn hasta Mockingbird.')} ${hints}"></svg>
        <div class="ma-zooms">${iconButton("minus",t('Zoom out','Alejar'))}${iconButton("plus",t('Zoom in','Acercar'))}${iconButton("fit",t('Fit entire corridor','Ver todo el corredor'))}</div>
        <div class="ma-locator"><span><i class="ma-sample"></i>Maple Ave</span><i class="ma-scale"></i></div>
      </div>
      <figcaption class="ma-caption">
        <div class="ma-active" aria-live="polite"></div>
        <div class="ma-select">${iconButton('prev',t('Previous point','Punto anterior'))}<select aria-label="${selectTitle}"></select>${iconButton('next',t('Next point','Punto siguiente'))}</div>
      </figcaption>
    </figure>
    <div class="ma-tools"><p>${hints}</p><button type="button" data-act="share" aria-live="polite">${icon('share')}<span>${copyTitle}</span></button></div>
    <div class="ma-notes"></div>
    <p class="ma-attribution">${t('Street geometry','Trazado de calles')} · ${src('City of Dallas GIS','https://egis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer')} · ${src('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright')} · ${src('ODbL','https://opendatacommons.org/licenses/odbl/1-0/')} · Dallas Urbanists 2026</p>`
  const svg=$('.ma-drawing')
  const basePaths=Object.fromEntries(['roads','major','parks','maple','w15','Orange','Green','TRE'].map(key=>[key,routePath(A[key])]))
  const downloadNames={places:t('Places','Lugares'),crossings:t('Crossings','Cruces'),crashes:t('Nonfatal crashes','Choques sin víctimas mortales'),parking:t('Parking','Estacionamiento')}
  function url(){
    const u=new URL(location.href)
    u.searchParams.set('layers',active.size?[...active].filter(k=>k!==focus).concat(focus).join(','):'none')
    u.searchParams.set('point',selected)
    if(year && active.has('crashes'))u.searchParams.set('year',year)
    else u.searchParams.delete('year')
    return u
  }
  function update(rebuild=true,persist=true){
    const current=layers[focus].features[selected]
    const crashTotal=sum(A.crashes.map(([,,,counts])=>year?counts[year-2016]:sum(counts)))
    $('.ma-overview b').textContent=focus==='crashes'?`${crashTotal} ${t('nonfatal crashes','choques sin víctimas mortales')}${!year||year===2026?t(' · Through Nov 3, 2026',' · Hasta el 3 de nov. de 2026'):''}`:overview[focus]
    $('.ma-overview label').hidden=focus!=='crashes'
    $('[data-year]').value=year
    $('.ma-active').innerHTML=`<h3>${escape(current.title||current.n)}</h3><p>${escape(current.detail)}</p>`
    const select=$('.ma-select select')
    $('.ma-select').style.display=active.size?'':'none'
    if(rebuild) {
      for (const button of root.querySelectorAll('[data-layer]'))button.setAttribute('aria-pressed',String(active.has(button.dataset.layer)))
      select.innerHTML=[...active].map(k=>`<optgroup label="${layers[k].label}">${layers[k].features.map(({n},i)=>`<option value="${k}:${i}">${escape(n)}</option>`).join('')}</optgroup>`).join('')
      $('.ma-notes').innerHTML=[...active].reverse().map(k=>{
        const {label,color,description,source,table,file}=layers[k]
        const tableHtml=table?`<details name="maple-content"><summary>${t('View data','Ver datos')} · ${label}</summary>
          <div class="ma-scroll" tabindex="0" role="region" aria-label="${label}"><table aria-label="${label}">
          <thead><tr>${table[0].map(x=>`<th scope="col">${escape(x)}</th>`).join('')}</tr></thead>
          <tbody>${table.slice(1).map(row=>`<tr>${row.map(x=>`<td>${escape(x)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table></div></details>`:''
        return `<section class="ma-layer">
          <div><h3>${maDot(color)}${label}</h3>${file?`<a class="ma-download" href="/maple/data/map-${file}.csv" download>${downloadNames[file]} ↓ CSV</a>`:''}</div>
          <div><p>${description}</p><small>${source}</small>${tableHtml}</div>
          </section>`
      }).join('')
    }
    select.value=`${focus}:${selected}`
    for(const button of root.querySelectorAll('[data-act="prev"],[data-act="next"]'))button.disabled=select.options.length<2
    if(persist)history.replaceState(history.state,'',url())
    schedule()
  }
  function draw(){
    frame=0
    const width=svg.clientWidth, height=svg.clientHeight
    if (!width||!height)return
    if(view && view.mobile!==(width<=700)){panX=panY=0;zoom=1}
    const opt={focus,active,selected,layers,zoom,panX,panY,width,height,t}
    view=renderMap(svg,A,basePaths,opt)
    // The projection is in meters. Size the bar from the exact number of feet it represents.
    const pxPerFoot=view.scale*0.3048
    const feet=[5280,2640,1320,660,500,300,200,150,100,75,50,25].find(n=>n*pxPerFoot<=Math.min(120,width*.28))||25
    const miles={5280:'1',2640:'½',1320:'¼',660:'⅛'}
    const scaleBar=$('.ma-scale')
    scaleBar.textContent=miles[feet]?miles[feet]+' mi':feet+t(' ft',' pies')
    scaleBar.style.width=(feet*pxPerFoot)+'px'
    $('[data-act="minus"]').disabled=zoom<=1
    $('[data-act="plus"]').disabled=zoom>=8
    svg.style.touchAction=zoom===1?'pan-y pinch-zoom':'pinch-zoom'
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(draw)
  }
  function constrain(){
    panX=clamp(panX,-(zoom-1)*svg.clientWidth*.5,(zoom-1)*svg.clientWidth*.5)
    panY=clamp(panY,-(zoom-1)*svg.clientHeight*.5,(zoom-1)*svg.clientHeight*.5)
  }
  function centerIfNeeded(force=false){
    if (!view)return
    const {x,y}=layers[focus].features[selected]
    const [u,v]=view.project([x,y])
    const w=svg.clientWidth,h=svg.clientHeight
    if(force || u<30 || u>w-30 || v<48 || v>h-48){
      if(zoom===1)zoom=2
      panX=(w/2-u+panX)*zoom/view.zoom
      panY=(h/2-v+panY)*zoom/view.zoom
      constrain()
    }
  }
  function zoomBy(factor){
    const next=clamp(zoom*factor,1,8)
    const {x,y}=layers[focus].features[selected]
    const [px,py]=view.project([x,y])
    const w=svg.clientWidth,h=svg.clientHeight
    const ratio=next/zoom
    const pivot=zoom===1
    panX=ratio*(panX+(pivot?w/2-px:0))
    panY=ratio*(panY+(pivot?h/2-py:0))
    zoom=next
    constrain()
    schedule()
  }
  function pick(value){
    const [name,i]=value.split(':')
    focus=name
    selected=Number(i)
    centerIfNeeded(zoom>1)
    update(false)
  }
  const select=$('.ma-select select')
  select.onchange=()=>pick(select.value)
  $('.ma-overview').onchange=event=>{
    if(!event.target.hasAttribute('data-year'))return
    year=Number(event.target.value)
    layers=layersFor(A,t,year)
    addBase()
    if(focus!=='crashes'){focus='crashes';selected=0}
    update()
    $('[data-year]').focus({preventScroll:true})
  }
  let resetCopy
  root.addEventListener('click',async event=>{
    const button=event.target.closest('[data-layer],[data-act],[data-feature]')
    if(!button)return
    const {layer,act,feature}=button.dataset
    if(feature){
      if(!moved)pick(feature)
      return
    }
    if(layer){
      if(active.has(layer)){
        active.delete(layer)
        if(focus===layer){focus=[...active].at(-1)||'base';selected=focus==='crossings'?3:0}
      }else{
        if(layer==='crashes')active.delete('crossings')
        if(layer==='crossings')active.delete('crashes')
        active.add(layer)
        focus=layer;selected=layer==='crossings'?3:0
      }
      zoom=1;panX=panY=0
      update()
      return
    }
    if(act==='reset'){
      active.clear();active.add('crossings')
      focus='crossings';selected=3
      zoom=1;panX=panY=0;year=0
      layers=layersFor(A,t,0)
      addBase()
      update()
      return
    }
    if(act==='share'){
      try{
        await navigator.clipboard.writeText(url().toString())
        button.querySelector('span').textContent=t('Map link copied','Enlace copiado')
        clearTimeout(resetCopy)
        resetCopy=setTimeout(()=>button.querySelector('span').textContent=copyTitle,2200)
      }catch{window.prompt(copyTitle,url().toString())}
    }
    if(act==='plus'||act==='minus')zoomBy(act==='plus'?1.6:1/1.6)
    if(act==='fit'){zoom=1;panX=panY=0;schedule()}
    if(act==='prev'||act==='next'){
      const n=select.options.length
      pick(select.options[(select.selectedIndex+(act==='prev'?-1:1)+n)%n].value)
    }
  })
  svg.addEventListener('keydown',event=>{
    const dirs={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}
    if(dirs[event.key]){
      if(zoom===1)zoomBy(1.6)
      const [x,y]=dirs[event.key]
      panX+=64*x;panY+=64*y;constrain();schedule()
    }else if(['+','=','-','_'].includes(event.key))zoomBy(['+','='].includes(event.key)?1.6:1/1.6)
    else if(event.key==='Home'){zoom=1;panX=panY=0;schedule()}
    else return
    event.preventDefault()
  })
  svg.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    moved=false
    drag={x:e.clientX,y:e.clientY,px:panX,py:panY,id:e.pointerId}
  }
  svg.onpointermove=e=>{
    if(!drag || e.pointerId!==drag.id||zoom===1)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    if(!moved && Math.hypot(x,y)<5)return
    if(!moved)svg.setPointerCapture(e.pointerId)
    moved=true
    panX=drag.px+x;panY=drag.py+y;constrain();schedule()
  }
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=()=>{drag=null}
  const resize=new ResizeObserver(()=>{if(!root.isConnected)resize.disconnect();else{constrain();schedule()}})
  resize.observe(svg)
  update(true,false)
}

function renderMap(svg,A,base,{focus,active,selected,layers,zoom,panX,panY,width:w,height:h,t}) {
  const mobile=w<=700
  const theta=(mobile?48.65:138.65)*Math.PI/180
  const c=Math.cos(theta),s=Math.sin(theta)
  const ext=active.has('transit')||active.has('walk')
  const vOrigin=ext?-180:-50
  const scale=Math.min((mobile?h-144:w*.855)/3890, (mobile?w-40:h-60)/(ext?2510:1730))*zoom
  const a=c*scale,b=s*scale
  const dx=w*.5+panX-(mobile?vOrigin:641)*scale
  const dy=h*.5+panY+(mobile?641:-vOrigin)*scale
  const project=([x,y])=>[a*x+b*y+dx,b*x-a*y+dy]
  const path=(d,stroke,width,fill="none",op=1)=>`<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${stroke}" vector-effect="non-scaling-stroke" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`
  const circle=(x,y,r,fill,stroke='var(--white)',width=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const label=(x,y,txt,size,color,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${color}" dominant-baseline="central" text-anchor="middle" ${extra}>${escape(txt)}</text>`
  const lineScale=Math.min(1.3,Math.max(.72,Math.max(w,h)/1200)*Math.sqrt(zoom))
  const roadSize=lineScale*1.5
  let art=`<g transform="matrix(${a} ${b} ${b} ${-a} ${dx} ${dy})">`
  art+=path(base.parks,'none',0,'var(--map-park)')
  art+=path(base.roads,'var(--map-local)',roadSize)+path(base.major,'var(--map-major)',roadSize*1.9)
  if(active.has('walk'))art+=path(base.w15,'var(--map-connector)',2,'var(--map-walk-area)')
  if(active.has('parking'))art+=path(routePath(A.parking.map(v=>v[1][0])),'var(--map-parking)',1,'var(--map-parking-area)')
  if(active.has('transit')){
    for(const [key,points] of Object.entries(A.buses)){
      if(key==='1'||key==='23')continue
      art+=path(routePath([points]),'var(--map-path)',3.5,'none',.54)
    }
    art+=path(base.Green,ink,11)+path(base.Green,'var(--map-transit-green)',9)+path(base.Orange,'var(--map-transit-orange)',3.5)+path(base.TRE,'var(--map-transit)',5)
    for(const k of ['1','23']){
      const d=routePath([A.buses[k]])
      art+=path(d,'var(--map-path-edge)',5)+path(d,'var(--map-path-active)',3)
    }
  }
  const chosen=layers[focus].features[selected]
  if(active.has("crashes")) {
    A.crashes.forEach(([,,,totals,coords],i)=>{
      const selectedCrash=focus==='crashes'&&i===selected
      art+=path(routePath([coords]), alertColor, (selectedCrash?30:19)*lineScale,'none',selectedCrash?.50:.24)
    })
  }
  art+=path(base.maple,ink,13*lineScale)+path(base.maple,'var(--gold)',8*lineScale)+'</g>'
  const cx=w-37,cy=49
  const [nx,ny]=project(A.north)
  const northAngle=Math.atan2(nx-dx,dy-ny)*180/Math.PI
  const compass=`<g transform="translate(${cx} ${cy})">${circle(0,0,22,background,ink,1.5)}<path d="M0 -17 L7 10 L0 5 L-7 10Z" fill="${ink}" transform="rotate(${northAngle})"/>${label(0,-31,'N',14,ink,`stroke="${background}" stroke-width="3" paint-order="stroke"`)}</g>`
  const taken=[[0,0,155,68],[w-74,0,w,76],[0,h-47,225,h]]
  const overlap=(box,items=taken)=>items.some(other=>other[0]<box[2]+4&&other[2]>box[0]-4&&other[1]<box[3]+4&&other[3]>box[1]-4)
  const inside=([x,y,r,bottom],p=6)=>x>=p&&y>=p&&r<w-p&&bottom<h-p
  const markers=[]
  const keyOrder=active.size?[...active].filter(k=>k!==focus).concat(focus):[]
  for(const key of keyOrder) {
    layers[key].features.forEach((item,i)=>{
      const [x,y]=project([item.x,item.y])
      if(x<-20||x>w+20||y<-20||y>h+20)return
      const selected=item===chosen
      const color=key==='crossings'&&selected?(active.has('crashes')?ink:alertColor):layers[key].color
      const rad=selected?7.8:key==='transit'||key==='schools'?6.8:key==='shops'||key==='parking'?4.6:5.4
      markers.push({key,i,item,x,y,color,selected,rad})
      taken.push([x-rad,y-rad,x+rad,y+rad])
    })
  }
  let tags='',pins=''
  const order=markers.sort((a,b)=>Number(b.selected)-Number(a.selected)||Number(b.key===focus)-Number(a.key===focus))
  const ctx=measureCanvas()
  for(const m of order){
    const {key,i,item,x,y,color,selected,rad}=m
    const attrs=`data-feature="${key}:${i}"`
    const title=`<title>${escape(item.title||item.n)} · ${escape(item.detail)}</title>`
    let dots=selected?circle(x,y,16,'var(--map-selection)',color,2.2):''
    dots+=circle(x,y,rad,color)+circle(x,y,Math.max(11,rad),'transparent','none',0)
    pins=`<g ${attrs}>${title}${dots}</g>`+pins
    if(key!==focus)continue
    if(['parking','shops'].includes(key)&&!selected)continue
    let text=String(item.value??item.n)
    if(key==='transit')text=['Inwood','Parkland','Market Center','Medical / Market'][i]
    if(key==='schools')text=['Medrano','Maple Lawn','Hernández + Knight'][i]
    if(key==='walk')text='15 min'
    if(key==='shops')text=text.replace(' Mexican Restaurant','').replace(' Laundry & Dry Cleaners',' Cleaners')
    const numbers=item.value!==undefined
    const size=numbers?(mobile?15:clamp(w/47,15,24))+(selected?3:0):mobile?13:15
    const spacing=mobile?8:11
    ctx.font=`700 ${size}px "Segoe UI",Arial,sans-serif`
    const cutoff=mobile?Math.max(55,Math.min(165,w*.36-16)):230
    if(ctx.measureText(text).width>cutoff){
      while(text.length>1&&ctx.measureText(text+'…').width>cutoff)text=text.slice(0,-1)
      text+='…'
    }
    const tw=Math.ceil(ctx.measureText(text).width+spacing*2),th=Math.ceil(size+spacing)
    const side=i%2===0?-1:1
    let target
    const reach=numbers?(mobile?Math.min(w*.226,90):Math.min(h*.17,99)):mobile?tw/2+29:49
    const tryLabel=(u,v)=>{
      const tx=clamp(Math.round(u),tw/2+9,w-tw/2-9)
      const ty=clamp(Math.round(v),th/2+9,h-th/2-9)
      const box=[tx-tw/2,ty-th/2,tx+tw/2,ty+th/2]
      if(!inside(box)||overlap(box))return
      target=[tx,ty];taken.push(box)
    }
    for(const k of [1,-1,1.65,-1.65,.65,-.65]){
      for(const shift of [0,17,-17,35,-35,58,-58,88,-88]){
        if(!target)tryLabel(x+(mobile?reach*side*k:shift),y+(mobile?shift:reach*side*k))
      }
    }
    if(!target)continue
    const [tx,ty]=target
    const d=`M${x} ${y} L${tx} ${ty}`
    const bg=key==='crossings'||key==='crashes'?color:ink
    tags+=`<g ${attrs}>${title}${path(d,'var(--white)',4.8)}${path(d,bg,1.8)}<rect x="${tx-tw/2}" y="${ty-th/2}" width="${tw}" height="${th}" rx="2.5" fill="${bg}"/>${label(tx,ty-1,text,size,'var(--white)')}</g>`
  }
  let streets=''
  // Place names along the actual street, choosing the visible portion closest to Maple.
  const placeStreet=(name,lines,priority)=>{
    const font=mobile?12:clamp(w/62,13,20)
    ctx.font=`700 ${font}px "Segoe UI",Arial,sans-serif`
    const width=ctx.measureText(name).width+5
    const options=[]
    for(const line of lines){
      const pts=line.map(project)
      for(let i=1;i<pts.length;i++){
        const [x0,y0]=pts[i-1],[x1,y1]=pts[i]
        const len=Math.hypot(x1-x0,y1-y0)
        if(len<3)continue
        for(let d=0;d<=len;d+=12){
          const x=x0+(x1-x0)*d/len,y=y0+(y1-y0)*d/len
          if(x<5||x>w-5||y<5||y>h-5)continue
          let angle=Math.atan2(y1-y0,x1-x0)
          if(Math.abs(angle)>Math.PI*.5)angle+=Math.PI
          const cw=Math.abs(Math.cos(angle)),sw=Math.abs(Math.sin(angle))
          const rw=(width*cw+font*sw)/2+2,rh=(width*sw+font*cw)/2+2
          const box=[x-rw,y-rh,x+rw,y+rh]
          if(!inside(box)||overlap(box))continue
          // Keep street labels away from Maple's yellow stroke.
          const off=mobile?x-dx:y-dy
          if(Math.abs(off+45*scale)<Math.min(60*scale+font+6,mobile?rw:rh)+12)continue
          const rank=Math.abs(Math.abs(off)-(priority<2?w*.12:88))+.25*Math.abs((mobile?y:x)-(mobile?h:w)*.5)+Math.min(6,120/len)
          options.push({x,y,angle,box,rank})
        }
      }
    }
    const chosen=options.sort((i,j)=>i.rank-j.rank)[0]
    if(!chosen)return
    const {x,y,angle,box}=chosen
    taken.push(box)
    streets+=label(0,0,name,font,'var(--white)',`transform="translate(${x} ${y}) rotate(${angle*180/Math.PI})" stroke="${ink}" stroke-width="${font*.245}" paint-order="stroke" stroke-linejoin="round"`)
  }
  Object.entries(A.names).slice(0,zoom>1.5?12:mobile?5:6).forEach(([n,lines],i)=>placeStreet(n,lines,i))
  svg.innerHTML=art+streets+tags+pins+compass
  return {project,scale,zoom,mobile}
}
function measureCanvas(){
  if(!measureCanvas.ctx)measureCanvas.ctx=document.createElement('canvas').getContext('2d')
  return measureCanvas.ctx
}
