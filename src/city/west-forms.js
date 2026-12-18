import { panel } from './curtain.js'
import { arch, slate, limestone } from './masonry.js'
import { sides, iron, trim } from './west-common.js'

const panes=[0x34424a,0x454c4e,0x64605c,0x404951,0x37444a,0x5e6262]

// Recessed glazing for long runs of apartments. Keep the depth of the
// reveal on all four sides without adding a box for each muntin.
export function casement(b,f,u,y,v,w,h,n=2,col=trim,sill=0,transom=0){
  const d=.062
  const x=u-w*.5,t=y-h*.5
  panel(f,u,y,v+.014,w+.036,h+.026,0x232122)
  for(let j=0;j<n;j++){
    const a=x+(j+.5)*w/n
    const tone=panes[Math.abs(Math.floor(63*a+71*y))%panes.length]
    panel(f,a,y,v+.029,w/n-.068,h-.099,tone,1)
    if(j)panel(f,a-w*.5/n,y,v+d,.071,h,col)
  }
  b.level=1
  for(const s of sides){
    const Y=y+s*h*.5,X=u+s*w*.5
    f.quad([X,t,v-.034],[X,t+h,v-.034],[X,t+h,v+d],[X,t,v+d],col)
    f.quad([x,Y,v-.034],[x+w,Y,v-.034],[x+w,Y,v+d],[x,Y,v+d],col)
    panel(f,X,y,v+d,.073,h+.05,col)
    panel(f,u,Y,v+d,w,.071,col)
  }
  if(transom)panel(f,u,t+h*transom,v+d+.009,w,.065,col)
  b.level=0
  if(sill)f.box(u,t-.063,v+.09,w+.193,.107,.246,sill,5)
}

// Front and back bargeboards bound the two planes of a steep slate roof.
export function gable(f,u,y,v,w,h,d,face,trimColour=trim,tag=3,roof=slate) {
  const r=w*.5
  for(const z of [v,v-d]){
    f.tri([u-r,y,z],[u+r,y,z],[u,y+h,z],face,tag)
    for(const s of sides){
      const A=[u+s*(r+.188),y-.188*h/r,z+.067],B=[u,y+h,z+.067]
      f.quad(A,B,[u,y+h-.204,B[2]],[A[0],A[1]-.204,A[2]],trimColour)
      f.line(A,B,.064,trimColour,.064,4)
    }
  }
  for(const s of sides){
    const X=u+s*(r+.208),Y=y-.208*h/r
    f.quad([X,Y,v+.103],[u,y+h,v+.103],[u,y+h,v-d-.082],[X,Y,v-d-.082],roof,4)
    f.box(X,Y-.085,v-d*.5,.137,.194,d+.231,trimColour)
  }
  f.box(u,y+h,v-d*.5,.146,.095,d+.319,trimColour)
}

export function fan(f,u,y,v,r,h,t,stone=limestone,tag=5,n=13,bar=iron){
  const at=(a,z)=>[u+r*Math.cos(a),y+h*Math.sin(a),v+z]
  for(let j=0;j<n;j++)f.tri([u,y,v+.016],at(Math.PI*j/n,.016),at(Math.PI*(j+1)/n,.016),0x223038,1)
  for(let j=1;j<6;j++){
    const a=Math.PI*j/6
    f.tri([u,y,v+.036],at(a-.027,.036),at(a+.027,.036),bar)
  }
  arch(f,u,y,v+.194,r,h,t,.216,stone,n,tag)
  f.box(u,y,v+.096,r*2,.104,.164,bar)
}

export function stairRails(f,h,n,pad,d,w,col=iron){
  const level=h-n*.153
  for(const s of sides){
    const u=(w*.5-.181)*s
    const pts=[[u,h+.947,.161],[u,h+.947,pad+d*.48],[u,level+.947,pad+d*(n+.48)],[u,level+.947,pad+d*(n+.48)+.31]]
    for(let j=0;j<3;j++)f.line(pts[j],pts[j+1],.039,col,.039,7)
    for(const [x,y,z] of pts.slice(0,3)) f.post(x,y-1.08,z,.038,1.081,col,.038,7)
  }
}
