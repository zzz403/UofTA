import { fisher,landing } from './access.js'
import { frame } from './geometry.js'
import { panel, curtain, glassEntry, dark, alloy } from './curtain.js'

const concrete=0xc3bbaa, stone=0xd6cebc, glass=0x1b2831, bronze=0x302e29
const sides=[-1,1]
const half=Math.PI*.5

// Orders follow the outside faces of the triangular stack block, running
// north-east, south and west. Both the podium and the 8-storey stack face
// have their own survey line. The upper wall projects past the podium.
const faces=[
  [[-205.15,-396.9],[-263.35,-431],[-205.05,-397.75],[-262.55,-431.45]],
  [[-263.9,-344.05],[-205.3,-377.45],[-263.15,-343.6],[-205.3,-376.55]],
  [[-280.35,-421.35],[-280.8,-354],[-281.15,-420.9],[-281.6,-354.45]]
]
function wall(b,[x,z],[X,Z]){
  return frame(b,(x+X)*.5,(z+Z)*.5,Math.atan2(z-Z,X-x))
}

function windowStrip(f,u,y,v,w,h,n=2,m=2) {
  panel(f,u,y,v,w,h,glass,14,m)
  for(let i=1;i<n;i++)panel(f,u+(i/n-.5)*w,y,v+.014,.072,h,bronze)
  for(let j=1;j<m;j++)panel(f,u,y+(j/m-.5)*h,v+.015,w,.103,bronze)
}

function oriel(f,u,y,z,w,reach){
  // Three folded projecting windows, with a sloped concrete soffit.
  const W=w*.5,depth=z+reach
  const a=[u-W,y-.86,z],d=[u+W,y-.86,z]
  const b=[u-W,y+.692,depth],c=[u+W,y+.692,depth]
  f.quad(a,b,c,d,concrete,15)
  for(const s of sides){
    const x=u+s*W
    f.quad([x,y-.86,z],[x,y+.692,depth],[x,y+7.94,depth],[x,y+7.94,z],concrete,15)
    f.box(x-s*.207,y+4.3,depth-.141,.414,7.245,.359,stone,15)
  }
  f.box(u,y+1.002,depth-.104,w,.633,.309,concrete,15)
  f.box(u,y+7.753,depth-.118,w,.459,.289,stone,15)
  windowStrip(f,u,y+4.401,depth-.061,w-.756,6.236,2,3)
  f.box(u,y+7.963,z+reach*.5,w,.082,reach,concrete,15)
}

