import { frame } from './geometry.js'
import { colonnade, flights } from './access.js'
import { bronze, surround } from './masonry.js'
import { ashlar, bone, lancet, pier, pointed, pinnacle } from './gothic.js'

const stone=0xbab9b7
const pale=0xc3bbad
const welt=0x938773

export function stairways(batch,idCode) {
  for(const {id,x,z,a,w,d,n,h,rise,pad,rest=0} of flights){
    if(id!==idCode)continue
    const gb=id==='GB'
    const f=frame(batch,x,z,a)
    f.box(0,h*.5,pad*.5-.047,w,h,pad+.126,gb?0x998f82:0xbcb6ac,11)
    for(let k=0;k<n;k++){
      const y=h-k*rise,u=pad+k*d+(k>=n/2?rest:0)
      if(rest&&k===n/2)f.box(0,y*.5,u-rest*.5,w,y,rest+.01,0xb4aa9b,11)
      f.box(0,y*.5,u+d*.5,w,y,d+.009,gb?0xa1988b:0xb2a899,gb?11:5)
      if(gb){
        f.box(0,y-.079,u+d,w+.055,.151,.068,0x353334,5)
        f.box(0,y-.008,u+d+.017,w+.056,.017,.061,0x837d73,5)
        for(let j=-4;j<=4;j++){
          f.box(j*1.782,y-.075,u+d+.035,.011,.14,.007,0x6f6960,5)
        }
      }else f.box(0,y-.037,u+d,w+.055,.079,.083,0xdacfb9,5)
      for(let i=1;i<6;i++)f.box((i/6-.5)*w,y+.003,u+d*.5,.009,.006,d,0x766859)
    }
  }
}

function closedLight(f,u,y,z,w,h,lights=2,levels=2) {
  const t=.082,W=w*.5,H=h*.5
  f.box(u,y,z+.021,w+.12,h+.093,.071,0x403b35)
  f.quad([u-W,y-H,z+.062],[u+W,y-H,z+.062],[u+W,y+H,z+.062],[u-W,y+H,z+.062],0x232e33,12)
  surround(f,u,y,z+.119,w,h,t,.207,pale,5)
  for(let j=1;j<lights;j++)f.box(u-W+j*w/lights,y,z+.133,.059,h,.152,bone,5)
  for(let i=1;i<levels;i++)f.box(u,y-H+i*h/levels,z+.137,w,.084,.162,bone,5)
  f.box(u,y-H-.087,z+.143,w+.29,.143,.389,bone,5)
  f.box(u,y+H+.119,z+.169,w+.366,.123,.331,bone,5)
  for(let j of [-1,1])f.box(u+j*(W+.128),y+H-.049,z+.134,.103,.34,.278,welt,5)
}
export { closedLight }

export function lamp(f,u,z,h=3.725) {
  const stand=f.local(u,0,z)
  stand.post(0,0,0,.191,.576,bronze,.135,8)
  stand.post(0,.533,0,.112,h-.55,0x25302f,.061)
  for(let level of [.16,.54,.71,h-.831,h-.227])stand.post(0,level,0,.146,.089,bronze,.149,8)
  for(let j of [-1,0,1]){
    const l=stand.local(j*.416,h-Math.abs(j)*.364,0)
    if(j) {
      l.line([0,-.073,0],[-.408*j,-.412,0],.042,bronze)
      l.line([0,-.164,0],[-.403*j,-.164,0],.037,bronze)
    }
    l.post(0,-.207,0,.069,.226,bronze,.138)
    l.post(0,.018,0,.119,.141,0xede8d1,.181,9,6)
    l.post(0,.159,0,.181,.184,0xe6e1ce,.103,9,6)
    l.post(0,.341,0,.121,.112,bronze,.016)
  }
}

