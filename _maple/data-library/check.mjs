import fs from 'node:fs'
import assert from 'node:assert/strict'
import {parseCSV} from '../public/library-csv.js'
import {loadTables,dir,bundle,extras} from './data.mjs'
import {topics,kinds} from './catalog.mjs'
import {sources} from '../library.mjs'
import {creditPassages} from '../closing-captions.mjs'
const all=loadTables()
const read=name=>fs.readFileSync(dir+name,'utf8')
const data=Object.fromEntries(all.map(d=>[d.key,d.rows]))
const sum=(rows,i)=>rows.reduce((n,v)=>n+Number(v.at(i)),0)
const primary=all.flatMap(d=>d.files)
assert.equal(new Set(primary).size,primary.length)
assert.equal(new Set(all.map(d=>d.id)).size,all.length)
assert.equal(new Set(all.map(d=>d.sheet.toLowerCase())).size,all.length)
assert.equal(all.length,40)
for(let i=0;i<16;i++)assert(all.some(d=>d.id==='file-'+i))
const manifest=parseCSV(read('catalog.csv')).slice(1)
const defs=parseCSV(read('dictionary.csv')).slice(1)
assert.equal(manifest.length,all.length)
for(const name of [...primary,bundle,...extras])assert(fs.statSync(dir+name).size>0)
for(const [i,d] of all.entries()){
 assert(d.groups.every(g=>g in topics)&&d.kind in kinds)
 assert(d.links.every(n=>sources[n]?.[2].startsWith('https://')))
 assert(d.chapters.every(c=>Number.isInteger(c)&&c>=1&&c<=5))
 for(const a of [d.period,d.source,d.title,d.description,d.method])assert(a.length===2&&a.every(Boolean),d.key)
 assert.equal(manifest[i][0],d.files[0])
 assert.equal(+manifest[i][12],d.rows.length)
 assert.equal(+manifest[i][13],fs.statSync(dir+d.files[0]).size)
 assert.deepEqual(defs.filter(row=>row[0]===d.files[0]).map(r=>r.slice(1)),d.columns.map((c,i)=>[c,...d.fields[i]]))
 for(const file of d.files.filter(f=>f.endsWith('.geojson'))){
  const g=JSON.parse(read(file))
  assert.equal(g.type,'FeatureCollection')
  assert.equal(g.features.length,({walk:1,maple:1,transit:28})[d.key]??d.rows.length,file)
  const test=coords=>{
   if(Array.isArray(coords[0]))return coords.forEach(test)
   const [lon,lat]=coords
   assert(lon>-97&&lon<-96.7&&lat>32.7&&lat<32.95,file)
  }
  for(const f of g.features)test(f.geometry.coordinates)
 }
}
assert.deepEqual([data.fatal.length,sum(data.fatal,2)],[18,19])
assert.deepEqual([data.selections.length,sum(data.selections,2),sum(data.selections,3)],[19,18,18])
assert.deepEqual([1,2,3,4].map(i=>sum(data.injury,i)),[58,7,50,52])
assert.equal(sum(data.types,-1),463)
assert.equal(sum(data['map-crashes'],-1),746)
assert.equal(sum(data['map-crossings'],1),1709)
assert.equal(sum(data.counts,1)+sum(data.counts,2),10722)
assert.equal(data['traffic-evening'].length,949)
const pairs=data['traffic-evening']
const seeds=[...new Set(pairs.map(v=>v[0]))]
const delta=seeds.map(s=>pairs.filter(r=>r[0]===s)).map(group=>(sum(group,3)-sum(group,2))/group.length)
assert.equal((delta.reduce((a,b)=>a+b,0)/seeds.length).toFixed(3),data.city[1][4])
for(const [street,a,b] of data.annual){
 for(const [y,n] of [['2019',a],['2025',b]]){
  const months=data.monthly.filter(r=>r[0]===street&&r[1]===y)
  assert.equal(months.length,12)
  assert.equal(sum(months,3),+n)
 }
}
const lines=JSON.parse(read('transcript.json')).concat(creditPassages)
assert.equal(data.transcript.length,lines.length,'Regenerate the Data Library after transcript edits')
const texts=['en','es'].map(lang=>read('maple-avenue-'+lang+'.txt').replaceAll('\r\n','\n'))
for(const [i,{t,end,speaker,en,es}] of lines.entries()){
 const [s,from,voice,english,spanish,e,to]=data.transcript[i]
 assert(t>=0&&t<end&&(!i||lines[i-1].end<=t))
 assert.deepEqual([+s,voice,english,spanish,+e],[t,speaker||'',en,es,end],'Transcript passage '+i)
 for(const [seconds,time] of [[t,from],[end,to]]){
  assert.equal(Date.parse('1970-01-01T'+time+'Z'),Math.round(seconds*1000))
 }
 const label=from.slice(3,8)+(speaker?'  '+speaker:'')
 for(const [lang,text] of [en,es].entries())assert(texts[lang].includes(label+'\n'+text+'\n'),'TXT passage '+i)
}
for(const [lang,n] of [['en',616],['es',640]]){
 const srt=read('maple-'+lang+'.srt').trim().split(/\r?\n\r?\n/)
 const vtt=read('maple-'+lang+'.vtt').trim().split(/\r?\n\r?\n/)
 assert.equal(vtt.shift(),'WEBVTT')
 assert.equal(srt.length,n)
 assert.equal(vtt.length,n)
 let end='00:00:00.000'
 for(const [i,cue] of srt.entries()){
  const time=cue.split(/\r?\n/)[1].replaceAll(',','.')
  const [a,b]=time.split(' --> ')
  assert(end<=a&&a<b)
  end=b
  assert.equal(vtt[i].split(/\r?\n/)[0],time)
 }
}
for(const lang of ['en','es']){
 const folder=lang==='es'?'es/':''
 const page=read('../'+folder+'downloads/index.html')
 const index=JSON.parse(read('find-'+lang+'.json'))
 for(const d of all){
  assert(page.includes('id="'+d.id+'"'))
  assert(index.some(r=>r[2]==='/maple/'+folder+'downloads/#'+d.id))
 }
 for(const file of [...primary,...extras,bundle])assert(page.includes('href="/maple/data/'+file+'"'),file)
}
console.log(all.length,'datasets,',defs.length,'columns,',primary.length,'data files, two languages checked.')
