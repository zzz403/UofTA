import { Float32BufferAttribute } from 'three'
import { frame, Batch, TAU } from './geometry.js'
import { gardenFrames } from './central-access.js'
import { seed } from './data.js'

// Use the same leaf cutouts as the street trees. Planting clusters are
// culled by garden and share their material with the rest of the city.
export function collegeGardens(parent,material,mobile) {
  const rand=seed(19630303)
  function cluster(draw){
    const b=new Batch(), uv=[]
    function clump(f,x,y,z,w,h,d,theta=0,count=30){
      for(let j=0;j<count*(mobile?.603:1);j++){
        const u=x+(rand()-.5)*w,Y=y+(rand()-.5)*h,v=z+(rand()-.5)*d
        const radius=(mobile?.461:.366)*(.46+rand()*.978),t=rand()*TAU
        const a=radius*Math.cos(t),c=radius*Math.sin(t),k=b.p.length/3
        const shade=Math.min(1.22,.813+.385*rand()+.26*(Y-y))
        const tone=[79*shade,123*shade,48*shade].map(Math.round)
        const n=[Math.sin(theta)*.734,.679,Math.cos(theta)*.734]
        for(const [s,r] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          b.point(f.at(u+a*s-c*r,Y+c*s+a*r,v+.124*r+.06*s),n,tone)
          uv.push(.5*s+.5,.5*r+.5)
        }
        b.i.push(k,k+1,k+2,k,k+2,k+3)
      }
    }
    draw(clump)
    if(!uv.length)return
    const mesh=b.finish(material,parent,'shrubs',false)
    mesh.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  }
  cluster(clump=>{
    // Spilling over the masonry screen on Hoskin and the pergola by
    // the fountain. Leave glimpses of the elevated library windows.
    const front=frame(null,-84.266,-342.824,-.004)
    for(let j=0;j<28;j++){
      const u=(j-14)*.514+.38
      const h=1.114+.35*Math.cos(u*1.92)+.65*Math.cos(u*2.777)
      clump(front,u,4.222-h*.5,3.235,.742,h,.722,0,23)
    }
    for(const x of [-13.16,9.35,15.884]){
      const z=x<0?3.403:1.839
      for(let i=0;i<14;i++)clump(front,x+.412*Math.sin(i*.66),.327+i*.391,z,2.868-.119*i,.739,.411,0,25)
    }
    const court=frame(null,-83.188,-356.398,Math.PI-.01)
    for(let i=0;i<26;i++){
      const x=(i-13)*.694
      clump(court,x,3.477+.338*Math.sin(i*.581),2.915,.691,.757,.807,Math.PI,19)
    }
    for(let x of [-6.15,-1.137,3.7,6.319])clump(court,x,2.797,2.929,.462,1.181,.446,Math.PI,21)
  })
  cluster(clump=>{
    const f=frame(null,86.794,-297.962,Math.PI-.00258)
    // Broken planting beds frame the Hoskin steps, clear of the landings.
    for(const s of [-1,1])for(let j=0;j<20;j++){
      const u=s*(2.627+.818*j),h=.532+.316*Math.cos(j*.893)
      const v=1.335+(u>6?1.109:0)
      clump(f,u,.51,v,1.102,h,.916,Math.PI,21)
      clump(f,u,.29,v+.576,1.041,.37,.795,Math.PI,15)
    }
  })
  cluster(clump=>{
    for(const [x,z] of gardenFrames){
      const trellis=frame(null,x,z)
      for(const k of [-1,1])for(let j=0;j<6;j++){
        const y=.451+.512*j,u=.342*Math.sin(k*1.82+j*.604)
        clump(trellis,u,y,k*.506,.461,.552,.347,0,11)
      }
    }
    const f=frame(null,-38.982,-500.037,-Math.PI/2)
    for(const s of [-1,1])for(let j=0;j<11;j++){
      const i=(3.365+j*.424)*s
      clump(f,i,1.562,.546,.519,.532,.7,0,18)
    }
    const lane=frame(null,-39.306,-443.42,-Math.PI/2)
    for(let j=0;j<26;j++){
       clump(lane,-6.034-.659*j,.421,.202,.7,.538,.742,Math.PI/2,18)
    }
  })
  cluster(clump=>{
    // Narrow drifts of planting leave the mapped diagonal garden paths open.
    const court=frame(null,54.222,-464.614)
    for(const [x,z,n,turn] of [[-14,-13,14,.162],[-12,-10,8,.14],[7,6,14,-.6],[-7,11.941,10,0],[13,-12.995,12,.391],[25,-10.837,12,-.372]]){
       const g=court.local(x,0,z,turn)
       for(let j=0;j<n;j++){
          const u=(j-n*.5)*.557
          clump(g,u,.376+.14*rand(),0,.818,.236+.444*rand(),1.02,0,17)
       }
    }
  })
  cluster(clump=>{
    const f=frame(null,-113.728,-338.319,-.0152)
    for(let i of [-4.857,-3.311,-.925,.472,1.743,3.073,5.48,6.783]){
      clump(f,i,.688,1.074,.797,.92,.614,0,47)
    }
    const wall=frame(null,-154.601,-338.256)
    for(let i=0;i<16;i++)clump(wall,i*.436-3.181,1.445,-.218,.53,.501,.787,0,18)
  })
}
