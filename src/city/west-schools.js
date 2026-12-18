import { frame } from './geometry.js'
import { panel, curtain, glassEntry } from './curtain.js'
import { arch } from './masonry.js'
import { sides, wall, lip, light, paving } from './west-common.js'
import { bloorSchool } from './west-north-access.js'

const limestone=0xd9c9af, ash=0xb7a990, grey=0x9c8c74, edge=0xe3d4c1
const red=0x874439, brick=0xab6550, base=0x64463b
const iron=0x30373a, zinc=0x7a8288, copper=0x649287
const white=0xe1dfd6, pale=0xc3c2be, spruce=0x965934, bronze=0x685243
const dark=0x394351, lightwell=0x4b6266
const floors=[3.621,8.678,13.156]

// Keep the carved jambs and top lights on all the Collegiate Gothic
// windows. Slim secondary muntins are only drawn up close.
function classroom(b,f,u,y,v,w,n=3,h=2.936){
  const x=u-w*.5,l=y-h*.5
  const t=Math.min(.177,w/(n*6.75)),d=v+.136
  panel(f,u,y,v,w+.066,h+.096,0x2f3437)
  for(let i=0;i<n;i++){
    const U=x+(i+.5)*w/n
    panel(f,U,y,v+.015,w/n-t*.751,h,i%3?dark:lightwell,1)
    if(i>0)panel(f,U-w/(2*n),y,d,t,h,limestone,5)
    b.level=1
    panel(f,U,y,v+.084,.031,h,pale)
    b.level=0
  }
  for(const s of sides){
    const X=u+s*w*.5
    panel(f,X,y,d,t+.061,h,limestone,5)
    f.quad([X,l,v-.08],[X,l,d],[X,l+h,d],[X,l+h,v-.08],ash,5)
    lip(f,u,y+s*(h*.5+.053),v-.086,w+.427,.167,.286,limestone)
  }
  panel(f,u,l+h*.684,d+.012,w,.177,limestone,5)
  b.level=1
  panel(f,u,l+h*.376,v+.078,w,.058,edge)
  b.level=0
}

function courses(f,w,h=17.613){
  lip(f,w*.5,1.146,.067,w+.112,.222,.184,base,2)
  lip(f,w*.5,h-2.296,.026,w+.154,.174,.288,ash)
  lip(f,w*.5,h,.049,w+.328,.166,.391,limestone)
}

function cap(f,u){
  panel(f,u,7.846,.151,1.466,15.679,brick,3)
  f.box(u,16.417,.127,1.045,2.342,.487,ash,5)
  panel(f,u,16.567,.403,.475,2.201,limestone,5)
  f.box(u,17.644,.191,1.263,.186,.639,limestone,5)
  f.tri([u-.557,17.729,.504],[u+.557,17.729,.504],[u,18.007,.504],limestone,5)
  for(const s of sides)panel(f,u+s*.447,17.196,.377,.262,.497,grey,5)
}

function crest(f,u,y,v,scale){
  const r=scale*.5
  const p=(a,b)=>[u+r*a,y+r*b,v]
  f.quad(p(-1,.95),p(1,.95),p(.895,-.318),p(-.895,-.318),grey,5)
  f.tri(p(-.895,-.318),p(.895,-.318),p(0,-1.05),grey,5)
  for(const k of [-1,0,1])f.box(u+r*k*.487,y+.094*r,v+.027,r*.142,r*.852,.077,limestone,5)
  f.box(u,y+.444*r,v+.069,1.448*r,.136*r,.089,edge)
}

