import {clearCycleLanes} from './life/traffic.js'
import { welcomeBarriers, welcomeSurfaces } from './welcome-path.js'
import { surfaceBarriers } from './landmark/plan.js'
import {overhead} from './central-access.js'
import { accessObstacles,treadHeight,flights } from './access.js'
import {arcAngles,arcXY,arcEdge,bancroftHeight} from './bancroft.js'
import {eastCut} from './east-access.js'
import {approaches} from './approaches.js'
import {westWalks} from './west-access.js'
import {southWalks} from './south-access.js'
import { gates,gateFootprint,gateCollisions,gateHeight,inGate } from './gates.js'
// Gameplay and the atlas use the same exterior sections. Even detailed
// courtyards are open, unlike collisions against a building's bounding box.
import { inside, pairs, segments } from './data.js'
import { height, course } from '../race.js'
import site from '../site.json' with { type: 'json' }
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const tile=(x,z)=>Math.floor(x/9)+Math.floor(z/9)*1024
export const facadeClearance=.15
const empty=[]
// Only check rise limits near a stair. Include a tile around the
// landing so leaving an elevated surface sideways cannot skip a rail.
const stairTiles=new Set()
function addSteps(x,z,dx,dz){
  for(let i=Math.floor((x-dx-.5)/9);i<=Math.floor((x+dx+.5)/9);i++)
    for(let j=Math.floor((z-dz-.5)/9);j<=Math.floor((z+dz+.5)/9);j++)stairTiles.add(i+j*1024)
}
for(const {x,z,w,length,c,s} of flights){
  addSteps(x+s*length*.5,z+c*length*.5,
        (Math.abs(c)*w+Math.abs(s)*length)*.5,
        (Math.abs(s)*w+Math.abs(c)*length)*.5)
}
addSteps(75,-137,6,10)
addSteps(124,114,53,37)
addSteps(242,815,3,8)
addSteps(164,-490,20,4)
addSteps(221,-483,4,9)
addSteps(-213,-355,17,9)
addSteps(-237,-344,9,12)
addSteps(-365,14,12,6)
addSteps(-284.15,29.55,30,58)
addSteps(-212,-148,18,32)
const originX=-720, originZ=-1200, step=1.25, width=1344, depth=1880
const cell=(x,z)=>Math.round((x-originX)/step)+width*Math.round((z-originZ)/step)
// A 1.25 m grid can miss the gap between two surveyed walls. Place the
// sample for each affected cell on the walk's centreline. Keep its index,
// movement costs and all eight edge checks, including the two end cells.
const narrow=new Map()
for(const [x,z,u,v] of [
  [-90,-427.19,-67.5,-427.05], // St Hilda's to Massey College
  [-111.25,234.29,-70,234.29], // Engineering Annex
  [384.44,-727.5,385.59,-812.5], // Renaissance Plaza alley from Bloor
]){
  const n=Math.round(Math.max(Math.abs(u-x),Math.abs(v-z))/step)
  for(let i=0;i<=n;i++){
    const a=x+(u-x)*i/n,b=z+(v-z)*i/n
    narrow.set(cell(a,b),[a,b])
  }
}
// Most of the curved ramp outside ES 1050 is narrower than two grid
// cells. Anchor its guidance samples between the rails, independent of
// which other street features were rasterised at the end of a row.
for (const angle of arcAngles.slice(0,-1)) {
  const p = arcXY(angle,(1.012 + arcEdge) * .5)
  narrow.set(cell(...p),p)
}
const world=k=>narrow.get(k)?.slice()??[originX+(k%width)*step,originZ+Math.floor(k/width)*step]

