// Local facade coordinates. The wall plane sits at z; outward reveals,
// kick plates, paired lever handles and real transoms build out from it.
export const alloy=0x969998
export const dark=0x333d43
export const concrete=0xc1bcb1
export const tint=0x3e5360
export function panel(f,u,y,z,w,h,col,tag=0,rows=0){
  const a=u-w*.5,b=u+w*.5,l=y-h*.5,t=y+h*.5
  f.quad([a,l,z],[b,l,z],[b,t,z],[a,t,z],col,tag,rows)
}
export function curtain(f,u,y,z,w,h,n,m=1,opt={}) {
  const {frame=alloy,glass=tint,bar=.066,depth=.137,slab=0,cap=false,low=false}=opt
  const x=u-w*.5,Y=y-h*.5
  panel(f,u,y,z+.019,w,h,glass,14,m)
  for(let i=0;i<=n;i++){
    const a=x+w*i/n
    if(low)panel(f,a,y,z+.046,bar,h,frame,5)
    else f.box(a,y,z+depth*.5,bar,h,depth,frame)
  }
  for(let j=0;j<=m;j++){
    const b=Y+h*j/m
    f.box(u,b,z+depth*.5,w+.046,bar,depth+.021,frame)
    if(j<m&&slab>0){
      panel(f,u,b+slab*.5,z+.034,w,slab,dark)
      f.box(u,b+slab,z+depth*.43,w,bar*.7,depth*.79,frame)
    }
  }
  if(cap)f.box(u,y+h*.5+.037,z+.102,w+.275,.138,.416,frame)
}

export function glassEntry(f,u,bottom,z,total,leaves=2,{frame=dark,h=2.291,glass=0x24313a,mat=alloy,hood=0}={}) {
  const w=total/leaves
  panel(f,u,bottom+h*.5,z+.018,total+.044,h,0x1d2123)
  // One continuous vestibule seen through the whole door assembly.
  // Independent glass quads would choose a different room behind each leaf.
  panel(f,u,bottom+h*.5,z+.059,total-.073,h-.096,glass,14,-1)
  for(let j=0;j<leaves;j++){
    const x=u+(j-(leaves-1)*.5)*w,s=j%2===0?1:-1
    const X=x+(w*.5-.17)*s
    for(const sign of [-1,1])f.box(x+sign*(w*.5-.023),bottom+h*.5,z+.092,.057,h,.104,frame)
    f.box(x,bottom+.138,z+.109,w,.193,.064,mat,5)
    f.box(x,bottom+h-.041,z+.092,w,.097,.123,frame)
    f.box(x,bottom+1.042,z+.089,w-.071,.078,.093,frame)
    for(let y of [.837,1.358])f.box(X,bottom+y,z+.161,.041,.047,.148,mat)
    f.post(X,bottom+.818,z+.221,.022,.563,mat,.022,6)
    panel(f,x,bottom+1.494,z+.071,w*.28,.09,0xd3e3e6)
  }
  for(let s of [-1,1])f.box(u+s*(total*.5+.037),bottom+h*.5,z+.074,.091,h+.037,.204,frame)
  f.box(u,bottom+.036,z+.127,total+.18,.071,.384,mat,5)
  if(hood>0)canopy(f,u,bottom+h+.44,z,total+.823,hood,mat)
}
export function canopy(f,u,y,z,w,d,col=alloy) {
  f.box(u,y,z+d*.5-.042,w,.146,d+.092,col)
  f.box(u,y+.071,z+d*.5,w-.132,.071,d,0x657e7e)
  f.box(u,y-.073,z+d,w+.07,.131,.09,dark)
  const n=Math.ceil(w/1.87)
  for(let i=0;i<=n;i++){
    const x=u+w*(i/n-.5)
    f.box(x,y-.097,z+d*.5,.076,.139,d+.039,dark)
    if(i===1||i===n-1){
      f.line([x,y+.053,z+d*.85],[x,y+.394*d,z],.032,dark)
      f.box(x,y-.136,z+d*.592,.323,.06,.14,0xf4e5c1,6)
    }
  }
}
export function parapet(f,u,y,z,w,r=.986,rail=alloy){
  const n=Math.ceil(w/1.471)
  f.box(u,y+r,z,w+.079,.059,.076,rail)
  f.box(u,y+.149,z,w,.042,.044,rail)
  for(let i=0;i<=n;i++)f.box(u+(i/n-.5)*w,y+r*.5,z,.052,r,.067,rail)
  for(let j=0;j<n*5;j++)panel(f,u+(j/(n*5)-.5)*w,y+(r+.139)*.5,z+.026,.024,r-.139,rail)
}
