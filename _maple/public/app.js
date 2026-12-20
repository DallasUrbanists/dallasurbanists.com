const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a,page=document.body.dataset.page
const params=()=>new URLSearchParams(location.search)
function param(k,v){
 const u=new URL(location.href)
 if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)
 history.replaceState(null,'',u)
}
const language=$('#language')
language.addEventListener('click',()=>{language.search=location.search;language.hash=location.hash})
const menu=$('.menu')
function nav(on){menu.setAttribute('aria-expanded',String(on));$('.mast').classList.toggle('open',on)}
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',event=>{if(event.key==='Escape')nav(false)})
const player=$('#player'), modal=$('#cinema')
let frame,playing,active,poll
const cues=all('.cue')
const selected=(node,scroll=false)=>{
 if(!node)return
 if(active!==node){active?.classList.remove('current');active=node;node.classList.add('current')}
 if(scroll)node.scrollIntoView({block:'center'})
}
if(player){
 const code=player.dataset.film
 const yt='https://www.youtube-nocookie.com'
 const command=(func,args=[])=>frame?.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),yt)
 function load(seconds=0){
  if(!code){if(modal)player.querySelector('video').play().catch(()=>{});return}
  if(frame){command('seekTo',[seconds,true]);command('playVideo');return}
  frame=document.createElement('iframe')
  frame.title='Maple Avenue'
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen=true
  frame.src=`${yt}/embed/${code}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&start=${Math.floor(seconds)}&autoplay=1&playsinline=1&hl=${es?'es':'en'}`
  frame.addEventListener('load',()=>{clearInterval(poll);poll=setInterval(()=>frame?.contentWindow.postMessage(JSON.stringify({event:'listening',id:'maple'}),yt),800)})
  player.replaceChildren(frame)
 }
 window.addEventListener('message',event=>{
  if(event.origin!==yt||event.source!==frame?.contentWindow||!cues.length)return
  let d
  try{d=JSON.parse(event.data)}catch{return}
  if(!d.info||typeof d.info.currentTime!=='number')return
  const cue=cues.findLast(c=>Number(c.dataset.time)<=d.info.currentTime)
  if(cue!==active&&cue&&!cue.hidden){selected(cue,$('#follow')?.checked);playing=cue}
 })
 if(modal){
  $('#openfilm').onclick=()=>{modal.showModal();load()}
  modal.querySelector('button').onclick=()=>modal.close()
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
  modal.onclose=()=>{player.querySelector('video')?.pause();command('pauseVideo')}
 }else{
  if(code){
   $('.loadfilm').onclick=()=>load(Number(active?.dataset.time||0))
   $('.jump').insertAdjacentHTML('beforebegin',`<label><input type="checkbox" id="follow"> ${t('Follow the transcript','Seguir la transcripción')}</label>`)
  }
  for(const a of all('.stamp,.jump a'))a.onclick=e=>{
   const cue=document.getElementById(a.hash.slice(1));if(!cue)return
   e.preventDefault()
   if(cue.hidden){$('.search input').value='';$('.search input').dispatchEvent(new Event('input'))}
   history.replaceState(null,'',a.hash)
   selected(cue,true)
   if(code)load(+cue.dataset.time)
  }
  if(location.hash)selected(document.getElementById(location.hash.slice(1)),true)
 }
}
const search=$('.search input')
if(search){
 const normalize=str=>str.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 const rows=all('.filterlist .ref,.filterlist .cue')
 const text=rows.map(r=>normalize(r.textContent))
 function filter(){
  const query=normalize(search.value.trim()).split(/\s+/)
  let n=0
  rows.forEach((r,i)=>{r.hidden=!query.every(q=>text[i].includes(q));if(!r.hidden)n++})
  all('.filterlist section').forEach(s=>s.hidden=!s.querySelector('.ref:not([hidden])'))
  $('.search span').textContent=n+' / '+rows.length
  param('q',search.value.trim())
 }
 search.value=params().get('q')||''
 search.oninput=filter;filter()
 all('.sourcegrid aside a').forEach(a=>a.onclick=()=>{search.value='';filter()})
}
if(page==='playback'){
 const scenes=all('.scene')
 for(const scene of scenes)scene.ontoggle=()=>{
  const v=scene.querySelector('video')
  if(!scene.open){v.pause();return}
  scenes.forEach(s=>{if(s!==scene)s.open=false})
  v.preload='metadata'
  history.replaceState(null,'','#'+scene.id)
 }
 const initial=scenes.find(s=>s.id===location.hash.slice(1))
 if(initial){initial.open=true;initial.scrollIntoView()}
}
if(page==='action'){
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
 if(page==='road-diet'){
  const show=mph=>{
   param('speed',mph)
   const fatal=({20:5,30:45,40:85})[mph]
   all('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.speed===mph))
   $('.speedbar i').style.width=(100-fatal)+'%'
   $('.estimate').textContent=`${100-fatal}% ${t('survival','supervivencia')} · ${fatal}% ${t('fatality','mortalidad')}`
  }
  all('[data-speed]').forEach(b=>b.onclick=()=>show(b.dataset.speed))
  show(['20','30','40'].includes(params().get('speed'))?params().get('speed'):'20')
 }
 if(page==='timeline'){
 const labels={all:t('All','Todo'),community:t('Community','Comunidad'),commerce:t('Commerce','Comercio'),design:t('Street design','Diseño vial'),crashes:t('Crash records','Choques'),greenville:'Greenville',future:t('Projections','Proyecciones')}
 $('#topics').innerHTML=Object.entries(labels).map(([k,v])=>`<button data-id="${k}">${v}</button>`).join('')
 const select=k=>{
  param('topic',k==='all'?null:k)
  all('#topics button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===k))
  all('#history article').forEach(a=>{
   a.hidden=k!=='all'&&a.dataset.topic!==k
   a.querySelector('small').textContent=labels[a.dataset.topic]
  })
 }
 all('#topics button').forEach(b=>b.onclick=()=>select(b.dataset.id))
 select(Object.hasOwn(labels,params().get('topic'))?params().get('topic'):'all')
 document.getElementById(location.hash.slice(1))?.scrollIntoView()
 }
 if(page==='compare'){
 import('./locator.js').then(({mount})=>mount($('#locator'),es))
 const rows=(await (await fetch('/maple/data/comparison.csv')).text()).trim().split(/\r?\n/).slice(1).map(x=>x.split(','))
 function show(year){
  param('year',year)
  all('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===year))
  $('#sales').innerHTML=rows.map(([street,base,end,p])=>{
   const val=year==='2019'?base:end
   return `<div class="sale"><strong>${street}</strong><span>${val} ${year==='2019'?'':`(${p>0?'+':''}${p}%)`}</span><div><i style="width:${val/1.6}%"></i></div></div>`
  }).join('')
 }
 all('.choices button').forEach(b=>b.onclick=()=>show(b.textContent))
 show(params().get('year')==='2019'?'2019':'2025')
 }
 if(page==='math'){
 const dataset=(await (await fetch('/maple/data/types.csv')).text()).trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
 const labels=['En ángulo recto','Giro a la izquierda','Alcance','Roce lateral','Un solo vehículo','Giro a la derecha','Persona fuera de un vehículo','Frontal','Otros','Giros a la derecha e izquierda']
 const inputs=params().has('types')?params().get('types').split('.'):['0','1','2','3']
 $('#types').innerHTML=dataset.map((row,i)=>`<label><input type="checkbox" ${inputs.includes(String(i))?'checked':''}><span>${t(row[0],labels[i])}</span><i></i><b></b></label>`).join('')
 const section=$('#segment')
 section.value=/^[0-4]$/.test(params().get('section'))?params().get('section'):'0'
 function calculate(){
  let total=0,count=0
  const keys=[]
  all('#types label').forEach((l,i)=>{
   const x=+dataset[i][+section.value||5]
   total+=x
   if(l.firstElementChild.checked){count+=x;keys.push(i)}
   l.querySelector('b').textContent=x
   l.querySelector('i').style.width=x/Math.max(...dataset.map(row=>+row[+section.value||5]))*100+'%'
  })
  $('#sum').textContent=`${count} ÷ ${total} = ${(100*count/total).toFixed(1)}%`
  param('section',section.value);param('types',keys.join('.')||'none')
 }
 section.onchange=calculate;$('#types').onchange=calculate;calculate()
 }
}
ready().catch(err=>{
 console.error(err)
 const target=$('#exhibit')||$('#history')||$('#types')||$('#sales')
 if(target)target.textContent=t('This exhibit could not load. Reload the page or use the data downloads.','No se pudo cargar esta exhibición. Recarga la página o descarga los datos.')
})
