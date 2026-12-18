import { frame,TAU } from './geometry.js'
import { sash,clockFace,bronze } from './masonry.js'
import { hedgerows } from './gates.js'

const pale=0xe4dbca
const brick=0xc4b297
const verdigris=0x63887a
function bayWindow(f,x){
  const R=1.96
  for(let i=-2;i<=2;i++){
    const a=i*.372
    const y=f.local(x+Math.sin(a)*R,0,.26+(Math.cos(a)-.862)*R,a)
    y.box(0,1.28,-.23,.76,2.34,.49,brick,7)
    sash(y,0,2.3,0,.645,1.78,{frame:pale,vertical:2,horizontal:3})
    y.box(0,3.34,-.163,.835,.22,.86,pale,5)
    y.box(0,3.51,-.19,.882,.138,.95,verdigris)
    y.box(0,.737,.02,.748,1.47,.069,brick,7)
  }
}

export function wilson(batch,labels) {
  const centreZ=-134.81
  const tower=frame(batch,-155.09,centreZ)
  // The survey includes the circular recesses on the four clock faces at
  // 15.3-17.8 m and the octagonal lantern up to 20.85 m. Retain the dome.
  for (let j=0;j<4;j++) {
    const side=tower.local(0,0,0,j*Math.PI/2)
    for(let [height,w,depth,col] of [[13.39,4.64,2.18,pale],[14.52,4.23,2.017,brick],[18.54,3.99,1.862,verdigris]]) {
      side.box(0,height,depth,w,.166,.289,col,5)
    }
    side.box(0,16.523,1.785,3.591,3.948,.136,brick,7)
    for(let s of [-1,1]) {
      side.box(1.701*s,16.49,1.803,.259,3.982,.231,0xb4a084,5)
      side.box(1.694*s,18.42,1.804,.42,.13,.39,pale,5)
    }
    clockFace(side,0,16.556,1.937,1.262)
    side.box(0,18.95,1.32,.931,.61,.072,0x25342e)
    for(let i=0;i<4;i++)side.box(0,18.704+i*.149,1.391,.974,.059,.148,0x557064)
  }
  tower.post(0,19.253,0,1.467,.135,verdigris,1.427,24)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    for(let j=0;j<6;j++){
      const p=k=>[Math.cos(a)*1.443*Math.cos(k*.255),19.319+1.586*Math.sin(k*.255),Math.sin(a)*1.443*Math.cos(k*.255)]
      tower.line(p(j),p(j+1),.035,0x455b4a)
    }
  }
  tower.post(0,20.775,0,.173,.397,bronze,.094)
  tower.post(0,21.156,0,.071,1.708,bronze,.017)
  tower.line([-.365,22.24,0],[.365,22.24,0],.026,bronze)
  for(const west of [true,false]){
    const a=west?-Math.PI/2:Math.PI/2
    const x=west?-160.643:-149.58
    const f=frame(batch,x,-135.11,a)
    const span=west?83.95:68.85
    for(const s of [-1,1]){
      const offset=s*(span*.25+2.11)
      const panel=f.local(offset,0,offset*(west?.0038:.0035))
      panel.box(0,.41,0,span*.5-4.18,.822,.28,0xbcb196,5)
      panel.box(0,.84,.08,span*.5-4.11,.108,.28,pale,5)
      panel.box(0,7.15,0,span*.5-4.09,.191,.49,0xc8b590,5)
      panel.box(0,7.31,0,span*.5-4.08,.139,.54,pale,5)
      panel.box(0,7.429,-.021,span*.5-4.08,.094,.58,verdigris)
    }
    for(let i=west?-13:-11;i<=(west?14:11);i++){
      const u=i*2.998
      const v=(Math.abs(i)<2?(west?.617:.098):.03)+u*(west?.0038:.0035)
      const projecting=!west&&Math.abs(i)===3
      if(projecting)bayWindow(f,u)
      for(let floor=0;floor<2;floor++){
        if(!floor&&(!i||projecting))continue
        const light=0x31404d+(i%4===0?0x0a0c10:0)
        sash(f,u,2.46+floor*3.125,v,.862,floor?1.636:1.957,{trim:pale,frame:0xbdb7ae,vertical:3,horizontal:4,glass:light})
      }
      if(Math.abs(i)<2)continue
      if(west||Math.abs(i)%2===0){
        const dormer=f.local(u,7.48,v-.258)
        dormer.box(0,.818,-.46,1.165,1.685,1.17,0x465949)
        sash(dormer,0,.817,.142,.851,1.432,{trim:pale,frame:0xd7d3c7,vertical:2,horizontal:4,sill:false})
        dormer.box(0,1.703,-.31,1.31,.115,1.364,pale,5)
        dormer.box(0,1.8,-.35,1.378,.091,1.464,verdigris)
      }
      if(west){
        f.box(u,.464,.109+u*.0038,.666,.352,.084,0x2d3838)
        for(let k=-1;k<=1;k++)f.box(u+k*.199,.461,.176+u*.0038,.038,.342,.036,0x605f55)
      }
    }
    // The central bay and the paired downpipes either side of its gable.
    for(let s of [-1,1]){
      const v=west?.514:.11
      f.box(s*4.36,3.7,v,.277,7.36,.384,brick,7)
      f.line([s*4.57,.1,.187],[s*4.57,7.23,.187],.067,0x706e61)
      for(let y of [.83,3.72,7.27])f.box(s*4.36,y,v+.064,.403,.13,.448,pale,5)
    }
    const face=west?.668:.154
    f.box(0,7.286,face,9.21,.221,.32,pale,5)
    f.tri([-4.56,7.362,face],[4.56,7.362,face],[0,9.84,face],brick,7)
    for(let s of [-1,1])f.line([0,9.841,face+.072],[4.67*s,7.384,face+.072],.165,pale,.165,6)
    f.box(0,4.122,face,2.741,.271,.32,0xcbb893,5)
    labels.add(f,0,4.122,face+.164,2.657,.247,'Sir Daniel Wilson Residence','stone')
    if(!west)f.box(0,3.884,.065,8.83,.162,.345,pale,5)
  }
  // Iron railings on the street side stop at the two stone gateposts.
  for(const s of [-1,1]){
    const rail=frame(batch,-163.21,-135.11,-Math.PI/2)
    const end=s<0?28.5:38.62,L=end-2.37
    const cx=(2.37+L*.5)*s
    rail.box(cx,.328,0,L,.65,.386,brick,7)
    rail.box(cx,.697,0,L,.114,.527,0xcebea9,5)
    for(const y of [.92,1.77])rail.box(cx,y,0,L,.065,.079,0x222a2c)
    for(let i=2.64;i<end;i+=.195){
      rail.box(s*i,1.298,0,.03,1.265,.036,0x2c3439)
    }
    for(let j=2.44;j<end;j+=2.91){
      rail.box(s*j,1.34,0,.077,1.42,.077,0x222529)
      rail.post(s*j,2.05,0,.084,.114,0x333c3e,.006)
    }
    rail.box(s*2.54,1.125,0,.602,2.25,.72,brick,7)
    rail.box(s*2.54,2.24,0,.74,.145,.824,pale,5)
  }
  // One unbroken light path under the tower.
  batch.box(-121.43,.034,-135.115,52.61,.065,2.94,0xbeb6a7,0,11)
  batch.box(-166.53,.034,-135.14,6.77,.064,3.75,0xc9c3b6,0,11)
  for(const {x,z,angle,width,depth} of hedgerows) {
    const h=frame(batch,x,z,angle)
    h.box(0,.086,0,width+.23,.168,depth+.18,0x514c36,5)
    h.box(0,.647,0,width,1.1,depth-.237,0x475d2e,9)
  }
}
