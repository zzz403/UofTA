import { frame } from './geometry.js'
import { curtain, glassEntry, panel } from './curtain.js'
import { lip, light, paving, sides, wall } from './west-common.js'
import { casement } from './west-forms.js'

const masonry=0xb86958, darkBrick=0x954f48, buff=0xe1c298, shade=0x543d39
const trim=0x343432, gold=0xb79863, bronze=0x726052, metal=0x999286
const cream=0xddcfb6, stone=0xbdafa1, glass=0x394951, slate=0x4f5050
const panes=[0x2f414e,0x475566,0x3d4a4f,0x324457,0x5a6268,0x414349,0x5d6460]
const datum=11.47
const halfTurn=Math.PI, turn=halfTurn/2

// The tower above 700 Spadina is split into two bars, with a recessed
// glazed link. The maximum envelope is 70.05 m plus the 5 m plant screen.
// Local +u follows Sussex. v=0 is the south edge of the podium.
const wingNorth={south:-16.891,north:-29.294,east:30.051}
const wingSouth={south:-2.858,north:-13.784,east:27.418}
function oakDatum(b){
  return frame(b,-544.841,-487.87,-.01285)
}

function ribbon(b,f,w,n,base,bands,phase,returns=false){
  const spacing=w/(n+.559)
  // A continuous bronze jamb on either side gives the glass a deep edge
  // even when the little horizontal opening lights drop out at distance.
  let bottom=base
  for(let j=0;j<bands.length;j++){
    const [top,m]=bands[j]
    const h=top-bottom,Y=bottom+h*.5,H=h/m
    const shift=(j%2===0?.154:-.154)*(phase%2?1:-1)
    for(let k=0;k<n;k++){
      const index=(k*29+phase*19+j*17)%67
      const u=w*.5+(k-(n-1)*.5)*spacing+shift
      const win=spacing*(returns?.508:.418)
      panel(f,u,Y,.036,win+.082,h-.053,trim)
      panel(f,u,Y,.052,win-.047,h-.122,panes[index%panes.length],14)
      b.level=1
      for(const s of sides){
        const X=u+s*win*.5
        f.quad([X,bottom,.016],[X,top,.016],[X-s*.067,top,.17],[X-s*.067,bottom,.17],s>0?shade:bronze)
      }
      // The mechanical levels continue the same rhythm in ribbed metal.
      for(let l=0;l<m;l++){
        const t=bottom+l*H
        if(j===bands.length-1&&l>=m-2&&phase<4)panel(f,u,t+H*.5,.071,win-.073,H-.106,slate,16)
        panel(f,u,t+H*.65,.092,win,.068,bronze)
        if(l)panel(f,u,t,.083,win,.117,metal)
      }
      b.level=0
    }
    lip(f,w*.5,bottom,.005,w+.267,.181,.148,stone)
    panel(f,w*.5,bottom+.052,.171,w+.278,.056,cream)
    bottom=top
  }
  lip(f,w*.5,bottom,.007,w+.36,.219,.174,cream)
}

function wing(b,f,spec,y,bands,n,sideCount,phase){
  const {east:w,north:z,south:Z}=spec,d=Z-z,H=bands.at(-1)[0]
  const mid=(z+Z)*.5
  f.box(w*.5,(H+y)*.5,mid,w,H-y,d,phase?0xb97362:0xb06b60,3)
  const east=f.local(w,0,Z,turn),west=f.local(0,0,z,-turn)
  ribbon(b,east,d,n,y,bands,phase)
  ribbon(b,west,d,n,y,bands,phase+2,true)
  const outside=phase?f.local(0,0,Z):f.local(w,0,z,halfTurn)
  ribbon(b,outside,w,sideCount,y,bands,phase+1)
  const inward=phase?f.local(w,0,z,halfTurn):f.local(0,0,Z)
  for(const [top] of bands){
    lip(inward,w*.5,top,.004,w+.186,.159,.133,stone)
  }
  // Metal fascia, soffit and upper louvre screen. The south side of
  // the plant level turns toward a recessed roof over the glazed link.
  f.box(w*.5,y-.079,mid,w+.194,.159,d+.211,stone,5)
  f.box(w*.5,H-.038,mid,w-.177,.116,d-.183,slate,5)
  if(!phase){
    const end=f.local(0,0,Z)
    panel(end,w*.5,69.187,.024,w-3.675,10.091,darkBrick,3)
    panel(end,w*.5,71.758,.063,w-5.587,4.621,0x4a5051,16)
    for(let j=0;j<13;j++)panel(end,w*.5,69.689+j*.33,.106,w-5.661,.106,metal)
  }
}

