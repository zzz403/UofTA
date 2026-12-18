// Walk-through openings. Endpoints are measured between the faces of the
// exterior mesh, which may be slightly inside the cartographic footprint.
// The square on the map denotes a covered walk, not an indoor destination.
// id, survey building, x, z, rotation, width, depth, height of cut, raised floor
const openings = [
  ['WT',271,-153.805,-276.616,-90,2.978,10.355,3.879,.082],
  ['MA',3863,-65.7,-363.205,89.098,3.961,10.219,3.413,.071],
  ['SD',675,-155.395,-135.11,-90,3.58,11.65,3.86,.42],
  ['TR',720,52.42,-190.24,0,5.02,11.94,6.45,.06],
  ['HHW',720,76.31,-246,-90,3.02,6.02,3.68,.06],
  ['HHE',720,147.89,-245.95,90,3.02,5.61,3.68,.06],
  ['TCE',724,97.37,-415.1,90,3.16,11.5,3.96,.06],
  ['BUR',1697,480.36,-527.6,0,3.46,7.21,4.31,.08],
  ['VICX',1697,486.46,-453.94,90,2.922,19.104,3.682,.173],
  ['VICN',1697,480.372,-453.429,0,2.256,7.164,2.664,.09],
  ['SLY',4017,458.875,-300.229,90.565,2.897,11.482,4.23,.092],
  ['SOR',15401950,604.18,-282.941,90.855,3.342,12.68,3.956,.045],
  ['FISHER',652,-226.54,-427.47,60.2,3.58,20.08,4.35,.07]
]
function opening([id,building,x,z,deg,width,depth,top,rise]){
  const angle=deg*Math.PI/180, c=Math.cos(angle),s=Math.sin(angle)
  return {
    id,building,x,z,angle,width,depth,top,rise,
    local(X,Z){return [(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]},
    world(u,v){return [x+c*u+s*v,z-s*u+c*v]}
  }
}
export const gates=openings.map(opening)
export const burwashWalk=gates.find(g=>g.id==='VICX')
export const burwashSteps=gates.find(g=>g.id==='VICN')
// Lower Burwash has an east–west through route with two side entrances.
// The centre of the crossing has no jambs. Pass the same two wall runs to
// the masonry and to the walker's collision test.
export function jambs(gate){
  const d=gate.depth*.5
  const other=gate===burwashWalk?burwashSteps:gate===burwashSteps?burwashWalk:null
  if(!other)return [[-d,d]]
  const [,v]=gate.local(other.x,other.z)
  return [[-d,v-other.width*.5],[v+other.width*.5,d]]
}
// This deep entrance is backed by a closed vestibule. It is not a through
// route like the covered outdoor walks.
// The legislature's front arcade sits behind a raised stair. Remove the
// extra vertical survey skins through the stair treads and porch.
export const queenPorch=opening(['ONT',2486,297.405,48.234,.7,19.58,7.989,10.727,2.2])
export const oldVic=opening(['VC',1725,412.572,-460.184,-.606,6.08,2.99,7.14,2.457])

// Subtract the same box from *every* skin in a multipatch wall. A single
// residence can have a masonry face, a recessed wall and a courtyard side.
// Splitting intersected triangles keeps all of the original roof and windows.
function open(model,gate){
  const {points,triangles:t,nf}=model
  const {width,depth,top}=gate
  const w=width/2,d=depth/2+.66
  const coords=points.map(([x,y,z])=>[...gate.local(x,z),y])
  const result=[]
  const emit=poly=>{
    for(let n=2;n<poly.length;n++)result.push(poly[0],poly[n-1],poly[n])
  }
  const planes=[[0,1,w],[0,-1,w],[1,1,d],[1,-1,d],[2,1,top]]
  for(let i=0;i<nf;i++){
    let tri=[t[i],t[i+nf],t[i+2*nf]]
    // Some survey courtyards carry a horizontal closing face. Dropping
    // only coplanar triangles keeps the adjoining wall and window reveals.
    if(gate.lidY!==undefined && tri.every(j=>Math.abs(points[j][1]-gate.lidY)<.001))continue
    if(planes.some(([axis,k,lim])=>tri.every(j=>k*coords[j][axis]>=lim-.0001))){
      emit(tri);continue
    }
    for(const [axis,k,lim] of planes){
      const rest=[],outside=[]
      let a=tri[tri.length-1],da=k*coords[a][axis]-lim
      for(const b of tri){
        const db=k*coords[b][axis]-lim
        if((da>0)!==(db>0)){
          const fraction=da/(da-db)
          const point=points[a].map((v,j)=>v+fraction*(points[b][j]-v))
          const idx=points.length
          points.push(point)
          coords.push([...gate.local(point[0],point[2]),point[1]])
          rest.push(idx);outside.push(idx)
        }
        ;(db>0?outside:rest).push(b)
        a=b; da=db
      }
      emit(outside)
      tri=rest
      if(tri.length<3)break
    }
  }
  model.nf=result.length/3
  const pack=new Uint32Array(result.length)
  for(let i=0;i<result.length;i++)pack[i%3*model.nf+Math.floor(i/3)]=result[i]
  model.triangles=pack
}

// The city file divides MS into three survey fragments. Remove all skins
// of the clipped auditorium and connector, including the dangling end at
// x=95.5. At McMurrich only open the ground floor under the east bridge.
// open() adds .66 m at either end along local Z.
const medicalCuts = [
  {...opening(['MS',34598,110,91.35,0,60.4,41.44,54,0]),lidY:6.05},
  opening(['MSE',34598,153.7,141.4,0,17.5,8.98,5.24,0]),
]
export function openGates(models) {
  for(const gate of [...gates,oldVic,queenPorch,...medicalCuts])for(const model of models)if(model.id===gate.building)open(model,gate)
  return models
}

export function gateFootprint(g) {
  const U=g.width/2, V=g.depth/2+1.55
  return [g.world(-U,-V),g.world(-U,V),g.world(U,V),g.world(U,-V)]
}

export function inGate(x,z,margin=0) {
  for(const g of gates){
    const [u,v]=g.local(x,z)
    if(Math.abs(u)<g.width/2+margin && Math.abs(v)<g.depth/2+margin)return g
  }
}

// The map records short steps at the west side, then a covered walk.
// Approximate the return to grade within its length, not across the court.
export const sorbara=gates.find(g=>g.id==='SOR')
export const stepsRun=2.257
export function sorbaraHeight(t){
  if(t<=stepsRun)return .045+.135*Math.ceil(t*3/stepsRun)
  return .045+.405*(sorbara.depth-t)/(sorbara.depth-stepsRun)
}
export function gateHeight(x,z) {
  for(const g of gates) {
    if(Math.abs(x-g.x)>14 || Math.abs(z-g.z)>14)continue
    const [u,v]=g.local(x,z)
    const along=Math.abs(v)-g.depth/2
    if(Math.abs(u)>g.width/2+(along>0?.44:0))continue
    if(along<0)return g===sorbara?sorbaraHeight(v+g.depth*.5):g.rise
    if(g.id==='SD' && along<2.04){
      return g.rise*(3-Math.floor(along/.68))/3
    }
  }
  return 0
}

export function gateCollisions({line,box}) {
  const vc=oldVic.world
  line(...vc(-3.038,-1.474),...vc(3.038,-1.474),.275)
  for(const sign of [-1,1]){
    line(...vc(2.926*sign,-1.487),...vc(2.926*sign,7.355),.262)
    line(...vc(3.392*sign,1.607),...vc(3.392*sign,2.441),.681)
    postColumn(3.585*sign,7.009,.473)
  }
  function postColumn(u,v,r){const p=vc(u,v);line(...p,...p,r+.23)}
  line(...vc(0,1.263),...vc(0,7.344),.295)
  for(const g of gates){
    const w=g.width/2, d=g.depth/2
    for(const s of [-1,1]){
      for(const [a,b] of jambs(g))line(...g.world(w*s,a),...g.world(w*s,b),.32)
      if(g.id==='SD'){
        for (const side of [-1,1])line(...g.world((w+.14)*s,d*side),...g.world((w+.14)*s,(d+2.05)*side),.34)
      }
    }
  }
  for(const s of [-1,1]){
    const end=s<0?28.5:38.62
    line(-163.21,-135.11+s*2.32,-163.21,-135.11+s*end,.414)
  }
  // The hedged beds flank a path through the quadrangle. Break them at the
  // intersecting diagonal walks and keep the centre route continuous.
  for (const {x,z,angle,width,depth} of hedgerows)box(x,z,width,depth,angle)
}
export const hedgerows=[-1,1].flatMap(s=>[
  {x:-133.5,z:-135.29+2.36*s,angle:-.021,width:18.4,depth:1.45},
  {x:-103.55,z:-134.89+2.32*s,angle:-.012,width:11.85,depth:1.31}
])

