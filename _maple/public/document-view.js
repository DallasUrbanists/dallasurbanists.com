// Track the same point on the document across zoom levels and screen rotations.
export function pagePosition(view){
 const axis=(pos,size,total)=>size>=total ? .5 : (pos+size/2)/total
 return {
  x:axis(view.scrollLeft,view.clientWidth,view.scrollWidth),
  y:axis(view.scrollTop,view.clientHeight,view.scrollHeight)
 }
}
export function focusPage(view,{x,y}){
 view.scrollLeft=x*view.scrollWidth-view.clientWidth/2
 view.scrollTop=y*view.scrollHeight-view.clientHeight/2
}

// Keep vertical reading, browser pinch zoom and zoomed-page panning native.
export function pageSwipe(view,turn){
 let start
 view.addEventListener('touchstart',event=>{
  start=event.touches.length===1&&view.scrollWidth<=view.clientWidth+1&&
   !(window.visualViewport?.scale>1)?event.touches[0]:null
 },{passive:true})
 view.addEventListener('touchcancel',()=>{start=null})
 view.addEventListener('touchend',event=>{
  if(!start)return
  const end=event.changedTouches[0]
  const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
  start=null
  if(Math.abs(dx)>Math.max(50,2*Math.abs(dy)))turn(dx<0?1:-1)
 },{passive:true})
}

export function toolbarTaps(bar){
 // Android may deliver touchend without a click just after a swipe. Only
 // translate a short, stationary, single-finger tap inside its own button.
 let tap,tapTime
 bar.addEventListener('touchstart',event=>{
  tapTime=event.timeStamp
  tap=event.touches.length===1?event.touches[0]:null
 },{passive:true})
 bar.addEventListener('touchcancel',()=>{tap=null})
 bar.addEventListener('touchend',event=>{
  const button=event.target.closest('button'),from=tap,to=event.changedTouches[0]
  tap=null
  if(!from||event.timeStamp-tapTime>500||!button||!event.cancelable||event.defaultPrevented)return
  if(Math.hypot(to.clientX-from.clientX,to.clientY-from.clientY)>10||
     !button.contains(document.elementFromPoint(to.clientX,to.clientY)))return
  event.preventDefault()
  button.click()
 },{passive:false})
}