export function oakTower(b){
  const f=oakDatum(b)
  const north=[[15.033,1],[20.871,2],[26.71,2],[32.548,2],[38.387,2],[44.226,2],[50.064,2],[55.903,2],[61.742,2],[75.05,5]]
  const south=[[22.891,2],[28.738,2],[34.586,2],[40.433,2],[46.28,2],[52.128,2],[57.975,2],[66.514,3]]
  wing(b,f,wingNorth,datum,north,4,8,0)
  wing(b,f,wingSouth,17.042,south,3,8,1)

  const linkY=62.911,z=(wingNorth.south+wingSouth.north)*.5
  f.box(13.788,(linkY+datum)*.5,z,24.586,linkY-datum,3.116,0x393b40)
  for(const sign of sides){
    const face=f.local(13.788+12.293*sign,0,z,turn*sign)
    curtain(face,0,(linkY+datum)*.5,.037,3.088,linkY-datum,2,18,{frame:trim,glass:0x28394b,slab:.463,low:true})
    lip(face,0,linkY,0,3.126,.209,.279,stone)
  }

  const inset=f.local(0,0,-4.392)
  inset.box(13.184,13.777,-4.814,26.368,6.438,9.741,0x393737)
  for(const [g,w] of [[inset,26.368],[inset.local(26.368,0,0,turn),9.747],[inset.local(0,0,-9.74,-turn),9.74]]){
    const n=Math.floor(w/.836)
    curtain(g,w*.5,14.065,.088,w,5.911,n,2,{frame:bronze,glass,bar:.076,low:true})
    for(let i=0;i<=n;i++)g.box(i*w/n,14.137,.176,.104,5.742,.37,gold)
    for(let j=0;j<n;j+=2)light(g,(j+.5)*w/n,16.864,.531,.217)
  }
}

// The buff brick of the historic window heads is shallowly segmental.
// The keystones are bricks on the same curve, rather than half circles.
function funstonWindow(b,f,u,y,v,h,w){
  const t=y+h
  panel(f,u,y+h*.5,v+.026,w+.137,h+.041,shade)
  panel(f,u,y+h*.5,v+.056,w-.109,h-.043,glass,1)
  for(const s of sides)panel(f,u+s*(w*.5-.056),y+h*.5,v+.092,.086,h,trim)
  panel(f,u,y+h*.562,v+.094,w,.078,bronze)
  lip(f,u,y-.082,v-.011,w+.329,.169,.238,stone)
  const p=(i,tall,z)=>[u+(i/8-.5)*(w+.236),t+tall+.216*Math.sin(i*Math.PI/8),v+z]
  b.level=1
  for(let i=0;i<8;i++){
    f.quad(p(i,0,.134),p(i,.249,.134),p(i+1,.249,.134),p(i+1,0,.134),i%3===1?0xd9b581:buff,7)
    f.tri([u,t-.04,v+.065],p(i,0,.056),p(i+1,0,.056),glass,1)
  }
  b.level=0
}

