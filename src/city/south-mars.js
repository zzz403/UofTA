import { ShapeUtils, Vector2 } from 'three'
import { frame } from './geometry.js'
import { curtain, panel, glassEntry } from './curtain.js'
import { marsWest, marsEast } from './south-access.js'
import { wall, apron } from './south-trim.js'

const steel=0x6a7982, zinc=0xa8b3b4, glass=0x445b67, shade=0x303d46
const pale=0xc3ccc9, clear=0x50696e, bronze=0xb79974

// Counterclockwise perimeter as viewed from above. The underside of
// each cantilever is part of the shell, including the tall cutouts over
// University Ave. Each returned frame only covers one continuous face.
export function layer(b,ring,lo,hi,skin=glass,tag=14) {
  const rise=hi-lo, mid=(lo+hi)*.5
  const p=ring.map(([x,z])=>[x,hi,z]),q=ring.map(([x,z])=>[x,lo,z])
  const triangles=ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[])
  for(const [a,c,d] of triangles){
    b.triangle(p[a],p[d],p[c],0x888f8c,5)
    if(lo>.08)b.triangle(q[a],q[c],q[d],zinc,5)
  }
  return ring.map(([x,z],i)=>{
    const [X,Z]=ring[(i+1)%ring.length],f=wall(b,x,z,X,Z)
    panel(f,0,mid,0,f.w,rise,skin,tag)
    return f
  })
}

// Full-height mullions use one face for the entire stack. Preserve
// floor edges at long range but cull the thinner gaskets and fins.
function panes(b,f,lo,hi,n,m,style='plain'){
  const y=(lo+hi)*.5,h=hi-lo, step=h/m, jump=f.w/n
  const deep=style==='dark', paleBand=style==='silver', etched=style==='slits'
  if(deep)panel(f,0,y,.038,f.w,h,0x334a51,14)
  for(let j=0;j<m;j++){
    const y=lo+j*step
    if(paleBand||deep){
      panel(f,0,y+step*.153,.051,f.w,step*.295,deep?0x293740:0x858f96,deep?0:1)
      panel(f,0,y+step*.277,.066,f.w,.126,deep?0x4f666b:pale)
    }
    panel(f,0,y+.061,.11,f.w,deep?.494:.159,deep?0xc2c8c6:0x414f59)
    b.level=1
    panel(f,0,y+step*.776,.072,f.w,.057,steel)
    b.level=0
    if(etched)for(let i=0;i<n;i++){
      const r=(i*127+43*j+i*j*9+13*j*j)%49
      if(r>9)continue
      panel(f,(i+.5-n*.5)*jump,y+step*.471,.079,.193,step*.728,r<3?0xb6c5c7:0x193545,r<3?1:0)
    }
  }
  b.level=1
  for(let i=0;i<=n;i++){
    panel(f,(i-n*.5)*jump,y,.102,.068,h,deep?zinc:0x2b353a)
  }
  b.level=0
  panel(f,0,hi-.085,.11,f.w,.148,zinc)
}

function jewel(b) {
  const edge=layer(b,[[337.234,340.45],[337.463,356.12],[368.412,355.96],[368.329,340.356]],5.48,20.52,0x425d68)
  for(let j of [0,2,3]){
    const f=edge[j]
    panes(b,f,5.48,20.52,j===3?17:9,3,'silver')
    for(let i=0;i<3;i++){
      panel(f,0,8.09+5.013*i,.131,f.w,.084,bronze)
      f.box(0,6.046+5.013*i,.114,f.w+.063,.202,.263,0xbfc4b9)
    }
    f.box(0,20.62,.078,f.w+.213,.323,.296,pale)
  }
}

function westBase(b,labels) {
  const p=[[338.1,340.9],[339,424.6],[398.1,424.1],[397.7,383.8],[407,383.8],
    [407,381.7],[397.7,381.7],[397.5,373.5],[368,373.7],[367.8,340.9]]
  const g=layer(b,p,-.166,7.659,0x34454b)
  for(let i of [0,1,2,3,6,9]){
    const f=g[i]
    curtain(f,0,3.689,.027,f.w,7.331,Math.ceil(f.w/1.806),2,{low:true,frame:0x7a858b,glass:0x364c55})
    f.box(0,.291,.038,f.w,.481,.213,0x858281,5)
    for(let j=1;j<f.w/8.234;j++){
      f.box(-f.w*.5+j*8.234,3.698,.057,.254,7.42,.298,0x49545c)
    }
  }
  const f=frame(b,marsWest.x,marsWest.z,marsWest.a)
  apron(f,0,0,5.456,12.934)
  f.box(0,2.843,.189,7.164,5.682,.186,shade)
  glassEntry(f,0,.092,.292,4.374,4,{h:2.434,frame:zinc})
  curtain(f,0,4.183,.287,6.989,2.881,6,1,{frame:steel,glass:clear})
  for(const s of [-1,1]){
    f.box(s*3.524,2.911,.275,.237,5.863,.447,pale)
    panel(f,s*2.866,1.357,.292,1.04,2.474,0x405660,14)
  }
  f.box(0,3.669,1.632,8.81,.264,3.491,steel)
  f.box(0,3.573,3.349,8.844,.199,.143,zinc)
  for(let i=-3;i<=3;i++){
    f.box(i*1.291,3.485,1.756,.074,.169,3.297,pale)
    if(i%2!==0)f.box(i*1.291,3.373,2.972,.411,.076,.282,0xffecca,6)
  }
  f.box(0,2.995,.439,3.805,.603,.122,shade)
  labels.add(f,0,2.993,.503,3.568,.487,'MaRS • 661 University Avenue','street')
}

