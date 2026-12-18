import * as T from 'three'

// Each member of the crowd has a single indexed mesh. Colour is encoded
// in square-root space so dark hair keeps its subtle changes of tone.
// Joint and surface are constant across each small patch of the garment.
export const skinTag=40,hairTag=41,eyeTag=42,irisTag=43,glassTag=44,leatherTag=45
export const TAU=Math.PI*2
export const mix=(a,b,t)=>a+(b-a)*t
export const sat=x=>Math.max(0,Math.min(1,x))
export function ease(a,b,x){
  let t=sat((x-a)/(b-a))
  return t*t*(3-2*t)
}
export const bell=x=>Math.exp(-x*x)

const tint=new Map()
export function linear(hex){
  if(Array.isArray(hex))return hex
  if(!tint.has(hex))tint.set(hex,new T.Color(hex).toArray())
  return tint.get(hex)
}
export function colour(a,b,x){
  const A=linear(a),B=linear(b)
  return [mix(A[0],B[0],x),mix(A[1],B[1],x),mix(A[2],B[2],x)]
}
export function tone(a,y){
  const [r,g,b]=linear(a)
  return [r*y,g*y,b*y]
}
const encode=x=>Math.round(Math.sqrt(Math.max(0,Math.min(1,x)))*255)
const fmt=x=>Math.round(x*32767/2.25)

export function tailor(far=false){
  const pos=[],rgb=[],parts=[],surfaces=[],coarse=[],all=[]
  let joint=0
  const group=which=>{joint=which}
  function vertex(x,y,z,c,l,kind){
    const [r,g,b]=linear(c)
    pos.push(x,y,z)
    const value=l*(y<.12?.68+y*2.6:1)
    rgb.push(encode(r*value),encode(g*value),encode(b*value))
    parts.push(joint)
    surfaces.push(kind)
  }
  // Grid endpoints are shared around closed rings. Mid-distance indices
  // reuse selected columns/rows of the very same surface.
  function grid(nx,ny,c,kind,point,{wrap=false,flip=false,coarseX=1,coarseY=1,detail=false}={}){
    const offset=parts.length,N=nx+(wrap?0:1)
    for(let j=0;j<=ny;j++)for(let i=0;i<N;i++){
      const p=point(i/nx,j/ny,i,j)
      vertex(p[0],p[1],p[2],p[3]??c,p[4]??1,kind)
    }
    function fill(out,k,h){
      for(let j=0;j<ny;j+=h){
        const l=Math.min(j+h,ny)
        for(let i=0;i<nx;i+=k){
          const t=Math.min(i+k,nx)%N
          const a=offset+j*N+i,b=offset+j*N+t,d=offset+l*N+i,e=offset+l*N+t
          if(flip)out.push(a,d,b,b,d,e)
          else out.push(a,b,d,b,e,d)
        }
      }
    }
    fill(all,1,1)
    if(!far&&!detail)fill(coarse,coarseX,coarseY)
  }

  // [height, side radius, front radius, centre x, centre z, shade, tint].
  function form(rows,n,c,kind=0,opt={}){
    const power=opt.power||1
    const pow=f=>power===1?f:Math.sign(f)*Math.pow(Math.abs(f),power)
    grid(n,rows.length-1,c,kind,(u,v,i,j)=>{
      const [y,w,d,x=0,z=0,l=1,color=c]=rows[j]
      const a=u*TAU
      const p=[x+w*pow(Math.sin(a)),y,z+d*pow(Math.cos(a)),color,l]
      if(opt.shape)opt.shape(p,a,v,j)
      return p
    },{wrap:true,coarseX:n>=10?2:1,...opt})
  }
  function ellipsoid(x,y,z,w,h,d,c,kind=0,n=10,s=6,opt={}){
    grid(n,s,c,kind,(u,v)=>{
      const a=u*TAU,b=(v-.5)*Math.PI
      const r=Math.max(.016,Math.cos(b)),t=Math.sin(b),Y=h*t
      return [x+w*Math.sin(a)*r+(opt.lean||0)*t, y+Y,z+d*Math.cos(a)*r+(opt.tilt||0)*t,c,
        (opt.light||1)*(.876+.124*t)]
    },{wrap:true,coarseX:n>7?2:1,coarseY:s>=6?2:1,...opt})
  }

  // Round sections along an arbitrary short curve. Parallel transport the
  // frame so fine rims and straps stay smooth as they change direction.
  function tube(path,r,n,c,kind=0,opt={}){
    let tangent=new T.Vector3(),side=new T.Vector3(),out=new T.Vector3()
    let t=new T.Vector3()
    grid(n,path.length-1,c,kind,(u,v,i,j)=>{
      const p=path[j]
      if(!i){
        tangent.fromArray(path[Math.min(j+1,path.length-1)]).sub(t.fromArray(path[Math.max(0,j-1)])).normalize()
        if(!j)side.fromArray(Math.abs(tangent.x)<.96?[1,0,0]:[0,0,1])
        out.crossVectors(tangent,side).normalize()
        side.crossVectors(out,tangent).normalize()
      }
      const a=Math.cos(u*TAU)*r*(p[3]??1),b=Math.sin(u*TAU)*r*(p[3]??1)
      return [p[0]+a*side.x+b*out.x,p[1]+a*side.y+b*out.y,p[2]+a*side.z+b*out.z,c,p[4]??1]
    },{wrap:true,...opt})
  }
  function bar(x,y,z,w,h,d,c,kind=0,angle=0,rx=0,detail=false){
    const co=Math.cos(angle),si=Math.sin(angle),ca=Math.cos(rx),sa=Math.sin(rx)
    for(let face=0;face<6;face++){
      const k=face%3,g=face<3?1:-1
      grid(1,1,c,kind,(u,v)=>{
        const p=[0,0,0]
        p[k]=.5*g;p[(k+1)%3]=(u-.5)*g;p[(k+2)%3]=v-.5
        const [a,b,t]=p,A=a*w,B=b*h*ca-t*d*sa,C=b*h*sa+t*d*ca
        return [x+A*co+C*si,y+B,z+C*co-A*si,c,k===1?(g>0?1:.5):.89]
      },{detail})
    }
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setIndex(all)
    geo.computeVertexNormals()
    const normals=geo.attributes.normal.array
    // Preserve the curvature of the face and round shoulders in ambient
    // shade. Bake occlusion at seams and under collars in the mesh, once.
    const n=new Int8Array(normals.length)
    for(let i=0;i<normals.length;i+=3){
      const ao=Math.sqrt(.786+.196*normals[i+1])
      for(let j=i;j<i+3;j++){
        rgb[j]=Math.round(rgb[j]*ao)
        n[j]=Math.round(normals[j]*127)
      }
    }
    geo.computeBoundingSphere()
    const compact=new Int16Array(pos.length)
    for(let k=0;k<pos.length;k++)compact[k]=fmt(pos[k])
    geo.setAttribute('position',new T.BufferAttribute(compact,3,true))
    geo.setAttribute('normal',new T.BufferAttribute(n,3,true))
    geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    geo.setAttribute('joint',new T.Int8BufferAttribute(parts,1))
    geo.setAttribute('tailoring',new T.Uint8BufferAttribute(surfaces,1))
    if(coarse.length){
      geo.userData.fine=geo.index
      geo.userData.middle=new T.Uint16BufferAttribute(coarse,1)
    }
    return geo
  }
  return {grid,form,ellipsoid,tube,bar,finish,group,far}
}
