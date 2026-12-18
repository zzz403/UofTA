import {frame,TAU} from './geometry.js'
import {sash} from './masonry.js'
import {lancet,pointed} from './gothic.js'
import {brennanStair} from './access.js'
import {gates,sorbara} from './gates.js'
import {panel} from './curtain.js'

const stone=0xb8ad99,edge=0xd5cbb4,light=0xe2d9c7,roof=0x525762,iron=0x343a39
const half=Math.PI*.5, both=[-1,1]
export const slype=gates.find(g=>g.id==='SLY')

// The older colleges have grouped leaded lights with a common lintel
// and a heavy transom, not individual full-size office window frames.
function lights(g,u,y,v,count=2,h=1.9,w=.581,trim=edge){
  const width=count*w+(count-1)*.124
  const top=y+h
  panel(g,u,y+h*.5,v+.053,width+.125,h+.072,0x393b3a)
  g.box(u,y-.071,v+.112,width+.42,.141,.318,trim,5)
  for(let j=0;j<count;j++){
    const a=u+(j-(count-1)*.5)*(w+.124)
    panel(g,a,y+h*.5,v+.076,w,h,0x324049,12)
    if(j>0)g.box(a-(w+.124)*.5,y+h*.5,v+.119,.107,h,.198,trim,5)
  }
  g.box(u,top+.056,v+.098,width+.31,.125,.219,trim,5)
  for(const s of both)g.box(u+s*(width*.5+.066),y+h*.5,v+.092,.141,h,.184,trim,5)
  if(h>1.394)g.box(u,top-.494,v+.116,width,.085,.162,trim,5)
}

function gable(g,x,y,z,width,h,d,colour=stone,t=.182) {
  const w=width*.5
  const a=[x-w,y,z],c=[x+w,y,z],m=[x,y+h,z]
  g.tri(a,c,m,colour,2)
  for(const s of both){
    const p=[x+w*s,y,z]
    g.quad(p,m,[x,y+h,z-d],[p[0],y,z-d],roof,4)
    g.line([p[0],y,z+.046],[x,y+h+.084,z+.046],t*.729,edge,t*.719,5,5)
  }
}
function ridge(g,width,eaves,rise,depth) {
  const w=width/2,r=depth/2
  for(const s of both){
    g.quad([-w,eaves,-r+s*(r+.141)],[w,eaves,-r+s*(r+.141)],[w,eaves+rise,-r],[-w,eaves+rise,-r],roof,4)
    g.tri([s*w,eaves,.12],[s*w,eaves,-depth-.11],[s*w,eaves+rise,-r],stone,2)
  }
  g.box(0,eaves-.071,.087,width+.18,.147,.316,0x625f54)
  g.box(0,eaves+rise,-r,width+.12,.125,.148,iron)
}
function dormer(g,x,y,z,w=1.4) {
  g.box(x,y+.697,z-.947,w,1.395,1.96,stone,2)
  gable(g,x,y+1.367,z+.08,w+.202,.866,2.779,stone,.094)
  sash(g,x,y+.742,z+.043,w-.398,1.12,{trim:edge,frame:iron,horizontal:2})
}
function memorialQuadrangle(b){
  const g=frame(b,484.834,-300.817,.134)
  // A low ring and two intersecting folded planes suggest the sculpture
  // while leaving the paving and the radial paths clear on all sides.
  g.post(0,.025,0,2.156,.379,0xae9d87,2.156,32,2)
  g.post(0,.391,0,2.201,.106,edge,2.201,32,5)
  g.post(0,.49,0,1.946,.017,0x64615a,1.946,32)
  const panels=[
    [[-.19,.5,.135],[.21,.5,.21],[.626,5.385,.456],[-.964,5.232,.105]],
    [[-.185,.5,.131],[-.963,5.232,.105],[-.145,5.477,-.587],[.131,.5,-.159]],
    [[.012,3.762,.084],[.373,2.334,.182],[1.146,.569,1.063],[1.092,1.253,1.29]],
    [[-.201,3.767,.109],[1.094,1.253,1.293],[1.144,.569,1.059],[-.278,.51,-.092]],
  ]
  for(let [i,p] of panels.entries()){
    g.quad(...p,[0xd6dad9,0x9fa7aa,0xe1e3e1,0x98a3a2][i])
    g.line(p[1],p[2],.023,0xe5e3dc,.022,4)
  }
}


