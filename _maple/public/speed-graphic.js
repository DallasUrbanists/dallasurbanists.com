// Part 3, Scene 5, Figures v6. All distances are diagram units.
// The motion illustrates the chart, not a real-world throw distance.
function point([x,y],angle,length) {
  const a=angle*Math.PI/180
  return [x+length*Math.cos(a),y+length*Math.sin(a)]
}

function flight(group,fast,i) {
  const [head,body,legs,arms]=group.children
  const height=(fast?92:54)+[0,-4,3,-2,2,-3,4,-1][i]
  const side=[0,1,-1,0,-1,1,0,-1][i]
  const g=9.81*124/1.74
  const up=Math.sqrt(2*height/g)
  const duration=up+Math.sqrt(2*(height+51)/g)
  const frames=Math.round(duration*30)

  // Interpolate the same shoulder, hip, knee and elbow poses as the film.
  return frame=>{
    const u=frame/frames
    function curve(initial,...keys) {
      let t=0, last=initial
      for(let j=0;j<keys.length;j+=2){
        if(u<=keys[j])return last+(keys[j+1]-last)*(u-t)/(keys[j]-t)
        t=keys[j]
        last=keys[j+1]
      }
      return last
    }
    function limb(root,a,b,n){
      function end(p,angle){
        const q=point(p,angle,n)
        q[1]=Math.min(q[1],127)
        return q
      }
      const joint=end(root,a)
      return 'M'+root+'L'+joint+'L'+end(joint,b)
    }
    const rebound=[0,3,4.5,4,2,0][frame-frames]||0
    const y=u<=1 ? 70-height+g*(u*duration-up)**2/2 : 121-rebound*(fast?1.4:1)
    const hip=[50+curve(i?-7:0,.21,3,.65,5,1,5,1.15,7),y]
    const tilt=curve(i?10:0,.08,-13,.23,fast?-48:-40,.46,fast?-96:-71,.68,fast?-116:-92,.87,-103,1,-90,1.075,-87,1.2,-90)
    const chest=point(hip,tilt-90,31)
    const [cx,cy]=point(chest,tilt-90+curve(0,.2,12,.52,-9,.8,-4,1,0,1.12,2,1.22,0),20)
    head.setAttribute('cx',cx)
    head.setAttribute('cy',Math.min(120,cy))
    body.setAttribute('d','M'+hip+'L'+chest)
    const spread=curve(i?2:7,.3,1,.75,0)
    const flex=curve(1,.32,.93,.7,.91,1,.88)
    const knee=-60+side*6
    legs.setAttribute('d',
      limb([hip[0]+spread,y],
        curve(i?55:90,.11,30,.28,-21,.51,fast?-65:-50,.75,fast?-82:-65,.93,knee-10,1.08,knee+4,1.21,knee),
        curve(i?62:90,.12,63,.3,8,.54,fast?-15:8,.72,6,.92,42,1.07,79+side*5,1.21,62-side*6),
        25*(flex+Math.max(0,Math.min(1,(u-.72)*4))*.12))+
      limb([hip[0]-spread,y],
        curve(i?106:90,.12,69,.27,28,.56,fast?-5:7,.77,fast?-28:-15,.95,-9,1.09,-4,1.21,7),
        curve(i?104:90,.12,83,.29,56,.53,23,.78,8,.97,37,1.07,10,1.21,7),
        25*(flex-.065*Math.min(1,u))))
    const shoulders=curve(9,.45,5,.86,3,1,3)
    arms.setAttribute('d',
      limb(point(chest,tilt,shoulders),
        curve(42,.17,20,.4,-50,.68,fast?-96:-69,.91,-54,1.05,-29,1.2,-20+side*5),
        curve(i?18:74,.16,8,.43,-14,.69,-44,.89,-4,1.08,43,1.2,23-side*5),17)+
      limb(point(chest,tilt+180,shoulders),
        curve(136,.2,155,.46,fast?176:162,.68,146,.9,104,1.06,35,1.22,5),
        curve(106,.18,120,.46,139,.7,103,.91,40,1.05,6,1.21,-1),17))
  }
}

