import * as T from 'three'
import {pairs} from './data.js'

// Unscaled metre coordinates feed the survey, door placement and path
// finder. Only compact the final, static draw buffers. A uniform transform
// lets Three use its native frustum, depth and directional-shadow programs.
// Keep survey vertices (5 cm spacing) on their original grid, and keep
// markings, trees and instanced geometry in their own coordinate systems.
function positions(g,mesh,p,name){
  const survey=name==='blocks'
  if(!survey&&name!=='passage'&&name!=='heritage'){
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    return
  }
  let xmin=Infinity,ymin=Infinity,zmin=Infinity,xmax=-Infinity,ymax=-Infinity,zmax=-Infinity
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    xmin=Math.min(x,xmin);xmax=Math.max(x,xmax)
    ymin=Math.min(y,ymin);ymax=Math.max(y,ymax)
    zmin=Math.min(z,zmin);zmax=Math.max(z,zmax)
  }
  const span=Math.max(xmax-xmin,ymax-ymin,zmax-zmin)
  let units=survey?400:4096
  // The last two signed-short values are reserved for rounding at a boundary.
  while(span*units>65530)units*=.5
  if((survey&&units<100)||(!survey&&units<256)){
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    return
  }
  const x0=Math.round((xmin+xmax)*units*.5),y0=Math.round((ymin+ymax)*units*.5),z0=Math.round((zmin+zmax)*units*.5)
  const packed=new Int16Array(p.length)
  for(let i=0;i<p.length;i+=3){
    packed[i]=Math.round(p[i]*units)-x0
    packed[i+1]=Math.round(p[i+1]*units)-y0
    packed[i+2]=Math.round(p[i+2]*units)-z0
  }
  g.setAttribute('position',new T.BufferAttribute(packed,3))
  mesh.position.set(x0/units,y0/units,z0/units)
  mesh.scale.setScalar(1/units)
  mesh.updateMatrix()
}

const colours=new Map()
const tint=(hex)=>{
  if(!colours.has(hex)){
    const c=new T.Color(hex)
    colours.set(hex,[c.r,c.g,c.b].map(x=>Math.round(x*255)))
  }
  return colours.get(hex)
}
const white=[255,255,255],nil=[0,0,0,0]
export const TAU=2*Math.PI
export function tileKey(x,z,d=152){return Math.floor(x/d)+1024*Math.floor(z/d)}
export function bucket(map,key,item){
  if(!map.has(key))map.set(key,[])
  map.get(key).push(item)
}

