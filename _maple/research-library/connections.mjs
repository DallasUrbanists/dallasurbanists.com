// The data page, catalog.csv, research cards and evidence trails use the same relationships.
const studies={
 fatal:[18,94,112],selections:[18,94,112],injury:[5,94,100,20],types:[26],'map-crashes':[94,100],
 'map-crossings':[26,96],walk:[82,105,83],'map-places':[32,84,85],'map-parking':[32],transit:[80,81],
 hawthorne:[97,96],response:[102,27,30,31],'response-assumptions':[102,31],
 school:[43,45,76,99],'traffic-replay':[99,37],'traffic-pickup':[99,37,44,76],
 'traffic-evening':[106,37,38],'traffic-noon':[106,37],city:[27,26,106],forecast:[106,37,26],
 'traffic-capacity-15':[98,37,38,40],'traffic-capacity-60':[98,37,38,40],counts:[38],
 signals:[98,37,38,40,41],demand:[98,37,38,80],capacity:[98,37],
 'traffic-lunch':[108,46,93],'traffic-speed':[108,42,46],sunshine:[108,92,32,42],
 annual:[91,110],monthly:[91,110],comparison:[91,110],retail:[53],composition:[53],
 history:[103,54,55,56,58,59,62,64],maple:[32,88],dart:[80,81],
 'route-points':[32,108],'street-lines':[32,108],transcript:[107]
}
export function evidenceFor(key){
 if(!studies[key])throw Error('Missing research connections for '+key)
 return studies[key]
}
export function citationTarget(key,n,sources){
 const url=sources[n][2]
 if(n===26)return url.split('#')[0]+'#page='+({'map-crossings':2,types:4}[key]||9)
 if(n===27&&key==='city')return url.split('#')[0]+'#page=9'
 if(n===5&&key==='injury')return url+'&t=107s'
 return url
}