function scan(mask,paths,tag) {
  const rows=new Map()
  for (const path of paths) for(let j=0,k=path.length-1;j<path.length;k=j++) {
    const [u,v]=path[k], [x,z]=path[j]
    if (z===v) continue
    const from=Math.max(0,Math.ceil((Math.min(z,v)-originZ)/step))
    const to=Math.min(depth,Math.ceil((Math.max(z,v)-originZ)/step))
    for (let i=from;i<to;i++) {
      const a=(u+(originZ+i*step-v)*(x-u)/(z-v)-originX)/step
      const r=rows.get(i)
      if (!r) rows.set(i,[a])
      else r.push(a)
    }
  }
  for(const [row,hits] of rows){
    hits.sort((a,b)=>a-b)
    for(let i=1;i<hits.length;i+=2){
      const start=clamp(Math.ceil(hits[i-1]),0,width),end=clamp(Math.ceil(hits[i]),0,width)
      mask.fill(tag,row*width+start,row*width+end)
    }
  }
}

function slice(a,b,c,at,add) {
  const tri=[a,b,c]
  let x,z
  for(let i=0;i<3;i++){
    const p=tri[i],q=tri[(i+1)%3]
    if((p[1]<at)===(q[1]<at)) continue
    const t=(at-p[1])/(q[1]-p[1]), u=p[0]+(q[0]-p[0])*t, v=p[2]+(q[2]-p[2])*t
    if(x!==undefined) {
      add(x,z,u,v,.25,true)
      return
    }
    x=u;z=v
  }
}

