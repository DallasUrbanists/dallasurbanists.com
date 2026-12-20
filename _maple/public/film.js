export function init(){
 const $=sel=>document.querySelector(sel)
 const all=sel=>[...document.querySelectorAll(sel)]
 const es=document.documentElement.lang==='es',t=(en,span)=>es?span:en
 const player=$('#player'),code=player?.dataset.film
 const reader=$('.film-reader')
 const rows=all(reader?'.cue':'.film-guide li')
 const stamp=node=>Number(node.dataset.time)
 const isLinkClick=e=>!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0
 let current,frame,listenTimer,seconds=rows.map(stamp)
 const urlFor=node=>location.origin+location.pathname+'#'+node.id
 const select=(node,scroll=false)=>{
  if(!node)return
  if(current!==node){
   current?.classList.remove('current')
   current=node
   current.classList.add('current')
  }
  if(scroll)node.scrollIntoView({block:'center'})
 }
 const initial=()=>rows.find(node=>node.id===location.hash.slice(1))
 const focusHash=()=>{
  const row=initial()
  if(row)select(row,!!reader)
 }
 focusHash()

 // The embed is created only on an explicit play request. Keep ordinary
 // YouTube links available even on networks that block third-party frames.
 if(code){
  const target='https://www.youtube-nocookie.com'
  const send=payload=>frame?.contentWindow?.postMessage(JSON.stringify(payload),target)
  const seek=sec=>{
   if(frame){
    send({event:'command',func:'seekTo',args:[sec,true]})
    send({event:'command',func:'playVideo',args:[]})
   }else{
    if(!reader){
     fetch('/maple/data/transcript.json').then(r=>r.json()).then(data=>{seconds=data.map(c=>c.t)}).catch(()=>{})
    }
    frame=document.createElement('iframe')
    frame.title='Maple Avenue · Dallas Urbanists'
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
    frame.allowFullscreen=true
    frame.src=target+'/embed/'+code+'?enablejsapi=1&origin='+encodeURIComponent(location.origin)+'&start='+Math.floor(sec)+'&autoplay=1&playsinline=1&hl='+(es?'es':'en')
    frame.addEventListener('load',()=>{
     clearInterval(listenTimer)
     let tries=0
     const hello=()=>{
      send({event:'listening',id:'maple'})
      if(++tries>=20)clearInterval(listenTimer)
     }
     listenTimer=setInterval(hello,500)
     hello()
    })
    player.replaceChildren(frame)
   }
   const box=player.getBoundingClientRect()
   if(box.top<0||box.bottom>innerHeight)player.scrollIntoView({block:'start'})
  }
  const now=$('#read-now')
  window.addEventListener('message',event=>{
   if(event.origin!==target||event.source!==frame?.contentWindow)return
   let info
   try{info=JSON.parse(event.data)?.info}catch{return}
   if(!Number.isFinite(info?.currentTime))return
   clearInterval(listenTimer)
   const active=rows.findLast(row=>stamp(row)<=info.currentTime)
   if(active&&current!==active&&!active.hidden){
    select(active,!!$('#follow')?.checked)
   }
   if(now){
    const s=seconds.findLast(sec=>sec<=info.currentTime)??0
    now.hash='t'+Math.floor(s)
    now.hidden=false
   }
  })
  $('.loadfilm').onclick=()=>seek(current?stamp(current):0)
  all('[data-play]').forEach(a=>a.addEventListener('click',e=>{
   if(!isLinkClick(e))return
   e.preventDefault()
   const row=a.closest('[data-time]')
   const u=new URL(location.href)
   u.hash=row.id
   history.replaceState(null,'',u)
   select(row)
   seek(stamp(row))
  }))
 }
 if(!reader){
  // Bookmarks created before the film guide and reader were separated.
  if(/^#t\d+$/.test(location.hash)&&!initial()){
   const readerURL=new URL($('.film-actions a').href)
   readerURL.hash=location.hash
   location.replace(readerURL)
   return
  }
  window.addEventListener('hashchange',focusHash)
  return
 }

 const q=$('.film-filters .search input')
 const speaker=$('#which-speaker'),chapter=$('#which-chapter')
 const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'")
 const normalize=s=>fold(s).replace(/'/g,'')
 const passages=rows.map(row=>row.querySelector('.spoken'))
 const original=passages.map(p=>p.textContent)
 const text=rows.map((row,i)=>normalize([original[i],row.dataset.speaker,row.querySelector('.stamp').textContent].join(' ')))
 const mark=(i,terms)=>{
  const p=passages[i]
  if(!terms[0]){
   if(p.childElementCount)p.textContent=original[i]
   return
  }
  const parts=original[i].split(/(\s+)/)
  p.replaceChildren(...parts.map(word=>{
   if(!terms.some(term=>normalize(word).includes(term)))return word
   const hit=document.createElement('mark')
   hit.textContent=word
   return hit
  }))
 }
 const groups=all('.film-group'),clear=all('[data-clear]')
 const params=new URL(location.href).searchParams
 q.value=params.get('q')||''
 speaker.value=params.get('speaker')||''
 chapter.value=params.get('chapter')||''
 if(speaker.selectedIndex<0)speaker.selectedIndex=0
 if(chapter.selectedIndex<0)chapter.selectedIndex=0
 const count=$('#hit-count')
 const empty=$('#no-passages')
 const syncURL=(hash='')=>{
  const u=new URL(location.href)
  for(const [key,val] of [['q',q.value.trim()],['speaker',speaker.value],['chapter',chapter.value]]){
   if(val)u.searchParams.set(key,val)
   else u.searchParams.delete(key)
  }
  u.hash=hash
  history.replaceState(null,'',u)
 }
 const filter=()=>{
  const terms=normalize(q.value.trim()).split(/\s+/)
  let n=0
  rows.forEach((row,i)=>{
   row.hidden=!!((chapter.value&&row.dataset.chapter!==chapter.value)||(speaker.value&&row.dataset.speaker!==speaker.value)||!terms.every(term=>text[i].includes(term)))
   if(!row.hidden){
    n++
    mark(i,terms)
   }
  })
  groups.forEach(group=>group.hidden=!group.querySelector('.cue:not([hidden])'))
  empty.hidden=!!n
  count.textContent=t(n+' of '+rows.length+' passages',n+' de '+rows.length+' pasajes')
  clear[0].hidden=!(q.value||speaker.value||chapter.value)
 }
 const reset=()=>{
  q.value=speaker.value=chapter.value=''
  filter()
 }
 const update=()=>{
  filter()
  syncURL()
  if(!code){
   current?.classList.remove('current')
   current=null
  }
  const top=$('.film-passages')
  if(top.getBoundingClientRect().top<0)top.scrollIntoView({block:'start'})
 }
 for(const control of [q,chapter,speaker])control.addEventListener(control===q?'input':'change',update)
 clear.forEach(button=>button.onclick=()=>{
  reset()
  update()
  q.focus()
 })
 filter()
 reader.classList.add('ready')
 const restore=()=>{
  const row=initial()
  // A direct link to a passage takes priority over stale or translated filters.
  if(row?.hidden){reset();syncURL(row.id)}
  focusHash()
  if(location.hash==='#find-passage')q.focus()
 }
 restore()
 window.addEventListener('hashchange',restore)
 if(!code)all('.stamp').forEach(a=>a.onclick=e=>{
  if(!isLinkClick(e))return
  e.preventDefault()
  const row=a.closest('.cue')
  reset()
  syncURL(row.id)
  select(row,true)
 })
 let timeout
 $('.film-passages').addEventListener('click',async e=>{
  const button=e.target.closest('.share-cue')
  if(!button)return
  const row=button.closest('.cue')
  const url=urlFor(row)
  const status=$('.copy-status')
  try{
   await navigator.clipboard.writeText(url)
   status.textContent=t('Link copied','Enlace copiado')+' · '+row.querySelector('.stamp').textContent
   clearTimeout(timeout)
   timeout=setTimeout(()=>{status.textContent=''},2600)
  }catch{
   window.prompt(t('Copy this link','Copia este enlace'),url)
  }
 })
}
