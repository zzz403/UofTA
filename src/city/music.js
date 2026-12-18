// Edward Johnson Building and Walter Hall. The 8.3 m high soffit projects
// over the glazing on three elevations. Leave the two brick masses and
// mechanical roofs in the survey, including the high MacMillan stage house.
import {frame,TAU} from './geometry.js'
import {curtain,panel,glassEntry} from './curtain.js'
import {musicStair,musicBridge,musicColumns,westLevel,eastLevel,slope} from './music-access.js'

const pi=Math.PI,side=[-1,1]
const cast=0xbcb4a5,lintel=0xaaa192,metal=0x494d4d,steel=0x978e83,cement=0xaba79a
const glazing=0x444f52,stone=0x9a948a,pale=0xd0c7b6,iron=0x32383d
const warm=0xd9be87,red=0x882d2d,brick=0x965649
const eastGlass={bar:.075,frame:metal,glass:glazing,depth:.121}
const westGlass={...eastGlass,bar:.058,frame:0x6a6056,glass:0x4e585d}
function rail(f,u,start,end,H,gap,black=false){
 const count=Math.ceil((end-start)/gap),color=black?iron:steel
 const p=(v,y)=>[u,H(v)+y,v]
 for(let j=0;j<=count;j++){
   const v=start+(end-start)*j/count
   f.box(u,H(v)+.535,v,black?.104:.054,1.098,black?.085:.052,color)
   f.box(u,H(v)+.016,v,.148,.054,.162,color)
   if(!j)continue
   const before=v-(end-start)/count
   f.line(p(before,1.049),p(v,1.049),.042,color,.042,6)
   f.line(p(before,.549),p(v,.549),.026,color,.026,5)
   if(black)for(const y of [.208,.376,.714,.88])f.line(p(before,y),p(v,y),.009,steel,.009,3)
 }
}
function deck(f,start,end,w,level,col,kerb){
 const l=w*.5,a=level(start),b=level(end)
 const p=(s,k,d)=>[l*s,(k?b:a)+d,k?end:start]
 const floor=[p(-1,0,0),p(-1,1,0),p(1,1,0),p(1,0,0)]
 f.quad(...floor,col,11)
 for(const s of side){
   const g=f.local(l*s,0,0)
   f.quad(p(s,0,0),p(s,1,0),p(s,1,-.312),p(s,0,-.312),lintel,5)
   if(kerb)g.line([0,a+.052,start],[0,b+.052,end],.071,cast,.071,5,5)
 }
 f.quad(p(-1,0,-.312),p(1,0,-.312),p(1,1,-.312),p(-1,1,-.312),stone,5)
}
export function musicWalk(b,labels){
 const {x,z,a,width,length}=musicBridge
 const f=frame(b,x,z,a),mid=length-29.84
 deck(f,-.159,mid,width,westLevel,0xab9e8b,true)
 deck(f,mid,length,width,westLevel,0xb8aa95,true)
 for(const s of side)rail(f,s*width*.474,0,length-.131,westLevel,1.94,true)
 for(let v=1;v<length-.05;v+=1.213)f.box(0,westLevel(v)+.003,v,width-.075,.012,.021,0x675f56)
 for(const v of [3,12,21]){
   const h=westLevel(v)-.238
   f.box(0,h*.5-.02,v,2.59,h,.584,lintel,5)
   f.box(0,h-.071,v,3.644,.163,.838,stone,5)
 }
 const placard=f.local(-1.834,0,length-.221)
 placard.box(0,.607,0,.742,1.136,.096,iron)
 labels.add(placard,0,.747,.061,.707,.737,'FACULTY OF MUSIC','campus')
}
function entry(f,y,v,w=5.37){
 curtain(f,0,y+1.494,v,w,2.995,6,1,eastGlass)
 glassEntry(f,0,y,v+.178,3.696,4,{frame:0xc9bfab,h:2.29,mat:cast,glass:0x38434c})
 f.box(0,y+2.334,v+.174,w,.118,.138,pale)
 f.box(0,y+.047,v+.177,w+.292,.084,.773,cast,5)
 for(const s of side)f.box(2.024*s,y+2.72,v+.126,.824,.042,.019,warm,6)
}
function ramp(f){
 const L=slope.bottom-slope.top,x=(slope.east+slope.west)/2
 const g=f.local(musicStair.z-slope.top,0,x-musicStair.x,-pi/2)
 const level=v=>eastLevel(v+slope.top)
 deck(g,-.02,L,slope.east-slope.west,level,cast,true)
 for(const s of side)rail(g,s*(slope.east-slope.west)*.469,0,L,level,2.032)
 for(const k of [2,6,10])g.box(0,level(k)*.5-.092,k,1.48,level(k)-.173,.36,stone,5)
 for(const u of [-2.631,2.631]){
   rail(f,u,musicStair.pad,musicStair.length,v=>musicStair.h-(v-musicStair.pad)*musicStair.rise/musicStair.d,1.147)
   const t=f.local(u,0,musicStair.pad,pi)
   const length=u<0?musicStair.pad-1.154:musicStair.pad
   rail(t,0,0,length,()=>musicStair.h,1.381)
 }
}
export function musicEast(b,labels){
 const {x,z,h}=musicStair
 const f=frame(b,x,z,pi/2)
 const center=z+494.325
 for(const s of side){
   for(const q of [1,2,3,4]){
     const u=q*6.563*s
     if(u< -23.79)continue
     const w=(u>25?6.956:6.559)
     curtain(f,u,2.546,.056,w,3.433,5,1,eastGlass)
     panel(f,u,2.25,.189,w-.046,.046,0x554f41)
     f.box(u,.479,.091,w,.901,.348,cast,5)
     f.box(u,.871,.231,w+.03,.097,.332,pale,5)
   }
 }
 for(const [y,d,k] of [[4.662,.705,1.123],[8.927,1.215,1.86]]){
   f.box(center,y,.5*k-.009,53.616,d,k,lintel,5)
   f.box(center,y-.5*d+.034,k,53.659,.076,.084,stone)
 }
 curtain(f,center,6.653,.058,53.759,3.327,39,1,eastGlass)
 for(const z0 of musicColumns){
   const u=z-z0
   if(Math.abs(u)<2.7)continue
   f.post(u,.033,.729,.294,8.298,cast,.294,12,5)
   f.box(u,7.992,1.179,.713,.182,.561,cast,5)
   f.box(u,7.935,1.253,.572,.032,.326,warm,6)
 }
 // Wide east lobby, raised landing and its separate walkway from the south.
 entry(f,h,.112,6.524)
 f.box(0,4.414,.777,7.212,1.045,1.661,cast,5)
 labels.add(f,0,4.475,1.623,5.846,.625,'FACULTY OF MUSIC','stone')
 for(const s of side){
   f.post(s*3.286,.032,1.428,.19,8.276,cast,.19,10,5)
   f.box(s*3.286,4.481,1.63,.585,1.049,.113,red)
   const g=f.local(s*3.286,4.493,1.699)
   for(let i=0;i<8;i++){
      const p=k=>[-.177*Math.sin(pi*k/8),.34*Math.cos(pi*k/8),0]
      g.line(p(i),p(i+1),.041,pale,.041,4)
   }
   g.box(.002,0,0,.037,.748,.034,pale)
 }
 ramp(f)
 for(const u of [-6.583,7.347]){
   for(let j=0;j<4;j++)f.box(u+j*.537,10.187,1.795,.329,.102,.093,lintel)
 }
 f.box(-1.322,13.515,1.013,20.868,.134,1.975,pale,5)
}
export function musicWest(b,labels){
 const f=frame(b,181.186,-489.124,-pi/2)
 f.box(-5.2,1.386,.078,53.717,2.768,.251,cast,5)
 f.box(-5.2,2.727,.479,53.754,.278,.997,stone,5)
 curtain(f,-5.2,5.586,.141,53.672,5.72,42,2,{...westGlass,slab:.19})
 entry(f,westLevel(0),.317,4.71)
 f.box(0,4.232,.485,6.176,.798,1.178,cast,5)
 labels.add(f,0,4.244,1.107,5.84,.447,'FACULTY OF MUSIC','stone')
 for(const i of [-3,-2,-1,1,2,3,4]){
    const u=-i*6.312
    f.post(u,.016,.764,.248,8.263,cast,.248,12,5)
 }
 for(const s of [-1,1]){
    const face=f.local(s>0?16.681:-24.077,0,.015)
    for(let n=0;n<4;n++)face.box((n-1.5)*2.275,1.239,.198,.024,2.394,.052,stone)
 }
 f.box(-3.822,8.925,.979,56.324,1.207,1.763,lintel,5)
 f.box(-3.822,9.497,1.768,56.415,.12,.213,pale)
 f.box(-.836,13.515,.849,20.691,.173,1.926,pale,5)
 const g=frame(b,200.287,-467.491)
 for(const s of side){
   const u=s<0?-13.727:12.754
   curtain(g,u,5.752,.089,11.126,5.513,9,2,westGlass)
   g.box(u,1.637,.092,11.206,3.181,.33,cast,5)
   for(let k=0;k<3;k++)g.post(u+(k-1)*5.218,.052,.72,.221,8.253,cast,.221,12,5)
 }
 g.box(0,8.927,1.633,41.846,1.199,2.307,lintel,5)
 g.box(-.932,10.934,5.919,15.224,.188,6.557,pale,5)
 g.box(-.991,10.88,9.554,5.752,.24,1.561,cast,5)
 g.box(-.991,5.619,10.301,5.621,10.527,.327,stone,5)
 for(const h of [1.1,3.77,7.29,10.13]){
   g.box(-.991,h,10.47,5.641,.096,.138,cast,5)
 }
 curtain(g,-.982,5.529,10.495,4.827,6.21,4,2,{frame:steel,depth:.127,glass:0x414e55,slab:.128})
 for(const s of side)g.box(s*2.246-.982,5.499,10.638,.257,6.356,.398,cast,5)
 curtain(g,-.975,5.618,9.21,13.289,6.58,11,2,westGlass)
 for(const s of side){
   const r=g.local(s*7.481-.946,0,5.189,s*pi/2)
   curtain(r,0,5.611,.119,6.321,6.588,6,2,westGlass)
 }
}
export function macmillanStage(b){
 const north=frame(b,200.255,-533.047)
 for(let i=0;i<4;i++){
   const g=north.local(0,0,0,i*pi/2),w=i%2?16.503:41.079,d=i%2?20.549:8.29
   g.box(0,27.448,d,w+.452,.559,.483,pale,5)
   if(i!==0){
     g.box(0,1.34,d,w,.13,.202,lintel,5)
     g.box(0,1.215,d,w,.139,.265,cast,5)
     g.box(0,.549,d,w,1.153,.147,brick,3)
     for(const t of side)g.box(t*(w*.5-.079),14.159,d,.262,25.963,.272,brick,3)
   }
 }
 north.box(0,27.763,0,40.875,.166,16.241,0xb1aba6,5)
 for(const s of side){
   north.box(s*11.702,28.383,1.127,3.253,1.254,2.396,cement,16)
   north.box(s*11.702,29.047,1.127,3.417,.181,2.558,pale,5)
 }
 // Two six-light skylight clusters on the studio roof.
 for(const x of [194.42,206.368]){
   const g=frame(b,x,-489.914)
   g.box(0,13.697,0,5.349,.421,5.347,0x716b64,4)
   for(let i=0;i<=6;i++){
     const dx=i?1.72*Math.sin(i*TAU/6):0,dz=i?1.72*Math.cos(i*TAU/6):0
     g.post(dx,13.887,dz,.776,.185,cement,.776,8)
     g.post(dx,14.061,dz,.733,.269,0xe4e5dd,.529,8,1)
   }
 }
}
