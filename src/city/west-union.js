import { frame } from './geometry.js'
import { panel, glassEntry } from './curtain.js'
import { sash } from './masonry.js'
import { wall, sides, lip, paving, light } from './west-common.js'
import { casement, stairRails } from './west-forms.js'
import { unionDoor } from './west-north-access.js'

const trim=0xe2d9c5, brick=0x9e5943, red=0x854636, dark=0x423832
const ash=0xb7a992, iron=0x373833, tile=0x484648, clay=0xa4664c
const leaf=0x435826, zinc=0x777368, porch=0x796352

// Match the three dormers picked out along the hipped roof. The centre
// crest is a brick segmental curve with a metal coping.
function dormer(f,u,y,v,w,h,d){
  const r=w*.5,lo=y+h-.712
  f.box(u,(y+lo)*.5,v-d*.5,w,lo-y,d,brick,3)
  const top=(k,z,t)=>{
    const a=Math.PI*(k/18-.5)
    return [u+Math.sin(a)*r,lo+.712*Math.pow(Math.cos(a),4)+t,z]
  }
  for(let i=0;i<18;i++){
    const A=top(i,v,0),B=top(i+1,v,0),C=top(i,v,.145),D=top(i+1,v,.145)
    f.quad(A,B,[B[0],lo-.082,v],[A[0],lo-.082,v],brick,3)
    f.quad(A,B,D,C,zinc)
    f.quad(C,D,top(i+1,v-d,.147),top(i,v-d,.147),tile,4)
  }
  for(const s of sides){
    const X=u+s*r
    f.box(X,(y+lo)*.5-.378,v+.057,.424,lo-y+.953,.494,clay,3)
    f.box(X,lo+.086,v+.074,.482,.124,.569,trim,5)
    for(let j=0;j<3;j++)lip(f,X,y-.337-.161*j,v+.138,.621-j*.093,.144,.313-.044*j,red,3)
  }
  const n=w>4?3:2
  for(let i=0;i<n;i++){
    const W=(w-.91)/n
    sash(f,u+(i-(n-1)*.5)*W,y+.839,v+.032,W-.123,1.482,{trim,frame:trim,vertical:3,horizontal:4,sill:false})
  }
  for(const Y of [y-.051,y+1.719])lip(f,u,Y,v-.027,w-.577,.188,.252,trim)
}

function entrance(b,labels){
  const {x,z,h,a,n,pad,d,w}=unionDoor
  const f=frame(b,x,z,a)
  stairRails(f,h,n,pad,d,w,iron)
  glassEntry(f,0,h,.124,1.731,2,{frame:dark,h:2.212,glass:0x343638})
  sash(f,0,3.157,.173,1.68,.941,{trim,frame:trim,vertical:5,horizontal:2,sill:false})
  for(const s of sides){
    f.box(s*1.134,1.996,.143,.351,3.872,.322,trim,5)
    for(const y of [.394,3.627])f.box(s*1.128,y,.218,.506,.287,.419,ash,5)
    f.line([s*1.692,3.948,.484],[0,4.581,.484],.099,trim,.107,4,5)
  }
  f.tri([-1.593,3.941,.437],[1.593,3.941,.437],[0,4.535,.437],ash,5)
  lip(f,0,3.83,-.062,3.109,.23,.588,trim)
  light(f,0,3.638,.361,.452)
  f.box(2.154,1.269,2.338,1.117,1.461,.164,trim,5)
  for(const s of sides)f.post(2.155+s*.596,.046,2.324,.047,2.021,iron,.047,6)
  labels.add(f,2.154,1.591,2.442,1.061,.241,'Graduate Students’ Union')
  labels.add(f,2.154,.751,2.439,1.102,.213,'16 Bancroft','stone')
  paving(f,0,3.286,2.719,3.522)
}

function porchRail(b,f,u,v,w){
  for(const y of [.189,1.247])f.box(u,y,v,w,.143,.097,porch,10)
  const n=Math.round(w/.169)
  b.level=1
  for(let j=0;j<n;j++)panel(f,u+(j-(n-1)*.5)*w/n,.714,v+.038,.113,.962,porch,10)
  b.level=0
  for(const s of sides)f.box(u+s*(w*.5-.062),.684,v,.167,1.349,.164,wood,10)
}
const wood=0x75634f

