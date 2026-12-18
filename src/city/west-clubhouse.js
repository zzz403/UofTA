import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { sides, wall, paving, lip, light } from './west-common.js'
import { gable, casement } from './west-forms.js'

const cream=0xe2d9c3, bronze=0x574537, ash=0xb7afa1, iron=0x403d37
const red=0x974e3a, pale=0xc2beb4, tile=0x443f40, slate=0x464449, green=0x546739

// The low post-war addition predates the 2024 orthophoto. Its canvas
// hood spans the walk to St George and follows the mapped doorway.
function barrel(f,depth){
  const p=(i,v)=>{
    const a=Math.PI*i/10
    return [1.598*Math.cos(a),2.653+.732*Math.sin(a),v]
  }
  for(let i=0;i<10;i++){
    const a=p(i,.013),b=p(i+1,.013),c=p(i+1,depth),d=p(i,depth)
    f.quad(a,b,c,d,i%2?cream:0xd9ceb9)
    f.tri(c,[0,2.653,depth],d,cream)
    f.line(c,d,.026,pale,.026,4)
    for(const v of [2.787,depth-.157]){
      const point=k=>{const [x,y]=p(k,v);return [x*.976,y-.023,v]}
      f.line(point(i),point(i+1),.036,bronze,.036,4)
    }
  }
  f.box(0,2.566,depth,3.231,.208,.122,cream)
  for(const s of sides){
    const u=s*1.553
    f.box(u,2.531,depth*.5,.111,.226,depth,cream)
    f.box(u,2.399,depth*.5,.063,.088,depth,bronze)
    for(const z of [2.787,depth-.157]){
      f.box(u,1.274,z,.071,2.583,.072,iron)
      f.line([u,2.062,z],[u,2.396,z-.476],.026,bronze,.026,5)
    }
  }
}

function entry(b,labels){
  const f=frame(b,-191.05,-680.07,Math.PI*.5)
  const w=9.1,m=1.88
  glassEntry(f,0,.076,.103,1.862,2,{frame:bronze,h:2.432})
  for(const s of sides)casement(b,f,s*1.214,1.324,.091,.427,2.183,1,pale)
  lip(f,m,3.785,.041,w+.162,.31,.318,ash)
  lip(f,m,8.963,.051,w+.142,.316,.29,pale)
  for(const u of [-2.152,2.802,5.933]){
    f.box(u,4.528,.053,.676,8.991,.263,red,3)
    lip(f,u,8.984,.092,.819,.316,.242,cream)
  }
  for(const u of [.325,4.346]){
    const W=u<1?3.796:2.104
    if(u>1)casement(b,f,u,1.982,.045,W,2.731,2,pale,ash,.576)
    curtain(f,u,6.203,.082,W,3.253,u<1?5:3,1,{frame:pale,bar:.074})
    lip(f,u,7.106,.108,W,.114,.14,cream)
    lip(f,u,4.403,.056,W+.194,.169,.224,ash)
  }
  f.box(-1.926,1.657,.236,.554,.537,.184,bronze)
  labels.add(f,-1.92,1.651,.348,.483,.346,'162','stone')
  light(f,0,2.81,.174,.502)
  barrel(f,6.046)
  paving(f,0,3.159,3.137,6.391)
  // Keep a clear strip between the hood and the small retaining wall.
  f.box(-6.842,.377,2.194,9.639,.74,.423,ash,2)
  f.box(-6.841,.772,2.196,9.688,.103,.57,pale,5)
  for(let i=0;i<14;i++){
    const u=-11.176+.67*i
    f.box(u,.668,1.519,.797,.861+(i%3)*.099,.814,i%3?green:0x687e44,9,i*.2)
  }
}

