import './crash-history/check.mjs'
import {archive} from './research-library/archive.mjs'
import {creditCues} from './closing-captions.mjs'
import {listed,isHidden,resources,exhibits,chapterKeys} from './publication.mjs'
// Run with node _maple/checks.mjs after generating the pages.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {chapters} from './chapters.mjs'
import path from 'node:path'
const root=fileURLToPath(new URL('./public/',import.meta.url))
const load=p=>fs.readFileSync(path.join(root,p),'utf8')
const files=fs.readdirSync(root,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(s=>fs.statSync(path.join(root,s)).isFile())
// Shared palette checks cover authored styles, not vendor bundles or standalone media.
const styles=files.filter(file=>!file.includes('/') && file.endsWith('.css'))
const theme=load('style.css').match(/:root\s*\{([^}]*)\}/)[1]
const tokens=new Set([...theme.matchAll(/(--[\w-]+)\s*:\s*(?:#|var\()/g)].map(m=>m[1]))
for(const file of styles){
 const css=load(file).replace(theme,'').replace(/\/\*[\s\S]*?\*\//g,'')
 const local=new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]))
 for(const name of local){
  assert(!tokens.has(name),file+' overrides shared '+name)
 }
 assert.doesNotMatch(css, /(?:^|[:\s,(])(?:#[a-f\d]{3,8}\b|(?:rgb|hsl)a?\(|(?:white|black)(?![-\w]))/i,file+' should use the shared color palette')
}
for(const [,name] of theme.matchAll(/var\((--[\w-]+)\)/g))assert(tokens.has(name),'Unknown palette alias '+name)
const youtubeID=process.env.MAPLE_YOUTUBE_ID||fs.readFileSync(new URL('./youtube.txt',import.meta.url),'utf8').trim()
import {isShare,checkSocial} from './social-checks.mjs'
const pages=files.filter(s=>s.endsWith('.html')&&!isShare(s))
let anchors=0,searchLinks=0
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
 if(file.endsWith('.html')||file.startsWith('data/find-')){
  assert(!/\b(?:km\s*\/\s*h|kmh|kph|m\/s)\b/i.test(txt),file+' has a metric speed')
 }
 assert(!/(?:[A-Z]:\\(?:Users|Shared drives)|file:\/\/\/|localhost:|127\.0\.0\.1:)/i.test(txt),file+' contains a local reference')
 if(file.endsWith('.json'))JSON.parse(txt)
 if(!file.endsWith('.html'))continue
 if(isShare(file))continue
 const spanish=file.startsWith('es/')
 assert(pages.includes(spanish?file.slice(3):'es/'+file))
 assert(txt.includes('<html lang="'+(spanish?'es':'en')+'">'))
 assert.equal(txt.match(/<h1\b[^>]*>/g)?.length,1)
 assert(!txt.includes('undefined'),file)
 const ids=[...txt.matchAll(/ id="([^"]*)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,file+' duplicate IDs')
 for(const id of ['find','finder','lookup','language','mainnav'])assert(ids.includes(id),file+' missing '+id)
 const header=txt.match(/<header class="mast">([\s\S]*?)<\/header>/)?.[1]
 assert(header?.includes('href="'+(spanish?'/maple/es/':'/maple/')+'" class="brand"'),file+' brand destination')
 assert(header.includes('/assets/branding/brand%20logo%20gold.svg')&&header.includes('>Maple Ave</a>'),file+' Maple logo')
 const menu=header.match(/<nav id="mainnav"[^>]*>([\s\S]*?)<\/nav>/)?.[1]
 const article=txt.split('<main id="main">')[1].split('</main>')[0]
 const disclosures=[...article.matchAll(/<details\b[^>]*>/g)].map(([tag])=>tag)
 if(disclosures.length>1){
  const names=disclosures.map(tag=>tag.match(/ name="([^"]+)"/)?.[1])
  assert(names.every(name=>name&&name===names[0]),file+' has ungrouped panels')
 }
 const own=txt.match(/<body data-page="([^"]*)"/)[1]
 assert.equal(txt.includes('<meta name="robots" content="noindex">'),isHidden(own),file)
 assert(!txt.match(/<footer>[\s\S]*?sitemap\//),file+' links to the site map in the footer')
 if(own!=='sitemap')assert(!txt.includes('/sitemap/'),file+' exposes the review directory')
 const prefix=spanish?'/maple/es/':'/maple/'
 for(const [id,keys] of Object.entries({chapters:chapterKeys,exhibits,resources})){
  const group=menu.split('data-group="'+id+'"')[1]?.split('</details>')[0]
  assert(group,file+' missing '+id+' menu')
  assert.deepEqual([...group.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),keys.map(k=>prefix+k+'/'),file+' '+id+' menu')
 }
 for(const key of listed)if(key)assert.equal(menu.split('href="'+prefix+key+'/"').length,2,file+' expected one '+key+' link')
 for(const [,href] of txt.matchAll(/<a [^>]*?href="([^"]+)"/g)){
  if(href.startsWith('#'))continue
  const dest=new URL(href,'https://dallasurbanists.org/maple/'+file)
  if(dest.hostname!=='dallasurbanists.org'||!dest.pathname.startsWith('/maple/'))continue
  const slug=dest.pathname.replace(/^\/maple\/(?:es\/)?/,'').split('/')[0]
  if(['media','data','three-license.txt'].includes(slug))continue
  if(own!=='sitemap')assert(!isHidden(slug),file+' links to hidden page '+href)
 }
 assert(menu?.includes('href="https://dallasurbanists.org/">'+(spanish?'Ir a':'Go to')+' DallasUrbanists.org'),file+' main site link')
 for(const [,url] of txt.matchAll(/ (?:src|href|poster|data-view)="([^"]+)"/g)){
  const u=new URL(url.replaceAll('&amp;','&'),'https://example.org/maple/'+file)
  if(u.host!=='example.org'||!u.pathname.startsWith('/maple/'))continue
  const p=u.pathname.slice(7)+(u.pathname.endsWith('/')?'index.html':'')
  assert(files.includes(p),file+' -> '+p)
  if(u.hash&&p.endsWith('.pdf')){
   const doc=[...archive.values()].find(d=>d.path===u.pathname)
   assert(doc&&/^#page=[1-9]\d*$/.test(u.hash)&&Number(u.hash.slice(6))<=doc.pages,file+' -> '+url)
  }else if(u.hash){
   const target=p.endsWith('capacity/index.html')&&u.hash==='#rush'?'traffic.js':p
   assert(load(target).includes('id="'+u.hash.slice(1)+'"'),file+' -> '+url)
  }
  anchors++
 }
}
const rows=JSON.parse(load('data/transcript.json'))
assert.deepEqual(rows.slice(0,2).map(r=>r.t),[0,2.68])
assert.deepEqual(chapters.map(c=>c[1]),[103,411,614,859,1842])
assert(rows.every((r,i)=>r.es&&r.en&&r.end>r.t&&(!i||rows[i-1].t<r.t)))
for(const folder of ['','es/']){
 const base='/maple/'+folder
 const home=load(folder+'index.html')
 const pickup=load(folder+'pickup/index.html')
 assert.deepEqual([...pickup.matchAll(/<section class="pu-section" id="scenario-([a-d])"/g)].map(m=>m[1]),['a','b','c','d'])
 assert.equal(pickup.match(/class="pu-mail" href="mailto:/g)?.length,3)
 assert(pickup.includes('pickup-scenarios.csv')&&pickup.includes('pickup-arrivals.csv'))
 assert(pickup.includes('/maple/pickup.js')&&pickup.includes('/maple/pickup.css'))
 for(const target of ['compare','schools','tradeoffs','results','assumptions','next','email','contact-source',
  ...['a','b','c','d'].flatMap(s=>['-demo','-measurements'].map(part=>'scenario-'+s+part))]){
  assert(pickup.includes('id="'+target+'"'),'Missing school pickup link target '+target)
 }
 const first=load(folder+'crash-course/index.html')
 const library=load(folder+'playback/index.html')
 const chapterLines=rows.filter(row=>row.t>=chapters[0][1]&&row.t<chapters[1][1])
 const spoken=[...first.matchAll(/class="spoken">([^<]+)<\/span>/g)].map(m=>m[1])
 assert.deepEqual(spoken,chapterLines.map(row=>(folder?row.es:row.en).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')))
 for(const key of ['lucas','kings','turn','bus']){
  for(const page of [first,library]){
   for(const asset of [key+'.mp4','diagrams/'+key+'.png','diagrams/'+key+'.pdf'])
    assert(page.includes('/maple/media/'+asset),folder+asset)
  }
  assert.equal(fs.readFileSync(path.join(root,'media/diagrams/'+key+'.pdf')).subarray(0,5).toString(),'%PDF-')
 }
 for(const key of ['lucas-angles','crossing']){
  assert(first.includes('media/course/'+key+'.mp4')&&first.includes('media/course/'+key+'.webp'),key)
 }
 assert.equal(first.match(/<video /g).length,5)
 assert(first.includes('class="cost-share"')&&first.includes('class="study-comparison"'))
 assert(first.includes('75¢')&&first.includes('58%')&&first.includes('47%'))
 assert(first.includes('data-chapter-map')&&first.includes('iframe data-crash-map')&&!first.includes('media/chapter-map/crashes.mp4'))
 assert(!first.includes('media/hudnall.mp4')&&library.includes('media/hudnall.mp4'))
 const paths=Array.from(home.matchAll(/class="path" href="([^"]+)"/g),m=>m[1])
 assert.deepEqual(paths,['faq/','road-diet/#roll-map','sources/','downloads/'].map(k=>base+k))
 assert(home.includes('id="film"')&&home.includes('id="chapters"'))
 const directory=load(folder+'sitemap/index.html')
 assert(directory.includes('<meta name="robots" content="noindex">'))
 const sitemap=directory.split('<div class="directory">')[1].split('</main>')[0]
 const allRoutes=pages.filter(p=>p.startsWith('es/')===!!folder).map(p=>base+p.slice(folder.length,-'index.html'.length))
 const entries=Array.from(sitemap.matchAll(/<li id="page-[^"]+"><a href="([^"]+)"/g),m=>m[1])
 assert.deepEqual(entries.sort(),allRoutes.sort(),'The site map must list every page once')
 for(const [,route] of sitemap.split('id="review"')[1].matchAll(/href="([^"]+)"/g))assert(isHidden(route.slice(base.length).split('/')[0]),route)
 const watch=load(folder+'watch/index.html')
 assert(watch.includes('class="film-guide"')&&!watch.includes('class="cue"'))
 const math=load(folder+'math/index.html')
 assert(!/id="(?:types|segment|calculator|reset-calc|sum)"|type="checkbox"/.test(math))
 assert(math.includes('id="crash-types"')&&math.includes('81.9')&&math.includes('id="injuries"'))
 for(const key of ['downloads','sources']){
  const library=load(folder+key+'/index.html')
  const panels=[...library.matchAll(/<details\b[^>]*class="(?:dl-|rl-)[^>]*>/g)]
  assert(panels.length&&panels.every(([tag])=>tag.includes('name="library-item"')),key+' accordion group')
 }
 const faq=load(folder+'faq/index.html')
 assert(faq.includes('id="question-search"'))
 assert.equal(faq.match(/class="answer"/g)?.length,35)
 for(const [,id,body] of faq.matchAll(/<details class="answer"[^>]* id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)){
  assert(body.includes('class="answer-share" href="#'+id+'"'),'Share answer '+id)
 }
 assert.equal(faq.match(/class="faq-short"/g)?.length,35)
 assert.equal(faq.match(/class="faq-related"/g)?.length,35)
 assert.equal(faq.match(/name="maple-answers"/g)?.length,35)
 assert(faq.includes('/maple/chapter-docs.js')&&faq.includes('/maple/chapter-docs.css'))
 const cited=new Set()
 for(const [,body] of faq.matchAll(/<details class="answer"[^>]*>([\s\S]*?)<\/details>/g)){
  const sheets=[...body.matchAll(/class="faq-thumb" href="([^"]+)" data-chapter-pdf="(\d+)" data-page-number="(\d+)"/g)]
  assert(sheets.length>=1&&sheets.length<=3)
  if(body.includes('class="cityanswer"'))assert.equal(sheets[0][2],'27')
  for(const [,url,id,p] of sheets){
   const d=archive.get(+id)
   assert(d&&url===d.path+'#page='+p&&+p>0&&+p<=d.pages)
   assert(body.includes('src="'+d.preview+(+id===25?'':'-'+p+'.webp')+'"'))
   if(+id===27)cited.add(+p)
  }
 }
 assert.equal(cited.size,12)
 assert.equal(faq.match(/data-widget="/g)?.length,20)
 assert.equal(faq.match(/https:\/\/youtu\.be\/[\w-]{11}\?t=\d+/g)?.length,32)
 assert(faq.includes(folder?"Redistribución de carriles propuesta":"Proposed road diet"))
 for(const n of [2,4,7,8,9,11,12,13])assert(faq.includes('FAQ_Maple-Ave_11192024.pdf#page='+n))
 assert(!home.includes('class="homefaq"')&&!home.includes(base+'faq/#'))
 const fourth=load(folder+'pushback/index.html')
 const script4=rows.filter(row=>row.t>=chapters[3][1]&&row.t<chapters[4][1])
 assert.deepEqual([...fourth.matchAll(/class="spoken">([^<]+)<\/span>/g)].map(m=>m[1]),
  script4.map(row=>(folder?row.es:row.en).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')))
 assert(!/<video\b|\.mp4\b/i.test(fourth))
 for(const marker of ['data-number="4"','data-traffic="capacity"','class="pu-chart"','data-traffic="drive"','id="t1078"','id="wave" data-album','id="merge"','class="pu-loop"','84.4','109','106','265'])assert(fourth.includes(marker),marker)
 assert(!fourth.includes('data-scenes="wave"'))
 for(const sec of [1420,1445,1461,1469,1475]){
  const still='media/pushback/wave-'+sec+'.webp'
  assert(files.includes(still)&&fourth.includes('src="/maple/'+still+'"'),still)
 }
 for(const model of ['4','3','2'])assert(files.includes('media/street-'+model+'.glb'))
 assert.equal(fourth.match(/data-person="/g).length,19)
 assert.deepEqual([...fourth.matchAll(/data-photo="(\d+)"/g)].map(m=>Number(m[1])),[2,3,10,11,20,21,26,27,34,35,36,37,38,39])
 assert.equal(fourth.match(/class="course-part"/g)?.length,9)
 for(const asset of ['pushback.css','pushback.js','traffic.css','street.css'])assert(fourth.includes('/maple/'+asset))
 for(let n=0;n<40;n++)assert(files.includes('media/pushback/meeting-'+n+'.webp'))
 for(const id of ['records','school','times','lunch','forecast']){
  const href=base+'pushback/#'+id
  assert(load(folder+'transcript/index.html').includes('href="'+href+'"'),href)
 }
 const worth=load(folder+'worth-the-drive/index.html')
 const closing=rows.filter(row=>row.t>=chapters[4][1])
 assert(!worth.includes('id="roll-map"'))
 assert.deepEqual([...worth.matchAll(/class="spoken">([^<]+)<\/span>/g)].map(m=>m[1]),
  closing.map(row=>(folder?row.es:row.en).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')))
 assert(!/<video\b|\.mp4\b/i.test(worth))
 for(const marker of ['data-number="5"','data-drive-locator','data-gc-change','data-gc-crime','data-more-retail','wd-clock','id="funding"','id="t2244"','id="letter"','id="copy"'])assert(worth.includes(marker),marker)
 assert.equal(worth.match(/data-pair-view="/g).length,5)
 assert(!worth.includes('class="nc-cross"') && !worth.includes('worth/m089.webp'))
 const neighborhood=load(folder+'neighborhood/index.html')
 const diet=load(folder+'road-diet/index.html')
 const seen=new Set()
 assert(!fourth.includes('data-chapter-pdf="114" data-page-number="6"'))
 assert(faq.includes('data-chapter-pdf="114" data-page-number="6"'))
 for(const [slug] of [...chapters,['faq']]){
  const html=load(folder+slug+'/index.html')
  assert(html.includes('/maple/chapter-docs.js')&&html.includes('/maple/chapter-docs.css'))
  const sheets=[...html.matchAll(/data-chapter-pdf="(\d+)" data-page-number="(\d+)" data-total="(\d+)" data-images="([^"]+)"/g)]
  if(slug==='neighborhood')assert(!html.includes('id="paper-hawthorne"'))
  else assert(sheets.length>0,'No inline sources in '+slug)
  for(const [,id,num,total,images] of sheets){
   const d=archive.get(Number(id))
   assert(d&&Number(total)===d.pages&&d.preview===images&&Number(num)>0&&Number(num)<=d.pages)
   assert(html.includes('href="'+d.path+'#page='+num+'"'))
   if(html.includes('src="'+images+'-'+num+'.webp"')||html.includes('src="'+images+'"'))seen.add(d.id)
  }
 }
 // The 1996 council page is displayed directly in the Chapter 5 timeline.
 const councilEntry=worth.split('class="wd-history"')[1].split('<span>1996</span>')[1].split('</li>')[0]
 assert(councilEntry.includes('src="/maple/media/worth/approval.webp"') && councilEntry.includes('cc121196.pdf#page=78"'))
 assert(!worth.includes('id="paper-action"'))
 seen.add(56)
 assert.deepEqual(seen,new Set(archive.keys()),'Every archived source is shown in the chapters or FAQ')
 const passages=rows.filter(row=>row.t>=chapters[2][1]&&row.t<chapters[3][1])
 assert.deepEqual([...diet.matchAll(/class="spoken">([^<]+)<\/span>/g)].map(m=>m[1]),
  passages.map(row=>(folder?row.es:row.en).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')))
 for(const row of passages)assert(diet.includes('id="t'+Math.floor(row.t)+'"'))
 for(const marker of ['data-number="3"','data-roll','sg-traffic','data-speed-impact','id="paper-clara"','379','463','29%','47%','pdf#page=11','pdf#page=4'])
  assert(diet.includes(marker),marker)
 assert(!/data-speed-dials|Run the dials|Ver los diales|sg-needle|data-point=|media\/road-diet\/plan\.webp/.test(diet))
 const plan=diet.split('id="roll-map"')[1].split('</figure>')[0]
 assert.equal(plan.match(/media\/roll\/[ab]\d\.webp/g).length,16)
 assert.equal(new Set([...plan.matchAll(/data-incident="([^"]+)"/g)].map(m=>m[1])).size,18)
 assert.equal(plan.match(/class="roll-pin rp-maple"/g).length,8)
 assert.equal(plan.match(/class="roll-pin rp-nearby"/g).length,3)
 assert.equal(plan.match(/class="roll-pin rp-possible"/g).length,1)
 assert.equal(plan.match(/href="https:\/\/static.nhtsa.gov\/nhtsa\/downloads\/FARS\//g).length,14)
 assert.equal(plan.match(/href="\/maple\/media\/diagrams\/\w+.pdf"/g).length,4)
 for(const asset of ['key.png',...['a','b'].flatMap((k,i)=>Array.from({length:i?9:7},(_,j)=>k+j+'.webp'))])assert(files.includes('media/roll/'+asset))
 const docs=plan.split('id="city-docs"')[1]
 for(const name of ['Boards_073124','PPT_073124','FAQ_Maple-Ave_11192024','Maple-Roll-Plot_Prop_reduced_040124']){
  assert(docs.includes(name+'.pdf"'))
 }
 assert.equal(docs.match(/href="https:\/\/dallascityhall\.com\//g).length,4)
 const models=[...diet.matchAll(/data-models="([^"]+)"/g)].flatMap(m=>m[1].split(','))
 assert.deepEqual(models,['4','3','island','island'])
 for(const id of models)assert(files.includes('media/street-'+id+'.glb'))
 assert.deepEqual([...diet.matchAll(/data-conflict="([^"]+)"/g)].map(m=>m[1]),['visibility','braking','weaving'])
 assert.equal(diet.match(/<video /g).length,2)
 assert(!diet.includes('autoplay'))
 for(const id of ['four','three'])assert(diet.includes('src="/maple/media/'+id+'.mp4"'))
 const lines=rows.filter(row=>row.t>=chapters[1][1]&&row.t<chapters[2][1])
 const chapterText=[...neighborhood.matchAll(/class="spoken">([^<]+)<\/span>/g)].map(m=>m[1])
 assert.deepEqual(chapterText,lines.map(row=>(folder?row.es:row.en).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')))
 assert(!/<video\b|\.mp4\b/i.test(neighborhood))
 for(const marker of ['data-transit-map','data-ride-map','data-path="2"','data-number="2"','17,000+','16,000+'])assert(neighborhood.includes(marker),marker)
 assert.equal(neighborhood.match(/data-idx="/g).length,12)
 assert(!neighborhood.includes('data-walker'))
 assert.equal(neighborhood.match(/data-hawthorne-poi/g).length,13)
 assert(neighborhood.includes('Avila’s Mexican Restaurant'))
 assert.equal(neighborhood.match(/data-pins="/g).length,6)
 const walk=JSON.parse(load('data/walk-map.json'))
 assert(neighborhood.includes('id="walk-map"')&&walk.routes.length>0&&walk.boundary.length>0)
 assert(!neighborhood.includes('data-motion-map="range"'))
 assert(neighborhood.includes('3 mph')&&neighborhood.includes(folder?'tres cuartos de milla':'three-quarters of a mile'))
 assert(math.includes(folder?'de forma independiente':'independently'))
 const transcript=load(folder+'transcript/index.html')
 assert.equal(transcript.match(/class="cue"/g).length,rows.length)
 assert(transcript.includes(folder?'de forma independiente':'independently'))
 assert.equal(load(folder+'timeline/index.html').match(/data-topic="/g).length,86)
 const captions=rows
 for(const [i,[slug,start]] of chapters.entries()){
  const chapter=load(folder+slug+'/index.html')
  // Catalog stills in the final edit, plus labeled frames from M192 and M193.
  const streetAssets=[
   ['street/m067','street/m080'],
   ['neighborhood/shelter','street/m192-crossing'],
   [],
   ['pushback/window'],
   [...[19,22,23,24,25,101,148,179,201,208].map(id=>'worth/m'+String(id).padStart(3,'0'))]
  ]
  for(const path of streetAssets[i])assert(chapter.includes('src="/maple/media/'+path+'.webp"'),slug+' '+path)
  const crossing=[...chapter.matchAll(/src="\/maple\/media\/road-diet\/(1[56]\d)\.webp"/g)].map(m=>+m[1])
  assert.deepEqual(crossing,[],slug)
  assert.equal(chapter.split('<dialog class="wd-view"').length,2,slug)
  const next=chapters[i+1]?.[1]
  const end=next&&Math.max(next,Math.ceil(rows.findLast(r=>r.t<next).end))
  const expected=captions.filter(c=>c.t>=start&&(!end||c.t<end))
  const stamps=[...chapter.matchAll(/id="t(\d+)" class="passage" data-time="([\d.]+)"/g)]
  assert.deepEqual(stamps.map(m=>[+m[1],+m[2]]),expected.map(c=>[Math.floor(c.t),c.t]),slug)
  if(youtubeID){
   assert.equal(end,[413,619,859,1843,undefined][i])
   assert(chapter.includes('class="chapter-view" data-start="'+start+'"'+(end?' data-end="'+end+'"':'')))
   assert(chapter.includes('data-film="'+youtubeID+'"')&&!chapter.replace(/<iframe data-crash-map [^>]+>/g,'').includes('<iframe'))
   assert(chapter.includes('id="follow-film"')&&chapter.includes('/maple/chapter-film.js'))
   assert.equal(chapter.match(/class="share-cue film-js"/g)?.length,expected.length)
   assert.deepEqual([...chapter.matchAll(/<a class="stamp" href="([^"]+)"/g)].map(m=>m[1]),
    expected.map(c=>'https://www.youtube.com/watch?v='+youtubeID+'&amp;t='+Math.floor(c.t)+'s'))
  }
 }
 const textFile='data/maple-avenue-'+(folder?'es':'en')+'.txt'
 const plain=load(textFile)
 assert(transcript.includes('/maple/'+textFile))
 for(const [stamp] of creditCues){
  const marker='id="t'+Math.floor(stamp)+'"'
  assert(!transcript.includes(marker)&&!worth.includes(marker))
 }
 assert.equal(transcript.match(/class="share-cue film-js"/g)?.length,captions.length)
 assert.equal(transcript.match(/class="group-title"/g)?.length,6)
 const links=[...transcript.matchAll(/<a class="stamp" href="([^"]+)"/g)].map(m=>m[1])
 assert.equal(links.length,captions.length)
 if(youtubeID){
  for(const page of [home,watch,transcript])assert(page.includes('data-film="'+youtubeID+'"'))
  const action=load(folder+'action/index.html'),filmURL='https://youtu.be/'+youtubeID
  for(const html of [home,faq,action,worth]){
   const share=html.match(/<div class="film-share">([\s\S]*?)<\/div>/)?.[1]
   assert(share?.includes('href="'+filmURL+'"')&&share.includes('data-copy-link')&&share.includes('data-native-share'),'Film sharing '+base)
  }
  for(const html of [home,faq])assert(html.includes('href="'+base+'action/#message"'))
  for(const html of [action,worth]){
   assert(html.includes('id="message"')&&html.includes('id="copy"'))
   assert.equal(html.match(/data-native-share/g)?.length,2,'Share link and invitation '+base)
   assert(html.match(/<textarea id="letter"[^>]*>([\s\S]*?)<\/textarea>/)?.[1].endsWith(filmURL))
  }
  assert(home.includes('<iframe title=')&&home.includes('https://www.youtube-nocookie.com/embed/'+youtubeID))
  assert(!home.includes('id="cinema"')&&!home.includes('autoplay=1'))
  assert(transcript.includes('id="follow-film"')&&!transcript.includes('<iframe'))
 }
 for(const [i,c] of captions.entries()){
  const sec=Math.floor(c.t)
  assert(plain.includes(folder?c.es:c.en))
  assert(transcript.includes('id="t'+sec+'" data-time="'+c.t+'"'))
  assert.equal(links[i],youtubeID?'https://www.youtube.com/watch?v='+youtubeID+'&amp;t='+sec+'s':'#t'+sec)
 }
 const index=JSON.parse(load('data/find-'+(folder?'es':'en')+'.json'))
 assert.equal(index.filter(row=>row[0]==='faq').length,35)
 assert.equal(index.filter(row=>row[0]==='line').length,captions.length)
 const targets=new Map()
 for(const [kind,title,link] of index){
  assert(kind&&title&&link.startsWith(base),link)
  assert(listed.has(link.slice(base.length).split('/')[0]),'Unlisted search link '+link)
  const [route,hash]=link.slice('/maple/'.length).replace(/\?[^#]*/,'').split('#')
  if(!targets.has(route))targets.set(route,load(route+'index.html'))
  if(hash)assert(targets.get(route).includes('id="'+hash+'"'),link)
  searchLinks++
 }
}
checkSocial(root,files,pages,load)
console.log({pages:pages.length,files:files.length,localReferences:anchors,searchLinks,cues:rows.length})