function funstonFrieze(b,f,w,xs,v=.068){
  for(const y of [4.153,5.884,7.174,7.441,9.512,10.461]){
    panel(f,w*.5,y,v,w,.123,buff,7)
  }
  for(const [y,h,d,col] of [[7.272,.151,.159,buff],[10.659,.244,.273,0x854432],[10.937,.251,.454,0xa65d47],[11.116,.109,.484,0x773728]]){
    lip(f,w*.5,y,v-.061,w+d*.741,h,d,col,3)
  }
  for(const u of xs){
    for(const y of [4.156,7.714])funstonWindow(b,f,u,y,v,y<5?1.783:1.829,1.048)
  }
  for(let i=0;i<=xs.length;i++){
    const x=i===0?.178:i===xs.length?w-.178:(xs[i]+xs[i-1])*.5
    f.box(x,9.813,v+.067,.289,1.521,.193,0xa15444,3)
    f.box(x,10.497,v+.133,.447,.271,.372,0x8b4332,3)
    f.box(x,9.006,v+.109,.189,.205,.2,masonry,3)
  }
  b.level=1
  const N=Math.floor(w/.196)
  for(let i=0;i<N;i++)panel(f,(i+.5)*w/N,10.429,v+.17,.106,.115,shade)
  b.level=0
}

function shopfront(f,w){
  curtain(f,w*.5,1.917,.109,w,3.379,Math.ceil(w/1.693),1,{frame:trim,glass:0x334046,bar:.102})
  f.box(w*.5,.29,.161,w,.54,.437,trim,10)
  f.box(w*.5,3.363,.196,w+.1,.594,.471,trim,10)
  f.box(w*.5,3.704,.191,w+.287,.147,.631,0x4c413c)
  f.box(w*.5,2.998,.191,w+.256,.113,.498,0x755f4f)
  for(const s of sides){
    const x=w*.5+s*(w*.5-.151)
    f.box(x,1.726,.214,.291,3.346,.322,trim)
    f.box(x,.283,.291,.395,.423,.323,0x484444)
    f.box(x,2.91,.318,.425,.353,.452,0x493d36)
  }
}

// John James Funston Building. The upper wall follows the original square
// corner. Its supporting post leaves a sheltered diagonal door at grade.
export function funstonCorner(b,labels){
  const south=wall(b,-528.91,-487.682,-511.167,-487.481)
  const east=wall(b,-511.167,-487.481,-511.081,-498.101)
  const corner=wall(b,-515.4,-487.4,-511.2,-490.4)
  const s=south.f,e=east.f
  s.box(south.w*.5,7.307,-5.304,south.w,7.28,10.583,0xa65540,3)
  for(const [f,w] of [[s,south.w],[e,east.w]])panel(f,w*.5,7.329,.157,w,7.197,0xa75845,3)
  funstonFrieze(b,e,east.w,[1.848,5.306,8.659],.194)
  s.box(south.w-.023,7.324,-.006,.439,7.172,.451,0x9e4635,3)
  s.box(south.w+.013,10.889,.032,.858,.492,.802,0x874022,3)
  s.box(south.w-.063,7.278,-.043,.551,.174,.581,buff,7)
  s.box(south.w-2.182,3.623,-1.429,4.691,.162,3.225,trim)
  const upper=s.local(4.843,0,0)
  funstonFrieze(b,upper,south.w-4.843,[1.598,5.761,9.717],.198)
  funstonWindow(b,s,2.138,4.826,.182,1.741,1.013)
  funstonWindow(b,s,2.138,8.078,.182,1.757,1.024)
  lip(s,2.428,10.931,.123,4.855,.332,.284,masonry,3)
  for(const u of [6.329,12.765]){
    s.box(u,11.321,-.661,.909,1.149,.794,0xa8573d,3)
    s.box(u,11.894,-.661,1.047,.128,.947,buff,7)
  }
  const entry=corner.f
  shopfront(entry,corner.w)
  glassEntry(entry,corner.w*.5,.061,.248,1.192,1,{frame:bronze,h:2.535,glass,mat:gold})
  labels.add(entry,corner.w*.5,3.347,.456,1.674,.376,'698','stone')
  shopfront(wall(b,-511.2,-490.4,-511.1,-498.1).f,7.695)
  shopfront(s.local(10.242,0,.118),3.251)
  const side=s.local(1.798,0,.035)
  shopfront(side.local(-1.389,0,0),2.778)
  glassEntry(side,.613,.069,.275,1.175,1,{frame:trim,h:2.62})
  const X=south.w-.369
  s.post(X,.078,-.422,.107,3.728,trim,.107,9)
  s.post(X,.073,-.422,.161,.48,bronze,.136,9)
  for(const [f,w] of [[s,south.w],[e,east.w]]){
    f.box(w*.5,3.657,.207,w+.107,.163,.492,trim)
    f.box(w*.5,3.828,.183,w+.191,.111,.543,0x704c38)
  }
  for(const u of [6.419,9.411])funstonWindow(b,s,u,.666,.116,2.048,1.139)
  s.box(X,3.492,-.41,.562,.31,.588,trim)
  paving(entry,corner.w*.5,1.129,5.344,2.442,0x988e81)
}