function terrace(b,labels){
  const f=frame(b,-428.979,-2.853,-.007)
  f.box(0,.071,2.371,8.145,.132,4.731,porch,10)
  porchRail(b,f,0,4.76,8.16)
  for(const s of sides)porchRail(b,f.local(s*4.008,0,2.42,s*Math.PI*.5),0,0,4.638)
  labels.add(f,1.909,.745,4.852,2.255,.485,'G.S.U. Pub','stone')
  for(let j=0;j<9;j++){
    const u=j*.854-3.349
    f.box(u,1.297,4.638,.896,.292,.399,wood,10)
    f.post(u,1.412,4.617,.369,.251,leaf,.437,6,9)
    for(let k=0;k<3;k++)f.post(u+.212*Math.sin(j+k*2),1.622,4.688+.147*Math.cos(k*2),.088,.108,j%2?0x865045:0xc3b055,.111,5,9)
  }
  for(const u of [-2.591,0,2.609]){
    f.box(u,.944,2.437,1.775,.112,.876,wood,10)
    for(const s of sides){
      f.box(u+s*.745,.562,2.434,.104,.872,.658,iron)
      f.box(u,.558,2.438+s*.808,1.772,.091,.297,wood,10)
      for(const t of sides)f.box(u+t*.655,.366,2.439+s*.801,.085,.443,.104,iron)
    }
  }
}

function oriel(f,u,y){
  for(const [x,v,a,w] of [[0,.47,0,1.233],[-.887,.262,-.674,.687],[.887,.262,.674,.687]]){
    const g=f.local(u+x,0,v,a)
    g.box(0,y,-.196,w+.048,2.289,.422,ash,5)
    sash(g,0,y,.027,w-.114,2.061,{trim,frame:trim,vertical:w>1?3:2,horizontal:4})
    lip(g,0,y+1.132,-.093,w+.112,.113,.293,trim)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.407
    f.box(u+x,y+1.343-.071*x*x,.096,.388,.342,.167,clay,3,x*.17)
  }
  for(const s of sides)f.box(u+s*.532,y-1.269,.163,.219,.34,.415,ash,5)
}

export function graduateUnion(b,labels){
  entrance(b,labels)
  terrace(b,labels)
  const front=wall(b,-434.1,-2.9,-419.4,-2.8),f=front.f
  panel(f,front.w*.5,3.531,.053,front.w,7.094,brick,3)
  for(const u of [2.97,7.316]){
    oriel(f,u,2.874)
    casement(b,f,u,.916,.128,1.847,.721,3,dark,ash)
  }
  for(const u of [.363,front.w-.363]){
    for(let i=0;i<13;i++)f.box(u,.413+i*.429,.127,i%2?.641:.911,.347,.253,clay,3)
  }
  lip(f,7.36,5.187,.101,14.866,.204,.356,ash)
  for(let i=0;i<25;i++)f.box(.158+i*.595,6.898,.247,.171,.422,.521,trim,5)
  lip(f,7.342,7.135,.041,14.917,.22,.609,iron,0)
  dormer(f,7.181,6.828,.637,4.638,3.114,4.976)
  for(const [x,z,X,Z] of [[-433.85,-31.35,-434.1,-2.9],[-419.4,-2.8,-419.2,-31.2]]){
    const side=wall(b,x,z,X,Z),w=side.w
    for(let i=0;i<7;i++){
      const u=(i+.5)*w/7
      casement(b,side.f,u,3.348,.137,1.856,2.556,3,trim,ash,.607)
      panel(side.f,u,.754,.159,1.618,.663,iron,16)
    }
    dormer(side.f,x< -430?w-7.953:7.953,6.933,.226,3.638,2.667,4.928)
    lip(side.f,w*.5,7.12,.074,w+.321,.197,.369,iron,0)
    if(x< -430){
      glassEntry(side.f,w/7,.069,.142,1.592,1,{frame:dark})
      porchRail(b,side.f,1.736,.783,2.206)
      porchRail(b,side.f,5.782,.783,1.052)
    }
  }
  const back=wall(b,-420.5,-36.1,-432.45,-36.2)
  for(let i=0;i<4;i++)casement(b,back.f,1.445+i*2.919,1.553,.081,1.647,1.047,2,trim,ash)
  lip(back.f,5.921,3.053,.071,12.078,.201,.175,iron,0)
}