function band(b,{f,w},n){
  const W=w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*W
    const ww=Math.min(2.1,W*.522)
    casement(b,f,u,2.867,.138,ww,2.612,2,pale,ash,.381)
    f.box(u,4.972,.068,ww+.151,1.493,.174,cream,16)
    f.box(u,1.186,.061,ww+.161,.747,.152,ash,15)
    f.box(u,4.184,.091,ww+.216,.097,.267,bronze)
    const a=u+W*.5
    f.box(a,3.21,.061,.378,6.265,.256,red,3)
    lip(f,a,5.823,.017,.455,.098,.202,ash)
  }
  lip(f,w*.5,6.082,.032,w+.22,.217,.251,cream)
  lip(f,w*.5,6.303,.054,w+.32,.116,.266,iron,0)
}

function oldHouse(b,{f,w},n,g=false){
  for(let j=0;j<n;j++){
    const u=(j+.5)*w/n
    for(const y of [3.522,7.344]){
      casement(b,f,u,y,.124,Math.min(w/n*.539,1.46),1.994,2,cream,ash,.612)
      if(y>6)lip(f,u,y+1.125,.037,1.72,.237,.147,red,3)
    }
  }
  for(const y of [1.657,5.663,8.985])lip(f,w*.5,y,.059,w+.063,.171,.181,ash)
  if(g){
    const u=w*.5,width=Math.min(w*.879,6.18)
    gable(f,u,9.229,.272,width,3.515,4.761,red,cream,3,slate)
    casement(b,f,u,10.366,.335,1.409,1.311,2,cream,ash)
    for(let i=1;i<6;i++)for(const s of sides){
      const x=s*i*width/12
      f.box(u+x,12.392-.584*i,.341,.111,.227,.156,cream)
    }
  }
}

function roof(b){
  // Dark hip and a rectangular piece of flashing around the flat centre.
  const f=frame(b,-203.475,-678.368,-.015)
  const p=(u,v,t)=>[u*(t?1.909:7.606),t?12.864:9.187,v*(t?3.127:9.034)]
  for(const s of sides){
    f.quad(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),slate,4)
    f.quad(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),tile,4)
    for(const k of sides)f.line(p(s,k,0),p(s,k,1),.084,bronze,.084,4)
  }
  f.box(0,12.879,0,3.927,.094,6.364,ash,5)
  for(let i=-1;i<=1;i++)f.box(.069,13.021,i*1.649,.573,.291,.704,iron)
  const west=f.local(-12.236,0,3.316,-Math.PI*.5)
  gable(west,0,9.179,5.563,9.623,2.083,12.281,red,bronze,3,tile)
  for(const [u,v] of [[5.86,4.491],[-2.933,-6.413],[3.751,-6.089]]){
    f.box(u,10.522,v,.725,4.618,.853,red,3)
    f.box(u,12.861,v,.912,.194,1.042,ash,5)
  }
}

export function universityWomen(b,labels){
  entry(b,labels)
  band(b,wall(b,-191.6,-667.2,-191.45,-677.4),2)
  band(b,wall(b,-203.9,-667.4,-191.6,-667.2),3)
  oldHouse(b,wall(b,-210.45,-670.05,-203.85,-669.95),2,true)
  oldHouse(b,wall(b,-196.3,-670.55,-196.3,-677.4),2,true)
  oldHouse(b,wall(b,-220.7,-679.65,-220.85,-669.9),3)
  oldHouse(b,wall(b,-220.85,-669.9,-213.5,-669.75),2)
  oldHouse(b,wall(b,-196.8,-687.15,-210.6,-687.35),4,true)
  oldHouse(b,wall(b,-210.6,-687.35,-210.7,-679.5),2)
  oldHouse(b,wall(b,-210.7,-679.5,-220.7,-679.65),3)
  const rear=wall(b,-191.05,-686.5,-196.8,-686.5)
  for(const y of [2.087,6.228])curtain(rear.f,2.774,y,.072,3.996,2.751,4,1,{frame:pale})
  lip(rear.f,rear.w*.5,8.963,.051,rear.w,.319,.292,pale)
  roof(b)
}
