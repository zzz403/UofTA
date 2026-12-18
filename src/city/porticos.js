import {frame} from './geometry.js'
import {arch,sash} from './masonry.js'
import {panel,glassEntry,alloy} from './curtain.js'

const two=[-1,1]
const rock=0xc7bbb0,ivory=0xe2d5bf, iron=0x2c3437
// Open carriage porch of the former Christie mansion. The three arches
// already exist in the survey, with an independent brick pier on each side.
export function regis(b,labels){
  const front=frame(b,431.5,-126.821,-Math.PI*.5)
  const shadow=0x60463e
  const faces=[front,frame(b,433.526,-129.717,Math.PI),frame(b,433.526,-123.935)]
  for(const [i,f] of faces.entries()){
    const h=2.64,r=1.477
    arch(f,0,h,.089,r,r,.104,.179,ivory,21)
    arch(f,0,h,.042,r+.112,r+.112,.087,.128,0xc1aba0,21)
    for(const s of two){
      const x=1.588*s
      f.box(x,1.353,.053,.201,h,.162,rock,5)
      f.box(x,2.604,.098,.392,.164,.259,ivory,5)
      f.box(x,.283,.074,.298,.529,.264,rock,5)
      if(i===0){
        f.box(2.372*s,.366,.159,1.132,.679,.817,rock,5)
        f.box(2.372*s,.704,.159,1.169,.129,.952,ivory,5)
        for(let k of [-1,1]){
          const u=2.335*s+k*.283
          f.post(u,.71,.431,.261,3.955,rock,.188,14,5)
          for(const [y,w,h] of [[.76,.313,.225],[1.018,.269,.109],[4.187,.214,.174],[4.386,.287,.147],[4.551,.335,.153]])
            f.post(u,y,.431,w,h,ivory,w,10,5)
          for(let v of two)f.post(u+v*.228,4.247,.631,.092,.184,rock)
        }
      }else{
        f.box(x*1.172,2.329,.039,.119,4.643,.104,ivory,5)
        f.box(x*1.208,2.329,.039,.078,4.655,.121,rock,5)
      }
    }
    const len=i===0?6.563:6.386
    f.box(0,4.714,.113,len,.287,.938,rock,5)
    f.box(0,5.036,.103,len,.317,.767,ivory,5)
    f.box(0,5.339,.104,len+.135,.208,.954,rock,5)
    f.box(0,5.617,.071,len+.194,.24,1.113,ivory,5)
    for(let j=-12;j<=12;j++)f.box(j*.247,5.232,.505,.15,.105,.159,ivory,5)
    f.box(0,5.744,.086,len+.194,.085,1.108,0x686566)
  }
  front.box(0,.038,-2.558,5.717,.093,5.791,0xbeb5a2,11)
  front.box(0,4.411,-2.617,5.293,.453,5.185,0xc3b89e,5)
  front.post(0,3.744,-2.469,.15,.335,0xffdea5,.209,8,6)
  front.post(0,4.069,-2.469,.221,.117,iron,.087)
  const door=front.local(0,0,-5.448)
  door.box(0,1.797,.061,3.657,3.577,.274,rock,5)
  door.box(0,1.654,.226,3.302,3.136,.126,shadow,10)
  for(const s of two){
    const x=.567*s
    door.box(x,1.26,.323,1.109,2.364,.105,0x684232,10)
    panel(door,x,1.704,.389,.89,1.076,0x344446,12)
    for(let j of [-1,1])door.box(x+j*.237,.713,.387,.431,.784,.058,0x482c24,10)
    door.post(s*.12,1.12,.493,.033,.328,0xb58b44)
    panel(door,1.366*s,1.393,.327,.343,2.09,0x243441,12)
    door.box(1.742*s,1.839,.267,.337,3.571,.496,rock,5)
  }
  sash(door,0,2.91,.297,2.98,.561,{vertical:6,horizontal:1,frame:iron,trim:shadow,sill:false})
  labels.add(front,0,5.006,.526,3.031,.309,'REGIS COLLEGE','stone')
  for(const [u,z,w] of [[-5.755,-4.731,3.529],[4.833,-5.438,3.189]]){
    const wing=front.local(u,0,z)
    wing.box(0,2.572,-.06,w+.549,5.561,.214,0x995642,3)
    sash(wing,0,2.602,.091,w,2.437,{vertical:4,horizontal:2,trim:rock,frame:rock})
    wing.box(0,4.037,.109,w+.417,.256,.381,ivory,5)
  }
  for(let j=-3;j<=3;j++){
    const u=j*2.431,depth=j===-2?-4.7:-5.38
    const f=front.local(u,0,depth)
    sash(f,0,6.916,.043,1.139,1.97,{vertical:2,horizontal:3,trim:rock,frame:iron})
    f.box(0,8.094,.129,1.437,.264,.271,rock,5)
    if(j%2===0&&j!==-2){
      f.box(0,10.113,-.442,1.831,1.541,1.338,0x515358,4)
      f.box(0,10.971,-.378,1.954,.162,1.67,rock,5)
      sash(f,0,10.135,.258,1.187,1.148,{vertical:2,horizontal:2,trim:rock})
    }
  }
}