function createRow(row) {
  const speed=Number(row.dataset.mph),target=Number(row.dataset.fatal)
  const approach=Number(row.dataset.approach),fill=Number(row.dataset.fill)
  const car=row.querySelector('.sg-car')
  const lost=row.querySelector('.sg-lost b'),alive=row.querySelector('.sg-alive b')
  const figures=Array.from(row.querySelectorAll('[data-figure]'))
  // A shared timeline drives the bar, the numbers and each person's cue.
  const shares=Array.from({length:fill},(_,i)=>target*(1-(1-(i+1)/fill)**2.25))
  const whole=Math.floor(target/10)
  const launches=figures.slice(0,whole).map((figure,i)=>({
    cue:shares.findIndex(p=>p*11.6>=i*116+(i?22:30)),
    pose:flight(figure.querySelector('.sg-flight'),speed===40,i)
  }))
  const split=shares.findIndex(p=>p*11.6>=whole*116+2)
  const stopAt=-31+(speed-20)*.8
  const end=approach+Math.max(fill+5,...launches.map(({cue})=>cue+48))
  let request=0,prior=-1

  function paint(tick) {
    if(tick===prior)return
    prior=tick
    const f=tick-approach
    car.setAttribute('transform','translate('+(stopAt+410*Math.min(0,f/approach))+' 0)')
    if(f<0)return
    row.classList.add('sg-hit')
    const share=shares[Math.min(f,fill-1)]
    const pct=Math.round(share)
    row.style.setProperty('--loss',share+'%')
    row.classList.toggle('sg-tiny',share<4.3)
    row.classList.toggle('sg-wide',pct>=27)
    row.classList.toggle('sg-narrow',pct>70)
    lost.textContent=pct+'%'
    alive.textContent=(100-pct)+'%'
    figures.forEach((el,i)=>{
      let state='survived'
      if(i===whole && f>=split)state='split'
      if(i<whole && f>=launches[i].cue){
        state='lost'
        launches[i].pose(f-launches[i].cue+1)
      }
      if(el.dataset.state!==state)el.dataset.state=state
    })
    if(f>=fill-1)row.classList.add('sg-complete')
  }
  function reset(){
    cancelAnimationFrame(request)
    request=0
    row.classList.remove('sg-hit','sg-complete','sg-running','sg-narrow','sg-wide','sg-tiny')
    row.style.removeProperty('--loss')
    lost.textContent=''
    alive.textContent=''
    figures.forEach(el=>delete el.dataset.state)
    prior=-1
    paint(0)
  }
  function finish(){
    cancelAnimationFrame(request)
    request=0
    paint(end)
    row.classList.remove('sg-running')
  }
  function run(reduced){
    reset()
    if(reduced){finish();return}
    row.classList.add('sg-running')
    const start=performance.now()
    function advance(now){
      const tick=Math.max(0,Math.floor((now-start)*.03))
      if(tick>=end){finish();return}
      paint(tick)
      request=requestAnimationFrame(advance)
    }
    request=requestAnimationFrame(advance)
  }
  return {run,reset,settle(){if(request)finish()}}
}

function mountImpact(root) {
  const rows=Array.from(root.querySelectorAll('[data-speed]'))
  const playLabels=rows.map(row=>row.getAttribute('aria-label'))
  const players=rows.map(createRow)
  const reset=root.querySelector('.sg-reset')
  const result=root.querySelector('.sg-outcome')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function select(mph){
    rows.forEach(row=>row.setAttribute('aria-pressed',String(row.dataset.speed===mph)))
  }
  function remember(mph){
    const url=new URL(location.href)
    if(mph)url.searchParams.set('speed',mph)
    else url.searchParams.delete('speed')
    history.replaceState(history.state,'',url)
  }
  function clear(){
    players.forEach(player=>player.reset())
    rows.forEach((row,i)=>{
      row.removeAttribute('aria-description')
      row.setAttribute('aria-label',playLabels[i])
    })
    result.textContent=''
    reset.disabled=true
    select(null)
  }
  function show(i,instant){
    const row=rows[i]
    // Keep earlier results available for comparison, with just one row moving.
    players.forEach((player,j)=>{if(j!==i)player.settle()})
    players[i].run(instant)
    reset.disabled=false
    row.setAttribute('aria-label',row.dataset.replay)
    row.setAttribute('aria-description',row.dataset.result)
    result.textContent=row.dataset.result
    select(row.dataset.speed)
  }
  function restore(){
    const mph=new URL(location.href).searchParams.get('speed')
    const i=rows.findIndex(row=>row.dataset.speed===mph)
    clear()
    // A shared result is readable on arrival. Only a click requests a replay.
    if(i!==-1)show(i,true)
  }
  rows.forEach((row,i)=>row.addEventListener('click',()=>{
    show(i,reduced.matches)
    remember(row.dataset.speed)
  }))
  reset.addEventListener('click',()=>{
    clear()
    remember(null)
    rows[0].focus({preventScroll:true})
  })
  const settle=()=>players.forEach(player=>player.settle())
  reduced.addEventListener('change',()=>{if(reduced.matches)settle()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()})
  window.addEventListener('popstate',restore)
  restore()
  root.querySelector('.sg-static').hidden=true
  root.querySelector('.sg-interactive').hidden=false
}
document.querySelectorAll('[data-speed-impact]').forEach(mountImpact)
