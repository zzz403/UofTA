import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { marsCourt, marsNorth, marsReturn, marsBeds } from './south-access.js'
import { layer } from './south-mars.js'
import { fanlight } from './south-rosebrugh.js'
import { wall, light, apron, iron } from './south-trim.js'

const gold=0xb59770, clay=0x9c7750, shadow=0x775337
const stone=0xcebeaa, coping=0xb6a899, dark=0x283137, copper=0x577162
const top=20.221
const north=(b,x,z)=>frame(b,x,z,Math.PI)

function sash(b,f,x,y,v,w,h,style=0){
  light(b,f,x,y,v,w,h,2,style===2?3:4,iron)
  panel(f,x,y+h*.237,v+.074,w,.089,dark)
  if(style===1){
    fanlight(f,x,y+h*.5,v+.05,w*.5,iron,6)
  }else{
    const head=y+h*.5+.055
    panel(f,x,head+.167,v+.013,w+.222,.287,shadow,7)
    for(const d of [-1,0,1]){
      const a=x+w*.465*d
      f.quad([a-.098,head,v+.053],[a+.098,head,v+.053],
        [a+.143+d*.109,head+.311,v+.053],[a-.143+d*.109,head+.311,v+.053],stone,5)
    }
  }
  f.box(x,y-h*.5-.082,v-.024,w+.234,.148,.274,coping,5)
}

function courses(f,height,main=false){
  f.box(0,1.067,.026,f.w,2.1,.131,0xaa906e,7)
  f.box(0,.548,.041,f.w,.191,.254,stone,5)
  f.box(0,5.682,.039,f.w+.117,.168,.196,coping,5)
  f.box(0,5.924,.013,f.w+.163,.312,.241,stone,5)
  f.box(0,height-.796,.054,f.w+.091,.157,.285,gold,7)
  f.box(0,height-.518,.051,f.w+.154,.362,.294,clay,7)
  f.box(0,height-.214,.114,f.w+.349,.286,.459,gold,7)
  f.box(0,height-.029,.117,f.w+.417,.142,.537,coping,5)
  if(main){
    f.box(0,15.358,.142,f.w+.335,.168,.541,shadow,7)
    f.box(0,15.634,.199,f.w+.454,.394,.711,gold,7)
    f.box(0,15.936,.249,f.w+.546,.184,.847,stone,5)
  }
}

function column(b,f,x,heritage=true){
  sash(b,f,x,3.121,.132,1.234,2.521,heritage?1:0)
  sash(b,f,x,8.046,.112,1.215,2.763)
  sash(b,f,x,12.657,.112,1.243,2.871)
  if(!heritage)return
  sash(b,f,x,17.303,.088,1.239,1.584,1)
  for(const d of [-1,1]){
    const u=x+d*1.046
    f.box(u,17.75,.083,.23,2.495,.229,clay,7)
    f.box(u,18.962,.111,.32,.299,.263,stone,5)
  }
}

function pediment(f,base,w,h) {
  const l=-w*.5,r=w*.5
  f.tri([l,base,.12],[r,base,.12],[0,base+h,.12],clay,7)
  f.tri([l+.86,base+.154,.139],[r-.86,base+.154,.139],[0,base+h-.173,.139],0x846748,7)
  f.box(0,base,.109,w,.264,.384,coping,5)
  for(const d of [-1,1]){
    const a=d*l
    f.line([a,base,.18],[0,base+h,.18],.153,gold,.144,5,7)
    f.line([a,base+.129,.222],[0,base+h+.129,.222],.086,stone,.096,5,5)
  }
}

// The four-storey centre and the two lower ward wings have different
// rhythms. The fourth-storey round-headed windows flank a shallow gable.
function centre(b){
  const body=layer(b,[[424.886,341.061],[424.91,355.972],[461.618,355.977],[461.61,341.15],
    [447.89,341.21],[447.87,340.287],[439.28,340.316],[439.26,341.17]],-.141,top,gold,7)
  for(let k of [0,2,3,5,7]){
    const f=body[k]
    courses(f,top,true)
    if(k===5)continue
    if(k===3||k===7){
      for(const x of [-4.343,-1.451,1.451,4.343])column(b,f,x)
      for(const d of [-1,1]){
        f.box(d*6.324,10.811,.109,.493,9.517,.302,clay,7)
        f.box(d*6.324,14.837,.156,.738,.528,.431,gold,7)
      }
    }else for(const x of [-4.79,-1.573,1.578,4.721])sash(b,f,x,17.315,.08,1.138,1.476,1)
  }
  const f=body[5]
  for(const d of [-1,1]){
    f.box(d*3.537,10.563,.198,1.119,8.984,.566,clay,7)
    f.box(d*3.537,15.031,.234,1.572,.571,.732,stone,5)
    f.box(d*3.537,6.424,.233,1.45,.587,.697,stone,5)
    for(let j=0;j<4;j++)f.box(d*3.537,16.531+j*.68,.123,.459,.193,.351,0xa18a70,5)
  }
  curtain(f,0,10.313,.148,3.52,7.968,3,4,{frame:dark,glass:0x465960})
  f.box(0,10.196,.372,3.868,.181,.761,iron)
  f.box(0,11.186,.727,3.836,.073,.074,iron)
  for(let i=-8;i<=8;i++)panel(f,i*.219,10.69,.721,.031,.913,iron)
  for(let i=-1;i<=1;i++)sash(b,f,i*1.294,17.464,.171,1.044,1.655,2)
  pediment(f,19.578,9.622,2.419)
}

