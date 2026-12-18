import {frame,TAU} from './geometry.js'
import {panel,glassEntry} from './curtain.js'
import {gates} from './gates.js'
import {bellCourt,darkMirror,porticoColumns,quadBenches} from './central-access.js'

const brick=0xb9825e,cotta=0xab7655,brown=0x49372e
const stone=0xd1c6ae,sand=0xb9b299,glass=0x29373b,bronze=0x4e5349,grit=0x746857
const both=[-1,1],pi=Math.PI
function wall(b,x,z,X,Z){
  return frame(b,x,z,-Math.atan2(Z-z,X-x))
}
// Deep timber glazing, projecting concrete fins and alternating
// spandrel panels. In the residential bays the brick returns are solid.
function mullions(f,x,y,z,w,h,n,m,crest=false,limit=.513){
 const dw=w/n,dh=h/m
 panel(f,x,y+h*.5,z,w,h,brown)
 const pigment=[0x283135,0x354148,0x485057,0x2e3739,0x34414a]
 for(let i=0;i<n;i++){
   const u=x+dw*(i-(n-1)/2)
   for(let j=0;j<m;j++){
     const b=y+j*dh
     panel(f,u,b+dh*.559,z+.023,dw-.125,dh*.819,pigment[(i*3+j*2)%5],1)
     const slab=crest?0x7c766b:0x9a9685
     panel(f,u,b+dh*.088,z+.098,dw-.089,dh*.155,slab,5)
     panel(f,u,b+dh*.719,z+.073,dw-.053,.044,brown,10)
     if(!crest){
       panel(f,u,b+dh*.36,z+.076,dw-.067,.053,brown,10)
       panel(f,u,b+dh*.509,z+.071,.04,dh*.917,brown,10)
     }
   }
 }
 for(let i=0;i<=n;i++){
   const u=x+dw*(i-n/2)
   const deep=i%4===0||i===n
   const d=Math.min(limit,deep?.513:.271)
   const extra=crest?(deep?.634:.216):0
   f.box(u,y+(h+extra)/2,z+d/2-.023,deep?.176:.092,h+.173+extra,d,deep?stone:sand,5)
   if(crest&&deep)f.box(u,y+h+extra+.073,z+d/2,.213,.132,d+.102,grit)
 }
 for(let j=0;j<=m;j++)f.box(x,y+j*dh,z+.038,w+.119,.126,.344,limestone(j),5)
}
function limestone(i){return i%2===0?stone:sand}
function suites(f,L,n,{start=0,entry=-1,high=9.912,depth=.44,first=.718,limit=.513}={}){
 const pitch=L/n
 f.box(start+L*.5,high+.091,.014,L,.252,.368,grit,5)
 for(let i=0;i<n;i++){
   const x=start+(i+.5)*pitch
   const w=pitch*.645
   mullions(f,x,i===entry?3.183:first,.048,w,high-(i===entry?3.183:first),4,i===entry?2:3,false,limit)
   for(const s of both){
     const W=(pitch-w)*.5-.051
     f.box(x+s*(w*.5+W*.5+.033),high*.5,depth/2-.013,W,high+.231,depth,brick,3)
     f.box(x+s*(w*.5+W*.5+.033),high+.139,depth/2,W+.043,.101,depth+.068,grit)
   }
   if(i===entry){
     glassEntry(f,x,.067,.067,Math.min(w-.226,2.318),2,{frame:bronze,mat:sand})
     f.box(x,2.652,.571,w+.116,.21,1.279,stone,5)
     f.box(x,2.799,.576,w+.113,.103,1.258,grit)
   }
 }
}
export function masseySouth(b){
 // Stacked library / dining hall, with the projecting crown rising
 // above the strictly horizontal frontage on Hoskin Avenue.
 const hall=frame(b,-82.92,-349.995,.006)
 hall.box(0,11.187,0,20.632,2.712,9.378,cotta,3)
 hall.box(0,15.69,0,20.132,6.87,8.923,0x413c36)
 hall.box(0,19.224,0,20.661,.222,9.386,0x76726b,5)
 for(const s of both){
  const front=hall.local(0,0,4.564*s,s===1?0:pi)
  mullions(front,0,12.267,.061,20.384,7.062,20,3,true)
  const end=hall.local(10.148*s,0,0,s*pi/2)
  mullions(end,0,12.267,.043,8.751,7.062,8,3,true)
 }
 const street=frame(b,-84.266,-342.824,-.004)
 street.box(0,2.033,.407,40.484,4.062,1.115,cotta,3)
 street.box(0,3.937,.929,40.506,.198,.311,grit,5)
 street.box(0,8.217,.107,40.512,3.961,.319,brick,3)
 street.box(0,10.218,.12,40.612,.134,.408,grit)
 for(const s of both){
   const z=s===1?1.512:3.074
   const end=street.local(13.926*s,0,z)
   end.box(0,5.087,.009,12.651,10.181,.296,brick,3)
   end.box(0,10.221,.045,12.779,.183,.374,grit)
   end.box(0,1.694,.161,12.735,3.345,.259,cotta,3)
   end.box(0,3.382,.171,12.722,.097,.337,grit,5)
 }
 mullions(street,.369,4.099,.227,13.609,2.016,14,1)
 // Shallow masonry screen and the clipped end of the vine canopy.
 for(let i=0;i<19;i++){
   const x=i*.728-6.24
   street.box(x,3.849,1.826,.131,.198,2.788,sand,5)
   if(i%5!==4)street.post(x,3.482,3.077,.587,.633,0x375627,.451,7,9)
 }
 street.box(.413,3.747,3.01,13.76,.172,.241,brown,10)
}
export function masseyResidences(b,labels){
 // Align the gate with both the street and quad sides of the OSM ring.
 const g=gates.find(s=>s.id==='MA')
 const f=frame(b,...g.world(0,g.depth/2),g.angle)
 for(const s of both){
   const x=2.181*s
   f.box(x,5.322,.599,.462,10.644,1.826,brick,3)
   f.box(x,10.711,.585,.538,.156,1.934,grit)
   f.box(x,1.839,1.497,.337,3.677,.204,bronze)
   f.box(x,3.776,1.487,.321,.478,.242,0xf7e6bb,6)
   f.box(x,4.067,1.493,.405,.087,.317,brown)
   f.box(x+s*.896,5.097,-.005,1.285,10.192,.396,cotta,3)
 }
 f.box(0,3.633,.752,4.297,.472,1.818,stone,5)
 labels.add(f,0,3.643,1.684,3.347,.328,'MASSEY COLLEGE','stone')
 f.box(0,10.193,.62,3.956,.221,1.609,grit)
 mullions(f,0,4.016,.536,3.693,5.986,5,3,true)
 for(let j=0;j<=6;j++)f.box(0,4.247+j*.929,1.027,3.893,.083,.102,sand,5)
 labels.add(f,-3.057,1.584,.226,1.03,.786,'4 Devonshire Pl','street')
 // Residence stairs appear as blank projecting fins between window stacks.
 suites(f,53.689,8,{start:3.716})
 suites(f,13.782,2,{start:-17.729})
 const west=wall(b,-103.752,-427.0,-103.148,-339.945)
 suites(west,84.68,11,{depth:.293,start:.589})
 const north=wall(b,-66.554,-426.255,-103.745,-427.012)
 // The lane against St Hilda's narrows to just over a metre. Shallow
 // northern fins keep the glazed returns inside the wall's collision skin.
 suites(north,36.909,5,{depth:.168,limit:.145})
 const ci=wall(b,-93.443,-356.317,-93.498,-415.89)
 suites(ci,59.446,8,{entry:3})
 const ce=wall(b,-75.004,-407.328,-74.842,-378.802)
 suites(ce,28.383,4,{entry:2})
 const centre=wall(b,-70.528,-378.786,-70.846,-359.552)
 suites(centre,12.639,2)
 mullions(centre,14.956,4.044,.348,4.145,5.996,4,2)
 const cn=wall(b,-93.496,-415.887,-71.986,-415.809)
 suites(cn,21.382,3,{entry:1})
 const northReturn=frame(b,-71.913,-411.494,-pi/2)
 mullions(northReturn,0,.723,.111,4.361,9.177,4,3)
 const south=wall(b,-73.98,-356.497,-93.462,-356.301)
 mullions(south,9.767,.337,.05,18.998,2.933,18,1)
 glassEntry(south,3.363,.081,.225,2.321,2,{frame:bronze})
 south.box(9.623,3.713,.084,19.631,.837,.268,brick,3)
 south.box(9.623,9.947,.113,19.73,.199,.416,grit)
 for(let i=0;i<33;i++)south.box(.176+i*.594,3.411,1.538,.128,.181,3.242,sand,5)
 south.box(9.582,3.273,2.449,19.886,.229,.194,stone,5)
 for(const [x,z] of porticoColumns)b.box(x,1.664,z,.24,3.32,.253,sand,0,5)
}
// Ron Thom quadrangle. The asymmetric brick screen beside the bell
// stops below the separate concrete and bronze belfry.
function bell(b){
 const f=frame(b,...bellCourt,-.016)
 f.box(0,4.69,0,3.748,9.354,7.058,brick,3)
 f.box(0,9.421,0,3.765,.103,7.084,grit)
 for(const s of both){
   const side=f.local(1.875*s,0,0,s*pi*.5)
   side.box(0,.235,.015,7.077,.471,.118,grit,5)
   side.box(1.621*s,5.037,.026,.132,8.914,.067,0x433830)
   side.box(1.467*s,4.953,.101,.219,9.063,.271,brick,3)
   side.box(2.522*s,3.744,.162,1.723,.185,.387,sand,5)
   side.box(2.519*s,2.077,.041,1.211,2.945,.107,0x453b30,10)
   for(let i=0;i<=7;i++)side.box(1.994*s+i*.15*s,2.064,.119,.044,2.996,.066,bronze)
   const face=f.local(0,0,s*3.528,s>0?0:pi)
   face.box(0,.23,.012,3.753,.459,.131,grit,5)
   face.box(-1.494,4.992,.019,.091,8.913,.06,0x574332)
   face.box(-1.735,5.027,.059,.339,8.994,.119,brick,3)
 }
 const tower=f.local(-.651,0,-.431)
 tower.box(0,13.226,0,1.844,9.993,2.084,cotta,3)
 for(let i=0;i<4;i++){
   const q=tower.local(0,0,0,i*pi/2)
   const d=i%2?.922:1.045
   q.box(-.247,14.067,d,.157,7.995,.037,0x362e25)
   for(let j=0;j<8;j++)q.box(-.237,10.759+j*.876,d+.035,.209,.163,.128,limestone(j),5)
   q.box(.072,17.399,d,.656,.34,.154,brown,10)
   q.box(.072,17.382,d+.05,.462,.239,.128,0x99815e)
 }
 for(let j of both){
   tower.box(j*.755,20.43,0,.339,5.777,1.027,grit,5)
   tower.box(j*.755,22.206,0,.301,3.778,.534,stone,5)
   tower.box(j*.746,22.03,.012,.416,3.104,.174,bronze)
 }
 tower.box(0,21.778,0,1.767,.253,.764,brown,10)
 tower.post(0,20.727,0,.092,.991,bronze)
 tower.post(0,19.261,0,.635,1.524,0x87683f,.376,13)
 tower.post(0,19.206,0,.744,.21,0x735338,.697,13)
 tower.post(0,18.932,0,.123,.328,0x6d5334,.084)
 for(let i=0;i<7;i++)tower.box(0,22.053+i*.278,0,1.337,.071,.411,grit)
}
export function masseyCourt(b){
 bell(b)
 for(const [x,z,w,d] of darkMirror){
   b.box(x,.064,z,w,.152,d,0x655640,0,5)
   b.quad([x-w/2,.147,z-d/2],[x-w/2,.147,z+d/2],[x+w/2,.147,z+d/2],[x+w/2,.147,z-d/2],0x1a3635,19)
   for(const s of both){
     b.box(x+s*w/2,.082,z,.213,.19,d+.233,stone,0,5)
     b.box(x,.082,z+s*d/2,w,.19,.211,stone,0,5)
   }
 }
 for(let k of [-1,0,1]){
   const f=frame(b,-82.122+k*3.806,-360.768)
   f.post(0,.145,0,.087,.068,bronze)
   f.post(0,.186,0,.03,.489,0xb2d0cf,.022,7,20)
   for(let i=0;i<7;i++){
     const g=f.local(0,0,0,TAU*i/7)
     const h=.698+.062*Math.sin(i*1.84)
     g.line([0,.658,0],[.059,h,.113],.024,0x9ac4c8,.019,4,20)
     g.line([.059,h,.113],[.094,.502,.165],.019,0xbad4d8,.015,4,20)
     g.line([.095,.499,.166],[.123,.179,.232],.012,0xd7ece8,.009,4,20)
   }
   for(let j=0;j<3;j++){
     const p=(n,r)=>[r*Math.cos(n*TAU/24),.15,r*Math.sin(n*TAU/24)]
     const r=.291+j*.17
     for(let i=0;i<24;i++)glisten(f,p,i,r)
   }
 }
 // A slim flagstaff and the four seats along the garden paths.
 b.pillar(-73.28,-360.66,.118,10.849,.079,sand,.042,7,5)
 b.box(-73.28,.34,-360.66,1.643,.559,1.297,brick,0,3)
 for(const [x,z] of quadBenches){
   const seat=frame(b,x,z,x< -84?-pi*.5:pi*.5)
   for(let j=0;j<5;j++)seat.box(0,.47,(j-2)*.129,2.238,.089,.111,0x72533b,10)
   for(const s of both)seat.box(s*.804,.261,0,.169,.44,.531,grit,5)
   seat.box(0,.802,-.286,2.243,.222,.095,0x74553c,10)
   for(let i of both)seat.box(i*.817,.528,-.261,.074,.68,.099,bronze)
 }
}
function glisten(f,point,i,r){
 f.quad(point(i,r),point(i+1,r),point(i+1,r+.009),point(i,r+.009),0x75968b,19)
}