function blade(f,u,i) {
  const w=12.28,tall=58.49
  f.box(u,39.938,.082,w+.21,37.334,.298,0x706c61,16)
  for(let s of sides){
    // The edge is made of rough exposed aggregate. Vertical glass
    // strips between the fins read as black reveals from street level.
    f.box(u+s*6.183,39.293,.28,.488,39.453,.922,stone,15)
    f.box(u+s*3.069,41.886,.326,2.712,33.118,.481,0x777569,16)
    windowStrip(f,u+s*4.684,41.927,.311,.398,33.179,1,8)
    windowStrip(f,u+s*1.558,42.487,.431,.378,31.953,1,8)
  }
  f.box(u,42.562,.599,2.69,31.916,1.042,0x726e63,16)
  windowStrip(f,u,42.476,1.129,.467,32.128,1,8)
  for(let j=0;j<8;j++){
    const y=tall-j*3.754
    for(const s of sides)panel(f,u+s*3.132,y,.583,2.683,.184,0xa7a393,5)
    panel(f,u,y,1.136,2.698,.196,0xa7a393,5)
  }
  f.box(u,58.953,.371,12.98,.855,1.802,concrete,15)
  const base=i===0||i===3?19.47:18.23
  oriel(f,u-3.82,base,.113,3.731,1.064)
  oriel(f,u,base+3.15,.176,3.741,1.873)
  oriel(f,u+3.82,base,.113,3.731,1.064)
}
function podium(f,u,i) {
  const w=12.431
  windowStrip(f,u,10.352,.087,w,19.16,6,5)
  for(let j=0;j<=3;j++){
    const x=u+(j-1.5)*4.144
    f.box(x,5.741,.038,j===0||j===3?.992:.864,11.484,.297,concrete,15)
    f.box(x,16.392,.364,j===0||j===3?.901:.757,10.746,1.142,concrete,15)
  }
  f.box(u,11.154,.193,w+.98,.812,.948,stone,15)
  f.box(u,.588,-.003,w+.45,1.187,.311,concrete,15)
  if(i===1||i===2)f.box(u,4.295,.041,w,.481,.282,concrete,15)
}
export function robarts(b,labels){
  for(const [a,c,d,e] of faces){
    const lower=wall(b,a,c),upper=wall(b,d,e)
    for(let i=0;i<4;i++){
      const u=[-26.292,-6.572,6.572,26.292][i]
      podium(lower,u,i)
      blade(upper,u,i)
    }

  }
  // Triangular east prow above the accessible first-floor doors.
  const e=frame(b,-198.304,-387.105,half-.0076)
  windowStrip(e,0,17.146,.07,4.292,24.965,3,7)
  e.box(0,11.313,.442,6.49,.766,1.037,stone,15)
  for(const sign of sides){
    e.box(sign*2.739,16.017,.687,1.174,23.42,2.135,concrete,15)
    const flank=sign>0?wall(b,[-198.29,-390.2],[-205.2,-394.204]):wall(b,[-205.3,-380.16],[-198.35,-384.03])
    windowStrip(flank,0,17.017,.11,5.962,24.877,4,6)
    flank.box(0,11.317,.36,8.39,.769,1.081,stone,15)
    for(let s of sides)flank.box(s*3.388,16.942,.131,1.078,25.291,.816,concrete,15)
    oriel(flank,-sign*1.163,23.717,.331,3.802,1.945)
    const arrow=sign>0?wall(b,[-193.05,-387.1],[-199.65,-390.95]):wall(b,[-199.7,-383.3],[-193.05,-387.1])
    panel(arrow,0,44.181,.067,7.708,28.994,0x827b6a,16)
    windowStrip(arrow,-sign*2.284,44.291,.091,3.082,29.232,2,8)
    for(let i=0;i<=8;i++)panel(arrow,0,29.831+i*3.674,.125,7.731,i===8?.543:.191,stone,15)
    arrow.box(sign*3.781,44.482,.152,.238,29.531,.329,stone,15)
    // The diamond soffit is angled up to the very end of the beak.
    e.tri([sign*3.428,26.725,1.662],[sign*3.428,29.85,-.902],[0,29.894,5.397],stone,15)
    e.tri([sign*3.428,26.725,1.662],[0,29.894,5.397],[0,26.754,-.047],concrete,15)
    e.tri([sign*3.428,26.725,1.662],[0,26.754,-.047],[sign*3.428,26.735,-1.03],concrete,15)
  }
  // Sloped stair enclosure at the centre of the front. Long glazed
  // transom and matte bronze sliding leaves flank the original stair core.
  for(const sign of sides){
    const door=frame(b,sign===1?-204.42:-204.488,-387.173-sign*5.33,half-.008)
    streetDoor(door,labels)
  }
  // Pale poured concrete runs the full width beneath the overhang.
  // The two glazed entrances are recessed on either side of the core.
  e.box(0,.053,-.867,14.183,.105,11.546,0xbcb5a9,11)
  for(let i=-5;i<=5;i++)e.box(i*1.297,.107,-.823,.027,.008,11.315,0x8a8377)
  for(let i=-3;i<=3;i++)e.box(0,.109,-1.094+i*1.478,14.097,.007,.022,0x8a8377)
  const shaft=frame(b,-194.539,-387.101,half-.004)
  panel(shaft,0,1.991,.013,1.617,2.614,bronze)
  for(let j=0;j<23;j++)shaft.box(0,.719+.109*j,.047,1.561,.054,.109,0x696557)
  for(const side of sides){
    const f=side===1?wall(b,[-194.55,-387.95],[-199.35,-390.75]):wall(b,[-199.4,-383.5],[-194.55,-386.25])
    f.box(0,3.986,.116,5.654,.545,.309,midConcrete,15)
    for(let j=0;j<3;j++)f.box((j-1)*1.916,.193,.063,1.896,.231,.125,0x8d887a,15)
    f.box(-side*1.709,1.49,.061,.429,.76,.122,0x393c3a)
    labels.add(f,-side*1.709,1.506,.134,.378,.343,'130','stone')
  }
}

