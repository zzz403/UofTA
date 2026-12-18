// The Fisher side facing Harbord. The glazed terrace, opening in the
// retaining wall and new stairs all use the same perimeter as walking.
import {frame} from './geometry.js'
import {panel, curtain, glassEntry} from './curtain.js'
import {fisherWest, westApron, timeCapsule} from './fisher-access.js'

const mid=0xaca394,raw=0xbbb4a7,pale=0xd6cfc0,metal=0x92918d,steel=0x383837
const glass=0x273642,zinc=0x726f6a,slate=0x575b5f,sides=[-1,1]
const wall=(b,[x,z],[u,v])=>frame(b,(x+u)/2,(z+v)/2,Math.atan2(z-v,u-x))
function landing(b){
  const {h}=fisherWest
  const at=([x,z],y)=>[x,y,z]
  const centre=[-237.339,h,-343.846]
  for(let i=0;i<westApron.length;i++){
    const p=westApron[i],q=westApron[(i+1)%westApron.length]
    b.triangle(centre,at(q,h),at(p,h),0xb1a89a,11)
    if(i===westApron.length-1)continue
    const f=wall(b,p,q)
    const w=Math.hypot(p[0]-q[0],p[1]-q[1])
    f.box(0,h*.5,-.089,w+.04,h,.178,mid,15)
    if(i>1&&i<7)continue
    f.box(0,h+.363,-.046,w+.075,.833,.204,raw,15)
    f.box(0,h+.813,-.053,w+.076,.073,.266,pale,5)
    f.box(0,h+.984,-.054,w+.105,.063,.069,zinc)
    const n=Math.ceil(w/1.754)
    for(let j=0;j<=n;j++)f.post(w*(j/n-.5),h+.824,-.054,.032,.155,zinc)
  }
}
function stairWall(f,u,a,t,y,h){
  const x=v=>[u-.104,v,a],q=v=>[u-.104,v,t]
  const X=v=>[u+.104,v,a],Q=v=>[u+.104,v,t]
  f.quad(x(0),q(0),q(h),x(y),mid,15)
  f.quad(X(0),Q(0),Q(h),X(y),mid,15)
  f.quad(x(y),q(h),Q(h),X(y),pale,5)
  f.quad(q(0),Q(0),Q(h),q(h),mid,15)
  // The inside parapet is lined in dark folded metal with narrow joints.
  const n=Math.ceil((t-a)/1.054),v=u-Math.sign(u)*.109
  const point=(j,drop)=>[v,y+(h-y)*j/n-drop,a+(t-a)*j/n]
  for(let i=0;i<n;i++){
    f.quad(point(i,.061),point(i+1,.061),point(i+1,.954),point(i,.954),slate)
    f.line(point(i,.056),point(i,.953),.012,steel,.012,4)
  }
  f.line([u,y,a],[u,h,t],.064,metal,.064,6)
}
function handrail(f,u,a,t,y,h){
  f.line([u,y,a],[u,h,t],.032,metal,.032,8)
  for(let i=0,n=Math.ceil((t-a)/1.576);i<=n;i++){
    const p=i/n
    const x=a+(t-a)*p,H=y+(h-y)*p
    f.post(u,H-.994,x,.026,1.003,metal,.026,7)
  }
}
export function fisherWestStair(b,labels){
  const {x,z,a,n,w,d,h,pad,rest,rise,length}=fisherWest
  landing(b)
  const f=frame(b,x,z,a)
  const turn=pad+n*d/2,half=h-n*rise/2
  const stops=[[0,h],[pad,h],[turn,half],[turn+rest,half],[length,.057]]
  for(let k=1;k<stops.length;k++){
    const [u,y]=stops[k-1],[v,H]=stops[k]
    for(const s of sides)stairWall(f,s*(w/2-.031),u,v,y+1.122,H+1.122)
    if(k>1)for(const s of [-1,0,1])handrail(f,s*(w/2-.23),u,v,y+.931,H+.931)
  }
  for(const s of [-1,0,1]){
    const u=s*(w/2-.23)
    for(const [v,y,dir] of [[pad,h,-1],[length,.057,1]]){
      f.box(u,y+.93,v+dir*.166,.052,.059,.342,metal)
      f.post(u,y+.044,v+dir*.334,.029,.895,metal)
    }
  }
  // Dark letters are mounted directly on the light panels beside the flight.
  const face=frame(b,-237.648,-327.704,-Math.PI/2-.012)
  labels.add(face,.26,5.779,.188,6.991,.602,'Fisher Rare Book Library','letters')
  // Rear face of the bridge across to the main stacks.
  const g=wall(b,[-244.35,-355.19],[-230.35,-346.65])
  curtain(g,0,7.235,.082,15.603,7.198,10,2,{frame:steel,glass,bar:.084})
  glassEntry(g,-2.851,h,.147,3.263,2,{frame:steel,mat:zinc})
  g.box(-2.856,h+2.591,.134,3.439,.344,.197,steel)
  labels.add(g,-2.856,h+2.611,.246,2.36,.289,'Fisher Library','stone')
  for(const s of sides)g.box(s*7.48,8.397,.286,.829,16.73,.639,raw,15)
  g.box(0,11.047,.632,16.272,1.304,2.32,mid,15)
  curtain(g,0,13.821,1.441,15.792,4.287,12,1,{frame:steel,glass,bar:.121})
  for(const y of [11.818,15.386])g.box(0,y,1.591,15.864,.107,.162,steel)
  g.box(0,16.558,.602,16.311,1.258,2.369,mid,15)
  g.box(0,17.381,.834,16.244,.463,1.71,zinc)
  for(let i=-4;i<=4;i++)g.box(i*1.622,10.394,.81,.102,.124,1.454,steel)
  g.box(0,21.198,.097,15.801,7.633,.235,raw,15)
  for(let i=0;i<9;i++)g.box((i-4)*1.614,21.141,.272,1.353,6.849,.193,0x807c71,16)
}

