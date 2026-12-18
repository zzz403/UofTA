import * as T from 'three'
import { entrances, ramp, canopy, se, insideWellBorder } from './plan.js'

// Clip only the few triangles crossing a well. The opening must go through
// every coincident layer, including the enlarged grass plane below the paths.
// Generated intersections inherit texture coordinates, colour and baked AO.
const wells=entrances.map(p=>{
  const w=p.half+.041,lo=-.025,hi=p.cut+.046
  const outline=p.corners(w,lo,hi),x=outline.map(v=>v[0]),z=outline.map(v=>v[1])
  return {p,w,lo,hi,minX:Math.min(...x),maxX:Math.max(...x),minZ:Math.min(...z),maxZ:Math.max(...z)}
})
export function excavate(geometry,matrix,regions=wells){
  const {attributes:attrs,index}=geometry
  const pos=attrs.position,indices=index.array
  const points=[],fills=[],triangles=[]
  const v=new T.Vector3()
  function vertex(i){
    if(points[i])return points[i]
    v.fromBufferAttribute(pos,i).applyMatrix4(matrix)
    return points[i]={i,x:v.x,z:v.z}
  }
  function split(a,b,t){
    const i=pos.count+fills.length
    fills.push([a.i,b.i,t])
    return {i,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
  }
  function subtract(poly,well,out){
    const {p,w,lo,hi}=well
    // For each bound, keep the outside fragment and pass the inside
    // fragment to the next bound. What remains after four cuts is the hole.
    const distances=poly.map(q=>{
      const [u,v]=p.local(q.x,q.z)
      return [w+u,w-u,v-lo,hi-v]
    })
    for(let i=0;i<4;i++)if(distances.every(d=>d[i]<=0)){out.push(poly);return}
    let rest=poly
    for(let i=0;i<4&&rest.length;i++){
      const inside=[],outside=[]
      const side=q=>{
        const [u,v]=p.local(q.x,q.z)
        return i===0?w+u:i===1?w-u:i===2?v-lo:hi-v
      }
      let a=rest.at(-1),da=side(a)
      for(const b of rest){
        const db=side(b)
        if((da<0)!==(db<0)){
          const point=split(a,b,da/(da-db))
          inside.push(point)
          outside.push(point)
        }
        ;(db<0?outside:inside).push(b)
        a=b
        da=db
      }
      if(outside.length>=3)out.push(outside)
      rest=inside
    }
  }
  for(let i=0;i<indices.length;i+=3){
    const a=vertex(indices[i]),b=vertex(indices[i+1]),c=vertex(indices[i+2])
    const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x)
    const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z)
    let pieces
    for(const well of regions){
      if(x1<well.minX||x0>well.maxX||z1<well.minZ||z0>well.maxZ)continue
      const out=[]
      for(const poly of pieces||[[a,b,c]])subtract(poly,well,out)
      pieces=out
    }
    if(!pieces)triangles.push(a.i,b.i,c.i)
    else for(const poly of pieces)for(let j=2;j<poly.length;j++)triangles.push(poly[0].i,poly[j-1].i,poly[j].i)
  }
  if(!fills.length&&triangles.length===indices.length)return null
  const result=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(attrs)){
    const data=attr.clone()
    data.count=attr.count+fills.length
    data.array=new attr.array.constructor(data.count*attr.itemSize)
    data.array.set(attr.array)
    for(const [k,[a,b,t]] of fills.entries())for(let j=0;j<attr.itemSize;j++){
      const ch='XYZW'[j],get='get'+ch
      const value=data[get](a)*(1-t)+data[get](b)*t
      data['set'+ch](attr.count+k,value)
    }
    result.setAttribute(name,data)
  }
  result.setIndex(triangles)
  result.computeBoundingSphere()
  return result
}

// Shoots repeat in a camera-relative grid. Use a copy of the lawn mask
// for this pass only, so the race keeps its own puddle and grass data.
function grassMask(source){
  const canvas=document.createElement('canvas')
  canvas.width=source.image.width
  canvas.height=source.image.height
  const c=canvas.getContext('2d')
  c.drawImage(source.image,0,0)
  c.setTransform(canvas.width/192,0,0,-canvas.height/192,canvas.width/2,canvas.height/2)
  const blank=ring=>{
    c.beginPath()
    for(const q of ring)c.lineTo(...q)
    c.closePath()
    c.fill()
  }
  blank(canopy.map(q=>se.at(...q)))
  for(const {p,w,hi} of wells)blank(p.corners(w+.61,-.69,hi+.61))
  return new T.CanvasTexture(canvas)
}

// The course is reusable after returning to the menu. Swap complete geometry
// rather than mutating its indices or re-seeding the landscape generator.
export function openings(scene,root){
  const changed=[],plantings=[]
  const blades=scene.children.find(m=>m.name==='blades')?.material.uniforms
  const original=blades?.wetAreas
  let cutGrass
  let ready=false
  return {
    setActive(active){
      if(active&&!ready){
        ready=true
        if(blades)cutGrass={value:grassMask(original.value)}
        for(const mesh of [...scene.children,...root.children]){
          if(mesh.userData.excludePlants)plantings.push(mesh.userData.excludePlants(insideWellBorder))
          if(!mesh.isMesh||(!mesh.userData.groundCover&&!['grass','pave','bed','shade','water','terrain','marks'].includes(mesh.name)))continue
          if(!mesh.geometry.index||mesh.isInstancedMesh)continue
          const g=mesh.geometry
          if(!g.boundingBox)g.computeBoundingBox()
          const {min,max}=g.boundingBox.clone().applyMatrix4(mesh.matrix)
          if(!wells.some(w=>max.x>=w.minX&&min.x<=w.maxX&&max.z>=w.minZ&&min.z<=w.maxZ))continue
          // The former raised garden edge crosses the ramp approach.
          const regions=mesh.userData.groundCover?wells.map(w=>w.p===ramp?{...w,lo:-6.51}:w):wells
          const clipped=excavate(g,mesh.matrix,regions)
          if(clipped)changed.push({mesh,g,clipped})
        }
      }
      for(const {mesh,g,clipped} of changed)mesh.geometry=active?clipped:g
      if(blades)blades.wetAreas=active?cutGrass:original
      for(const show of plantings)show(active)
    },
    dispose(){
      for(const {clipped} of changed)clipped.dispose()
      cutGrass?.value.dispose()
      changed.length=0
      plantings.length=0
    }
  }
}