// Bricks turn back into the cut edges between pairs of precast fins.
// One side of each fin is shared with the reveal of the next pane.
function oakBays(b,f,w,n,v,ground){
  const mid=w*.5
  const pitch=w/n,H=datum-ground
  panel(f,mid,(datum+ground)*.5,v+.036,w,H,glass,14)
  for(let j=0;j<=n;j++){
    const x=pitch*j
    const width=j===0||j===n?pitch*.242:pitch*.441
    const u=j===0?width*.5:j===n?w-width*.5:x
    const y=(ground+datum)*.5
    panel(f,u,y,v+.391,width,H,j%4===0?0xa55f54:0xb66c5c,3)
    for(const s of sides){
      const p=u+s*width*.5
      f.quad([p,ground,v],[p,ground,v+.394],[p,datum,v+.394],[p,datum,v],bronze,5)
      b.level=1
      panel(f,p+s*.026,y,v+.405,.088,H,cream,5)
      b.level=0
    }
    if(j<n){
      panel(f,x+pitch*.5,y,v+.061,.055,H,metal)
      for(let k=0;k<2;k++){
        const Y=ground+H*(k+.651)*.5
        panel(f,x+pitch*.5,Y,v+.076,pitch*.538,.084,metal)
      }
    }
  }
  for(const y of [ground,(ground+datum)*.5,datum]){
    lip(f,mid,y,v-.038,w+.258,.223,.567,stone)
    panel(f,mid,y+.068,v+.546,w+.26,.047,cream)
  }
}

function shopStrip(f,w,n,ground,door){
  curtain(f,w*.5,ground*.5,.052,w,ground,n,1,{frame:bronze,glass,bar:.076,low:true})
  for(let i=1;i<n;i+=3)f.box(w*i/n,ground*.49,.139,.101,ground,.192,trim)
  f.box(w*.5,ground-.431,.146,w,.111,.227,bronze)
  lip(f,w*.5,ground,.028,w,.173,.604,metal)
  if(door!=null)glassEntry(f,door,.074,.206,2.491,2,{frame:bronze,h:2.646,mat:metal})
}

