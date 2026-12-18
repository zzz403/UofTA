import * as T from 'three'

// Vertices are written in exactly the light baker's order. Never collect
// millions of boxed JS numbers or grow a monolithic array by repeated copies.
export class VertexStream {
  constructor(Type, size) {
    this.Type = Type
    this.size = size
    this.length = 0
    this.chunks = []
    this.page = null
    this.at = 0
    this.next = 384 * size
  }
  more() {
    this.page = new this.Type(this.next)
    this.chunks.push(this.page)
    this.next = Math.min(this.next * 4, 16384 * this.size)
    this.at = 0
  }
  // All triangle indices are consecutive uints. Offset whole spans at a
  // time, with no iterators, intermediate arrays or per-index type checks.
  appendIndices(source,first,count){
    let left=source ? source.length : count, i=0
    this.length+=left
    while(left){
      if(!this.page||this.at===this.page.length)this.more()
      const page=this.page,n=Math.min(left,page.length-this.at),end=this.at+n
      if(source)for(let j=this.at;j<end;j++)page[j]=first+source[i++]
      else for(let j=this.at;j<end;j++)page[j]=first+i++
      this.at=end
      left-=n
    }
  }
  push(a, b, c) {
    if (!this.page || this.at === this.page.length) this.more()
    const data = this.page, i = this.at
    data[i] = a
    if (this.size > 1) data[i + 1] = b
    if (this.size > 2) data[i + 2] = c
    this.length += this.size
    this.at += this.size
  }
  take(Type = this.Type) {
    const result = new Type(this.length)
    let start = 0
    for (const chunk of this.chunks) {
      const count = Math.min(chunk.length, this.length - start)
      result.set(count === chunk.length ? chunk : chunk.subarray(0, count), start)
      start += count
    }
    this.chunks.length = 0
    this.page = null
    return result
  }
  indices(vertices) {
    return new T.BufferAttribute(this.take(vertices <= 65535 ? Uint16Array : Uint32Array), 1)
  }
  attribute(name) {
    if (name === 'color') {
      const packed = new T.Float16BufferAttribute(0, this.size)
      packed.array = this.take()
      packed.count = packed.array.length/this.size
      return packed
    }
    return new T.BufferAttribute(this.take(), this.size, name === 'normal')
  }
}


// A coarser index follows the same measured edges, UV seams and baked
// light vertices. It skips interior samples on the flat face of a wall
// and subpixel ring segments on columns. No position buffer is copied.
const simplified=new WeakMap()
function topology(geometry){
  if(simplified.has(geometry))return simplified.get(geometry)
  const p=geometry.parameters, result=[]
  if(geometry.type==='BoxGeometry'){
    const X=p.widthSegments,Y=p.heightSegments,Z=p.depthSegments
    if(Math.max(X,Y,Z)<3)return geometry.index.array
    let offset=0
    for(const [W,H] of [[Z,Y],[Z,Y],[X,Z],[X,Z],[X,Y],[X,Y]]){
      const stepX=Math.max(1,Math.min(W,4)),stepY=Math.max(1,Math.min(H,4))
      for(let y=0;y<H;y+=stepY)for(let x=0;x<W;x+=stepX){
        const a=offset+y*(W+1)+x,b=a+Math.min(stepY,H-y)*(W+1)
        const dx=Math.min(stepX,W-x)
        result.push(a,b,a+dx,b,b+dx,a+dx)
      }
      offset+=(W+1)*(H+1)
    }
  }else if(geometry.type==='CylinderGeometry'){
    const n=p.radialSegments,h=p.heightSegments
    const N=Math.min(n,n>40?44:n>=16?10:6),H=Math.ceil(h/4)
    const at=(i,j)=>Math.round(i*n/N)+(n+1)*Math.round(j*h/H)
    for(let y=0;y<H;y++)for(let i=0;i<N;i++){
      const a=at(i,y),b=at(i,y+1),c=at(i+1,y+1),d=at(i+1,y)
      if(y!==0||p.radiusTop!==0)result.push(a,b,d)
      if(y!==H-1||p.radiusBottom!==0)result.push(b,c,d)
    }
    let base=(n+1)*(h+1)
    for(let top of [true,false]){
      if(!(top?p.radiusTop:p.radiusBottom))continue
      for(let i=0;i<N;i++){
        const a=base+n+at(i,0),b=base+n+at(i+1,0)
        result.push(top?a:b,top?b:a,base)
      }
      base+=2*n+1
    }
  }else return geometry.index.array
  const packed=new Uint16Array(result)
  simplified.set(geometry,packed)
  return packed
}

export function coarseIndices(batch,geo,off,count) {
  if(!batch.coarse)batch.coarse=new VertexStream(Uint32Array,1)
  batch.coarse.appendIndices(geo.index?topology(geo):null,off,count)
}


