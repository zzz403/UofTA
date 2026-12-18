import { se, ramp, entrances, treads, deck, going, landing, canopy,
  pavilionWalls, posts, lift } from './plan.js'
import { axis, span, slab, sides, stone, metal, luminaire, steel, white, graphite, brass, warm } from './fabric.js'
import { line, mint, ivory } from './lettering.js'

function glazing(g,x,y,z,w,h){
  const a=w/2,b=h/2
  g.quad([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],white)
}
function stair(p,solid,glass,letters){
  const f=axis(solid,p),clear=axis(glass,p),w=p.half
  const main=p===se
  const landingY=main?.083:.095
  const top=main?-.023:.112
  const tint=main?0xcbbfae:0xbebbb2
  f.box(0,landingY-.051,-.855,w*2+.47,.102,1.78,tint,stone)
  // Tactile strip, narrow recessed drain and individual anti-slip nosings.
  f.box(0,landingY+.004,-.43,w*1.93,.014,.416,0x847f70,metal)
  for(let i=-14;i<=14;i++)for(let j=0;j<5;j++)
    f.post(i*w*.064,landingY+.01,-.57+j*.07,.014,.01,brass,.012,6,metal)
  for(const [i,{v,to,y}] of treads.entries()){
    f.box(0,y-.11,(v+to)/2,w*2+.028,.22,to-v+.001,i%2?tint:0xc6c3ba,stone)
    f.box(0,y+.004,to-.029,w*2-.042,.011,.033,0x555855,metal)
    if(i===14||i===29)for(let k=0;k<4;k++)
      f.box(0,y+.005,v+.086+k*.034,w*2-.071,.014,.014,0x70695c)
  }
  for(const s of sides){
    const x=s*w
    f.box(x+s*.107,(deck+top)*.5,p.length/2,.214,top-deck+.16,p.length,tint,stone)
    for(let j=1;j<6;j++)
      f.box(x-s*.002,-2.234,j*1.825,.006,4.61,.011,0x99968e)
    f.box(x+s*.073,.095,p.cut*.5,.188,.16,p.cut+.13,0xbcb6ab,stone)
    f.box(x+s*.073,.18,p.cut*.5,.166,.026,p.cut+.12,steel,metal)
    // A stainless cap and narrow exposed green edge keep the glazing
    // legible from the lawn without filling the well with opaque panels.
    const rail=clear.local(x+s*.062,0,p.cut*.5,-s*Math.PI/2)
    glazing(rail,0,.68,0,p.cut,1.064)
    f.line([x+s*.062,1.216,-.018],[x+s*.062,1.216,p.cut+.09],.018,steel,.018,9,metal)
    for(let i=0;i<=4;i++)
      f.post(x+s*.061,.196,p.cut*i/4,.008,1.01,0x5c7972,.008,5,metal)
    const h=x-s*.102
    const points=[[-.51,.997],[0,.997],[going*15,deck*.5+.96],
      [going*15+landing,deck*.5+.96],[p.length,deck+.96],[p.length+.134,deck+.96]]
    for(let j=1;j<points.length;j++){
      const [a,y]=points[j-1],[b,t]=points[j]
      f.line([h,y,a],[h,t,b],.025,steel,.025,12,metal)
      const n=Math.ceil((b-a)/1.36)
      for(let k=0;k<n;k++){
        const v=a+(b-a)*(k+.35)/n,H=y+(t-y)*(k+.35)/n
        if(v<.3)f.post(h,.112,v,.019,H-.107,steel,.019,8,metal)
        else f.line([h,H-.026,v],[x,H-.134,v],.013,steel,.014,8,metal)
      }
    }
    for(const v of [2.64,5.16,8.13]){
      const y=p.height(v)+.57
      f.box(x-s*.011,y,v,.034,.148,.406,graphite,metal)
      f.box(x-s*.033,y,v,.016,.069,.336,warm,luminaire)
    }
  }
  f.box(0,.069,p.cut+.103,2*w+.42,.198,.207,tint,stone)
  glazing(clear,0,.678,p.cut+.001,2*w+.133,1.068)
  f.box(0,1.215,p.cut,2*w+.163,.033,.036,steel,metal)
  f.box(0,-.208,(p.cut+p.length)*.5,2*w+.44,.4,p.length-p.cut+.025,0xb6b2aa,stone)
  f.box(0,-.434,p.cut+.36,w*1.34,.042,.124,warm,luminaire)
  f.box(0,-.817,p.length-.012,2*w+.2,1.488,.102,0x9c9991,stone)
  if(main)letters.sign(f,0,-.989,p.length-.066,1.86,.348,p.id+'   ·   Landmark Garage',
    {angle:Math.PI,bg:'#1f4656'})
  if(!main){
    const side=p.turn
    // Ventilation grating next to the glass. NW lettering is visible from
    // the walk in the architect's photograph.
    const u=side*(w+1.012)
    f.box(u,.065,p.cut/2,1.6,.144,p.cut-.027,0x434845,metal)
    for(let j=-12;j<=12;j++)f.box(u+j*.062,.149,p.cut/2,.024,.03,p.cut,0x80847c,metal)
    for(let j=0;j<40;j++)f.box(u,.157,.102+j*.174,1.58,.021,.017,0xa8aba1,metal)
    for(const s of sides){
      const arm=f.local(s*(w+.082),.91,1.49,s*Math.PI/2)
      letters.sign(arm,0,0,0,2.36,.356,p.id+'    Steps    P   ↓',{bg:null,id:p.id+' glass',res:478,size:.78})
    }
    const corner=f.local(-side*(w+.117),0,-.072,Math.PI)
    corner.box(0,.752,0,.162,1.407,.158,graphite,metal)
    corner.box(0,1.22,0,.35,.476,.161,0x193450)
    letters.sign(corner,0,1.26,.086,.338,.306,'P',{id:'P blue',res:94,size:.8})
    letters.sign(corner,0,1.047,.086,.338,.121,p.id+'   ↓',{res:96,bg:'#227168'})
  }else{
    letters.sign(f,0,.867,p.cut-.025,2.16,.332,'P    LANDMARK GARAGE   ↓',{angle:Math.PI,res:472})
  }
}

