import {linear,colour,tone,mix,bell,ease,sat,TAU,skinTag,hairTag,eyeTag,irisTag,glassTag,leatherTag} from './mesh.js'

// Local landmarks in millimetres above the chin. Half-width, face depth
// and occipital depth vary independently. Apex, jaw and brow are not
// concentric ellipses. Tight spacing is reserved for eyelids, nose and lips.
const sections=[
 [0,16,69,41],[2.8,22,79,29],[7.2,31,86,16],[14,40.5,89.67,3],[21,48.5,89.58,-9],
 [27,54,89.9,-19],[32,57,92.32,-26],[35,58.25,93.9,-31],[38,59.5,94.79,-35],
 [41,60.8,95.5,-39],[45,62,95.3,-46],[50,63.5,94.68,-52],[54,64.5,94.51,-56],
 [58,65.4,95,-60],[60.8,66,95.75,-63],[64,67,96.7,-66],[67,68,97.75,-67],
 [71,69,99,-71],[79,71,101,-77],[87,73,102,-82],[94,74,103,-84],
 [99,75,104,-86],[104,75,104,-87],[109,75,105,-88],[114,75,105,-89],
 [120,75,106,-90],[126,75,106,-91],[134,76,105,-92],[145,77,104,-92],
 [157,77,102,-90],[172,75,98,-88],[187,71,91,-82],[202,63,77,-69],
 [214,48,60,-52],[222,29,39,-31],[226,4,12,-4]
]
const half=[0,.052,.104,.151,.195,.24,.292,.348,.405,.459,.517,.58,.65,.726,.81,.891,.95,.987,1]
const Xs=half.slice(1).reverse().map(a=>-a).concat(half)
const detail={detail:true}
const softFrames=[0x251d1c,0x392923,0x4b4031,0x28313b]
const irises=[0x34382c,0x412617,0x291d16,0x465759,0x5c3e20,0x463431]
function eyesAndLips(g,base,skin,cut,i,fem,width,slender){
  const lip=colour(skin,0x982f32,fem?.49:.308)
  const brow=colour(cut,0x1c1518,.45)
  const halo=colour(skin,0x773526,.34)
  const eyeSize=1-.056*(i%3)
  const noseShadow=colour(skin,0x471915,.82)
  const {grid,tube,ellipsoid}=g
  const grin=i%3===1?1.28:i%4===2?.23:.83
  const mouthW=(16.95+(i%5)*.41)*(width*.68+.32)
  function lipY(u){return 38.4+grin*u*u+.324*Math.cos(7*u)-.51*bell(u/.22)+.276*u*Math.sin(i)}
  for(const s of [-1,1]){
    const span=s<0?3.08:fem?4.18:3.65
    grid(16,3,lip,skinTag,(u,v)=>{
      const l=u*2-1
      const x=l*mouthW,t=lipY(l)
      const h=(s>0?.46+.575*bell((Math.abs(l)-.258)/.36):1)*span*(1-l*l)
      const y=t+h*s*v,z=base(x,y)+.43+(1-l*l)*(1.421+1.127*Math.sin(v*Math.PI))
      return [x*.001,y,z*.001,lip,s<0?.95+.11*v:.66+.22*v]
    },{flip:s<0,coarseX:2,coarseY:3})
  }
  grid(18,1,0x471d1c,0,(u,v)=>{
    const t=u*2-1,x=t*mouthW,y=lipY(t)+(v-.47)*(1.207-t*t*.887)
    return [x*.001,y,(base(x,y)+1.19+1.22*(1-t*t))*.001]
  },{coarseX:3})
  for(const s of [-1,1]){
    const eyeX=width*(31.33+((i*7)%5)*.768)
    const halfW=(fem?15.62:14.82)*eyeSize
    const cant=((i%5)-1.3)*.45
    const eyeY=105+slender*.61
    const rise=(fem?5.01:4.43)*eyeSize
    const at=(u,v)=>{
      const x=s*(eyeX+u*halfW),l=Math.max(0,1-u*u)
      const y=eyeY+cant*u+(v<0?3.16:rise)*v*l+.619*u
      const z=base(x,y)+1.28+(2.45-.91*v*v)*l
      return [x*.001,y,z*.001]
    }
    g.lids(eyeY)
    const pupil=s*(i%3-1)*.032
    const iris=irises[(i*5+i%3)%irises.length]
    grid(14,6,0xc2afa1,eyeTag,(u,v)=>{
      const l=u*2-1
      const p=at(l,v*2-1)
      const r=Math.hypot((l-pupil)*halfW,p[1]-eyeY-1)
      const c=colour(0xb8b4a6,iris,ease(6.4,4.07,r))
      return [...p,c,.72+.265*(1-v*v)]
    },{flip:s<0,coarseX:2,coarseY:3})
    // Clip the iris by the lids. The outer limbal ring, pupil and small
    // reflected highlight sit on the same convex surface as the sclera.
    grid(9,6,iris,irisTag,(u,v)=>{
      const l=pupil+(u-.5)*10.79/halfW
      const p=at(l,v*2-1)
      const r=Math.hypot((l-pupil)*halfW,p[1]-eyeY-.9)
      p[2]+=.00043
      const c=colour(0x151115,iris,ease(1.89,3.31,r)*ease(5.16,4.3,r))
      return [...p,colour(c,0x999079,.586*ease(5.28,6.3,r))]
    },{flip:s<0,detail:true})
    const gleam=at(pupil-s*.126,.41)
    ellipsoid(gleam[0],gleam[1],gleam[2]+.00084,.0008,.84,.0005,0xe2e1dc,eyeTag,6,3,detail)
    for(const dir of [-1,1]){
      grid(14,2,halo,skinTag,(u,v)=>{
        const l=u*2-1,pt=at(l,dir)
        pt[1]+=dir*v*(3.1-2.44*l*l)
        pt[2]+=.0006-.00103*v
        return [...pt,colour(halo,skin,v),dir>0?.75+.197*v:.84+.12*v]
      },{flip:s*dir<0,detail:true})
    }
    grid(15,1,brow,0,(u,v)=>{
      const l=u*2-1
      const p=at(l,1)
      p[1]+=v*(1.33+.45*l+(fem?.53:0))
      p[2]+=.00114
      return p
    },{flip:s<0,coarseX:3})
    g.lids()
    grid(13,2,brow,hairTag,(u,v)=>{
      const a=(11.8+u*41.7)*width
      const y=120.24+(3.21+fem*1.38)*Math.sin(Math.PI*u)-2.38*u+cant*(u*2-1)+
              (v-.38)*(fem?4.21:6.61)*(1-u**3)
      return [s*a*.001,y,(base(a,y)+.725+1.017*Math.sin(Math.PI*v))*.001,colour(brow,skin,.18*u+.14*v)]
    },{flip:s<0,coarseX:2,coarseY:2})
    const x=s*9.24*width
    ellipsoid(x*.001,60.86,(base(x,60.86)+.25)*.001,.00321,1.28,.00106,noseShadow,0,8,4,detail)
  }
}

