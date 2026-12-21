const tabs=document.querySelector('.pu-tabs')
const choices=[...tabs.querySelectorAll('button')]
const bars=[...document.querySelectorAll('.pu-bar')].map(link=>({link,values:JSON.parse(link.dataset.values)}))
const full=document.querySelector('.pu-full')
const keys=['minute','five','line','inwood']
function compare(index){
 if(full){
  const url=new URL(full.href)
  if(index)url.searchParams.set('metric',keys[index])
  else url.searchParams.delete('metric')
  full.href=url
  for(const {link} of bars)link.search=url.search
 }
 document.querySelector('#pu-question').textContent=choices[index].dataset.heading
 const explanation=document.querySelector('#pu-explanation')
 if(explanation)explanation.textContent=choices[index].dataset.explanation
 choices.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
 for(const {link,values} of bars){
  const [num,width]=values[index]
  link.querySelector('strong').textContent=num
  link.querySelector('i').style.width=width+'%'
 }
}
tabs.hidden=false
choices.forEach((button,i)=>button.onclick=()=>compare(i))
// Keep old shared metric links usable without changing which schools each scene serves.
const metric=keys.indexOf(new URLSearchParams(location.search).get('metric'))
if(metric>0)compare(metric)
