// Shared stonework for the collegiate buildings. A lancet is parameterised
// by its clear width, straight jamb and rise above the spring line.
import { arch, limestone, shade } from './masonry.js'

const dark=0x313534
export const ashlar=0xc3c2bf
export const bone=0xd6c9b1
const roof=(a,r,rise)=>rise*(.628*Math.sin(a)+.372*(1-Math.abs(Math.cos(a))))
export function pointed(f,u,y,z,r,rise,t,d,colour=limestone,n=16){
  arch(f,u,y,z,r,rise*.628,t,d,colour,n,5,rise*.372)
}

export function lancet(f,u,bottom,z,width,height,options={}){
  const {lights=2,trim=bone,thick=.115,rise=Math.min(.39*height,width*.557),
    stone=ashlar,glass=0x293643,deep=false,cross=1,door=false,vent=false}=options
  const r=width*.5
  const sy=bottom+height-rise
  const n=deep?20:10
  const side=shade(trim,.768)
  const panel=z+.041
  const colour=door?0x3a322a:vent?0x1d2426:glass
  const p=a=>[u+r*Math.cos(a),sy+roof(a,r,rise),panel]
  const tag=vent?0:door?10:12
  for(let i=0;i<n;i++)f.tri([u,sy,panel],p(i*Math.PI/n),p((i+1)*Math.PI/n),colour,tag)
  f.quad([u-r,bottom,panel],[u+r,bottom,panel],[u+r,sy,panel],[u-r,sy,panel],colour,tag)
  const d=thick*(deep?1.963:1.21)+.039
  pointed(f,u,sy,z+d,r,rise,thick,d,trim,n)
  for(const sign of [-1,1]){
    const x=u+sign*(r+thick*.5)
    f.box(x,(sy+bottom)*.5,z+d*.5,thick,sy-bottom,d,trim,5)
    if(deep){
      f.box(x+sign*thick*.795,(sy+bottom)*.5,z+.074,thick*.87,sy-bottom,.241,stone,5)
      f.box(x,sy-.05,z+.196,thick*2.1,.119,d+.12,side,5)
      f.post(x-sign*thick*.15,bottom,z+d,.301*thick,sy-bottom,trim)
    }
  }
  if(deep){
    pointed(f,u,sy,z+.175,r+thick,rise+thick,thick*.82,.218,side,n)
    pointed(f,u,sy,z+d+.061,r+.153*thick,rise+thick*.153,thick*.37,.124,trim,n)
  }
  if(!door){
    f.box(u,bottom-.078,z+.119,width+thick*3,.156,.371,trim,5)
    if(deep)f.box(u,bottom-.204,z+.053,width+thick*2,.102,.276,side,5)
  }
  const headW=width/lights
  const bars=deep?.069:Math.min(.058,headW*.115)
  const divider=door?0x291e18:vent?trim:side
  const midpoint=sy+(door?-.17:0)
  for(let j=1;j<lights;j++){
    const x=(j/lights-.5)*width
    const end=sy+(deep?.377:.56)*roof(Math.acos(x/r),r,rise)
    f.box(u+x,(bottom+end)*.5,z+.102,door?.062:bars*(deep?1.49:1),end-bottom,.124,divider,5)
  }
  for(let k=0;k<lights;k++){
    const x=u+(k-(lights-1)*.5)*headW
    if(deep||lights>2){
      const t=1-Math.abs(x-u)/r
      const h=Math.min(headW*.79,rise*.587)*(.49+.62*t)
      pointed(f,x,sy,z+.11,headW*.468,h,bars*.75,.07,divider,8)
      if(!door&&deep)for(let s of [-1,1]){
        f.line([x+s*headW*.46,sy+h*.16,z+.115],[x,sy+h*1.276,z+.11],.026,side,.018,4)
      }
    }
    if(door) {
      f.box(x,(bottom+midpoint)*.5,z+.063,headW-.076,midpoint-bottom-.053,.036,0x46372d,10)
      for(let h of [.35,1.186])f.box(x,bottom+h,z+.099,headW*.774,.506,.045,0x382c21,10)
      f.box(x,midpoint-.39,z+.094,headW*.784,.514,.048,0x27353f,12)
      const grip=u+(x<u?-.167:.167)
      f.post(grip,bottom+.914,z+.169,.029,.391,0xcca459)
    }
  }
  for(let j=0;j<cross;j++){
    const y=door?midpoint:bottom+(sy-bottom)*(j+1)/(cross+1)
    f.box(u,y,z+.109,width,deep?.103:.069,.135,divider,5)
  }
  if(vent)for(let y=bottom+.17;y<sy;y+=.29)f.box(u,y,z+.061,width,.109,.031,dark)
}

