import { frame } from './geometry.js'
import { glassEntry, panel, curtain } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'

const precast=0xbab5a9, ash=0xa39c90, buff=0xc8beaa, limestone=0xd0c7b7
const gap=0x736c62, alloy=0x8d8a7e, iron=0x373537, timber=0x614435
const shade=0x504844, slate=0x4d5052, gold=0xb7ac8e, herb=0x47602d
const dark=0x343536, tint=0x4e5d62, glass=0x334043
const casting=5

// 720 Spadina has a four-storey retail and office podium. The tower sits
// well back from its south edge and ends before the rear service wing.
// This preserves the actual open roof areas on both sides.
function balconyStack(b,f){
  const width=40.87,pitch=3.478,bottom=20.352,top=bottom+10*pitch
  for(const y of [16.398,19.145]){
    panel(f,0,y,-.056,width,1.472,dark)
    f.box(0,y-1.162,.723,width,.921,1.638,precast,casting)
    for(const u of [-13.543,-6.76,0,6.76,13.543])f.box(u,y,.732,.319,1.542,1.628,precast,casting)
  }
  // The end bays are wider than the four centre bays.
  const cuts=[-20.405,-12.526,-6.263,0,6.263,12.526,20.405]
  for(const u of cuts)f.box(u,(top+bottom)*.5,.856,.32,top-bottom,1.941,precast,casting)
  panel(f,0,(top+bottom)*.5,.027,width,top-bottom,glass,14)
  for(let j=0;j<10;j++){
    const floor=bottom+j*pitch
    f.box(0,floor-.078,.832,width+.104,.246,1.93,ash,casting)
    b.level=1
    for(let i=0;i<6;i++){
      const w=cuts[i+1]-cuts[i],u=(cuts[i]+cuts[i+1])*.5
      if((i+2*j)%3===1)panel(f,u-.12*w,floor+1.469,.064,w*.378,2.851,alloy,16)
      for(const k of [-1,0,1])panel(f,u+k*w*.25,floor+1.635,.102,.094,3.149,iron)
    }
    b.level=0
    // Concrete balcony guards, continuous cap and exposed slab soffit.
    lip(f,0,floor+.659,1.527,width,.928,.218,j%4?precast:buff,casting)
    panel(f,0,floor+1.142,1.806,width,.078,slate)
    panel(f,0,floor-.117,1.814,width,.113,gap)
  }
  f.box(0,top+.738,.851,width+.412,1.789,2.069,precast,casting)
  f.box(0,top+1.677,.871,width+.498,.137,2.155,buff,5)
}

// The narrow staggered slot is the only run of glass on the main
// Spadina elevation above the podium. Preserve the offset at eye level.
function towerEnd(b,f){
  const height=56.78
  for(const [u,w,v] of [[-5.143,12.713,-.464],[6.778,9.39,.192]]){
    const y=u>0?16.491:14.737
    f.box(u,(height+y)*.5,v-.497,w,height-y,1.113,precast,casting)
    f.box(u,height+.112,v-.431,w+.103,.201,1.293,limestone,5)
    for(let j=0;j<11;j++)panel(f,u,20.192+j*3.478,v+.082,w,.036,0x978e7f)
    b.level=1
    for(let j=1;j<4;j++)panel(f,u+w*(j*.25-.5),(height+y)*.5,v+.085,.033,height-y,ash)
    for(let j=0;j<10;j++){
      const x=u+w*(j%4*.25-.407),t=20.312+j*3.478
      panel(f,x,t+.706,v+.093,.036,1.41,ash)
      panel(f,x+.104,t+.378,v+.093,.028,.757,ash)
    }
    b.level=0
  }
  f.box(1.671,36.35,-.829,1.056,40.896,.247,ash,casting)
  for(let j=0;j<11;j++){
    const y=19.147+j*3.478
    panel(f,1.677,y,-.682,.886,2.071,tint,14)
    lip(f,1.677,y-1.069,-.764,.945,.089,.188,alloy)
  }
  f.box(1.259,36.14,-.498,.153,41.317,.517,buff,casting)
  f.box(2.165,36.32,-.388,.226,41.044,1.24,ash,casting)
  f.box(1.731,56.746,-.295,1.122,.172,.913,buff,casting)
}

export function spadinaTower(b){
  const f=frame(b,-539.141,-582.343,-.01091)
  f.box(0,35.428,0,39.894,41.673,19.128,ash,casting)
  f.box(0,56.326,0,40.884,.981,19.294,precast,casting)
  for(const s of sides){
    balconyStack(b,f.local(0,0,s*9.577,s>0?0:Math.PI))
    towerEnd(b,f.local(s*20.738,0,0,s*Math.PI*.5))
  }
  f.box(-.182,57.103,-.446,23.114,.893,6.709,ash,casting)
  f.box(-.173,57.574,-.481,23.418,.142,6.966,alloy)
  f.box(-.375,57.079,3.321,9.483,.818,2.123,precast,casting)
}