export function common(b,labels){
  const entry=wall(b,[-305.9,-352.5],[-297.2,-350.25])
  curtain(entry,0,2.422,.102,8.943,4.781,6,2,{frame:dark})
  glassEntry(entry,.248,.051,.276,4.939,4,{frame:alloy,h:2.585})
  entry.box(0,4.683,.397,9.684,.219,1.392,alloy)
  entry.box(0,3.082,.365,4.986,.489,.191,dark)
  labels.add(entry,0,3.084,.465,4.314,.435,'Robarts Common','street')
  // Relief at the angled west edge and along the pedestrian arcade.
  const ground=wall(b,[-306.65,-367.9],[-306.75,-355.55])
  curtain(ground,0,2.406,.09,12.306,4.716,8,2,{frame:dark})
  const port=wall(b,[-306.3,-412.85],[-306.3,-408.05])
  curtain(port,0,2.426,.096,4.784,4.738,4,2,{frame:dark})
  glassEntry(port,0,.059,.286,2.532,2,{frame:alloy,h:2.514})
  const west=wall(b,[-308.25,-406.4],[-308.6,-363.25])
  for(let i=0;i<=4;i++){
    const y=[4.9,9.1,13.4,17.6,23.3][i]
    west.box(0,y,-.308,43.361,i===0?.216:.102,.922,dark)
    west.box(0,y+.119,-.251,43.355,.124,.832,alloy)
  }
  const link=wall(b,[-306.3,-408.05],[-306.65,-367.9])
  link.box(0,4.812,-5.974,40.159,.161,13.67,0x676655)
  for(let n=0;n<13;n++){
    link.box(-18+n*3,4.721,-6.907,.119,.126,13.613,alloy)
    for(let x of [1,5,9])link.box(-18+n*3,4.66,-x,.087,.084,1.162,0xe7dbad,6)
  }
}


