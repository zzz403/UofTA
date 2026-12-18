// Front Campus metres. Top landings and headings come from the City's
// orthophoto and OSM ways 1422926285/93/95, 1422926278 and 1267177404.
// The internal grid, section and turns are a reconstruction for the game.
export const deck = -4.8, soffit = -1.01
export const rise = .16, going = .285, landing = 1.45
const flight = going*15, run = flight*2+landing

// u runs across a stair, v increases towards the garage.
function entry(id,x,z,dx,dz,half,cut,length,turn=1){
  const d=Math.hypot(dx,dz),s=dx/d,c=dz/d
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
  const local=(a,b)=>[(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]
  const height=v=>{
    if(v<=0)return 0
    if(v>=length)return deck
    if(id==='RAMP'){
      // Short transition slopes at the street and under the lintel.
      const ramp=v<3?v*v/6:v>length-3?length-3-(length-v)**2/6:v-1.5
      return deck*ramp/(length-3)
    }
    const i=v<flight?Math.floor(v/going)+1:
      v<flight+landing?15:16+Math.floor((v-flight-landing)/going)
    return Math.max(deck,-rise*i)
  }
  const corners=(u,a,b)=>[at(-u,a),at(u,a),at(u,b),at(-u,b)]
  return {id,x,z,s,c,half,cut,length,turn,at,local,height,corners,angle:Math.atan2(s,c)}
}
export const nw=entry('NW',-60.48,-39.18,3.79,-5.04,1.08,6.98,run,-1)
export const sw=entry('SW',-60.48,30.61,2.61,4.87,1.08,6.98,run)
export const ne=entry('NE',54.11,-51.48,-5.15,-4.06,1.08,6.98,run)
export const se=entry('SE',47.5,68.55,1,-1,1.36,8.44,run)
export const ramp=entry('RAMP',94.9,-62.35,-31.62,7.54,3.79,32.51,32.51)
export const stairs=[nw,sw,ne,se]
export const entrances=[...stairs,ramp]
// Shared by the baked flower beds and the additional city planting.
export function insideWellBorder(x,z){
  if(x< -70||x>106||z< -78||z>79)return false
  return entrances.some(p=>{
    const [u,v]=p.local(x,z)
    return Math.abs(u)<p.half+1.14&&v>(p===ramp?-6.9:-2.1)&&v<p.cut+1.14
  })
}
export const treads=Array.from({length:30},(_,i)=>{
  const v=i*going+(i>=15?landing:0)
  return {v,to:v+going+(i===14?landing:0),y:-(i+1)*rise}
})

// Smooth the corners without changing the straight walls or door jambs.
function rounded(ring,fraction=.28){
  const result=[]
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],prev=ring.at(i-1),next=ring[(i+1)%ring.length]
    for(let j=0;j<=6;j++){
      const a=fraction*(1-j/6)**2,b=fraction*(j/6)**2
      result.push([x+(prev[0]-x)*a+(next[0]-x)*b,z+(prev[1]-z)*a+(next[1]-z)*b])
    }
  }
  return result
}
export const canopy=rounded([[4.56,-10.63],[4.56,17.41],[-10.26,1.1]],.219)
// Two separate openings, one facing the lawn and one in line with the stair.
const wall=[[2.03,-1.06], [2.03,10.76], [1.93,11.44], [1.68,12.07],
  [1.18,12.55],[.58,12.83],[-.17,12.92],[-.83,12.79],[-1.46,12.46],
  [-1.94,11.96],[-6.3,2.01],[-6.47,1.33],[-6.38,.56],[-6.14,-.03],
  [-5.72,-.53],[-2.01,-4.13],[-1.21,-4.52],[-1.1,-4.52]]
export const pavilionWalls=[wall,[[1.1,-4.52],[1.52,-4.3],[1.85,-3.97],[2.03,-3.48],[2.03,-3.28]]]
export const posts=[[3.81,-4.81],[3.81,.21],[3.81,5.24],[3.81,10.27],
  [2.72,13.45],[-2.77,9.55],[-5.72,5.91],[-7.63,1.53],[-4.28,-2.31]]
export const lift={u:-3.56,front:1.49,half:1.29,back:-.78}
export const podium=[[-5.86,lift.front],[-se.half,lift.front],[-se.half,run],[se.half,run],
  [se.half,run+3.92],[-5.86,run+3.92]].map(p=>se.at(...p))
export const hall=[[-43,-70],[51,-70],[51,-60],[42,-60],[42,-48.5],
  [51,-48.5],[51,47],[-43,47]]

