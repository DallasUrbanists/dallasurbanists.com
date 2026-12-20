const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a
const dialog=document.getElementById('finder'), field=dialog.querySelector('input')
const pane=dialog.querySelector('.matches'),status=dialog.querySelector('[role=status]')
const button=document.getElementById('find')
const names={faq:t('Frequently asked questions','Preguntas frecuentes'),page:t('Pages & exhibits','Páginas y exhibiciones'),doc:t('Sources & data','Fuentes y datos'),event:t('Timeline','Cronología'),line:t('Transcript','Transcripción')}
const normalize=x=>x.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'').replace(/(\d),(\d{3})/g,'$1$2')
let index
const load=()=>index??=fetch('/maple/data/find-'+(es?'es':'en')+'.json').then(r=>{
 if(!r.ok)throw Error('Search')
 return r.json()
})
let generation=0
async function find(){
 const action=++generation
 const term=normalize(field.value.trim())
 dialog.querySelector('.findmain').scrollTop=0
 pane.replaceChildren()
 const suggest=dialog.querySelector('.suggest')
 suggest.hidden=false
 status.textContent=t('Find a page, document, historical event or passage in the film.','Busca una página, documento, evento histórico o parte de la película.')
 if(!term)return
 status.textContent=t('Searching…','Buscando…')
 let list
 try{list=await load()}catch{
  index=null
  status.textContent=t('Search did not load. Open a quick link or try again.','No se cargó la búsqueda. Usa un acceso directo o inténtalo de nuevo.')
  return
 }
 if(action!==generation)return
 const words=term.split(/\s+/)
 const results={faq:[],page:[],doc:[],event:[],line:[]}
 const matches=term.match(/^(\d{1,2}):([0-5]\d)$/)
 let nearest
 if(matches){
  const target=Number(matches[1])*60+Number(matches[2])
  if(target<=2334)nearest=list.findLast(r=>r[0]==='line'&&Number(r[2].split('#t')[1])<=target)
 }
 for(const row of list){
  const [kind,title,url,body]=row
  const h=normalize(title), haystack=h+' '+normalize(body)
  if(row!==nearest&&!words.every(x=>haystack.includes(x)))continue
  const score=(row===nearest?10:0)+(h===term?6:0)+(h.includes(term)?3:0)+(haystack.includes(term)?2:0)
  results[kind].push({score,title,url,body})
 }
 const count=Object.values(results).flat().length
 suggest.hidden=count>0
 status.textContent=count?t(count===1?'1 result':count+' results',count===1?'1 resultado':count+' resultados'):t('No results. Try a shorter phrase, a street name or a timestamp like 16:53.','Sin resultados. Prueba con menos palabras, una calle o un minuto como 16:53.')
 const node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
 for(const [kind,items] of Object.entries(results)){
  if(!items.length)continue
  items.sort((a,b)=>b.score-a.score)
  const group=document.createElement('section')
  group.append(node('h3',names[kind]+' ('+items.length+')'))
  function show(rows){
   for(const {url,title,body} of rows){
    const a=document.createElement('a')
    a.href=url;a.append(node('strong',title))
    if(body&&kind!=='doc'){
     const i=Math.max(0,normalize(body).indexOf(words[0])-48)
     a.append(node('small',(i?'…':'')+body.slice(i,i+142)+(body.length>i+142?'…':'')))
    }
    group.append(a)
   }
  }
  show(items.slice(0,4))
  if(items.length>4){
   const more=node('button',t('Show all ','Ver todo · ')+names[kind].toLowerCase())
   more.className='textbtn'
   more.onclick=()=>{const last=group.lastElementChild.previousElementSibling;more.remove();show(items.slice(4));last.nextElementSibling.focus()}
   group.append(more)
  }
  pane.append(group)
 }
}
button.onclick=()=>{dialog.showModal();field.focus();field.select();find()}
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a'))dialog.close()}
field.oninput=find
field.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();dialog.close()}
 if(e.key==='Enter'&&!e.isComposing)pane.querySelector('a')?.click()
}