function portico(b,labels){
  const {x,z,a,h,w,pad,d,n,rise,rest}=bloorSchool
  const f=frame(b,x,z,a),v=2.271
  f.box(0,3.069,.163,4.973,5.902,.587,bronze,2)
  curtain(f,0,h+1.686,.483,4.171,3.424,8,1,{frame:iron,glass:dark,bar:.071})
  glassEntry(f,0,h,.586,4.018,4,{frame:iron,glass:dark,h:2.501})
  arch(f,0,4.066,.804,2.093,.714,.264,.408,ash,17)
  for(const s of sides){
    const t=s*2.532
    f.box(t,2.918,.718,.723,5.854,1.561,ash,5)
    f.box(t,.92,1.991,.887,1.868,1.122,grey,5)
    f.post(t,1.784,1.993,.327,3.366,limestone,.274,10,5)
    for(const y of [1.925,5.013])f.box(t,y,1.996,.86,.226,.836,limestone,5)
    for(const Y of [1.791,2.074,4.827,5.166])f.post(t,Y,1.991,.383,.107,ash,.437,10,5)
    const u=s*(w*.5+.088)
    f.box(u,(h-.399)*.5,4.541,.323,h-.399,2.381,ash,5)
    f.line([u,h-.372,5.39],[u,.141,7.051],.232,ash,.231,4,5)
  }
  arch(f,0,4.21,v,2.172,.691,.255,1.186,limestone,17)
  f.box(0,5.901,1.157,7.677,1.439,2.397,ash,5)
  for(const y of [5.351,6.284])lip(f,0,y,2.287,7.912,.191,.279,limestone)
  for(let j=-12;j<=12;j++)panel(f,.28*j,5.79,2.372,.045,.637,grey,5)
  crest(f,0,5.854,2.418,.693)
  f.box(0,6.531,1.215,7.874,.243,2.703,iron)
  f.box(0,6.637,1.241,7.956,.107,2.779,zinc)
  light(f,0,5.091,1.319,.377)
  labels.add(f,0,4.316,.848,2.482,.32,'371 Bloor Street W','stone')
  // One centre rail follows two short runs and the landing.
  const T=pad+.547*d,L=pad+n*d+rest
  const rail=[[0,h+.941,T-.284],[0,h+.943,T],[0,h+.943-4*rise,pad+4.59*d],
    [0,h+.943-4*rise,pad+4.59*d+rest],[0,.991,L+.21],[0,.993,L+.58]]
  for(let i=0;i<rail.length;i++){
    if(i)f.line(rail[i-1],rail[i],.042,iron,.042,6)
    if(i<rail.length-1)f.post(0,rail[i][1]-1.035,rail[i][2],.04,1.038,iron,.04,6)
  }
  paving(f,0,L+1.201,w+.354,2.658)
}

function turret(b,X,Z,U,V){
  const {f,w}=wall(b,X,Z,U,V),x=w*.5
  f.box(x,3.32,.062,w+.06,6.731,.167,ash,5)
  for(const y of [1.298,5.338,6.306])lip(f,x,y,.09,w+.112,.154,.294,limestone)
  lip(f,x,6.609,.061,w+.264,.288,.37,iron,0)
  lip(f,x,6.778,.061,w+.288,.091,.38,zinc,0)
  panel(f,x,10.948,.106,w,8.796,brick,3)
  for(const y of floors)classroom(b,f,x,y,.173,Math.min(1.092,w*.532),1,2.701)
  for(const s of sides){
    const u=x+s*(w*.5-.124)
    f.box(u,11.238,.136,.357,8.912,.214,limestone,5)
    for(let j=0;j<10;j++)panel(f,u-s*.221,7.226+.861*j,.271,.158,.391,ash,5)
  }
  lip(f,x,15.438,.115,w+.147,.287,.318,limestone)
  f.box(x,17.043,.126,w,2.939,.344,brick,3)
  f.box(x,18.075,.061,w+.054,.997,.703,red,3)
  lip(f,x,18.544,.031,w+.09,.144,.443,limestone)
  for(const s of sides){
    f.box(x+s*(x-.155),17.546,.351,.421,3.916,.346,ash,5)
    f.box(x+s*(x-.204),19.479,.16,.618,.107,.759,limestone,5)
  }
  crest(f,x,16.756,.352,.682)
}

export function bloorEntrance(b,labels){
  portico(b,labels)
  for(const q of [
    [-385,-701.05,-386.35,-702.55],[-386.35,-702.55,-388.3,-702.6],[-388.3,-702.6,-389.85,-701.1],
    [-394.8,-701.2,-396.25,-702.75],[-396.25,-702.75,-398.4,-702.8],[-398.4,-702.8,-399.95,-701.25]
  ])turret(b,...q)
  const {x,z,a}=bloorSchool,f=frame(b,x,z,a)
  panel(f,0,12.193,.055,5.167,10.811,brick,3)
  for(const Y of [8.677,13.157])classroom(b,f,0,Y,.104,3.375,3,2.727)
  lip(f,0,15.471,.054,5.765,.218,.319,limestone)
  const top=[0,20.047,.065]
  f.tri([-3.427,17.443,.065],[3.427,17.443,.065],top,brick,3)
  for(const s of sides)f.line([3.5*s,17.517,.143],top,.167,limestone,.166,4,5)
  f.box(0,17.271,.097,.745,3.165,.377,ash,5)
  f.box(0,18.516,.122,1.038,.255,.47,limestone,5)
  crest(f,0,17.622,.298,.674)
  // Low copper roof lantern behind the main gable.
  f.post(0,17.471,-5.076,2.374,3.279,copper,1.269,8,8)
  f.post(0,20.718,-5.076,1.264,1.471,iron,1.265,8)
  for(let i=0;i<8;i++){
    const t=Math.PI*i*.25
    f.post(1.245*Math.sin(t),20.761,-5.076+1.245*Math.cos(t),.078,1.411,copper,.078,6,8)
  }
  f.post(0,22.142,-5.076,1.48,.833,copper,.23,8,8)
  f.post(0,22.922,-5.076,.064,.729,bronze,.051,6)
}

