import { frame } from './geometry.js'
import { panel } from './curtain.js'

export const concrete = 0xc1b6a8, edge = 0xd7cdbb, trim=0x3a3632, iron=0x555858
export const sides=[-1,1]

// In drawing order the exposed side is always local +v.
export function wall(b,x,z,X,Z) {
  const w=Math.hypot(X-x,Z-z)
  return {f:frame(b,x,z,Math.atan2(z-Z,X-x)),w}
}

// One front plus two returns for the shelf edge; a full box would add
// hidden faces behind every course and lose the curved junctions.
export function lip(f,u,y,v,width,h,d,col=edge,tag=5){
  const a=u-width*.5,e=u+width*.5
  panel(f,u,y,v+d,width,h,col,tag)
  for(const s of sides){
    const t=y+h*.5*s
    f.quad([a,t,v],[a,t,v+d],[e,t,v+d],[e,t,v],s>0?col:0x80766b,tag)
  }
}

export function light(f,u,y,v,wide=.38){
  f.box(u,y,v,wide+.088,.126,.197,trim)
  f.box(u,y-.051,v+.051,wide,.094,.168,0xf1deae,6)
}

// Letter a narrow stone pier with the existing local text atlas. The
// baseline runs from bottom to top as it does on the Willcocks colonnade.
export function verticalName(labels,f,u,y,v,w,h,name){
  labels.add({at:(x,t,d)=>f.at(u-t,y+x,v+d),local:(x,t,d)=>({
    at:(a,b,c)=>f.at(u-t-b,y+x+a,v+d+c)
  })},0,0,0,w,h,name,'stone')
}


// Extend a mapped footpath right across the threshold. The surface sits
// below the high road kerbs and just above the garden and path layers.
export function paving(f,u,v,w,d,col=0xb3a99a){
  f.box(u,.027,v,w,.087,d,col,11)
  const x0=u-w*.5,x1=u+w*.5,z0=v-d*.5,z1=v+d*.5
  const edge=.087
  for(const z of [z0,z1])f.quad([x0,.074,z-edge],[x0,.074,z+edge],[x1,.074,z+edge],[x1,.074,z-edge],0x978e82,5)
  for(const x of [x0,x1])f.quad([x-edge,.073,z0],[x-edge,.073,z1],[x+edge,.073,z1],[x+edge,.073,z0],0x988d81,5)
}

