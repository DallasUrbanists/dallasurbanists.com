// Run with node _maple/checks.mjs after generating the pages.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import path from 'node:path'
const root=fileURLToPath(new URL('./public/',import.meta.url))
const load=p=>fs.readFileSync(path.join(root,p),'utf8')
const files=fs.readdirSync(root,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(s=>fs.statSync(path.join(root,s)).isFile())
const pages=files.filter(s=>s.endsWith('.html'))
let anchors=0
for (const file of files){
 const stat=fs.statSync(path.join(root,file))
 assert(stat.size>0,file+' is empty')
 if(file.endsWith('.glb')){
  const data=fs.readFileSync(path.join(root,file))
  assert.equal(data.toString('utf8',0,4),'glTF')
  assert.equal(data.readUInt32LE(8),stat.size,file)
  continue
 }
 if(!/\.(html|js|csv|json|css)$/.test(file))continue
 const txt=load(file)
 assert(!/(?:[A-Z]:\\(?:Users|Shared drives)|file:\/\/\/|localhost:|127\.0\.0\.1:)/i.test(txt),file+' contains a local reference')
 if(file.endsWith('.json'))JSON.parse(txt)
 if(!file.endsWith('.html'))continue
 const spanish=file.startsWith('es/')
 assert(pages.includes(spanish?file.slice(3):'es/'+file))
 assert(txt.includes('<html lang="'+(spanish?'es':'en')+'">'))
 assert.equal(txt.match(/<h1>/g)?.length,1)
 assert(!txt.includes('undefined'),file)
 const ids=[...txt.matchAll(/ id="([^"]*)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,file+' duplicate IDs')
 for(const [,url] of txt.matchAll(/ (?:src|href|poster)="([^"]+)"/g)){
  const u=new URL(url.replaceAll('&amp;','&'),'https://example.org/maple/'+file)
  if(u.host!=='example.org'||!u.pathname.startsWith('/maple/'))continue
  const p=u.pathname.slice(7)+(u.pathname.endsWith('/')?'index.html':'')
  assert(files.includes(p),file+' -> '+p)
  if(u.hash)assert(load(p).includes('id="'+u.hash.slice(1)+'"'),file+' -> '+url)
  anchors++
 }
}
const rows=JSON.parse(load('data/transcript.json'))
assert(rows.every((r,i)=>r.es&&r.en&&(!i||rows[i-1].t<r.t)))
for(const folder of ['','es/']){
 const transcript=load(folder+'transcript/index.html')
 assert.equal(transcript.match(/class="cue"/g).length,rows.length)
 assert(transcript.includes(folder?'de forma independiente':'independently'))
 assert.equal(load(folder+'timeline/index.html').match(/data-topic="/g).length,86)
}
console.log({pages:pages.length,files:files.length,localReferences:anchors,cues:rows.length})
