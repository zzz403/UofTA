import { Vector2, ShapeUtils } from 'three'
import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { innovation, gardenWest, beds } from './south-access.js'
import { wall, apron } from './south-trim.js'

const white=0xece9df, pale=0xd2d2ca, aluminium=0x979c9b, dark=0x414d53
const levels=[8.021,12.385,16.664,20.937,25.226,29.367,33.614,37.754,41.99,46.201,50.426,54.692,60.333,66.5]

// College Street reads as 31 narrow lights. On the west the second
// winter garden interrupts seven bays below the two-storey cantilever.
// Start each stack again at a change of section. Each edge carries its
// own bay count, with negative counts marking full-height glazing.
function ring(j,zone){
  const l=378.85+j*.361,r=437.092-j*.368
  const a=407.01+j*.007,b=412.846-j*.055
  const front=x=>296.764-(x-379)*.00697-j*.242
  const back=x=>261.66-(x-379)*.1173+j*.361
  const p=[]
  if(zone!==5){
    if(zone===0)p.push([l,front(l),31])
    else {
      p.push([l,front(l),15],[a,front(a),0])
      if(zone===1)p.push([a,284.279,-16],[r-4.623,284.109,-18])
      else p.push([a,286.72,-4],[b,286.674,0])
    }
  }
  if(zone>=2)p.push([b,front(b),12])
  const east=zone===1?r-4.623:r
  if(zone!==1)p.push([r,front(r),18])
  p.push([east,back(east),zone===5?12:27])
  const h=front(l)-back(l),mid=front(l)-h*4/15,far=front(l)-h*8/15
  if(zone===5)p.push([b,back(b),0])
  else if(zone===4)p.push([l,back(l),15])
  else {
    const inner=l+4.799
    if(zone===3)p.push([inner,back(inner),-13])
    else p.push([l,back(l),7],[l,far,0],[inner,far,-5])
    p.push([inner,mid,0],[l,mid,4])
  }
  return p
}

function face(b,a,c,A,C,lo,hi) {
  const count=a[2], n=Math.abs(count)
  const span=Math.hypot(c[0]-a[0],c[1]-a[1]),nx=(a[1]-c[1])/span,nz=(c[0]-a[0])/span
  const line=(p,q,y)=>(u,v=0)=>[
    p[0]+(q[0]-p[0])*u+nx*v,y,p[1]+(q[1]-p[1])*u+nz*v,
  ]
  const base=line(a,c,lo),top=line(A,C,hi)
  function strip(t,h,d,tone,tag=0){
    const start=base(0,d),end=base(1,d),finish=top(1,d),far=top(0,d)
    const at=(p,q,t)=>[p[0]+t*(q[0]-p[0]),lo+(hi-lo)*t,p[2]+t*(q[2]-p[2])]
    b.quad(at(start,far,t),at(end,finish,t),at(end,finish,t+h),at(start,far,t+h),tone,tag)
  }
  b.quad(base(0),base(1),top(1),top(0),count===0?pale:count<0?0x58666c:0x354b60,count===0?5:14)
  if(count===0){
    strip(0,.023,.023,aluminium)
    return
  }
  if(count<0){
    strip(0,.054,.056,dark)
    strip(.49,.023,.046,aluminium)
    for(let i=0;i<=n;i++){
      const s=Math.max(0,(i-.026)/n),t=Math.min(1,(i+.026)/n)
      b.quad(base(s,.061),base(t,.061),top(t,.061),top(s,.061),dark)
    }
    return
  }
  // Splayed white frames narrow toward the glass. The recessed facets
  // and triangular side returns catch the sun independently on each floor.
  const exposed=nx<-.5||nz>.5
  const depth=exposed?.246:.14
  strip(0,.079,depth+.008,white)
  strip(.951,.049,depth+.009,pale)
  for(let i=0;i<=n;i++) {
    const left=Math.max(0,(i-.159)/n),right=Math.min(1,(i+.159)/n)
    const edge0=Math.max(0,(i-.189)/n),edge1=Math.min(1,(i+.189)/n)
    const u=base(left,depth),v=base(right,depth),w=top(edge1,depth),x=top(edge0,depth)
    b.quad(u,v,w,x,white,5)
    if(!exposed)continue
    b.level=1
    if(i>0)b.quad(base((i-.246)/n),u,x,top((i-.216)/n),pale,5)
    if(i<n)b.quad(v,base((i+.246)/n),top((i+.216)/n),w,pale,5)
    b.level=0
  }
  // An opaque horizontal reveal under the outward-canted wall.
  b.quad(base(0),base(1),base(1,depth),base(0,depth),pale)
}
function deck(b,p,y,tone,up){
  const t=ShapeUtils.triangulateShape(p.map(([x,z])=>new Vector2(x,z)),[])
  const q=p.map(([x,z])=>[x,y,z])
  for(const [a,c,d] of t)b.triangle(q[a],q[up?d:c],q[up?c:d],tone,5)
}
function tower(b){
  const cut=[0,4,6,7,9,11,13]
  for(let k=0;k<cut.length-1;k++) {
    const first=cut[k],end=cut[k+1]
    let p=ring(first,k)
    deck(b,p,levels[first],pale,false)
    for(let i=first;i<end;i++){
      const q=ring(i+1,k)
      for(let j=0;j<p.length;j++){
        const next=(j+1)%p.length
        face(b,p[j],p[next],q[j],q[next],levels[i],levels[i+1])
      }
      p=q
    }
    deck(b,p,levels[end],k===0||k===2||k===4?0x808772:0x939896,true)
  }
}