function dome(b){
  const f=frame(b,443.365,347.348)
  f.box(0,21.27,0,8.32,2.367,7.659,clay,7)
  f.box(0,22.644,0,6.627,.614,6.275,gold,7)
  f.box(0,25.356,0,5.679,5.398,5.679,clay,7)
  for(let d=0;d<4;d++){
    const q=f.local(0,0,0,d*Math.PI*.5)
    light(b,q,0,25.012,2.875,1.51,3.597,4,7,iron)
    panel(q,0,27.401,2.89,1.643,.601,copper,8)
    for(let s of [-1,1]){
      q.box(s*1.998,25.421,2.792,.695,5.342,.443,gold,7)
      for(let j of [23.147,27.654])q.box(s*1.998,j,2.847,.858,.228,.592,stone,5)
      q.box(s*2.582,22.966,3.213,.787,.667,.619,clay,7)
    }
  }
  f.box(0,28.182,0,6.257,.395,6.257,stone,5)
  f.post(0,28.375,0,3.234,1.346,copper,3.207,8,8)
  f.post(0,29.543,0,3.247,.286,0x7e8478,3.2,16)
  for(let i=0;i<4;i++){
    const a=i*.384,b=(i+1)*.384
    f.post(0,29.792+2.996*Math.sin(a),0,3.112*Math.cos(a),
      2.996*(Math.sin(b)-Math.sin(a)),0x858887,3.112*Math.cos(b),16,1)
    for(let j=0;j<8;j++){
      const q=f.local(0,0,0,j*.7854)
      q.line([0,29.784+3.02*Math.sin(a),3.125*Math.cos(a)],
        [0,29.784+3.02*Math.sin(b),3.125*Math.cos(b)],.049,steelGrey)
    }
  }
  f.post(0,32.716,0,.18,.289,copper,.077,8,8)
}
const steelGrey=0x595f63

function portico(b,labels){
  const f=north(b,marsCourt.x,marsCourt.z),h=marsCourt.h
  layer(b,[[441.7,335.6],[441.7,337.2],[440.87,337.2],[440.87,338.62],[440.35,338.62],
    [440.35,340.34],[446.51,340.34],[446.51,338.57],[445.91,338.57],[445.91,337.2],
    [445.09,337.2],[445.09,335.6]],-.142,5.727,0x806c50,7)
  glassEntry(f,0,h,.118,2.212,2,{h:2.881,frame:0x48392b})
  panel(f,0,4.326,.143,2.202,.596,0x425055,14)
  for(let d of [-1,1]){
    f.post(d*1.434,h-.021,.324,.205,3.834,stone,.177,10,5)
    f.box(d*1.434,h+.122,.324,.492,.316,.478,coping,5)
    f.box(d*1.434,4.699,.324,.481,.226,.437,coping,5)
    f.post(d*1.541,h-.023,.881,.038,.994,iron)
    f.post(d*1.541,.094,2.793,.038,1.016,iron)
    f.line([d*1.541,h+.955,.847],[d*1.541,1.09,2.841],.038,iron)
    f.line([d*1.541,h+.959,.174],[d*1.541,h+.959,.888],.038,iron)
  }
  f.box(0,5.196,-1.965,4.567,.837,5.446,stone,5)
  f.box(0,5.711,-1.938,4.859,.203,5.789,coping,5)
  f.box(0,5.865,-1.918,5.022,.086,5.979,stone,5)
  labels.add(f,0,5.169,.779,2.926,.472,'101 College Street','stone')
  apron(f,0,marsCourt.length-.016,3.764,11.428)
}

