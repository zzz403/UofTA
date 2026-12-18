import { T,tex } from '../kit.js'
import { nightUniforms } from '../night.js'
import { contact } from './life/shape.js'
import { Batch,TAU } from './geometry.js'
import { seed } from './data.js'
import { gardenBeds } from './planting.js'
import { collegeGardens } from './college-gardens.js'
import { eastVines } from './east-vines.js'
import { slype } from './michaels.js'
import { vine } from './burwash.js'
import { hedgerows } from './gates.js'

// Grow a handful of trees once, then move their instance transforms between
// detail groups when the player changes block. No per-tree nodes or draw calls.
function specimen(level,conifer,trunk,foliage,twig){
  const rand=seed(314167+conifer*1441)
  const stems=new Batch()
  const sets=[new Batch(),new Batch()]
  const height=1, radius=conifer?.218:.373
  const mid=conifer?.34:.26
  const bark=0x897560
  const faces=level===0?7:level===1?5:3
  stems.rod([0,-.011,0],[.007,mid,0],.021,bark,.015,faces,5)
  stems.rod([.007,mid,0],[.01,.79,.013],.016,bark,.0035,faces,5)
  const q=new T.Quaternion(),p=new T.Vector3(),euler=new T.Euler()
  function leaves(set,x,y,z,w,h,a,tilt,roll,lum){
    const b=sets[set],first=b.p.length/3
    q.setFromEuler(euler.set(tilt,a,roll,'YXZ'))
    for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.set(i*w*.5,j*h*.5,0).applyQuaternion(q)
      const value=Math.min(255,Math.round(lum*(j<0?155:244)))
      const normal=new T.Vector3(x+p.x*.45,.128+.54*(y-.6),z+p.z*.45).normalize()
      b.point([x+p.x,y+p.y,z+p.z],normal.toArray(),[value,value,value])
    }
    b.i.push(first,first+1,first+2,first,first+2,first+3)
  }
  const count=level===2?(conifer?13:9):(conifer?19:13)
  for(let i=0;i<count;i++){
    const t=i/count,angle=i*2.4+rand()*.39
    const y=(conifer?.24:.49)+(conifer?.7:.431)*t
    const r=radius*(1-(conifer?.915:.67)*t)*(.61+rand()*.35)
    const u=Math.sin(angle),v=Math.cos(angle)
    const joint=[r*.47*u,(y+mid)*.56,r*.47*v]
    if(level===0||level===1&&i%3===0){
      stems.rod([.005,mid+t*.32,0],joint,.008,bark,.005,faces,5)
      stems.rod(joint,[r*u,y,r*v],.0055,bark,.0019,4,5)
    }
    const branches=level===2?1:level===1?2:3
    for(let j=0;j<branches;j++){
      const s=j===0?0:(j===1?1:-1)*(.22+rand()*.24)*r
      const x=u*r+v*s,z=v*r-u*s,h=y+(s===0?0:(rand()-.66)*.105)
      const length=(conifer?.244-.1*t:.247)*(.82+.35*rand())*(level===2?1.75:level===1?1.18:1)
      if(level===0&&j!==0)stems.rod(joint,[x,h,z],.0035,bark,.0011,4,5)
      for(let k=0;k<(level===2||level===1&&j!==0?1:2);k++)
        leaves(0,x,h,z,length,length*.99,angle+k*1.6,rand()*1.97-.99,rand()-.5,.81+.193*rand())
      if(level===0){
        for(let l=0;l<4;l++){
          const a=l*2.4+angle
          const bias=rand()*.1
          leaves(1,x+Math.cos(a)*bias,h+(rand()-.5)*.179,z+Math.sin(a)*bias,
            length*.59,length*.56,a,rand()*2.2-1.1,rand()*2.5-1.25,.88+.19*rand())
        }
      }
    }
  }
  const collector=new T.Group()
  const wood=stems.finish(trunk,collector,'trunks')
  const geo=wood.geometry,uv=new Float32Array(geo.attributes.position.count*2)
  for(let i=0;i<uv.length/2;i++){
    uv[i*2]=(i%4===0||i%4===3)?0:.75
    uv[i*2+1]=geo.attributes.position.getY(i)*5.1
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  for(let k=0;k<sets.length;k++){
    const item=sets[k].finish(k?twig:foliage,collector,'grove')
    if(!item)continue
    const count=item.geometry.attributes.position.count,uv=new Float32Array(count*2)
    for(let v=0;v<count;v+=4)uv.set([0,0,1,0,1,1,0,1],v*2)
    item.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  return collector.children
}

// Perimeter leaves break up the silhouette of trimmed shrub beds. The
// underlying solid hedge remains visible even when these sprays are culled.
function hedgeLeaves(parent,material) {
  const random=seed(53),b=new Batch()
  const n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),pt=new T.Vector3()
  const uv=[]
  for(const {x,z,width,depth,angle} of hedgerows){
    const c=Math.cos(angle),s=Math.sin(angle)
    function branch(u,y,v,a,r,tilt){
      const k=b.p.length/3
      q.setFromEuler(e.set(tilt,a+angle,random()*1.6-.8,'YXZ'))
      const shade=.82+random()*.56
      n.set(Math.sin(a),.751+random()*.58,Math.cos(a)).normalize()
      for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
        pt.set(i*r*.5,j*r*.5,0).applyQuaternion(q)
        b.point([x+c*u+s*v+pt.x,y+pt.y,z+c*v-s*u+pt.z],n.toArray(),[134,184,128].map(k=>Math.min(255,k*shade*(.76+.21*y))))
        uv.push((i+1)*.5,(j+1)*.5)
      }
      b.i.push(k,k+1,k+2,k,k+2,k+3)
    }
    for(let u=-width/2+.11;u<width/2;u+=.223){
      for(const side of [-1,1]){
        for(let y=.34;y<1.21;y+=.365)branch(u,y+.075*random(),(depth*.46+random()*.046)*side,side===-1?Math.PI:0,.698+.25*random(),random()*.64-.32)
        for(let m=0;m<2;m++)branch(u,1.203+random()*.094,side*depth*(.11+.225*m),random()*6.28,.68+.152*random(),1.02+random()*.73)
      }
    }
    for(const side of [-1,1])for(let v=-depth*.31;v<=depth*.39;v+=.27)
      for(let y=.351;y<1.19;y+=.307)branch(side*(width*.5+.093),y,v,side*Math.PI*.5,.76+.192*random(),random()*.6-.3)
  }
  const item=b.finish(material,parent,'shrubs',false)
  item.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}