// Features are authored in local millimetres, then transformed once at
// build time. Vary facial widths, eye spacing, jaws, brows and lip arches.
export function portrait(mesh,i,style,look) {
  const {face,cut}=style
  const {fem,wide,chin,sy}=look
  const strength=i%4-1.5
  const stubble=!fem&&(i%3===0||i%7===3||i===5)
  const lengths=sections.map(([y,w,f,b])=>[y,(w+((fem?-.78:2.76)+strength*1.13)*bell((y-29)/26))*wide,f,b])
  const blush=colour(face,0xad4e40,.269)
  const dark=colour(cut,0x2d2320,.363)
  const spec=(x,y)=>{
    const u=Math.abs(x)
    const bridge=bell(x/(8.9+.51*strength))*bell((y-84)/29.52)
    const tip=bell(x/(10.6+.45*strength))*bell((y-67.2)/9.48)
    const wing=bell((u-11.59)/5.28)*bell((y-63.5)/6.18)
    const orbit=bell((u-32.5*wide)/16.59)*bell((y-106.39)/10.56)
    const orbitRim=bell((u-29.35*wide)/19.04)*bell((y-121)/7.48)
    const cheek=bell((u-43.2*wide)/21.24)*bell((y-83.84)/17.6)
    const lips=bell(x/21.6)*bell((y-42)/15.96)
    const chinPad=bell(x/19)*bell((y-12.3)/9.56)
    const bridgeBase=bell((u-4.59)/4.79)*bell((y-53.4)/6.44)
    const edge=bell((y-39.03)/7.71)*bell(x/16.5)
    return (13.46*bridge+13.121*tip+9.172*wing)*(fem?.913:1)+cheek*4.53-7.74*orbit+2.92*orbitRim+
           1.163*lips+1.429*chinPad+1.37*bridgeBase+.721*edge
  }
  const base=(x,y)=>{
    let j=0
    while(j+2<lengths.length&&lengths[j+1][0]<y)j++
    const a=lengths[j],b=lengths[j+1],p=sat((y-a[0])/(b[0]-a[0]))
    const w=mix(a[1],b[1],p),front=mix(a[2],b[2],p),back=mix(a[3],b[3],p)
    const r=sat(Math.abs(x)/w)
    const round=Math.sqrt(Math.max(0,1-r*r))*(1+.189*r*r)
    return (front+back+(front-back)*round)*.5+spec(x,y)
  }
  const glasses=i%4===1||i===23
  look.glasses=glasses
  const bare=look.mode==='bald'
  const eyes=105+strength*.61
  mesh.grid(Xs.length+9,sections.length-1,face,skinTag,(u,v,k,j)=>{
    const [h,w,f,b]=lengths[j]
    const front=k<Xs.length
    const t=front?Xs[k]:Math.cos((k-Xs.length+1)*Math.PI*.1)
    const q=front?Math.sqrt(Math.max(0,1-t*t)):-Math.sin((k-Xs.length+1)*Math.PI*.1)
    const x=t*w,U=Math.abs(x)
    const z=(front?base(x,h):(f+b+(f-b)*q)*.5)*(1-.034*bell((h-7)/11))
    const y=h+((1-ease(0,105,h))*(1-q)*(8.3+ease(.22,-.37,q)*8.4))
    const shadow=(front?bell((U-32)/18.92)*bell((h-106)/13.95):0)
    const cheek=front?bell((U-45)/16.35)*bell((h-82)/14.98):0
    const lip=front?bell(x/13.81)*bell((h-38)/6.5):0
    const beard=stubble?sat((45+U*.58-h)/17)*(.54+.15*bell((h-19)/12)):0
    const sideburn=(!front?.24:0)+.117*strongSide(q)
    const skin=colour(colour(face,blush,cheek+.64*lip),dark,Math.max(beard,sideburn))
    const nasal=front?bell(x/14.65)*bell((h-58.56)/4.18):0
    const socket=(.224+(glasses?.164:0))*shadow
    const capShade=look.mode==='cap'?.31*ease(69,129,h):0
    const hairShade=bare?0:.24*ease(123,173,h)+.17*ease(.61,.286,q)
    const shade=1.032-.24*nasal-socket-capShade-hairShade-.392*(1-ease(0,11,h))-.096*sideburn-(bare?0:.343*ease(149,186,h))
    // Recess the crown inside the scalp. The coarser distance mesh
    // uses the same envelope, including the part above the temples.
    const temples=ease(.91,.196,q)
    if(bare&&j===lengths.length-1)return [0,chin+sy*.227,.004,face,1]
    const under=bare?0:ease(163-21*temples,190-25*temples,y)
    const scalp=1-under*.163
    return [x*.001*scalp,chin+sy*y*.001,z*.001*scalp,colour(skin,cut,under),shade]
  },{wrap:true,coarseX:2,coarseY:3})
  // The small fitted features use the same base as the face surface.
  const fitted={
    // Reuse the existing joint byte to store the centre of the lids.
    lids(height){
      mesh.group(height==null?5:6+Math.round((chin-1.575)*1000+height*sy))
    },
    grid(nx,ny,c,tag,fn,opt){
      mesh.grid(nx,ny,c,tag,(...q)=>{
        const p=fn(...q)
        p[1]=chin+p[1]*.001*sy
        return p
      },opt)
    },
    ellipsoid(x,y,z,w,h,d,...args){mesh.ellipsoid(x,chin+sy*y*.001,z,w,h*.001*sy,d,...args)}
  }
  eyesAndLips(fitted,base,face,cut,i,fem,wide,strength)
  for(const s of [-1,1]){
    mesh.ellipsoid(s*.076*wide,chin+.092*sy,.002,.014,.033,.018,colour(face,0xaf5d45,.17),skinTag,10,7,{lean:s*.004,tilt:-.006})
    mesh.ellipsoid(s*.086*wide,chin+.092*sy,.005,.0051,.018,.009,colour(face,0x6f3429,.55),skinTag,8,5,{tilt:-.004,detail:true})
    if(fem&&i%3!==0)mesh.ellipsoid(s*.081*wide,chin+.066*sy,.013,.0039,.004,.0039,0xf8c681,eyeTag,6,4,detail)
  }
  if(glasses)eyewear(mesh,i,chin+eyes*.001*sy,wide)
}
function strongSide(q){return ease(.447,0,q)}

