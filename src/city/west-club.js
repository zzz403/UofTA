import { frame } from './geometry.js'
import { sash, arch, limestone } from './masonry.js'
import { panel, parapet } from './curtain.js'
import { sides, paving, wall, lip, light } from './west-common.js'
import { casement, stairRails, fan } from './west-forms.js'
import { facultyClub } from './west-north-access.js'

const cream=0xe6d7bc, casing=0xd0c2a5, brown=0x513e33, iron=0x3f3b35
const brass=0xd6b475, brick=0xab6c57

function clubPorch(f,labels){
  const {h,n,w,d,pad}=facultyClub
  stairRails(f,h,n,pad,d,w,iron)
  const Y=h+1.228
  panel(f,0,Y,.037,2.261,2.563,0x211917)
  for(const s of sides){
    const u=s*1.221,v=1.362
    f.box(u,h*.5,v,.69,h+.114,.68,0xac967a,5)
    f.box(u,h+.12,v,.647,.208,.637,limestone,5)
    f.post(u,h+.224,v,.299,.123,cream,.258,10,5)
    f.post(u,h+.332,v,.235,3.344,cream,.197,12,5)
    f.post(u,h+3.676,v,.207,.162,casing,.296,12,5)
    f.box(u,h+3.897,v,.608,.138,.601,limestone,5)
    f.box(u,h+1.99,.122,.522,3.966,.351,limestone,5)
    for(const y of [h+.147,h+3.766])f.box(u,y,.143,.576,.181,.403,casing,5)
    f.box(s*.44,Y,.092,.877,2.44,.126,brown,10)
    sash(f,s*.442,Y+.131,.132,.707,1.966,{trim:brown,vertical:2,horizontal:5,frame:casing,sill:false})
    f.post(s*.142,Y-.176,.247,.022,.426,brass,.022,6)
    for(const y of [Y-.176,Y+.249])f.box(s*.142,y,.213,.061,.069,.095,brass)
    f.box(s*1.469,.414,2.216,.392,.747,1.672,limestone,5)
    f.box(s*1.469,.806,2.229,.462,.129,1.764,cream,5)
  }
  sash(f,0,h+2.827,.084,1.793,.543,{trim:brown,vertical:7,horizontal:1,sill:false})
  f.box(0,h+3.49,.123,1.955,.556,.308,brown,10)
  labels.add(f,0,h+3.49,.287,1.865,.36,'Faculty Club','stone')
  f.box(0,5.037,.851,3.287,.29,1.858,casing,5)
  f.box(0,5.236,.851,3.439,.156,1.932,cream,5)
  parapet(f,0,5.294,1.714,3.213,.789,iron)
  for(const s of sides)parapet(f.local(s*1.615,0,.897,s*Math.PI/2),0,5.294,0,1.635,.789,iron)
  light(f,0,4.869,1.228,.371)
  paving(f,0,5.751,2.416,6.447)
  f.box(2.138,1.407,.328,.453,.633,.176,brass)
  labels.add(f,2.138,1.409,.431,.39,.28,'41','stone')
}

function clubWindow(f,u,upper,rounded=false){
  const bottom=upper?5.736:1.636
  const h=upper?(rounded?1.894:2.183):2.562
  const w=rounded?1.373:1.123
  sash(f,u,bottom+h*.5,.028,w,h,{trim:cream,vertical:3,horizontal:upper?5:6,frame:casing})
  const top=bottom+h
  if(rounded){
    fan(f,u,top,.031,.697,.721,.224,casing,5,13,cream)
    arch(f,u,top,.247,.911,.943,.057,.144,cream,13)
    parapet(f,u,bottom-.097,.42,1.474,.833,iron)
    for(const s of sides)f.box(u+s*.731,bottom+.697,.273,.037,.045,.347,iron)
  }else{
    f.box(u,top+.172,.083,w+.36,.253,.211,brick,3)
    f.box(u,top+.172,.16,.249,.394,.164,cream,5)
    f.box(u,top+.328,.12,.311,.089,.223,casing,5)
  }
}

function clubCornice(b,f,w,bays=0){
  const u=w*.5
  lip(f,u,.672,0,w,1.396,.098,0xb9ac99,5)
  lip(f,u,1.349,0,w,.147,.192,casing)
  lip(f,u,5.361,0,w,.183,.162,cream)
  lip(f,u,9.387,0,w,.136,.226,casing)
  lip(f,u,9.84,0,w+.723,.201,.637,casing)
  lip(f,u,9.983,0,w+.797,.104,.692,cream)
  lip(f,u,10.974,0,w+.071,.151,.176,limestone)
  if(!bays)return
  const N=Math.ceil(w/.513)
  for(let j=0;j<N;j++)f.box((j+.5)*w/N,9.592,.209,.18,.281,.526,cream,5)
  for(let j=0;j<bays;j++){
    const x=(j+.5)*w/bays
    f.box(x,10.493,.056,1.589,.624,.143,cream,5)
    panel(f,x,10.502,.132,1.362,.463,0x7c6457)
    b.level=1
    for(let i=-3;i<=3;i++)panel(f,x+i*.178,10.51,.159,.092,.455,cream,5)
    b.level=0
  }
}

