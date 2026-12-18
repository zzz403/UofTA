import { frame } from './geometry.js'
import { glassEntry, panel } from './curtain.js'
import { visitor } from './south-access.js'

// At the south end of Knox, the iron glazing stops below the old
// tracery. Model the three recessed limestone courses separately.
const trim=0xd8cebc,pale=0xeee6d6,grey=0xb4ae9e,metal=0x282825
const courses=[[0,.115],[.158,.25],[.337,.359],[.554,.461]]

function stonework(f,s) {
  const point=(t,r,v)=>[s*t*(1.958+r),3.119+r*(1-.309*t)-.927*t*(.38+.62*t),v]
  const quad=(a,b,c,d,col)=>{
    if(s>0)f.quad(a,b,c,d,col,5)
    else f.quad(d,c,b,a,col,5)
  }
  for(let j=0;j<3;j++){
    const [r,v]=courses[j],[R,V]=courses[j+1]
    for(let i=0;i<8;i++){
      const a=i/8,c=(i+1)/8,b=c-.004
      const tone=(i+j+(s<0?1:0))%4===1?pale:trim
      quad(point(a,r,v),point(b,r,v),point(b,R,V-.024),point(a,R,V-.024),tone)
      quad(point(b,r,v),point(c,r,v),point(c,R,V-.024),point(b,R,V-.024),grey)
      quad(point(a,R,V-.024),point(c,R,V-.024),point(c,R,V),point(a,R,V),grey)
      if(j===2)quad(point(a,R,V),point(c,R,V),point(c,R,-.013),point(a,R,-.013),trim)
    }
    const top=2.192+r*.691, end=2.192+R*.691
    for(let k=0;k<5;k++){
      const bottom=k/5,t=(k+1)/5-.002
      quad([s*(1.958+r),top*bottom,v],[s*(1.958+R),end*bottom,V-.023],
        [s*(1.958+R),end*t,V-.023],[s*(1.958+r),top*t,v],k%2?trim:pale)
    }
    f.box(s*(1.958+R),end*.5,V*.5,.044,end,V,grey,5)
  }
}

export function visitorsCentre(b,labels){
  const f=frame(b,visitor.x,visitor.z)
  f.box(0,.014,2.4,5.858,.093,4.842,0xa8a8a4,11)
  f.box(0,.048,.829,4.861,.071,1.661,trim,5)
  panel(f,0,1.112,.045,3.992,2.22,0x2a3032,14)
  for(const s of [-1,1]){
    stonework(f,s)
    const v=1.517,x=s*1.573
    f.post(x,.006,v,.123,1.035,0xc2beb2,.121,10,5)
    f.post(x,1.041,v,.121,.073,trim,.098,10,5)
    f.post(x,1.114,v,.098,.033,pale,.041,10,5)
    for(let j=0;j<=3;j++)f.box(s*(.953+j*.334),1.143,.078,.039,2.188,.055,metal)
    for(let j=0;j<5;j++)f.box(s*1.461,.301+j*.469,.078,1.016,.032,.059,metal)
    for(let j=0;j<4;j++){
      const piece=(u,y)=>[s*u*1.958,y,.044]
      const a=j/4,c=(j+1)/4
      const h=t=>3.139-.926*t*(.38+.62*t)
      const face=[piece(a,2.189),piece(c,2.189),piece(c,h(c)),piece(a,h(a))]
      if(s<0)face.reverse()
      f.quad(...face,0x374043,14)
      f.line(piece(a,h(a)),piece(c,h(c)),.043,metal)
      if(j>0)f.box(s*1.958*a,(h(a)+2.189)*.5,.071,.031,h(a)-2.189,.047,metal)
    }
  }
  glassEntry(f,0,.078,.067,1.792,2,{h:2.089,frame:metal,glass:0x2b302e})
  f.box(0,2.213,.114,3.937,.071,.085,metal)
  panel(f,0,2.491,.109,1.876,.491,0x373732)
  labels.add(f,0,2.476,.132,1.835,.393,'Visitors Centre','stone')
  labels.add(f,0,2.821,.117,1.233,.211,'Nona Macdonald','stone')
}
