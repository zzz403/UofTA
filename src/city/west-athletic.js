import { frame } from './geometry.js'
import { panel,curtain,glassEntry } from './curtain.js'
import { concrete,edge,trim,iron,sides,wall,lip,light,paving } from './west-common.js'

const zinc=0x9b9b94, oxblood=0x762f2a, barn=0xae4534, deep=0x3e2924
const cement=0xbcb4a6, cementDark=0x9d968c, blue=0x194675, warm=0xe0ceab

// Small paired form-tie recesses at eye level on the exposed concrete.
function casting(b,f,u,w,h){
  b.level=2
  const rows=Math.round(h/1.236)
  for(let j=0;j<rows;j++)for(let i of sides){
    for(let k=0;k<2;k++){
      const x=u+i*(w*.5-.183),y=h*(j+.228+k*.558)/rows
      panel(f,x,y,.029,.032,.032,0x675548)
    }
  }
  b.level=0
}

// The 1970s field house is set back above a sloping folded-steel apron.
// On Classic Avenue the dark solar collectors follow that same slope.
function fieldHouse(f,w,{setback,solar=false,supports=true}){
  const start=.122,end=w-.125,centre=w*.5, d=setback
  const low=11.03,high=13.951
  const P=(u,t,offset=0)=>[u,low+t*(high-low),.055-d*t+offset]
  f.quad(P(start,0),P(end,0),P(end,1),P(start,1),barn,16)
  panel(f,centre,15.823,.057-d,w-.088,3.921,0x913629,16)
  lip(f,centre,11.039,-.04,w,.137,.241,zinc)
  lip(f,centre,13.944,-d,w,.066,.161,0x792d24)
  for(const x of [start,end])f.tri(P(x,0),P(x,1),[x,low,-d],cement,15)
  if(!solar){
    const n=Math.max(1,Math.round(w/.328))
    for(let k=0;k<n;k++){
      const x=start+(k+.5)*(end-start)/n
      f.quad(P(x-.027,.012,.01),P(x+.018,.012,.084),P(x+.018,.995,.084),P(x-.027,.995,.01),0x77342e)
    }
  }
  if(supports){
    for(const x of [.033,w*.235,w*.493,w*.751,w-.046]){
      f.box(x,15.78,-d+.628,.442,3.928,1.612,cementDark,15)
      for(const sign of sides){
        const u=x+sign*.215
        f.quad(P(u,.109),[u,13.926,-d+1.43],[u,17.197,-d+1.43],[u,17.197,-d],cementDark,15)
      }
    }
  }
  if(solar){
    const n=10
    const pitch=(w-.83)/n
    for(let j=0;j<n;j++){
      const x=.466+pitch*j,y=x+pitch-.09
      f.quad(P(x,.074,.224),P(y,.074,.224),P(y,.952,.224),P(x,.952,.224),0x25343e,1)
      for(let k=0;k<6;k++){
        const u=x+(y-x)*k/6
        f.quad(P(u,.074,.241),P(u+.033,.074,.241),P(u+.033,.952,.241),P(u,.952,.241),zinc)
      }
    }
  }
}

// The projecting fascia runs right round the roof, out to the wall planes
// below. Keep the seams in register at the corners of the field house.
function coping(f,w,depth,extraLeft,extraRight){
  const u=(w+extraRight-extraLeft)*.5,L=w+extraLeft+extraRight
  f.box(u,19.214,depth*.5-.139,L,3.013,depth+.295,edge,5)
  f.box(u,17.691,depth*.5-.112,L,.053,depth+.233,deep)
  for(let j=1;j<3;j++)panel(f,u,17.711+j,depth+.023,L,.034,0x787269)
  const n=Math.round(L/6.1)
  for(let j=1;j<n;j++)panel(f,u+(j/n-.5)*L,19.221,depth+.021,.023,2.947,cementDark)
  lip(f,u,20.732,depth-.142,L+.043,.092,.231,zinc)
}

function indent(f,u,y,w,h,{slats=false,pane=false}={}){
  panel(f,u,y,.045,w,h,0x352626)
  panel(f,u,y-.057,.064,w-.135,h-.234,pane?0x26333b:0x55271f,pane?1:0)
  for(const side of sides){
    const x=u+side*w*.5
    f.box(x,y,.073,.146,h+.289,.237,cement,5)
    f.box(x-side*.105,y,.088,.076,h,.164,0x62584f)
  }
  lip(f,u,y+h*.5+.042,0,w+.217,.165,.241,cement)
  lip(f,u,y-h*.5-.037,0,w+.217,.107,.214,zinc)
  if(slats){
    const n=Math.max(1,Math.round(h/.175))
    for(let i=1;i<n;i++){
      const Y=y+(i/n-.5)*(h-.089),a=u-w*.5+.126,A=u+w*.5-.126
      f.quad([a,Y-.059,.114],[A,Y-.059,.114],[A,Y+.052,.071],[a,Y+.052,.071],oxblood)
    }
    panel(f,u,y+h*.5-.109,.143,w-.235,.178,deep)
  }
  if(pane){
    const n=Math.round(w/1.721)
    for(let i=1;i<n;i++)panel(f,u+(i/n-.5)*w,y,.181,.083,h,0x543630)
    panel(f,u,y+.413,.189,w-.188,.124,0x4d3e37)
  }
}