// Slender steel columns, rounded triangular planted canopy, exposed panel
// joints, the curved glass perimeter and a separate poured lift core.
function pavilion(solid,glass,letters){
  const f=axis(solid,se),clear=axis(glass,se)
  const roof=canopy.map(p=>se.at(...p))
  const perimeter=pavilionWalls.flat().map(q=>se.at(...q))
  slab(solid,perimeter,.064,0xccc6b9,stone,false,[se.corners(se.half,0,se.cut)])
  slab(solid,roof,4.118,0xbcb8aa,metal,true)
  slab(solid,roof,4.596,0x87915c)
  for(let i=0;i<roof.length;i++){
    const edge=span(solid,roof[i],roof[(i+1)%roof.length])
    edge.box(0,4.36,0,edge.w+.014,.48,.107,0xdddeda,metal)
    edge.box(0,4.123,0,edge.w+.01,.032,.117,0x827f72,metal)
    edge.box(0,4.616,0,edge.w+.008,.049,.154,0xe0e3dc,metal)
  }
  // Equal-width soffit strips clipped to the radiused outline.
  function range(u){
    const crosses=[]
    for(let i=0;i<canopy.length;i++){
      const [x,z]=canopy[i],[a,c]=canopy[(i+1)%canopy.length]
      if((x<u)!==(a<u))crosses.push(z+(c-z)*(u-x)/(a-x))
    }
    return crosses.sort((a,b)=>a-b)
  }
  for(let i=-13;i<=7;i++){
    const u=i*.625,[a,b]=range(u)
    if(!(b>a))continue
    f.box(u,4.114,(a+b)*.5,.011,.014,b-a,0x636159)
    if(i%3===0)for(let z=Math.ceil((a+.64)/2.86)*2.86;z<b-.7;z+=2.86){
      f.post(u+.22,4.076,z,.086,.049,0x3d3d39)
      f.box(u+.22,4.071,z,.097,.016,.097,warm,luminaire)
    }
    for(let j=0;j<23;j++){
      const r=1.764*i+j*5.95,v=a+(.5+.473*Math.sin(r))*(b-a)
      f.box(u,4.63,v,.34,.069,.316,[0x8f994e,0xab9e5d,0x799156,0x946d48][j%4],0,r)
    }
  }
  for(const [u,v] of posts){
    f.post(u,.045,v,.087,4.074,0xb9b6ae,.087,16,metal)
    f.post(u,.048,v,.148,.082,steel,.139,12,metal)
    f.post(u,.115,v,.104,.109,steel,.104,12,metal)
    f.post(u,4.003,v,.126,.107,steel,.14,12,metal)
  }
  for(const wall of pavilionWalls)for(let i=1;i<wall.length;i++){
    const a=se.at(...wall[i-1]),b=se.at(...wall[i])
    const edge=span(solid,a,b),pane=span(glass,a,b)
    const n=Math.ceil(edge.w/1.85)
    glazing(pane,0,2.087,0,pane.w,4.046)
    edge.box(0,.087,0,edge.w+.012,.098,.063,0x596663,metal)
    edge.box(0,4.042,0,edge.w+.012,.119,.061,steel,metal)
    for(let j=0;j<n;j++)
      edge.box(edge.w*(j/n-.5),2.08,0,.014,3.97,.018,0x556965,metal)
  }
  for(const [u,v,w,angle] of [[0,-4.52,2.2,Math.PI],[2.03,-2.17,2.22,Math.PI/2]]){
    const r=f.local(u,0,v,angle),g=clear.local(u,0,v,angle)
    glazing(g,0,3.38,0,w,1.436)
    for(const s of sides){
      r.box(s*w/2,1.369,0,.071,2.67,.102,steel,metal)
      r.box(s*(w/2+.107),1.21,.114,.036,.67,.042,steel,metal)
      r.box(s*(w/2+.17),.913,.038,.137,.137,.052,0x2e4151,metal)
    }
    r.box(0,2.667,0,w+.073,.127,.123,0x606561,metal)
    r.box(0,2.551,0,.87,.032,.116,warm,luminaire)
    letters.sign(r,0,2.918,.016,2.04,.282,'P   Landmark Garage   ↓',{res:504})
    r.box(0,.058,0,w-.12,.041,1.11,0x4a4b48)
    for(let j=-9;j<=9;j++)r.box(0,.082,j*.057,w-.146,.006,.018,0x686963)
  }
  for(const s of sides)f.box(s*1.22,.078,-2.121,.015,.012,4.03,steel,metal)
  // The elevator is shared by both levels.
  const h=lift.front-lift.back
  f.box(lift.u,2.074,(lift.front+lift.back)/2,lift.half*2,4.078,h,0xb4afa4,stone)
  for(let i=0;i<=4;i++)f.box(lift.u,.53+i*.87,(lift.front+lift.back)/2,
    lift.half*2+.02,.012,h+.015,0x8b877d,stone)
  for(const s of sides)for(let j=0;j<3;j++)
    f.box(lift.u+s*lift.half,2.082,lift.back+.35+j*.773,.023,3.88,.012,0x938d83)
  letters.sign(f,lift.u,1.797,lift.back-.026,1.38,.32,'←   Elevator    P1',{angle:Math.PI,bg:'#28546b'})
}
export function liftFront(solid,letters,y){
  const f=axis(solid,se).local(lift.u,y,lift.front)
  f.box(0,1.192,.013,1.716,2.384,.097,0x343c40,metal)
  for(const s of sides){
    f.box(s*.394,1.136,.078,.779,2.259,.044,0x93938c,metal)
    f.box(s*.786,1.128,.1,.031,2.204,.03,0x585b58,metal)
    f.box(s*.394,.101,.101,.772,.162,.016,steel,metal)
  }
  f.box(0,.016,.163,1.67,.033,.253,steel,metal)
  for(let i=0;i<3;i++)f.box(0,.033,.168+i*.034,1.614,.005,.014,graphite)
  f.box(0,2.233,.113,1.571,.033,.048,0xc7bcb0,metal)
  f.box(1.018,1.125,.076,.142,.34,.065,graphite,metal)
  f.box(1.018,1.133,.118,.065,.064,.027,warm,luminaire)
  f.box(.981,1.79,.065,.235,.32,.071,graphite,metal)
  letters.sign(f,.981,1.8,.104,.206,.29,y<0?'P1':'G',{bg:'#25333a',res:68,size:.525})
  letters.sign(f,0,2.525,.097,1.52,.298,y<0?'G   ↑   Glass Pavilion':'↓   P1    Elevator',{res:360})
}

