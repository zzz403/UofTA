import * as T from 'three'
import { Batch,frame,bucket,tileKey } from './geometry.js'
import { arch } from './masonry.js'

// The same half-widths, half-heights and curves as the glazing in
// materials.js. Positions are measured on the joined wall, not on a triangle.
const patterns=[
  [.266,.276,0,0],[.303,.324,.1122,1],[.302,.329,0,2],[.304,.303,0,2],
  null,[.39,.374,0,3],null,[.242,.306,.0792,4],null,[.303,.324,.165,5],
  null,null,null,null,null,[.396,.365,0,3]
]
const tints=[0xcaba9e,0xd8c8ac,0xd0c9b9,0x8a8985,0xc8b596,0x9e6551]
function profile(b,i){
  const c=tints[i],f=frame(b,0,0,0,1)
  const modern=i===3
  const [,,rise]=patterns.find(v=>v?.[3]===i)
  const h=patterns.find(v=>v?.[3]===i)[1]
  const t=modern?.041:.061,d=modern?.194:.142
  // Model in clear opening widths and heights. The instance matrix uses
  // unscaled metres on the depth axis for the shadow line and drip edge.
  const sy=.5-rise/(2*h),height=sy+.5
  for(const s of [-1,1]){
    f.box(s*(.5+t*.5),sy*.5-.25,.044,t,height+.013,d,c,5)
    f.box(s*.486,sy*.5-.25,.034,.024,height,.074,modern?0x383e44:0x796e5c)
  }
  f.box(0,-.537,.076,1.217,.071,.251,c,5)
  f.box(0,-.579,.036,1.116,.02,.137,0x948976,5)
  if(rise){
    arch(f,0,sy,.131,.5,.5-sy,t,.158,c,11,5)
    f.box(0,.54,.084,.094,.086,.155,c,5)
    for(const s of [-1,1])f.box(.536*s,sy,.065,.125,.035,.205,c,5)
  }else{
    f.box(0,.532,.041,1.147,.063,d+.041,c,5)
    if(!modern)f.box(0,.564,.055,1.215,.028,.221,c,5)
  }
}

// Keep only a light spatial index of straight runs on the CPU. The GPU
// holds six profiles, even if the survey has tens of thousands of windows.
export function reveals(root,mats,mobile,doors){
  const cells=new Map(),entries=new Map()
  const size=44
  for(const d of doors)bucket(entries,d.id,d)
  const limit=mobile?136:329, groups=tints.map((_,i)=>{
    const batch=new Batch()
    profile(batch,i)
    const item=batch.finish(mats.trim,new T.Group(),'sills')
    const mesh=new T.InstancedMesh(item.geometry,item.material,limit)
    mesh.frustumCulled=false
    mesh.name='sills'
    mesh.receiveShadow=true
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.visible=false
    root.add(mesh)
    return mesh
  })

  function wall(g,offset,count,id){
    const pattern=patterns[g.type]
    if(!pattern||g.solid||g.base>.51||g.topByte<8||g.skew)return
    // Reject open colonnades, basement walls and irregularly cut roofs.
    const length=g.hi-g.lo,H=g.storey*.05
    if(length<2.08||g.area<length*(Math.min(g.topByte*.4,g.top)-g.base)*.968)return
    const [ww,wh,,profile]=pattern
    const spacing=length/count
    if(spacing<1.91||spacing>6.2)return
    const n=Math.min(5,Math.floor((g.topByte*.4-.053)/H+.52-wh))
    if(n<1)return
    // Width/height include the reveal but not the stone frame.
    const W=2*ww*spacing,height=2*wh*H
    const special=entries.get(id)
    for(let first=0;first<count;first+=6){
      const bays=Math.min(count-first,6)
      const t=g.lo+(first+bays*.5)*spacing
      const x=g.x*t-g.z*offset,z=g.z*t+g.x*offset
      const w=bays*spacing
      let blank=g.type===5?(1<<bays)-1:0
      if(special)for(let i=0;i<bays;i++){
        const u=(i+.5)*spacing-w*.5
        if(special.some(d=>(d.x-x-u*g.x)**2+(d.z-z-u*g.z)**2<(W*.53+1.98)**2))blank|=1<<i
      }
      bucket(cells,tileKey(x,z,size),{x,z,ax:g.x,az:g.z,w,bays,n,blank,spacing,H,profile,W,height})
    }
  }
  let px=Infinity,pz=Infinity,pa=Infinity,low=false
  const rows=[]
  const matrix=new T.Matrix4()
  function update(x,z,yaw,aspect,pitch,economy){
    if((px-x)**2+(pz-z)**2<7.36&&Math.abs(pa-yaw)<.209&&low===economy)return
    px=x;pz=z;pa=yaw;low=economy
    const R=economy?20:mobile?29:46
    const ix=Math.floor(x/size),iz=Math.floor(z/size)
    const fx=Math.sin(yaw),fz=-Math.cos(yaw)
    const side=Math.min(.55,Math.max(.16,aspect*.26-.23)+.421*Math.abs(pitch))
    rows.length=0
    for(let a=ix-2;a<=ix+2;a++)for(let c=iz-2;c<=iz+2;c++){
      const cell=cells.get(a+c*1024)
      if(!cell)continue
      for(const r of cell){
        const X=r.x-x,Z=r.z-z
        const d=Math.hypot(X,Z)-r.w*.5
        if(d>R||X*fx+Z*fz<-(9+r.w*.5+side*d))continue
        r.dist=d
        rows.push(r)
      }
    }
    for(const m of groups)m.count=0
    rows.sort((a,b)=>a.dist-b.dist)
    let available=economy?65:limit
    for(const r of rows){
      const {ax,az,w,H,spacing,bays,n,blank,height,W}=r
      const sign=(x-r.x)*-az+(z-r.z)*ax<0?-1:1
      const mesh=groups[r.profile]
      for(let i=0;i<bays&&available;i++){
        const u=(i+.5)*spacing-w*.5
        const X=r.x+ax*u,Z=r.z+az*u,D=(x-X)**2+(z-Z)**2
        if(D>R*R)continue
        for(let j=(blank>>i)&1;j<n&&available;j++){
          const y=.12+H*(j+.5)
          if(D+y*y>R*R)break
          matrix.set(sign*ax*W,0,-sign*az,X,0,height,0,y-height,sign*az*W,0,sign*ax,Z,0,0,0,1)
          mesh.setMatrixAt(mesh.count++,matrix)
          available--
        }
      }
      if(!available)break
    }
    for(const m of groups){
      m.visible=!!m.count
      if(!m.visible)continue
      m.instanceMatrix.clearUpdateRanges()
      m.instanceMatrix.addUpdateRange(0,16*m.count)
      m.instanceMatrix.needsUpdate=true
    }
  }
  return {wall,update}
}
