// The approach bends at the top of the seven risers. Footways 1380153261,
// 1540281905 and steps 1380153262. The height and low ramp are estimates.
export const soStair={id:'SO',x:72.753,z:-143.775,a:-2.1599,w:3,n:7,d:.357,rise:.164,base:0,pad:1.473}
const {x,z,a,w}=soStair
const edge=s=>[x+Math.cos(a)*w*.5*s,z-Math.sin(a)*w*.5*s]
export const patio=[edge(-1),edge(1),[72.93,-140.341],[78.955,-140.341],[79.304,-145.031]]
export const foot=[[75.246,-128.716],[77.131,-128.716]]
export function observatoryHeight(X,Z){
 if(Z>=patio[2][1]){
   const t=(Z-patio[2][1])/(foot[0][1]-patio[2][1])
   if(t>1)return 0
   const left=patio[2][0]+(foot[0][0]-patio[2][0])*t
   const right=patio[3][0]+(foot[1][0]-patio[3][0])*t
   return X<left||X>right ? 0 : soStair.h*(1-t)
 }
 for(let i=0;i<patio.length;i++){
    const [x,z]=patio[i],[u,v]=patio[(i+1)%patio.length]
    if((u-x)*(Z-z)-(v-z)*(X-x)>.002)return 0
 }
 return soStair.h
}
export function observatoryBarriers({line}){
 line(...patio[4],...patio[0],.248)
 line(...patio[1],...patio[2],.247)
 line(...patio[2],...foot[0],.116)
 for(const s of [-1,1]){
    const [X,Z]=edge(s)
    line(X,Z,X+soStair.s*soStair.length,Z+soStair.c*soStair.length,.204)
 }
}