// Raised Fisher entrance at the bend of the St George approach.
function roundDoor(f,u){
  const r=1.142, v=.069
  f.post(u,2.57,v,r+.053,.186,bronze,r+.053,20)
  f.post(u,.009,v,r+.067,.066,alloy,r+.067,20)
  f.post(u,.032,v,.073,2.538,bronze)
  for(let i=-6;i<6;i++){
    const a=i*Math.PI/12,c=(i+1)*Math.PI/12
    if(i===-2||i===1||i===0||i===-1)continue
    const bottom=i=>[u+r*Math.sin(i),.063,v+r*Math.cos(i)]
    const p=bottom(a),q=bottom(c)
    f.quad(p,q,[q[0],2.576,q[2]],[p[0],2.576,p[2]],0x36474c,14)
    if(i%2===0)f.post(p[0],.051,p[2],.027,2.532,alloy)
  }
  for(const a of [-.15,Math.PI/2-.15]){
    const door=f.local(u,0,v,a)
    panel(door,0,1.3,0,r*2,2.48,0x233440,14)
    for(let sign of sides)door.box(sign*r,1.303,0,.039,2.49,.046,bronze)
    door.box(0,1.148,.036,2.24,.056,.051,alloy)
  }
}
function gallery(f,w,n){
  f.box(0,1.201,.057,w,2.399,.156,0x8d887c,15)
  panel(f,0,10.096,.116,w,15.61,0xb5b4ab,5)
  for(const y of [2.33,5.8,9.281,12.761,16.241])f.box(0,y,.112,w,.041,.066,0x645c53)
  for(let i=0;i<n;i++)panel(f,(i/n-.5)*w,10.032,.12,.021,15.31,0x615b52)
  f.box(0,17.763,.082,w,.562,.108,bronze)
  const extent=w*.5
  f.quad([-extent,17.983,.113],[extent,17.983,.113],[extent,20.81,1.748],[-extent,20.81,1.748],concrete,15)
  f.box(0,21.282,.846,w,.976,1.844,concrete,15)
  f.box(0,24.724,.818,w,5.961,1.68,0x8a8578,16)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    windowStrip(f,x,24.672,1.678,.308,5.861,1,2)
    for(const s of sides)f.box(x+s*.229,24.68,1.715,.112,5.885,.157,bronze)
  }
  f.box(0,28.242,.791,w,1.132,2.002,concrete,15)
  for(const s of sides)f.tri([s*extent,17.983,.113],[s*extent,20.818,1.748],[s*extent,20.818,-.091],concrete,15)
}
export function rareBooks(b,labels){
  for(const [p,q,n] of [
    [[-204.1,-334.75],[-204.1,-342.95],3],
    [[-204.1,-342.95],[-211.15,-346.95],3],
    [[-212.35,-327.15],[-206.05,-330.75],3],
    [[-225.7,-319.45],[-219.7,-322.85],3],
    [[-237.7,-323.7],[-230.4,-319.6],3],
    [[-237.6,-331.85],[-237.7,-323.7],3]
  ])gallery(wall(b,p,q),Math.hypot(p[0]-q[0],p[1]-q[1])+.213,n)
  // South-east chamfer and ground-floor exhibition cases, as seen from
  // St George. The small exhibition graphics are original coloured blocks.
  const caption=wall(b,[-204.1,-342.95],[-211.15,-346.95])
  labels.add(caption,0,4.726,.172,6.732,.563,'Fisher Rare Book Library','letters')
  const exhibit=wall(b,[-204.1,-334.75],[-204.1,-342.95])
  exhibit.box(0,1.631,.229,6.744,3.225,.318,bronze)
  for(let i=0;i<3;i++){
    const m=exhibit.local((i-1)*2.194,0,.406)
    panel(m,0,1.652,.023,2.035,2.917,[0x912d51,0x283f48,0x8f1f56][i])
    const tint=[0xd65d8c,0xb69e7a,0xe36284][i]
    for(let k=0;k<4;k++){
      const u=-.246+.328*k
      panel(m,u,1.012,.036,.253,1.12+.071*k,tint)
      panel(m,u,1.433,.047,.257,.036,bronze)
    }
    for(let k=0;k<8;k++)panel(m,-.575,1.803+k*.024,.038,.483,.011,stone)
    m.box(0,.185,.056,2.108,.09,.12,alloy)
    labels.add(m,0,2.548,.058,1.694,.24,['BOOKS','PRINT','ARCHIVES'][i],'street')
  }
  exhibit.box(0,3.269,.36,6.946,.185,.688,bronze)
  const shaft=wall(b,[-217.65,-322.55],[-212.95,-325.2])
  shaft.box(0,20.368,.19,5.441,40.736,.71,concrete,15)
  for(const s of sides) {
    shaft.box(s*2.323,20.11,.566,.832,40.161,.68,concrete,15)
    shaft.tri([s*2.893,32.718,.795],[s*2.893,35.278,2.746],[s*2.893,35.278,.424],stone,15)
  }
  shaft.quad([-2.904,32.724,.79],[2.904,32.724,.79],[2.904,35.327,2.75],[-2.904,35.327,2.75],concrete,15)
  shaft.box(0,38.027,1.213,5.838,5.423,3.078,concrete,15)
  panel(shaft,0,37.723,2.757,3.347,4.756,0x313b39)
  for(let i=0;i<23;i++)shaft.box(0,35.414+i*.207,2.781,3.42,.081,.164,0x514e47)
  const entry=frame(b,-227.35,-355.461,half)
  for(let i=0;i<landing.length;i++){
    const [a,c]=landing[i], [p,q]=landing[(i+1)%landing.length]
    b.quad([a,0,c],[a,fisher.h,c],[p,fisher.h,q],[p,0,q],concrete,15)
    b.triangle([-220,fisher.h,-355],[p,fisher.h,q],[a,fisher.h,c],0xbcb8af,11)
  }
  const lowerLanding=frame(b,-213.52,-357.596,half)
  labels.add(lowerLanding,0,3.006,.059,3.19,.298,'Robarts Library','letters')
  curtain(entry,.378,7.393,.113,14.552,7.313,10,2,{frame:bronze,bar:.091})
  for(const s of sides){
    roundDoor(entry.local(0,3.705,.231),s*1.367)
    entry.box(3.831*s,4.132,5.796,.327,.903,11.624,concrete,15)
    entry.box(3.831*s,4.692,5.763,.075,.085,11.661,bronze)
    for(let i=0;i<8;i++)entry.post(3.831*s,4.526,.173+1.616*i,.031,.17,bronze)
  }
  entry.box(0,7.071,1.44,7.378,.236,3.299,concrete,15)
  entry.box(0,6.721,2.974,7.317,.512,.156,bronze)
  labels.add(entry,0,6.739,3.056,6.612,.46,'Thomas Fisher Rare Book Library','street')
  const {x,z,a,w,n,d,pad,rest,h,rise}=fisher
  const f=frame(b,x,z,a)
  for(const side of sides){
    const u=side*(w*.5-.056)
    const start=side===1?.342:1.842
    f.box(u,h+.411,(start+pad+.168)*.5,.218,.824,Math.abs(pad+.168-start)+.017,concrete,15)
    for(let i=0;i<n;i++){
      const v=pad+i*d+(i>=n*.5?rest:0),y=h-i*rise
      f.box(u,(y+.208)*.5,v+d*.5,.256,y+.208,d+.021,concrete,15)
      if(i%3===0||i===n-1)f.post(u,y+.339,v+d*.5,.038,.594,bronze)
    }
    for(let k=0;k<=1;k++){
      const low=pad+k*(n*d*.5+rest)
      const top=h+.941-k*rise*n*.5
      const hi=low+n*d*.5, head=top-.551, foot=head-rise*n*.5
      // The concrete coping and the steel rail are straight on each run.
      f.quad([u-.164,head,low],[u-.164,foot,hi],[u+.164,foot,hi],[u+.164,head,low],stone,15)
      for(const side of sides){
        const x=u+.164*side
        const a=[x,head,low],b=[x,foot,hi],c=[x,foot-.235,hi],e=[x,head-.235,low]
        if(side>0)f.quad(a,b,c,e,concrete,15)
        else f.quad(b,a,e,c,concrete,15)
      }
      for(const [y,v] of [[head,low],[foot,hi]])f.box(u,y-.12,v,.329,.246,.04,concrete,15)
      f.line([u,top,low],[u,top-rise*n*.5,hi],.046,bronze)
      if(k===0){
        const mid=low+n*d*.5
        f.box(u,h-rise*n*.5+.941,mid+rest*.5,.087,.084,rest+.055,bronze)
        f.box(u,(h-rise*n*.5+.377)*.5,mid+rest*.5,.256,h-rise*n*.5+.377,rest+.057,stone,15)
      }
    }
  }
  const bridge=wall(b,[-216.115,-348.05],[-216.15,-362.59])
  bridge.box(0,11.218,-3.317,16.322,1.382,6.94,concrete,15)
  bridge.box(0,13.836,-3.305,16.322,4.115,6.648,bronze)
  curtain(bridge,0,13.836,.081,16.084,3.993,12,1,{frame:bronze})
  bridge.box(0,16.473,-3.312,16.322,1.336,7.036,concrete,15)
  for(let i=0;i<7;i++)bridge.box(-6.622+2.2*i,10.509,-2.77,.102,.105,1.361,0xf0dfb8,6)
}