// A section is a pair of corresponding wall points. Floors, navigation,
// wayfinding and the ceiling are all taken from the very same boundaries.
function passage(p,sections){
  const left=sections.map(q=>q[0]),right=sections.map(q=>q[1])
  const path=sections.map(([[x,z],[a,b]])=>[(x+a)*.5,(z+b)*.5])
  return {p,sections,left,right,path,outline:left.concat(right.slice().reverse())}
}
function sideStair(p,x) {
  const end=run+2.76,side=p.turn*p.half
  const section=v=>{
    const [a,b]=p.at(side,v)
    return [x,b-(x-a)*p.s/p.c]
  }
  const start=[p.at(side,run),p.at(side,end)]
  const exit=[section(run),section(end)]
  return passage(p,[start,exit])
}
export const westNorth=sideStair(nw,-43),westSouth=sideStair(sw,-43),eastNorth=sideStair(ne,42)
const gallerySections=[]
for(let i=0;i<=14;i++){
  const t=i/14
  // Quadratic sweep from the diagonal wall into the south-east lobby.
  const [x,z]=se.at(se.half,run+1.96)
  const u=x-(x-46.44)*(2*t-t*t),v=z+(47-z)*t*t-2*(x-46.44)*(1-t)*t
  const dx=(1-t)*(x-46.44),dz=dx+t*(z-47-x+46.44)
  const k=1.96/Math.hypot(dx,dz)
  gallerySections.push([[u-dz*k,v+dx*k],[u+dz*k,v-dx*k]])
}
export const gallery=passage(se,gallerySections)
export const tunnel=passage(ramp,[
  [ramp.at(-ramp.half,ramp.length),ramp.at(ramp.half,ramp.length)],
  [[61.61,-58.74],[61,-51.12]],[[60.94,-59.52],[58,-52.15]],
  [[59.49,-63.36],[55.83,-54.3]],[[58.11,-65.87],[54.1,-57.62]],
  [[56.51,-67.56],[53.35,-59.66]],[[54.33,-68.42],[52.38,-60.9]],
  [[51,-68.5],[51,-60.9]]
])
export const connections=[westNorth,westSouth,eastNorth,gallery,tunnel]
export const lowerFloors=[hall,podium,...connections.map(k=>k.outline)]
export const hallWalls=[]
function edge(axis,constant,a,b,...doors){
  let last=a
  const point=v=>axis==='x'?[constant,v]:[v,constant]
  const gaps=doors.map(door=>door.sections.at(-1).map(p=>p[axis==='x'?1:0]).sort((a,b)=>a-b))
  for(const [lo,hi] of gaps){
    hallWalls.push([point(last),point(lo)])
    last=hi
  }
  hallWalls.push([point(last),point(b)])
}
edge('x',-43,-70,47,westNorth,westSouth)
edge('x',51,-70,-60,tunnel)
edge('x',42,-60,-48.5,eastNorth)
edge('x',51,-48.5,47)
edge('z',-70,-43,51)
edge('z',-60,42,51)
edge('z',-48.5,42,51)
edge('z',47,-43,51,gallery)

export const lowerWalls=hallWalls.slice()
for(const {left,right} of connections){
  for(const wall of [left,right])for(let i=1;i<wall.length;i++)lowerWalls.push([wall[i-1],wall[i]])
}
for(const i of [0,1,4,5])lowerWalls.push([podium[i],podium[(i+1)%podium.length]])
for(const p of [ne,nw,sw]){
  const end=run+2.76,u=p.turn*p.half
  lowerFloors.push(p.corners(p.half,run,end))
  lowerWalls.push([p.at(-u,run),p.at(-u,end)],[p.at(-u,end),p.at(u,end)])
}
for(const p of entrances)for(const s of [-1,1])
  lowerWalls.push([p.at(s*p.half,0),p.at(s*p.half,p.length)])

// Five double-loaded aisles. One bank has a striped transfer zone followed
// by seven wider stalls. The two paired charging rows have 24 spaces each.
export const aisles=[-32,-14,4,22,40], banks=[-47.6,-2.4]
export const bays=[],chargers=[],columns=[],parked=[]
export const stops=[]
for(const [i,axis] of aisles.entries()){
  for(const s of [-1,1])for(const [j,z0] of banks.entries()){
    const wide=i===4&&s===1&&j===1
    const ev=j===0&&(i===1||i===3)
    const pitch=wide?4.2:2.8,n=wide?8:12
    const x=axis+s*6.18
    for(let k=0;k<n;k++){
      const accessible=wide&&k>0
      const z=z0+pitch*(k+.5),idx=bays.length
      const bay={x,z,s,i,j,k,pitch,ev,accessible}
      bays.push(bay)
      if(ev&&k%2===0)chargers.push([x+s*2.45,z+pitch*.5,s])
      if(!accessible&&(!ev||k%5===2)&&((idx*61+Math.floor(idx/7)*5+23)%101)<34){
        parked.push({x:x-.13*s,z:z+.077*Math.sin(idx*5),type:(idx+Math.floor(idx/3))%3,
          paint:(idx*17+Math.floor(idx/4))%10,angle:s*(k%4===1||ev?-1:1)*Math.PI*.5})
      }
      stops.push([x+2.14*s,z-(wide?.5:0)])
    }
  }
  for(const [j,z0] of banks.entries())for(const s of [-1,1]){
    for(let k=0;k<=12;k+=3){
      columns.push({x:axis+s*3.74,z:z0+k*2.8,id:(1+i*2+(s>0?1:0))+String.fromCharCode(97+j*5+k/3)})
    }
  }
}
export const bikeRoom=[-32.5,-65.62,19.2,7.98]
export const machines=[[-14.8,42.43,53.8,8.87],[-6.4,-66.33,29.2,7.17]]
export const payStations=[[17.9,46.38],[19.32,46.38],[-42.29,-32.1],[-42.29,28.92]]
export const exitSigns=[
  [-40.6,westNorth.path.at(-1)[1],'NW'],[-40.6,westSouth.path.at(-1)[1],'SW'],
  [39.5,eastNorth.path.at(-1)[1],'NE'],[46.44,44.4,'SE']
]

// Preserve the sealed course for timed runs. Only the optional walk has
// access to these wells. Blind ends prevent outdoor A* cutting across them.
export function surfaceBarriers({line,box,post}){
  for(const p of entrances){
    const w=p.half+.08
    for(const side of [-w,w])line(...p.at(side,0),...p.at(side,p.cut),.314)
    line(...p.at(-w,p.cut),...p.at(w,p.cut),.32)
  }
  for(const path of pavilionWalls)for(let i=1;i<path.length;i++)
    line(...se.at(...path[i-1]),...se.at(...path[i]),.27)
  for(const p of posts)post(...se.at(...p),.091)
  box(...se.at(lift.u,(lift.front+lift.back)/2),2*lift.half,lift.front-lift.back,se.angle)
}