// Original, unbranded sports pictograms painted onto the corner banner.
function sportFigure(f,u,y,v,s,col){
  const limb=(p,q,r,c=col)=>{
    const x=u+p[0]*s,Y=y+p[1]*s,U=u+q[0]*s,H=y+q[1]*s
    const d=Math.hypot(U-x,H-Y)
    const a=(Y-H)*s*r/d,b=(U-x)*s*r/d
    f.quad([x-a,Y-b,v],[x+a,Y+b,v],[U+a,H+b,v],[U-a,H-b,v],c)
  }
  const circle=(t)=>[u+(.247+.144*Math.cos(t))*s,y+(.493+.144*Math.sin(t))*s,v]
  for(let k=0;k<9;k++)f.tri([u+.247*s,y+.493*s,v],circle(k*.698132),circle((k+1)*.698132),col)
  limb([-.164,-.18],[.181,.31],.139)
  limb([-.128,-.104],[.332,-.337],.089,blue)
  limb([.283,-.267],[.014,-.71],.072,blue)
  limb([-.14,-.091],[-.471,-.561],.086,blue)
  limb([-.423,-.509],[-.818,-.352],.069,blue)
  limb([.139,.263],[.415,.011],.071)
  limb([.352,.046],[.68,.209],.066)
  limb([.081,.237],[-.337,.374],.071)
  limb([-.282,.4],[-.488,.164],.069)
}
function banner(f,labels,w){
  const x=w*.5
  f.box(x,5.998,.128,3.717,8.634,.138,warm)
  for(const y of [1.654,10.339])f.box(x,y,.134,3.914,.082,.217,iron)
  sportFigure(f,x+.124,7.27,.217,1.978,0x468f72)
  sportFigure(f,x-.704,9.405,.221,.904,0x4487a4)
  sportFigure(f,x+.915,8.917,.223,.884,0xc66144)
  labels.add(f,x,4.343,.238,3.334,1.199,'Athletic Centre')
  for(let j=0;j<4;j++)panel(f,x,2.276+.194*j,.214,2.841-.414*j,.092,j%2?0xc76c4b:blue)
}

// Deep shaded lobby. Windows and the enamelled steel service doors sit
// behind the outer downstand; the approach on Harbord stays unobstructed.
function lobby(f,labels,u,w,entrance,title){
  const face=f.local(u,0,0),top=6.875
  panel(face,0,top*.5,.041,w,top,0x24231e)
  curtain(face,0,3.313,.053,w-.68,6.334,Math.round(w/1.663),2,{frame:oxblood,bar:.084,depth:.116})
  for(const side of sides){
    const x=side*(w*.5-.122)
    face.box(x,top*.5,.104,.343,top,.397,cement,15)
    face.box(x-.249*side,top*.5,.148,.137,top,.247,0x777065)
  }
  face.box(0,7.209,.51,w+.474,.787,1.272,cement,15)
  face.box(0,6.731,.616,w,.172,1.21,0x67594e)
  face.box(0,3.452,.366,w-.509,.361,.838,cement,5)
  for(let j=1;j<=5;j++)light(face,(j/6-.5)*w,3.315,.626,.481)
  const g=face.local(entrance,0,0)
  glassEntry(g,0,.048,.161,4.15,4,{frame:0x5e3930,h:2.476})
  g.box(0,2.862,.299,4.513,.663,.192,blue)
  labels.add(g,0,2.86,.401,3.365,.614,title)
  for(const side of sides)g.box(2.209*side,1.522,.207,.143,2.986,.411,0x73372c)
}

function cappedSlot(f,u,y,w,h){
  panel(f,u,y,.079,w,h,0x27353b,1)
  for(const s of sides){
    f.box(u+s*(w*.5+.074),y,.09,.138,h+.169,.248,cement,5)
    lip(f,u,y+s*(h*.5+.039),0,w,.097,.172,edge)
  }
  const n=Math.round(w/1.12)
  for(let i=1;i<n;i++)panel(f,u+w*(i/n-.5),y,.095,.061,h,iron)
}