// ERA's St George elevation and photo 15. Keep the sign attached to
// the concrete lintel and the light slots inside the surveyed recess.
const midConcrete=0xa49c90
function streetDoor(f,labels){
  panel(f,0,1.723,.021,2.519,3.419,bronze)
  curtain(f,.102,1.537,.051,2.168,2.909,2,1,{frame:bronze,bar:.051,low:true})
  for(const s of sides){
    const x=.102+s*.543
    panel(f,x,1.208,.118,1.027,2.121,glass,14)
    f.box(x,.204,.115,1.054,.126,.062,0x666662)
    f.box(x,2.251,.136,1.064,.081,.083,bronze)
    f.box(x,1.13,.144,1.059,.108,.07,bronze)
    for(const t of sides)f.box(x+t*.525,1.193,.143,.042,2.21,.066,bronze)
    for(let k=0;k<3;k++)panel(f,x+.153*(k-1),1.399,.163,.063,.063,0xbfbba7)
    f.box(s*1.232,1.491,.118,.105,3.051,.224,midConcrete,15)
    f.box(s*1.483,2.193,.067,.426,4.317,.461,concrete,15)
  }
  // Finned return-air grille, sensor, notice papers behind the glass.
  for(let i=0;i<31;i++)f.box(-1.096,.158+i*.091,.127,.174,.049,.079,alloy)
  for(let i=0;i<3;i++){
    const x=[-.528,.667,.748][i],y=[1.734,1.909,1.567][i]
    panel(f,x,y,.142,.218,.259,i===1?0xd6ca7d:0xcacbc2)
    for(let j=0;j<4;j++)panel(f,x,y-.071+.048*j,.149,.147-.022*(j%2),.017,0x36465a)
  }
  f.box(.108,2.382,.134,2.214,.224,.131,bronze)
  f.box(.108,2.372,.235,.258,.096,.087,0x222422)
  f.box(0,3.301,.123,2.612,.661,.331,rawCast,15)
  labels.add(f,0,3.305,.296,2.251,.322,'Robarts Library','letters')
  windowStrip(f,0,3.966,.081,2.472,.656,2,1)
  // The surveyed underside steps back obliquely. Only the jamb
  // recess itself has a continuous soffit for a recessed fitting.
  f.box(0,4.304,.507,2.638,.182,1.239,midConcrete,15)
  f.box(0,4.203,.571,1.202,.066,.209,0x393735)
  f.box(0,4.161,.571,1.145,.035,.123,0xf0dcaf,6)
  f.box(-1.454,1.181,.332,.156,.259,.071,0x173055)
  f.post(-1.454,1.163,.377,.045,.057,alloy,.045,7)
}
const rawCast=0xc9c0b1
