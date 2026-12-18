import { frame } from './geometry.js'
import { curtain, glassEntry, panel, parapet } from './curtain.js'
import { sash, arch, slate } from './masonry.js'
import { wall, paving, sides, lip, light } from './west-common.js'
import { gable, casement, stairRails } from './west-forms.js'
import { gluskin, gluskinLink } from './west-north-access.js'

const umber=0x8d5945, bronze=0x503c31, red=0x9c5444, cream=0xd6c9af
const trim=0x444342, wood=0x593527, glass=0x304552, zinc=0x7d8a89
const corten=0x91442b, modern=0x8f6151, stone=0xb49f83, iron=0x343636
const turn=Math.PI/2

export function gluskinStyle(x,z){
  if(x< -233.1 || z< -575.135)return 23
  if(x> -219.961&&z> -558.563)return 24
  if(x> -202.356&&z> -566&&z< -558.563)return 6
  if(x> -200.81&&z> -574.83)return 24
  return 0
}

function porch(f,labels){
  const {w,h,n,pad,d}=gluskin
  stairRails(f,h,n,pad,d,w,iron)
  f.box(0,h+1.421,.073,1.822,2.843,.184,wood,10)
  for(const s of sides){
    const u=.387*s
    f.box(u,h+1.336,.173,.747,2.616,.142,0x744028,10)
    sash(f,u,h+1.689,.238,.435,1.379,{trim:wood,vertical:1,horizontal:1,sill:false})
    f.box(u,h+.498,.264,.443,.629,.065,wood,10)
    f.post(s*.126,h+.791,.307,.028,.516,0xbe9a61,.028,6)
    const x=1.407*s
    f.box(x,h*.5,1.153,.376,h+.073,.447,stone,5)
    f.box(x,h+1.507,1.159,.232,3.151,.278,cream,5)
    f.box(x,h+1.498,1.221,.126,2.591,.227,stone,5)
    for(const y of [h+.151,h+2.722])f.box(x,y,1.151,.326,.29,.315,cream,5)
    arch(f.local(x,0,.594,s*turn),0,3.768,.139,.501,.341,.162,.229,cream,9)
  }
  arch(f,0,3.754,1.367,1.281,.477,.16,.211,cream,13)
  f.box(0,4.469,.64,3.202,.473,1.44,stone,5)
  f.box(0,4.756,.671,3.442,.151,1.538,cream,5)
  for(let i=0;i<12;i++)panel(f,(i-5.5)*.233,4.497,1.389,.113,.226,bronze)
  labels.add(f,0,4.421,1.401,2.617,.361,'Max Gluskin House','stone')
  light(f,0,4.183,.75,.414)
  sash(f,0,7.026,.086,1.259,2.006,{trim:cream,frame:cream,vertical:1,horizontal:2})
  for(const s of sides)f.box(.754*s,7.064,.081,.206,2.539,.201,umber,17)
  paving(f,0,5.853,2.911,5.176,0xb6ada1)
}

function veranda(f){
  const y=9.118
  f.box(0,10.577,.967,3.936,3.027,1.895,0x724636,3)
  f=f.local(0,0,1.214)
  f.box(0,10.577,.682,3.936,3.027,.303,0x724636,3)
  sash(f,0,10.522,.839,1.802,2.332,{trim:bronze,vertical:2,horizontal:2,sill:false})
  f.box(0,y,.353,4.405,.302,3.066,stone,5)
  f.box(0,y+.177,1.75,4.531,.147,.352,cream,5)
  for(const s of sides){
    const x=s*1.829
    f.box(x,y+1.476,1.583,.186,2.782,.213,cream)
    f.box(x,y+.633,1.589,.247,.909,.244,cream)
    f.box(x,y+.588,1.158,.106,.82,.921,cream)
    f.box(x,y+2.492,1.594,.27,.316,.289,cream)
    f.box(x,y+.939,1.691,.264,.168,.289,cream)
    const A=[x,y+1.631,1.69],B=[x*.62,y+2.328,1.693]
    f.line(A,B,.061,cream,.061,5)
    f.line([x,y+2.041,1.74],[x*.858,y+2.38,1.741],.049,cream,.049,5)
  }
  parapet(f,0,y+.137,1.701,3.627,.823,cream)
  for(let j=-7;j<=7;j++){
    const u=j*.227,Y=y+.553
    f.quad([u-.093,Y,1.716],[u,Y+.296,1.716],[u+.093,Y,1.716],[u,Y-.298,1.716],cream)
  }
  arch(f,0,y+1.638,1.762,1.719,1.009,.128,.211,cream,15)
  f.box(0,11.893,1.572,3.754,.159,.217,cream)
  f.tri([-1.894,11.898,1.584],[0,13.379,1.584],[1.894,11.898,1.584],umber,3)
  for(let i=0;i<7;i++){
    const x=(i-3)*.221
    panel(f,x,12.204,1.61,.089,.19,cream)
  }
  for(const s of sides){
    const l=[s*2.603,y-.115,1.928],a=[0,13.659,1.928]
    f.quad(l,a,[0,13.661,-3.162],[l[0],9.129,-3.162],slate,4)
    f.line(l,a,.142,cream,.141,4)
    f.line([l[0],9.017,-3.162],l,.116,cream,.116,5)
  }
}

