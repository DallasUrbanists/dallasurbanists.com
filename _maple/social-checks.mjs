import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {sharePath,comparisonId,metricKeys} from './public/sharing.js'

export const isShare=file=>/^(?:es\/)?share\//.test(file)
const origin='https://dallasurbanists.org'
const hash=data=>createHash('sha256').update(data).digest('hex')
export function checkSocial(root,files,pages,load){
 const expected=new Map(),descriptions=new Set(),pictures=new Map()
 const items=new Set(files)
 for(const file of pages){
  const page=load(file),route='/maple/'+file.slice(0,-10)
  const expect=(anchor,id=anchor,search='')=>expected.set(sharePath(route,id).slice(7)+'index.html',route+search+'#'+anchor)
  for(const [,id] of page.matchAll(/class="answer" name="maple-answers" id="([^"]+)"/g))expect(id)
  if(/(?:transcript|crash-course|neighborhood|road-diet|pushback|worth-the-drive)\/index.html$/.test(file))
   for(const [,id] of page.matchAll(/id="(t\d+)"/g))expect(id)
  if(page.includes('id="compare"')&&page.includes('class="pu-tabs"')){
   metricKeys.forEach((key,i)=>expect('compare',comparisonId(key),i?'?metric='+key:''))
  }
  if(file.endsWith('pickup/index.html')){
   for(const [,tag] of page.matchAll(/(<(?:section|div|aside|details)\b[^>]*\bid="[^"]+"[^>]*>)/g)){
    const id=tag.match(/ id="([^"]+)"/)?.[1]
    if(/^(?:scenario-[a-d](?:-demo|-measurements)?|schools|next|email|tradeoffs|results|assumptions|contact-source)$/.test(id)||tag.includes('class="pu-papers"'))expect(id)
   }
  }
 }
 const shares=files.filter(isShare)
 assert.deepEqual(new Set(shares),new Set(expected.keys()),'Missing or orphaned share pages')
 for(const file of [...pages,...shares]){
  const h=load(file),route=origin+'/maple/'+file.slice(0,-10)
  if(isShare(file)){
   assert(h.includes('name="robots" content="noindex"'),file)
   assert(h.includes('id="destination" href="'+expected.get(file)+'"'),file)
   assert(h.includes('location.replace(next.href)'),file)
  }
  const tags=new Map()
  for(const [,key,value] of h.matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+|description)" content="([^"]*)">/g)){
   assert(value&&!tags.has(key),file+' '+key)
   tags.set(key,value)
  }
  assert(h.includes('rel="canonical" href="'+route+'"'),file)
  assert.equal(tags.get('og:url'),route,file)
  assert.equal(tags.get('og:locale'),file.startsWith('es/')?'es_US':'en_US',file)
  assert.equal(tags.get('twitter:card'),'summary_large_image',file)
  for(const name of ['title','description','image','image:alt']){
   assert(tags.has('og:'+name),file+' '+name)
   assert.equal(tags.get('og:'+name),tags.get('twitter:'+name),file)
  }
  const description=tags.get('description')
  assert.equal(description,tags.get('og:description'),file)
  assert(!descriptions.has(description),'Duplicate description '+file)
  descriptions.add(description)
  const img=new URL(tags.get('og:image')),asset=img.pathname.slice(7)
  assert.equal(img.origin,origin)
  assert(img.pathname.startsWith('/maple/media/social/')&&items.has(asset),file+' '+asset)
  const jpeg=fs.readFileSync(path.join(root,asset))
  const home=file==='index.html'||file==='es/index.html'
  assert.equal(jpeg.readUInt16BE(0),0xffd8)
  assert.equal(jpeg.readUInt16BE(jpeg.length-2),0xffd9)
  assert.equal(Number(tags.get('og:image:width')),home?3840:1200)
  assert.equal(Number(tags.get('og:image:height')),home?2160:630)
  if(home)assert.equal(asset,'media/social/maple-youtube.jpg')
  const version=home?hash(jpeg):jpeg.toString('ascii',6,70)
  assert.equal(version.slice(0,12),img.searchParams.get('v'),file+' stale image, run node _maple/build.mjs --cards')
  const pixels=hash(home?jpeg:jpeg.subarray(70))
  if(!home)assert(!pictures.has(pixels),file+' repeats '+pictures.get(pixels))
  pictures.set(pixels,file)
 }
 console.log('Verified '+descriptions.size+' descriptions, '+pictures.size+' images and '+shares.length+' direct links.')
}
