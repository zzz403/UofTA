import {frame} from './geometry.js'
import {panel, glassEntry} from './curtain.js'

export const ashlar = 0xcdc6b6, cap = 0xddd6c4, zinc = 0x626768, iron = 0x303435
const tints = [0x334044,0x26343b,0x364953,0x273238,0x42505a,0x31414a,0x282e31]

// Chain along the outside of a surveyed edge. Keep its small skew so
// frames still touch at the far end of a long front.
export function wall(b, x, z, X, Z) {
  const f = frame(b, (x+X)/2, (z+Z)/2, Math.atan2(z-Z, X-x))
  f.w = Math.hypot(X-x, Z-z)
  return f
}

export function light(b, f, u, y, v, w, h, cols, rows, metal = zinc, contrast = 0) {
  const glass = tints[Math.floor(Math.abs(u*53+y*73+contrast*19))%tints.length]
  panel(f,u,y,v,w+.098,h+.097,0x222322)
  b.level = 1
  panel(f,u,y,v+.008,w+.054,h+.056,metal)
  b.level = 0
  panel(f,u,y,v+.023,w-.061,h-.057,glass,14)
  b.level = 1
  if (contrast) panel(f,u,y+h*.391,v+.036,w-.067,h*.196,0xa6a194,5)
  for(let i=1;i<cols;i++)panel(f,u+(i/cols-.5)*w,y,v+.048,.041,h,metal)
  for(let i=1;i<rows;i++)panel(f,u,y+(i/rows-.5)*h,v+.049,w,.036,metal)
  b.level = 0
}

export function courses(f,y,v=0){
  f.box(0,y-.177,v+.021,f.w+.316,.249,.364,ashlar,5)
  f.box(0,y-.034,v+.088,f.w+.435,.116,.561,cap,5)
  f.box(0,y+.047,v+.12,f.w+.465,.066,.613,zinc)
}

// A rebated jamb shares its top and bottom faces with the lintel and
// sill. Only the two returns and the beveled front are exposed.
export function jambs(f,u,y,w,h,d,tone) {
  const x=w*.5,lo=y-h*.5,hi=y+h*.5
  for(const s of [-1,1]){
    const x0=u+s*x, x1=x0+s*.155, x2=x0+s*.122
    const edges=[[x0,.051],[x0,d],[x2,d],[x1,.006]]
    if(s<0)edges.reverse()
    for(let k=1;k<edges.length;k++){
      const [a,v]=edges[k-1],[c,q]=edges[k]
      f.quad([a,lo,v],[c,lo,q],[c,hi,q],[a,hi,v],tone,5)
    }
  }
}
export function inset(b,f,u,y,w,h,cols,rows,tone=ashlar,metal=iron) {
  light(b,f,u,y,.079,w,h,cols,rows,metal)
  jambs(f,u,y,w,h,.225,tone)
  f.box(u,y+h*.5+.061,.109,w+.222,.125,.257,tone,5)
  f.box(u,y-h*.5-.079,.133,w+.319,.152,.389,tone,5)
}

// Aggregate paving outside a doorway. On the paths a thin joint line
// keeps a warm infill running between the existing darker border slabs.
export function apron(f,u,v,w,d,colour=0xbeb5a6) {
  f.box(u,.027,v+d*.5,w,.092,d+.041,colour,11)
  for(const sign of [-1,1])f.box(u+sign*w*.431,.031,v+d*.5,.206,.099,d,0x8d887f,5)
}

export function lobby(f,w,h,n,metal=iron,base=.087) {
  f.box(0,base+h*.5,.056,w+.266,h,.128,0x191f20)
  glassEntry(f,0,base,.125,w,n,{frame:metal,mat:0xa7a7a2,h})
  for(const s of [-1,1]){
    f.box(s*(w*.5+.194),base+h*.5,.128,.146,h+.071,.338,ashlar,5)
    f.box(s*(w*.5+.196),base+h+.353,.124,.166,.763,.328,cap,5)
  }
  f.box(0,base+h+.363,.082,w+.235,.755,.169,metal)
  panel(f,0,base+h+.371,.173,w,.584,0x343d42,14)
  for(const s of [-1,1])f.box(s*w*.267,base+h+.363,.198,.049,.648,.085,metal)
}

export function placard(f,labels,u,v,name) {
  for(const sign of [-1,1]) f.box(u+sign*.757,.924,v,.083,1.851,.093,iron)
  f.box(u,1.26,v,1.462,1.153,.111,0xbbbbb7,5)
  labels.add(f,u,1.346,v+.064,1.429,.873,name)
}

