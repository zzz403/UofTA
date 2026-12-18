import { frame } from '../geometry.js'
import { bicycle } from '../streetlife.js'
import { bays, aisles, columns, machines, bikeRoom, payStations, chargers, deck, soffit } from './plan.js'
import { sides, white, graphite, steel, ink, cool, stone, plaster, metal, paint, luminaire } from './fabric.js'
import { line, accessible, electric, ivory, navy } from './lettering.js'

const black=0x242733, stripe=0xf6f2e6, silver=0xbabdb9
function chargePost(f,letters){
  f.post(0,.002,0,.226,.078,graphite,.226,12,metal)
  f.post(0,.08,0,.163,1.413,silver,.144,16,metal)
  f.box(0,1.409,0,.298,.443,.286,0x2c3036,metal)
  f.box(0,1.407,.148,.193,.152,.012,0x498ed6,luminaire)
  f.box(0,1.551,.143,.082,.014,.032,0x88efa4,luminaire)
  f.box(0,1.827,0,.112,.41,.101,0xdf732f,metal)
  f.box(0,2.032,0,.305,.073,.114,graphite,metal)
  for(const s of sides){
    const cable=[[.088,2.02,0],[.235,2.022,0],[.363,1.91,.008],[.449,1.532,.058],
      [.527,.749,.074],[.547,.468,.083],[.451,.265,.091],[.298,.237,.154],
      [.192,.37,.196],[.203,.76,.179],[.317,1.043,.161],[.339,1.232,.086],[.202,1.28,.042]]
    function point(i){
      const [x,y,z]=cable[i]
      return [x*s,y,z*s]
    }
    for(let i=1;i<cable.length;i++)f.line(point(i-1),point(i),.017,black,.017,5)
    f.line(point(12),point(11),.051,graphite,.041,7)
    f.line(point(11),point(10),.037,black,.032)
    f.box(s*.216,1.293,.034*s,.096,.04,.099,0xe7963e)
  }
  // A separate regulatory plate in front of each charging bay.
  for(const x of [-1.4,1.4]){
    f.post(x,.01,0,.025,2.143,white,.025,7)
    f.box(x,.027,0,.196,.05,.172,graphite)
    f.box(x,1.856,0,.363,.566,.04,silver,metal)
    letters.sign(f,x,1.856,.024,.343,.542,'',{id:'EV sign',res:112,paint:(c,w,h)=>{
      line(c,'EV',w/2,h*.219,h*.248)
      for(const [i,t] of ['ELECTRIC','VEHICLE','CHARGING','STATION'].entries())
        line(c,t,w/2,(.432+.143*i)*h,.105*h,ivory,w*.919)
    }})
  }
}
function stalls(b,letters){
  for(const {x,z,s,pitch,ev,accessible:blue,k} of bays){
    const f=frame(b,x,z,-s*Math.PI/2,deck)
    const half=pitch*.5
    f.quad([s*half-.045,.008,-2.56],[s*half-.045,.008,2.61],
      [s*half+.045,.008,2.61],[s*half+.045,.008,-2.56],stripe,paint)
    if(k===0)f.box(-s*half,.005,0,.092,.008,5.22,stripe,paint)
    if(blue||ev)letters.flat(f,0,.014,1.491,1.53,1.53,blue?'accessible':'EV',blue?accessible:electric)
    if(pitch>3){
      // Wide transfer strip on the z-plus side of each accessible stall.
      f.box(half-1.16,.005,0,.076,.008,5.22,stripe,paint)
      for(let i=0;i<8;i++)f.box(half-.585,.006,.609*i-2.113,1.167,.009,.083,stripe,paint,.433)
      if(blue){
        f.post(-.462,0,-2.44,.027,2.06,white)
        letters.sign(f,-.462,1.773,-2.402,.41,.41,'',{paint:accessible,id:'Blue permit',res:128})
      }
    }
    const a=pitch>3?-.5:0
    f.box(a,.057,-2.14,1.825,.116,.155,0x999891,stone)
    f.box(a,.117,-2.14,1.771,.034,.115,0xb7b7b0,stone)
  }
  for(const [x,z,s] of chargers)chargePost(frame(b,x,z,-s*Math.PI/2,deck),letters)
  for(const x of aisles)for(const z of [-47,-15,-1.6,30.52]){
    for(const s of sides){
      const f=frame(b,x+1.59*s,z,s<0?0:Math.PI,deck+.011)
      f.tri([-.58,0,0],[0,0,-1.056],[.58,0,0],stripe,paint)
      f.box(0,.001,.651,.224,.004,1.33,stripe,paint)
    }
  }
  for(const z of [-56,-8.2,35.5])for(const x of [-23,-5,13,31]){
    const f=frame(b,x,z,Math.PI/2,deck+.011)
    f.tri([-.413,0,.421],[0,0,-.387],[.413,0,.421],stripe,paint)
    f.box(0,.001,.87,.159,.004,.903,stripe,paint)
  }
}