function elevation(b,group,panes,door=-1){
  const {f,w}=group
  panel(f,w*.5,8.747,.032,w,17.474,brick,3)
  courses(f,w)
  for(const [u,width,n] of panes){
    for(const y of floors){
      if(door===u&&y<5){
        glassEntry(f,u,.067,.211,2.22,2,{frame:dark,h:2.373,hood:.926})
        f.box(u,3.772,.081,width+.403,1.062,.223,ash,5)
      }else classroom(b,f,u,y,.083,width,n)
    }
    if(door!==u)panel(f,u,.583,.086,width*.812,.624,iron,16)
  }
}

export function bloorStreet(b,labels){
  const east=wall(b,-364.4,-700.3,-385,-700.5),west=wall(b,-399.95,-700.55,-415.25,-700.7)
  elevation(b,east,[[6.061,4.045,3],[11.241,1.38,1],[17.081,4.977,4]])
  elevation(b,west,[[2.362,3.697,3],[7.102,2.693,3],[12.513,2.698,3]])
  for(const [f,us] of [[east.f,[2.649,9.487,12.982]],[west.f,[5.499,10.281,14.615]]]){
    for(const u of us)cap(f.local(0,0,.415),u)
  }
  // The eastern and western projecting cross-wings are aligned to their
  // buttress faces. Classrooms are set back half a metre between them.
  for(const [x,z,X,Z] of [[-340.8,-705,-364.75,-705.15],[-419.1,-705.7,-444.4,-706]]){
    const {f,w}=wall(b,x,z,X,Z)
    const D=(w-1.891)/3
    const westEnd=x< -400
    const m=w*.5
    for(let i=0;i<4;i++)cap(f.local(0,0,.443),.951+i*D)
    panel(f,m,8.778,.041,w,17.514,brick,3)
    for(let j=0;j<3;j++){
      const u=.951+(j+.5)*D
      for(const y of floors){
        if(j===1){
          for(const s of sides)classroom(b,f,u+s*1.571,y,.089,2.201,2)
        }else classroom(b,f,u,y,.089,D*.69,5)
      }
      panel(f,u,.591,.125,D*.544,.696,iron,16)
    }
    courses(f,w)
    f.tri([m-D*.64,17.56,.101],[m+D*.64,17.56,.101],[m,19.503,.101],brick,3)
    for(const s of sides)f.line([m+s*D*.688,17.559,.112],[m,19.547,.112],.126,ash,.126,5,5)
    if(!westEnd){
      f.box(m,6.313,.26,6.088,.979,.347,iron)
      labels.add(f,m,6.318,.446,5.97,.914,'University of Toronto Schools')
    }
  }
  const accessible=wall(b,-415.25,-702.9,-417.5,-705.25)
  glassEntry(accessible.f,1.626,.071,.107,2.147,2,{frame:iron})
  labels.add(accessible.f,1.64,2.791,.195,1.899,.37,'371 Bloor Street W')
  const ext=wall(b,-444.05,-701.25,-468.25,-701.5)
  const g=ext.f
  for(let i=0;i<4;i++){
    const x=(i+.5)*ext.w/4
    classroom(b,g,x,4.216,.11,4.406,4)
    classroom(b,g,x,8.893,.114,4.401,4)
  }
  capping(g,ext.w,12.342)
}

function capping(f,w,h){
  lip(f,w*.5,h-.421,.047,w,.146,.207,ash)
  lip(f,w*.5,h,.031,w+.171,.206,.361,pale)
}