export function oakFront(b,labels){
  const east=wall(b,-511.2,-504.4,-511.4,-532.7)
  const north=wall(b,-511.4,-532.7,-544.2,-533)
  const south=wall(b,-544.9,-487.9,-528.91,-487.627)
  const west=wall(b,-544.2,-533,-544.9,-487.9)
  const {f,w}=east
  const base=3.394
  const podium=oakDatum(b)
  podium.box(16.456,10.894,-31.052,32.684,1.119,27.737,masonry,3)
  podium.box(14.377,10.883,-10.801,28.454,.974,13.533,masonry,3)
  podium.box(7.565,10.794,-3.666,15.069,.877,7.316,masonry,3)
  b.horizontal([[-5442,-5330,-5114,-5327,-5112,-5044,-5154,-5044,-5155,-4982,-5111,-4981,-5112,-4904,-5154,-4904,-5154,-4874,-5449,-4879]],11.442,0x82796d,[5,0,0,0])
  // A setback in the brick screen separates the room groups.
  for(const [u,width,offset] of [[0,8.846,.073],[9.968,8.795,.453],[19.734,8.568,.139]]){
    const zone=f.local(u,0,0)
    oakBays(b,zone,width,3,offset,base)
    for(const end of [u,u+width]){
      const k=f.local(end,0,0,turn)
      panel(k,-offset*.5,(base+datum)*.5,.012,offset+.11,datum-base,shade,3)
    }
    if(u){
      curtain(f,u-.538,(base+datum)*.5,.056,1.217,datum-base,1,2,{frame:trim,low:true})
    }
  }
  shopStrip(f,w,18,base,22.133)
  paving(f,w*.5,1.71,w-.489,3.328)
  // On Sussex the fins on the west end continue to the pavement.
  oakBays(b,south.f.local(7.664,0,0),6.538,2,.121,base)
  oakBays(b,south.f,7.664,3,.079,.031)
  shopStrip(south.f.local(7.692,0,0),8.272,6,base,6.007)
  curtain(south.f,15.07,7.485,.131,1.716,8.082,2,2,{frame:trim})
  paving(south.f,8.221,1.313,16.494,2.781,0xb4ae9b)
  const W=west.f
  lip(W,west.w*.5,11.396,.019,west.w,.227,.416,cream)
  const cuts=[0,13.214,29.713,west.w]
  for(let i=0;i<cuts.length-1;i++){
    const length=cuts[i+1]-cuts[i],side=W.local(cuts[i],0,0)
    oakBays(b,side,length,4,.093,base)
    if(i){
      shopStrip(side,length,9,base,6.953)
    }else{
      for(let j=0;j<2;j++){
        const u=3.789+5.181*j
        panel(side,u,1.656,.074,4.42,3.172,0x5e5952,16)
        for(let k=0;k<7;k++)panel(side,u,.199+k*.449,.12,4.403,.042,trim)
      }
    }
  }
  const nf=north.f
  for(const y of [base,7.463,datum])lip(nf,north.w*.5,y,.044,north.w,.206,.337,cream)
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){
    const u=(i+.5)*north.w/9
    if(!j&&i===0){
      glassEntry(nf,u,.061,.064,1.091,1)
    }else{
      panel(nf,u,1.831+3.638*j,.058,1.562,2.62,panes[(i+3*j)%panes.length],14)
      b.level=1
      panel(nf,u,2.192+3.638*j,.079,1.61,.086,metal)
      b.level=0
    }
  }
  const door=wall(b,-515.5,-498.2,-515.4,-504.4)
  const main=door.f,X=door.w*.5
  curtain(main,X,5.846,.111,door.w,11.561,5,3,{bar:.097,frame:bronze,glass:0x715c45})
  for(let i=0;i<=7;i++){
    const u=i*door.w/7
    main.box(u,7.462,.255,.103,7.783,.381,bronze)
    if(i<7)light(main,u+.41,11.297,.318,.237)
  }
  main.box(X,3.521,1.377,door.w+.128,.363,2.853,metal,5)
  for(let i=0;i<7;i++)panel(main,(i+.5)*door.w/7,3.522,2.817,door.w/7-.026,.343,0xbdb5ae,5)
  for(const side of sides){
    light(main,X+side*1.149,3.318,1.929,.311)
    main.box(X+side*2.539,.717,.39,.133,1.397,.103,metal)
  }
  glassEntry(main,X,.068,.248,2.398,2,{frame:metal,glass:0x625540,mat:gold,h:2.48})
  labels.add(main,X,2.975,.321,1.809,.436,'700','stone')
  labels.add(main,.881,1.703,.378,1.164,.396,'Oak House')
  // North return of the restored facade is simple brick with no windows.
  const red=wall(b,-511.1,-498.1,-515.5,-498.2)
  panel(red.f,red.w*.5,5.537,.132,red.w,11.035,0x9e4e3d,3)
  const side=wall(b,-515.4,-504.4,-511.2,-504.4)
  curtain(side.f,side.w*.5,1.753,.081,side.w,3.414,3,1,{frame:trim,glass})
  oakBays(b,side.f,side.w,1,.141,base)
  paving(main,X,3.892,6.407,7.938,0xafa799)
}

