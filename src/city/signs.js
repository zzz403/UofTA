import * as T from 'three'
import {tileKey,bucket} from './geometry.js'

// Every sign uses a two-colour palette. Keep one byte of antialiased glyph
// coverage per texel, with the palette index on the quad. Only a single
// strip is rasterised at a time. This also keeps context restoration working
// without retaining several large live HTMLCanvasElements.
const side=2048,cols=5,rows=21,W=Math.floor(side/cols),H=Math.floor(side/rows)
const capacity=rows*cols
const styles={campus:0,street:1,transit:2,stone:3,letters:4,foil:5}
const keyOf=(title,style)=>style+'|'+title

function write(pen,x,title,style){
  const w=W-4,h=H-4
  pen.save()
  pen.translate(x+2,2)
  pen.fillStyle='#fff'
  pen.textBaseline='middle'
  pen.textAlign='center'
  let crop=0
  if(style==='street'){
    const street=title.replace(/ Street\b/,' St').replace(/ Avenue\b/,' Ave')
      .replace(/ Road\b/,' Rd').replace(/ Crescent\b/,' Cres')
      .replace(/ West\b/,' W').replace(/ East\b/,' E')
    pen.strokeStyle='#ebebeb'
    pen.lineWidth=2
    pen.strokeRect(4,4,w-8,h-8)
    pen.font='600 49px Arial'
    pen.fillText(street,w*.5,h*.54,w-32)
  }else if(style==='foil'||style==='letters'||style==='stone'||style==='transit'){
    pen.font=style==='foil'?'500 49px Arial':style==='letters'?'800 65px "Outfit",Arial,sans-serif':style==='stone'?'600 55px "Outfit",Arial,sans-serif':'700 53px "Outfit",Arial,sans-serif'
    const line=style==='stone'||style==='letters'?title.toUpperCase():title
    // Give short numbers the same optical margins as the longer words.
    // A fixed 4.35:1 UV on a square plaque used to compress each digit.
    crop=Math.max(0,(w-Math.ceil(pen.measureText(line).width)-36)*.5)
    pen.fillText(line,w*.5,h*.54,w-(style==='stone'?44:32))
  }else{
    pen.textAlign='left'
    pen.font='600 17px "Outfit",sans-serif'
    pen.fillText('UNIVERSITY OF TORONTO',16,18,w-32)
    pen.fillStyle='#797979'
    pen.fillRect(16,32,w-32,1.5)
    pen.fillStyle='#fff'
    pen.font='600 38px "Outfit",sans-serif'
    pen.fillText(title,15,62,w-30)
  }
  pen.restore()
  return crop
}

function material(mask,height){
  const map=new T.DataTexture(mask,side,height,T.RedFormat,T.UnsignedByteType)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  const mat=new T.MeshLambertMaterial({map,emissive:0x505050})
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec2 labelAnchor; attribute float palette; varying vec3 paper, ink; varying float letters;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      if(length(cameraPosition.xz-labelAnchor)>61.) gl_Position=vec4(0.,0.,2.,1.);
      letters=step(3.5,palette);
      ink=vec3(252.,250.,244.)/255.;
      if(palette<.5) paper=vec3(16.,45.,82.)/255.;
      else if(palette<1.5) paper=vec3(22.,85.,138.)/255.;
      else if(palette<2.5) paper=vec3(160.,29.,45.)/255.;
      else {
        paper=vec3(198.,182.,156.)/255.;
        ink=vec3(83.,69.,54.)/255.;
        if(letters>.5){ink=vec3(.157,.145,.136);paper=vec3(.308,.294,.276);}
        if(palette>4.5){ink=vec3(.99,.94,.82);paper=vec3(.45,.372,.292);}
      }
    `)
    s.fragmentShader='varying vec3 paper, ink; varying float letters;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      float coverage=texture2D(map,vMapUv).r;
      if(letters>.5){
        // Cast letters are mounted directly on the wall. For distant
        // mip levels fade the threshold to keep the thin strokes.
        float reduction=smoothstep(.002,.029,fwidth(vMapUv.x));
        if(coverage<.46-.25*reduction)discard;
      }
      vec3 printColour=sRGBTransferEOTF(vec4(mix(paper,ink,coverage),1.)).rgb;
      diffuseColor.rgb*=printColour;
      totalEmissiveRadiance*=printColour;
    `)
  }
  return mat
}

function raster(entries){
  const canvas=document.createElement('canvas')
  canvas.width=side
  canvas.height=H
  const pen=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const pages=[]
  for(let first=0;first<entries.length;first+=capacity){
    const count=Math.min(capacity,entries.length-first)
    const lines=Math.ceil(count/cols)
    const height=lines*H
    const mask=new Uint8Array(side*height)
    for(let row=0;row<lines;row++){
      pen.fillStyle='#000'
      pen.fillRect(0,0,side,H)
      for(let col=0;col<cols&&row*cols+col<count;col++){
        const item=entries[first+row*cols+col]
        item.crop=write(pen,col*W,item.title,item.style)
        item.x=col*W+2
        item.y=row*H+2
      }
      const {data}=pen.getImageData(0,0,side,H)
      for(let k=0,t=row*side*H;k<data.length;k+=4,t++)mask[t]=data[k]
    }
    pages.push({height,mat:material(mask,height)})
  }
  canvas.width=canvas.height=1
  return pages
}

export function signs(){
  const inks=new Map(),tiles=new Map()
  function add(f,u,y,v,w,h,title,style='campus',both=false){
    const key=keyOf(title,style)
    if(!inks.has(key))inks.set(key,{title,style,page:Math.floor(inks.size/capacity)})
    const item=inks.get(key)
    const at=f.at(u,y,v),id=tileKey(at[0],at[2],182)
    for(const s of both?[1,-1]:[1]){
      const board=f.local(u,y,v,s===1?0:Math.PI),z=both?.033:0
      bucket(tiles,id+item.page*1000000,{
        item,ratio:w/h,anchor:[at[0],at[2]],points:[
          board.at(-w/2,-h/2,z),board.at(w/2,-h/2,z),
          board.at(w/2,h/2,z),board.at(-w/2,h/2,z)
        ]
      })
    }
  }
  function finish(parent){
    const pages=raster([...inks.values()])
    for(const group of tiles.values()){
      const {height,mat}=pages[group[0].item.page]
      const p=[],t=[],anchors=[],idx=[],palette=[]
      for(const face of group){
        const {x,y,crop,style}=face.item,k=p.length/3
        const inset=Math.min(crop,Math.max(0,(W-4-(H-4)*face.ratio)*.5))
        // DataTexture rows start at v=0. Canvas rows start at the top.
        const u=(x+inset)/side,v=(x+W-4-inset)/side,a=y/height,b=(y+H-4)/height
        t.push(u,b,v,b,v,a,u,a)
        for(const q of face.points){
          p.push(...q)
          anchors.push(...face.anchor)
          palette.push(styles[style]??0)
        }
        idx.push(k,k+1,k+2,k,k+2,k+3)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('labelAnchor',new T.Float32BufferAttribute(anchors,2))
      geo.setAttribute('palette',new T.Uint8BufferAttribute(palette,1))
      geo.setAttribute('uv',new T.Float32BufferAttribute(t,2))
      geo.setIndex(idx)
      geo.computeBoundingSphere()
      geo.computeVertexNormals()
      const sign=new T.Mesh(geo,mat)
      sign.name='signs'
      sign.receiveShadow=true
      sign.layers.set(1)
      sign.matrixAutoUpdate=false
      parent.add(sign)
    }
    inks.clear()
    tiles.clear()
  }
  return {add,finish}
}