function motorRamp(solid,letters){
  const f=axis(solid,ramp),w=ramp.half,L=ramp.cut
  const dark=0x303634
  f.box(0,.047,-3.13,2*w+.1,.08,6.32,0xa5a59f,stone)
  for(let i=0;i<42;i++){
    const a=L*i/42,b=L*(i+1)/42
    const y=ramp.height(a),h=ramp.height(b)
    const pavement=(x,d,off,col,tag)=>f.quad([x,y+off,a],[x,h+off,b],
      [x+d,h+off,b],[x+d,y+off,a],col,tag)
    pavement(-w,2*w,.02,0xbbb8ac,stone)
    pavement(-.052,.104,.034,0xf8f6e4)
    for(const s of sides){
      pavement(s*w-(s>0?.29:0),.29,.036,0x86847f,stone)
      pavement(s*(w-.36)-.03,.057,.048,0xeee7d8)
    }
  }
  for(const s of sides){
    const x=(w+.18)*s
    f.box(x,-2.21,L/2,.367,5.31,L+.12,0xcdc9c0,stone)
    f.box(x,.453,L/2,.399,.104,L+.134,0xe1ded4,stone)
    f.box(x,1.055,L/2,.084,1.12,.061,dark,metal)
    for(let i=0;i<=208;i++)f.box(x,1.075,L*i/208,.048,1.206,.031,dark,metal)
    for(const y of [.562,1.67])f.box(x,y,L/2,.079,.062,L+.14,dark,metal)
    for(let j=1;j<12;j++) {
      const v=j*L/12
      f.box(s*w,-2.23,v,.017,5.246,.015,0x817f77)
      if(j%2===1){
        f.box(s*(w-.018),ramp.height(v)+.414,v,.04,.182,.479,0x9e9b94,metal)
        f.box(s*(w-.038),ramp.height(v)+.414,v,.016,.075,.353,warm,luminaire)
      }
    }
    // Surface bollards at the sides of the approach.
    f.post(s*(w+.184),.067,-.56,.15,1.005,0x31363b,.151,12,metal)
    f.post(s*(w+.184),.823,-.56,.153,.091,0xffdf59)
    for(let k=0;k<2;k++){
      const side=f.local(s*(w-.018),ramp.height(11+k*15)+1.39,11+k*15,-s*Math.PI/2)
      letters.sign(side,0,0,0,.61,.873,'',{id:'ramp speed',res:102,bg:ivory,paint:(c,w,h)=>{
        line(c,'MAXIMUM',w/2,h*.224,h*.126,'#191a1d',w*.94)
        line(c,'10',w/2,h*.54,h*.473,'#191a1d')
        line(c,'km/h',w/2,h*.846,h*.127,'#191a1d')
      }})
    }
  }
  const face=f.local(0,0,L,Math.PI)
  face.box(0,-.527,0,2*w+.718,2.009,.51,0xc9c8c0,stone)
  face.box(0,-1.168,.261,2*w,.678,.055,0x0d3256)
  letters.sign(face,0,-.217,.267,2*w-.61,.558,'UNIVERSITY OF TORONTO',
    {font:'bold Georgia',size:.756,colour:'#575d61',bg:null,res:896})
  letters.sign(face,0,-1.181,.299,2*w-.026,.633,'',{id:'lanes',res:992,paint:(c,w,h)=>{
    c.fillStyle='#a43a35';c.beginPath();c.arc(w*.107,h*.5,h*.307,0,Math.PI*2);c.fill()
    c.fillStyle=ivory;c.fillRect(w*.088,h*.449,w*.038,h*.098)
    line(c,'NO ENTRY',w*.298,h*.534,h*.593,ivory,w*.296)
    line(c,'PARK',w*.666,h*.534,h*.64,mint,w*.179)
    line(c,'↓   P   ♿',w*.854,h*.49,h*.612,ivory,w*.187)
  }})
  for(const s of sides){
    for(const sign of sides)face.post(s*w*.5+sign*1.03,-2.25,.752,.011,.877,graphite,.011,7,metal)
    face.line([s*w*.5-1.282,-2.24,.752],[s*w*.5+1.282,-2.24,.752],.071,0xffcd46,.071,12)
    for(const a of [-1,1])face.box(s*w*.5+a*.913,-2.24,.752,.084,.143,.13,0x252932)
    letters.sign(face,s*w*.5,-2.24,.827,1.437,.134,'MAX   2.38 m',{bg:'#efc358',colour:'#181f20',res:245})
  }
  for(let i=-25;i<=25;i++)face.box(i*.156,1.054,0,.027,1.199,.054,dark,metal)
  face.box(0,1.666,0,2*w+.34,.062,.071,dark,metal)
  for(const v of [-.195,L-1.39]){
    const y=ramp.height(v)+.048
    f.box(0,y,v,2*w-.63,.022,.299,0x454747,metal)
    for(let i=-42;i<=42;i++)f.box(i*.081,y+.014,v,.021,.013,.293,0xa09d97,metal)
  }
}
export function entries(solid,glass,letters,parts=entrances){
  for(const p of parts){
    if(p===ramp)motorRamp(solid,letters)
    else stair(p,solid,glass,letters)
    if(p===se){
      pavilion(solid,glass,letters)
      liftFront(solid,letters,.069)
    }
  }
}