function westMass(b) {
  const leg=[368.027,373.589],corner=[397.612,373.422],right=[398.117,424.13],heel=[339.022,424.67]
  const tiers=[
    // Ground-level parking screen and the glazed gallery behind it.
    [7.624,20.505,[[338.292,355.445],heel,right,corner,leg,[367.932,355.408]],3,'plain'],
    [20.472,35.116,[[340.583,342.219],[341.004,382.741],[338.564,382.774],heel,right,corner,leg,[367.866,342.038]],3,'dark'],
    [35.078,62.419,[[338.16,341.026],heel,right,corner,leg,[367.78,340.911]],6,'slits'],
    [62.392,80.694,[[338.16,341.026],[338.541,385.685],[341.391,385.661],[341.753,421.869],[398.078,421.414],corner,leg,[367.78,340.911]],4,'dark'],
    [80.666,99.019,[[338.16,341.026],heel,right,corner,leg,[367.78,340.911]],4,'slits'],
  ]
  for(const [lo,hi,path,m,style] of tiers){
    const faces=layer(b,path,lo,hi)
    faces.forEach((f,i)=>{
      const side=path[i]
      const mode=i===0&&lo>61&&lo<64?'slits':style
      const edge=side[0]>367.5&&i!==path.length-1
      panes(b,f,lo,hi,Math.max(1,Math.round(f.w/1.526)),m,edge?'silver':mode)
    })
  }
  const rear=layer(b,[[345.164,346.726],[345.766,417.079],[391.896,416.783],[391.673,378.698],[365.205,378.839],[365.106,346.617]],98.926,108.251,0x66848c)
  for(let j of [0,1,2,3,4,5]){
    const f=rear[j]
    panes(b,f,98.926,108.251,Math.ceil(f.w/2.324),2)
    if(j%2===0){
      for(let k=0;k<6;k++)panel(f,0,103.548+k*.352,.116,f.w*.671,.251,shade)
    }
  }
  b.box(370.047,110.442,396.672,29.44,4.483,28.372,0xa4adad,0,1)
  for(let i=0;i<5;i++)b.rod([353.467,108.198,361.451+3.95*i],[353.467,111.931,361.451+3.95*i],.664,0xc0c3c3,.51)
}

function screens(b) {
  const hood=layer(b,[[337.093,369.362],[337.693,425.887],[377.652,425.412],[377.288,369.137]],
    7.349,17.378,shade,0)
  for(let i of [0,1,3]){
    const f=hood[i]
    f.box(0,7.799,.056,f.w,.908,.187,0xbcaa91,5)
    for(let j=0;j<33;j++){
      const y=8.346+j*.276
      if(j%7===4)continue
      panel(f,0,y,.165,f.w,.151,j%5===2?0xb4a995:bronze,5)
    }
    for(let j=0;j<f.w/4.11;j++)panel(f,j*4.11-f.w*.5,12.796,.178,.085,9.196,0x9e866a)
  }
}

export function marsWestTower(b,labels){
  westBase(b,labels)
  jewel(b)
  westMass(b)
  screens(b)
}

function medicalBase(b,labels) {
  const f=layer(b,[[518,341.5],[518.2,425.3],[537.1,425.2],[537.1,422.4],[547.9,422.3],[549.4,341.1]],-.16,14.942)
  for(let j of [0,1,3,4,5]){
    const q=f[j]
    panes(b,q,.075,14.942,Math.ceil(q.w/1.918),3,'silver')
    if(j===0)continue
    const n=Math.ceil(q.w/33.6)
    for(let i=0;i<n;i++){
      const w=q.w/n, x=(i+.5-n*.5)*w
      for(const s of [-1,1])q.box(x+s*(w*.5-1.602),7.783,.147,3.174,15.59,.521,0xbbb5a9,5)
      q.box(x,15.148,.14,w+.54,1.027,.497,0xcac1ae,5)
      q.box(x,5.341,.118,w+.12,.473,.569,0xc5bead,5)
    }
  }
  const door=frame(b,marsEast.x,marsEast.z,marsEast.a)
  apron(door,0,0,3.382,17.384)
  glassEntry(door,0,.085,.244,2.618,2,{frame:steel,h:2.553,hood:1.952})
  labels.add(door,0,3.544,.192,2.776,.448,'Medical Discovery Tower')
}

