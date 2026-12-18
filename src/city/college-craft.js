import {panel} from './curtain.js'
import { arch,shade } from './masonry.js'
const tau=Math.PI*2

// Recessed timber sashes on the small colleges. Keep the white sash inside
// the dark reveal. Only the deep sill and head need four side faces.
export function light(f,x,y,z,w,h,opt={}){
 const {ink=0x423a33,trim=0xecdfca,stone=0xb4a48c,t=.065,cols=2,rows=3,glass=0x364249,cap=.13,nose=.198,tag=1}=opt
 panel(f,x,y,z+.011,w+.113,h+.112,ink)
 panel(f,x,y,z+.031,w,h,trim)
 panel(f,x,y,z+.044,w-2*t,h-2*t,glass,tag)
 for(let i=1;i<cols;i++)panel(f,x+(i/cols-.5)*w,y,z+.062,t*.584,h-.03,trim)
 for(let i=1;i<rows;i++)panel(f,x,y+(i/rows-.5)*h,z+.064,w-.03,i*2===rows?t:t*.472,trim)
 if(stone){
   f.box(x,y-h/2-.075,z+nose*.34,w+.256,.123,nose,stone,5)
   if(cap)f.box(x,y+h/2+cap*.5+.021,z+.029,w+.189,cap,.155,stone,5)
 }
}
// A sloped fascia or a ridge roll, made from two edges in a facade plane.
export function band(f,x,y,u,h,z,w,d,col,tag=5){
 const length=Math.hypot(x-u,y-h),a=(y-h)*.5*w/length,b=(u-x)*.5*w/length
 const p=[x-a,y-b,z],q=[u-a,h-b,z],r=[u+a,h+b,z],s=[x+a,y+b,z]
 const back=([x,y,z])=>[x,y,z-d]
 f.quad(p,q,r,s,col,tag)
 f.quad(p,back(p),back(q),q,shade(col,.8),tag)
 f.quad(r,back(r),back(s),s,col,tag)
}
export function gable(f,x,eave,z,w,rise,d,wall,roof,edge,tag=3){
 const top=eave+rise
 f.tri([x-w*.5,eave,z],[x+w*.5,eave,z],[x,top,z],wall,tag)
 for(const s of [-1,1]){
   const u=x+s*(w*.5+.19)
   const y=eave-.19*2*rise/w
   f.quad([u,y,z+.23],[u,y,z-d],[x,top,z-d],[x,top,z+.23],roof,4)
   band(f,u,y,x,top,z+.244,.153,.302,edge)
 }
}
export function throat(f,u,y,v,r,rise,color,tag=0){
 for(let k=0;k<16;k++){
   const p=i=>[u+Math.cos(i*tau/32)*r,y+Math.sin(i*tau/32)*rise,v]
   f.tri([u,y,v],p(k),p(k+1),color,tag)
 }
}
export function linedDoor(f,x,b,z,w,h,wood=0x533529,trim=0x957755,n=2){
 const y=b+h*.5,W=w/n
 panel(f,x,y,z,w+.178,h+.184,0x241f1c)
 for(let i=0;i<n;i++){
   const u=x+(i-(n-1)/2)*W
   f.box(u,y,z+.045,W-.021,h,.069,wood,10)
   panel(f,u,y+.413,z+.092,W-.188,h-.99,0x231d19)
   panel(f,u,y+.413,z+.105,W-.247,h-1.071,0x373c3f,1)
   for(let k=0;k<2;k++)panel(f,u,b+.286+.328*k,z+.092,W-.214,.246,shade(wood,.71),10)
   f.box(u,b+.082,z+.115,W-.158,.13,.034,trim)
   const handle=u+(i%2?-1:1)*(W/2-.129)
   for(const level of [.857,1.177])f.box(handle,b+level,z+.145,.051,.046,.143,trim)
   f.post(handle,b+.832,z+.217,.026,.367,trim,.026,6)
 }
}
export function prow(f,u,y,v,w,h,d,x0,x1,c,tag=3){
 const y0=y-.5*h,y1=y+.5*h
 const points=[[u-w*.5,v],[u-w*.5+x0,v+d],[u+w*.5-x1,v+d],[u+w*.5,v]]
 for(let i=1;i<4;i++){
   const [a,b]=points[i-1],[x,z]=points[i]
   f.quad([a,y0,b],[x,y0,z],[x,y1,z],[a,y1,b],c,tag)
 }
 for(let k of [y0,y1])f.quad(...points.map(([x,z])=>[x,k,z]),c,tag)
}
export function flue(f,x,y,z,w,h,d,red,edge){
 f.box(x,y+h*.5,z,w,h,d,red,3)
 for(const [lift,t,spread] of [[.517,.114,.119],[.254,.244,.065],[.075,.146,.216]]){
   f.box(x,y+h-lift,z,w+spread,t,d+spread,edge,3)
 }
 f.box(x,y+h+.018,z,w*.832,.044,d*.767,0x403431)
}
export function roundDoor(f,x,h,v,r,t,stone,wood){
 const y=h+2.36
 panel(f,x,h+1.183,v+.019,2*r,2.384,0x2c2624)
 throat(f,x,y,v+.022,r,r,0x241e19)
 throat(f,x,y,v+.038,r*.823,r*.801,0x34434a,1)
 arch(f,x,y,v+.28,r,r,t,.27,stone,15,5)
 linedDoor(f,x,h,v+.064,2*r-.191,2.277,wood)
 for(let s of [-1,1])f.box(x+s*(r+t*.5),h+1.177,v+.129,t,2.397,.295,stone,5)
}
