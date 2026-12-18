import * as T from 'three'
import { carBody, colours } from '../life/cars.js'
import { geometry, pool, commit, contact } from '../life/shape.js'
import { streetCount } from '../life/traffic.js'

// Assemble a compact instance list only when the view changes enough to
// expose another vehicle. Keep a margin for a bumper and for camera bob.
export function fleetView(parent,mat,access,cars){
  const pools=Array.from({length:6},(_,i)=>{
    const type=i%3
    return pool(parent,geometry(g=>carBody(g,type,i<3)),mat,cars.filter(p=>p.type===type).length+streetCount,
      i<3?'P1 · cars':'P1 · distant cars',false)
  })
  const shadows=contact(parent,cars.length+streetCount)
  for(const mesh of parent.children){
    mesh.layers.set(1)
    mesh.layers.enable(3)
  }
  const matrix=new T.Matrix4(),tilt=new T.Matrix4(),rotation=new T.Quaternion()
  const normal=new T.Vector3(),up=new T.Vector3(0,1,0)
  let lastX=Infinity,lastZ,angle,cone,near,revision,hall,level,enclosed
  return (x,z,yaw,aspect,pitch,economy,fov,showHall)=>{
    const half=Math.atan(Math.tan(fov*Math.PI/360)*aspect)+Math.abs(pitch)*.61
    const detail=economy?9:17
    if(revision===access.revision&&showHall===hall&&access.below===level&&enclosed===access.enclosed&&near===detail&&
      Math.abs(x-lastX)+Math.abs(z-lastZ)<.41&&Math.abs(yaw-angle)<.038&&Math.abs(half-cone)<.03)return
    lastX=x;lastZ=z;angle=yaw;cone=half;near=detail;revision=access.revision;hall=showHall;level=access.below;enclosed=access.enclosed
    const cos=Math.cos(Math.min(Math.PI,half+.107)),s=Math.sin(yaw),c=Math.cos(yaw)
    shadows.reset()
    for(const mesh of pools)mesh.count=0
    for(const p of cars){
      if(p.occupied||!showHall&&p.below&&!p.onRamp||access.enclosed&&!p.below)continue
      const dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz
      if(d2>158*158||dx*s-dz*c<Math.sqrt(d2)*cos-3.5)continue
      const mesh=pools[p.type+(d2<detail*detail?0:3)]
      // Cars and their ground contacts use the same local normal. This
      // keeps all four tyres on the incline after the driver steps out.
      matrix.makeRotationY(p.angle)
      if(p.slopeX||p.slopeZ){
        normal.set(-p.slopeX,1,-p.slopeZ).normalize()
        matrix.premultiply(tilt.makeRotationFromQuaternion(rotation.setFromUnitVectors(up,normal)))
      }
      const y=p.height+(p.onRamp?.027:.006)
      matrix.setPosition(p.x,y,p.z)
      mesh.setMatrixAt(mesh.count,matrix)
      mesh.setColorAt(mesh.count++,colours[p.paint])
      shadows.add(p.x,y+.018,p.z,p.box.w*1.61,p.box.d*1.32,0,matrix)
    }
    for(const mesh of pools)commit(mesh,mesh.instanceColor)
    shadows.draw()
  }
}
