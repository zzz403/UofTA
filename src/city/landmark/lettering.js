import * as T from 'three'

// Draw the wayfinding once. Repeated pillar IDs, green stall markings,
// lanterns and exit signs share atlas rectangles, including on mobile.
export const navy='#102e55', ivory='#e8e8e3', mint='#69dfbb'
export function line(c,text,x,y,size,colour=ivory,max=Infinity,font='bold Arial'){
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle=colour
  c.font=(font.startsWith('bold ')?'bold ':'')+size+'px '+font.replace('bold ','')
  if(Number.isFinite(max))c.fillText(text,x,y,max)
  else c.fillText(text,x,y)
}
export function lettering(parent,name){
  const regions=new Map(),pos=[],tiles=[],indices=[]
  function print(c,{x,y,w,h,draw,opts},width,height){
    c.save()
    c.translate(x+1,y+1);c.beginPath();c.rect(0,0,w,h);c.clip()
    if(opts.bg!==null){
      c.fillStyle=opts.bg||navy
      c.fillRect(0,0,w,h)
    }
    if(typeof draw==='function')draw(c,w,h)
    else line(c,draw,w*.5,h*.535,h*(opts.size||.66),opts.colour,w*.92,opts.font)
    c.restore()
    const u=(x+1.5)/width,v=1-(y+h+.5)/height,s=(x+w+.5)/width,t=1-(y+1.5)/height
    return [u,v,s,v,s,t,u,t]
  }
  function quad(points,key,w,h,draw,opts){
    const i=pos.length/3
    for(const p of points)pos.push(...p)
    if(!regions.has(key)){
      const res=opts.res||Math.round(Math.min(512,Math.max(80,w/h*76)))
      regions.set(key,{w:res,h:Math.max(20,Math.round(res*h/w)),draw,opts})
    }
    tiles.push(regions.get(key))
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function sign(f,x,y,z,w,h,text,opts={}){
    const g=f.local(x,y,z,opts.angle||0),a=w/2,b=h/2
    quad([g.at(-a,-b,0),g.at(a,-b,0),g.at(a,b,0),g.at(-a,b,0)],
      opts.id||text,w,h,opts.paint||text,opts)
  }
  function flat(f,x,y,z,w,h,key,draw,angle=0){
    const g=f.local(x,y,z,angle),a=w/2,b=h/2
    quad([g.at(-a,0,b),g.at(a,0,b),g.at(a,0,-b),g.at(-a,0,-b)],key,w,h,draw,
      {res:192,bg:null})
  }
  function finish(){
    if(!indices.length)return
    // Pack tall exhibit panels before thin strips. This avoids wasting a
    // full panel-height row each time an overhead sign precedes a poster.
    const width=2048,canvas=document.createElement('canvas')
    let x=0,y=0,tall=0
    for(const r of [...regions.values()].sort((a,b)=>b.h-a.h||b.w-a.w)){
      if(x+r.w+3>width){x=0;y+=tall+4;tall=0}
      r.x=x;r.y=y
      x+=r.w+4;tall=Math.max(tall,r.h)
    }
    canvas.width=width;canvas.height=y+tall+4
    const c=canvas.getContext('2d')
    for(const r of regions.values())r.uv=print(c,r,width,canvas.height)
    const uv=tiles.flatMap(r=>r.uv)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=8
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    const mat=new T.MeshBasicMaterial({map,alphaTest:.3,polygonOffset:true,polygonOffsetFactor:-1,
      polygonOffsetUnits:-1,transparent:false})
    const m=new T.Mesh(geo,mat)
    m.name=name
    parent.add(m)
    return m
  }
  return {sign,flat,finish}
}

export function accessible(c,w,h){
  c.fillStyle='#2868a6';c.fillRect(0,0,w,h)
  c.lineWidth=w*.045;c.strokeStyle=ivory;c.strokeRect(4,4,w-8,h-8)
  c.lineWidth=w*.065
  c.lineCap='round'
  c.beginPath();c.arc(.405*w,.622*h,.214*w,-.49,4.29);c.stroke()
  c.beginPath();c.arc(.35*w,.216*h,.072*w,0,Math.PI*2);c.fillStyle=ivory;c.fill()
  c.beginPath();c.moveTo(.36*w,.34*h);c.lineTo(.385*w,.568*h)
  c.lineTo(.63*w,.568*h);c.lineTo(.72*w,.78*h);c.lineTo(.806*w,.747*h)
  c.moveTo(.376*w,.433*h);c.lineTo(.572*w,.433*h);c.stroke()
}
export function electric(c,w,h){
  c.fillStyle='#619661';c.fillRect(0,0,w,h)
  c.lineWidth=w*.048;c.strokeStyle=ivory;c.strokeRect(4,4,w-8,h-8)
  c.fillStyle=ivory
  c.fillRect(w*.21,h*.58,w*.57,h*.153)
  c.fillRect(w*.25,h*.72,w*.084,h*.08);c.fillRect(w*.667,h*.72,w*.084,h*.08)
  c.beginPath()
  c.moveTo(w*.237,h*.58);c.lineTo(w*.314,h*.418);c.lineTo(w*.676,h*.418);c.lineTo(w*.758,h*.58);c.stroke()
  c.lineWidth=w*.037
  c.beginPath();c.moveTo(w*.498,h*.43);c.lineTo(w*.498,h*.245)
  c.moveTo(w*.427,h*.205);c.lineTo(w*.427,h*.296);c.lineTo(w*.568,h*.296);c.lineTo(w*.568,h*.205);c.stroke()
  c.fillRect(w*.4,h*.254,w*.2,h*.068)
  c.fillStyle='#619661'
  for(const x of [.292,.707]){
    c.beginPath();c.arc(x*w,.648*h,.036*w,0,Math.PI*2);c.fill()
  }
}