function eyewear(g,i,y0,wide){
  const frame=softFrames[i%softFrames.length]
  const rx=(i===5?.023:.02571)*wide,ry=i%3===0?.0182:.021
  const a=i%3===0?.563:.923
  const rim=i%3===0?.00221:.00147
  const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),a)
  for(const s of [-1,1]){
    const point=t=>{
      const u=curve(Math.cos(t)),v=curve(Math.sin(t))
      return [s*(.0348*wide+u*rx-.00241*v),y0+.00162+ry*v,.1216-u*.0047+v*.00114]
    }
    const path=Array.from({length:23},(_,j)=>point(TAU*j/22))
    g.tube(path,rim,5,frame,glassTag,{coarseY:2})
    const arm=point(.48)
    g.tube([arm,[s*.0666*wide,arm[1],.12],[s*.078*wide,y0+.004,.065],[s*.081*wide,y0+.008,.012],
      [s*.082*wide,y0+.003,-.002],[s*.08*wide,y0-.017,-.014]],rim*1.157,5,frame,glassTag)
    g.ellipsoid(arm[0],arm[1],arm[2]+.001,.00247,.0016,.00154,0x959290,eyeTag,6,3,detail)
  }
  g.tube([[-.0105*wide,y0+.0048,.125],[ -.006*wide,y0+.007,.127],[0,y0+.008,.128],[.006*wide,y0+.007,.127],[.0105*wide,y0+.0048,.125]],rim*.782,6,frame,glassTag)
}

