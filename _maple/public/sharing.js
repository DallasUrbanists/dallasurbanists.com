// The same mobile capability check and cancellation behavior apply to every share target.
export const shareShape='<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>'
const chain='<path d="M10 13a5 5 0 0 0 7 .4l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.4l-4 4a5 5 0 0 0 7 7l2-2"/>'
export function canShare(data){
 return matchMedia('(any-pointer: coarse)').matches&&typeof navigator.share==='function'
  &&(!navigator.canShare||navigator.canShare(data))
}
// Cancellation is deliberate. Only offer a fallback if the share sheet failed.
export async function openShare(data){
 try{await navigator.share(data);return true}
 catch(error){return error.name==='AbortError'}
}
// A fragment is invisible to a social crawler. The same path builder runs in the
// static generator and the share controls, so copied links cannot drift apart.
export function sharePath(path,anchor){
 return anchor?path.replace(/([^/]+)\/$/,'share/$1/'+encodeURIComponent(anchor)+'/'):path
}
export const metricKeys=['minute','five','line','inwood']
export const comparisonId=key=>key&&key!==metricKeys[0]?'compare-'+key:'compare'
export function pageURL(anchor=''){
 const url=new URL(document.querySelector('link[rel=canonical]').href)
 url.pathname=sharePath(url.pathname,anchor)
 return url
}
export function shareIcon(native=true){
 return `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${native?shareShape:chain}</svg>`
}
const t=(en,es)=>document.documentElement.lang==='es'?es:en
let timeout
async function copyLink(url){
 try{await navigator.clipboard.writeText(url)}
 catch{window.prompt(t('Copy this link','Copia este enlace'),url);return}
 let toast=document.querySelector('.link-toast')
 if(!toast){
  toast=document.createElement('div')
  toast.className='link-toast'
  toast.setAttribute('role','status')
  document.body.append(toast)
 }
 toast.textContent=t('Link copied','Enlace copiado')
 clearTimeout(timeout)
 timeout=setTimeout(()=>toast.textContent='',2200)
}
// Resolve state at tap time. Compact controls also work as copy buttons on desktop.
export function linkButton(title,read,copyTitle){
 const native=canShare({url:pageURL().href})
 if(!native&&!copyTitle)return null
 const button=document.createElement('button')
 button.type='button'
 button.className='direct-share'
 button.innerHTML=shareIcon(native)
 if(!copyTitle)button.append(t('Share','Compartir'))
 button.title=native?title:copyTitle
 button.setAttribute('aria-label',button.title)
 let busy=false
 button.onclick=async()=>{
  if(busy)return
  const url=read().href
  busy=true
  try{
   if(!native)await copyLink(url)
   else if(!await openShare({url}))window.prompt(t('Copy this link','Copia este enlace'),url)
  }finally{busy=false}
 }
 return button
}