// Distant ornaments and tufts do not warrant a second draw into the water
// reflection. Split only complete pieces; never remove a triangle from a wall.
export function detailBuffer(batch,zone,key,geo,scale,matrix) {
  let reach = 0
  if(zone==='rain' && key==='solid'){
    const p=geo.attributes.position
    return cluster(batch,p.getX(0),-p.getY(0),32)
  }
  if (key==='twig' && zone.startsWith('trees')) reach=89
  if (geo.type==='CylinderGeometry') {
    const radius=scale.x*Math.max(1,geo.parameters.radiusTop)
    if(key==='bark' && radius<.064) reach=77
    if(key==='solid'||key==='trim'||key==='wood'){
      if(radius<.024&&scale.y<1.02)reach=30
      else if(radius<.059 && scale.y<.57)reach=49
      else if(radius<.039 && scale.y<2.26 && zone!=='uc')reach=85
    }
  } else if(geo.type==='BoxGeometry' && (key==='trim'||key==='solid'||key==='wood')) {
    const size=Math.max(scale.x,scale.y,scale.z)
    if(size<.105)reach=41
    else if(size<.24&&Math.min(scale.x,scale.y,scale.z)<.095)reach=80
  }
  // Group complete pieces by azimuth. The viewer can approach the
  // round colonnade from all four sides. The sun still sees every pier.
  if(zone==='convocation'&&(key==='trim'||key==='brick'||(key==='solid'&&reach))){
    let x=matrix.elements[12], z=matrix.elements[14],y=matrix.elements[13]
    if(geo.type==='CylinderGeometry'&&scale.y<.034&&scale.x<.91)reach=49
    if(geo.type==='ExtrudeGeometry'||geo.type==='ShapeGeometry'){
      if(!geo.boundingSphere)geo.computeBoundingSphere()
      const sphere=geo.boundingSphere
      if(sphere.radius<.249)reach=49
      projected.copy(sphere.center).applyMatrix4(matrix)
      x=projected.x;y=projected.y;z=projected.z
    }
    const u=x-hallX,v=z-hallZ,d=u*u+v*v
    if(d>18*18&&d<33*33&&y<16.8){
      const bin=Math.round(Math.atan2(v,u)*6/Math.PI)
      const id=(bin+12)%12+(reach?12:0)
      batch.detail??=new Map()
      let part=batch.detail.get(id)
      if(!part){
        const angle=id*Math.PI/6
        part={idx:new VertexStream(Uint32Array,1),x:hallX+Math.cos(angle)*24,z:hallZ+Math.sin(angle)*24,
          reach:reach?43:Infinity,sector:true,primary:!reach}
        if(!reach)batch.split=part.idx.includeInShadow=true
        batch.detail.set(id,part)
      }
      return part.idx
    }
    if(reach)return cluster(batch,x,z,reach)
  }
  if(!reach)return batch.idx
  return cluster(batch,matrix.elements[12],matrix.elements[14],reach)
}
const hallX=-53.38,hallZ=97.9
const projected=new T.Vector3()
function cluster(batch,cx,cz,reach){
  batch.detail ||= new Map()
  const x=Math.round(cx/26)*26, z=Math.round(cz/26)*26
  const id=reach*1e6+x*1000+z
  let part=batch.detail.get(id)
  if(!part){
    part={idx:new VertexStream(Uint32Array,1),x,z,reach}
    batch.detail.set(id,part)
  }
  return part.idx
}

// All vertices in these sectors are below the 17 m cornice. A whole
// bounding rectangle can be skipped only if each corner lies behind
// the solid drum. Its conservative inner radius leaves room for motion
// between checks. Open space under the columns remains visible.
function behindDrum(x,z,bounds) {
  const {min,max}=bounds
  if(max.y>16.8)return false
  const u=x-hallX,v=z-hallZ
  if(u*u+v*v<21.5**2)return false
  for(let k=0;k<4;k++){
    const dx=(k&1?min.x:max.x)-x,dz=(k&2?min.z:max.z)-z
    const t=-(u*dx+v*dz)/(dx*dx+dz*dz)
    if(!(t>0&&t<1)||(u+t*dx)**2+(v+t*dz)**2>=19.75**2)return false
  }
  return true
}