export function harbord(b,labels){
  const {f,w}=wall(b,-388.8,-282.4,-458.65,-283)
  fieldHouse(f,w,{setback:3.381})
  const high=wall(b,-382.95,-278.95,-464.6,-279.7)
  coping(high.f,high.w,2.676,2.284,2.759)
  const west=wall(b,-458.65,-283,-464.6,-277.15)
  banner(west.f,labels,west.w)
  const east=wall(b,-382.95,-276.45,-388.8,-282.4)
  cappedSlot(east.f,east.w*.619,7.118,1.119,2.45)
  // The centre of the mapped entrance walk is x=-443.9, 55.1 metres
  // along this north wall from the east chamfer.
  lobby(f,labels,50.265,34.683,4.836,'Athletic Centre')
  paving(f,51.219,1.866,34.142,3.897,0xafa698)
  paving(f,55.053,4.906,5.732,2.182,0xbdb4a6)
  const ticket=f.local(50.462,0,.225)
  ticket.box(0,1.436,.023,2.74,1.713,.126,oxblood)
  for(let j=0;j<3;j++){
    const u=.877*(j-1)
    panel(ticket,u,1.417,.092,.809,1.443,j===1?0x75a7af:warm)
    sportFigure(ticket,u,1.603,.102,.392,j===1?0x9a482d:0x497161)
    for(let k=0;k<4;k++)panel(ticket,u,1.099-.079*k,.111,.564-.048*k,.035,blue)
  }
  for(const x of [42.576,61.647]){
    f.box(x,1.563,.218,1.007,.749,.141,0x6c6b62)
    labels.add(f,x,1.563,.296,.872,.501,'55','stone')
  }
  labels.add(f,65.366,9.615,.114,4.059,.719,'55 Harbord St','stone')
  indent(f,17.471,4.929,21.736,2.679,{pane:true})
  for(let j=0;j<15;j++)f.box(7.228+1.483*j,4.931,.112,.089,2.645,.178,oxblood)
  for(const u of [11.14,24.215]){
    panel(f,u,1.686,.058,6.367,3.31,0x403f3b)
    for(let j=0;j<15;j++)panel(f,u,.24+j*.194,.081,6.13,.052,0x69675e)
    lip(f,u,3.288,0,6.689,.207,.284,zinc)
  }
  casting(b,f,28.881,3.901,10.322)
  casting(b,f,2.777,3.857,10.086)
  casting(b,west.f,1.646,2.044,10.723)
  casting(b,west.f,6.638,2.012,10.723)
  for(const x of [2.251,32.251,66.239]){
    f.box(x,10.684,.202,.722,.187,.51,iron)
    f.box(x,10.604,.371,.627,.091,.312,0xf7ddad,6)
  }
  for(let j=1;j<12;j++)panel(f,j*w/12,9.126,.092,.034,3.489,0x938e83)
  const slot=wall(b,-464.6,-277.15,-468.25,-277.15)
  cappedSlot(slot.f,1.843,7.867,1.158,2.761)
}

export function spadina(b,labels){
  const {f,w}=wall(b,-468.25,-277.15,-468.85,-214.3)
  fieldHouse(f,w,{setback:3.65,supports:false})
  const high=wall(b,-464.6,-279.7,-465.2,-211.7)
  coping(high.f,high.w,2.76,2.621,2.603)
  for(const [u,L] of [[3.77,6.235],[17.657,13.514],[31.266,8.934],[49.991,21.016]]){
    indent(f,u,5.279,L,2.745,{slats:true})
  }
  // The Spadina side doors are set in a break in the concrete base.
  panel(f,40.643,1.696,.057,14.394,3.314,0x362b27)
  for(let u of [35.017,46.239])glassEntry(f,u,.067,.082,2.285,2,{frame:oxblood})
  for(let j=0;j<3;j++){
    const c=38.504+j*2.152
    panel(f,c,1.547,.087,1.999,2.934,j%2?0x363130:0x67342c)
    for(let k=0;k<24;k++)panel(f,c,.195+.113*k,.099,1.948,.028,oxblood)
  }
  lip(f,40.643,3.423,0,14.526,.208,.871,zinc)
  labels.add(f,35.022,2.895,.164,2.142,.544,'Athletic Centre')
  for(let j=0;j<4;j++){
    const u=12.541+j*2.91
    panel(f,u,1.336,.047,2.888,2.111,oxblood)
    panel(f,u,1.336,.074,2.687,1.897,j%2?0x72949f:warm)
    sportFigure(f,u+.195,1.37,.097,1.249,j%2?0xcfa37c:0x456673)
  }
  paving(f,40.507,2.028,14.469,4.184,0xa39f96)
  paving(f,3.862,2.059,6.501,4.084)
  for(let j=0;j<3;j++)f.box(1.815+j*2.026,1.775,.13,.287,3.556,.254,concrete,15)
  curtain(f,3.764,1.765,.058,6.129,3.272,4,2,{frame:oxblood})
  for(const y of [3.157,8.925])lip(f,w*.5,y,.036,w,.056,.102,cementDark)
  for(const x of [8.986,25.728,37.618])casting(b,f,x,1.488,10.933)
}