export class Batch{
  constructor(useLevels=false){
    this.levels=useLevels?[[],[],[]]:null
    this.level=0
    this.p=[];this.n=[];this.c=[];this.a=[];this.u=[];this.i=[]
  }
  point(p,n,col=white,data=nil,u=0){
    this.p.push(p[0],p[1],p[2])
    this.n.push(Math.round(n[0]*127),Math.round(n[1]*127),Math.round(n[2]*127))
    this.c.push(col[0],col[1],col[2])
    this.a.push(data[0],data[1],data[2],data[3])
    this.u.push(u)
  }
  plane(a,b,c,d,hex,data=nil){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    const length=Math.sqrt(nx*nx+ny*ny+nz*nz)
    if(length<.00001)return
    const normal=[nx/length,ny/length,nz/length],col=tint(hex)
    const i=this.p.length/3
    this.point(a,normal,col,data);this.point(b,normal,col,data);this.point(c,normal,col,data)
    const order=this.levels?this.levels[this.level]:this.i
    order.push(i,i+1,i+2)
    if(d){this.point(d,normal,col,data);order.push(i,i+2,i+3)}
  }
  horizontal(points,y,hex,data=nil){
    const rings=points.map(r=>pairs(r).map(([x,z])=>new T.Vector2(x,z)))
    if(rings[0]?.length<3)return
    const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    const k=this.p.length/3,col=tint(hex)
    for(const ring of rings) for(const p of ring)this.point([p.x,y,p.y],[0,1,0],col,data)
    for(const [a,b,c] of tris)this.i.push(k+a,k+c,k+b)
  }
  quad(a,b,c,d,hex,tag=0,rows=0){
    const start=this.a.length
    this.plane(a,b,c,d,hex,[tag,0,0,0])
    // On an upright rectangular light use the existing surface byte for
    // the material, number of levels and corner. No extra vertex stream.
    // Leave arch heads, angled edges and narrow box returns untouched.
    if(!this.levels||(tag!==1&&tag!==14)||this.a.length-start!==16)return
    const height=c[1]-b[1]
    if(a[1]!==b[1]||c[1]!==d[1]||height<.313||
       a[0]!==d[0]||a[2]!==d[2]||b[0]!==c[0]||b[2]!==c[2]||
       (b[0]-a[0])**2+(b[2]-a[2])**2<.082)return
    const n=rows>=1&&height/rows>=2.31?rows:Math.round(height/3.78)
    // 252..255 are the four corners of an entrance pane.
    if(tag===14&&rows===-1){
      ;(this.fixtures??=[]).push({x:(a[0]+c[0])*.5,y:(a[1]+c[1])*.5+.63,z:(a[2]+c[2])*.5,type:4})
    }
    const code=tag===14&&rows===-1?252:(tag===14?144:32)+4*(Math.min(27,Math.max(1,Math.round(n)))-1)
    for(let k=0;k<4;k++)this.a[start+k*4]=code+k
  }
  triangle(a,b,c,hex,tag=0){this.plane(a,b,c,null,hex,[tag,0,0,0])}
  box(x,y,z,w,h,d,hex,angle=0,tag=0){
    if(this.levels){
      // Mark the actual light boxes on the model. The night pass reuses their
      // positions without adding a point light, shadow map or draw per fixture.
      if(tag===6&&y>1.91&&y<10.9&&Math.max(w,d)<3.01&&((hex>>8)&255)>150){
        ;(this.fixtures??=[]).push({x,y:y-Math.min(.16,h*.5),z,type:3})
      }
      const size=w+h+d-Math.min(w,h,d)-Math.max(w,h,d)
      this.level=size<.068?2:size<.186?1:0
    }
    const a=Math.cos(angle),b=Math.sin(angle)
    function corner(i,j,k){
      return [x+.5*(a*i*w+b*k*d),y+.5*j*h,z+.5*(a*k*d-b*i*w)]
    }
    const A=corner(-1,-1,1),B=corner(1,-1,1),C=corner(1,1,1),D=corner(-1,1,1)
    const E=corner(-1,-1,-1),F=corner(1,-1,-1),G=corner(1,1,-1),H=corner(-1,1,-1)
    this.quad(A,B,C,D,hex,tag);this.quad(F,E,H,G,hex,tag)
    this.quad(B,F,G,C,hex,tag);this.quad(E,A,D,H,hex,tag)
    this.quad(D,C,G,H,hex,tag)
    if(y>h*.5+.06)this.quad(E,F,B,A,hex,tag)
    this.level=0
  }
  rod(a,b,r,hex,r2=r,steps=6,tag=0){
    if(this.levels)this.level=Math.max(r,r2)<.056?2:Math.max(r,r2)<.149?1:0
    const axis=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
    const u=new T.Vector3(0,0,1)
    if(Math.abs(axis.z)>.93)u.set(0,1,0)
    u.cross(axis).normalize()
    const v=new T.Vector3().crossVectors(axis,u)
    let p,q
    for(let j=0;j<=steps;j++){
      const k=j*TAU/steps,dx=u.x*Math.cos(k)+v.x*Math.sin(k),dy=u.y*Math.cos(k)+v.y*Math.sin(k),dz=u.z*Math.cos(k)+v.z*Math.sin(k)
      const m=[a[0]+r*dx,a[1]+r*dy,a[2]+r*dz],n=[b[0]+r2*dx,b[1]+r2*dy,b[2]+r2*dz]
      if(j){
        this.quad(p,m,n,q,hex,tag)
        if(r2>.065)this.triangle(b,q,n,hex,tag)
      }
      p=m;q=n
    }
    this.level=0
  }
  pillar(x,z,y,h,r,hex,r2=r,side=8,tag=0){this.rod([x,y,z],[x,y+h,z],r,hex,r2,side,tag)}
  stripe(x,z,u,v,w,y,hex,tag=0){
    const d=Math.hypot(x-u,z-v)
    if(d<.012)return
    const a=(v-z)*.5*w/d,b=(x-u)*.5*w/d
    this.quad([x-a,y,z-b],[u-a,y,v-b],[u+a,y,v+b],[x+a,y,z+b],hex,tag)
  }
  finish(mat,parent,name,shadow=true){
    // Draw progressively smaller features by extending a single index
    // range. All distances share buffers and use one call per building.
    if(this.levels)this.i=this.i.concat(...this.levels)
    if(!this.i.length)return
    const g=new T.BufferGeometry()
    const mesh=new T.Mesh(g,mat)
    positions(g,mesh,this.p,name)
    g.setAttribute('normal',new T.Int8BufferAttribute(this.n,3,true))
    g.setAttribute('color',new T.Uint8BufferAttribute(this.c,3,true))
    if(name==='blocks')g.setAttribute('surface',new T.Uint8BufferAttribute(this.a,4))
    else{
      // Trim and ground shaders use only the material number.
      const tag=new Uint8Array(this.a.length/4)
      for(let i=0;i<tag.length;i++)tag[i]=this.a[i*4]
      g.setAttribute('surface',new T.BufferAttribute(tag,1))
    }
    if(name==='blocks')g.setAttribute('station',new T.Float32BufferAttribute(this.u,1))
    g.setIndex(this.i)
    g.computeBoundingSphere()
    mesh.receiveShadow=true;mesh.castShadow=shadow;mesh.name=name;mesh.matrixAutoUpdate=false
    if(this.fixtures)mesh.userData.fixtures=this.fixtures
    if(this.levels){
      g.computeBoundingBox()
      const base=this.i.length-this.levels[2].length-this.levels[1].length
      mesh.userData.lod=[base,base+this.levels[1].length,this.i.length]
    }
    parent.add(mesh)
    return mesh
  }
}

// Local coordinates for a facade. Local +Z points towards the street.
export function frame(batch,x,z,angle=0,y=0){
  const a=Math.cos(angle),b=Math.sin(angle)
  const at=(u,h,v)=>[x+a*u+b*v,h+y,z+a*v-b*u]
  return {
    at,
    box(u,h,v,w,height,d,hex,tag=0,turn=0){
      batch.box(...at(u,h,v),w,height,d,hex,angle+turn,tag)
    },
    post(u,h,v,r,H,hex,r2=r,n=8,tag=0){
      batch.rod(at(u,h,v),at(u,h+H,v),r,hex,r2,n,tag)
    },
    line(p,q,r,hex,r2=r,n=6,tag=0){batch.rod(at(...p),at(...q),r,hex,r2,n,tag)},
    quad(p,q,r,s,hex,tag=0,rows=0){batch.quad(at(...p),at(...q),at(...r),at(...s),hex,tag,rows)},
    tri(p,q,r,hex,tag=0){batch.triangle(at(...p),at(...q),at(...r),hex,tag)},
    local(u,h,v,turn=0){const [A,H,B]=at(u,h,v);return frame(batch,A,B,angle+turn,H)}
  }
}

