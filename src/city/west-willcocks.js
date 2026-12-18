import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { sides,wall,lip,light,paving,concrete,iron } from './west-common.js'

const white=0xd2d2c9, metal=0x969fa2, charcoal=0x444d54, dark=0x263036
const glass=[0x343e45,0x424643,0x676b6b,0x565a5a,0x323c41,0x75746a]

// The city mesh contains the actual window reveals of the Spadina side.
// The outer pane of each opening, in westing, north and south limits, plus
// the number of floors below the cut-out. All levels share the same jambs.
const bays=[
  [474.511,77.05,75.25],[474.54,75.25,73.45],[474.575,72.3,70.5],
  [474.6,69.3,67.55],[474.65,65.75,63.95,3],[474.65,63.4,61.6,3],
  [475,60.85,59.05,3],[475.025,57,55.2,3],[475.05,54.3,52.55],
  [475.075,51.95,50.15],[475.1,49,47.2],[474.55,45.45,43.65],
  [474.575,43.35,41.55],[474.6,39.8,38],[475.25,36.7,34.9],
  [475.275,34.05,32.25],[475.3,31.65,29.85],[475.325,28.1,26.3],
  [475.35,25.7,23.95]
]

export function residenceStyle(x,y,z,nx,ny,nz){
  if(z>=-17)return
  if(y<5.284){
    if(z< -68.414 && (x< -468.16||x> -456.21))return 21
    if(z< -68.42&&x> -464.648&&x< -456.419&&Math.abs(nx)<.71)return 21
    if(z> -63.322&&x<-472.753&&z< -32.108)return 21
    if(z> -32.08&&x< -472.008)return 21
    return 6
  }
  if(x < -469.178 && z< -22.782){
    if(z> -66.235&&z< -55.578&&y>14.551)return 21
    if(z> -61.01&&z< -55.591&&Math.abs(nx)<.35)return 21
    return 24
  }
  if(x> -452.181&&Math.abs(nx)>.511 && z< -22.94)return 14
  if(z< -77.54&&x> -456.61)return 14
  if(z< -75.048&&x< -457.42&&x> -464.887)return 14
  if(x< -468.15&&z> -23.251)return 14
  return 6
}

export function residenceWest(b,labels) {
  let index=0
  for(const [x,n,s,levels=7] of bays){
    const f=frame(b,-x,-(n+s)*.5,-Math.PI*.5-.011)
    const w=n-s
    for(let j=0;j<levels;j++){
      const centre=7.55+2.8*j
      const side=((index+j*5)%11)<5?1:-1
      panel(f,0,centre,.041,w-.019,1.785,0x252628)
      panel(f,0,centre,.068,w-.117,1.674,glass[(index*7+j*5)%glass.length],1)
      const u=(w*.5-.28)*side
      // The small projecting vent alternates sides from room to room.
      b.level=1
      panel(f,u,centre,.119,.476,1.678,0x273338,1)
      for(const dir of sides) {
        const U=u+dir*.22
        panel(f,U,centre,.221,.056,1.781,white)
        f.quad([U,centre-.856,.081],[U,centre-.856,.222],[U,centre+.856,.222],[U,centre+.856,.081],metal)
        const Y=centre+dir*.853
        panel(f,u,Y,.222,.495,.06,white)
      }
      b.level=0
    }
    index++
  }

  // The high opening is a true notch in the red brick wall. Clad only
  // its low parapet and two returns, retaining the view into the recess.
  const f=frame(b,-475.42,-60.87,-Math.PI*.5-.0111)
  for(const s of sides){
    f.box(5.539*s,20.468,.022,.547,11.664,.156,white,5)
    for(let j=0;j<5;j++)panel(f,s*5.539,15.048+j*2.49,.105,.551,.023,metal)
  }
  f.box(0,14.084,-.258,11.598,1.261,.779,white,5)
  for(let j=-7;j<=7;j++)panel(f,j*.721,14.071,.143,.023,1.218,metal)
  const bridge=f.local(0,0,-7.468)
  curtain(bridge,0,18.145,0,10.582,1.785,8,1,{frame:metal,bar:.089})
  const topWing=wall(b,-474.65,-78.25,-475.55,-22.95)
  const g=topWing.f
  for(const [a,end] of [[0,11.483],[23.146,topWing.w]]){
    const h=(a+end)*.5
    lip(g,h,26.301,-.11,end-a,.102,.186,iron)
  }
  // Five surveyed piers separate the glass-fronted lecture hall from
  // the covered walk along the western wall.
  const west=wall(b,-470.494,-63.15,-470.794,-32.05)
  curtain(west.f,west.w*.5,2.656,.038,west.w,5.179,23,2,{frame:metal,bar:.066})
  for(let j=0;j<5;j++){
    const x=-473.562-.069*j,z=-60.876+5.8*j
    const slab=frame(b,x,z,-Math.PI*.5-.009)
    slab.box(0,.126,0,.499,.218,1.663,concrete,5)
    slab.box(0,5.159,0,.416,.251,3.192,metal)
    light(slab,.973,5.157,.27,.679)
  }
  // The wood and glass entrance on the south end faces the streetcar stop.
  const south=frame(b,-472.727,-27.907,-Math.PI/2-.008)
  curtain(south,0,2.652,.028,4.091,5.197,4,2,{frame:metal})
  glassEntry(south,0,.062,.139,2.169,2,{frame:metal})
  labels.add(south,0,2.831,.281,2.142,.516,'New College')
  paving(g,27.77,-1.714,55.562,6.427,0xb5ac9b)
}

