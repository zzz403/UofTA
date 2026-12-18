// Reusable details. In a facade frame, u runs horizontally, y vertically,
// and v is positive towards the visitor.
import { jambs,sorbara,stepsRun,sorbaraHeight } from './gates.js'
const TAU=Math.PI*2
export const limestone=0xd8c7ac
export const bronze=0x3e4541
export const slate=0x566266
export const copper=0x608e81

export function surround(f,u,y,v,w,h,t,d,colour=limestone,tag=5){
  for(const s of [-1,1]){
    f.box(u+s*(w+t)/2,y,v,t,h,d,colour,tag)
    f.box(u,y+s*(h+t)/2,v,w+2*t,t,d,colour,tag)
  }
}

// Segmented arch with individual voussoirs and an inner return into the jamb.
export function arch(f,u,spring,v,r,rise,thick,depth,colour=limestone,count=19,tag=5,peak=0){
  const at=(a,t,z)=>[u+(r+t)*Math.cos(a),spring+(rise+t)*Math.sin(a)+peak*(1-Math.abs(Math.cos(a))),z]
  const tones=[colour,colour,shade(colour,.94),colour,shade(colour,.91),shade(colour,1.036)]
  for(let i=0;i<count;i++){
    const a=Math.PI*i/count,b=Math.PI*(i+1)/count, gap=Math.min(.009,.006/r)
    const v1=v+(i*433%5)*.002
    const col=tones[i%tones.length]
    const t=thick*(i===(count-1)/2?1.158:1)
    f.quad(at(a,0,v1),at(a,t,v1),at(b,t,v1),at(b,0,v1),col,tag)
    f.quad(at(a,0,v-depth),at(a,0,v1),at(b,0,v1),at(b,0,v-depth),shade(col,.79),tag)
    f.quad(at(b,t,v-depth),at(b,t,v1),at(a,t,v1),at(a,t,v-depth),col,tag)
    if(thick>.1)f.quad(at(a,0,v1+.004),at(a,t,v1+.004),at(a+gap,t,v1+.004),at(a+gap,0,v1+.004),0x706252)
  }
}
export function shade(hex,multiplier){
  const ch=offset=>Math.min(255,Math.round(((hex>>offset)&255)*multiplier))
  return ch(16)*65536+ch(8)*256+ch(0)
}

// Projecting sash windows cast their own shadows on the brick. Slim bars are
// strips on the glazing, so an entire residence can share one draw call.
export function sash(f,u,y,v,w,h,{trim=0xede1ce,frame=0x5e6768,vertical=2,horizontal=3,glass=0x32434d,sill=true}={}){
  const W=w*.5,H=h*.5,t=Math.min(.085,w*.071)
  f.box(u,y,v+.022,w+.094,h+.12,.078,0x393738)
  f.quad([u-W,y-H,v+.068],[u+W,y-H,v+.068],[u+W,y+H,v+.068],[u-W,y+H,v+.068],glass,1)
  surround(f,u,y,v+.086,w,h,t,.115,trim)
  for(let i=1;i<vertical;i++){
    const x=u-W+w*i/vertical
    f.quad([x-.017,y-H,v+.092],[x+.017,y-H,v+.092],[x+.017,y+H,v+.092],[x-.017,y+H,v+.092],frame)
  }
  for(let i=1;i<horizontal;i++){
    const Y=y-H+h*i/horizontal,q=i===horizontal/2?.042:.017
    f.quad([u-W,Y-q,v+.094],[u+W,Y-q,v+.094],[u+W,Y+q,v+.094],[u-W,Y+q,v+.094],i===horizontal/2?trim:frame)
  }
  if(sill)f.box(u,y-H-.089,v+.119,w+.36,.148,.36,trim,5)
}

