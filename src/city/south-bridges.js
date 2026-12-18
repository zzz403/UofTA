import { curtain, panel } from './curtain.js'
import { wall, light } from './south-trim.js'

const alloy=0x919690, steel=0x424949
// Axes are based on the OSM centre line, extended to meet the actual
// surveyed facades. The deck underside, not a painted portal, is what a
// pedestrian sees overhead. None of these links belongs in the ground mask.
function span(b,axis,width,low,high,skin,n,glass=0x334852) {
  const f=wall(b,...axis),h=high-low
  f.box(0,low+.173,0,f.w,.35,width+.126,steel)
  f.box(0,high-.123,0,f.w,.252,width+.187,alloy)
  f.box(0,(low+high)/2,0,f.w,h-.24,width,skin,n?0:3)
  if(n)for(let j=0;j<n;j++){
    const y=low+.248+(j+.5)*(h-.38)/n
    for(let s of [-1,1]){
      const face=f.local(0,0,s*width*.5,s>0?0:Math.PI)
      curtain(face,0,y,.008,f.w-.073,(h-.506)/n,Math.ceil(f.w/1.463),1,{glass,frame:alloy,low:true})
      face.box(0,y-.73,.063,f.w,.114,.116,steel)
    }
  }
  const m=Math.ceil(f.w/3.564)
  for(let i=0;i<m;i++) {
    const x=f.w*((i+.5)/m-.5)
    f.box(x,low-.027,0,.112,.15,width+.018,alloy)
    if(i%2===1)f.box(x+.421,low-.036,0,.446,.081,.216,0xf6e7ca,6)
  }
  return f
}

export function haultainBridge(b){
  const f=span(b,[57.554,247.232,60.076,265.157],2.211,4.378,7.822,0x945844,0)
  for(const side of [-1,1]){
    const q=f.local(0,0,side*1.106,side===1?0:Math.PI)
    for(const x of [-5.89,-.213,5.477]){
      light(b,q,x,6.263,.048,1.962,1.557,3,2,alloy)
      q.box(x,5.419,.039,2.108,.097,.196,alloy)
    }
    q.box(0,7.773,.047,f.w,.202,.176,0x41645c,8)
    q.box(0,4.509,.061,f.w,.186,.126,0x323635)
    for(const x of [-3.046,2.851])q.box(x,6.14,.054,.129,3.36,.14,0x47625b)
    f.box(7.917,3.916,side*.926,2.074,.232,.187,steel)
    f.line([6.699,4.24,side*.926],[8.898,2.756,side*.926],.092,steel)
  }
}

export function examBridge(b){
  const f=span(b,[74.334,355.438,74.144,372.639],2.993,7.726,11.302,steel,1)
  for(const side of [-1,1]){
    const x=side*1.593
    f.box(0,8.406,x,f.w,1.19,.097,0xaeb0a8)
    f.box(0,10.935,x,f.w,.552,.096,0xadb0ac)
  }
}

export function hospitalBridge(b){
  // A short west span and the narrower covered return along the
  // hospital's south wall share the corner but step back on the north.
  span(b,[-438.025,181.637,-421.531,182.063],3.139,4.153,7.96,steel,1,0x45494a)
  span(b,[-421.931,182.693,-397.113,183.243],2.158,4.167,7.973,steel,1,0x344247)
}

export function whitneyBridge(b){
  const f=span(b,[498.472,-1.702,536.027,-1.658],2.741,4.346,7.796,steel,1)
  for(const side of [-1,1]){
    f.box(0,4.691,side*1.449,f.w,.707,.093,0x7e888d)
    for(let j=-2;j<=2;j++){
      const x=j*7.327
      f.line([x-3.53,4.988,side*1.474],[x,7.598,side*1.474],.047,alloy)
      f.line([x+3.53,4.988,side*1.474],[x,7.598,side*1.474],.047,alloy)
    }
  }
}

export function marsBridge(b){
  const f=span(b,[382.672,423.693,382.699,442.956],4.667,24.562,31.568,steel,2)
  for(const side of [-1,1]){
    const q=f.local(0,0,side*2.413,side>0?0:Math.PI)
    for(let j=0;j<3;j++)panel(q,0,24.78+3.256*j,.023,f.w,.39,0xa9b3b5,1)
  }
  f.box(-9.225,28.517,0,1.403,6.435,4.926,0x899699,1)
}
