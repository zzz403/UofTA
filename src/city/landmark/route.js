import { entrances, ramp, se, lift } from './plan.js'
import { inGarage, onFlight } from './access.js'

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const point=p=>[p.x,p.z]
const lower=([x,z])=>[x,z,1]
const landing=(p,below)=>p.at(0,below?p.length+(p===se?1.95:p===ramp?.51:1.38):-1.31)

// Between the alignment point and the first tread, keep the arrow aimed
// down the flight. Do not send the visitor back to the alignment point.
export function approachFlight(x,z,below,goal){
  const hit=onFlight(x,z,below)
  if(hit)return hit.p
  if(!goal||below===goal.below)return null
  for(const p of entrances){
    const [u,v]=p.local(x,z)
    if(Math.abs(u)>.58)continue
    if(below?v>=p.length&&v<=p.length+(p===se?2.04:p===ramp?.68:1.47):v>=-1.41&&v<0)return p
  }
  return null
}

export function clearDeck(x,z,a,b,room=false,free=inGarage){
  const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/.127))
  for(let i=1;i<=n;i++)if(!free(x+(a-x)*i/n,z+(b-z)*i/n,room))return false
  return true
}

// The campus raster has no basement. Use a smaller lazy grid for P1 so a
// route can pass between cars without cutting through walls or columns.
function floorGrid(open){
  const clear=(x,z,a,b,room)=>clearDeck(x,z,a,b,room,open)
  const step=.6,width=236,size=width*254
  const cell=(x,z)=>Math.round((x+66)/step)+width*Math.round((z+74)/step)
  const xy=i=>[(i%width)*step-66,Math.floor(i/width)*step-74]
  const free=new Int8Array(size),rejected=new Uint8Array(size)
  const back=new Int32Array(size),queue=new Int32Array(size)
  const offsets=[1,-1,width,-width,1+width,1-width,-1+width,-1-width]
  function valid(i){
    if(!free[i])free[i]=open(...xy(i),true)?1:-1
    return free[i]===1
  }
  function nearest(p){
    const origin=cell(...p)
    let best=Infinity,index=-1
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const k=origin+i+j*width,q=xy(k),d=distance(p,q)
      if(d<best&&valid(k)&&clear(...p,...q)){best=d;index=k}
    }
    return index
  }
  // Check the edges of a candidate walk, instead of ray marching every
  // single edge of the explored floor. Each failed diagonal is rejected
  // in both directions, so another search cannot propose it again.
  function search(start,end){
    back.fill(-1)
    back[start]=start
    queue[0]=start
    let tail=1
    for(let k=0;k<tail&&back[end]<0;k++){
      const i=queue[k]
      for(let n=0;n<8;n++){
        const j=i+offsets[n]
        if(back[j]!==-1||(rejected[i]&(1<<n))||!valid(j))continue
        back[j]=i
        queue[tail++]=j
      }
    }
    if(back[end]<0)return null
    let retry=false
    for(let i=end;i!==start;i=back[i]){
      const j=back[i]
      if(!clear(...xy(i),...xy(j),true)){
        rejected[i]|=1<<offsets.indexOf(j-i)
        rejected[j]|=1<<offsets.indexOf(i-j)
        retry=true
      }
    }
    return !retry
  }
  return (a,b)=>{
    if(clear(...a,...b,true))return [a,b]
    const start=nearest(a),end=nearest(b)
    if(start<0||end<0)return null
    let found
    do{found=search(start,end)}while(found===false)
    if(!found)return null
    const reversed=[b]
    for(let i=end;i!==start;i=back[i])reversed.push(xy(i))
    reversed.push(xy(start))
    const result=[a]
    for(let i=reversed.length-1;i>=0;){
      let j=Math.max(0,i-32)
      while(j<=i&&!clear(...result.at(-1),...reversed[j],j<i))j++
      if(j>i)return null
      result.push(reversed[j])
      i=j-1
    }
    return result
  }
}

// Preserve plain [x,z] surface paths. Only underground points carry a
// third coordinate. Consecutive points on different levels span a flight.
export function wayfinding(nav,access){
  let grid,revision
  // The 91 cm gap between the lift and the glass rail is narrower than
  // the surface raster. Join it to the stair landing with checked segments.
  function outside(a,b){
    const [u,v]=se.local(...a)
    if(u< -se.half&&u> -6.5&&v> -1.4&&v<10.5){
      const lane=(lift.u+lift.half-se.half)/2
      const path=[a,se.at(lane,Math.max(v,lift.front+.56)),se.at(lane,-1.35),landing(se,false)]
      if(path.every((p,i)=>!i||nav.canGuide(...path[i-1],...p))){
        const rest=nav.route(...path.at(-1),...b)
        if(rest)return distance(path.at(-1),b)<.001?path:path.slice(0,-1).concat(rest)
      }
    }
    return nav.route(...a,...b)
  }
  function leg(a,b,below){
    if(!below)return outside(a,b)
    if(!grid||revision!==access?.revision){
      grid=floorGrid(access?.inGarage||inGarage)
      revision=access?.revision
    }
    return grid(a,b)?.map(lower)??null
  }
  function route(start,goal){
    if(access)goal=access.destination(goal)
    const a=point(start),b=point(goal),from=!!start.below,to=!!goal.below
    const entry=approachFlight(...a,from,goal)
    if(entry){
      const onward=leg(landing(entry,to),b,to)
      return onward?[from?lower(a):a,...onward]:null
    }
    if(from===to)return leg(a,b,to)
    // Prefer the pedestrian stairs, especially when already at the head of
    // one. The drive has a longer approach and can also be walked in-game.
    const choices=entrances.map(p=>{
      const first=landing(p,from),last=landing(p,to)
      const approach=distance(from?b:a,from?last:first)
      const score=distance(a,first)+distance(b,last)+p.length+(p===ramp?18:0)
      return {first,last,score:approach<5?approach:score}
    }).sort((u,v)=>u.score-v.score)
    for(const {first,last} of choices){
      const before=leg(a,first,from)
      if(!before)continue
      const after=leg(last,b,to)
      if(after)return before.concat(after)
    }
    return null
  }
  return route
}
