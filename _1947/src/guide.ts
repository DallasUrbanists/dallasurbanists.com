// The visitor lands on the pavement. All destinations work independently of
// the streetcar, including when the player has set a custom hour.
const visits=[
 ['B10','Titche-Goettinger','Main at St. Paul · Seven floors of shopping',953,78.9,.892,.377],
 ['C12','City Hall','Look up the steps on Harwood',1046,24,1.142,.314],
 ['C10','Mercantile National Bank','C opens the rooftop clock view',869,97.91,2.533,.599],
 ['C9','Neiman Marcus','Walk west along the windows on Main',889.7,98.61,PI+1.038,.258],
 ['B8','Wilson Building','Three wings along Ervay',889.84,121.96,-1.337,.519],
 ['B8','Kirby Building','Gothic terra cotta at Main and Akard',684,77.98,.9,.594],
 ['C9','Magnolia Building','G opens a close view of Pegasus',693,-9.8,.736,.665],
 ['C8','Adolphus Hotel','Find the steep roof above Commerce',715,-9.91,-.821,.547],
 ['B1','Criminal Courts','The 1914 building on Main',-45,78.21,-2.6,.364],
 ['B1','County Records','An earlier skyline before the annex',10,114,-1.078,.393],
 ['C1','Old Red Courthouse','Eight conical turrets · No central clock',10,73,-2.069,.296],
 ['A1','501 Elm','Warehouse at Houston and Elm',-11.3,166.29,-.88,.324],
 ['D5','Baker Hotel','The corner at Commerce and Akard',693,9.9,2.29,.565],
 ['D5','Dallas Power & Light','Setback tower on Jackson',803,-97.95,.305,.662],
 ['E5','Southwestern Bell','Telephone offices on South Akard',694,-109,2.131,.691],
 ['E5','Interurban Building','Jackson front · Sheds toward Wood',783,-78,2.219,.384],
 ['D4','Santa Fe No. 1','Offices on Commerce, storage on Jackson',557,9.92,-1.979,.496],
 ['E4','Santa Fe No. 2','Showrooms and wholesale storage',430,-78,2.323,.353],
 ['F4','Santa Fe No. 3','Refrigerated warehouse',429,-166.21,2.273,.376],
 ['F4','Santa Fe No. 4','Six freight bays facing Young',608,-273.84,.796,.342],
 ['B4','Lamar to Poydras','Kahn and Hotel Maurice',280,78.53,.828,.358],
 ['B5','Poydras to Murphy','Long shop row north of Main',383,78.13,.931,.196],
 ['B6','Murphy to Field','Look for the corner at Field',600,78.08,-.635,.197],
 ['B7W','Field to Exchange Place','Republic National Bank',596,78.24,.982,.619],
 ['C4','Lamar to Poydras','Lorch and Fox Coffey on Commerce',297,-9.85,.462,.248],
 ['C5','Poydras to Martin','Fidelity and the Whitmore Hotel',343,97.93,2.232,.426],
 ['C6','Martin to Murphy','Rio Grande National on Main',433,97.92,2.211,.335],
 ['C7','Murphy to Field','Hotel Southland facing Main',517,97.78,2.3,.421]
,
 ['B7E','Exchange Place to Akard','First National and the stepped corner',660.33,97.9,.21,.46],
 ['B8W','Akard to Stone','Kirby and the Main Street shops',717,78.7,.45,.48],
 ['B8E','Stone to Ervay','Praetorian at the foot of Stone',798,77.94,.54,.54],
 ['B9','Ervay to St. Paul','The Elm shop row and Volk Bros.',901,185.8,2.12,.32],
 ['B10','St. Paul to Harwood','The White Plaza hotel and its court',1066,104,-1.08,.49],
 ['C8','Field to Akard','The hotel arcade on Main',650,98.12,2.54,.26],
 ['C9','Akard to Ervay','Dallas National facing Stone',784,98.11,-3.01,.48],
 ['C10','Ervay to St. Paul','Earlier shops beside the bank',913,97.8,2.94,.32],
 ['C11','St. Paul to Harwood','Cokesbury before the rear extension',987,97.88,2.68,.36],
 ['C12','Harwood to Pearl','Western Union at Main and Pearl',1117,97.75,2.74,.38],
 ['A10','Theatre Row','Look west along Elm for the Tower blade',1041,166,-.99,.38],
 ['A8','Palace Theatre','The entrance is narrower than the auditorium',827,166.4,.89,.23],
 ['A9S','Live Oak','Follow the diagonal between the two blocks',890,185,.74,.15],
 ['B3E','Sanger Brothers','The department store faces Main',208,78,1.01,.39],
 ['B11','Campbell Hotel','Elm at Harwood',1046,185,2.39,.46],
 ['D3E','Greyhound','Walk south through the covered drive',225,9.9,3.02,.12],
 ['D4W','Wholesale Merchants','Commerce at Poydras',369,9.9,-2.03,.33],
 ['A11W','Olive Street','Walk north between the shop rows',1100,166,0,.19],
 ['D4C','Santa Fe No. 1','Poydras to Kendall · Two survey sheets',461,9.9,2.51,.63],
 ['D4K','Blue Bonnet Hotel','Along Kendall, looking east',519,-16,2.12,.23],
 ['D4E','Commerce at Field','Garage courts west of Akard',596,9.83,2.07,.19],
 ['D5W','Baker Hotel','Look up the long Akard elevation',684,9.88,2.27,.55],
 ['D5C','Dallas Power & Light','Stepped tower facing Jackson',812,-97.92,-.04,.71],
 ['D5E','Lane to Ervay','The 1942 garage and shop row',867,9.92,-2.53,.2],
 ['D6W','Allen Building','The L-shaped tower above Ervay',862,9.96,2.33,.59],
 ['D6E','Prather Street','Possible earlier buildings from 1921',944,9.9,-2.84,.18],
 ['D7','Carnegie Library','The first library at Harwood',1065,-14,-2.01,.21],
 ['D8','2036 Commerce','The former Bluitt building',1123,9.8,2.99,.21],
 ['E5W','Southwestern Bell','The lower court on Wood',717,-185.9,.59,.55],
 ['E5E','Interurban yard','Three open train sheds · Walk north',820,-166,.01,.12],
 ['E4W','Higginbotham–Bailey','Three warehouse sections on Jackson',246,-78.15,2.13,.31],
 ['E4C','Santa Fe No. 2','Open freight bays along Wood',462,-186.4,.69,.53],
 ['E4E','Jackson garages','Across the parking yard at Field',664,-78.14,-2.72,.16],
 ['E6','Ervay at Wood','Hotel and former garage',869,-186,.83,.18],
 ['E7','Dallas Gas and Lone Star','The second-floor link on Harwood',1065.8,-107,-1.95,.51],
 ['E8','Film Exchange','Theatre supply district',1046,-155,1.12,.22],
 ['F7E','First Presbyterian','Wood and Harwood · Dome height estimated',1046,-186.6,-2.20,.362],
 ['F6','Dallas Labor Temple','Young Street · Three levels, 42 feet',935,-273.6,.45,.235],
 ['F6','Hill Printing','416 Ervay · Stone pediment and transoms',870,-226,1.443,.072],
 ['F7W','Columbia Pictures','1818 Wood · Film vaults inside',984,-166,2.69,.095],
 ['F8','Paramount exchange','Harwood front · Vaults toward Young',1046,-238,1.82,.187],
 ['F8','Film Row','Young Street · Gap at 2017',1110,-273.4,-.36,.115],
 ['F5W','Federal Reserve Bank','Akard at Wood · 1940 upper addition',694,-198,1.67,.459],
 ['F5E','Browder at Wood','Open yard and parking sheds',814,-166,2.91,.095],
 ['F1','Ferris Plaza','Waiting station estimated from photographs',-77.9,-216.8,1.64,.081],
 ['E1','Hotel Jefferson','Stepped towers north of the plaza',-61,-185.8,.64,.55],
 ['E2','Jackson at Record','Printing, film vaults and tire service',-9.9,-105,1.91,.12],
 ['E3W','Perkins Dry Goods','Ten floors and a rooftop house',185.9,-101,-1.89,.455],
 ['E3E','Jackson factories','Five and eight floors facing Jackson',210,-78.1,2.83,.407],
 ['F2','Electric Express','Shed date uncertain · Open court',98,-226,-1.6,.108],
 ['F3W','Wyatt warehouse','Glazed truss above the two floors',78,-195,1.99,.197],
 ['F3E','Young at Lamar','Open filling station · Operator uncertain',273.9,-251,-1.24,.09],
 ['F4W','Wood warehouses','Stepped roofs and loading platform',279,-166.1,2.54,.18],
 ['F4C','Santa Fe No. 4','Six bays and paired drives on Young',489,-274,.76,.47],
 ['F4N','Santa Fe No. 3','East drive and cold storage on Wood',571,-166,-2.11,.324],
 ['F4E','Mike H. Thomas','Former Cotton Exchange to the east',640,-166,2.35,.405]
]
function atTitche({x,z}){
 return x>=980&&x<=998.5&&(z>97.18&&z<=100||z>=161.8&&z<167.85)||x>976.04&&x<=980&&z>=100&&z<=164
}
function visitSite(i){
 if(mode==='intro')start()
 viewing=false;crossing=null;bench=null;walking=false;mode='foot'
 const [code,title,note,x,z,yaw,pitch]=visits[i]
 player={x,z,yaw,pitch}
 resume()
 notify(title+'  ·  '+(i===0?'Cross Main for the display windows':note))
}
// Match the rendered street fit once, with negative SVG y for north.
function footprint(key){
 const rows=SECTIONS[key].filter(r=>r.n)
 const paths=rows.map(r=>[r.p,...(r.holes||[])].map(ring=>ring.map(([x,z])=>{
   const p=metres({x,z});return [+p.x.toFixed(3),-p.z.toFixed(3)]
 })))
 const pts=paths.flat(2),xs=pts.map(v=>v[0]),ys=pts.map(v=>v[1])
 if(!pts.length)return ''
 const x=Math.min(...xs)-1,y=Math.min(...ys)-1
 let s='<svg aria-hidden="true" viewBox="'+[x,y,Math.max(...xs)-x+1,Math.max(...ys)-y+1].join(' ')+'">'
 paths.forEach((rings,i)=>{
  s+='<path fill-rule="evenodd" fill="'+(rows[i].id.includes('-P')?'#216655':'#93a786')+'" stroke="#f9ebca" stroke-width="0.7" d="'+rings.map(r=>'M'+r.join('L')+'Z').join('')+'"/>'
 })
 return s+'</svg>'
}
function buildingNote(key){
 const b=BLOCK_INDEX[key]
 return [key,b.shown+' of '+b.total+' primary sections shown',b.uncertain&&b.uncertain+' with uncertain dates',b.excluded&&b.excluded+' excluded',b.held&&b.held+' held for review'].filter(Boolean).join(' · ')
}
function fieldGuide(page=0){
 const bounds=[0,12,20,28,38,46,64,72,visits.length],tabs=['Main & Elm','South of Commerce','Lamar to Field','East survey','New blocks','Commerce & Jackson','Wood & Young','Ferris & Marilla']
 let html='<div class="micro">Dallas 1947 &nbsp; / &nbsp; On foot</div><h2 class="lineTitle">Downtown field guide</h2><button id="netGuide" class="under">Transportation · City lines, route evidence &amp; terminal board →</button><div class="guideNav">'
 tabs.forEach((t,k)=>html+='<button aria-pressed="'+(k===page)+'" id="chapter'+k+'">'+t+'</button>')
 html+='</div><div class="folio">'
 for(let i=bounds[page];i<bounds[page+1];i++){
  const [key,name,note]=visits[i],scan=page>=2
  html+='<button id="view'+i+'" class="'+(scan?'survey':'')+'"><span><b>'+name+'</b><small>'+note+'</small>'+(scan?'<small>'+buildingNote(key)+'</small>':'')+'</span>'+(scan?footprint(key):'<i>'+key+' →</i>')+'</button>'
 }
 html+='</div><div class="fine">Choose a sidewalk view. '+(page>=2?''+Object.keys(BLOCK_INDEX).length+' historical blocks · '+Object.values(BLOCK_INDEX).reduce((n,b)=>n+b.total,0)+' primary sections assessed. Sanborn corrections run through May 1950. The 1947 reconstruction remains provisional.':'Preliminary exteriors on a simplified street grid. The window displays, colors and lettering are interpretations.')+' Press B to return.</div>'
 $('contents').innerHTML=html
 $('netGuide').onclick=()=>{if(mode==='intro')start();show('lines')}
 for(let k=0;k<tabs.length;k++)$('chapter'+k).onclick=()=>fieldGuide(k)
 for(let i=bounds[page];i<bounds[page+1];i++)$('view'+i).onclick=()=>visitSite(i)
}