// The lower-resolution walking cost grid is only used for path finding.
// Collision and wall placement below use the actual triangles, in metres.
export function walking(data,models,omitted=new Set()){
  const outline=pairs(data.outline),grid=new Map()
  const mask=new Uint8Array(width*depth), cost=new Uint8Array(width*depth)
  for(const [,,tag,polys] of data.ground) for(const p of polys)scan(mask,p.map(pairs),tag+1)
  for(const p of site.walks)scan(mask,p,4)
  // Crosswalks are part of the walk network. Keep free movement on streets,
  // but strongly prefer sidewalks, ramps, islands and marked crossings for
  // the suggested itinerary. The crossing spans the small gap to the curb.
  for(const [a,b,c,d,,dm=36] of data.cross) {
    const l = Math.hypot(c-a,d-b)
    if (l<1) continue
    const u=(c-a)/l,v=(d-b)/l,halfWidth=Math.min(2.8, dm*.05)
    scan(mask,[[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[
      (i<0?a:c)*.1+i*1.6*u-j*halfWidth*v,(i<0?b:d)*.1+i*1.6*v+j*halfWidth*u
    ])],10)
  }
  for(const gate of gates)scan(mask,[gateFootprint(gate)],4)
  for(const [x,z,u,v] of approaches)scan(mask,[[[x,z],[x,v],[u,v],[u,z]]],5)
  for(const polygon of southWalks)scan(mask,[polygon],5)
  for(const polygon of westWalks)scan(mask,[polygon],5)
  for(const polygon of welcomeSurfaces)scan(mask,[polygon],5)
  scan(mask,[[...arcAngles.map(a=>arcXY(a)),...arcAngles.map(a=>arcXY(a,arcEdge)).reverse()]],5)
  scan(cost,[outline],1)
  const weights=[17,24,63,17,10,10,30,17,12,14,10]
  for(let i=0;i<cost.length;i++)if(cost[i])cost[i]=weights[mask[i]]
  const review=[]
  let wallID=0,style=0,streetDetail=false
  function line(a,b,c,d,r=.27,facade=false){
    const dx=c-a,dz=d-b,d2=dx*dx+dz*dz
    const seg={a,b,c,d,dx,dz,d2,r,facade,wallID,style}
    if(facade && d2<.0001)return
    for(let i=Math.floor((Math.min(a,c)-r)/9);i<=Math.floor((Math.max(a,c)+r)/9);i++)
      for(let j=Math.floor((Math.min(b,d)-r)/9);j<=Math.floor((Math.max(b,d)+r)/9);j++){
        const key=i+j*1024
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(seg)
      }
    // Supercover rasterisation closes diagonal gaps in the guidance grid.
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))*2.1/step))
    for(let j=0;j<=n;j++){
      const x=a+dx*j/n,z=b+dz*j/n
      if(x< -700||x>940||z< -1190||z>1134)continue
      if(r<.7){
        const k=cell(x,z)
        // Fences and furniture can leave a passage barely two cells wide.
        // Retain these cells for an exact clearance check after rasterising.
        if(streetDetail&&!facade&&cost[k]&&(mask[k]===4||mask[k]===5||mask[k]===10))review.push(k)
        cost[k]=0
      }
      else for(let u=-r+.22;u<r;u+=step*.7)for(let v=-r+.22;v<r;v+=step*.7)
        if(u*u+v*v<r*r)cost[cell(x+u,z+v)]=0
    }
  }
  function post(x,z,r=.23){line(x,z,x,z,r+.225)}
  function box(x,z,w,d,angle=0){
    const c=Math.cos(angle),s=Math.sin(angle)
    const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+.5*(a*w*c+b*d*s),z+.5*(b*d*c-a*w*s)])
    for(let i=0;i<4;i++)line(...q[i],...q[(i+1)%4])
    scan(cost,[q],0)
  }
  course.barriers.forEach((obstacle,i)=>{
    if(omitted.has(i))return
    const [x,z,w,d,c,s]=obstacle
    if(w<.55 && d<.55)post(x,z,Math.max(w,d))
    else box(x,z,w*2,d*2,Math.atan2(s,c))
  })
  for(const model of models){
    wallID=model.id;style=model.style
    segments(model,(a,b,c)=>{
    if((model.id===717||model.id===37067||model.id===3963||model.id===1677||model.id===4039||model.id===1701)&&eastCut(model.id,a,b,c))return
    const min=Math.min(a[1],b[1],c[1]),max=Math.max(a[1],b[1],c[1])
    // At McLennan, the pavement rises onto a 1.92 m podium. Survey
    // the walls at eye level above it, then restore its railings below.
    if(model.id===651){
      if(min<3.41&&max>3.41)slice(a,b,c,3.41,line)
      return
    }
    if(min>1.78||max<.34||max-min<.1)return
    if(model.id===679&&max<=1.31&&Math.min(a[0],b[0],c[0])>=-153.41&&Math.max(a[0],b[0],c[0])<=-150.69&&Math.min(a[2],b[2],c[2])>=-408.36&&Math.max(a[2],b[2],c[2])<=-403.09)return
    if(model.id===697&&max<1.64&&Math.max(a[0],b[0],c[0])> -235&&Math.min(a[2],b[2],c[2])> -178.3)return
    slice(a,b,c,clamp(1.39,min+.02,max-.02),line)
    })
  }
  for(const [id,assembly,,loops] of data.blocks){
    if(id===23435826||overhead(id)||id===58741954||id===204343133)continue
    wallID=id;style=assembly
    const p=loops.map(pairs)
    for(const q of p)for(let i=0;i<q.length;i++)line(...q[i],...q[(i+1)%q.length],.246,true)
    scan(cost,p,0)
  }
  wallID=style=0
  streetDetail=true
  gateCollisions({line,box})
  welcomeBarriers({line,box,post})
  if(!data.track)surfaceBarriers({line,box,post})
  accessObstacles({line,post,box})
  // Centimetre slices of projecting entrance and facade details. The
  // clearance calculation runs offline in tools/campus/sections.mjs.
  const sections=data.sections||empty
  for(let i=0;i<sections.length;i+=4){
    line(sections[i]*.01,sections[i+1]*.01,sections[i+2]*.01,sections[i+3]*.01,facadeClearance)
  }
  box(58.35,-614.7,9.5,132.5)
  for(const sign of [-1,1]){
    post(6.15,-614.7+50.3*sign,.16)
    for(const i of [-1,1])post(6.15+53*sign,-614.7+i*59,.4)
    for(const x of [-54.15,8.98])box(x,-250.3+sign*46.2,3.82,1.31)
  }
  // A furniture pin is sometimes on the footway centreline. Keep both
  // approaches and the gate itself open in rendering and collision.
  for(const key of ['trees','benches','lamps','racks','bins','guides','shelters','signals','transit','doors']) {
    data[key]=data[key].filter(([X,Z])=>!inGate(X*.1,Z*.1,2.74))
  }
  clearCycleLanes(data)
  for(const [x,z,h] of data.trees)post(x*.1,z*.1,h*.00185)
  for(const [x,z] of data.lamps)post(x*.1,z*.1,.09)
  for(const [x,z] of data.signals)post(x*.1,z*.1,.13)
  for(const [x,z] of data.transit)post(x*.1,z*.1,.06)
  for(const [x,z] of data.bins)post(x*.1,z*.1,.38)
  for(const [x,z,angle] of data.guides)box(x*.1,z*.1,.82,.21,angle*Math.PI/180)
  for(const [x,z,angle] of data.shelters){
    const a=angle*Math.PI/180
    box(x*.1-.61*Math.sin(a),z*.1-.61*Math.cos(a),3.34,.15,a)
    for (const side of [-1,1])box(x*.1+side*1.64*Math.cos(a),z*.1-side*1.64*Math.sin(a),.12,1.35,a)
  }
  for(const [x,z,angle] of data.benches)box(x*.1,z*.1,1.65,.48,angle*Math.PI/180)
  for(const [x,z,angle] of data.racks)box(x*.1,z*.1,1.34,.59,angle*Math.PI/180)
  function nearest(x,z,max=4,onlyFacade=true){
    let hit=null, best=max*max
    for(let i=Math.floor((x-max)/9);i<=Math.floor((x+max)/9);i++)
    for(let j=Math.floor((z-max)/9);j<=Math.floor((z+max)/9);j++)
    for(const seg of grid.get(i+j*1024)||empty){
      if(onlyFacade && !seg.facade) continue
      const {a,b,dx,dz,d2}=seg
      const t=d2?clamp(((x-a)*dx+(z-b)*dz)/d2,0,1):0
      const u=a+dx*t,v=b+dz*t,d=(x-u)**2+(z-v)**2
      if(d<best){
        best=d;hit={x:u,z:v,d:Math.sqrt(d),seg}
      }
    }
    return hit
  }
  function groundY(x,z){
    // Chassis checks sample the ground many times per frame. Skip the
    // full flight list away from steps, keeping the custom landings.
    const y=gateHeight(x,z)||treadHeight(x,z,stairTiles.has(tile(x,z)))
    if(y>0)return y
    return height(x,z)
  }
  function free(x,z,fromX=x,fromZ=z) {
    if(!inside(x,z,outline))return false
    if(Math.abs(x)<165&&Math.abs(z)<197&&Math.abs(height(x,z)-height(fromX,fromZ))>.235)return false
    const key=tile(x,z)
    if((x!==fromX||z!==fromZ)&&stairTiles.has(key)
       &&Math.abs(treadHeight(x,z)-treadHeight(fromX,fromZ))>.236)return false
    for(const {a,b,dx,dz,d2,r} of grid.get(key)||empty) {
      const t=d2?clamp(((x-a)*dx+(z-b)*dz)/d2,0,1):0
      if((a+dx*t-x)**2+(b+dz*t-z)**2<r*r)return false
    }
    return true
  }
  function clear(x,z,u,v){
    const fine=Math.min(x,u)<309&&Math.max(x,u)>286&&Math.min(z,v)<53&&Math.max(z,v)>43
    const n=Math.ceil(Math.hypot(u-x,v-z)/(fine?.175:.28))
    let a=x,b=z
    for(let i=1;i<=n;i++) {
      const c=x+(u-x)*(i/n), d=z+(v-z)*(i/n)
      if(!free(c,d,a,b))return false
      a=c;b=d
    }
    return true
  }
  // A sampled walk can graze the end of a glass panel or a round post
  // between samples. Also test both end caps against the continuous route.
  // Keep the original clear() for race verification and sightline checks.
  function canGuide(x,z,u,v){
    if(!clear(x,z,u,v))return false
    const dx=u-x,dz=v-z,d2=dx*dx+dz*dz
    if(!d2)return true
    function grazes(a,b,r){
      const t=((a-x)*dx+(b-z)*dz)/d2
      if(t<=0||t>=1)return false
      return (x+dx*t-a)**2+(z+dz*t-b)**2<r*r
    }
    let crossesTreads=false
    for(let i=Math.floor(Math.min(x,u)/9);i<=Math.floor(Math.max(x,u)/9);i++)
      for(let j=Math.floor(Math.min(z,v)/9);j<=Math.floor(Math.max(z,v)/9);j++){
        const key=i+j*1024
        if(stairTiles.has(key))crossesTreads=true
        for(const s of grid.get(key)||empty)
          if(grazes(s.a,s.b,s.r)||s.d2&&grazes(s.c,s.d,s.r))return false
      }
    // A diagonal across the very tip of a raised tread can be shorter
    // than one coarse sample. Compare with the player's step clearance.
    if(crossesTreads){
      const samples=Math.ceil(Math.sqrt(d2)/.036)
      let h=treadHeight(x,z)
      for(let i=1;i<=samples;i++){
        const next=treadHeight(x+dx*i/samples,z+dz*i/samples)
        if(Math.abs(next-h)>.236)return false
        h=next
      }
    }
    return true
  }
  // Offline facade slicing needs the player's physical clearance. Apply
  // the tighter steering test only when choosing a navigation endpoint.
  function cellFor(x,z,canWalk=clear){
    const start=cell(x,z)
    for (let r=0;r<9;r++) {
      let best=0,d=Infinity
      for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
        if(Math.max(Math.abs(i),Math.abs(j))!==r) continue
        const k=start+i+j*width
        if(!cost[k])continue
        const [a,b]=world(k), m=(a-x)**2+(b-z)**2
        if(m<d&&canWalk(x,z,a,b)){d=m;best=k}
      }
      if(best)return best
    }
    return 0
  }
  // The coverage grid intentionally overestimates the width of walls.
  // Restore the usable middle of surveyed sidewalks beside rails and posts,
  // then test edges at walking resolution so we never cut through the rail.
  for(const [k,p] of narrow){
    if(!free(...p))cost[k]=0
    else review.push(k)
  }
  for(const k of review)if(free(...world(k)))cost[k]=weights[mask[k]]
  const {route,rejoin,connected}=paths(cost,(x,z)=>cellFor(x,z,canGuide),canGuide,review)
  function surface(x,z){
    // A narrow, curved ramp can share a 1.25 m navigation cell with
    // grass. Footsteps use the true deck outline under the player.
    if(x> -376&&x< -354&&z>9.6&&z<19.2&&bancroftHeight(x,z))return 5
    return mask[cell(x,z)]
  }
  // Read-only broad phase shared by the course compiler and line-of-sight
  // checks. No copy of the campus collision index is made in the browser.
  function nearbyWalls(x,z,reach,out=new Set()){
    for(let i=Math.floor((x-reach)/9);i<=Math.floor((x+reach)/9);i++)
      for(let j=Math.floor((z-reach)/9);j<=Math.floor((z+reach)/9);j++)
        for(const s of grid.get(i+j*1024)||empty)out.add(s)
    return out
  }
  return { nearbyWalls,line,box,post,groundY,free,nearest,clear,canGuide,outline,surface,route,rejoin,connected,cellFor,cost }
}