export function grove(data,parent,mobile){
  const leaves=(map,test)=> {
    const m=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:test,side:T.DoubleSide,shadowSide:T.DoubleSide})
    m.onBeforeCompile=(s)=>{
      nightUniforms(s)
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 toLight=normalize(mat3(viewMatrix)*vec3(-243.,94.,83.));
        float glow=pow(max(0.,dot(normalize(-vViewPosition),toLight)),6.);
        outgoingLight*=.88;
        outgoingLight+=diffuseColor.rgb*vec3(1.,.893,.584)*(.106+glow*.85)*(1.-.91*night);
        #include <opaque_fragment>
      `)
    }
    return m
  }
  const bark=new T.MeshLambertMaterial({map:tex.bark,color:0xf8eee2,vertexColors:true})
  const base=leaves(tex.leaf,.49),detail=leaves(tex.elm,.42)
  hedgeLeaves(parent,base)
  vine(parent,base)
  vine(parent,base,slype)
  eastVines(parent,base,mobile)
  collegeGardens(parent,base,mobile)
  const beds=gardenBeds(data,parent,base,mobile)
  const rand=seed(1943)
  const palette=[0x94af71,0xa1b496,0xb1bda0,0xc3ca8b,0xb9b572,0x919d7b,0xc8cd86,0xabbe8e]
  const species=data.trees.map(([X,Z,H,kind])=>{
    const x=X*.1,z=Z*.1,h=H*.1, pine=kind===2?1:0
    const colour=new T.Color(pine?0x82998a:palette[Math.floor(rand()*palette.length)])
    const m=new T.Matrix4().makeRotationY(TAU*rand()).scale(new T.Vector3(h*(.75+rand()*.4),h,h*(.78+rand()*.37))).setPosition(x,0,z)
    return {x,z,h,pine,m,colour}
  })
  const roots=contact(parent,368,.73)
  const groups=[]
  for(let i=0;i<6;i++){
    const level=Math.floor(i/2),pine=i%2
    const capacity=pine?Math.max(1,species.filter(p=>p.pine).length):[320,940,2850][level]
    const group=specimen(level,pine,bark,base,detail).map(({geometry,material,name})=>{
      const mesh=new T.InstancedMesh(geometry,material,capacity)
      mesh.name=name
      if(material===detail||level===2) mesh.layers.set(1)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.count=0
      mesh.castShadow=level<2
      mesh.receiveShadow=true
      mesh.frustumCulled=false
      parent.add(mesh)
      return mesh
    })
    groups.push(group)
  }
  const cutoff=mobile?[33,102,280]:[49,138,374]
  let prevX=Infinity,prevZ=Infinity,prevYaw=Infinity
  return (X,Z,yaw,aspect,pitch,economy)=>{
    beds(X,Z,yaw,economy)
    const moved=(X-prevX)**2+(Z-prevZ)**2
    if(moved<49&&Math.abs(yaw-prevYaw)<.173)return
    prevX=X;prevZ=Z;prevYaw=yaw
    const bx=Math.sin(yaw),bz=-Math.cos(yaw)
    // Keep a full ring of nearby shadow casters. Outside the ring, keep
    // crowns in front and an extra margin around the widest view for turns.
    const side=Math.min(.48,Math.max(.016,aspect*.273-.411)+Math.abs(pitch)*.26)
    const limit2=cutoff[2]**2

    for(const group of groups)for(const m of group)m.count=0
    roots.reset()
    for(const t of species){
      const dx=t.x-X,dz=t.z-Z,distance2=dx*dx+dz*dz
      if(distance2>limit2)continue
      const distance=Math.sqrt(distance2)
      if(distance>79 && dx*bx+dz*bz<-(16+t.h*.5+distance*side))continue
      const group=groups[(distance<cutoff[0]?0:distance<cutoff[1]?2:4)+t.pine]
      if(group[0].count>=group[0].instanceMatrix.count)continue
      if(distance<60)roots.add(t.x,.041,t.z,t.h*.134,t.h*.129)
      for(const m of group){
        m.setMatrixAt(m.count,t.m)
        if(m.name==='grove')m.setColorAt(m.count,t.colour)
        m.count++
      }
    }
    roots.draw()
    for(const group of groups)for(const m of group){
      m.visible=m.count>0
      if(m.count){
        m.instanceMatrix.clearUpdateRanges()
        m.instanceMatrix.addUpdateRange(0,m.count*16)
        m.instanceMatrix.needsUpdate=true
        if(m.instanceColor){
          m.instanceColor.clearUpdateRanges()
          m.instanceColor.addUpdateRange(0,m.count*3)
          m.instanceColor.needsUpdate=true
        }
      }
    }
  }
}