function clubFlag(f){
  const u=0,y=15.123,v=-.681
  f.post(u,10.451,v,.053,4.872,casing,.031,7)
  f.post(u,15.327,v,.076,.108,brass,.052,8)
  const point=(a,t)=>[u+1.973*a,y-.16*a+.99*(t-1),v+.123*Math.sin(6.65*a)]
  for(let j=0;j<4;j++){
    const a=j/4,e=(j+1)/4
    f.quad(point(a,0),point(a,1),point(e,1),point(e,0),j===0||j===3?0xb62229:0xfff8f0)
  }
  const shape=[[0,-.395],[.027,-.188],[.181,-.22],[.138,-.169],[.337,-.026],[.26,.001],[.294,.133],[.177,.082],[.13,.147],[.084,.003],[.117,.269],[.06,.207],[0,.371]]
  for(const s of sides)for(const sign of sides){
    const at=([a,t])=>{const p=point(.5+a*s*.554,.5+t);p[2]+=.037*sign;return p}
    for(let i=1;i<shape.length;i++)f.tri(at([0,0]),at(shape[i]),at(shape[i-1]),0xb32024)
  }
}

// The former Primrose Club has seven bays and a raised two-column porch.
// Its plainer southwest wing and service doors face the rear court.
export function clubHouse(b,labels){
  const {x,z,a}=facultyClub,f=frame(b,x,z,a)
  clubPorch(f,labels)
  clubCornice(b,f.local(-9.604,0,0),19.204,7)
  clubWindow(f,0,true,true)
  arch(f,0,10.92,.247,1.377,.339,.157,.418,limestone,13)
  for(let j=0;j<12;j++){
    const p=i=>[1.376*Math.cos(i*Math.PI/12),10.921+.34*Math.sin(i*Math.PI/12),.112]
    f.tri([0,10.918,.112],p(j),p(j+1),brick,3)
  }
  clubFlag(f)
  for(const s of sides)for(let j=1;j<=3;j++){
    const u=s*2.696*j
    clubWindow(f,u,true,j===2)
    if(s===-1&&j===3){
      f.box(u,1.621,.071,1.457,2.951,.191,brown,10)
      sash(f,u,1.82,.168,1.02,1.936,{trim:brown,frame:casing,vertical:3,horizontal:5})
      f.box(u,3.174,.194,1.873,.349,.498,casing,5)
      for(const side of sides)f.box(u+side*.812,1.551,.154,.213,3.038,.344,limestone,5)
    }else clubWindow(f,u,false)
    const X=u-.023
    f.box(X,.671,.104,1.116,.474,.071,iron)
    for(let j=-2;j<=2;j++)panel(f,X+j*.199,.671,.152,.032,.46,casing)
  }
  const west=wall(b,-442.3,-77.7,-442.2,-59.3)
  const east=wall(b,-422.8,-39.1,-423.1,-77.8)
  for(const {f,w} of [west,east]){
    clubCornice(b,f,w)
    for(let j=0;j<4;j++)for(const upper of [false,true])clubWindow(f,(f===west.f?0:w)+(f===west.f?1:-1)*(2.127+j*3.161),upper)
    f.box(f===west.f?13.807:w-13.807,6.21,-.175,1.12,12.479,.653,brick,3)
    f.box(f===west.f?13.807:w-13.807,12.429,-.175,1.243,.251,.781,casing,5)
  }
  for(const [x,z,X,Z,n] of [[-448.9,-59.3,-448.7,-37.5,6],[-448.7,-37.5,-437.6,-37.5,3],[-437.6,-39,-422.8,-39.1,4],[-422.8,-39.1,-423,-63,7],[-448.9,-59.3,-442.2,-59.3,0]]){
    const {f,w}=wall(b,x,z,X,Z)
    lip(f,w*.5,10.944,.01,w,.171,.22,casing)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const u=(i+.5)*w/n
      if(i===0&&z> -40&&!j){
        f.box(u,1.343,.059,1.446,2.608,.167,brown,10)
        light(f,u,2.848,.183,.38)
      }else casement(b,f,u,2.922+j*4.032,.067,1.548,2.018,3,casing,casing,.49)
    }
  }
}
