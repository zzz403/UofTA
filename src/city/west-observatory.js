import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { limestone, arch, sash } from './masonry.js'
import { sides, wall, paving, lip } from './west-common.js'
import { fan, casement, stairRails } from './west-forms.js'
import { observatory } from './west-north-access.js'

const grey=0xb0a28b, ash=0xbfb19e, sand=0xd7c7ae, base=0x958874
const oak=0x744329, bronze=0x754f32, iron=0x373938, copper=0x5e756f
const dark=0x373330, glass=0x405260, roof=0x975c4c, edge=0xd6ccbb

function gate(f,labels){
  const {h,n,d,w}=observatory,pad=observatory.pad+.644
  stairRails(f,h,n,pad,d,w,iron)
  for(const s of sides){
    const u=s*2.134
    f.box(u,(h+.583)*.5,pad*.5,.441,h+.583,pad+.051,grey,2)
    f.box(u,h+.624,pad*.5,.523,.159,pad+.187,limestone,5)
    for(let j=0;j<5;j++){
      const y=h+.681-(j*3+1)*.153
      f.box(u,y*.5,pad+3*d*(j+.5),.451,y,3*d+.05,ash,2)
    }
    const a=[u,h+.656,pad+d*.51],c=[u,.714,pad+(n+.516)*d]
    f.line(a,c,.323,limestone,.323,4,5)
    f.box(u,.543,pad+n*d,.493,1.091,.57,base,5)
    const x=s*2.747
    f.box(x,1.063,9.493,.699,2.129,.753,ash,2)
    f.box(x,2.131,9.493,.771,.147,.821,sand,5)
    f.post(x,2.197,9.493,.511,.39,sand,.097,4,5)
    f.box(x,1.382,9.895,.378,.596,.057,bronze)
    const L=11.621
    for(let j=0;j<3;j++){
      const X=s*(2.793+L*(j+.5)/3)
      const W=L/3-.316
      f.box(X,.371,9.486,W,.056,.062,iron)
      f.box(X,1.823,9.486,W,.076,.081,iron)
      for(let i=0;i<24;i++){
        const q=X+W*((i+.5)/24-.5)
        panel(f,q,1.096,9.509,.043,1.678,iron)
        f.tri([q-.057,1.911,9.514],[q+.057,1.911,9.514],[q,2.056,9.514],iron)
      }
      const P=s*(2.793+(j+1)*L/3)
      f.box(P,1.037,9.482,.397,2.081,.429,ash,2)
      f.post(P,2.06,9.478,.267,.231,limestone,.043,4,5)
    }
  }
  labels.add(f,-2.749,1.398,9.936,.349,.207,'315','stone')
  f.box(-6.005,1.193,9.678,1.847,.787,.197,0x782f28)
  labels.add(f,-6.004,1.198,9.79,1.751,.668,'Munk School')
  paving(f,0,9.933,4.657,6.261)
}