function headphones(g,look){
  const {wide,chin,sy}=look
  const y=chin+sy*.102
  for(const s of [-1,1]){
    const x=s*wide
    const path=[]
    for(let k=0;k<=11;k++){
      const a=Math.PI*.5*k/11
      path.push([x*(.094+.009*ease(0,.9,a))*Math.cos(a),y+.153*Math.sin(a),.001])
    }
    g.tube(path,.0067,6,0x1b1d21)
    g.ellipsoid(x*.093,y,.001,.021,.044,.037,0x242529,leatherTag,12,8)
    g.ellipsoid(x*.106,y,.001,.014,.039,.033,0x39393b,glassTag,12,7)
    g.ellipsoid(x*.118,y,.001,.004,.026,.022,0x1f2122,glassTag,10,6)
  }
}

function cap(g,i,look,tone){
  const {wide,chin,sy}=look
  const y=chin+.158*sy
  g.form([[-.008,.092,.108],[.002,.093,.109],[.019,.094,.11],[.051,.088,.103],[.077,.068,.079],
    [.093,.044,.052],[.099,.012,.012],[.099,.001,.001]].map(([q,w,d])=>[y+q,w*wide,d,0,.009]),22,tone,1,
    {shape(p,a,v){p[1]+=.008*Math.cos(a)*(1-v);p[4]=.88+.131*Math.cos(a*6)}})
  for(const s of [-1,1])g.grid(16,4,tone,1,(u,v)=>{
    const x=2*u-1
    return [x*.0826*wide,y+.005-.0177*x*x+.0022*s-.012*v,
      .069+(.121-.048*x*x)*v,tone,s===1?.936:.427]
  },{flip:s>0,coarseX:2,coarseY:2})
  g.tube(Array.from({length:15},(_,k)=>{
    const t=k/7-1
    return [t*wide*.0826,y-.007-.0177*t*t,.19-.048*t*t]
  }),.00271,5,tone,1)
  g.ellipsoid(0,y+.098,.008,.008,.005,.009,tone,1,8,4)
}