// The white column shafts have a charcoal kick band and two readable
// grid references, facing up and down the aisle.
function structure(b,letters){
  const height=soffit-deck,f=frame(b,0,0,0,deck)
  for(const {x,z,id} of columns){
    f.post(x,0,z,.301,.644,graphite,.301,18,plaster)
    f.post(x,.644,z,.3,height-.724,0xf4f0e6,.3,18,plaster)
    f.post(x,height-.123,z,.3,.123,white,.393,16,plaster)
    for(const s of sides)letters.sign(f,x,1.593,z+s*.302,.488,.475,id,
      {angle:s<0?Math.PI:0,res:64,bg:null,colour:'#343742',size:.85})
  }
  // Service lines above the rows of wheel stops. Leave the NE stair notch clear.
  for(let i=0;i<6;i++){
    const x=-41+18*i,last=i===5?-48:-69.89
    f.line([x,3.287,last],[x,3.287,46.9],.113,0x878d89,.113,9,metal)
    for(let j=0;j<3;j++)f.line([x+.266+j*.119,3.343,last],
      [x+.266+j*.119,3.343,46.86],.039,j===1?0xae4031:silver,.039,6,metal)
    for(let j=0;j<=13;j++){
      const z=-64.4+8.4*j
      if(z<last)continue
      f.line([x,3.287,z-.068],[x,3.287,z+.068],.132,steel,.132,8,metal)
      f.box(x+.212,3.161,z,.846,.042,.071,graphite,metal)
      for(const d of [-.165,.579])f.box(x+d,3.472,z,.022,.628,.031,steel,metal)
    }
  }
  for(let j=0;j<14;j++){
    const z=-64.4+8.4*j,w=z< -48&&z>-60?85:94
    f.box(-43+w/2,3.614,z,w,.362,.354,0xf4eee4,plaster)
    f.line([-43,3.447,z+.326],[-43+w,3.447,z+.326],.033,silver,.033,6)
    for(let x=-40;x<w-43;x+=6)f.post(x,3.323,z+.326,.054,.116,0xb34c38,.021,6)
  }
  // Suspended downlights, with conduit and junction box above the shade.
  for(let i=0;i<=10;i++)for(let j=-12;j<=8;j++){
    const x=-41+9*i,z=5.6*j
    if((i===10&&z<-48&&z>-60)||z>38&&x<13&&x>-42||z<=-61&&x<9)continue
    const px=i%2?0:.88
    f.box(x+px,3.476,z,.018,.538,.016,steel)
    f.post(x+px,3.176,z,.235,.116,white,.066,10,metal)
    f.post(x+px,3.147,z,.212,.037,cool,.23,10,luminaire)
  }
}

function sideRooms(b,letters){
  for(const [i,[x,z,w,d]] of machines.entries()){
    const f=frame(b,x,z,i?0:Math.PI,deck)
    f.box(0,1.88,0,w,3.77,d,0xe2ded5,plaster)
    f.box(0,.337,0,w+.048,.686,d+.042,graphite,plaster)
    for(const s of sides){
      const v=f.local(s*(w*.5-2.82),0,d*.5)
      v.box(0,1.158,.043,1.943,2.317,.097,graphite)
      for(const q of sides){
        v.box(q*.459,1.126,.104,.908,2.236,.056,0xb7bab9,metal)
        v.box(q*.141,1.008,.169,.038,.381,.068,steel,metal)
      }
      letters.sign(v,0,1.635,.14,.865,.258,'STAFF ONLY',{bg:'#384651'})
    }
    for(let j=0;j<26;j++)f.box(0,.745+j*.076,d*.5+.046,w*.43,.06,.097,0x747d80,metal)
    for(let j=0;j<=6;j++)f.box((j-3)*w*.072,1.729,d*.5+.092,.068,2.037,.092,silver,metal)
    letters.sign(f,0,3.02,d*.5+.099,3.072,.498,i?'N   /   North':'S   /   South',{bg:null,colour:navy})
  }
  const [x,z,w,d]=bikeRoom,f=frame(b,x,z,0,deck)
  f.box(0,1.858,-d/2,w,3.753,.183,white,stone)
  for(const s of sides)f.box(s*w/2,1.858,0,.176,3.753,d,white,stone)
  for(let j=0;j<=20;j++){
    const u=(j/20-.5)*w
    f.box(u,1.591,d/2,.043,3.181,.067,steel,metal)
    if(j%3===0)continue
    bicycle(f.local(u-.205,.035,2.449,-Math.PI/2),[0x2e4a62,0x933831,0x379583][j%3])
    f.box(u,.144,2.537,.098,.231,1.741,steel,metal)
  }
  for(let j=0;j<=106;j++)f.box((j/106-.5)*w,1.55,d/2,.012,3.1,.012,graphite)
  for(const h of [.088,1.091,2.271,3.057])f.box(0,h,d/2,w,.049,.054,steel,metal)
  f.box(0,3.38,d/2,w,.728,.114,ink)
  letters.sign(f,0,3.369,d/2+.073,5.83,.604,'Bicycle Parking    /    P1',{res:512})
  for(const [x,z] of payStations){
    const p=frame(b,x,z,z>46?Math.PI:Math.PI*.5,deck)
    p.box(0,1.123,0,.631,2.242,.419,0x1c775c,metal)
    p.box(0,1.345,.188,.51,.825,.13,graphite)
    p.box(0,1.495,.255,.379,.296,.028,0x456c84,luminaire)
    p.box(0,1.095,.269,.341,.049,.066,steel)
    p.box(.117,1.217,.269,.093,.067,.036,0xedbb32,metal)
    letters.sign(p,0,1.976,.216,.559,.222,'PAY',{bg:'#195348'})
  }
}

export function parking(b,letters){
  structure(b,letters)
  stalls(b,letters)
  sideRooms(b,letters)
}
