import { frame } from '../geometry.js'
import { deck, soffit, hall, hallWalls, gallery, connections, tunnel, se, podium,
  lowerFloors, exitSigns } from './plan.js'
import { span, sides, slab, white, graphite, steel, cool, warm, plaster, metal,
  luminaire, floor, ceiling, paint, stone } from './fabric.js'
import { liftFront } from './entries.js'
import { geoGallery } from './gallery.js'
import { parking } from './parking.js'

const low=deck+3.145
function wall(b,a,c,top=soffit,col=0xeee9e3){
  const f=span(b,a,c)
  f.box(0,(deck+top)*.5,0,f.w+.036,top-deck+.049,.127,col,plaster)
  f.box(0,deck+.324,0,f.w+.033,.658,.146,graphite,plaster)
  return f
}

function exit(b,letters,x,z,id){
  const angle=id==='SE'?Math.PI:id==='NE'?-Math.PI/2:Math.PI/2
  const f=frame(b,x,z,angle,deck)
  for(const s of sides)f.post(s*.915,2.851,0,.016,.937,graphite)
  f.box(0,2.695,0,2.285,.485,.127,0x206a58)
  letters.sign(f,0,2.716,.069,2.2,.389,id+'   ↑   '+(id==='SE'?'Pavilion  ·  Lift':'Exit to campus'),
    {bg:'#16765b',res:384})
  letters.sign(f,0,2.716,-.069,2.2,.389,'P1   /   Landmark',{angle:Math.PI,res:384})
}

function passages(b,letters){
  for(const k of connections){
    if(k===gallery)continue
    const car=k===tunnel
    for(const side of [k.left,k.right])for(let i=1;i<side.length;i++){
      const f=wall(b,side[i-1],side[i],low,car?0xbcb9b2:white)
      if(car)f.box(0,deck+.881,0,f.w,.093,.147,0xf3c85a,paint)
      else f.box(0,deck+1.16,0,f.w,.033,.147,steel,metal)
    }
    for(let i=1;i<k.path.length;i++){
      const a=k.path[i-1],c=k.path[i],f=span(b,a,c)
      if(car)b.stripe(...a,...c,.118,deck+.009,white,paint)
      const n=Math.max(1,Math.ceil(f.w/3.447))
      for(let j=0;j<n;j++)f.box(((j+.5)/n-.5)*f.w,low-.062,0,.164,.086,car?4.22:1.951,
        car?cool:warm,luminaire)
    }
    // Flush lintels bridge the step between the high garage and the tunnels.
    const door=span(b,...k.sections.at(-1))
    door.box(0,(low+soffit)*.5,0,door.w+.035,soffit-low+.064,.182,white,stone)
    if(!car){
      const p=k.p,t=p.turn*p.half,v=p.length+2.76
      wall(b,p.at(-t,p.length),p.at(-t,v),low)
      wall(b,p.at(-t,v),p.at(t,v),low)
      const f=frame(b,p.x,p.z,p.angle,deck)
      f.box(0,3.043,p.length+1.193,1.31,.11,.142,warm,luminaire)
      letters.sign(f,0,1.727,v-.078,1.697,.381,p.turn<0?'P1  Parking  →':'←  Parking  P1',
        {angle:Math.PI})
    }
  }
  const g=span(b,...gallery.sections.at(-1))
  g.box(0,(low+soffit)*.5,0,g.w+.015,soffit-low+.04,.175,white,stone)
  wall(b,podium[0],podium[1],low)
  liftFront(b,letters,deck)
}

function compass(b,letters){
  for(const a of exitSigns)exit(b,letters,...a)
  for(const [x,z,angle,id] of [[-42.9,-21,Math.PI/2,'NW'],[-42.9,17,Math.PI/2,'SW'],
    [50.9,-25,-Math.PI/2,'NE'],[50.9,31,-Math.PI/2,'SE'],[19,-69.9,0,'N'],[29,46.9,Math.PI,'S']]){
    const f=frame(b,x,z,angle,deck)
    letters.sign(f,0,1.941,0,3.667,2.134,id,{bg:null,colour:'#343642',size:.957,res:390})
  }
  const ramp=frame(b,49.86,-64.7,-Math.PI/2,deck)
  ramp.box(0,2.921,0,7.502,.517,.113,graphite)
  for(const s of sides)ramp.box(3.198*s,3.343,0,.028,.876,.041,steel)
  letters.sign(ramp,0,2.921,.066,7.318,.49,'NO ENTRY           /          ↑   EXIT    Hart House Circle',{res:812})
  letters.sign(ramp,0,2.921,-.066,7.318,.49,'P1      Landmark Garage      ·      Welcome',{res:812,angle:Math.PI})
  for(const z of [-50.526,33.723])for(const x of [-32,-14,4,22,40]){
    if(z<0&&x===40)continue
    const f=frame(b,x,z,0,deck)
    for(const s of sides)f.post(s*1.199,2.949,0,.013,.841,graphite)
    f.box(0,2.82,0,2.986,.434,.107,graphite)
    letters.sign(f,0,2.82,.061,2.89,.382,z<0?'Vehicle Exit   →':'↑   Exit    /    North')
    letters.sign(f,0,2.82,-.061,2.89,.382,z>0?'←  SE    /    Elevator':'↑   Parking    /    P1',{angle:Math.PI})
  }
}

export function interior(b,glass,letters,fixtures=b){
  for(const polygon of lowerFloors){
    const blue=polygon===gallery.outline||polygon===podium
    slab(b,polygon,deck,blue?0xd9c7aa:0xc6c2ba,floor)
    slab(b,polygon,polygon===hall?soffit:low,blue?0x2d6074:0xf3f1ea,ceiling,true)
  }
  for(const [a,c] of hallWalls)wall(b,a,c)
  passages(b,letters)
  geoGallery(b,glass,letters)
  compass(fixtures,letters)
  parking(fixtures,letters)
}
