import './find.js'
if(document.body.dataset.page==='faq')import('./faq.js')
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a,page=document.body.dataset.page
const params=()=>new URLSearchParams(location.search)
function param(k,v){
 const u=new URL(location.href)
 if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)
 history.replaceState(null,'',u)
}
const language=$('#language')
// Only carry filters and anchors to a translation of the same page.
if(!language.hasAttribute('data-home-language'))language.addEventListener('click',()=>{
 language.search=location.search
 language.hash=location.hash
})
const menu=$('.menu'),chapters=$('.chapter-menu'),summary=chapters.querySelector('summary')
const menuLabel=menu.getAttribute('aria-label')
const mobile=matchMedia('(max-width:1239px)')
// On short screens a Play button can be visible while its animation is off screen.
// Only move the page when needed and keep the tapped control within reach.
const landscape=matchMedia('(orientation:landscape) and (max-height:500px)')
const playbackViews=[
 ['.modelbox','.stage'],['.tr-scene','.tr-viewport'],['.ride-map','.rm-window'],
 ['.tm-view','svg'],['.cf','.cf-label'],['.cw-panel','.cw-strip'],['.rd-photos','img']
]
document.addEventListener('click',event=>{
 if(!landscape.matches||window.visualViewport?.scale>1)return
 const button=event.target.closest('.play3d,.rm-play,.tm-play,.cf-play,.cw-play,.rd-scrub button,.tr-transport button')
 if(!button)return
 for(const [container,visual] of playbackViews){
  const scene=button.closest(container)?.querySelector(visual)
  if(!scene)continue
  const a=scene.getBoundingClientRect(),b=button.getBoundingClientRect()
  const top=Math.min(a.top,b.top),bottom=Math.max(a.bottom,b.bottom)
  if(top<0||bottom>innerHeight){
   const offset=bottom-top<=innerHeight?(top+bottom-innerHeight)/2:b.top<a.top?top:bottom-innerHeight
   window.scrollBy({top:offset,behavior:'instant'})
  }
  break
 }
})
function nav(on){
 if(!on&&menu.getAttribute('aria-expanded')==='false'&&!chapters.open)return
 menu.setAttribute('aria-label',on?t('Close menu','Cerrar menú'):menuLabel)
 menu.setAttribute('aria-expanded',String(on))
 $('.mast').classList.toggle('open',on)
 chapters.open=on&&mobile.matches
 if(on)$('#mainnav').scrollTop=0
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return
 if(menu.getAttribute('aria-expanded')==='true'){nav(false);menu.focus()}
 else if(chapters.open){chapters.open=false;summary.focus()}
})
document.addEventListener('click',e=>{
 if(menu.contains(e.target)||summary.contains(e.target))return
 if(!e.target.closest('#mainnav')||e.target.closest('a'))nav(false)
})
menu.onclick=()=>{
 const on=menu.getAttribute('aria-expanded')!=='true'
 nav(on)
 if(on)summary.focus({preventScroll:true})
}
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.mast'))nav(false)
 else if(!mobile.matches&&!chapters.contains(e.target))chapters.open=false
})
mobile.addEventListener('change',()=>nav(false))
if(['watch','transcript'].includes(page)){
 import('./film.js').then(m=>m.init())
}
const normalize=str=>str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'')
const search=$('.sourcegrid .search input')
if(search){
 const rows=all('.filterlist .ref')
 const text=rows.map(r=>normalize(r.textContent+' '+r.closest('section').querySelector('h2').textContent))
 function filter(){
  const query=normalize(search.value.trim()).split(/\s+/)
  let n=0
  rows.forEach((r,i)=>{r.hidden=!query.every(q=>text[i].includes(q));if(!r.hidden)n++})
  all('.filterlist section').forEach(s=>s.hidden=!s.querySelector('.ref:not([hidden])'))
  $('.sourcegrid .search span').textContent=n+' / '+rows.length
  $('.empty').hidden=n>0
  param('q',search.value.trim())
 }
 search.value=params().get('q')||''
 search.oninput=filter;filter()
 search.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.isComposing)return
  event.preventDefault()
  search.blur()
  const first=rows.find(row=>!row.hidden)
  const target=first||$('.empty')
  target.scrollIntoView({block:'start'})
  first?.focus({preventScroll:true})
 })
 function clear(){search.value='';filter()}
 $('#clear-docs').onclick=()=>{clear();search.focus()}
 $('#widen').onclick=()=>{$('#lookup').value=search.value;$('#find').click()}
 all('.sourcegrid aside a,.jump-source').forEach(a=>a.onclick=clear)
 $('#doc-category').onchange=e=>{
  const category=document.getElementById(e.target.value)
  if(!category)return
  clear()
  location.hash=category.id
  category.scrollIntoView()
  e.target.selectedIndex=0
 }
}
if(page==='playback'){
 const scenes=all('.scene')
 for(const scene of scenes)scene.ontoggle=()=>{
  const v=scene.querySelector('video')
  if(!scene.open){v.pause();if(location.hash==='#'+scene.id)history.replaceState(null,'',location.pathname+location.search);return}
  scenes.forEach(s=>{if(s!==scene)s.open=false})
  if(scene.getBoundingClientRect().top<0)scene.scrollIntoView({block:'start'})
  v.preload='metadata'
  history.replaceState(null,'','#'+scene.id)
 }
 const initial=scenes.find(s=>s.id===location.hash.slice(1))
 if(initial){initial.open=true;initial.scrollIntoView()}
 window.addEventListener('hashchange',()=>{const scene=scenes.find(s=>s.id===location.hash.slice(1));if(scene){scene.open=true;scene.scrollIntoView()}})
}
if($('#copy')&&$('#letter')){
 $('#copy').onclick=async()=>{
 const box=$('#letter')
 try{await navigator.clipboard.writeText(box.value);$('#copy-info').textContent=t('Copied. Paste it into a message to your council member.','Texto copiado. Pégalo en un mensaje para tu representante.')}
 catch{box.select();$('#copy-info').textContent=t('Copy the selected text with your device’s Copy command.','Usa la función Copiar de tu dispositivo con el texto seleccionado.')}
 }
}
async function ready(){
 const root=$('#exhibit')
 if(root){
 const module=await import(page==='map'?'./map.js':page==='street'?'./street.js':'./traffic.js')
 await module.mount(root,es,page)
 }
 if(page==='timeline'){
 const labels={all:t('All','Todo'),community:t('Community','Comunidad'),commerce:t('Commerce','Comercio'),design:t('Street design','Diseño vial'),crashes:t('Crash records','Choques'),greenville:'Greenville',future:t('Projections','Proyecciones')}
 $('#topics').innerHTML=Object.entries(labels).map(([k,v])=>`<button data-id="${k}">${v}</button>`).join('')
 const input=$('#event-query'),era=$('#era'),links=all('#topics button')
 const articles=all('#history article')
 let topic=Object.hasOwn(labels,params().get('topic'))?params().get('topic'):'all'
 input.value=params().get('q')||''
 era.value=params().get('era')||''
 if(era.selectedIndex<0)era.value=''
 const filter=()=>{
  const query=normalize(input.value.trim()).split(/\s+/)
  const years=era.value.split('–').map(Number)
  links.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===topic))
  let count=0
  articles.forEach(a=>{
   a.querySelector('small').textContent=labels[a.dataset.topic]
   const year=Number(a.dataset.year)
   const text=normalize(a.textContent)
   a.hidden=(topic!=='all'&&a.dataset.topic!==topic)||(era.value!==''&&(year<years[0]||year>years[1]))||!query.every(q=>text.includes(q))
   if(!a.hidden)count++
  })
  $('#found').textContent=count?count+' / '+articles.length+' '+t('events','eventos'):t('No matches. Clear filters to see all events.','Sin resultados. Quita los filtros para ver todos los eventos.')
  param('topic',topic==='all'?null:topic);param('q',input.value);param('era',era.value)
 }
 function reset(){topic='all';input.value='';era.value='';filter()}
 function change(){if(location.hash.startsWith('#event-'))history.replaceState(null,'',location.pathname+location.search);filter()}
 links.forEach(b=>b.onclick=()=>{topic=b.dataset.id;change()})
 $('#reset-history').onclick=()=>{reset();change()}
 input.oninput=change;era.onchange=change
 filter()
 const target=document.getElementById(location.hash.slice(1))
 if(target){if(target.hidden)reset();target.scrollIntoView()}
 }
 if(page==='compare'){
 import('./locator.js').then(({mount})=>mount($('#locator'),es)).catch(()=>{$('#locator').textContent=t('Map unavailable. You can still compare sales below.','Mapa no disponible. Puedes comparar las ventas más abajo.')})
 const rows=(await (await fetch('/maple/data/comparison.csv')).text()).trim().split(/\r?\n/).slice(1).map(x=>x.split(','))
 function show(year){
  param('year',year)
  all('#receipt-years button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===year))
  $('#sales').innerHTML=rows.map(([street,base,end,p])=>{
   const val=year==='2019'?base:end
   return `<div class="sale"><strong>${street}</strong><span>${val} ${year==='2019'?'':`(${p>0?'+':''}${p}%)`}</span><div><i style="width:${val/1.6}%"></i></div></div>`
  }).join('')
 }
 all('#receipt-years button').forEach(b=>b.onclick=()=>show(b.textContent))
 show(params().get('year')==='2019'?'2019':'2025')
 }
 if(page==='math'){
  const u=new URL(location.href)
  u.searchParams.delete('section')
  u.searchParams.delete('types')
  if(u.hash==='#calculator')u.hash='#crash-types'
  if(u.href!==location.href)history.replaceState(history.state,'',u)
 }
}
ready().catch(err=>{
 console.error(err)
 const target=$('#exhibit')||$('#history')||$('#sales')
 if(target)target.textContent=t('This exhibit could not load. Reload the page or use the data downloads.','No se pudo cargar esta exhibición. Recarga la página o descarga los datos.')
})
