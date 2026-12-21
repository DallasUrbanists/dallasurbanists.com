// Run after the static build. No HTTP requests or browser storage.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {rollMap} from './archive.mjs'
import assert from 'node:assert/strict'
import {sources,files} from '../library.mjs'
import {canonical,alias} from './references.mjs'
import {records,claims,byId,featured} from './catalog.mjs'
import {formats,kinds,topics} from './guide.mjs'
import {citationTarget} from './connections.mjs'
import {bibliography} from '../public/research-export.js'
import {parseCSV} from '../public/library-csv.js'
const get=path=>fs.readFileSync(new URL('../public/'+path,import.meta.url),'utf8')
const original=new Set()
const drawing=fs.readFileSync(new URL('../public/'+rollMap.path.slice('/maple/'.length),import.meta.url))
assert.equal(drawing.length,rollMap.bytes)
assert.equal(createHash('sha256').update(drawing).digest('hex'),rollMap.sha256)
assert.equal(new URL(byId.get(rollMap.id).original).pathname.split('/').at(-1),rollMap.file)
const manifest=parseCSV(get('data/catalog.csv')).slice(1)
assert.equal(byId.size,records.length)
assert.equal(sources.length,records.length+Object.keys(alias).length)
for(const r of records){
 assert(r.kind in kinds&&r.format in formats&&r.group.every(k=>k in topics))
 assert([r.publisher,...r.title,...r.note,r.keywords].every(Boolean))
 assert(!original.has(r.original),'Duplicated source '+r.i)
 original.add(r.original)
 for(const u of [r.original,...r.parts.map(p=>p[2])])assert(new URL(u).protocol==='https:')
}
for(const [i,d] of files.entries()){
 assert(d.links.length>0,d.key)
 assert.equal(manifest[i][0],d.files[0])
 assert.equal(manifest[i][19],d.links.map(n=>citationTarget(d.key,n,sources)).join(' '))
 for(const n of d.links)assert(byId.get(canonical(n)).work.includes(d),d.key+' ↔ '+n)
}
for(const [key,pattern] of [['injury','C1cJOVtaQKg&t=107s'],['city','#page=9'],['map-crossings','#page=2'],['types','#page=4']]){
 assert(manifest.find(r=>r[0]===key+'.csv')[19].includes(pattern),key)
}
for(const lang of ['en','es']){
 const base=lang==='es'?'es/':''
 const page=get(base+'sources/index.html')
 const mapCard=page.split('id="source-'+rollMap.id+'"')[1].split('</article>')[0]
 assert(mapCard.includes('class="rl-open" href="'+rollMap.path+'"'))
 assert(mapCard.includes('class="rl-preview"')&&mapCard.includes(rollMap.sha256))
 assert(mapCard.includes('src="'+rollMap.preview+'"'))
 assert(mapCard.includes('href="'+byId.get(rollMap.id).original+'"'))
 for(const section of ['sources','road-diet','worth-the-drive']){
  assert(get(base+section+'/index.html').includes('href="'+rollMap.path+'" download'))
 }
 const home=get(base+'index.html')
 const data=get(base+'downloads/index.html')
 const index=JSON.parse(get('data/find-'+lang+'.json'))
 assert(home.includes('/maple/'+base+'sources/'))
 assert.equal(page.match(/class="rl-card"/g).length,records.length)
 for(let i=0;i<77;i++)assert(page.includes('id="source-'+i+'"'),'old bookmark '+i)
 for(let i=0;i<=9;i++)assert(page.includes('id="g'+i+'"'),'legacy topic '+i)
 assert.equal(page.match(/class="rl-case"/g).length,claims.length)
 for(const id of featured)assert(page.split('</nav>\n <form class="rl-form"')[0].includes(byId.get(id).original))
 const search=new Set(index.map(item=>item[2]))
 for(const {i,work}of records){
  assert(search.has('/maple/'+base+'sources/#source-'+i),'search '+i)
  if(work.length)assert(data.includes('/maple/'+base+'sources/#source-'+i+'"'))
 }
 for(const c of claims){
  assert(search.has('/maple/'+base+'sources/#claim-'+c.id))
  assert(page.includes('/maple/'+base+'transcript/#t'+c.time+'"'))
  for(const n of c.ids)assert(byId.get(n).claims.includes(c))
  for(const k of c.keys)assert(files.some(d=>d.key===k))
 }
 const archived=ext=>get('data/maple-sources-'+lang+'.'+ext)
 const [head,...rows]=parseCSV(archived('csv'))
 assert.equal(rows.length,records.length)
 const biblio=rows.map(row=>Object.fromEntries(row.map((v,i)=>[head[i],v])))
 for(const ext of ['csv','bib','ris'])assert(archived(ext).includes('https://dallasurbanists.org'+rollMap.path))
 for(const r of biblio){assert.match(r.id,/^\d+$/);assert.equal(r.url,byId.get(+r.id).original)}
 for(const ext of ['csv','bib','ris'])assert.equal(archived(ext),bibliography(biblio,ext))
 assert.equal(archived('bib').match(/^@misc/gm).length,records.length)
 assert.equal(archived('ris').match(/^ER  -/gm).length,records.length)
}
console.log(records.length,'unique references,',claims.length,'claim trails,',files.length,'datasets and six bibliographies verified.')