export function clockFace(f,u,y,v,r,light=false){
  const carved=light==='stone'
  const ring=carved?0x917757:light?0xbda783:0x677571
  const hand=carved?0xe3c679:light?0x303b3e:0xe4c47a
  const face=carved?0x90897c:light?0xece5ce:0x253233
  const point=(a,k,z=v+.042)=>[u+r*k*Math.sin(a),y+r*k*Math.cos(a),z]
  for(let i=0;i<48;i++){
    const a=i*TAU/48,b=(i+1)*TAU/48
    f.tri([u,y,v+.021],point(b,.94,v+.021),point(a,.94,v+.021),face,carved?2:0)
    f.quad(point(a,.935),point(b,.935),point(b,1.063),point(a,1.063),ring,5)
    f.quad(point(a,1.063,v-.116),point(a,1.063),point(b,1.063),point(b,1.063,v-.116),ring)
    f.quad(point(a,.894),point(b,.894),point(b,.913),point(a,.913),hand)
    const thick=i%4?.007:.031
    f.quad(point(a-thick,.858,v+.056),point(a+thick,.858,v+.056),point(a+thick,i%4?.815:.69,v+.056),point(a-thick,i%4?.815:.69,v+.056),hand)
  }
  for(const [a,l,d] of [[-.98,.57,.06],[1.02,.83,.039]]){
    f.line(point(a,-.13,v+.094),point(a,l,v+.094),d*r,hand,r*d*.52,6)
  }
  f.line([u,y,v+.028],[u,y,v+.125],.091*r,hand,.064*r,10)
}

