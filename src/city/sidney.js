import { frame } from './geometry.js'
import { sidney, sidneyTreads } from './access.js'
import { curtain, glassEntry, panel, parapet, canopy, alloy, concrete, dark } from './curtain.js'
const light=0xc8c0ae
const trim=0xb4ab9a
const rail=0xacb1af

export function smithTerrace(b) {
  const {x,z,a,landing:y,width:w,depth:d,trees,rails}=sidney
  const f=frame(b,x,z,a)
  f.box(0,y-.082,-d*.5,w,.164,d+.041,0xb3ab9e,5)
  let last=0
  for(const {edge,height} of sidneyTreads) {
    f.box(0,height*.5,(last+edge)*.5,w,height,edge-last+.008,0xc2bbb3,5)
    f.box(0,height-.034,edge,w,.064,.082,0xd2cdc1,5)
    f.box(0,height-.101,edge,w,.014,.039,0x8f897d)
    for(let j=1;j<15;j++)f.box(w*(j/15-.5),height+.002,(last+edge)*.5,.017,.003,edge-last,0x756c61)
    last=edge
  }
  for(const [X,Z] of trees){
    const bed=f.local(z-Z,0,3.176)
    const high=1.986
    for(let sign of [-1,1]){
      bed.box(1.184*sign,high*.5,0,.204,high,6.42,trim,5)
      bed.box(1.184*sign,high+.063,0,.251,.126,6.47,light,5)
      bed.box(0,high*.5,3.113*sign,2.22,high,.161,trim,5)
      bed.box(0,high+.063,3.113*sign,2.397,.126,.21,light,5)
    }
    bed.box(0,1.931,0,2.225,.212,6.17,0x625548,5)
    for(let n=0;n<7;n++){
      bed.box(.83,2.197,-2.609+n*.83,.514,.341,.82,0x456035,9,Math.sin(n)*.231)
      bed.box(-.83,2.248,-2.57+n*.83,.505,.462+.079*Math.sin(4*n),.826,0x627941,9,Math.cos(n)*.164)
    }
  }
  for(const Z of rails){
    const u=z-Z
    const points=[[-.208,y],[.264,y],[2.204, .929],[3.646,.929],[5.001,.461],[6.293,.086],[6.572,.086]]
    for(const [i,[forward,top]] of points.entries()){
      if(i>0)for(let dh of [.698,.931]){
        const [p,h]=points[i-1]
        f.line([u,h+dh,p],[u,top+dh,forward],.035,rail,.035,6)
      }
      if(i&&i<6)f.post(u,top-.147,forward,.036,1.094,rail,.036,6)
    }
  }
  for(const side of [-1,1]){
    const end=f.local(side*(w*.5-.077),y,-9.119,side*Math.PI/2)
    parapet(end,0,0,0,18.323)
  }
}