function portal(b,f,labels){
  gate(f,labels)
  const h=observatory.h,v=.68
  f.box(0,6.312,.227,5.754,12.678,.752,0xc1b09a,2)
  const top=12.451
  f.tri([-2.882,top,.608],[0,14.281,.608],[2.882,top,.608],0xc4b299,2)
  for(const s of sides){
    f.line([s*2.979,12.483,.664],[0,14.336,.664],.163,grey,.163,4,5)
    f.box(s*2.783,12.368,.681,.429,.354,.349,grey,5)
  }
  f.box(0,14.297,.587,.542,.319,.544,grey,5)
  lip(f,0,2.563,.579,5.736,.249,.212,grey)
  for(const s of sides){
    const u=.542*s
    f.box(u,h+1.103,v,1.092,2.226,.149,oak,10)
    sash(f,u,h+1.602,v+.084,.79,.807,{trim:bronze,frame:bronze,vertical:2,horizontal:1,sill:false,glass:0x212c33})
    for(const x of [u-.217,u+.217])for(const y of [.29,.833]){
      f.box(x,h+y,v+.103,.361,.424,.062,0x925c35,10)
      panel(f,x,h+y,v+.143,.267,.318,oak,10)
    }
    f.post(.186*s,h+.872,v+.214,.029,.412,0xe5b969,.029,6)
  }
  const spring=h+2.197
  fan(f,0,spring,v,1.091,1.067,.193,grey,2,15,bronze)
  // Nested archivolts, colonnettes and alternating carved dentils.
  for(const [r,t,z,col] of [[1.233,.172,.995,limestone],[1.416,.197,1.048,grey],[1.613,.332,1.105,sand],[1.939,.17,1.163,base],[2.108,.138,1.208,limestone]]){
    arch(f,0,spring,z,r,r,t,z-.529,col,19,5)
    for(const s of sides){
      const x=(r+t*.5)*s
      f.post(x,h+.077,z-.101,t*.517,2.071,col,t*.516,8,5)
      for(const y of [h+.171,spring-.103])f.box(x,y,z-.166,t+.048,.213,.372,col,5)
    }
  }
  b.level=1
  for(let i=0;i<23;i++){
    const angle=(i+.5)*Math.PI/23
    const p=(a,d)=>[Math.cos(angle+a)*d,spring+Math.sin(angle+a)*d,1.127]
    f.quad(p(-.035,1.681),p(.035,1.681),p(.035,1.911),p(-.035,1.911),i%2?base:0xa58f73,5)
  }
  b.level=0
  lip(f,0,7.67,.629,3.352,.172,.418,base)
  for(let j=-1;j<=1;j++){
    const x=j*.965
    sash(f,x,8.479,v,.569,1.38,{trim:grey,vertical:1,horizontal:2,frame:edge,sill:false})
    fan(f,x,9.174,v,.298,.397,.179,sand,5,9,edge)
  }
  for(const j of [-1.5,-.5,.5,1.5]){
    f.post(j*.966,7.756,.911,.112,1.371,ash,.098,7,5)
    f.box(j*.966,9.122,.912,.323,.155,.263,grey,5)
  }
  for(const s of sides){
    const x=s*.401
    casement(b,f,x,11.637,v,.511,.947,1,base,grey)
    fan(f,x,12.111,v,.274,.332,.131,sand,5,9)
  }
}

function lights(b,f,u){
  casement(b,f,u,4.198,.072,1.056,2.591,1,edge,sand,.728)
  casement(b,f,u,8.612,.067,1.081,2.226,1,edge,sand,.628)
  for(const y of [4.201,8.617]){
    const h=y<6?2.751:2.426
    for(const s of sides)f.box(u+s*.618,y,.096,.16,h,.211,grey,5)
    lip(f,u,y+h*.5,.051,1.462,.201,.186,ash,5)
  }
}

function cornice(f,w){
  lip(f,w*.5,2.496,.02,w,.237,.223,sand)
  lip(f,w*.5,10.546,.048,w,.218,.255,grey)
  lip(f,w*.5,11.011,.044,w+.367,.193,.484,sand)
  lip(f,w*.5,11.228,.054,w+.56,.201,.567,copper,8)
  const n=Math.round(w/.628)
  for(let j=0;j<n;j++)f.box((j+.5)*w/n,10.764,.248,.22,.286,.353,ash,5)
}

