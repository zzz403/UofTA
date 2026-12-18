// Blossom and stem pairs are repeated almost ten thousand times around
// Front Campus. The offline light bake still has one sample per vertex.
// The client retains the original matrices, hue and mean exposure per part,
// but shares the four tiny moulds between all the flower beds.
import * as T from 'three'
import {irradiance} from './daylight.js'

const tint=new T.Color()
function corolla(long){
  // Two kinds of perennial, modelled in the original stem's local frame.
  // A folded bell with five open lobes, and a slender spike of florets.
  const p=[],c=[],faces=[]
  const levels=long?[[-.46,.46],[-.16,.87],[.106,.8],[.356,.53],[.5,.086]]
    :[[-.5,.41],[-.106,1.03],[.31,1.626],[.482,1.779]]
  for(let j=0;j<levels.length;j++){
    const [y,r]=levels[j]
    for(let i=0;i<10;i++){
      const tip=((long?i+j:i)%2)===0
      const a=i*Math.PI/5+(long?j*.374:0)
      const radius=r*(tip?1.07:.68)
      const dip=tip?0:j===levels.length-1?.218:.062
      p.push(radius*Math.sin(a),y-dip,radius*Math.cos(a))
      const lit=.61+(tip?.42:.12)+y*.342
      c.push(lit,lit*.985,lit*.952)
      if(j>0){
        const A=(j-1)*10+i,B=(j-1)*10+(i+1)%10
        faces.push(A,B,B+10,A,B+10,A+10)
      }
    }
  }
  const end=p.length/3
  p.push(0,long?.221:.017,0)
  c.push(1.142,.784,.291)
  for(let i=0;i<10;i++)faces.push(end,end-10+i,end-10+(i+1)%10)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
export function flowerField(key,mat){
  const foliage=key!=='solid'
  const extent=key==='twig'?57:key==='leaf'?129:35
  const variants=new Map()
  let count=0
  function add(geometry,matrix,colour){
    if(!variants.has(geometry))variants.set(geometry,new Map())
    const cells=variants.get(geometry)
    const e=matrix.elements,x=Math.floor(e[12]/12),z=Math.floor(e[14]/12)
    const key=x+z*1024
    if(!cells.has(key))cells.set(key,{x:x*12+6,z:z*12+6,transforms:[],colours:[],offsets:[]})
    const cell=cells.get(key)
    cell.transforms.push(...e)
    tint.set(colour).multiplyScalar(foliage?1:Math.min(1,.84+.16*Math.max(e[13],0)))
    cell.colours.push(tint.r,tint.g,tint.b)
    cell.offsets.push(count)
    count+=geometry.attributes.position.count
  }

  function finish(scene){
    const group=new T.Group()
    group.name=key
    const material=foliage?mat:new T.MeshLambertMaterial({vertexColors:true})
    if(!foliage)material.onBeforeCompile=irradiance
    const sets=[]
    for(const [source,cells] of variants){
      let n=0
      const list=[...cells.values()]
      for(const cell of list){
        cell.transforms=new Float32Array(cell.transforms)
        cell.colours=new Float32Array(cell.colours)
        cell.shade=new Uint8Array(cell.offsets.length)
        n+=cell.offsets.length
      }
      const petals=!foliage&&source.parameters.radialSegments>4
      const g=petals?corolla(source.parameters.radialSegments===5):source.clone()
      if(!petals){
        const colours=[]
        for(let i=0;i<g.attributes.uv.count;i++){
          const c=foliage?.49+.61*g.attributes.uv.getY(i):1
          colours.push(c,c,c)
        }
        g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
      }
      const exposure=new T.InstancedBufferAttribute(new Uint8Array(n),1,true)
      g.setAttribute('occlusion',exposure)
      const mesh=new T.InstancedMesh(g,material,n)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
      mesh.name=foliage?'ground-'+key:'blooms'
      mesh.receiveShadow=true
      mesh.frustumCulled=false
      if(key!=='leaf')mesh.layers.set(1)
      mesh.castShadow=foliage
      mesh.count=0
      mesh.visible=false
      group.add(mesh)
      const attributes=[mesh.instanceMatrix,mesh.instanceColor,exposure]
      for(const a of attributes)a.setUsage(T.DynamicDrawUsage)
      sets.push({mesh,list,attributes,vertices:source.attributes.position.count,signature:[]})
    }
    group.userData.lightCount=count
    // Build an optional subset after baking. Reuse entire unaffected cells.
    // The stock transforms and light samples stay intact for timed runs.
    group.userData.excludePlants=test=>{
      const changed=[]
      for(const {list,signature} of sets)for(const [i,cell] of list.entries()){
        const {transforms,shade,colours}=cell,keep=[]
        for(let k=0;k<shade.length;k++){
          if(!test(transforms[16*k+12],transforms[16*k+14]))keep.push(k)
        }
        if(keep.length===shade.length)continue
        function subset(a,size){
          const result=new a.constructor(keep.length*size)
          keep.forEach((k,j)=>result.set(a.subarray(k*size,(k+1)*size),j*size))
          return result
        }
        const reduced={x:cell.x,z:cell.z,transforms:subset(transforms,16),shade:subset(shade,1),colours:subset(colours,3)}
        changed.push(active=>{list[i]=active?reduced:cell;signature[i]=null})
      }
      return active=>changed.forEach(update=>update(active))
    }
    group.userData.installLight=(data)=>{
      for(const {list,vertices} of sets)for(const cell of list) {
        for(let i=0;i<cell.offsets.length;i++){
          const at=cell.offsets[i]
          let sum=0
          for(let j=at;j<at+vertices;j++)sum+=data[j]
          cell.shade[i]=Math.round(sum/vertices)
        }
        cell.offsets=null
      }
      delete group.userData.installLight
    }
    group.userData.flowers=(x,z,scale,view)=>{
      for(const {mesh,list,signature,attributes:[matrix,colour,shadow]} of sets){
        const limit=extent*(foliage?.34+.66*scale:scale)+8.5
        let changed=false
        for(let i=0;i<list.length;i++){
          const cell=list[i]
          const dx=cell.x-x,dz=cell.z-z
          // Only the blooms have no shadow or reflection pass. Keep a
          // full cell diagonal plus the distance to the next view sample.
          const include=dx*dx+dz*dz<limit*limit&&(foliage||!view||
            (dx*view.s-dz*view.c)*view.sin+13>=Math.abs(dx*view.c+dz*view.s)*view.cos)
          if(signature[i]!==include){signature[i]=include;changed=true}
        }
        if(!changed)continue
        let n=0
        for(let i=0;i<list.length;i++){
          if(!signature[i])continue
          const cell=list[i]
          matrix.array.set(cell.transforms,n*16)
          colour.array.set(cell.colours,n*3)
          shadow.array.set(cell.shade,n)
          n+=cell.shade.length
        }
        mesh.visible=n>0
        mesh.count=n
        if(n)for(const a of [matrix,colour,shadow]){
          a.clearUpdateRanges()
          a.addUpdateRange(0,n*a.itemSize)
          a.needsUpdate=true
        }
      }
    }
    scene.add(group)
  }
  return {add,finish}
}

