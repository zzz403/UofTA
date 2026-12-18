import { seed, pairs } from './data.js'
import { roadX } from './life/traffic.js'
import { course } from '../race.js'

const tau=Math.PI*2
// The vehicle simulation follows both sides of St. George into Beverley.
// Break pedestrian paths at the curb instead of walking through traffic.
const inTraffic=(x,z,pad=0)=>x> -192&&x< -130&&z<845&&Math.abs(x-roadX(z))<3.42+pad
const sq=(x,z)=>x*x+z*z
// Use the walkable portions of the mapped footways, broken at roads,
// furniture and walls. Each segment is checked once, outside the draw loop.
async function paths(data,nav,breathe) {
  const result=[]
  const routes=data.walkers.map(pairs)
  routes.push([[-97,-135.28],[-141,-135.28],[-166,-135.24],[-170,-135.1]],
    [[52.42,-205],[52.42,-182],[54,-167]],[[150,-685],[151,-658]])
  let completed=0
  for(const line of routes){
    if(++completed%48===0)await breathe()
    let points=[],distance=0
    const flush=()=>{
      if(distance>11)result.push({points,length:distance})
      points=[];distance=0
    }
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[u,v]=line[j]
      const len=Math.hypot(u-x,v-z)
      const n=Math.ceil(len/.76)
      for(let i=0;i<n;i++) {
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n
        const prior=points.at(-1)
        if(inTraffic(a,b,.43)||nav.surface(a,b)===2||!nav.free(a,b)||prior&&!nav.clear(prior.x,prior.z,a,b)){
          flush()
          continue
        }
        if(prior)distance+=Math.hypot(a-prior.x,b-prior.z)
        points.push({x:a,z:b,d:distance})
      }
    }
    flush()
  }
  return result
}

export async function foottraffic(data,nav,mobile,breathe){
  const random=seed(2144939714)
  const routes=await paths(data,nav,breathe),lanes=[]
  // Deterministic walkers can be sampled using absolute roam time. Coming
  // back to a street never restarts everybody at the same intersection.
  for(const {points,length} of routes){
    const p=points[points.length>>1]
    const main=Math.abs(p.x+177)<22||Math.abs(p.z-308)<26||Math.abs(p.z+719)<24||Math.abs(p.z+326)<21
    const campus=p.x> -520&&p.x<518&&p.z> -725&&p.z<316
    const count=Math.floor(random()+length/(main?14:campus?21:34))
    if(!count)continue
    let x1=Infinity,z1=Infinity,x2=-Infinity,z2=-Infinity
    for(const {x,z} of points){
      x1=Math.min(x,x1);z1=Math.min(z,z1)
      x2=Math.max(x,x2);z2=Math.max(z,z2)
    }
    const people=[]
    const offset=random()*length
    for(let j=0;j<count;j++){
      const phase=(offset+length*j/count)%(length*2)+(j%2)*length
      const speed=1.06+random()*.67,companion=random()<.227
      for(let k=0;k<(companion?2:1);k++){
        const type=Math.floor(random()*course.types)
        const chat=companion&&speed<1.136
        const at=chat?length*.514:phase+.193*k
        const side=companion?(k-.5)*.784:(random()*.28+.087)
        people.push({type,at,side,scale:.905+random()*.155,pace:chat?0:speed,phase:0,offset:random()*tau,
          pose:chat?-1:0,dir:0,x:0,z:0,h:0,dist:0})
      }
    }
    lanes.push({points,length,people,x1,z1,x2,z2})
  }
  const visible=[]
  let nearby=[],cx=Infinity,cz=Infinity
  const span=mobile?69:92
  return (x,z,yaw,time,aspect,ring=0)=>{
    if(sq(x-cx,z-cz)>100){
      nearby=lanes.filter(l=>x>l.x1-span-11&&x<l.x2+span+11&&z>l.z1-span-11&&z<l.z2+span+11)
      cx=x;cz=z
    }
    const sn=Math.sin(yaw),cs=Math.cos(yaw)
    visible.length=0
    for(const {points,length,people} of nearby)for(const p of people){
      const t=(p.at+p.pace*time)%(length*2)
      const r=t<length?t:length*2-t
      let l=0,h=points.length-1
      while(h-l>1){
        const k=(l+h)>>1
        if(points[k].d>r)h=k
        else l=k
      }
      const a=points[l],b=points[h]
      const d=Math.max(.001,b.d-a.d)
      const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d
      const along=r-a.d,u=a.x+along*dx,v=a.z+along*dz
      const dist=sq(u-x,v-z)
      if(dist>span*span)continue
      const front=sn*(u-x)-cs*(v-z)
      const side=Math.abs(cs*(u-x)+sn*(v-z))
      if(dist>36&&(front< -2||side>9+front*Math.max(.59,.66*aspect)))continue
      // An ease over the end metre steers the walker back along the path.
      const sign=Math.min(1,r, length-r)*(t<length?1:-1)
      p.dir=p.pace?Math.atan2(dx,dz)+(sign-1)*Math.PI*.5:Math.atan2(dx,dz)-Math.sign(p.side)*Math.PI*.5
      p.phase=time*(p.pace?4.12*p.pace:1.24)+p.offset
      let shift=p.pace?p.side*sign:p.side
      if(dist<2.56){
        const lateral=(u-x)*dz-(v-z)*dx+shift
        shift+=Math.sign(lateral||1)*Math.max(0,.637-Math.abs(lateral))*(1-Math.max(0,dist-.58)/1.98)
      }
      if(ring>0&&front>0&&front<13&&side<1.98){
        const lateral=(u-x)*dz-(v-z)*dx+shift
        const ease=Math.sin(Math.min(1,(1-ring)*2.7)*Math.PI*.5)*Math.min(1,ring*2.8)
        const step=Math.sign(lateral||1)*Math.max(0,1.17-Math.abs(lateral))*(1-front/13)*ease
        if(!inTraffic(u+dz*(shift+step),v-dx*(shift+step))&&
           nav.clear(u,v,u+dz*(shift+step),v-dx*(shift+step)))shift+=step
      }
      p.x=u+dz*shift;p.z=v-dx*shift
      if(inTraffic(p.x,p.z)||!nav.free(p.x,p.z)){p.x=u;p.z=v}
      if(dist<.4)continue
      p.h=nav.groundY(p.x,p.z)||([4,5].includes(nav.surface(p.x,p.z))?.059:.018)
      p.dist=dist
      visible.push(p)
    }
    const cap=mobile?21:34
    if(visible.length>cap){
      visible.sort((a,b)=>a.dist-b.dist)
      visible.length=cap
    }
    return visible
  }
}