export function marsLabs(b,labels) {
  medicalBase(b,labels)
  const east=layer(b,[[518.081,342.569],[518.276,425.265],[537.335,425.167],[537.318,422.281],[547.985,422.246],[549.265,342.169]],14.885,73.662,0x4a6371)
  for(const [i,f] of east.entries()){
    panes(b,f,14.9,73.662,Math.ceil(f.w/1.666),12,i===4?'plain':'silver')
    if(i===5){
      f.box(1.976,44.16,.192,8.833,59.194,.492,0xb8c2c5,1)
      for(let j=0;j<12;j++)panel(f,1.976,17.44+j*4.89,.46,7.917,.885,glass,14)
    }else if(i===4){
      for(let k=0;k<12;k++)panel(f,0,15.14+4.891*k,.164,f.w,.312,0x202a2e)
    }
  }
  b.box(534.512,77.758,384.378,22.812,8.259,68.529,0x939ea5,.007,1)
  b.box(530.86,80.73,358.274,4.559,2.145,13.415,shade,0,1)
  // The eight-storey South Tower sits behind the low glazed atrium.
  const south=layer(b,[[406.9,365.698],[407.04,411.02],[463.16,410.64],[462.91,404.18],[457.136,404.256],[457.11,366.17]],-.149,38.343,0x596f77)
  for(const f of south)panes(b,f,.053,38.343,Math.ceil(f.w/1.687),8,'silver')
  const plant=layer(b,[[409.2,386.74],[409.3,409.677],[460.147,409.417],[460.12,386.472]],38.29,44.327,0x87989c,1)
  for(const f of plant){
    for(let j=0;j<6;j++)panel(f,0,40.135+j*.353,.069,f.w*.871,.212,shade)
  }
  for(let j=0;j<4;j++)b.box(416.442+j*11.76,45.736,397.982,9.18,2.852,12.28,0x858b8b,.011,1)
  const infill=layer(b,[[457.08,380.062],[457.142,404.337],[518.253,402.799],[518.208,379.782]],-.141,18.921,0x6a7374,1)
  for(const j of [1,3])panes(b,infill[j],.053,18.921,28,4,'dark')
  const flank=layer(b,[[456.795,366.074],[456.875,379.91],[457.103,380.18],[457.096,378.214],
    [461.8,378.275],[461.8,369.1],[457.806,369.1],[457.799,366.07]],-.14,18.986)
  panes(b,flank[4],.051,18.986,6,4,'silver')
  const gallery=layer(b,[[512.098,365.932],[512.214,377.7],[512.811,377.792],[512.895,379.828],
    [518.254,379.791],[518.232,365.897]],-.071,18.629)
  panes(b,gallery[0],.079,18.56,7,4,'silver')
}

// The narrow structure between the streetcar stop and MaRS is the
// south-east entrance to Queen's Park subway, not another office wing.
export function queensParkPavilion(b,labels) {
  const shell=layer(b,[[327.5,329.7],[327.9,343.8],[333.2,343.7],[332.8,329.6]],-.127,3.477,0x405659)
  for(let j=0;j<4;j++){
    const f=shell[j],w=f.w,n=j%2===0?8:3
    f.box(0,.209,.052,w+.164,.464,.196,0x939392,5)
    for(let i=0;i<=n;i++)f.box((i-n*.5)*w/n,1.743,.057,i===0||i===n?.221:.049,2.848,.156,pale)
    f.box(0,3.307,.079,w+.224,.751,.292,0xe5e4df,5)
    f.box(0,3.715,.057,w+.321,.093,.346,zinc)
    for(let t=0;t<2;t++)panel(f,0,1.284+.073*t,.163,w-.193,.039,0xc8cfd1)
    labels.add(f,j%2===0?-3.182:0,3.304,.237,2.521,.425,'Queen’s Park','stone')
  }
  const front=shell[1]
  glassEntry(front,0,.07,.146,3.152,3,{frame:zinc,h:2.43})
  front.box(0,2.699,.294,3.524,.173,.396,steel)
  labels.add(front,0,2.695,.496,1.06,.153,'SUBWAY','transit')
}
