import { guidebook } from './notes.js'
import { walkMinutes } from './pace.js'
import { chart,shortName } from './chart.js'
import { t,read,store } from '../language.js'
import { origin,places,districts,directory,campusCode } from './places.js'
import { streetSource,modelSource,horizonSource } from './world.js'
import { welcomeHeight } from './welcome-path.js'
import { wayfinding,clearDeck,approachFlight } from './landmark/route.js'

const $=id=>document.getElementById(id)
const distance=(p,x,z)=>Math.hypot(p.x-x,p.z-z)
const units=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
const length=path=>path.reduce((d,p,i)=>i?d+Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]):0,0)
const local=p=>t(p.zh,p.en)
const name=p=>t(p.zh,shortName(p))
const viewSize=()=>getComputedStyle($('list-toggle')).display!=='none'
function near(x,z){
  let best=Infinity,place=origin
  for(const p of places){
    if(p.below)continue
    const n=distance(p,x,z)
    if(n<best){best=n;place=p}
  }
  return {place,best}
}
function neighbourhood(x,z,p,d){
  if(x>74&&x<174&&z>79&&z<148&&welcomeHeight(x,z)>0)return t('医学院连廊','UTSU Welcome Path')
  if(d<38)return name(p)
  if(Math.hypot(x,z)<78)return 'Front Campus'
  if(Math.abs(x+176)<21&&z<325)return 'St. George St'
  if(Math.abs(z-307)<25)return 'College St'
  if(Math.abs(z+718)<23)return 'Bloor St W'
  if(Math.abs(x+502)<28)return 'Spadina Ave'
  if(x>202&&x<412&&z> -390&&z<11)return 'Queen’s Park'
  if(x>130&&x<179&&z> -702&&z< -333)return t('哲人小径','Philosopher’s Walk')
  if(x> -92&&x<47&&z> -305&&z< -197)return 'Back Campus'
  if(x> -44&&x<65&&z> -711&&z< -521)return t('校队体育场','Varsity Stadium')
  if(x> -16&&x<15&&z>107&&z<309)return 'King’s College Rd'
  if(Math.abs(z+324)<18&&x> -202&&x<225)return 'Hoskin Ave'
  return d<104?local(districts[p.group]):'St. George'
}