// Limestone around the Soldier’s Memorial Slype. Its axis joins the
// path to Queen’s Park to the wheel of paths in the main quadrangle.
export function teefy(b,labels){
  const f=frame(b,464.623,-300.232,half+.00843)
  ridge(f,53.573,10.594,4.314,10.556)
  for(let sign of both){
    const length=sign<0?30.265:29.441
    const g=f.local(sign*26.555,0,-10.281-(length-10.402)*.5,sign*half)
    ridge(g,length-10.282,10.592,4.284,10.35)
    // The end wings cross the main roof at right angles.
    for(let j=0;j<7;j++){
      const x=sign*(4.842+3.217*j)
      lights(f,x,.414,.041,2,.813,.484)
      for(let y of [2.243,5.624,8.619])lights(f,x,y,.034,2,y>8?1.365:1.946,.639)
    }
    for(const x of [7.8,14.23,20.65])dormer(f,x*sign,10.594,-.743,1.801)
    f.box(15.036*sign,1.614,.029,23.078,.141,.238,edge,5)
    f.box(15.036*sign,10.388,.028,23.078,.198,.248,edge,5)
    const u=sign*11.017
    f.box(u,5.148,.177,3.456,10.421,.188,stone,2)
    f.box(u,2.181,.265,2.488,4.306,.127,stone,2)
    gable(f,u,10.316,.286,3.755,2.561,4.277)
    lights(f,u,5.29,.264,2,1.944,.68)
    lights(f,u,8.412,.264,2,1.744,.68)
    lancet(f,u,.082,.36,1.577,3.104,{lights:2,trim:edge,door:true,deep:true,rise:.947})
    // End wall beyond the perpendicular wing, seen from St Joseph.
    const end=f.local(sign*21.439,0,-length,Math.PI)
    for(let i=-1;i<=1;i++){
      for(let y of [.588,2.6,6.105])lights(end,i*3.11,y,.226,2,y<1?1.165:2.394,.643)
    }
  }
  const x=.091
  f.box(x,7.623,.077,6.617,6.843,.206,stone,2)
  gable(f,x,10.648,.209,6.843,3.438,5.719)
  for(let sign of both){
    f.box(sign*2.477,2.166,.073,1.52,4.369,.177,stone,2)
    f.box(sign*3.155,5.347,.222,.363,10.598,.313,stone,2)
    lights(f,sign*1.009,5.19,.176,2,2.187,.572)
    lights(f,sign*1.009,8.456,.176,2,1.927,.572)
  }
  const back=frame(b,slype.x,slype.z,slype.angle)
  for(const sign of both){
    const g=back.local(0,0,sign*slype.depth*.5,sign===1?0:Math.PI)
    pointed(g,0,2.97,.382,1.539,1.242,.113,.24,edge)
    for(let s of both){
      g.box(s*1.586,1.54,.27,.164,2.971,.213,edge,5)
      g.box(s*1.637,.273,.22,.344,.52,.412,stone,2)
      g.box(s*1.581,2.965,.281,.329,.127,.304,light,5)
    }
    if(sign<0){
      for(let i of both){
        for(let row of [.515,2.846,6.101])lights(g,i*2.549,row,.062,1,row<1?1:1.877,.66)
      }
    }
  }
  for(let i=0;i<5;i++){
    const v=2.329*(i-2)
    pointed(back,0,2.99,v,1.269,.94,.108,.221,stone,16)
    for(let s of both)back.box(s*1.284,1.541,v-.105,.119,2.964,.18,stone,2)
    if(i%2===1){
      back.post(0,3.64,v,.039,.413,iron)
      back.post(0,3.53,v,.147,.137,0xffdb99,.134,6,6)
    }
  }
  labels.add(f,-2.409,1.493,.278,.746,.437,'Teefy Hall','stone')
  memorialQuadrangle(b)
}