export function sidneySmith(b,labels) {
  // The long seminar block stands on square piers above the east plaza.
  const fl=frame(b,-218.941,-141.789,Math.PI*.5-.00774)
  fl.box(0,7.79,.003,46.063,6.382,.129,0xcac6bc,5)
  fl.box(0,10.732,.081,46.241,.55,.312,0x958d82,5)
  fl.box(0,4.963,.092,46.223,.716,.281,light,5)
  fl.box(0,5.386,.147,46.213,.167,.347,0x696356)
  fl.box(0,7.931,.069,45.994,4.921,.161,0xd1cfc7,5)
  for(let i=-2;i<=2;i++){
    const u=i*7.743
    for(let s of [-1,1]) {
      fl.box(u+s*.551,7.977,.179,.927,4.861,.098,0x423f3c)
      curtain(fl,u+s*.551,7.956,.252,.776,4.644,1,2,{bar:.073,depth:.136,frame:alloy,glass:0x34464a})
      fl.box(u+s*1.125,7.907,.203,.141,4.862,.289,light,5)
    }
    fl.box(u,7.97,.257,.238,4.937,.373,concrete,5)
  }
  for(let i=-5;i<=5;i++)fl.box(i*3.872,7.813,.166,.024,4.791,.045,0x8b8479)
  // Cast oxidised relief beside the entrance, arranged as a series of
  // offset plates with circular recesses and a low horizontal spine.
  fl.box(18.786,7.621,.236,7.476,.192,.207,0x344644)
  for(const [x,y,w,h] of [[19.641,8.412,1.47,1.498],[18.93,6.884,1.149,.951],[16.47,8.39,.877,.959],[16.74,7.206,.639,.561],[18.051,8.342,1.314,.721],[20.72,7.604,.808,.932]]){
    fl.box(x,y,.277,w,h,.191,0x40534a)
    fl.line([x,y,.378],[x,y,.628],Math.min(w,h)*.346,0x36463f,Math.min(w,h)*.287,13)
  }
  for(const Z of [-162.051,-154.081,-146.111,-138.141,-130.171,-122.201]){
    b.box(-219.28,3.1,Z,.564,3.088,.68,trim,0,5)
  }
  const windows=frame(b,-226.791,-141.789,Math.PI*.5-.00774)
  curtain(windows,0,3.153,.176,44.28,2.935,35,1,{frame:dark})
  const portal=frame(b,-222.026,-172.73,Math.PI*.5-.00774)
  const h=sidney.landing
  portal.box(0,3.274,-.371,8.889,3.259,.804,0x505556)
  curtain(portal,0,3.251,.086,8.623,3.131,8,1,{frame:alloy,glass:0x263944})
  glassEntry(portal,0,h,.245,6.336,6,{frame:alloy,glass:0x21303c})
  portal.box(0,4.229,.24,8.674,.562,.52,concrete,5)
  portal.box(0,4.683,-1.417,8.977,.779,4.869,light,5)
  labels.add(portal,0,4.668,1.026,6.331,.556,'Arts & Science','stone')
  parapet(portal,0,5.066,.911,8.736)
  canopy(portal,0,4.24,.512,8.414,.94,alloy)
  curtain(portal,0,7.161,-3.47,8.379,4.12,7,2,{frame:alloy})
  const side=portal.local(-4.421,0,-2.305,-Math.PI*.5)
  side.box(0,3.118,0,4.731,3.071,.256,dark)
  curtain(side,0,3.119,.149,4.591,2.867,4)
  const nameplate=frame(b,-219.147,-161.931,Math.PI*.5)
  nameplate.box(0,2.908,.133,2.716,.702,.134,0x172c45)
  labels.add(nameplate,0,2.908,.207,2.572,.631,'Sidney Smith Hall')
  // North teaching wing. Projecting piers continue past the window wall.
  const tower=frame(b,-196.231,-186.462,Math.PI*.5+.00777)
  for(let j=0;j<2;j++){
    const f=j===0?tower:frame(b,-215.636,-177.112,-.00774)
    const count=j?10:5
    for(let k=0;k<count;k++){
      const x=j?-15.856+k*3.809:(k-2)*3.763
      const w=j?3.809:3.763
      f.box(x-w*.5,14.579,.081,.359,21.11,.742,concrete,5)
      curtain(f,x,14.432,.115,w-.291,20.414,2,5,{frame:dark,slab:.976,bar:.066,low:true})
      for(let floor=1;floor<5;floor++)f.box(x,4.259+floor*4.082,.196,w-.263,.163,.179,0x8a8f8e)
    }
    f.box(j?1.226:0,24.968,.139,j?38.195:18.936,.476,.576,light,5)
    f.box(j?1.226:0,4.227,.124,j?38.192:18.922,.429,.64,trim,5)
  }
  for(let x of [-197.372,-200.842,-204.447])b.box(x,2.022,-178.106,.573,4.081,.772,concrete,0,5)
}