export function fisherPergola(b){
  // The hexagonal coffered canopy over the time capsules. Two cast
  // concrete test panels with commemorative plaques form its west side.
  const f=frame(b,...timeCapsule)
  f.box(0,.051,0,2.928,.098,3.221,0xb4a598,11)
  for(let i=-6;i<=6;i++)f.box(0,.101,i*.229,2.902,.006,.019,0x736a5a)
  for(const u of sides)for(const v of sides)f.box(u*1.094,1.974,v*.7,.32,3.976,.326,raw,15)
  f.box(-1.094,1.137,0,.27,2.204,1.495,mid,2)
  for(let k=0;k<4;k++){
    const y=.431+k*.524
    f.box(-1.094,y,0,.325,.494,1.352,k===2?raw:mid,k===1?2:5)
  }
  const plaque=f.local(-.915,0,0,Math.PI*.5)
  for(const y of [.963,1.621]){
    plaque.box(0,y,0,.528,.322,.048,0xad8c52)
    panel(plaque,0,y,.026,.493,.289,0x282421)
    for(let j=-3;j<=3;j++)panel(plaque,0,y+.033*j,.029,.412-.041*Math.abs(j),.006,0xad8c52)
  }
  const at=(i,r,y)=>[r*Math.cos(i*Math.PI/3+Math.PI/6),y,r*Math.sin(i*Math.PI/3+Math.PI/6)]
  for(let i=0;i<6;i++){
    const lo=(k,r=1.51)=>at(k,r,3.543),hi=(k,r=1.51)=>at(k,r,3.943)
    f.quad(lo(i),lo(i+1),hi(i+1),hi(i),mid,15)
    f.tri(hi(i),hi(i+1),[0,3.943,0],raw,5)
    f.tri(at(i,1.479,3.789),at(i+1,1.479,3.789),[0,3.789,0],zinc,5)
    f.quad(lo(i),lo(i+1),at(i+1,1.479,3.789),at(i,1.479,3.789),mid,2)
    f.line([0,3.564,0],lo(i),.084,raw,.071,5)
    f.line(lo(i),lo(i+1),.073,raw,.073,5)
  }
  f.post(0,3.511,0,.105,.091,steel,.109,6)
}

