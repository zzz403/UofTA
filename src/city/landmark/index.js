import * as T from 'three'
import { openings } from './cutouts.js'
import { garageAccess } from './access.js'
import { fleet } from './fleet.js'
import { fleetView } from './fleet-view.js'
import { entrances, ramp, se, lift, tunnel } from './plan.js'
import { lettering } from './lettering.js'
import { Fabric, materials, slab } from './fabric.js'
import { inside } from '../data.js'
import site from '../../site.json' with { type: 'json' }
import { entries } from './entries.js'
import { interior } from './interior.js'

function group(parent,name){
  const part=new T.Group()
  part.name=name
  parent.add(part)
  return part
}

// Fill the hole left by the original solid pavilion with the same rainstone
// material and metre-aligned UVs as the rest of King's College Circle.
function forecourt(parent,pave){
  const boundary=site.walks[0].slice(1).find(ring=>inside(se.x,se.z,ring))
  const b=new Fabric()
  slab(b,boundary,.032,0xe6eaf4,0,false,[se.corners(se.half+.04,-.02,se.cut+.04)])
  const mat=pave.mat.clone()
  mat.onBeforeCompile=pave.mat.onBeforeCompile
  mat.customProgramCacheKey=pave.mat.customProgramCacheKey
  const mesh=b.finish(mat,parent,'Landmark · forecourt',false)
  const attr=mesh.geometry.attributes.position,uv=[]
  for(let i=0;i<attr.count;i++)uv.push(attr.getX(i)/pave.size,attr.getZ(i)/pave.size)
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.layers.set(1)
}

export function landmarkGarage(scene,root,nav,tex,pave){
  const access=garageAccess(nav),cuts=openings(scene,root)
  const mat=materials(tex),vehicles=fleet(nav,access)
  const above=group(root,'Landmark · entrances'),lower=group(root,'Landmark · P1')
  const signs=lettering(above,'Landmark · signs')
  const parts=entrances.map(p=>{
    const part=group(above,'Landmark · '+p.id)
    const b=new Fabric(),glass=new Fabric()
    entries(b,glass,signs,[p])
    b.finish(mat.exterior,part,part.name+' · structure')
    glass.finish(mat.glass,part,part.name+' · glass',false)
    return {p,part}
  })
  signs.finish()
  above.traverse(o=>o.layers.enable(3))
  forecourt(above,pave)
  const b=new Fabric(),glass=new Fabric(),fixtures=new Fabric()
  const letters=lettering(lower,'Landmark · P1 · signs')
  interior(b,glass,letters,fixtures)
  b.finish(mat.interior,lower,'Landmark · passages',false)
  glass.finish(mat.glass,lower,'Landmark · exhibit glazing',false)
  const hall=fixtures.finish(mat.interior,lower,'Landmark · parking field',false)
  letters.finish()
  for(const mesh of lower.children){
    mesh.layers.set(1)
    mesh.layers.enable(3)
  }
  const drawCars=fleetView(group(root,'Landmark · vehicles'),mat.interior,access,vehicles.cars)
  return Object.assign(access,{
    fleet:vehicles,
    setActive:cuts.setActive,
    dispose:cuts.dispose,
    exitView(){
      const [x,z]=tunnel.path[2], [a,b]=tunnel.path[1]
      return {x,z,yaw:Math.atan2(a-x,z-b)}
    },
    liftExit(){
      const [x,z]=se.at(lift.u,lift.front+1.45)
      return {x,z,pitch:-.09,yaw:Math.atan2(se.s,-se.c),below:!access.below}
    },
    update(x,z,yaw,aspect,pitch,economy,fov){
      above.visible=Math.abs(x)<322&&Math.abs(z)<310
      let close=false,viewOut=false
      if(above.visible)for(const {p,part} of parts){
        const [u,v]=p.local(x,z)
        const distance=Math.hypot(u,v)
        part.visible=distance<(p===se?218:p===ramp?182:146)
        if(Math.abs(u)<p.half+4&&v> -7&&v<p.length+4)close=true
        if(access.below&&Math.abs(u)<p.half+.4&&v>0&&v<p.length+(p===ramp?7.6:3)){
          // At the foot of a stair, only the view back up the flight
          // can see the campus. Leave a margin for the sides of the view.
          const half=Math.atan(Math.tan(fov*Math.PI/360)*aspect)
          const facing=p.s*Math.sin(yaw)-p.c*Math.cos(yaw)
          if(v<p.length-.8||facing<Math.sin(half+.13)||pitch>.29)viewOut=true
        }
      }
      access.enclosed=access.below&&!viewOut
      lower.visible=close||access.below
      hall.visible=access.below&&x<57.4&&z<56
      mat.light(vehicles.current)
      drawCars(x,z,yaw,aspect,pitch,economy,fov,hall.visible)
    }
  })
}
