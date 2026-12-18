import { frame } from './geometry.js'
import { clockFace } from './masonry.js'
import { lancet, pointed, pier, pinnacle, battlements, ashlar, bone } from './gothic.js'

const stone=0xa9a6a1
const limestone=0xd6cbb9
const dark=0x827b6c

// Soldiers' Tower. The city's 32.05 m extrusion stops at the belfry.
// The crenellated parapet and crocketed corner pinnacles reach 43.5 m.
export function soldiers(batch){
  const f=frame(batch,52.578,-190.224,-.0173)
  f.box(0,32.806,0,11.39,1.612,11.844,stone,2)
  for(let j=0;j<4;j++){
    const across=j%2!==0
    const D=across?5.835:6.055
    const width=across?11.93:11.52
    const s=f.local(0,0,0,j*Math.PI/2).local(0,0,D)
    const offset=j===0?-.059:j===2?.241:0
    s.box(0,22.973,0,width+.218,.264,.49,bone,5)
    s.box(0,23.213,0,width+.138,.195,.348,0xb7aa93,5)
    s.box(0,31.104,0,width+.32,.252,.631,bone,5)
    s.box(0,31.443,0,width+.29,.364,.43,stone,2)
    s.box(0,32.042,0,width+.534,.383,.75,limestone,5)
    s.box(0,33.106,-.085,width+.34,.202,.563,limestone,5)
    for(let n=-7;n<=7;n++){
      const x=n*.618
      s.box(x,31.543,.241,.21,.205,.067,dark,0,Math.PI*.25)
      for(let t of [-1,1])s.line([x-.276,31.543,.272],[x,31.543+t*.294,.272],.057,limestone,.057,4)
    }
    battlements(s,0,34.15,-.104,width,1.1,9,stone)
    for(let n=-6;n<=6;n++){
      const x=n*.782
      s.box(x,33.671,.217,.492,.579,.054,0x5e5752)
      s.post(x-.262,33.34,.242,.051,.717,bone)
      pointed(s,x,33.69,.288,.26,.252,.051,.089,bone,6)
    }
    for(let sign of [-1,1]){
      const x=sign*(width*.5-1.417)
      pier(s,x,-.01,[[1.65,1.116],[12.7,1.022],[17.54,.881],[27.83,.68],[32.26,.427]],1.65,1.559,stone)
      s.box(x,21.9,.502,.983,20.68,.411,limestone,5)
      for(let [y,d] of [[12.42,1.56],[17.51,1.36],[27.86,1.12],[31.87,.84]]){
        s.tri([x-.714,y,d],[x+.714,y,d],[x,y+1.968,d],dark,5)
        for(let k of [-1,1]){
          s.line([x+.755*k,y,d+.024],[x,y+2.096,d+.024],.087,bone,.095,4)
          s.post(x+.589*k,y-.2,d-.031,.074,.682,limestone,.083,5)
        }
        s.tri([x-.344,y,d+.025],[x+.344,y,d+.025],[x,y+1.363,d+.025],limestone,5)
      }
      for(let y of [15.642,21.429]){
        const u=sign*2.419
        s.box(u,y,.149,.411,1.487,.255,bone,5)
        s.box(u,y,.283,.172,1.235,.036,0x302b28)
      }
      if(across) {
        s.box(sign*2.55,1.638,.032,4.752,3.17,.301,ashlar,2)
        s.box(sign*2.55,3.197,.12,4.909,.202,.383,bone,5)
      }
    }
    lancet(s,0,24.125,.071,3.666,6.114,{deep:true,lights:4,cross:0,rise:2.362,vent:true,thick:.181})
    lancet(s,0,7.923,.074,3.004,6.957,{deep:true,lights:4,cross:2,rise:2.013,glass:0x263640,thick:.216})
    clockFace(s,0,19.778,.204,1.894,'stone')
    if(!across){
      for(let i=0;i<3;i++){
        const r=2.61+.177*i,t=.398+.076*i
        for(let sign of [-1,1])s.box(offset+sign*(r+.101),1.8,t-.1,.204,3.61,.37,limestone,5)
        pointed(s,offset,3.585,t+.082,r,2.832+i*.19,.18,.44,limestone,22)
      }
      s.box(offset,7.473,.265,3.957,.127,.492,limestone,5)
    }
  }
  for(let a of [-1,1])for(let b of [-1,1]){
    const x=4.529*a,z=4.695*b
    pinnacle(f,x,32.269,z,11.231,.953)
    for(let k=0;k<2;k++)pinnacle(f,x+(k?1.478*a:0),31.78,z+(k?0:1.539*b),5.571,.47)
  }
}

