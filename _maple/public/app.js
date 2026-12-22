import './find.js'
import {contentAccordion} from './library-accordion.js'
const disclosures=contentAccordion(document.querySelector('main'))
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
const menu=$('.menu'),mainNav=$('#mainnav'),groups=all('#mainnav .nav-group')
const menuLabel=menu.getAttribute('aria-label')
const mobile=matchMedia('(max-width:1239px)')
// On short screens a Play button can be visible while its animation is off screen.
// Only move the page when needed and keep the tapped control within reach.
const landscape=matchMedia('(orientation:landscape) and (max-height:500px)')
const playbackViews=[
 ['.modelbox','.stage'],['.tr-scene','.tr-viewport'],['.ride-map','.rm-window'],
 ['.tm-view','svg'],['.cf','.cf-label'],['.cw-panel','.cw-strip'],['.rd-photos','.street-frames']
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
// Native disclosures work with keyboard, touch and pointer. Keep the
// top-level choices visible when opening the menu on a narrow screen.
function closeGroups(except){
 for(const group of groups)if(group!==except)group.open=false
}
function nav(on){
 closeGroups()
 menu.setAttribute('aria-label',on?t('Close menu','Cerrar menú'):menuLabel)
 menu.setAttribute('aria-expanded',String(on))
 $('.mast').classList.toggle('open',on)
 if(on){
  mainNav.scrollTop=0
  mainNav.querySelector('summary').focus({preventScroll:true})
 }
}
function revealGroup(){
 const group=groups.find(item=>item.open)
 if(!group||!mobile.matches)return
 const top=group.offsetTop
 if(top+group.offsetHeight>mainNav.scrollTop+mainNav.clientHeight||top<mainNav.scrollTop)
  mainNav.scrollTop=top
}
for(const group of groups)group.addEventListener('toggle',()=>{
 if(!group.open)return
 closeGroups(group)
 revealGroup()
})
// Rotating the phone can leave the open links below the shorter viewport.
window.addEventListener('resize',revealGroup)
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return
 const active=groups.find(group=>group.open)
 if(active){
  active.open=false
  active.querySelector('summary').focus()
 }else if(menu.getAttribute('aria-expanded')==='true'){
  nav(false)
  menu.focus()
 }
})
document.addEventListener('click',event=>{
 if(menu.contains(event.target))return
 if(!mainNav.contains(event.target)||event.target.closest('a'))nav(false)
})
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('focusin',event=>{
 if(!event.target.closest('.mast'))nav(false)
 else if(!mobile.matches)closeGroups(event.target.closest('.nav-group'))
})
mobile.addEventListener('change',()=>nav(false))
if(['watch','transcript'].includes(page)){
 import('./film.js').then(m=>m.init())
}
const normalize=str=>str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'')
if(page==='playback'){
 const scenes=all('.scene')
 for(const scene of scenes)scene.ontoggle=()=>{
  const v=scene.querySelector('video')
  if(!scene.open){v.pause();if(location.hash==='#'+scene.id)history.replaceState(null,'',location.pathname+location.search);return}
  v.preload='metadata'
  history.replaceState(null,'','#'+scene.id)
 }
 function revealScene(){
  const scene=scenes.find(s=>s.id===location.hash.slice(1))
  if(scene)disclosures.open(scene)
 }
 revealScene()
 window.addEventListener('hashchange',revealScene)
}
// Give feedback at the tap target even when the instructions are below the fold.
function shareControls(button,status,kind,read,success,manual){
 const group=button.parentElement,share=group.querySelector('[data-native-share]')
 // A draft already includes the URL. Never reattach a link the writer changed or removed.
 const payload=()=>({[kind]:read()})
 const native=share&&matchMedia('(any-pointer: coarse)').matches&&typeof navigator.share==='function'
  &&(!navigator.canShare||navigator.canShare(payload()))
 let timer,sharing=false
 if(native){
  group.classList.add('has-share')
  share.hidden=false
  if(kind==='url')button.querySelector('span').textContent=t('Copy link','Copiar enlace')
  else status.textContent=t('Share opens your phone’s menu with the message above. You choose who receives it.','Compartir abre el menú de tu teléfono con el mensaje de arriba. Tú eliges a quién enviarlo.')
  share.onclick=async()=>{
   if(sharing||!read().trim())return
   reset()
   sharing=true
   try{await navigator.share(payload())}
   catch(error){
    if(error.name!=='AbortError'){
     status.textContent=kind==='url'
      ?t('Couldn’t open the share menu. Use Copy link instead.','No se pudo abrir el menú. Usa Copiar enlace.')
      :t('Couldn’t open the share menu. Use Copy message instead.','No se pudo abrir el menú. Usa Copiar mensaje.')
     status.scrollIntoView({block:'nearest'})
    }
   }finally{sharing=false}
  }
 }
 const hint=status.textContent
 function reset(){
  clearTimeout(timer)
  delete button.dataset.copied
  if(status.textContent!==hint)status.textContent=hint
  button.disabled=!read().trim()
  if(native)share.disabled=button.disabled
 }
 button.hidden=false
 reset()
 button.onclick=async()=>{
  const text=read()
  reset()
  if(button.disabled)return
  try{await navigator.clipboard.writeText(text)}
  catch{
   if(read()===text)manual(text)
   return
  }
  if(read()!==text)return
  button.dataset.copied=t('✓ Copied','✓ Copiado')
  status.textContent=success
  timer=setTimeout(reset,2600)
 }
 return reset
}
for(const root of all('.film-share')){
 const button=root.querySelector('[data-copy-link]'),link=root.querySelector('a'),status=root.querySelector('[role=status]')
 shareControls(button,status,'url',()=>link.href,t('Link copied.','Enlace copiado.'),text=>{
  const box=document.createElement('input')
  box.readOnly=true
  box.value=text
  box.setAttribute('aria-label',button.textContent)
  status.textContent=t('Copy this link. ','Copia este enlace. ')
  status.append(box)
  box.select()
  box.scrollIntoView({block:'nearest'})
 })
}
if($('#copy')&&$('#letter')){
 const box=$('#letter'),status=$('#copy-info')
 const reset=shareControls($('#copy'),status,'text',()=>box.value,
  t('Invitation copied. Paste it into a text, email or group chat.','Invitación copiada. Pégala en un mensaje de texto, un correo o un chat de grupo.'),()=>{
   status.textContent=t('Copy the selected text with your device’s Copy command.','Usa la función Copiar de tu dispositivo con el texto seleccionado.')
   box.select()
   box.scrollIntoView({block:innerHeight<400?'start':'center',behavior:'instant'})
  })
 box.addEventListener('input',reset)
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