// A continuous vaulted cut through a measured building. The split planes
// are the same planes used for collision and map rendering.
export function vaultedWalk(f,g,material=0xae9d86,tag=2){
  const {depth,top,rise}=g,D=depth*.5,W=g.width*.5
  const square=g.id==='MA'||g.id==='FISHER'||g===sorbara
  const tower=g.id==='TR'
  const residential=g.id==='SD'
  const r=W-.095, ceiling=top-.21
  const curve=square?.001:tower?2.663:g.id==='VICX'?.648:Math.min(1.22,r*.76)
  const peak=tower||g.id==='BUR'||g.id==='SLY'?.372*curve:0
  const y=ceiling-curve
  const near=shade(material,.8),deep=shade(material,.63)
  const edge=residential?.26:tower?.48:.22
  const angle=(a,v)=>[Math.cos(a)*r,y+(curve-peak)*Math.sin(a)+peak*(1-Math.abs(Math.cos(a))),v]
  const seg=20
  for(let j=0;j<seg;j++){
    const a=j*Math.PI/seg,b=(j+1)*Math.PI/seg
    for(const side of [-1,1]){
      const v=side*(D+(tower?.253:.075))
      const p=angle(a,v),q=angle(b,v)
      const m=[q[0],top+.094,v],n=[p[0],top+.094,v]
      f.quad(p,q,m,n,material,tag)
      f.quad(m,n,[n[0],n[1],v-side*1.38],[m[0],m[1],v-side*1.38],deep,tag)
    }
    for(let i=0;i<3;i++){
      const points=[-D-(tower?.34:.08),-D+.94,D-.94,D+(tower?.34:.08)]
      const v=points[i],v2=points[i+1]
      f.quad(angle(a,v),angle(a,v2),angle(b,v2),angle(b,v),i===1?deep:near,tag)
    }
  }
  for(const s of [-1,1]){
    for(const [a,b] of jambs(g)){
      f.box(s*(r+.096),y*.5,(a+b)*.5,.2,y,b-a+.16,near,tag)
      f.box(s*(r-.021),rise+.12,(a+b)*.5,.091,.24,b-a+.02,deep,5)
    }
    f.box(s*(r+.045),top-.5*(top-y),0,.115,top-y,depth+.16,material,tag)
    const end=f.local(0,0,s*D,s===1?0:Math.PI)
    const trim=residential?0xc9b595:limestone
    for(const side of [-1,1]){
      const x=side*(r+edge*.5)
      end.box(x,(y+rise)*.5,.108,edge,y-rise,.32,trim,5)
      end.box(x,rise+.21,.11,edge+.15,.42,.43,shade(trim,.74),5)
      end.box(x,y-.044,.125,edge+.158,.128,.43,trim,5)
    }
    if(tower){
      // The outer moulding projects from both ends of the passage. Close its
      // underside so the viewer never sees the sky through the arch.
      for(let k=0;k<seg;k++){
        const at=(i,rise,h)=>[r*Math.cos(i*Math.PI/seg),y+(curve-peak)*Math.sin(i*Math.PI/seg)+peak*(1-Math.abs(Math.cos(i*Math.PI/seg)))+h,rise]
        end.quad(at(k,.09,0),at(k,.397,.018),at(k+1,.397,.018),at(k+1,.09,0),trim,5)
      }
    }
    if(square)end.box(0,ceiling,.14,2*W+.37,.24,.56,trim,5)
    else arch(end,0,y,.273,r,curve-peak,edge,.47,trim,tower?24:17,5,peak)
  }
  if(g===sorbara){
    const span=stepsRun/3
    for(let i=0;i<3;i++){
      const t=(i+.5)*span,h=sorbaraHeight(t)
      f.box(0,h*.5,t-D,2*W,h,span+.007,limestone,5)
      f.box(0,h-.023,i*span-D,2*W,.05,.085,0xb4a487,5)
    }
    const a=stepsRun-D,h=sorbaraHeight(stepsRun)
    f.quad([-W,h,a],[-W,rise,D],[W,rise,D],[W,h,a],0xa59c8f,11)
    for(let j=0;j<18;j++){
      const t=stepsRun+j*(depth-stepsRun)/18
      f.box(0,sorbaraHeight(t)+.002,t-D,2*W,.007,.018,0x847e78)
    }
    for(let s of [-1,1]){
      const x=s*(W-.199)
      f.line([x,1,-D],[x,h+.934,a],.039,bronze)
      f.line([x,h+.934,a],[x,1,D],.039,bronze)
      for(let t of [0,stepsRun,6,9,depth])f.post(x,sorbaraHeight(t),t-D,.029,.958,bronze)
    }
  }else{
  f.box(0,rise*.5,0,W*2+.15,rise,depth+.1,0xbdb09a,5)
  for(let k=0;k<Math.ceil(depth/.58);k++){
    const z=-D+.58*k
    f.box(0,rise+.002,z,W*2-.1,.005,.014,0x655d52)
  }
  }
  for(let s of [-1,1]){
    if(g===sorbara)continue
    f.box(s*(r-.17),rise+.006,0,.093,.008,depth,0x726252,5)
    const door=f.local(r*s,0,0,-s*Math.PI/2)
    if(tower){
      door.box(0,1.82,.039,depth-.585,3.601,.128,0xc8ba9f,5)
      door.box(0,2.14,.103,depth-1.403,2.479,.03,0xc7bea9,13)
      door.box(0,.166,.117,depth-.158,.224,.419,0xb4a48e,5)
      for(let x of [-3.98,0,3.98]){
        door.post(x,.265,.227,.046,.876,bronze,.047,8)
        door.post(x,1.134,.227,.073,.074,bronze,.048,8)
      }
      continue
    }
    door.box(0,rise+1.14,.035,1.4,2.28,.09,0x282e2b)
    surround(door,0,rise+1.15,.078,1.44,2.31,.12,.185,material,5)
    for(let a of [-1,1]){
      door.box(.335*a,rise+.55,.085,.578,.89,.025,0x43433c)
      door.box(.335*a,rise+1.659,.084,.505,.89,.027,0x32434d,1)
      door.box(.172*a,rise+1.18,.137,.037,.42,.064,0xc3af80)
    }
  }
  // Inset warm fixtures and brick ties along the barrel vault.
  if(tower)for(let k=-2;k<=2;k++){
    for(let side of [-1,1])f.post(side*(r-.024),.18,k*2.647,.074,y-.18,limestone,.074,6)
    for(let drift of [0,1,-1]){
      const rib=(a)=> {
        const p=angle(a,k*2.647+drift*Math.sin(a)*1.29)
        return [p[0]*.984,p[1]-.055,p[2]]
      }
      for(let j=0;j<16;j++)f.line(rib(j*Math.PI/16),rib((j+1)*Math.PI/16),.075,limestone,.075,4)
    }
    f.post(0,ceiling-.16,k*2.647,.161,.179,0xb69e76,.22,8)
  }
  const lamps=tower?0:depth>10?3:1
  for(let i=0;i<lamps;i++){
    const z=(i-(lamps-1)*.5)*depth/lamps
    f.post(0,ceiling-.135,z,.243,.11,0x474340,.26,10)
    f.post(0,ceiling-.187,z,.188,.064,0xffdfa2,.18,10,6)
  }
  if(residential)for(const side of [-1,1]){
    const e=f.local(0,0,D*side,side===1?0:Math.PI)
    for(let j=0;j<3;j++){
      const h=rise*(3-j)/3
      e.box(0,h/2,.34+j*.68,2*W+.89,h,.687,0xc3bcb1,5)
      e.box(0,h-.025,.665+j*.68,2*W+.93,.05,.084,0xe8dcc6)
    }
    for(const s of [-1,1]){
      const x=s*(W+.14)
      for(let j=0;j<3;j++)e.post(x,.06,.1+j*.97,.036,1.26-.18*j,bronze)
      e.line([x,1.3,-.08],[x,.95,2.18],.048,bronze)
    }
  }
}
