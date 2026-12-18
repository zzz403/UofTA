import * as T from 'three'
import {price} from './lunch.js'

// Hand-drawn, in-world graphics. All of the labels, the menu, the rear
// advertisement and the illuminated OPEN sign share a single texture.
export function livery(root){
 const atlas=document.createElement('canvas')
 atlas.width=1024;atlas.height=768
 const c=atlas.getContext('2d')
 const cream='#fff3cd',orange='#f3612c',night='#082b28',green='#00674d',gold='#ffcb47'
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function text(s,x,y,size,col,width=960,display=false){
  c.fillStyle=col;c.textAlign='center'
  c.font=display?size+'px Anton, Impact, sans-serif':'800 '+size+'px Outfit, sans-serif'
  c.fillText(s,x,y,width)
 }
 function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function burst(x,y,r,colour){
   c.save();c.translate(x,y);c.fillStyle=colour;c.beginPath()
   for(let j=0;j<28;j++){
     const a=j*Math.PI/14,b=r*(j%2?.72:1)
     c.lineTo(b*Math.cos(a),b*Math.sin(a))
   }
   c.closePath();c.fill();c.restore()
 }
 function wrap(x,y,k){
   c.save();c.translate(x,y);c.rotate(.39);c.scale(k,k)
   disc(0,-37,39,night)
   disc(0,-37,35,'#d98740')
   for(let j=0;j<8;j++){
    disc(27*Math.cos(j*1.3),-49+18*Math.sin(j*1.3),11,j%3?'#6db446':orange)
    rect(-19+j*4,-67+(j%3)*9,6,32,j%2?'#fff7cc':'#cf4266')
   }
   c.beginPath();c.moveTo(-39,-42);c.lineTo(37,-29);c.lineTo(24,68);c.lineTo(-21,68);c.closePath();c.fillStyle=night;c.fill()
   c.beginPath();c.moveTo(-36,-39);c.lineTo(34,-27);c.lineTo(21,64);c.lineTo(-18,64);c.closePath();c.fillStyle=cream;c.fill()
   for(let j=0;j<3;j++)rect(-24,-23+j*9,27-j*3,4,'#c17b39')
   rect(-26,14,54,30,green)
   text('BA',1,38,25,cream)
   c.restore()
 }
 rect(0,0,1024,768,green)
 rect(0,0,1024,172,night)
 rect(2,4,1020,164,gold)
 rect(5,7,1014,158,green)
 burst(91,87,70,gold)
 disc(91,87,44,orange);wrap(91,88,.67)
 burst(931,87,65,orange)
 disc(931,87,44,night)
 text('BA',931,109,52,cream,74,true)
 c.save();c.transform(1,0,-.094,1,10,0)
 text('SHAWARMA',520,146,147,night,707,true)
 text('SHAWARMA',514,139,147,cream,710,true)
 c.restore()
 // A larger illustration on the traffic side, visible from the opposite walk.
 rect(0,178,716,358,cream)
 rect(6,184,704,346,green)
 for(let i=0;i<14;i++){
   c.save();c.translate(169,354);c.rotate(i*Math.PI/7)
   rect(0,-12,151,24,'#13795c');c.restore()
 }
 burst(169,354,133,gold);disc(169,354,89,orange);wrap(169,359,1.34)
 text('BA WRAP CO.',493,253,38,cream,343)
 text('SHAWARMA',493,361,94,gold,372,true)
 text('OFF THE SPIT',493,424,42,cream,315,true)
 text('ST. GEORGE   ✦   TORONTO',493,480,21,cream,363)
 // Separate chalkboard panel beside the hatch.
 rect(721,178,303,412,gold);rect(728,185,289,398,night)
 text('WRAPS',872,265,65,cream,251,true)
 text('GRILLED CHICKEN',872,301,23,gold,245)
 rect(749,318,245,3,cream)
 text('01   GARLIC',872,366,36,cream,227)
 text('02    SPICY',872,419,36,orange,225)
 rect(749,439,245,3,cream)
 burst(805,510,54,gold);text(String(price),805,533,53,night,60,true)
 text('MEAL',922,503,31,cream,106);text('TICKETS',922,538,29,cream,115)
 rect(0,542,714,115,cream)
 text('CHICKEN  ✦  GARLIC  ✦  HOT SAUCE',357,616,41,night,673)
 rect(0,666,717,98,night)
 text('BA     W R A P     C O .',358,735,59,gold,673)
 rect(721,596,303,172,night)
 rect(730,606,284,149,'#ff9777');rect(738,615,268,131,night)
 c.shadowBlur=13;c.shadowColor='#fb7222'
 text('OPEN',872,723,94,'#ffc48c',226,true)
 const tex=new T.CanvasTexture(atlas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const verts=[],uv=[],idx=[]
 function sign(x,y,z,w,h,a,U,V,W,H){
  const first=verts.length/3
  for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
   verts.push(x+w*(j-.5)*Math.cos(a),y+h*(k-.5),z-w*(j-.5)*Math.sin(a))
   uv.push((U+2+j*(W-4))/1024,1-(V+2+(1-k)*(H-4))/768)
  }
  idx.push(first,first+1,first+2,first,first+2,first+3)
 }
 const west=-Math.PI/2
 sign(-1.12,2.669,-.689,4.81,.682,west,0,0,1024,172)
 sign(-1.129,1.628,-2.744,.806,1.128,west,721,178,303,412)
 sign(-1.125,.806,-.328,2.696,.363,west,0,542,714,115)
 sign(-1.116,1.89,1.219,.548,.302,west,721,596,303,172)
 sign(1.091,1.71,-.71,4.586,2.128,-west,0,178,716,358)
 sign(0,1.84,-3.269,1.81,.98,Math.PI,0,178,716,358)
 sign(0,2.469,3.047,1.934,.301,0,0,666,717,98)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const art=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 root.add(art);art.name='BA Wrap Co. • hand-painted fascia'
 return art
}