export function huronSchool(b,labels){
  const {f,w}=wall(b,-341.35,-657.39,-340.755,-704.96)
  const X=[
    [4.46,4.369,4],[9.907,1.258,1],[15.037,4.216,4],
    [22.04,4.459,4],[38.161,3.747,3],[44.346,3.934,3]
  ]
  elevation(b,{f,w},X,4.46)
  labels.add(f,4.46,3.771,.211,2.419,.385,'371 Bloor Street W','stone')
  for(const u of [ .749,7.989,11.588,18.799,25.092,29.205,34.415,40.863,46.811]){
    cap(f.local(0,0,.463),u)
  }
  const bay=wall(b,-339.1,-687.95,-339.05,-690.9)
  for(const q of [bay,wall(b,-340.55,-686.6,-339.1,-687.95),wall(b,-339.05,-690.9,-340.45,-692.4)]){
    for(const y of floors)classroom(b,q.f,q.w*.5,y,.146,q===bay?2.137:1.103,q===bay?2:1)
    courses(q.f,q.w)
    for(const x of [.1,q.w-.109])q.f.box(x,8.314,.054,.218,14.328,.299,limestone,5)
  }
  const e=frame(b,-339.147,-689.476,Math.PI*.5+.014)
  e.box(0,2.021,.089,3.045,4.131,.351,ash,5)
  glassEntry(e,0,.098,.357,2.014,2,{frame:dark,h:2.636})
  lip(e,0,3.672,.25,2.842,.261,.347,limestone)
  e.box(0,3.424,.417,2.996,.193,.687,copper,8)
  e.box(0,3.067,.381,2.468,.413,.184,ash,5)
  labels.add(e,0,3.067,.484,2.401,.357,'University of Toronto Schools','stone')
  paving(e,0,3.579,3.224,7.427)
  for(let i=0;i<3;i++){
    const u=.323+i*1.116
    e.box(u-1.472,17.87,.197,.63,.71,.39,brick,3)
    e.box(u-1.472,18.27,.166,.727,.186,.571,ash,5)
  }
}

function seat(f,u,v){
  for(const s of sides){
    f.box(u,.436,v+s*.129,4.413,.081,.239,spruce,10)
    for(const k of sides)f.box(u+k*1.911,.21,v+s*.151,.093,.427,.061,iron)
  }
  for(let j=0;j<5;j++){
    const U=u+(j-2)*1.011
    f.box(U,.377,v,.093,.073,.571,iron)
  }
}

function panels(b,f,w,lo,hi,sheet){
  const n=Math.ceil(w/2.894)
  panel(f,w*.5,(lo+hi)*.5,.09,w,hi-lo,sheet,15)
  b.level=1
  for(let i=1;i<n;i++)panel(f,i*w/n,(lo+hi)*.5,.117,.018,hi-lo,pale)
  for(let y=lo+4.51;y<hi;y+=4.51)panel(f,w*.5,y,.124,w,.033,pale)
  b.level=0
  lip(f,w*.5,hi,.039,w+.155,.194,.206,pale)
  lip(f,w*.5,lo,.059,w+.151,.096,.153,zinc)
}