export function revealDetails(scene,mobile) {
  const detailed=[],lod=[],sectors=[]
  const blooms=scene.children.filter(o=>o.userData.flowers)
  for (const parent of scene.children) {
    if(!parent.isMesh)continue
    if(parent.userData.coarse){
      const g=parent.geometry,to=parent.userData.coarse
      // Frustum tests use local geometry bounds. Distance and hiding
      // behind the rotunda both need the original campus coordinates.
      const bounds=g.boundingBox.clone().applyMatrix4(parent.matrix)
      const slot={parent,g,bounds,from:g.index,to,eligible:false,saved:null}
      lod.push(slot)
      // The secondary passes need the complete outline, not all of the
      // lighting samples that subdivide flat walls. Restore the camera's
      // index before the next pass, even on a frame with a shadow update.
      parent.onBeforeShadow=()=>{
        if(slot.eligible&&g.index!==to){
          slot.saved=g.index
          g.setIndex(to)
        }
      }
      parent.onAfterShadow=()=>{
        if(slot.saved){
          g.setIndex(slot.saved)
          slot.saved=null
        }
      }
    }
    if(parent.name==='twig')parent.layers.set(1)
    if(!parent.userData.detail)continue
    for (const {idx,x,z,reach,sector,primary} of parent.userData.detail.values()){
      const geo=new T.BufferGeometry()
      // Share GPU coordinates, UVs and per-vertex light with the full model.
      geo.attributes={...parent.geometry.attributes}
      geo.setIndex(idx.indices(geo.attributes.position.count))
      const vertices=geo.attributes.position
      const bounds=new T.Box3(),positions=vertices.array
      const lo=bounds.min,hi=bounds.max
      for(const index of geo.index.array){
        const i=3*index,a=positions[i],b=positions[i+1],c=positions[i+2]
        lo.x=Math.min(lo.x,a);lo.y=Math.min(lo.y,b);lo.z=Math.min(lo.z,c)
        hi.x=Math.max(hi.x,a);hi.y=Math.max(hi.y,b);hi.z=Math.max(hi.z,c)
      }
      geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
      const child=new T.Mesh(geo,parent.material)
      child.receiveShadow=parent.receiveShadow
      child.castShadow=false
      child.layers.set(1)
      child.matrixAutoUpdate=false
      child.name='detail-'+parent.name
      parent.add(child)
      const entry={child,x,z,max:(reach*(mobile?.76:1)+17)**2}
      if(sector)sectors.push({...entry,primary,parent,bounds:bounds.applyMatrix4(parent.matrix)})
      else detailed.push(entry)
    }
    delete parent.userData.detail
  }
  const previous=[]
  const secondary=enabled=>{
    if(enabled){
      for(const {eligible,g,to} of lod){
        if(!eligible||g.index===to)continue
        previous.push(g,g.index)
        g.setIndex(to)
      }
    }else{
      for(let i=0;i<previous.length;i+=2)previous[i].setIndex(previous[i+1])
      previous.length=0
    }
  }
  // A narrow view directly into the recessed front doors only contains
  // the tower, cast stone and nearby people. Reuse the same buffers, and
  // restore all draw ranges before a mirror or a shadow pass can run.
  const tower=[]
  for (const obj of scene.children) {
    if (obj.isLight || obj.userData.porch) obj.traverse(o=>o.layers.enable(2))
    if (obj.userData.towerEnd) tower.push(obj)
  }
  function porch(enabled) {
    for (const {geometry:g,userData:u} of tower)
      g.setDrawRange(0,enabled && g.index!==u.coarse ? u.towerEnd : Infinity)
  }
  const blades=scene.children.find(o=>o.name==='blades')
  let ox=Infinity,oz=Infinity
  let px=Infinity,pz=Infinity,lastCity=false,small=false
  let bearing=Infinity,cone=0
  function update(x,z,inCity=false,economy=false,eye=1.65,camera){
    const refresh=(x-px)**2+(z-pz)**2>=18||inCity!==lastCity||small!==economy
    const yaw=camera?-camera.rotation.y:0
    const angle=camera?Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+Math.abs(camera.rotation.x)*.94:Math.PI
    if(refresh||Math.abs(yaw-bearing)>.105||Math.abs(angle-cone)>.07){
      bearing=yaw;cone=angle
      const half=angle+.18
      const view=half<Math.PI/2?{s:Math.sin(yaw),c:Math.cos(yaw),sin:Math.sin(half),cos:Math.cos(half)}:null
      for(const g of blooms)if(refresh||g.name==='solid')g.userData.flowers(x,z,economy?.58:mobile?.77:1,view)
    }
    if(refresh){
    px=x;pz=z;lastCity=inCity;small=economy
    for(const o of detailed)o.child.visible=(x-o.x)**2+(z-o.z)**2<o.max
    for (const slot of lod){
      const {parent,g,from,to}=slot
      const mixed=parent.userData.backdrop
      slot.eligible=!mixed||!!(inCity&&parent.userData.extended)
      if(!slot.eligible)continue
      const close=mixed?parent.userData.extended:from
      const {min,max}=slot.bounds
      const d=Math.hypot(Math.max(0,min.x-x,x-max.x),Math.max(0,min.z-z,z-max.z))
      const cutoff=(economy?24:mobile?33:44)+(g.index===close?4:0)
      const next=d>cutoff?to:close
      if(g.index!==next)g.setIndex(next)
    }
    if(blades) {
      // The lawn mask ends within 78 m of the origin. Add the 15 m
      // grass tile radius, 4.25 m between updates and a mipmap margin.
      blades.visible=x*x+z*z<99*99
      blades.geometry.setDrawRange(0,economy?(mobile?8260:28000)*3:Infinity)
    }
    }
    if(!refresh&&(x-ox)**2+(z-oz)**2<1)return
    ox=x;oz=z
    for(const {child,primary,parent,bounds,x:a,z:b,max} of sectors){
      child.visible=!(primary&&parent.geometry.index===parent.userData.coarse)&&
        (x-a)**2+(z-b)**2<max && (eye>16||!behindDrum(x,z,bounds))
    }
  }
  return {update,secondary,porch}
}
