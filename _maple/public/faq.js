const $=s=>document.querySelector(s)
const es=document.documentElement.lang==='es'
const input=$('#question-search'),clear=$('#reset-faq')
const topics=[...document.querySelectorAll('.faqresults section')]
const answers=[...document.querySelectorAll('details.answer')]
const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').replace(/[’']/g,'').toLowerCase()
const terms=answers.map(a=>normalize([a.closest('section').querySelector('h2').textContent,a.querySelector('summary').textContent,a.querySelector('.answerbody').textContent].join(' ')))
function filter(){
 const q=normalize(input.value.trim())
 const words=q.split(/\s+/)
 let n=0
 answers.forEach((a,i)=>{
  a.hidden=!words.every(w=>terms[i].includes(w))
  if(!a.hidden)n++
 })
 topics.forEach(topic=>topic.hidden=!topic.querySelector('.answer:not([hidden])'))
 $('#no-answers').hidden=n>0
 $('.faqtools [role=status]').textContent=n+' / '+answers.length
 clear.hidden=!q
 $('.faqtools nav').hidden=!!q
}
$('.faqtools .search').hidden=false
function reset(){
 input.value=''
 filter()
 input.focus()
}
clear.onclick=reset
input.oninput=()=>{
 if(location.hash)history.replaceState(null,'',location.pathname)
 filter()
 if(!matchMedia('(max-width:800px)').matches&&$('.faqresults').getBoundingClientRect().top<0)$('.faqresults').scrollIntoView()
}
$('#search-more').onclick=()=>{$('#lookup').value=input.value;$('#find').click()}
function show(){
 const target=document.getElementById(location.hash.slice(1))
 if(!target)return
 if(target===document.getElementById('questions')){reset();target.scrollIntoView();return}
 if(!target.matches('details.answer,.faqresults section'))return
 if(target.hidden){input.value='';filter()}
 if(target.matches('details'))target.open=true
 target.scrollIntoView({block:'start'})
}
for(const a of answers){
 a.addEventListener('toggle',()=>{
  if(a.open)history.replaceState(null,'','#'+a.id)
  else if(location.hash==='#'+a.id)history.replaceState(null,'',location.pathname)
 })
 const share=a.querySelector('.answer-share')
 const label=share.textContent
 let timer
 share.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const href=share.href
  history.replaceState(null,'',href)
  try{
   await navigator.clipboard.writeText(href)
   share.textContent=es?'Enlace copiado':'Link copied'
   clearTimeout(timer)
   timer=setTimeout(()=>share.textContent=label,2200)
  }catch{window.prompt(label,href)}
 })
}
filter()
show()
window.addEventListener('hashchange',show)