export function gluskinHouse(b,labels){
  const {x,z,a}=gluskin
  porch(frame(b,x,z,a),labels)
  const g=frame(b,-197.992,-568.53,a)
  veranda(g)
  for(const [x,z,X,Z,n] of [[-197.25,-566.7,-196.57,-567.35,1],[-196.57,-567.35,-196.54,-569.65,2],[-196.54,-569.65,-197.2,-570.31,1]]){
    const {f,w}=wall(b,x,z,X,Z)
    const W=n===2?1.286:.482
    const u=w*.5
    f.box(u,4.767,-.033,w+.094,8.539,.264,0xa25d47,3)
    for(const y of [3.228,6.946]){
      sash(f,u,y,.146,W,2.287,{trim:cream,frame:cream,vertical:1,horizontal:2,glass:0x3c4042})
      f.box(u,y+1.336,.128,W+.372,.283,.217,umber,17)
      lip(f,u,y-1.308,.064,W+.44,.184,.316,base)
    }
    for(const Y of [1.64,4.791,8.558,9])lip(f,u,Y,.03,w+.234,.184,.211,umber,17)
    lip(f,u,.771,.05,w,1.481,.248,base,2)
    casement(b,f,u,.912,.297,W,.646,n,cream,stone)
  }
  const front=frame(b,-198.05,-572.867,a)
  gable(front,0,9.938,-.021,2.012,1.492,2.725,red,cream,3,slate)
  front.box(0,9.648,-.541,1.86,1.619,1.225,red,3)
  sash(front,0,9.815,.084,1.109,1.142,{trim:cream,vertical:1,horizontal:2,frame:cream})
  const side=wall(b,-214.4,-565.06,-197.65,-565.85)
  const {f,w}=side
  for(const x of [w-1.612,w-4.032]){
    for(const y of [3.241,6.948])sash(f,x,y,.081,1.154,2.137,{trim:stone,frame:cream,vertical:1,horizontal:2})
  }
  lip(f,w-2.667,9.052,.062,5.623,.217,.355,cream)
  const P=[0,9.122,.218],Q=[w,9.122,.218],R=[w-2.881,13.573,-3.369],S=[.012,13.573,-3.369]
  f.quad(P,Q,R,S,slate,4)
  f.box(w-1.777,10.276,-1.331,.531,3.789,.646,red,3)
  f.box(w-1.778,12.207,-1.331,.621,.188,.746,base,5)
}

const base=0x695146
function weathering(b,f,w,n,height=13.506){
  panel(f,w*.5,height*.5,.049,w,height,corten,17)
  const size=w/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*size
    panel(f,u,height*.5,.067,size-.049,height,(j%2?0x96503a:0xa15a40),17)
    panel(f,u,8.597,.082,1.168,9.702,glass,14)
    b.level=1
    for(const s of sides){
      const X=u+.599*s
      f.quad([X,3.781,.059],[X,13.464,.059],[X,13.464,.259],[X,3.781,.259],bronze)
    }
    for(const y of [4.177,7.961,11.957])panel(f,u,y,.117,1.214,.086,trim)
    b.level=0
  }
  lip(f,w*.5,13.521,.037,w,.132,.18,zinc)
}

export function gluskinCourt(b,labels){
  const {x,z,a,w,h,n,pad,d}=gluskinLink
  const stair=frame(b,x,z,a)
  stairRails(stair,h,n,pad,d,w,iron)
  paving(stair,0,4.818,w+.17,5.172)
  const g=wall(b,-200.15,-558.55,-200.15,-565.85)
  curtain(g.f,g.w*.5,4.561,.031,g.w,7.591,7,2,{frame:iron,glass,bar:.074,depth:.115,slab:.31})
  glassEntry(stair,0,h,.174,1.789,2,{frame:iron,glass})
  stair.box(0,h+2.609,.186,1.483,.342,.125,iron)
  labels.add(stair,0,h+2.609,.257,1.445,.314,'Economics')
  lip(g.f,g.w*.5,8.384,.06,g.w+.19,.143,.254,trim)
  const tall=wall(b,-198.05,-575.6,-198.05,-582.2)
  const t=tall.f
  curtain(t,tall.w*.5,6.749,.053,tall.w,13.417,6,3,{frame:iron,glass:0x456268,bar:.074,slab:.376})
  t.box(1.561,2.131,.146,3.103,4.16,.327,0x978374,15)
  for(const u of [.089,tall.w-.052])t.box(u,6.798,.154,.141,13.377,.273,trim)
  for(const y of [4.067,8.573,13.463])lip(t,tall.w*.5,y,.091,tall.w,.109,.226,zinc)
  const ret=wall(b,-198.05,-582.2,-201.4,-582.2)
  curtain(ret.f,ret.w*.5,6.779,.074,ret.w,13.448,3,3,{frame:iron,glass,slab:.378})
  for(const [X,Z,U,V,N] of [[-201.4,-582.2,-243.55,-582.35,12],[-243.55,-582.35,-243.65,-550.7,9],[-233.55,-550.9,-233.5,-572.5,6],[-233.4,-572.8,-218.021,-572.712,4]]){
    const {f,w}=wall(b,X,Z,U,V)
    weathering(b,f,w,N)
  }
  const inner=wall(b,-233.55,-550.9,-233.5,-572.5)
  curtain(inner.f,inner.w*.5,2.002,.143,inner.w-.56,3.969,16,1,{frame:trim,glass,low:true})
  const east=wall(b,-196.55,-548.85,-196.5,-558.35)
  const south=wall(b,-215.35,-548.85,-196.55,-548.85)
  for(const {f,w} of [east,south]){
    const N=w<11?3:6
    for(let j=0;j<N;j++){
      const u=(j+.5)*w/N
      for(const y of [2.81,6.529])casement(b,f,u,y,.154,1.301,2.036,2,bronze,stone,.673)
      panel(f,u,.918,.176,1.337,.464,iron,16)
    }
    lip(f,w*.5,9.367,.089,w,.19,.273,stone)
  }
  const ext=wall(b,-239.9,-547.45,-233.5,-547.45)
  curtain(ext.f,ext.w*.5,6.662,.089,ext.w-.227,13.324,6,3,{frame:iron,glass,slab:.463})
}