// The entrance to the Multi-Faith Centre faces Bancroft, underneath the
// two radiused metal window bands. Use the surveyed centre of its cupola.
export function koffler(b,labels){
  const f=frame(b,-453.35,5.971,Math.PI*.5)
  const lead=0x657787, zinc=0x8a97a3, dark=0x293036
  const stone=0xc5c4bc
  function bay(centre,r,n,width,start,levels,step,bottom){
    const angle=width/n,d=r*Math.cos(angle*.5),w=2*r*Math.sin(angle*.5)
    for(let i=0;i<n;i++){
      const p=centre.local(0,0,0,start+(i+.5)*angle)
      for(let j=0;j<levels;j++){
        const y=bottom+j*step
        const h=step-.864
        p.box(0,y+h*.5,d,w+.022,h,.109,dark)
        panel(p,0,y+h*.5,d+.068,w-.028,h-.084,0x374655,14)
        p.box(-w*.5,y+h*.5,d+.116,.066,h,.132,iron)
        for(let t of [.297,.749,.899])p.box(0,y+t*h,d+.098,w+.03,.047,.08,iron)
        p.box(0,y+h+.421,d+.079,w+.105,.912,.259,lead)
        p.box(0,y+h+.867,d+.127,w+.127,.105,.279,zinc)
        p.box(0,y+h+.055,d+.139,w+.114,.089,.293,dark)
        p.box(w*.5,y+h+.431,d+.219,.021,.744,.027,0x434b52)
        if(j===0)p.box(0,y-.295,d+.068,w+.106,.609,.256,stone,5)
      }
    }
  }
  bay(f,3.312,12,2.524,-1.262,2,4.305,4.935)
  bay(frame(b,-446.961,-.298),3.427,10,2.287,-1.189,2,3.842,.68)
  const door=f.local(0,0,3.283)
  door.box(0,2.092,-.293,4.797,4.146,.717,stone,5)
  door.box(0,1.551,.109,3.282,3.074,.161,iron)
  for(const s of two){
    const x=s*1.924
    door.box(x,1.932,.168,.565,3.74,.495,rock,5)
    door.box(x,.258,.207,.689,.413,.545,0x888682,5)
    door.box(x,3.113,.228,.705,.21,.556,stone,5)
    door.box(s*1.312,1.48,.216,.513,2.761,.147,dark)
    panel(door,s*1.317,1.436,.303,.415,2.444,0x24363f,1)
    for(let i=0;i<4;i++){
      door.post(x+s*.026,.072,.141+i*1.426,.03,.934,alloy)
    }
    door.line([x,.969,.11],[x,.969,4.401],.042,alloy)
    door.line([x,.782,.11],[x,.782,4.401],.031,alloy)
    door.box(x,1.493,.427,.222,.306,.084,0x3c4144)
    door.box(x,1.491,.476,.174,.192,.041,0xb5b7bc)
  }
  glassEntry(door,0,.056,.182,2.092,2,{frame:0x414b53,mat:alloy,h:2.424})
  panel(door,0,2.758,.258,3.157,.467,0x243441,1)
  for(let j=-2;j<=2;j++)door.box(.577*j,2.741,.297,.042,.489,.117,iron)
  for(let i=0;i<22;i++){
    const top=j=>[1.623*Math.cos(j*Math.PI/22),3.023+.443*Math.sin(j*Math.PI/22),.284]
    door.tri([0,3.019,.284],top(i),top(i+1),dark)
  }
  arch(door,0,3.02,.42,1.623,.446,.254,.37,0xd2d0c6,22)
  labels.add(door,0,3.959,.464,3.674,.314,'KOFFLER HOUSE','stone')
  const ground=f.local(0,0,3.426)
  ground.box(0,.047,2.113,4.251,.063,4.687,0xb3ae9f,11)
  for(const s of two)ground.box(s*2.071,.119,2.155,.189,.213,4.776,0x979389,5)
  const sign=ground.local(-2.853,0,1.853)
  sign.post(0,.034,0,.075,2.15,iron)
  labels.add(sign,0,1.507,.091,1.513,.973,'Multi-Faith Centre')
}
