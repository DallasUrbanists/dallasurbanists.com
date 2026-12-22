import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {chapters} from './chapters.mjs'
import {cues} from './cues.mjs'
import {passageTopic} from './passage-topics.mjs'
import {creditPassages} from './closing-captions.mjs'
import {pickupComparison} from './pickup.mjs'
import {sharePath,comparisonId,metricKeys} from './public/sharing.js'
import {pages,chapterPhotos,questionPhotos,scenarios,pickupSections} from './social-copy.mjs'

const origin='https://dallasurbanists.org'
const root=fileURLToPath(new URL('./public/',import.meta.url))
const media='media/social/'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const cards=new Map()
const excerpt=(s,n)=>s.length<=n?s:s.slice(0,n).replace(/\s+\S*$/,'').replace(/[.,:;!?…—–\s]+$/u,'')+'…'
const titleWithSite=title=>title+' · Maple Avenue'
const artVersion=fs.readFileSync(new URL('social-art.mjs',import.meta.url),'utf8').replaceAll('\r\n','\n')
const versionCache=new Map()
function digest(asset){
 if(!versionCache.has(asset))versionCache.set(asset,createHash('sha256').update(fs.readFileSync(asset)).digest('hex'))
 return versionCache.get(asset)
}
const brand=fileURLToPath(new URL('../assets/branding/brand logo gold.svg',import.meta.url))
function add(card){
 const {lang,route,k,id,kind,title,description,art}=card
 if(cards.has(route)||!title||!description||!art.headline)throw Error('Invalid social card '+route)
 const home=!k
 const name=home?'maple-youtube':[lang,k,id].filter(Boolean).join('-')
 const asset=media+name+'.jpg'
 const hash=home?digest(root+asset):createHash('sha256').update(artVersion).update(digest(brand))
   .update(art.photo?digest(root+'media/'+art.photo+'.webp'):'').update(JSON.stringify(art)).digest('hex')
 const image='/maple/'+asset+'?v='+hash.slice(0,12)
 const alt=art.alt||[art.label,art.time,art.headline,art.speaker].filter(Boolean).join(' · ')
 const width=home?3840:1200,height=home?2160:630
 const values={
  'og:type':kind==='page'?'website':'article','og:site_name':'Dallas Urbanists',
  'og:locale':lang==='es'?'es_US':'en_US','og:url':origin+route,
  'og:title':title,'og:description':description,'og:image':origin+image,
  'og:image:type':'image/jpeg','og:image:width':width,'og:image:height':height,'og:image:alt':alt,
  'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,
  'twitter:image':origin+image,'twitter:image:alt':alt
 }
 const meta=Object.entries(values).map(([key,v])=>`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${escape(v)}">`).join('\n')
 cards.set(route,{...card,image,asset,hash,width,height,alt})
 return `<meta name="description" content="${escape(description)}">\n${meta}`
}

// Give scrapers finished HTML. A browser opens the original page, retaining the exhibit's
// settings and anchor. The destination can never be supplied by a visitor.
function writeLink(card){
 const {lang,route,title,description,target}=card
 const meta=add(card)
 const html=`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${origin+route}">
${meta}
</head><body>
<h1>${escape(title)}</h1><p>${escape(description)}</p>
<a id="destination" href="${escape(target)}">${lang==='es'?'Abrir en Maple Avenue':'Open on Maple Avenue'}</a>
<script>const next=new URL(document.getElementById('destination').href);for(const [key,value] of new URLSearchParams(location.search))next.searchParams.set(key,value);location.replace(next.href)</script>
</body></html>
`
 const dest=path.join(root,route.slice(7),'index.html')
 if(fs.existsSync(dest)&&fs.readFileSync(dest,'utf8')===html)return
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,html)
}

