import {frame,TAU} from './geometry.js'
import {alexandra,bennett,bloorRails} from './access.js'
import {shade} from './masonry.js'

const iron=0x27282c,brass=0xa88147,slate=0x3c3b37,limestone=0xd7d1c5
const ochre=0xd6ac76

function lamp(f,x,y,z) {
  const at=f.local(x,y,z,Math.PI*.25)
  at.post(0,-.066,0,.039,.128,iron,.073,6)
  at.post(0,.04,0,.079,.26,0xe3d3ad,.167,4,6)
  at.post(0,.299,0,.191,.036,iron,.191,4)
  at.post(0,.335,0,.191,.137,slate,.017,4)
  at.post(0,.44,0,.028,.092,iron,.014,6)
  for(let j=0;j<4;j++){
    const r=at.local(0,0,0,j*TAU/4)
    r.line([0,.032,.078],[0,.302,.168],.021,iron,.021,4)
  }
}
function spandrel(f,y){
  const g=f.local(0,y,0)
  for(let [h,r,r2,H] of [[0,.31,.209,.068],[.068,.207,.079,.261],[.332,.101,.068,.352],[.664,.105,.09,.115],[.774,.047,.073,.761],[1.504,.119,.057,.338],[1.835,.048,.049,.243]])g.post(0,h,0,r,H,iron,r2)
  for(let j=0;j<4;j++){
    const r=g.local(0,0,0,Math.PI*.244+j*TAU*.25)
    for(let [a,b] of [[[0,.038,.371],[0,.164,.168]],[[0,.164,.168],[0,.453,.067]],[[0,1.507,0],[0,1.873,.224]],[[0,1.873,.224],[0,1.805,.442]],[[0,1.805,.442],[0,1.618,.523]]])r.line(a,b,.034,iron,.029,5)
    r.line([0,.781,.081],[0,1.122,-.083],.021,iron,.021,4)
    r.line([0,1.122,-.083],[0,1.505,.083],.021,iron,.021,4)
    lamp(r,0,1.073,.523)
  }
  lamp(g,0,2.055,0)
}
function northColumn(f,tall,initial){
  const h=tall?3.142:2.308
  const w=tall?.955:.617
  f.box(0,.175,0,w+.086,.35,w+.086,0xbe976d,2)
  f.box(0,.352,0,w+.051,.085,w+.051,ochre,5)
  const n=tall?7:6
  for(let j=0;j<n;j++){
    const dx=.04*(j%2)
    const t=(h-.467)/n
    f.box(0,.392+t*(j+.5),0,w+dx,t-.019,w+dx,shade(ochre,1.056-.033*(j%4)),2)
  }
  f.box(0,h-.047,0,w+.078,.159,w+.078,0xd5b283,5)
  f.box(0,h+.056,0,w+.148,.085,w+.148,0x574a37)
  f.box(0,h+.118,0,w+.222,.052,w+.222,slate)
  f.box(0,h+.193,0,w+.082,.117,w+.082,slate)
  if(tall){
    spandrel(f,h+.241)
    const v=.531
    const back=f.local(0,0,0,Math.PI)
    for(const [g,engrave] of [[f,initial],[back,!initial]]){
      if(engrave){
        for(let s of [-1,1]){
          g.line([s*.154,1.201,v],[0,1.634,v],.026,iron,.022,6)
          g.line([s*.112,1.419,v],[s*.197,1.479,v],.015,iron,.016,6)
        }
        g.box(0,1.334,v,.196,.036,.035,iron)
        g.box(0,1.869,v,.305,.063,.045,iron)
        for(let k=-2;k<=2;k++)g.line([k*.059,1.873,v],[k*.092,2.041-Math.abs(k)*.024,v],.032,iron,.027,5)
      }else{
        g.box(0,1.615,v,.446,.745,.063,0x544934,15)
        for(let k=0;k<9;k++)g.box(0,1.357+k*.068,v+.034,k%4===1?.221:.356,.014,.015,brass)
        for(let s of [-1,1])for(let t of [-1,1])g.box(s*.17,1.62+t*.306,v+.034,.023,.023,.018,brass)
      }
    }
  }else{
    f.post(0,h+.23,0,.131,.194,slate,.18)
    f.post(0,h+.424,0,.18,.112,slate,.031)
  }
}
function ironwork(b,[x,z],[X,Z],high){
  const d=Math.hypot(X-x,Z-z)
  const f=frame(b,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
  if(high){
    const n=Math.ceil(d/.169)
    f.box(0,.118,0,d,.228,.202,0x86745d,5)
    for(const y of [.32,.622,1.973])f.box(0,y,0,d,.052,.047,iron)
    for(let k=0;k<n;k++){
      const u=((k+.5)/n-.5)*d,h=2.13+.067*Math.sin(k*.72)
      f.box(u,h*.5+.087,0,.033,h-.2,.03,iron)
      if(d<7)f.post(u,h-.055,0,.048,.169,iron,.002,4)
    }
  } else{
    const n=Math.ceil(d/2.22)
    f.box(0,.123,0,d+.119,.247,.372,0x9a8d7b,2)
    for(let k=0;k<n;k++)f.box((k/n-.5)*d,.637,0,.058,1.101,.069,iron)
    for(let i=0;i<7;i++)f.box(0,.39+i*.126,0,d+.029,i===6?.065:.017,i===6?.078:.017,iron)
    f.box(d*.5,.637,0,.063,1.132,.062,iron)
  }
}
export function alexandraGate(b) {
  alexandra.forEach(([x,z],i)=>northColumn(frame(b,x,z,Math.PI-.012),i<2,i===1))
  for(let j=0;j<bloorRails.length;j++){
    const pts=bloorRails[j]
    for(let i=1;i<pts.length;i++)ironwork(b,pts[i-1],pts[i],j<2)
  }
}
export function bennettGate(b,labels){
  const f=frame(b,bennett.x,bennett.z,bennett.a)
  for(let sign of [-1,1])for(let main of [false,true]){
    const x=sign*(main?2.157:6.97),g=f.local(x,0,0)
    const h=main?4.182:2.731,w=main?.777:.615
    g.box(0,.346,0,w+.15,.691,w+.15,0xb3b09f,2)
    g.box(0,.738,0,w+.074,.119,w+.074,limestone,5)
    const n=main?7:5
    const d=(h-.849)/n
    for(let k=0;k<n;k++)g.box(0,.784+(k+.5)*d,0,w,d-.013,w,limestone,5)
    g.box(0,h-.192,0,w+.062,.077,w+.062,limestone,5)
    g.box(0,h-.04,0,w+.132,.155,w+.132,0xc6bfae,5)
    g.box(0,h+.047,0,w+.191,.092,w+.191,limestone,5)
    if(main){
      for(let [y,r,a,H] of [[.101,.166,.133,.084],[.184,.12,.252,.191],[.374,.252,.226,.067],[.44,.203,.169,.138],[.578,.169,.047,.16]])g.post(0,h+y,0,r,H,0x999275,a,10,5)
      for(let s of [-1,1])g.box(s*.365,(h+.786)*.5,-.29,.126,h-.807,.251,0xc6bdaf,5)
      g.box(0,1.807,.416,.502,.192,.081,brass,15)
      labels.add(g,0,1.807,.464,.464,.116,'Bennett Gate','stone')
    }
  }
}