function mewsPorch(f,u){
  const w=3.394,bottom=3.223,top=11.689
  curtain(f,u,7.041,.067,w,7.907,3,2,{frame:bronze,bar:.079})
  for(const s of sides){
    const x=u+s*w*.5
    f.box(x,(bottom+top)*.5,.698,.182,top-bottom,1.576,stone,15)
    f.box(x,7.493,.153,.349,7.991,.351,shade)
  }
  f.box(u,top,.701,w+.16,.174,1.574,stone,15)
  f.box(u,bottom,.695,w+.21,.228,1.532,stone,15)
  for(const y of [bottom+.183,bottom+.943])f.box(u,y,1.389,w,.051,.072,trim)
  for(let j=0;j<=6;j++)f.box(u+w*(j/6-.5),bottom+.554,1.384,.043,.851,.054,trim)
  light(f,u,3.113,.816,.563)
  curtain(f,u,1.572,.07,w,3.067,3,1,{frame:ironGrey})
  glassEntry(f,u-.648,.061,.233,1.067,1,{frame:ironGrey})
}

const ironGrey=0x414343
export function sussexMews(b,labels){
  const south=wall(b,-567.6,-492.2,-552.6,-492)
  const west=wall(b,-567.3,-515,-567.6,-492.2)
  const east=wall(b,-552.6,-492,-552.3,-514.8)
  const north=wall(b,-552.3,-514.8,-567.3,-515)
  const s=south.f
  for(const {f,w} of [south,west,north,east]){
    lip(f,w*.5,11.271,.039,w,.188,.236,stone)
    lip(f,w*.5,3.227,.037,w,.152,.294,metal)
    for(const y of [3.291,7.343])panel(f,w*.5,y,.137,w,.081,cream)
  }
  for(const u of [3.328,11.716]){
    curtain(s,u,5.739,.068,2.085,10.932,2,3,{frame:bronze,low:true})
    for(const sign of sides)s.box(u+sign*1.111,5.771,.173,.126,11.194,.454,stone,5)
  }
  s.box(7.5,7.284,.113,3.551,7.809,.274,0xa95f50,3)
  glassEntry(s,7.5,.073,.123,2.007,2,{frame:bronze,hood:1.166})
  labels.add(s,7.5,2.644,.212,1.854,.287,'54 Sussex','stone')
  paving(s,7.5,2.278,3.873,4.718)
  const f=west.f
  for(let j=0;j<3;j++)mewsPorch(f,3.693+7.507*j)
  for(const u of [7.531,15.096]){
    panel(f,u,7.271,.165,1.969,7.861,darkBrick,3)
    f.box(u,7.051,.303,.109,7.337,.418,stone,5)
  }
  paving(f,11.288,1.714,22.422,3.127)
  for(const {f,w} of [north,east]){
    const n=Math.round(w/3.462)
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n
      for(let k=0;k<3;k++){
        if(!k&&f===east.f&&j%3===0)glassEntry(f,u,.074,.112,1.083,1,{frame:bronze})
        else casement(b,f,u,[1.716,5.294,9.245][k],.113,1.823,2.734,2,bronze,0,.682)
      }
    }
  }
}