// The southern front of Brennan Hall has a shallow, three-sided oriel
// above the door and a single long bank of arched windows to the east.
export function brennan(b,labels) {
  const {x,z,a,h,pad,length}=brennanStair
  const g=frame(b,x,z,a)
  const f=g.local(0,0,-1.229)
  const grey=0xbdb39f
  for(let row of [1.449,5.867,10.511]){
    for(const s of both){
      const end=s<0?-6.434:13.413
      f.box(end,row,.04,s<0?3.719:18.474,.114,.28,edge,5)
    }
  }
  const portalWidth=8.438
  f.box(0,5.518,.107,portalWidth,11.043,.364,grey,2)
  gable(f,0,10.917,.337,portalWidth+.087,4.916,6.662,grey,.168)
  f.box(0,10.689,.225,portalWidth,.174,.464,edge,5)
  lights(f,0,11.48,.35,5,1.351,.473)
  for(let s of both){
    f.box(s*4.063,5.634,.257,.467,11.251,.362,grey,2)
    f.box(s*4.063,11.312,.292,.55,.134,.512,edge,5)
    f.post(s*4.063,11.38,.31,.28,.656,edge,.013,4,5)
    for(let y of [.52,2.769,6.717])lights(f,s*3.191,y,.296,1,y<1?1.026:2.337,.68)
    for(let y of [.587,2.334,5.398,8.418])lights(f,s<0?-6.365:20.391,y,.087,s<0?2:3,y<1?1.118:1.844,.586)
    for(let j=0;j<2;j++)lights(f,16.084+2.474*j,6.583,.057,2,2.455,.503)
  }
  // Real jambs, chamfered upper walls, a projecting sill and a bronze badge.
  g.box(0,3.154,-.521,4.102,6.32,1.256,stone,2)
  g.box(0,8.124,-.512,3.958,4.134,1.226,stone,2)
  g.box(0,8.172,.229,2.576,4.041,.618,grey,2)
  for(const s of both){
    const slant=g.local(s*1.596,0,.348,s*.641)
    slant.box(0,8.18,-.096,.984,4.046,.274,grey,2)
    lights(slant,0,6.6,.078,1,3.247,.482)
    g.box(s*1.982,3.118,.124,.192,6.211,.266,edge,5)
    g.box(s*1.986,1.032,.172,.36,2.067,.392,grey,2)
  }
  for(let y of [6.279,10.184])g.box(0,y,.061,4.244,.25,1.174,edge,5)
  lights(g,0,6.592,.551,3,3.248,.607)
  lancet(g,0,h,.125,2.351,3.468,{door:true,deep:true,thick:.193,trim:edge,lights:2,rise:1.347})
  g.box(0,5.686,.184,.786,.784,.138,0x8e7e54,0,Math.PI*.006)
  g.post(0,5.244,.237,.087,.353,0x635431)
  labels.add(g,0,5.645,.274,.642,.533,'SMC','campus')
  // A static, gently creased college banner.
  g.line([.97,5.993,.422],[1.175,8.563,2.231],.036,iron)
  const chord=(t,q)=>[1.07+t*1.46,7.155+1.374*q-.228*t*t+.085*Math.sin(t*7.9),1.247+q*.959+.256*Math.sin(t*5.3)+.141*t]
  for(let i=0;i<12;i++){
    const x=i/12,u=(i+1)/12
    g.quad(chord(x,0),chord(u,0),chord(u,1),chord(x,1),i>=9?0xe1ad3d:0x284e9a)
  }
  for(const s of both){
    const u=s*1.939
    for(const [l,r,t,y] of [[0,pad,h,h],[pad,length,h,.105]]){
      g.quad([u,0,l],[u,0,r],[u,y+.082,r],[u,t+.082,l],grey,2)
      g.line([u,t+.101,l],[u,y+.101,r],.147,edge,.147,5,5)
      g.line([u,t+1.043,l],[u,y+1.043,r],.039,iron)
      const n=Math.ceil((r-l)/.167)
      for(let j=0;j<=n;j++)g.post(u,t+(y-t)*j/n+.042,l+(r-l)*j/n,.015,.997,iron,.016,4)
    }
    for(let [v,y] of [[.28,h],[pad,h],[length,.112]])g.post(u,y,v,.074,1.135,iron,.052)
    g.box(u,.474,length,.339,.875,.486,grey,2)
  }
  labels.add(g,1.677,2.842,.292,.491,.326,'Brennan Hall','stone')
  for(let j=0;j<6;j++){
    const u=5.841+j*1.642
    lancet(f,u,5.998,.068,1.011,3.578,{trim:edge,thick:.131,rise:.66,lights:1})
    lights(f,u,.69,.063,1,.976,.763)
    lights(f,u,2.735,.037,1,1.803,.94)
  }
  for(let j=0;j<5;j++)dormer(f,5.86+j*3.583,10.959,-.941,1.713)
}


