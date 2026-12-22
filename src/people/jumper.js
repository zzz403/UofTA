import * as T from 'three'
import { studentGeometry } from './wardrobe.js'
import { showPad, bedHeight } from '../trampoline.js'

// Use the regular student mesh and its garment joints. Only this one student
// needs an articulated skeleton, with ankles that stay level on the mat.
export function jumpingStudent(parent) {
  const geo=studentGeometry(0,false,{
    face:0xd49a73,cut:0x271d1d,pack:0x182945,pants:0x273954,boot:0xede7db,
    jacket:0xc64b26,plain:true,
  })
  const {position,color,joint}=geo.attributes
  const indices=new Uint16Array(position.count*4)
  const weights=new Uint8Array(position.count*4)
  const bones=[]
  function bone(parent,x,y,z=0) {
    const part=new T.Bone()
    part.position.set(x,y,z)
    parent?.add(part)
    bones.push(part)
    return part
  }
  const hips=bone(null,0,.875)
  const body=bone(hips,0,0)
  const head=bone(body,0,.626)
  const sides=[-1,1].map(sign=>{
    const thigh=bone(hips,sign*.09,0)
    const shin=bone(thigh,0,-.411)
    const foot=bone(shin,0,-.371)
    // Pivot inside the jacket so the sleeve cap stays tucked in overhead.
    const arm=bone(body,sign*.169,.489)
    const elbow=bone(arm,sign*.051,-.265)
    return {thigh,shin,foot,arm,elbow,sign}
  })
  // Decode the packed crowd geometry in metres and linear colour space.
  const xyz=new Float32Array(position.count*3)
  for(let i=0;i<position.count;i++) {
    const part=joint.getX(i), side=sides[part>0?1:0], y=position.getY(i)*2.25
    xyz.set([position.getX(i)*2.25,y,position.getZ(i)*2.25],i*3)
    color.setXYZ(i,color.getX(i)**2,color.getY(i)**2,color.getZ(i)**2)
    const link=part>=5 ? head : [body,side.thigh,y<.137 ? side.foot : side.shin,side.arm,side.elbow][Math.abs(part)]
    indices[i*4]=bones.indexOf(link)
    weights[i*4]=1
  }
  geo.setAttribute('position',new T.BufferAttribute(xyz,3))
  geo.setAttribute('skinIndex',new T.BufferAttribute(indices,4))
  geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  const actor=new T.SkinnedMesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
  actor.name='Trampoline student'
  actor.add(hips)
  actor.bind(new T.Skeleton(bones))
  actor.position.set(showPad[0],bedHeight,showPad[1])
  actor.receiveShadow=true
  parent.add(actor)

  return ({lift,compression,air,cycle})=>{
    const flex=.07+.59*compression+.32*air
    // Compensate for the vertical and forward change of both leg segments.
    actor.position.y=bedHeight+lift+.003-.782*(1-Math.cos(flex))
    actor.rotation.y=1.12+.24*Math.sin(cycle*Math.PI)
    const forward=.04*Math.sin(flex)
    actor.position.x=showPad[0]-forward*Math.sin(actor.rotation.y)
    actor.position.z=showPad[1]-forward*Math.cos(actor.rotation.y)
    body.rotation.x=.28*compression-.08*air
    head.rotation.x=-body.rotation.x*.6-.15*air
    for(const {thigh,shin,foot,arm,elbow,sign} of sides) {
      thigh.rotation.x=-flex
      shin.rotation.x=flex*2
      foot.rotation.x=-flex
      arm.rotation.z=sign*(.28+1.94*air+.12*air*sign*Math.sin(cycle*Math.PI))
      arm.rotation.x=.6*compression-.47*air
      elbow.rotation.x=-.25-.39*air
    }
  }
}