export function residenceFront(b,labels){
  // Willcocks Street. Two cantilevered ends flank the aluminium stair
  // stack. The timber and glass vestibules are inset from the upper floor.
  const darkWing=wall(b,-451.2,-77.95,-456.2,-78)
  const D=darkWing.f
  panel(D,2.491,15.798,.043,4.982,20.994,charcoal)
  for(let i=1;i<5;i++){
    const u=i*1.004
    panel(D,u,15.793,.062,.031,20.941,dark)
    for(let j=0;j<6;j++)panel(D,u-.498,6.379+(i%2)*1.814+3.54*j,.068,.979,.026,dark)
  }
  lip(D,2.51,26.348,.014,5.068,.094,.134,metal)
  const stack=wall(b,-457.55,-75.45,-464.7,-75.55)
  panel(stack.f,stack.w*.5,15.886,.059,stack.w,21.36,metal)
  for(let floor=0;floor<7;floor++){
    const y=7.526+floor*2.8
    panel(stack.f,stack.w*.5,y,.076,stack.w,1.999,0x4b5a61,1)
    panel(stack.f,stack.w*.5,y+.973,.117,stack.w,.059,white)
    panel(stack.f,stack.w*.5,y-.986,.117,stack.w,.063,white)
    const x=1.959+(floor%3)*1.031
    panel(stack.f,x,y-.652,.148,1.144,.592,dark,1)
    for(let i=0;i<=6;i++)stack.f.box(i*stack.w/6,y,.131,.056,2.802,.087,0xc0c4c1)
  }
  lip(stack.f,stack.w*.5,26.611,.067,stack.w+.169,.105,.147,metal)
  const link=wall(b,-464.55,-74.4,-469.25,-74.45)
  curtain(link.f,link.w*.5,15.771,.063,link.w,20.947,4,7,{frame:iron,slab:.275,bar:.061})
  const side=wall(b,-469.204,-78.152,-474.65,-78.25)
  lip(side.f,side.w*.5,26.316,.008,side.w,.109,.089,metal)
  side.f.box(side.w*.5,14.453,.12,side.w,.17,.33,0x4f3931)
  const low=wall(b,-450.9,-73,-456.25,-73.05)
  curtain(low.f,low.w*.5,1.554,.041,low.w,2.927,4,1,{frame:metal})
  D.box(2.545,4.174,-.182,5.433,2.34,.753,concrete,15)
  lip(D,2.561,5.343,.191,5.482,.084,.184,metal)
  labels.add(D,2.561,3.894,.203,3.988,.511,'New College III','stone')
  const G=wall(b,-456.253,-74.052,-464.632,-74.144)
  const f=G.f
  curtain(f,G.w*.5,2.654,.021,G.w,5.177,7,2,{frame:metal,bar:.075})
  const lobby=f.local(6.679,0,.05)
  glassEntry(lobby,0,.061,.121,2.246,2,{frame:white})
  labels.add(lobby,0,2.943,.247,2.337,.459,'45 Willcocks St','stone')
  const entrance=wall(b,-468.15,-68.4,-474.6,-68.45)
  curtain(entrance.f,entrance.w*.5,2.628,.062,entrance.w,5.171,5,2,{frame:metal,bar:.072})
  glassEntry(entrance.f,3.947,.046,.145,2.427,2,{frame:metal})
  labels.add(entrance.f,3.948,2.925,.294,2.182,.481,'New College')
  for(let i=0;i<4;i++){
    const x=-474.71+1.597*i
    b.box(x,5.238,-73.157,.058,.052,9.737,metal,-.01)
    b.box(x+.782,5.203,-73.167,.45,.129,.201,0xf6e0ad,0,6)
  }
  const front=frame(b,-462.655,-77.86,Math.PI-.011)
  paving(front,-1.967,.346,20.075,11.49,0xb3ada2)
  paving(front,10.648,-1.883,5.051,15.906,0xaca598)
}

export function eastCourt(b){
  const {f}=wall(b,-451.8,-22.85,-451.2,-77.95)
  for(let j=0;j<7;j++){
    const y=7.509+j*2.809
    const a=j<3?14.414:.065
    const w=54.584-a
    if(j>2)panel(f,a+7.177,y,.263,14.206,2.844,metal)
    panel(f,a+w*.5,y,.294,w,1.943,0x4b5961,1)
    for(const s of sides)lip(f,a+w*.5,y+s*.998,.201,w,.082,.181,white)
    for(let i=0;i<19;i++){
      const u=.51+i*2.899
      if(u<a)continue
      const side=(i+j)%3===0?-1:1
      f.box(u,y,.267,.091,2.812,.211,white)
      panel(f,u+.481*side,y,.349,.056,1.853,white)
    }
  }
  lip(f,27.581,26.313,.116,55.291,.094,.343,metal)
  for(const [u,w] of [[.537,.577],[14.24,.633]])f.box(u,9.839,.259,w,9.026,.484,white,5)
  const loggia=frame(b,-462.388,-30.264,Math.PI/2-.0111)
  curtain(loggia,0,9.832,.051,12.742,8.694,9,3,{frame:metal,bar:.091})
  lip(f,7.408,14.575,.018,14.489,.613,.469,white)
  lip(f,7.408,5.745,.012,14.489,.795,.511,white)
  const base=frame(b,-451.101,-54.764,Math.PI*.5-.0113)
  curtain(base,0,4.197,.041,36.231,1.986,25,1,{frame:metal,bar:.054})
}