export function sorbaraHall(b,labels) {
  const g=frame(b,sorbara.x,sorbara.z,sorbara.angle)
  for(const s of both){
    const f=g.local(0,0,s*sorbara.depth*.5,s<0?Math.PI:0)
    for(const sign of both){
      for(const a of [2.683,5.029,7.758,10.488,13.192]){
        for(let j=0;j<4;j++){
          const u=sign*a
          // Both flanks step forward here. The garden side has two
          // different bay depths, measured off the angled centre wall.
          const bay = s>0 ? .635 : u>0 ? 1.431 : 1.056
          const v= a>6.08 && a<11.741 ? bay : .036
          lights(f,u,.975+j*3.485,v,2,1.894,.533)
        }
      }
      f.box(8.04*sign,.309,.043,12.369,.617,.182,stone,2)
      f.box(8.091*sign,14.635,.032,12.334,.319,.311,edge,5)
    }
    for(let j=0;j<3;j++)lights(f,0,4.396+j*3.485,.078,3,2.034,.438)
    f.box(0,4.013,.124,4.493,.187,.492,edge,5)
    labels.add(f,1.797,1.699,.348,.411,.329,'Sorbara Hall','stone')
    for(const i of [-12,-8,-4,0,4,8,12])dormer(f,i,14.851,-.731,1.453)
  }
  const c=g.local(0,0,sorbara.depth*.5)
  ridge(c,30.131,14.869,5.097,12.736)
  const south=frame(b,611.846,-255.524,-.00387)
  ridge(south,46.516,14.84,4.943,11.343)
  ridge(frame(b,604.83,-310.211,Math.PI),20.072,14.84,4.965,11.36)
  for(let j=-4;j<=4;j++)dormer(south,4.683*j,14.816,-.998,1.835)
  const u=-7.218
  south.post(u,19.1,-5.452,.796,2.495,0x535960,.759,8,4)
  for(let j=0;j<8;j++){
    const face=south.local(u,0,-5.452,TAU*j/8+TAU/16)
    panel(face,0,20.668,.732,.398,1.126,0x222425)
    for(let y=20.231;y<21.11;y+=.164)face.box(0,y,.747,.428,.058,.061,iron)
  }
  south.post(u,21.47,-5.452,1.062,2.406,0x516867,.089,8,4)
  south.post(u,23.812,-5.452,.054,.746,iron,.023)
}

