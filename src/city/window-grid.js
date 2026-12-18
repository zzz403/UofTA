// Organise triangulated walls into straight runs. Origin, direction and height
// are shared across adjacent triangles and across hidden diagonals. In the
// survey many walls are split at landings, roof changes or an entrance arch.
export function windowGrid(batch,register,id){
  const nodes=new Map()
  const pieces=[]
  const parent=g=>{
    while(g.leader!==g){
      g.leader=g.leader.leader
      g=g.leader
    }
    return g
  }
  function wall(base,count,ax,az,type) {
    let group
    const p=batch.p,links=[]
    for(let i=base;i<base+count;i++){
      const k=Math.round(p[i*3]*100)*262144+Math.round(p[i*3+2]*100)
      if(links.includes(k))continue
      links.push(k)
      const list=nodes.get(k)
      if(!list)continue
      for(const part of list){
        const g=parent(part)
        if(g.type!==type||Math.abs(g.x*az-g.z*ax)>.027)continue
        if(group&&group!==g)g.leader=group
        else group=g
      }
    }
    if(!group){
      group={x:ax,z:az,type,lo:Infinity,hi:-Infinity,low:-Infinity,high:-Infinity,top:0,base:Infinity}
      group.leader=group
    }
    for(const k of links){
      let list=nodes.get(k)
      if(!list)nodes.set(k,list=[])
      if(!list.includes(group))list.push(group)
    }
    pieces.push({base,count,group})
  }
  function finish(){
    const {p,u,a}=batch
    for(const item of pieces){
      const g=item.group=parent(item.group)
      if(register){
        const a=3*item.base
        const project=i=>p[i]*g.x+p[i+2]*g.z
        const ax=project(a),ay=p[a+1]
        g.area??=0
        if(Math.abs(batch.n[a+1])>1)g.skew=true
        for(let i=a+3;i<a+(item.count-1)*3;i+=3)
          g.area+=.5*Math.abs((project(i)-ax)*(p[i+4]-ay)-(project(i+3)-ax)*(p[i+1]-ay))
      }
      for(let i=item.base;i<item.base+item.count;i++){
        const k=i*3,t=p[k]*g.x+p[k+2]*g.z,y=p[k+1]
        u[i]=t
        if(t<g.lo-.09)g.low=y
        if(t<=g.lo+.09)g.low=Math.max(g.low,y)
        if(t>g.hi+.09)g.high=y
        if(t>=g.hi-.09)g.high=Math.max(g.high,y)
        g.lo=Math.min(t,g.lo)
        g.hi=Math.max(t,g.hi)
        g.top=Math.max(g.top,y)
        g.base=Math.min(g.base,y)
      }
    }
    for(const {base,count,group:g} of pieces){
      if(g.factor===undefined){
        const w=g.hi-g.lo,span=a[base*4+3]*.04
        const courses=a[base*4+2]*.05
        const curtain=g.type===6||g.type===11||g.type===13
        const edge=Math.min(g.low,g.high)
        // Stop glazing at the eaves of a gable. A detached masonry strip
        // need not carry a window simply because the block has many floors.
        const eave=!curtain&&edge>g.base+2.318&&g.top-edge>1.457?edge:g.top
        const clear=eave-g.base
        g.solid=w<Math.min(1.779,span*.54)||clear<Math.min(2.18,courses*.51)
        g.factor=span*Math.max(1,Math.round(w/span))/Math.max(.01,w)
        g.topByte=Math.min(255,Math.round(eave*2.5))
        const adjusted=(eave-.12)/Math.max(1,Math.round((eave-.12)/courses))
        g.storey=Math.round((Math.abs(adjusted/courses-1)<.126?adjusted:courses)*20)
        register?.(g,p[3*base+2]*g.x-p[3*base]*g.z,Math.max(1,Math.round(w/span)),id)
      }
      for(let i=base;i<base+count;i++){
        u[i]=(u[i]-g.lo)*g.factor
        const offset=i*4
        a[offset+1]=g.topByte
        a[offset+2]=g.storey
        if(g.solid)a[offset+3]=0
      }
    }
  }
  return {wall,finish}
}