// Alternate single and paired panes with upper ventilation lights.
function ribbon(b,f,u,y,v,w,n){
  panel(f,u,y,v,w,1.576,tint,14)
  const pitch=w/n
  for(let j=0;j<n;j++){
    const x=u+(j-(n-1)*.5)*pitch
    if(j%4===1||j%6===3){
      panel(f,x,y,v+.023,pitch-.067,1.528,j%4?slate:dark,14)
      panel(f,x,y+.223,v+.081,pitch,.088,iron)
    }
    if(j%5===4)panel(f,x-.19*pitch,y,v+.055,.103,1.585,iron)
    panel(f,x-pitch*.5,y,v+.086,.087,1.599,iron)
  }
  for(const s of sides)lip(f,u,y+s*.764,v-.051,w+.043,.109,.173,iron,0)
}

function officeFloors(b,f,w,corner=false){
  for(let i=0;i<3;i++){
    const y=5.474+i*3.287,overhang=i===2&&corner
    const width=overhang?28.063:w
    const v=overhang?1.318:i===1&&corner?.921:.133
    const h=i===2?1.924:1.753
    f.box(width*.5,y+.777+h*.5,v*.5,width+.026,h,v+.13,precast,casting)
    f.box(width*.5,y-.779,v*.5,width+.037,.227,v+.196,ash,casting)
    ribbon(b,f,width*.5,y,v+.091,width,Math.ceil(width/1.874))
    if(v>.2)f.box(width*.5,y,v*.5,width,1.604,v-.052,shade)
    if(overhang){
      f.box(width*.5,y-.64,v*.5,width+.016,.42,v+.101,ash,casting)
      for(const s of sides)ribbon(b,f.local(s<0?0:width,0,v*.5,s*Math.PI*.5),0,y,.021,v,1)
      const x=(width+w)*.5
      ribbon(b,f,x,y,.2,w-width,5)
      f.box(x,13.771,.157,w-width,2.108,.413,ash,casting)
    }
    b.level=1
    for(let j=1;j<8;j++)panel(f,width*j/8,y+.777+h*.5,v+.093,.03,h,0x938979)
    b.level=0
  }
  lip(f,w*.5,14.78,.019,w+.216,.166,.382,buff)
}

function mallEntrance(b,f,labels){
  const u=27.473
  f.box(u,1.869,.044,5.214,3.741,.175,dark)
  curtain(f,u,1.649,.142,3.978,3.149,4,1,{frame:gold,glass,depth:.144})
  glassEntry(f,u,.059,.329,2.009,2,{frame:gold,h:2.286,glass,mat:buff})
  f.box(u,2.337,.413,4.092,.148,.211,gold)
  f.box(u,3.321,.792,5.213,.217,1.723,gold)
  f.box(u,3.807,.611,5.381,.897,1.321,alloy,5)
  for(const s of sides){
    f.box(u+s*2.373,1.708,.661,.393,3.482,1.369,slate)
    f.box(u+s*2.189,1.703,.841,.151,3.401,1.733,gold)
    light(f,u+s*1.593,3.196,.957,.228)
  }
  f.quad([u-2.51,3.449,1.697],[u+2.51,3.449,1.697],[u+2.51,4.27,.106],[u-2.51,4.27,.106],alloy)
  f.box(u,3.457,1.639,4.631,.159,.154,slate)
  f.box(u,3.873,.188,6.22,1.512,.329,precast,casting)
  f.box(u,3.78,1.493,2.401,.517,.335,slate)
  labels.add(f,u,3.78,1.678,2.242,.418,'720 Spadina','stone')
  paving(f,u,2.903,4.153,5.748,0xc0ad9b)
  for(const s of sides){
    const x=u+s*1.304
    f.quad([x-.108,.075,.69],[x+.108,.075,.69],[x+.108,.075,5.791],[x-.108,.075,5.791],0x9d7662,11)
  }
}

function retail(b,f,u,w,doors=true){
  curtain(f,u,1.71,.147,w,3.31,Math.ceil(w/1.65),1,{frame:iron,glass:0x394447,depth:.127,low:true})
  if(doors)glassEntry(f,u,.071,.341,1.136,1,{frame:iron,glass})
  f.box(u,3.934,.068,w+.036,1.711,.356,ash,casting)
  f.box(u,3.305,.458,w+.042,.36,1.006,slate)
  f.quad([u-w*.5,3.437,1.004],[u+w*.5,3.437,1.004],[u+w*.5,3.998,.106],[u-w*.5,3.998,.106],slate)
  const n=Math.ceil(w/3)
  for(let j=0;j<=n;j++){
    const x=u+w*(j/n-.5)
    if(!doors||Math.abs(x-u)>.65)f.box(x,1.676,.343,.132,3.356,.438,iron)
    f.line([x,3.493,1.033],[x,4.032,.107],.046,alloy,.046,5)
  }
  for(let j=0;j<n;j++)light(f,u+(j-(n-1)*.5)*w/n,3.112,.731,.245)
}