export function southCourt(b,labels){
  const {f,w}=wall(b,-459.35,-208.3,-389.45,-207.7)
  fieldHouse(f,w,{setback:3.351,solar:true})
  const high=wall(b,-465.2,-211.7,-383.55,-211)
  coping(high.f,high.w,2.602,2.781,2.273)
  panel(f,w*.5,10.327,.051,w-.59,1.153,deep)
  for(let j=0;j<30;j++){
    const u=.559+(w-1.118)*j/29
    f.box(u,10.362,.094,.071,1.236,.134,oxblood)
  }
  for(const y of [9.78,10.364,10.934])lip(f,w*.5,y,.024,w,.069,.186,iron)
  for(const u of [12.693,37.424,58.543])indent(f,u,4.094,13.548,4.384,{pane:true})
  for(const u of [49.704,66.334]){
    paving(f,u,1.929,4.161,3.989)
    glassEntry(f,u,.044,.137,2.377,2,{frame:oxblood})
    f.box(u,3.379,.432,3.614,.267,1.091,cement,15)
    labels.add(f,u,2.844,.207,2.154,.443,'Athletic Centre')
  }
  const g=wall(b,-465.2,-214.25,-459.35,-208.3)
  for(let j=0;j<3;j++)cappedSlot(g.f,1.836+j*2.178,4.032,.715,5.181)
  const east=wall(b,-383.55,-211,-382.95,-278.95)
  coping(east.f,east.w,2.267,2.527,2.605)
  panel(east.f,east.w*.5,15.834,.065,east.w,3.846,oxblood,16)
}

export function benson(b,labels){
  const north=wall(b,-331.5,-287.05,-379,-287.55)
  const {f,w}=north
  lip(f,w*.5,15.244,.014,w,.262,.192,edge)
  for(let level of [6.303,13.717]){
    const n=5
    for(let j=0;j<n;j++){
      const x=20.651+5.844*j
      cappedSlot(f,x,level,5.521,level<10?2.111:2.442)
    }
  }
  for(let j=0;j<5;j++)cappedSlot(f,1.933+j*3.351,2.97,3.099,.823)
  const east=wall(b,-332.45,-205.4,-331.5,-287.05)
  const E=east.f
  lip(E,east.w*.5,15.248,.023,east.w,.293,.21,edge)
  // The two-storey glazed corner and the entrance at 320 Huron are
  // distinct from the long brick wall facing Harbord.
  curtain(E,east.w-10.718,11.134,.036,21.306,7.868,14,3,{frame:zinc,bar:.077,depth:.164})
  for(let i=0;i<=4;i++)E.box(east.w-21.465+i*5.361,7.564,.134,.182,15.058,.312,concrete,5)
  for(const y of [3.321,7.072])lip(E,east.w-10.72,y,.018,21.443,.274,.357,edge)
  for(let j=0;j<4;j++)curtain(E,east.w-2.68-5.369*j,4.852,.046,5.131,3.143,4,1,{frame:trim,bar:.053})
  for(let j=0;j<10;j++){
    const u=3.038+5.893*j
    cappedSlot(E,u,11.651,5.174,2.385)
    if(j!==7)cappedSlot(E,u,4.341,5.19,2.124)
    if(j%2===0)panel(E,u,1.519,.052,4.088,.793,0x3b403f,1)
  }
  const g=E.local(42.945,0,0)
  paving(g,0,1.197,6.317,2.555)
  paving(g,0,3.726,3.696,2.393)
  curtain(g,0,2.497,.036,5.914,4.631,4,2,{frame:trim})
  glassEntry(g,0,.066,.171,3.683,4)
  g.box(0,3.269,.757,6.479,.294,2.115,concrete,15)
  labels.add(g,0,2.784,.306,2.866,.541,'Clara Benson Building')
  for(const s of sides)light(g,s*1.96,3.079,1.246,.491)
  const S=wall(b,-379.95,-205.95,-332.45,-205.4)
  lip(S.f,S.w*.5,15.263,0,S.w,.283,.188)
  for(let j=0;j<8;j++){
    const u=3.297+j*5.807
    for(let y of [5.578,11.94])cappedSlot(S.f,u,y,4.547,2.291)
  }
  const roof=frame(b,-365.044,-244.877,-.009)
  for(let j=0;j<3;j++){
    const u=-9.813+j*9.713
    roof.box(u,18.194,-14.348,9.516,.212,32.374,0x26313d,1)
    for(let n=0;n<9;n++)roof.box(u-4.539+n*1.136,18.312,-14.348,.054,.042,32.31,zinc)
  }
}
