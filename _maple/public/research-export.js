// The same serializer powers complete static downloads and client-side subsets.
export function bibliography(rows,format){
 const clean=s=>String(s??'').replace(/\s+/g,' ').trim()
 const quote=s=>'"'+clean(s).replaceAll('"','""')+'"'
 const tex=s=>clean(s).replace(/[\\{}_$#%&~^]/g,c=>({'\\':'\\textbackslash{}','~':'\\textasciitilde{}','^':'\\textasciicircum{}'}[c]||'\\'+c))
 const year=d=>/^\d{4}/.exec(d)?.[0]
 if(format==='csv'){
  const keys=['id','title','publisher','date_or_period','type','format','language','chapters','relevance','url','permalink','accessed','archive_url']
  return '\uFEFF'+[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.map(quote).join(',')).join('\n')+'\n'
 }
 if(format==='ris')return rows.map(r=>[
  ['TY','GEN'],['ID','maple'+r.id],['TI',r.title],['PB',r.publisher],['PY',year(r.date_or_period)],['LA',r.language],
  ['UR',r.url],['L1',r.archive_url],['Y2',r.accessed?.replaceAll('-','/')],['N1',[r.date_or_period,r.relevance,r.permalink].filter(Boolean).join(' · ')],['ER','']
 ].filter(([k,v])=>v||k==='ER').map(([tag,value])=>tag+'  -'+(value?' '+clean(value):'')).join('\r\n')+'\r\n').join('\r\n')
 return rows.map(r=>{
  const values={title:tex(r.title),organization:tex(r.publisher),year:year(r.date_or_period),url:r.url,urldate:r.accessed,note:tex([r.date_or_period,r.relevance,r.archive_url].filter(Boolean).join(' · '))}
  return '@misc{maple'+r.id+',\n'+Object.entries(values).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+v+'}').join(',\n')+'\n}\n'
 }).join('\n')
}
