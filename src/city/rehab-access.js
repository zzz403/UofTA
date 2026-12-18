// The two approaches to 500 University Ave. Both start at street level.
// The Simcoe side turns onto a short landing shared by the double doors.
export const rehabStair={id:'RU',x:282.086,z:810.349,a:Math.PI/2+.01632,w:5.646,n:4,d:.286,rise:.149,pad:1.242}
export const rehabRamp={x:243.516,z:810.69,a:-Math.PI/2+.01631,edge:1.944,pad:1.775,end:9.417}
const {x,z,a,edge,pad,end}=rehabRamp
const c=Math.cos(a),s=Math.sin(a)
export const rampPoint=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
export function rampHeight(u){
   return .067+(rehabStair.h-.067)*Math.max(0,Math.min(1,(end-u)/(end-pad)))
}
export function simcoeHeight(X,Z){
 const u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c
 if(u>=-pad&&u<=end&&v>=-.14&&v<=edge)return rampHeight(u)
 return 0
}
export function rehabObstacles({line}){
 const e=rehabStair
 for(const s of [-1,1]){
   const point=d=>[e.x+d*e.s+s*(e.w*.5-.09)*e.c,e.z+d*e.c-s*(e.w*.5-.09)*e.s]
   line(...point(.161),...point(e.length+.047),.177)
 }
 line(...rampPoint(-pad+.052,.047),...rampPoint(-pad+.052,edge),.21)
 line(...rampPoint(-pad,edge-.081),...rampPoint(end,edge-.081),.225)
}