// Binary heap, octile A*, with a lower walking cost on campus paths. No requests
// to a routing service, and no real-world player location is used.
function paths(cost,cellFor,clear,review){
  let score,previous
  let ids=new Int32Array(8192),priorities=new Int32Array(8192)
  // A cell can be clear while the edge to its neighbour crosses a thin
  // handrail or the side of a landing. Cache just the rejected directions
  // and retry the graph search, never substitute an unchecked last edge.
  // One byte per cell holds the eight blocked directions. The routing loop
  // visits these bytes much more often than the sparse list of obstacles.
  const rejected=new Uint8Array(cost.length)
  const offsets=[1,-1,width,-width,width+1,width-1,-width+1,-width-1]
  const reverse=[1,0,3,2,7,6,5,4]
  const block=(source,target,dir)=>{
    rejected[source]|=1<<dir
    rejected[target]|=1<<reverse[dir]
  }
  // A diagonal between centreline samples can have two blocked grid
  // corners (rail, wall) with a clear passage in between. All narrow cells
  // have already been scheduled for an exact eight-way edge check.
  function corner(k,dest,i){
    if(cost[k+(i%2?-1:1)]&&cost[k+(i>=6?-width:width)])return false
    return !narrow.has(k)||!narrow.has(dest)
  }
  function examine(k,all=false){
    if(!cost[k])return
    const [x,z]=world(k)
    for(const i of all?[0,1,2,3,4,5,6,7]:[0,2,4,5]){
      const next=k+offsets[i]
      if(!cost[next]||(rejected[k]&(1<<i)))continue
      if(!clear(x,z,...world(next)))block(k,next,i)
    }
  }
  // A flight can be climbed from the front but not across a tall side.
  // Test all edges beside measured steps now, so that a long landing does
  // not force a separate A* retry for each possible crossing.
  const raised=new Set()
  for(const [x,z,w,d,c,s] of course.floors){
    const a=Math.ceil((Math.abs(w*c)+Math.abs(d*s))/step)+1
    const b=Math.ceil((Math.abs(w*s)+Math.abs(d*c))/step)+1
    const k=cell(x,z)
    for(let u=-a;u<=a;u++)for(let v=-b;v<=b;v++)raised.add(k+u+v*width)
  }
  for(const k of raised)examine(k)
  for(const k of review)examine(k,true)
  // Keep cellFor from snapping to isolated pockets inside a wall or beside a
  // rail. Flood out from the lawn using the same corner rule as A*. Reuse the
  // score allocation as the queue. Clear its used prefix before starting A*.
  function connected(){
    if(score)return
    score=new Int32Array(cost.length)
    const start=cell(0,0)
    let end=1
    score[0]=start
    cost[start]|=128
    for(let i=0;i<end;i++){
      const k=score[i], blocked=rejected[k]
      for(let j=0;j<8;j++){
        const v=k+offsets[j]
        if(!cost[v]||cost[v]&128||blocked&(1<<j))continue
        if(j>=4&&corner(k,v,j))continue
        cost[v]|=128
        score[end++]=v
      }
    }
    for(let i=0;i<cost.length;i++)cost[i]=cost[i]&128?cost[i]&127:0
    score.fill(0,0,end)
  }

  // Upper bits identify this invocation. Leaving earlier scores untouched
  // avoids clearing ten megabytes on every search or correction.
  let epoch=0
  function shortcut(x,z,u,v){
      if(!clear(x,z,u,v))return false
      const startCost=cost[cell(x,z)],endCost=cost[cell(u,v)]
      if(startCost>=55||endCost>=55)return true
      // A straight sightline can still shave across a planted corner or a
      // lawn. Keep walk-to-walk shortcuts within about one cell of paving.
      const paved=startCost>0&&startCost<=14&&endCost>0&&endCost<=14
      let across=0
      const n=Math.ceil(Math.hypot(u-x,v-z)/.79)
      for(let i=1;i<n;i++){
        const c=cost[cell(x+(u-x)*i/n,z+(v-z)*i/n)]
        if(c>=55)return false
        if(paved&&c>14&&++across>2)return false
      }
      return true
    }
  function route(x,z,u,v,retries=0,limit=Infinity){
    if(Math.hypot(x-u,z-v)<20&&shortcut(x,z,u,v))return [[x,z],[u,v]]
    connected()
    const start=cellFor(x,z),end=cellFor(u,v)
    if(!start||!end)return null
    previous??=new Uint8Array(cost.length)
    epoch+=0x200000
    if(epoch>=0x7fe00000){score.fill(0);epoch=0x200000}
    const closed=epoch+0x100000
    let n=0
    const a=end%width,b=Math.floor(end/width)
    function push(k,g){
      const dx=Math.abs(k%width-a),dz=Math.abs(Math.floor(k/width)-b)
      // A modest goal bias keeps a long detour across the park from
      // flooding the entire campus. The route is a walking suggestion.
      const priority=g+13*Math.max(dx,dz)+5*Math.min(dx,dz)
      if(n===ids.length){
        const larger=buf=>{const tmp=new Int32Array(buf.length*2);tmp.set(buf);return tmp}
        ids=larger(ids);priorities=larger(priorities)
      }
      let i=n++
      while(i>0){
        const p=(i-1)>>1
        if(priorities[p]<=priority)break
        ids[i]=ids[p];priorities[i]=priorities[p];i=p
      }
      ids[i]=k;priorities[i]=priority
    }
    function pop(){
      const k=ids[0],last=ids[--n], value=priorities[n]
      let i=0
      while(2*i+1<n){
        let child=2*i+1
        if(child+1<n&&priorities[child+1]<priorities[child])child++
        if(priorities[child]>=value)break
        ids[i]=ids[child];priorities[i]=priorities[child];i=child
      }
      priorities[i]=value;ids[i]=last
      return k
    }
    score[start]=epoch+1;push(start,1)
    while(n){
      if(--limit<0)return null
      const k=pop(),base=score[k]-epoch
      if(k===end)break
      if(score[k]>=closed)continue
      score[k]=closed
      const blocked=rejected[k]
      for(let i=0;i<8;i++){
        if(blocked&(1<<i))continue
        const j=k+offsets[i],w=cost[j]
        if(!w||score[j]>=closed)continue
        if(i>=4&&corner(k,j,i))continue
        const g=base+(i>=4?Math.round(w*1.41):w)
        if(score[j]>=epoch&&score[j]<=epoch+g)continue
        previous[j]=i;score[j]=epoch+g;push(j,g)
      }
    }
    if(score[end]<epoch)return null
    const rev=[[u,v]]
    for(let i=end;i!==start;i-=offsets[previous[i]])rev.push(world(i))
    rev.push(world(start),[x,z])
    const result=[[x,z]]
    for(let i=rev.length-1;i>0;){
      let j=Math.max(i-10,0)
      while(j<i-1&&!shortcut(...rev[i],...rev[j]))j++
      if(j===i-1&&!clear(...rev[i],...rev[j])){
        const source=cell(...rev[i]),target=cell(...rev[j])
        const dir=offsets.indexOf(target-source)
        if(dir<0||retries>=12)return null
        block(source,target,dir)
        for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)examine(source+a+b*width)
        return route(x,z,u,v,retries+1,limit)
      }
      result.push(rev[j]);i=j
    }
    return result
  }
  // The HUD checks for a missed turn every half metre. A diversion around
  // a post in the first few metres should not start another cross-town A*.
  // The returned path excludes the player, exactly like preview.slice(1).
  function rejoin(x,z,path){
    if(!path.length)return null
    let best=Infinity,index=-1,walked=0,straight=-1
    for(let j=0;j<path.length&&walked<48;j++){
      const [a,b]=path[j]
      if(j)walked+=Math.hypot(a-path[j-1][0],b-path[j-1][1])
      const d=Math.hypot(x-a,z-b)
      if(d<18&&shortcut(x,z,a,b))straight=j
      const score=d-.63*walked
      if(d<36&&score<best){best=score;index=j}
    }
    if(straight>=0)return path.slice(straight)
    if(index>=0){
      const link=route(x,z,...path[index],0,1600)
      if(link)return link.slice(1).concat(path.slice(index+1))
    }
    return route(x,z,...path.at(-1))?.slice(1)??null
  }
  return {route,rejoin,connected}
}