function portico(batch,X,Z,first){
  const f=frame(batch,X,Z,-.0183)
  const floor=first?.576:.468
  for(let s of [-1,1]){
    pier(f,s*3.644,.034,[[2.037,1.1],[9.732,.814],[13.227,.507]],1.034,.881,stone)
    lancet(f,s*1.127,floor,.091,1.869,3.461,{deep:true,door:true,lights:2,thick:.199,rise:1.04})
    lancet(f,s*1.085,4.938,.078,1.296,2.12,{deep:true,lights:2,thick:.098,rise:.672})
    lamp(f,s*(first?3.546:3.213),first?2.74:2.644)
    pinnacle(f,s*3.59,12.785,.242,3.489,.391)
    f.box(s*2.784,1.756,.133,.764,.36,.148,bronze)
    f.box(s*2.785,1.752,.21,.621,.233,.027,0xa6936e,5)
  }
  closedLight(f,0,9.776,.069,3.651,3.887,5,2)
  f.box(0,12.119,.044,8.633,1.123,.854,stone,2)
  for(let y of [11.986,12.69])f.box(0,y,.271,8.998,.161,.577,bone,5)
  for(let x=-3;x<=3;x++)f.box(x,12.561,.315,.192,.682,.34,ashlar,5)
  const banner=f.local(-2.607,8.43,.178)
  banner.line([0,0,0],[0,0,1.173],.034,bronze)
  banner.box(0,-1.664,.617,.065,3.29,1,0x921e2b)
  for(let side of [-1,1])for(let k=0;k<4;k++)banner.box(side*.036,-.431-.129*k,.627,.016,.036,.496-.065*k,0xe9dec7)
}
function chimneys(b,x,z,w=3.11,y=17.21) {
  const f=frame(b,x,z,-.015)
  f.box(0,y*.5,0,w,y,1.329,stone,2)
  f.box(0,y,0,w+.287,.298,1.638,bone,5)
  const N=Math.round(w/.681)
  for(let i=0;i<N;i++){
    const a=(i-(N-1)*.5)*w/N
    f.post(a,y+.082,0,.355,2.218,0xbab2a6,.331,8,2)
    f.post(a,y+2.232,0,.414,.189,pale,.413,8,5)
    f.post(a,y+2.413,0,.26,.039,0x373737)
  }
}
export function hartHouse(batch,labels){
  for(const [x,z] of [[88.461,-181.014],[134.303,-179.725]]){
    const portal=frame(batch,x,z,-.0183)
    labels.add(portal,2.784,1.753,.229,.672,.223,'Hart House','stone')
    labels.add(portal,-2.784,1.753,.229,.672,.223,'Hart House','stone')
  }
  portico(batch,88.461,-181.014,true)
  portico(batch,134.303,-179.725,false)
  for(const [x,z,w] of [[97.33,-184.021,9.18],[111.272,-184.057,9.713],[125.358,-183.877,9.32]]){
    const f=frame(batch,x,z,-.013)
    for(const i of [-1,0,1]){
      const u=i*w*.319
      closedLight(f,u,4.821,.052,1.18,2.311,2,2)
      closedLight(f,u,8.704,.052,1.252,2.596,2,2)
      closedLight(f,u,1.545,.062,1.014,1.337,2,1)
    }
    for(const [level,h,d] of [[.376,.76,.426],[2.791,.237,.297],[10.987,.134,.259],[12.054,.346,.466]]){
      f.box(0,level,.046,w+.189,h,d,pale,5)
    }
    f.box(0,11.594,.036,w,.813,.283,ashlar,2)
    f.box(0,12.229,.01,w+.116,.136,.523,0x697572)
  }
  for(const [x,z,w] of [[69.223,-186.742,4.04],[76.599,-186.886,4.329],[104.157,-182.653,4.49],[118.389,-182.462,4.58]]){
    const f=frame(batch,x,z,-.014)
    for(const s of [-1,1]) {
      f.box(s*(w*.5-.114),6,.057,.243,12.073,.294,pale,5)
      for(let y of [4.865,8.713])closedLight(f.local(s*(w*.5+.045),0,-.716,s*Math.PI*.5),0,y,0,.813,2.547,1,2)
    }
    for(let y of [4.846,8.697])closedLight(f,0,y,.097,w-.764,3.101,5,2)
    if(x===118.389)lancet(f,0,.083,.051,1.748,2.756,{door:true,deep:true,lights:2})
    else closedLight(f,0,1.543,.055,2.287,1.391,3,1)
    f.box(0,11.49,.075,w,.958,.292,ashlar,2)
    for(let y of [2.887,6.732,10.627,12.011])f.box(0,y,.134,w+.282,.243,.489,pale,5)
  }
  for(const x of [62.257,72.866,81.595]){
    const f=frame(batch,x,x<66?-189.749:-188.697,-.013)
    for(let y of [2.132,5.544,9.369])closedLight(f,0,y,.067,x===62.257?2.059:1.295,2.063,x===62.257?3:2,2)
  }
  chimneys(batch,83,-191,2.671,16.66)
  chimneys(batch,98,-187.794,3.07,21.92)
  chimneys(batch,123.32,-187.986,3.136,21.929)
  chimneys(batch,138.06,-189.4,2.251,20.146)
}

// A covered, open-sided walk west of the Tower, aligned with the path
// between the garden and Tower Road. Pillars leave each bay traversable.
export function memorial(batch) {
  const {x,z,a,length:L,count}=colonnade
  const f=frame(batch,x,z,a)
  const w=L/count
  f.box(0,.056,0,L+.35,.091,3.245,stone,5)
  f.box(0,2.473,-1.32,L+.338,4.943,.441,stone,2)
  f.box(0,4.73,0,L+.439,.373,3.395,0x827e70,5)
  f.box(0,5.015,0,L+.602,.192,3.547,pale,5)
  for(let i=0;i<=count;i++){
    const u=(i-count/2)*w
    for(let t of [-1,1]){
      const v=t>0?1.241:-1.065
      f.box(u,1.536,v,.387,3.027,.46,stone,2)
      f.box(u,.349,v,.566,.673,.645,pale,5)
      f.box(u,2.823,v,.524,.151,.618,bone,5)
      for(let k of [-1,1])f.post(u+k*.174,.629,v+.167,.063,2.18,pale)
    }
    if(i===count)continue
    const X=u+w*.5,R=w*.5-.174
    f.box(X,2.137,-1.1,w-.214,3.929,.107,0xd2c8b5,13)
    for(const v of [1.48,-.926]){
      pointed(f,X,2.896,v,R,1.425,.239,.451,bone,16)
      for(let j=0;j<16;j++) {
        const p=k=> {
          const ang=Math.PI*k/16
          return [X+R*Math.cos(ang),2.896+1.425*(.628*Math.sin(ang)+.372*(1-Math.abs(Math.cos(ang)))),v-.056]
        }
        const A=p(j),B=p(j+1)
        f.quad(A,B,[B[0],4.666,B[2]],[A[0],4.666,A[2]],stone,2)
        const depth=v>0?-.316:.266
        const a=[A[0],A[1],A[2]+depth],b=[B[0],B[1],B[2]+depth]
        f.quad(a,[a[0],4.66,a[2]],[b[0],4.66,b[2]],b,stone,2)
        f.quad(a,b,B,A,pale,5)
      }
    }
    for(let t of [-1,1])for(let q of [-1,1]) {
      const p=k=>[X+R*t*(1-k*.2),2.896+1.59*Math.sin(k*.29),.17+q*(1-k*.2)*1.157]
      for(let j=0;j<5;j++)f.line(p(j),p(j+1),.064,bone,.064,5)
    }
  }
}

