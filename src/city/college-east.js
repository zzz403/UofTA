// The old Banting block in the survey pre-dates demolition. Keep this
// view open from College to Surrey Place and the east facade of SR West.
// OSM 1461362158 and the Dec 2025 / Jan 2026 ground photographs show
// a cleared lot, a remnant brick boundary and a rail beside the car park.
import {frame} from './geometry.js'
import {light} from './college-craft.js'
import {panel} from './curtain.js'
import {seed} from './data.js'
const lead=0x4c534f,edge=0x424444,sand=0xc4aa81,cream=0xe6d4b8,brick=0x9e7054
const cap=0x91745e,concrete=0xaaa296
import {eastRail,brickRemnant} from './central-access.js'
export function clearedSite(b){
 const [x,z,w]=brickRemnant
 const f=frame(b,x,z,-.011)
 f.box(0,1.429,0,w,2.797,.409,brick,3)
 f.box(0,.516,.031,w+.031,1.083,.465,concrete,5)
 f.box(0,2.732,.017,w+.113,.217,.543,cap,5)
 f.box(0,2.888,.021,w+.193,.102,.637,lead)
 for(let j=-4;j<=4;j++){
   f.box(j*4.996,1.985,0,.35,1.854,.64,0x96583e,3)
   f.box(j*4.996,.512,0,.463,1.068,.726,concrete,5)
   f.box(j*4.996,2.899,0,.492,.148,.747,edge)
 }
 const end=f.local(-20.547,0,1.082,-Math.PI/2)
 end.box(0,1.387,0,2.299,2.842,.261,0x923c2a,3)
 end.box(0,2.832,0,2.298,.159,.362,lead)
 const [a,c,d]=eastRail
 const rail=frame(b,a,c,Math.PI/2-.00784)
 for(let i=0;i<=15;i++)rail.post((i/15-.5)*d,.013,0,.052,1.046,edge,.052,7)
 for(const h of [.465,1.043])rail.line([-d/2,h,0],[d/2,h,0],.041,edge,.041)
 // The summer surface is inferred. Break up the compacted earth with
 // irregular tufts and sparsely exposed aggregate along the old footprint.
 const rand=seed(1461362158)
 const g=frame(b,470.889,276.494)
 for(let j=0;j<168;j++){
    const u=(rand()-.5)*61.48,v=(rand()-.5)*39.33
    const t=.412+1.982*rand(),r=.293+rand()*.571
    const n=6,y=.025+rand()*.014
    const colour=rand()<.464?0x987941:0x756535
    const q=i=>[u+Math.cos(i*Math.PI*2/n)*t,y,v+Math.sin(i*Math.PI*2/n)*r]
    for(let i=0;i<n;i++)g.tri(q(i+1),q(i),[u,y+.008,v],colour,9)
    for(let i=0;i<4;i++){
       const x=u+(rand()-.5)*t*1.831,z=v+(rand()-.5)*r*1.85
       const h=.103+rand()*.18
       g.tri([x-.142,.028,z],[x+.122,.033,z-.025],[x-.211,h,z+.161],0x9b993f,9)
       g.tri([x,.032,z+.08],[x,.035,z-.091],[x+.072,h+.063,z],0x94a444,9)
    }
 }
}
// The Queen's Park-facing offices, service wing and the tall rear return.
// The city model has three different roof heights at this junction.
export function surreyPlace(b){
 const facade=(x,z,a,w,h,m,n)=>{
   const f=frame(b,x,z,a)
   f.box(0,.489,.056,w+.023,1.037,.189,0x806e57,5)
   f.box(0,h-.015,.006,w+.139,.144,.341,lead)
   f.box(0,h-.319,.083,w+.118,.419,.325,cap,7)
   for(let i=0;i<n;i++){
     const y=2.204+i*3.717
     for(let j=0;j<m;j++){
        const u=(j-(m-1)*.5)*(w-.775)/m
        light(f,u,y,.068,1.158,1.941,{cols:2,rows:2,trim:cream,t:.064,cap:0,ink:0x5b4838,stone:sand,glass:0x46565a})
     }
     f.box(0,y+1.319,.078,w,.13,.276,0xb69768,7)
   }
   for(const s of [-1,1])f.box(s*(w/2-.183),h/2,.076,.349,h,.231,0xae8c5e,7)
 }
 facade(460.522,223.322,.0023,22.247,12.1,11,3)
 facade(472.28,223.314,.002,2.801,19.2,1,5)
 facade(480.45,245.074,.0039,12.807,15.6,6,4)
 facade(493.319,223.976,.0039,13.07,19.2,6,5)
 facade(486.825,234.527,Math.PI/2+.0024,21.042,15.6,10,4)
 facade(474.519,230.083,-Math.PI/2-.0017,13.638,15.6,6,4)
 facade(471.824,240.124,-Math.PI/2-.0078,6.43,15.6,3,4)
 facade(480.682,227.891,.004,12.287,19.2,6,0)
 const upper=frame(b,480.679,227.899,.004)
 for(let j=-2;j<=2;j++)light(upper,j*2.215,17.446,.094,1.26,1.329,{rows:2,cols:2,trim:cream,t:.06,stone:sand})
 const stair=frame(b,471.867,243.38)
 panel(stair,1.097,1.231,.033,1.937,2.408,edge)
}
