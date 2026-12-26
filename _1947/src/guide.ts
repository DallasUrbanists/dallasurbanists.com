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
 ['C1','Old Red Courthouse','Four conical turrets · No central clock',10,73,-2.069,.296],
 ['A1','501 Elm','Warehouse at Houston and Elm',-11.3,166.29,-.88,.324],
 ['D5','Baker Hotel','The corner at Commerce and Akard',693,9.9,2.29,.565],
 ['D5','Dallas Power & Light','Setback tower on Jackson',802,-97.95,-.746,.662],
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
 ['C12','Harwood to Pearl','Western Union at Main and Pearl',1117,97.75,2.74,.38]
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
function footprint(key){
 const rows=SECTIONS[key],p=rows.flatMap(r=>r.p)
 const x=Math.min(...p.map(v=>v[0])),w=Math.max(...p.map(v=>v[0]))-x,z=Math.max(...p.map(v=>v[1]))
 let s='<svg aria-hidden="true" viewBox="'+[x,-z,w,64].join(' ')+'">'
 for(const r of rows)if(r.n)s+='<polygon fill="'+(r.id.includes('-P')?'#216655':'#93a786')+'" stroke="#f9ebca" stroke-width="1.06" points="'+r.p.map(([x,z])=>x+','+-z).join(' ')+'"/>'
 return s+'</svg>'
}
function fieldGuide(page=0){
 const bounds=[0,12,20,28,visits.length],tabs=['Main & Elm','South of Commerce','Lamar to Field','East survey']
 let html='<div class="micro">Dallas 1947 &nbsp; / &nbsp; On foot</div><h2 class="lineTitle">Downtown field guide</h2><div class="guideNav">'
 tabs.forEach((t,k)=>html+='<button aria-pressed="'+(k===page)+'" id="chapter'+k+'">'+t+'</button>')
 html+='</div><div class="folio">'
 for(let i=bounds[page];i<bounds[page+1];i++){
  const [key,name,note]=visits[i],scan=page>=2
  html+='<button id="view'+i+'" class="'+(scan?'survey':'')+'"><span><b>'+name+'</b><small>'+note+'</small>'+(scan?'<small>'+key+' &nbsp; · &nbsp; '+new Set(SECTIONS[key].filter(r=>r.id.includes('-P')).map(r=>r.id)).size+' primary envelopes</small>':'')+'</span>'+(scan?footprint(key):'<i>'+key+' →</i>')+'</button>'
 }
 html+='</div><div class="fine">Choose a sidewalk view. '+(page>=2?'18 historical blocks · 302 primary sections assessed. Sanborn corrections run through May 1950. The 1947 reconstruction remains provisional.':'Preliminary exteriors on a simplified street grid. The window displays, colors and lettering are interpretations.')+' Press B to return.</div>'
 $('contents').innerHTML=html
 for(let k=0;k<tabs.length;k++)$('chapter'+k).onclick=()=>fieldGuide(k)
 for(let i=bounds[page];i<bounds[page+1];i++)$('view'+i).onclick=()=>visitSite(i)
}