export function hairdo(g,i,style,look){
  const {cut,pack}=style
  const {wide,chin,sy,fem,mode}=look
  const root=chin+.114*sy
  const thick=mode==='waves'||mode==='curls'
  const capOn=mode==='cap'
  const part=(i%2===0?-1:1)*(mode==='part'||mode==='long'?.276:.49)
  const long=mode==='long'||mode==='waves'
  // Hairline sweeps from the forehead down at the temples and behind
  // the ears. Strands grow along the ellipsoid, never across the eyes.
  function scalp(a,v){
    const c=Math.cos(a),s=Math.sin(a)
    const side=ease(.872,.124,c)
    const parting=bell((s-part)/.127)*ease(.6,.86,c)
    const bangs=(fem?0:1)*.006*bell((s+.29)/.46)
    const length=.051-.041*side-(fem?.064:.046)*ease(.231,-.558,c)-bangs+.006*parting
    const capHeight=(thick?.147:capOn?.121:.132)*sy
    const start=Math.asin(length/capHeight)
    const phi=mix(start,Math.PI*.5-.014,v)
    const wave=.00275*Math.sin(13*a+v*2.721)+.0018*Math.sin(29*a-3.46*v)
    const r=Math.cos(phi)*(capOn?.978:1.054+wave*4.32+(thick?.071:0))
    const taper=1-(fem?.123:.29)*ease(.009,-.042,length)*ease(.33,0,v)
    const x=Math.sin(a)*r*.085*wide*taper
    const z=c*r*taper*(c>0?.108:.103)+.005*(1-v)
    const light=.783+.086*Math.sin(13*a+v)+.074*Math.sin(29*a+1.1*v)-.287*parting+.076*v
    return [x,root+capHeight*Math.sin(phi)+wave*.76,z,cut,light]
  }
  g.grid(capOn?20:36,capOn?8:12,cut,hairTag,(u,v,i,j)=>{
    const p=scalp(u*TAU,Math.max(0,(v-.081)/.919))
    if(j===0){p[0]*=.82;p[2]*=.797;p[1]+=.003;p[4]*=.544}
    return p
  },{wrap:true,coarseX:2,coarseY:2})
  if(capOn)cap(g,i,look,tone(pack,1.2))
  if(mode==='curls'){
    for(let j=0;j<38;j++){
      const a=j*2.3999,v=.074+((j*17)%25)*.025
      const [x,y,z]=scalp(a,v)
      const r=.0121+.003*Math.sin(j*5)
      g.ellipsoid(x*.972,y,z*.958,r,r*1.16,r*1.06,cut,hairTag,7,5,{light:.842+.22*Math.sin(j*.835),coarseX:2,coarseY:2})
    }
  }
  if(!capOn&&mode!=='curls'&&mode!=='crop'){
    // Swept front locks gradually taper into the base at the temple.
    for(const s of [-1,1]){
      const pathCount=s*part>0?6:9
      for(let j=0;j<pathCount;j++){
        const t=j/pathCount,path=[]
        const radius=(fem?.0061:.0095)*(1+.184*Math.cos(j*4))
        const k=(thick?.011:.006)*(1-t)
        for(let l=0;l<=9;l++){
          const u=l/9,theta=mix(part+s*.013,s*(1.38+t*.496),u)
          const [x,y,z]=scalp(theta,.024+t*.397+Math.sin(Math.PI*u)*.144)
          const lobe=(1-u*u)*Math.sin(Math.PI*(.033+u*.922))
          const q=k*lobe-(1-ease(.012,.276,u))*.018-.017*ease(.76,1,u)
          path.push([x+Math.sin(theta)*(q-.001),y+q-u*u*(1-t)*(fem?.046:.017),z+(q-.001)*Math.cos(theta),
            .193+.98*Math.sqrt(lobe),.78+.266*Math.cos(j*5.49)])
        }
        g.tube(path,radius,6,cut,hairTag,{coarseY:3})
      }
    }
  }
  if(long){
    // The lower sections form an open horseshoe over the nape of the
    // neck while keeping the cheeks and shoulder straps exposed.
    g.grid(28,10,cut,hairTag,(u,v)=>{
      const a=(.321+1.358*u)*Math.PI,c=Math.cos(a),s=Math.sin(a)
      const q=1-v
      const strand=.0026*Math.cos(u*65+2*v)
      const curl=mode==='waves'?.006*Math.sin(12*v+u*18):0
      const l=.256+.054*(i%2)
      const y=root+.035-q*l+q*q*(.021*Math.sin(22*u)+.019*Math.sin(46*u))
      return [(.079+.039*q+strand+curl-.016*ease(.81,1,v))*s*wide,y,(.108+.061*q+strand+curl-.027*ease(.76,1,v))*c-.004-.018*q,cut,.615+.231*Math.sin(121*u)+.134*Math.sin(68*u)]
    },{coarseX:2,coarseY:2})
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const path=[]
        for(let k=0;k<=10;k++){
          const u=k/10,w=mode==='waves'?Math.sin(9.6*u+j*.91)*.0086:0
          path.push([s*((.074+j*.00249+u*.04-.019*(1-ease(0,.24,u)))*wide+w),root+.058-u*(.272+.031*Math.cos(j*5)+.068*(i%2)),
            .034-j*.014+u*u*(j<2?.091:-.114)+w,.081+1.071*Math.sin(.236+u*2.839),.887+.16*Math.sin(j*4)])
        }
        g.tube(path,.0137,6,cut,hairTag,{coarseY:2})
      }
    }
  }else if(mode==='bun'||mode==='tail'){
    const high=mode==='bun'
    g.ellipsoid(0,root+(high?.112:.041),-.089,.057,.053,.057,cut,hairTag,13,9,{tilt:.014})
    if(!high)g.form([[-.239,.011,.008,.026,-.194],[-.218,.035,.039,.014,-.184],[-.16,.046,.041,0,-.158],[-.10,.049,.054,0,-.125],[ -.03,.043,.044,0,-.136],[.036,.021,.026,0,-.119]].map(([h,...a])=>[h+root,...a]),14,cut,hairTag)
  }
  if(look.cans)headphones(g,look)
}
