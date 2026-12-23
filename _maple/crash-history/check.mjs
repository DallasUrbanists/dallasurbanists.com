import assert from 'node:assert/strict'
import fs from 'node:fs'
import {reports,scenes,stories,cases,extraNews} from '../public/crash-stories.js'

const root=new URL('../public/',import.meta.url)
const data=JSON.parse(fs.readFileSync(new URL('data/crash-history.json',root)))
const ids=new Set(data.map(r=>r.id))
assert.equal(ids.size,data.length,'Repeated crash ID')
for(const id of Object.keys({...reports,...scenes,...stories,...cases,...extraNews}))assert(ids.has(id),id)
function media(file){
 assert(fs.statSync(new URL('media/'+file,root)).size>0,file)
}
for(const r of data){
 assert(/^(?:[0-9]+|FARS-\d{4}-\d+)$/.test(r.id),r.id)
 assert(Number.isFinite(Date.parse(r.date+'T'+r.time+':00Z')),r.id)
 assert(['K','A','B','C','N','99'].includes(r.sev))
 assert(['include','outside','likely_include','review','nearby'].includes(r.status))
 assert.equal(r.person?.length||0,r.killed,r.id)
 assert.equal(r.sev==='K',r.killed>0)
 assert.equal(!!r.xy,!!r.coords)
 if(r.xy)assert([...r.xy,...r.coords].every(Number.isFinite))
 if(r.replay){
  const [frame,x,y]=r.replay
  assert(frame>=2537&&frame<=3796&&x>=0&&x<=100&&y>=0&&y<=100&&r.sequence&&r.staging.length&&!scenes[r.id],r.id)
 }
}
for(const [id,key] of Object.entries(reports)){
 const name=key===true?id:key
 const base=(key===true?'crash-history/':'diagrams/')+name
 media(base+'.pdf');media(base+'.png')
 for(let i=1;i<=(['kings','lucas'].includes(key)?3:2);i++)media('crash-history/'+name+'-'+i+'.webp')
}
for(const item of Object.values(stories))media('crash-history/'+item.photo+'.jpg')
for(const key of Object.values(scenes))if(key!=='insert')media(key+'.mp4')
for(const file of ['crash-history/hudnall-review','crash-history/vehicle-study','course/lucas-angles','course/hazards'])media(file+'.mp4')
// These numbers are explicitly cited on the page or fixed by the source study.
assert.equal(data.filter(r=>r.study).length,109)
assert.equal(data.filter(r=>r.study&&r.sev==='A').length,7)
assert.equal(data.filter(r=>r.film&&r.killed).length,18)
assert.equal(data.filter(r=>r.film&&!r.killed).length,746)
assert.equal(data.filter(r=>r.primary).length,685)
assert.equal(data.filter(r=>!r.xy).length,5)
console.log({crashes:ids.size,mapped:data.filter(r=>r.xy).length,reports:Object.keys(reports).length,scenes:Object.keys(scenes).length,shared:data.filter(r=>r.replay).length})