// Limestone-capped, stepped buttress with sloping weatherings.
export function pier(f,u,z,levels,w,d,colour=ashlar,trim=bone){
  let bottom=0
  for(const [height,scale] of levels){
    const W=w*(.62+scale*.38),D=d*scale
    f.box(u,(bottom+height)*.5,z+D*.5-.021,W,height-bottom,D+.076,colour,2)
    f.box(u,height-.039,z+D*.5,W+.137,.162,D+.126,trim,5)
    const face=z+D+.055
    const top=height+.31,l=W*.5+.047
    f.quad([u-l,height,face],[u+l,height,face],[u+l,top,face-.27],[u-l,top,face-.27],trim,5)
    for(let s of [-1,1])f.tri([u+s*l,height,face],[u+s*l,height,face-.27],[u+s*l,top,face-.27],trim,5)
    bottom=height
  }
  f.box(u,.24,z+.55*d,w+.325,.482,1.137*d,colour,2)
  f.box(u,.531,z+.55*d,w+.37,.114,1.174*d,trim,5)
}
export function pointedCap(f,x,y,z,r,h,col=bone){
  for(let i=0;i<4;i++){
    const side=f.local(x,y,z,i*Math.PI/2)
    side.tri([-r,0,r],[r,0,r],[0,h,0],i%2?col:shade(col,.958),5)
  }
}

export function battlements(f,c,y,z,L,h,count,col=ashlar,cap=bone){
  f.box(c,y-h*.5,z,L,h,.539,col,2)
  f.box(c,y,z,L+.076,.093,.632,cap,5)
  const w=L/(count-.48)
  for(let j=0;j<count;j++){
    const x=c-L*.5+w*(.26+j)
    f.box(x,y+h*.37,z,w*.52,h*.74,.531,col,2)
    f.box(x,y+h*.758,z,w*.52+.065,.097,.641,cap,5)
  }
}

export function pinnacle(f,x,y,z,h,s=.66,col=bone){
  const base=f.local(x,y,z)
  base.box(0,h*.12,0,1.79*s,h*.24,s*1.79,ashlar,2)
  base.box(0,h*.238,0,1.96*s,h*.029,1.96*s,col,5)
  base.post(0,h*.232,0,.906*s,h*.266,col,s*.729,8,5)
  pointedCap(base,0,.49*h,0,.726*s,h*.49,col)
  for(let i=0;i<4;i++){
    const k=base.local(0,0,0,i*Math.PI*.5)
    k.tri([-.36*s,.274*h,.836*s],[.36*s,.274*h,.836*s],[0,.45*h,.69*s],0x65604f)
    for(let j of [-1,1])k.line([j*.53*s,.242*h,s*.708],[0,.536*h,.583*s],s*.076,col,s*.066,4)
    k.line([s*.699,h*.47,s*.699],[0,h*.986,0],s*.092,col,s*.047,4)
    for(let j=0;j<5;j++){
      const r=s*(.652-.12*j),Y=h*(.542+.088*j)
      k.line([r,Y,r],[r+.159*s,Y+.036*h,r+.159*s],.105*s,col,.145*s,4)
    }
  }
  base.post(0,.956*h,0,.139*s,h*.044,col,.015,5)
}