export function navigatorUI(city,position,go,notify){
  const {data,nav}=city,dialog=$('atlas'),map=$('map'),input=$('place-query'),list=$('directory'),card=$('place-card')
  const seen=new Set(read('campus-stops','').split(',').filter(k=>places.some(p=>p.id===k)))
  const plot=chart(map,data)
  const route=wayfinding(nav,city.landmark)
  const clearGarage=(x,z,a,b,room)=>clearDeck(x,z,a,b,room,city.landmark.inGarage)
  let selected=null,preview=null,guide=null,directions=null,visible=places,pending=false,remaining=0
  let player=position(),lastCheck=Infinity,lastZ=Infinity,lastAngle=Infinity,lastLevel,lastFlight
  let lastPark=0
  const bearing=$('bearing')
  const controls=$('places')
  function save(p) {
    if(seen.has(p.id))return
    seen.add(p.id);store('campus-stops',[...seen].join(','))
  }
  function download(id,path){
    $(id).href=path.endsWith('.bin')?path:'data:application/octet-stream;base64,'+path
  }
  download('source-streets',streetSource);download('source-blocks',modelSource);download('source-skyline',horizonSource)
  function stopGuide(){
    guide=directions=null;bearing.hidden=true;lastCheck=Infinity
  }
  function reset(p=origin){
    stopGuide();selected=preview=null
    save(p);go(p)
  }
  const sizeCard=()=>card.hidden?0:card.offsetHeight+26
  function paint(){
    if(!dialog.open)return
    plot.draw({player,selected,route:preview,card:sizeCard(),visible,seen,cars:city.landmark.fleet.cars})
  }
  function schedule(){
    if(pending)return
    pending=true
    requestAnimationFrame(()=>{pending=false;paint()})
  }
  function resized(){
    if(!dialog.open)return
    plot.resize();schedule()
  }
  const listeners=new AbortController()
  const observer=new ResizeObserver(resized)
  observer.observe(map)
  function expand(yes){
    controls.classList.toggle('open',yes)
    $('list-toggle').setAttribute('aria-expanded',String(yes))
  }
  function populate(){
    list.replaceChildren()
    let previous=-1
    visible=directory(input.value)
    $('map-progress').textContent=t('已到访 '+seen.size+' / '+places.length,seen.size+' / '+places.length+' visited')
    if(!visible.length){
      const p=document.createElement('p')
      p.textContent=t('没有匹配的地点。试试 BA 或图书馆。','No matches. Try BA or Library.')
      list.append(p)
    }
    for(const p of visible){
      if(previous!==p.group&&!input.value){
        const h=document.createElement('h3')
        h.textContent=local(districts[p.group]);list.append(h);previous=p.group
      }
      const btn=document.createElement('button')
      btn.dataset.place=p.id
      btn.setAttribute('aria-pressed',String(p===selected))
      const code=document.createElement('b'),label=document.createElement('span'),d=document.createElement('small')
      code.textContent=campusCode(p)
      if(code.textContent.length>4)code.dataset.long=''
      if(seen.has(p.id))code.className='seen'
      label.textContent=local(p)
      d.textContent=units(distance(p,player.x,player.z))
      btn.append(code,label,d)
      btn.onclick=()=>pick(p)
      list.append(btn)
    }
  }
  function pick(p,focus=true){
    selected=p
    card.hidden=!p
    preview=null
    if(p) {
      if(viewSize()){input.blur();expand(false)}
      const {x,z}=player
      preview=route(player,p)
      const d=preview?length(preview):distance(p,x,z)
      $('place-name').textContent=local(p)
      $('place-story').textContent=local(guidebook.get(p.id))
      $('place-away').textContent=(campusCode(p)+'  ·  ')+(d<3&&p.below===player.below?t('当前位置','You are here'):
        preview?units(d)+t('  ·  步行约 '+walkMinutes(d)+' 分钟','  ·  '+walkMinutes(d)+' min walk'):
          units(d)+t('  ·  直线距离','  ·  direct'))
      $('walk-to').disabled=p!==guide&&(!preview||d<4)
      $('walk-to').textContent=guide===p?t('停止导航','End route'):t('步行导航','Guide me')
      if(focus){
        if((player.below||p.below)&&preview)plot.fitRoute(preview,sizeCard())
        else plot.show([p.x,p.z],player,sizeCard())
      }
    }
    for(const b of list.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.place===p?.id))
    schedule()
  }
  function open(){
    player=position()
    input.value='';expand(false)
    input.placeholder=t('搜索楼名、编号或教室，如 BA 1130','Building, code or room (BA 1130)')
    dialog.showModal()
    plot.resize()
    if(player.below)plot.focus(12,0,178)
    else if(Math.abs(player.x)<105&&Math.abs(player.z)<111)plot.core()
    else plot.focus(player.x,player.z,570)
    populate()
    list.scrollTop=0
    pick(guide)
    paint()
    $('close').focus({preventScroll:true})
  }
  $('visit').onclick=()=>{
    if(!selected)return
    const p=selected
    reset(p)
    notify(t('已到达 · '+p.zh,p.en),1.75)
  }
  $('walk-to').onclick=()=>{
    if(!selected||(!preview&&selected!==guide))return
    if(guide===selected)stopGuide()
    else{
      guide=selected
      directions=preview.slice(1)
      lastCheck=Infinity
      notify(t('跟随箭头前往'+guide.zh,'Follow the arrow to '+shortName(guide)),2)
    }
    dialog.close()
  }
  $('unpick').onclick=()=>pick(null)
  $('list-toggle').onclick=()=>expand(!controls.classList.contains('open'))
  input.onfocus=()=>expand(true)
  input.onclick=()=>expand(true)
  input.oninput=()=>{
    expand(true);pick(null);populate();list.scrollTop=0
    if(visible.length===1)plot.focus(visible[0].x,visible[0].z,420)
    else if(!input.value)plot.core()
    schedule()
  }
  input.onkeydown=(e)=>{
    if(e.isComposing)return
    if(e.key==='Enter'&&visible.length){e.preventDefault();pick(visible[0]);input.blur();map.focus({preventScroll:true})}
    if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus()}
  }
  dialog.addEventListener('cancel',e=>{
    if(input.value||viewSize()&&controls.classList.contains('open')){
      e.preventDefault();input.value='';input.blur();expand(false);populate();paint()
    }
  },{signal:listeners.signal})
  $('locate').onclick=()=>{pick(null);plot.focus(player.x,player.z,258);schedule()}
  $('overview').onclick=()=>{input.value='';expand(false);populate();pick(null);plot.overview();schedule()}
  $('closer').onclick=()=>{plot.zoom(1.57);schedule()}
  $('further').onclick=()=>{plot.zoom(1/1.57);schedule()}
  map.addEventListener('wheel',e=>{
    e.preventDefault()
    plot.zoom(Math.exp(Math.max(-.58,Math.min(.58,-e.deltaY*(e.deltaMode?.048:.0022)))),e.offsetX,e.offsetY)
    schedule()
  },{passive:false,signal:listeners.signal})
  map.onkeydown=e=>{
    if(e.key==='+'||e.key==='=')plot.zoom(1.4)
    else if(e.key==='-')plot.zoom(.71)
    else if(e.key==='ArrowUp')plot.pan(0,46)
    else if(e.key==='ArrowDown')plot.pan(0,-46)
    else if(e.key==='ArrowRight')plot.pan(-46,0)
    else if(e.key==='ArrowLeft')plot.pan(46,0)
    else return
    e.preventDefault();schedule()
  }
  const points=new Map()
  let tapping=false,travel=0
  function metrics(){
    const [p,q]=points.values()
    if(!q)return [...p,1]
    return [(.5*p[0]+.5*q[0]),(.5*p[1]+.5*q[1]),Math.max(1,Math.hypot(p[0]-q[0],p[1]-q[1]))]
  }
  map.onpointerdown=e=>{
    if(e.button!==0)return
    const dismiss=viewSize()&&controls.classList.contains('open')
    expand(false);input.blur()
    if(points.size>=2)return
    map.setPointerCapture(e.pointerId)
    points.set(e.pointerId,[e.clientX,e.clientY])
    travel=0;tapping=points.size===1&&!dismiss
  }
  map.onpointermove=e=>{
    if(!points.has(e.pointerId))return
    const [x,z,d]=metrics()
    points.set(e.pointerId,[e.clientX,e.clientY])
    const [u,v,k]=metrics()
    travel+=Math.hypot(u-x,v-z)
    if(points.size>1){
      const r=map.getBoundingClientRect()
      plot.zoom(k/d,x-r.left,z-r.top)
    }
    plot.pan(u-x,v-z);schedule()
  }
  map.onpointerup=e=>{
    if(!points.delete(e.pointerId))return
    if(tapping&&travel<=7){
      const r=map.getBoundingClientRect()
      const p=plot.hit(e.clientX-r.left,e.clientY-r.top)
      pick(p,!!p)
      if(p)list.querySelector('[data-place="'+p.id+'"]')?.scrollIntoView({block:'nearest'})
    }
    tapping=false
  }
  map.onlostpointercapture=map.onpointercancel=e=>{points.delete(e.pointerId)}
  function hud(x,z,angle){
    const below=city.landmark.below
    const flight=approachFlight(x,z,below,guide)
    const car=city.landmark.fleet.current
    const transition=below!==lastLevel||flight!==lastFlight||lastPark!==city.landmark.revision
    if(transition||Math.hypot(x-lastCheck,z-lastZ)>(guide&&(below||guide.below) ? .25 : .53)){
      if(below){
        const p=places.find(p=>p.below)
        if(!flight)save(p)
        $('local-name').textContent=local(p)
        $('neighbourhood').textContent=flight?flight.id+'  ·  '+t('出入口','Entrance'):
          t('P1  ·  东南出口有电梯','P1  ·  Lift at SE exit')
      }else{
        const {place,best}=near(x,z)
        if(best<6.2)save(place)
        $('local-name').textContent=neighbourhood(x,z,place,best)
        $('neighbourhood').textContent=t('圣乔治校区','St. George Campus')
      }
      if(car){
        $('neighbourhood').textContent=flight||car.onExitLane&&x<101?
          t('坡道 · 松开转向循道','Ramp · Release steering to follow'):
          below?t('北侧出口 · Vehicle Exit →','North · Vehicle Exit →'):
          car.onExitLane?t('自由驾驶 · 停稳后可掉头回 P1','Free drive · Stop to turn back to P1'):
          car.surface===0||car.surface===6||car.surface===7?t('自由驾驶 · 草地','Free drive · Grass'):
          t('自由驾驶 · 圣乔治校区','Free drive · St. George campus')
        bearing.hidden=true
      }
      if(guide&&!car){
        const target=city.landmark.destination(guide)
        const d=distance(target,x,z)
        const clear=below?clearGarage:nav.canGuide
        if(!flight&&below===guide.below&&d<4.6&&clear(x,z,target.x,target.z)){
          save(guide)
          notify(t('已到达 · '+guide.zh,'Arrived at '+shortName(guide)),2.1)
          stopGuide()
        }else{
          const along=()=>Math.hypot(x-directions[0][0],z-directions[0][1])
          const mixed=below||guide.below||flight||transition
          const same=q=>!!q[2]===below
          if(mixed){
            // A shortcut is valid only within one floor. When the player
            // enters a different stair or uses the lift, recompute the tail.
            if(transition||!directions?.length||!flight&&(!same(directions[0])||!clear(x,z,directions[0][0],directions[0][1]))){
              directions=route({x,z,below},guide)?.slice(1)
            }
          }else if(directions?.length && (along()>20 || !clear(x,z,...directions[0]))){
            const repath=nav.rejoin(x,z,directions)
            if(repath)directions=repath
          }
          if(!directions?.length){bearing.hidden=true;return}
          while(!flight&&directions.length>1&&along()<8){
            const next=directions[1]
            if(!same(next)){
              if(along()<.61)directions.shift()
              break
            }
            // The HUD samples about every 25 cm. A tight corner may
            // have only one grid point with the extra P1 margin. Once
            // within a step of it, use the actual walking clearance so
            // the arrow won't flip back and forth past that point.
            if(!clear(x,z,next[0],next[1],below&&along()>.46))break
            directions.shift()
          }
          remaining=along()+length(directions)
          bearing.lastElementChild.textContent=name(guide)+'  ·  '+units(remaining)
          bearing.hidden=false;lastAngle=Infinity
        }
      }
      lastCheck=x;lastZ=z;lastLevel=below;lastFlight=flight;lastPark=city.landmark.revision
    }
    if(guide&&directions?.length&&Math.abs(lastAngle-angle)>.001){
      const [a,b]=directions[0]
      bearing.firstElementChild.style.transform='rotate('+(Math.atan2(a-x,z-b)-angle)+'rad)'
      lastAngle=angle
    }
  }
  function dispose(){
    stopGuide()
    observer.disconnect()
    listeners.abort()
    for(const id of ['visit','walk-to','unpick','list-toggle','locate','overview','closer','further'])$(id).onclick=null
    input.onfocus=input.onclick=input.oninput=input.onkeydown=null
    map.onkeydown=map.onpointerdown=map.onpointermove=map.onpointerup=map.onlostpointercapture=map.onpointercancel=null
    list.replaceChildren()
    map.width=map.height=1
    card.hidden=true
  }
  return {open,reset,hud,paint,stop:stopGuide,dispose}
}