export function socialCards({lang,t,base,questions,transcript,time}){
 const es=Number(lang==='es'),chapterName=t('Chapter','Capítulo')
 const lines=new Map([...transcript,...creditPassages].map(row=>['t'+Math.floor(row.t),row]))
 const pickup=pickupComparison(t,escape)
 const answers=new Map(questions.previews.map(q=>[q.id,q]))
 const school=t('School pickup','Salida escolar')
 const median=t('Median of five simulations','Mediana de cinco simulaciones')
 return function metadata(k,body,title){
  const number=chapters.findIndex(([slug])=>slug===k)+1
  const route=base+(k?k+'/':'')
  const chapter=chapters[number-1]
  const label=chapter?chapterName+' 0'+number:t('Film companion','Guía del documental')
  const photo=chapter?chapterPhotos[number-1]:pages[k][0]
  const headline=({sources:t('Research Library','Biblioteca de investigación'),downloads:t('Data Library','Biblioteca de datos')})[k]||title
  const art={lang,label,headline,photo,style:chapter?'chapter':'page',number}
  if(!k)art.alt=t('The film thumbnail shows Maple Avenue against the Dallas skyline, the words “19 killed since 2001” and a proposed street design.','Miniatura del documental con Maple Avenue, el centro de Dallas, el mensaje «19 muertes desde 2001» y el diseño propuesto.')
  const meta=add({lang,k,route,kind:'page',art,title:k?titleWithSite(headline):t('Maple Avenue · A Dallas Urbanists documentary','Maple Avenue · Un documental de Dallas Urbanists'),
   description:chapter?chapter[5+es]:pages[k][1+es]})
  function link(kind,id,headline,description,design,anchor=id,query=''){
   if(!body.includes('id="'+anchor+'"'))throw Error('Missing destination '+route+'#'+anchor)
   writeLink({lang,k,id,kind,route:sharePath(route,id),target:route+query+'#'+anchor,
    title:titleWithSite(headline),description,art:{lang,headline,...design}})
  }
  if(k==='faq')for(const {id,title,summary} of answers.values()){
   if(!questionPhotos[id])throw Error('Select a photo for '+id)
   link('faq',id,title,excerpt(summary,220),{style:'question',photo:questionPhotos[id],label:t('Maple Ave FAQ','Preguntas sobre Maple')})
  }
  if(k==='transcript'||chapter){
   // Only create cards for actual shareable passages, including the closing captions.
   for(const [,id] of body.matchAll(/ id="(t\d+)" (?:class="passage" )?data-time="/g)){
    const row=lines.get(id)
    if(!row)throw Error('Missing transcript '+id)
    const at=time(row.t)
    const topic=row.credit?t('During the credits','Durante los créditos'):passageTopic(cues.findLast(([s])=>s<=row.t)[1],t)
    const source=chapter?label:t('Transcript','Transcripción')
    const cue=row[lang].trim()
    const speaker=row.speaker||''
    const headline=at+' · '+topic+(chapter?' · '+label:'')
    const description=at+' · '+source+' · '+(speaker?speaker+' — ':'')+excerpt(cue,149)
    link('passage',id,headline,description,{style:'passage',label:source,time:at,headline:excerpt(cue,138),speaker,topic,
     number:chapters.filter(([,start])=>row.t>=start).length})
   }
  }
  if(k==='pickup'||k==='pushback'){
   const context=k==='pushback'?label+' · '+school:school
   const {metrics,values}=pickup
   const bars=i=>values.map(r=>r[i])
   const labels=[t('Two schools','Dos escuelas'),t('One school','Una escuela'),t('City plan','Plan municipal'),t('Passing lane','Carril de paso')]
   const summary=i=>bars(i).map(([n],j)=>'ABCD'[j]+' · '+labels[j]+' · '+n).join('   ')
   for(const [i,key] of metricKeys.entries()){
    const heading=metrics[i][2]
    const explanation=metrics[i][3].split('. ')[0].replace(/\.$/,'')+'.'
    link('comparison',comparisonId(key),context+' · '+heading,context+' · '+median+'. '+explanation,
     {style:'graph',label:context,headline:heading,labels,bars:bars(i),legend:median,alt:[context,heading,median,summary(i)].join(' · ')},
     'compare',i?'?metric='+key:'')
   }
  }
  if(k==='pickup'){
   for(const [idx,row] of scenarios.entries()){
    const letter='ABCD'[idx],scenario=pickup.scenario+' '+letter,id='scenario-'+letter.toLowerCase()
    const [value]=pickup.values[idx][0]
    const caption=t('other trips delayed over a minute','otros viajes con más de un minuto de retraso')
    const stat=median+' · '+value+' '+caption+'.'
    const label=school+' · '+scenario
    for(const [suffix,short,desc] of [
     ['',row[es],row[es+2]],
     ['-demo',t('How the queue forms','Cómo se forma la fila'),[t('Trace the route in the family guide.','Sigue la ruta de la guía familiar.'),t('Watch the entrance lanes fill up.','Observa cómo se llenan los carriles.'),t('See how drivers queue on three lanes.','Observa la fila con tres carriles.'),t('Compare the two animations.','Compara las dos animaciones.')][idx]+' '+row[2+es]],
     ['-measurements',t('Key measurements','Cifras clave'),pickup.titles[idx]+'. '+stat+' '+t('Check the queues on Maple and Inwood.','Consulta las filas en Maple e Inwood.')]
    ]){
     const headline=suffix?row[es]+' · '+short:row[es]
     const block=suffix?scenario+' · '+short:label
     link('scenario',id+suffix,scenario+' · '+headline,desc,{style:'scenario',label:block,headline:row[es],value,caption,legend:median,
      alt:[block,row[es],stat].join(' · ')})
    }
   }
   for(const [id,row] of Object.entries(pickupSections)){
    link('detail',id,row[es],row[es+2],{label:school,style:'page',photo:id.includes('city')?'crossing':id.includes('contact')?'pushback/meeting-1':'street/m067'})
   }
  }
  return meta
 }
}

export async function finishSocial(){
 const list=[...cards.values()]
 if(process.argv.includes('--cards')){
  const {render}=await import('./social-art.mjs')
  await render(list.filter(item=>item.k),root,brand)
 }
 const review=process.argv.find(s=>s.startsWith('--review='))
 if(review)fs.writeFileSync(review.slice(9),JSON.stringify(list))
 console.log('Social previews prepared for '+list.length+' links in English and Spanish.')
}