// Diamond Schmitt wing. The glass lobby is recessed 7.3 m beneath the
// auditorium. Keep the passage under the cantilever open on both faces.
export function schoolTheatre(b,labels){
  const east=wall(b,-355.45,-627.75,-355.15,-653.9)
  const south=wall(b,-380.8,-628.05,-355.45,-627.75)
  const front=wall(b,-362.25,-654,-342.3,-653.55)
  const g=east.f
  panels(b,g,east.w,5.015,18.414,white)
  panels(b,south.f,south.w,5.014,18.423,white)
  panel(south.f,4.511,2.523,.086,9.037,5.071,white,15)
  lip(south.f,4.511,2.782,.084,9.126,.057,.056,pale)
  const g2=front.f
  panels(b,g2,front.w,0,17.627,white)
  curtain(g2,7.099,8.799,.17,5.014,17.541,4,4,{bar:.087,slab:.766,frame:zinc,glass:lightwell})
  curtain(g2,16.225,11.068,.213,2.761,11.942,2,3,{frame:zinc,glass:dark,slab:.641})
  const stair=wall(b,-342.3,-653.55,-342.2,-657.55)
  panels(b,stair.f,stair.w,.031,17.62,white)
  curtain(stair.f,1.524,11.06,.156,2.698,11.922,2,3,{frame:zinc,glass:dark,slab:.648})
  glassEntry(stair.f,1.711,.071,.179,1.861,2,{frame:pale,glass:0x606464,mat:white})
  const lounge=wall(b,-362.5,-632.1,-362.25,-654)
  const L=lounge.f
  curtain(L,lounge.w*.5,2.496,.131,lounge.w,4.966,16,1,{frame:zinc,glass:lightwell,slab:.25,bar:.048})
  lip(L,lounge.w*.5,3.815,.145,lounge.w,.081,.157,zinc)
  const loungeReturn=wall(b,-371.75,-632.2,-362.5,-632.1)
  curtain(loungeReturn.f,4.638,2.493,.122,9.243,4.974,7,1,{frame:zinc,glass:lightwell,bar:.054})
  glassEntry(L,13.131,.066,.31,2.411,2,{frame:iron,h:2.592})
  glassEntry(g2,10.967,.071,.221,2.849,2,{frame:zinc,h:2.651})
  // Ground-level canopy with warm slats and recessed strip lighting.
  g.box(east.w*.5,4.927,-3.673,east.w,.172,7.304,0x8e5c3f,10)
  south.f.box(12.898,4.911,-2.054,7.667,.159,4.144,spruce,10)
  for(let i=0;i<9;i++){
    const U=.847+3.012*i
    g.box(U,4.815,-3.646,.078,.046,7.241,0xffdda8,6)
    for(let j=0;j<6;j++){
      const x=U+j*.482
      if(x<east.w){
        b.level=2
        g.quad([x,4.837,-7.301],[x+.023,4.837,-7.301],[x+.023,4.837,-.02],[x,4.837,-.02],bronze)
        b.level=0
      }
    }
  }
  g.box(8.49,4.723,.061,15.127,.463,.127,0x765342,10)
  labels.add(g,8.491,4.729,.14,14.981,.444,'UNIVERSITY OF TORONTO SCHOOLS','stone')
  for(const z of [-638.112,-646.776])seat(frame(b,-358.78,z,Math.PI*.5),0,0)
  const col=frame(b,-363.221,-628.471)
  col.post(0,.029,0,.468,4.976,pale,.465,12,5)
  paving(g,east.w*.5,-1.473,26.383,11.377)
  paving(front.f,13.45,1.612,12.523,3.383)
  const west=wall(b,-380.25,-679.35,-380.8,-628.05)
  panels(b,west.f,west.w,.062,18.422,white)
  curtain(west.f,9.413,11.392,.184,12.017,12.662,7,3,{frame:pale,glass:lightwell,slab:.934})
  curtain(west.f,31.389,2.417,.133,4.931,4.887,4,1,{frame:pale,glass:lightwell})
  glassEntry(west.f,31.391,.064,.219,2.238,2,{frame:dark})
  // Roof plant set back above the green roof and teaching wing.
  b.box(-370.473,20.437,-666.517,7.241,4.595,13.414,zinc,-.011,16)
  b.box(-370.473,22.718,-666.517,7.412,.173,13.663,pale,-.011,5)
}

function serviceWindow(b,f,u,y,v,w,h,n,col,sill,t=.56){
  panel(f,u,y,v,w+.176,h+.141,sill,5)
  panel(f,u,y,v+.023,w,h,dark,1)
  b.level=1
  panel(f,u,y+h*(t-.5),v+.047,w,.078,col)
  for(let j=1;j<n;j++)panel(f,u+w*(j/n-.5),y,v+.041,.095,h,col)
  b.level=0
}

export function schoolGym(b){
  const {f,w}=wall(b,-468.55,-686.5,-469.05,-638.4)
  f.box(w*.5,9.721,.024,w,12.458,.207,0xb7b2ab,15)
  for(let j=0;j<28;j++){
    const u=(j+.5)*w/28
    if(j<2||j>25){
      for(const y of [5.176,9.521,13.881])serviceWindow(b,f,u,y,.143,1.398,2.403,3,iron,pale,.548)
    }else{
      panel(f,u,14.179,.166,.35,.375,iron)
      panel(f,u,14.147,.178,.231,.232,bronze)
    }
    if(j%2===0)serviceWindow(b,f,u+.548,1.653,.071,1.291,1.182,2,zinc,pale)
    f.box(j*w/28,9.784,.194,.145,12.223,.311,grey,5)
  }
  lip(f,w*.5,3.677,.061,w,.293,.327,ash)
  capping(f,w,16.07)
  const east=wall(b,-448.85,-637.6,-448.35,-680.2)
  capping(east.f,east.w,16.067)
  for(let j=0;j<13;j++){
    const u=(j+.5)*east.w/13
    for(const y of [2.976,8.331,12.857])serviceWindow(b,east.f,u,y,.086,2.332,2.113,3,zinc,pale,.629)
  }
  for(const [x,z,X,Z,n] of [[-448.35,-680.2,-410.35,-679.85,8],[-405.9,-662.9,-380.43,-662.65,5],[-469.05,-638.4,-448.85,-637.6,5]]){
    const {f,w}=wall(b,x,z,X,Z)
    const h=n===8?17.606:15.996
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n
      if(j===1)glassEntry(f,u,.076,.104,2.091,2,{frame:zinc})
      for(const y of [3.172,8.317,12.946])if(j!==1||y>4)serviceWindow(b,f,u,y,.104,w/n*.698,2.334,4,pale,ash,.596)
    }
    capping(f,w,h)
  }
}
