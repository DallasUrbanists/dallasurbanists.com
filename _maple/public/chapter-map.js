// Reuse the exhibit in its own document so its dialogs and URL stay independent
// of the chapter player. Keep copied crash links pointed at the full exhibit.
const frame=document.querySelector('iframe[data-crash-map]')
let observer
function mountMap(){
 const doc=frame.contentDocument
 const panel=doc?.getElementById('crash-map')
 if(!panel||doc.documentElement.hasAttribute('data-map-only'))return
 doc.documentElement.setAttribute('data-map-only','')
 const style=doc.createElement('style')
 style.textContent=`
 body>:not(main,dialog,script),.page>.heading,.ch>.ch-stories,.ch>.ch-jumps,
 .ch-main>:not(#crash-map),.page:before,.ch-work>form{display:none!important}
 body[data-page=crash-history] .page{display:block;width:100%;min-height:0;padding:0}
 #crash-map{margin:0}
 `
 doc.head.append(style)
 const fit=()=>{
  if(doc.fullscreenElement||panel.classList.contains('ch-expanded'))return
  frame.style.height=Math.ceil(panel.getBoundingClientRect().height)+'px'
 }
 observer?.disconnect()
 observer=new ResizeObserver(fit)
 observer.observe(panel)
 fit()
}
if(frame){
 frame.addEventListener('load',mountMap)
 if(frame.contentDocument?.readyState==='complete')mountMap()
}