function vestibule(f,w,n,title,labels) {
  f.box(0,1.567,.161,w+.519,3.016,.256,dark)
  glassEntry(f,0,.078,.307,w,n,{frame:aluminium,glass:0x2d3b43,h:2.582})
  f.box(0,3.161,.315,w+.719,.165,.934,pale)
  labels.add(f,0,2.891,.334,w-.055,.382,title)
  for(let d of [-1,1])f.box(d*(w*.5+.19),1.579,.204,.146,3.086,.58,aluminium)
}

function lobby(b,labels) {
  const f=wall(b,379.3,293.35,436.7,292.95)
  const w=f.w
  panel(f,0,4,.019,w,8.055,0x364944,14)
  for(const side of [-1,1]){
    const r=side===1?1.449:-.459
    // The silhouettes of the paired flights and amber lining remain
    // visible between the uprights in the double-height lobby.
    const stair=(u,h)=>[side*u+r,h,.071]
    f.quad(stair(6.201,.319),stair(17.73,5.564),stair(17.73,6.186),stair(6.201,.941),pale)
    f.line(stair(6.201,1.738),stair(17.73,6.983),.048,aluminium)
    for(let j=0;j<=11;j++){
      const start=stair(6.201+j*1.046,.942+j*.476)
      f.line(start,[start[0],start[1]+.807,start[2]],.021,aluminium)
    }
    panel(f,side*10.652,7.578,.043,15.82,.831,0xbd9969,1)
  }
  for(let i=0;i<=39;i++){
    const x=(i/39-.5)*w
    f.box(x,4,.115,.066,8.018,.154,dark)
    if(i%5===0&&Math.abs(x-2.1)>3.36)panel(f,x,4,.079,.519,8.006,0x928779,1)
  }
  for(let y of [.129,3.313,6.74,7.96])f.box(0,y,.116,w,.104,.187,aluminium)
  vestibule(frame(b,innovation.x,innovation.z,innovation.a),4.743,4,'Schwartz Reisman Innovation Campus',labels)
  const p=[[436.7,292.95],[436.45,255.35],[378.75,262.4],[378.85,278.2],
           [381.5,278.15],[381.55,283.45],[379.2,283.45],[379.3,293.35]]
  for(let j=1;j<p.length;j++){
    const q=wall(b,...p[j-1],...p[j])
    curtain(q,0,4,.025,q.w,8.041,Math.ceil(q.w/1.59),2,{frame:aluminium,glass:0x36484d,low:j<=2})
  }
  const garden=frame(b,gardenWest.x,gardenWest.z,gardenWest.a)
  vestibule(garden,3.623,4,'Innovation Campus',labels)
  apron(garden,0,0,4.619,7.817)
}

function plaza(b) {
  const f=wall(b,379.3,293.35,436.7,292.95)
  f.box(0,.024,3.593,58.124,.091,7.246,0xc3bfb4,5)
  for(let i=0;i<19;i++)f.box((i-9)*3.056,.064,3.631,.022,.018,7.216,0x8d8d83)
  for(const x of beds){
    const z=297.396
    b.box(x,.086,z,4.231,.158,2.88,0x70543b,0,5)
    for(const d of [-1,1])b.box(x+d*1.964,.247,z,.311,.469,2.91,0x93948d,0,5)
    for(const d of [-1,1])b.box(x,.162,z+d*1.322,3.666,.219,.235,0x87867e)
    for(let j=0;j<8;j++){
      const u=(j%4-1.5)*.817,v=j<4?-.498:.498
      const t=Math.sin(x*37+j*65)
      b.pillar(x+u,z+v,.149,.331+t*.102,.35, j%3===2?0x7c8050:0x606e3e,.184,5,9)
    }
  }
  const side=wall(b,374.198,265.331,374.327,300.594)
  side.box(0,.026,0,35.314,.093,2.903,0xbdb9ad,5)
  for(let j=0;j<=16;j++)side.box((j-8)*2.063,.071,0,.028,.008,2.903,0x8e8980)
}

export function innovationCampus(b,labels) {
  tower(b)
  lobby(b,labels)
  plaza(b)
}
