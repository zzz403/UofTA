import { stairBeds } from './forecourt.js'
import * as T from 'three'
import { Batch,TAU,bucket,tileKey } from './geometry.js'
import { seed } from './data.js'
import { insideWellBorder } from './landmark/plan.js'

// Sow each mapped bed along scan lines. Fill between alternate hits so
// islands, slivers and courtyard paths remain clear. Compact nearby groups
// are copied to a single draw, with no plant meshes in the scene graph.
function islands(data){
  const index=new Map()
  const random=seed(8938117)
  for(const [,,kind,areas] of data.ground){
    if(kind!==5)continue
    for(const loops of areas){
      const rows=new Map(),tone=Math.floor(random()*5)
      for(const loop of loops){
        for(let j=0,i=loop.length-2;j<loop.length;i=j,j+=2){
          const a=loop[i]*.1,b=loop[i+1]*.1,x=loop[j]*.1,z=loop[j+1]*.1
          if(b===z)continue
          for(let k=Math.ceil(Math.min(b,z)/.729);k*.729<Math.max(b,z);k++)bucket(rows,k,a+(k*.729-b)*(x-a)/(z-b))
        }
      }
      for(const [k,list] of rows){
        list.sort((a,b)=>a-b)
        for(let i=1;i<list.length;i+=2){
          const left=list[i-1],length=list[i]-left
          if(length<.463)continue
          const n=Math.max(1,Math.floor(length/.731))
          for(let j=0;j<n;j++){
            const x=left+(j+.39+.23*random())*length/n,z=k*.729+.124*random()-.062
            const key=tileKey(x,z,16)
            if(!index.has(key))index.set(key,{x:Math.floor(x/16)*16+8,z:Math.floor(z/16)*16+8,plants:[]})
            const set=index.get(key)
            const scale=.74+random()*.614
            const angle=random()*TAU,h=.344+.253*random(),colour=random()>.23?tone:0
            if(data.track||!insideWellBorder(x,z))set.plants.push(x,z,angle,scale,h,colour)
          }
        }
      }
    }
  }
  if(!data.track||data.track==='george'){
    // Copper tips and lower, darker leaves along the stone steps.
    for(const [a,b,width,depth] of stairBeds){
      for(let u=.16;u<width;u+=.239)for(const side of [-1,0,1]){
        const x=a-width*.5+u+.13*random(),z=b+side*depth*.264+.15*random()
        const key=tileKey(x,z,16)
        if(!index.has(key))index.set(key,{x:Math.floor(x/16)*16+8,z:Math.floor(z/16)*16+8,plants:[]})
        const h=.81+.36*random()+.145*Math.sin(u*3.73)
        index.get(key).plants.push(x,z,random()*TAU,.69+.343*random(),h,random()>.4?4:2)
      }
    }
  }
  for(const cell of index.values())cell.plants=new Float32Array(cell.plants)
  return index
}

function sprig(mat){
  const b=new Batch()
  const uv=[]
  for(let j=0;j<6;j++){
    const angle=j*2.417,c=Math.cos(angle),s=Math.sin(angle)
    const start=b.p.length/3,h=j===0?1.23:.92
    for(const [i,v] of [[-1,0],[1,0],[1,1],[-1,1]]){
      const r=.062+v*(j===0?.105:.389)
      const x=i*.479,sun=v===1?235:93
      b.point([x*c+r*s,v*h-.07,r*c-x*s],[s*.6,.8,c*.6],[sun,sun,sun])
      uv.push(.5+.5*i,v)
    }
    b.i.push(start,start+1,start+2,start,start+2,start+3)
  }
  const geo=b.finish(mat,new T.Group(),'sprig',false).geometry
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  return geo
}
export function gardenBeds(data,parent,material,mobile){
  const cells=islands(data)
  const max=mobile?527:1488
  const mesh=new T.InstancedMesh(sprig(material),material,max)
  mesh.name='garden'
  mesh.castShadow=false
  mesh.receiveShadow=true
  mesh.frustumCulled=false
  mesh.layers.set(1)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0
  parent.add(mesh)
  const colours=[0x9ca45c,0x95b07c,0xc39c61,0xb1bd67,0xd18054].map(v=>new T.Color(v))
  const matrix=new T.Matrix4()
  const nearby=[]
  let px=Infinity,pz=Infinity,pa=Infinity,cheap
  return (x,z,yaw,economy)=>{
    if(economy===cheap&&(x-px)**2+(z-pz)**2<13&&Math.abs(yaw-pa)<.257)return
    px=x;pz=z;pa=yaw;cheap=economy
    const fx=Math.sin(yaw),fz=-Math.cos(yaw)
    const range=economy?21:mobile?31:55
    const ix=Math.floor(x/16),iz=Math.floor(z/16)
    const limit=economy?291:max
    nearby.length=0
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const tile=cells.get(ix+i+(iz+j)*1024)
      if(!tile)continue
      const X=tile.x-x,Z=tile.z-z
      tile.dist=Math.hypot(X,Z)
      if(tile.dist<range+12&&X*fx+Z*fz> -16-.41*tile.dist)nearby.push(tile)
    }
    nearby.sort((a,b)=>a.dist-b.dist)
    let count=0
    for(const {plants:p} of nearby){
      for(let i=0;i<p.length&&count<limit;i+=6){
        const dx=p[i]-x,dz=p[i+1]-z,d=dx*dx+dz*dz
        if(d>range*range||dx*fx+dz*fz< -6-Math.sqrt(d)*.37)continue
        if(d>397&&i%12!==0)continue
        const a=p[i+2],q=p[i+3],c=q*Math.cos(a),s=q*Math.sin(a)
        matrix.set(c,0,s,p[i],0,p[i+4],0,.044,-s,0,c,p[i+1],0,0,0,1)
        mesh.setColorAt(count,colours[p[i+5]])
        mesh.setMatrixAt(count++,matrix)
      }
      if(count>=limit)break
    }
    mesh.count=count
    mesh.visible=!!count
    if(count){
      for(const attribute of [mesh.instanceMatrix,mesh.instanceColor]){
        attribute.clearUpdateRanges()
        attribute.addUpdateRange(0,attribute.itemSize*count)
        attribute.needsUpdate=true
      }
    }
  }
}