function flank(b,west) {
  const p=west?
    [[374.8,341.2],[375.004,355.811],[414.122,355.834],[414.12,341.096],[409.185,341.061],
      [409.203,342.006],[398.571,342.166],[398.333,338.682],[390.335,338.731],[390.567,342.157],
      [379.494,342.373],[379.45,341.229]]:
    [[472.816,341.153],[472.846,355.954],[512.104,355.934],[512.122,340.99],[507.19,340.94],
      [507.17,342.11],[496.546,342.202],[496.466,338.348],[488.58,338.369],[488.722,342.147],
      [478.099,342.223],[478.063,341.171]]
  const high=16.242,body=layer(b,p,-.142,high,gold,7)
  for(const i of [3,5,7,9,11]){
    const f=body[i]
    courses(f,high)
    if(i===7){
      const x=f.w*.5-.549
      for(const d of [-1,1]){
        f.box(x*d,8.006,.038,1.049,15.09,.239,clay,7)
        for(let j=0;j<6;j++)f.box(x*d,.933+.833*j,.116,1.093,.307,.287,stone,5)
      }
      curtain(f,0,8.207,.129,3.814,12.353,3,6,{frame:0x6b7071,glass:0x42565c})
      for(let y of [6.013,10.553]){
        f.box(0,y,.346,4.18,.209,.718,coping,5)
        f.box(0,y+.891,.677,4.052,.066,.059,dark)
        for(let j=-8;j<=8;j++)panel(f,j*.241,y+.466,.68,.021,.839,iron)
      }
      pediment(f,high-.369,f.w+.428,1.936)
    }else if(i===3||i===11){
      const outer=i===3?!west:west
      if(!outer)sash(b,f,0,3.064,.1,1.13,2.446)
      for(const y of [8.207,12.706])sash(b,f,0,y,.094,1.244,2.573)
      const x=i===3?p[4][0]+2.482:p[11][0]+2.433
      b.box(x,17.734,344.411,4.761,3.073,6.127,clay,0,7)
      b.box(x,19.178,344.411,5.036,.289,6.414,gold,0,7)
      const cap=north(b,x,341.335)
      sash(b,cap,0,17.214,.087,1.105,1.352,1)
      for(const sign of [-1,1])cap.box(sign*1.924,17.633,.036,.375,2.639,.181,gold,7)
    }else for(const x of [-3.431,0,3.431])column(b,f,x,false)
  }
  for(const i of [0,2]){
    const q=body[i]
    for(let j of [-4.417,0,4.417])for(const h of [8.119,12.493])sash(b,q,j,h,.082,1.531,2.579)
  }
}

function link(b,west) {
  const p=west?[[414.109,341.082],[414.118,356.195],[424.95,356.195],[424.9,341.061]]:
    [[461.604,341.15],[461.61,356.295],[472.855,356.294],[472.836,341.149]]
  const f=layer(b,p,-.16,6.411,gold,7)[3]
  for(const y of [1.616,5.842,6.215])f.box(0,y,.109,f.w+.122,.198,.413,coping,5)
  for(let i of [-1,0,1])if(west||i!==0)sash(b,f,i*2.776,3.294,.122,1.247,2.277)
  b.box(west?419.493:467.215,9.463,350.216,f.w+.31,6.295,9.416,clay,0,7)
  const back=f.local(0,0,-4.283)
  for(let i=-1;i<=1;i++){
    sash(b,back,i*2.981,7.812,.041,1.473,1.496,1)
    sash(b,back,i*2.981,10.852,.041,1.212,1.196)
  }
  curtain(back,0,14.913,.109,f.w,4.713,5,2,{frame:steelGrey,glass:0x486370})
  b.box(west?419.516:467.217,17.352,351.176,f.w+.344,.189,11.842,steelGrey)
}

function grounds(b) {
  for(const [x,X] of marsBeds){
    const w=X-x
    b.box((x+X)*.5,.436,335.374,w,.91,.719,0x927c61,0,7)
    b.box((x+X)*.5,.932,335.374,w+.06,.122,.814,stone,0,5)
    for(let j=0;j<12;j++){
      const u=x+(j+.5)*w/12
      b.box(u,1.147,335.374,w/12+.047,.339+.091*Math.sin(j*7.74),.746,0x60633b,-.014)
    }
    for(let p of [x,X]){
      b.box(p,1.078,335.374,.728,2.158,.748,gold,0,7)
      b.box(p,2.216,335.374,.837,.159,.875,stone,0,5)
    }
  }
}

function entrance(b,labels,s){
  const f=north(b,s.x,s.z)
  const west=s===marsNorth
  const w=west?3.335:2.22
  apron(f,0,0,west?3.897:2.901,west?17.884:17.886)
  glassEntry(f,0,.094,.218,w,west?3:2,{frame:0x56646b,h:2.456,hood:1.825})
  f.box(0,3.622,.089,w+.442,.689,.319,shadow,7)
  labels.add(f,0,3.624,.257,w+.167,.442,west?'MaRS Discovery District':'MaRS Centre','street')
}

export function marsCollegeWing(b,labels){
  // A long glass roof runs through the block behind the heritage front.
  const atrium=layer(b,[[367.872,345.98],[368.009,373.696],[406.965,373.306],[406.984,366.051],
    [512.079,366.021],[518.196,366.031],[518.052,345.267],[512.12,345.239],[512.103,355.725],
    [374.842,355.714],[375,345.957]],-.127,18.863,0x40545d)
  for(let i=0;i<60;i++){
    const x=369.715+i*2.474
    b.quad([x,18.937,355.615],[x,18.937,366.122],[x+.114,18.937,366.122],[x+.114,18.937,355.615],steelGrey)
  }
  for(let i of [1,5,6,8])curtain(atrium[i],0,9.393,.029,atrium[i].w,18.773,
    Math.ceil(atrium[i].w/2.475),4,{low:true,frame:0x869293})
  centre(b)
  flank(b,true)
  flank(b,false)
  link(b,true)
  link(b,false)
  dome(b)
  portico(b,labels)
  entrance(b,labels,marsNorth)
  entrance(b,labels,marsReturn)
  grounds(b)
}