// The meteorological station on Bloor is distinct from the Munk centre
// on Devonshire. Retain the passage and its neighbour at the south end.
export function observatoryHouse(b,labels){
  const f=frame(b,-79.156,-695.548,observatory.a)
  portal(b,f,labels)
  const width=14.046
  for(const s of sides){
    const u=s*(width+3.042)*.5
    const side=f.local(u-(width-3.042)*.5,0,0)
    cornice(side,width-3.042)
    for(let j=0;j<4;j++)lights(b,f,s*(4.528+j*1.846))
    for(let j=0;j<3;j++)casement(b,f,(j*2.786+5.12)*s,1.241,.088,1.704,1.283,2,iron,sand)
  }
  const west=wall(b,-93.2,-695.8,-93.7,-676.8)
  cornice(west.f,west.w)
  for(let i=0;i<6;i++)lights(b,west.f,2.612+i*2.812)
  const south=wall(b,-93.7,-676.8,-64.8,-677)
  cornice(south.f,south.w)
  for(let j=0;j<10;j++){
    const u=(j+.5)*south.w/10
    if(j>=7)lights(b,south.f,u)
    else casement(b,south.f,u,9.207,.298,1.162,1.831,1,edge,sand,.541)
  }
  for(const p of [[-64.9,-690.9,-65.1,-695.3],[-64.8,-677,-64.7,-681.5]]){
    const {f,w}=wall(b,...p)
    lights(b,f,w*.5)
    cornice(f,w)
  }
  const left=-14.411,right=14.919
  const A=[left,11.196,.612],B=[right,11.196,.612],C=[right,11.196,-19.388],D=[left,11.196,-19.388]
  const E=[-5.322,14.53,-9.237],F=[5.487,14.53,-9.237]
  f.quad(A,B,F,E,roof,4)
  f.quad(D,C,F,E,roof,4)
  f.tri(A,D,E,roof,4)
  f.tri(B,C,F,roof,4)
  for(const [p,q] of [[A,E],[B,F],[C,F],[D,E],[E,F]])f.line(p,q,.089,bronze,.089,5)
  for(const s of sides){
    const a=[s*2.957,12.462,.771],c=[0,14.366,.771]
    f.quad(a,c,[0,14.546,-9.277],[a[0],14.013,-8.384],roof,4)
    f.quad(a,[a[0],11.112,.669],[a[0],11.112,-8.384],[a[0],14.013,-8.384],grey,2)
    f.box(s*4.384,13.468,-12.018,.787,3.818,.937,grey,2)
    f.box(s*4.384,15.411,-12.018,.973,.23,1.093,sand,5)
  }
}

export function observatoryDome(b){
  const f=frame(b,-65.173,-686.217,0)
  const R=4.652,n=20
  f.post(0,.082,0,R,12.427,ash,R,n,2)
  f.post(0,11.491,0,R+.058,.276,grey,R+.265,n,5)
  f.post(0,12.183,0,R+.105,.337,limestone,R+.537,n,5)
  f.post(0,12.484,0,R+.536,.118,copper,R+.534,n,8)
  f.post(0,12.538,0,R+.029,1.349,base,R+.03,n,2)
  for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n
    const g=f.local(0,0,0,a)
    g.box(0,12.015,R+.083,.248,.533,.589,sand,5)
    g.box(0,13.278,R+.074,.122,.945,.198,grey,5)
    for(let k=0;k<2;k++)panel(g,(k-.5)*.579,13.211,R+.066,.386,.487,dark)
    if(j>0&&j<10&&j%2===1){
      casement(b,g,0,8.549,R,.663,1.671,1,grey,limestone,.601)
      fan(g,0,9.383,R,.323,.339,.133,sand,5,7)
    }
  }
  f.post(0,13.822,0,R+.079,.213,copper,R+.12,n,8)
  const point=(i,j,d=0)=>{
    const a=i*Math.PI*2/n,t=j*Math.PI/14,r=(R+d)*Math.cos(t)
    return [r*Math.sin(a),13.971+3.764*Math.sin(t),r*Math.cos(a)]
  }
  for(let j=0;j<7;j++)for(let i=0;i<n;i++){
    const a=point(i,j),c=point(i+1,j),d=point(i+1,j+1),e=point(i,j+1)
    if(j===6)f.tri(a,c,d,steelPanel,5)
    else f.quad(a,c,d,e,i%3===1?0xa9b4b9:steelPanel,5)
    if(i%2===0)f.quad(point(i-.029,j,.034),point(i+.029,j,.034),point(i+.029,j+1,.034),point(i-.029,j+1,.034),copper)
  }
  f.post(0,17.609,0,.531,.227,copper,.153,9,8)
}
const steelPanel=0xacb2b3
