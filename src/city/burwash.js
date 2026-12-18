import * as T from 'three'
import { frame,Batch } from './geometry.js'
import { burwashWalk as axial,burwashSteps as side,jambs } from './gates.js'
import { arch,sash,surround } from './masonry.js'
import { seed } from './data.js'

const stone=0xaaa69d,edge=0xd6c8b2,joint=0x7e776f
const turn=Math.PI/2

function porch(f,a,z){
  f.box(a,1.368,z+.042,1.089,2.738,.125,0x412d22,10)
  surround(f,a,1.426,z+.123,1.102,2.731,.138,.316,edge,5)
  for(let i=0;i<7;i++)f.box(a+(i-3)*.142,1.437,z+.12,.139,2.489,.042,0x6d4a35,10)
  f.box(a,2.904,z+.091,1.651,.116,.392,edge,5)
  for(let y of [.686,2.208])f.box(a-.257,y,z+.161,.509,.052,.041,0x2d302a)
  f.box(a+.289,1.156,z+.163,.092,.256,.069,0xb8996c)
}
export function lowerBurwash(b,labels){
  const s=frame(b,side.x,side.z,side.angle)
  for(const [a,b] of jambs(side)){
    const r=side.width*.5
    const c=(a+b)*.5,d=b-a
    s.box(0,side.rise*.5,c,side.width,side.rise,d+.048,0xc2b9ac,11)
    s.box(0,side.top+.015,c,side.width+.129,.144,d+.13,joint,2)
    for(const sign of [-1,1]){
      s.box(sign*r,side.top*.5,c,.155,side.top,d+.14,stone,2)
      s.box(sign*(r-.09),.202,c,.085,.263,d,edge,5)
      const v=sign<0?a:b
      for(const u of [-r,r])s.box(u,1.361,v,.268,2.716,.231,edge,5)
      s.box(0,2.661,v,side.width+.438,.226,.231,edge,5)
    }
    s.box(0,2.522,c,.271,.077,.429,0xffd3a6,6)
    s.box(0,2.591,c,.331,.085,.471,0x3a3c3b)
  }
  // Give the shallow side entries a stone surround above the entrance
  // beam, and keep the west approach clear beside both doors.
  for(const sign of [-1,1]){
    const p=s.local(0,0,side.depth*sign*.5,sign<0?Math.PI:0)
    p.box(0,8.932,.138,5.806,.247,.517,edge,5)
    for(let j of [-1,1]){
      sash(p,j*.56,5.966,.096,.918,1.836,{trim:edge,frame:0x524a41,vertical:2})
    }
    p.box(0,4.907,.157,2.513,.142,.36,edge,5)
  }
  const f=frame(b,axial.x,axial.z,axial.angle)
  for(let i=0;i<2;i++){
    const end=f.local(0,0,(i?1:-1)*axial.depth*.5,i?0:Math.PI)
    // The passage is south of the centre line of the west wing.
    const offset=i?-.633:.49
    const width=i?9.632:7.158
    end.box(offset,8.885,.093,width+.06,.263,.374,edge,5)
    end.box(offset,8.679,.053,width+.067,.097,.26,joint,2)
    for(const sign of [-1,1]){
      const x=offset+sign*(width*.5-.327)
      end.box(x,4.465,.095,.49,8.921,.302,stone,2)
      end.box(x,.41,.132,.684,.816,.416,edge,5)
      porch(end,sign*(i?2.985:2.453),.079)
      sash(end,sign*.637,5.978,.139,1.013,1.991,{trim:edge,frame:0x474747,vertical:2,horizontal:4})
      end.box(sign*1.547,1.518,.127,.288,3.076,.341,edge,5)
    }
    arch(end,0,2.811,.353,1.561,.82,.125,.33,edge,17,5,.063)
    end.box(0,4.876,.203,2.89,.157,.431,edge,5)
    end.box(0,7.139,.203,2.789,.138,.401,edge,5)
    labels.add(end,1.544,1.574,.337,.265,.193,'VIC','stone')
  }
  for(let v of [-8.541,-3.894,.641,4.683,8.576]){
    for(let sign of [-1,1])f.box(sign*1.314,1.484,v,.111,2.688,.167,edge,5)
    arch(f,0,2.81,v+.116,1.279,.598,.089,.202,edge,14)
  }
}

// Mapped to the gate's west face. The leaf cards use the same sunlight
// and cutout texture as the other nearby planting. Mask the double light
// and both doors individually to keep foliage out of their openings.
export function vine(parent,material,slype=null){
  const f=slype?frame(null,...slype.world(0,-slype.depth*.5),slype.angle-Math.PI):frame(null,axial.x-axial.depth*.5,axial.z,-turn)
  const random=seed(24176),b=new Batch(),uv=[]
  for(let j=0;j<(slype?1300:700);j++){
    const x=slype?random()*6.662-3.331:random()*7.114-3.066
    const low=3.714-.19*Math.abs(x)+.271*Math.cos(4.57*x)+.769*(random()-.51)
    const y=slype?.214+9.197*random():2.755+6.363*random()
    if(slype){
      if(Math.abs(x)<1.694&&y<4.632-1.057*x*x+random()*.389)continue
      if(Math.abs(x)>2.01&&Math.abs(x)<3.1&&(y<1.741||y>2.54&&y<4.815||y>5.759&&y<8.169))continue
      if(y<2.97&&Math.abs(x)>2.357)continue
    }else if(y<low||Math.abs(x)<1.234&&y<7.113&&y>4.838)continue
    const a=random()*6.28,c=Math.cos(a),s=Math.sin(a),r=.309+.39*random()
    const z=.176+random()*.237
    const k=b.p.length/3
    const t=.72+.655*random()
    for(const [m,n] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const X=.5*r*m,Y=.5*r*n
      b.point(f.at(x+c*X-s*Y,y+c*Y+s*X,z+n*.063),[-.768,.608,.199],[122*t,163*t,82*t])
      uv.push(.5+m*.5,.5+n*.5)
    }
    b.i.push(k,k+1,k+2,k,k+2,k+3)
  }
  const mesh=b.finish(material,parent,'shrubs',false)
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
}