function terrace(f){
  f.box(34.252,.073,2.683,8.115,.154,5.245,ash,11)
  for(let i=0;i<5;i++){
    const u=30.332+i*1.97
    f.box(u,1.845,5.213,.197,3.699,.194,iron)
    f.box(u,3.418,2.687,.156,.211,5.337,iron)
  }
  f.box(34.264,3.563,5.21,8.159,.226,.223,iron)
  f.box(34.266,.593,5.184,8.027,1.073,.156,timber,10)
  for(const s of sides){
    f.box(34.259+3.932*s,.651,2.689,.211,1.156,5.117,timber,10)
    for(let i=0;i<6;i++)f.post(34.277+3.939*s,.964,.647+.807*i,.559,.811,herb,.409,6,9)
  }
  for(let j=0;j<3;j++){
    const u=31.682+j*2.606
    f.box(u,.936,2.691,1.189,.085,1.128,buff,10)
    f.post(u,.127,2.69,.102,.794,iron,.088,6)
    for(const s of sides){
      f.box(u+s*.954,.719,2.697,.586,1.111,.584,0x774333)
      f.box(u+s*.954,.708,2.697,.636,.097,.639,0x9e604c)
    }
  }
}

function directory(b,labels){
  const f=frame(b,-510.123,-574.669,-.0174)
  f.box(0,1.364,0,.265,2.724,.239,timber)
  f.box(0,3.131,0,1.955,2.595,.217,timber,10)
  f.box(0,4.683,0,1.171,.574,.23,timber)
  for(const s of sides){
    const g=f.local(0,0,0,s>0?0:Math.PI)
    for(let i=0;i<5;i++)panel(g,0,2.125+i*.502,.124,1.861,.462,dark)
    labels.add(g,0,4.691,.128,1.009,.487,'720','stone')
    labels.add(g,0,4.127,.139,1.617,.311,'Spadina Ave','stone')
    for(let i=0;i<4;i++){
      panel(g,0,2.209+i*.502,.148,1.62-.173*(i%2),.068,alloy)
      panel(g,0,2.039+i*.502,.149,1.27-.121*(i%3),.045,ash)
    }
  }
}

export function spadinaMall(b,labels){
  const front=wall(b,-518.302,-559.433,-517.885,-597.738),f=front.f
  f.box(21.371,.019,5.492,43.109,.08,11.264,0xb6a99a,11)
  for(const u of [1.881,8.177,15.376,22.727,31.619,39.073]){
    f.quad([u-.153,.063,.23],[u+.153,.063,.23],[u+.153,.063,10.777],[u-.153,.063,10.777],0xa48474,11)
  }
  officeFloors(b,f,front.w,true)
  mallEntrance(b,f,labels)
  retail(b,f,6.438,12.819)
  retail(b,f,15.468,5.32)
  retail(b,f,21.568,6.941)
  retail(b,f,34.261,8.319,false)
  terrace(f)
  directory(b,labels)
  for(const [u,w,name,style] of [[7.636,3.764,'Pharmacy','transit'],[15.32,2.861,'Copy Centre','street'],[21.178,2.611,'Pita','transit']]){
    f.box(u,4.197,.336,w+.253,.869,.371,iron)
    labels.add(f,u,4.221,.539,w,.695,name,style)
  }
  for(const side of [[-560.1,-559.96,-518.302,-559.433],[-559.69,-598.257,-560.1,-559.96],[-519.802,-607.21,-556.034,-607.566],[-519.877,-597.802,-519.802,-607.21],[-556.034,-607.566,-556.106,-598.169]]){
    const {f,w}=wall(b,...side)
    officeFloors(b,f,w)
    const n=Math.ceil(w/5.922)
    for(let i=0;i<n;i++){
      const u=(i+.5)*w/n
      panel(f,u,2.089,.112,w/n-.387,3.611,side[1]< -590?slate:glass,side[1]< -590?16:1)
      f.box(u-w/n*.5,2.186,.042,.379,4.387,.427,ash,casting)
    }
    if(w>11.3)glassEntry(f,w*.5,0,.237,2.063,2,{glass})
    lip(f,w*.5,4.207,.116,w,.471,.492,precast,casting)
  }
}
