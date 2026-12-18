import { frame } from './geometry.js'
import { glassEntry, curtain, panel } from './curtain.js'
import { wall, apron, light } from './south-trim.js'
import { health, healthPlanters } from './south-access.js'

const cast=0xb4aea1, limestone=0xd1c4b2, granite=0x908c88
const recess=0x515557, aluminium=0x969c9e, reveal=0x736f69
const canopy=0xc0c0bb

function front(b) {
  const f=wall(b,141.2,328.15,59,328.1)
  const pitch=f.w/33
  panel(f,0,12.646,.013,f.w,25.303,cast,5)
  for(let i=0;i<=33;i++){
    const x=(i-16.5)*pitch
    const above=i>18&&i<26
    const base=above?8.486:3.732
    f.box(x,(base+25.31)/2,.234,i%2?.417:.529,25.31-base,.526,cast,5)
    if(i===33)continue
    const u=x+pitch*.5
    const entry=i>=18&&i<26
    if(!entry){
      light(b,f,u,1.982,.048,pitch-.211,2.332,1,1,aluminium,true)
      f.box(x,1.918,.156,.189,3.712,.347,granite,5)
      f.box(u,.514,.147,pitch,1.016,.346,reveal,5)
    }
    // The openings are paired by alternating thin and wide concrete
    // ribs. Each contains a dark insulated panel under the glazing.
    for(let j=entry?1:0;j<5;j++){
      const y=4.125+j*4.163
      const w=pitch-.413
      panel(f,u,y+1.858,.031,w,3.977,recess)
      panel(f,u,y+2.392,.103,w-.197,2.658,0x32454e,14)
      panel(f,u,y+.482,.093,w-.177,.846,0x434343)
      b.level=1
      if((i*11+j*7)%5<2){
        const d=(i+j)%3*.231+.388
        panel(f,u,y+3.655-d/2,.149,w-.238,d,0x928f81,5)
      }
      panel(f,u,y+1.038,.152,w-.062,.083,aluminium)
      panel(f,u,y+3.748,.163,w-.196,.061,aluminium)
      b.level=0
      f.box(u,y-.085,.166,pitch-.41,.259,.409,cast,5)
    }
  }
  f.box(0,25.123,.171,f.w+.402,.624,.717,limestone,5)
  curtain(f,0,27.414,.085,f.w-.26,3.697,37,1,{frame:recess,glass:0x435154,low:true})
  for(let i=0;i<=11;i++)f.box(f.w*(i/11-.5),27.611,.366,.334,4.073,.727,limestone,5)
  f.box(0,29.732,.339,f.w+1.251,.329,1.058,canopy,5)
  const roof=wall(b,124.3,331.6,75.85,331.6)
  roof.box(0,32.57,.064,roof.w,5.473,.149,0x81908c,16)
  for(let j=0;j<39;j++)roof.box((j-19)*1.235,32.537,.129,.073,5.517,.188,0xaeb6b0)
  roof.box(0,35.293,.216,roof.w+.497,.216,.671,canopy)
}

function end(b,f) {
  f.box(0,14.922,.044,f.w,29.862,.133,0xbeb4a5,15)
  f.box(0,29.762,.179,f.w+.739,.253,.792,canopy)
  f.box(0,2.128,.126,f.w,4.219,.141,0xaca59b,5)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*4.173
    for(const h of [6.734,10.87,14.993]){
      light(b,f,u,h,.142,1.227,2.223,1,1,aluminium)
      f.box(u,h-1.14,.228,1.416,.091,.224,granite,5)
    }
  }
}

function entrance(b,labels) {
  const f=frame(b,health.x,health.z,health.a)
  const h=health.h
  f.box(0,4.234,.173,19.683,8.478,.209,0x252d32)
  curtain(f,0,4.437,.295,19.643,7.994,14,2,{glass:0x2f4144,frame:aluminium,bar:.062})
  for(const dir of [-1,1]) {
    f.box(dir*3.227,4.354,.681,.631,8.075,1.226,granite,5)
    f.box(dir*9.812,4.132,.681,.631,8.285,1.226,granite,5)
    f.box(dir*4.666,3.847,.486,1.587,6.867,.082,0x152f4c)
    for(let j=0;j<3;j++)f.box(dir*4.666,1.576+j*2.311,.557,1.636,.068,.142,aluminium)
    const name=dir>0?'Dalla Lana':'Nursing'
    labels.add(f,dir*4.666,2.462,.539,1.553,.967,name)
    labels.add(f,dir*3.231,2.057,1.307,.457,.184,'155','stone')
    f.box(dir*8.098,.31,1.186,7.831,.636,2.354,granite,5)
    f.box(dir*8.219,.651,1.406,7.563,.051,1.663,canopy,5)
    f.box(dir*8.074,1.743,2.29,3.964,.073,.096,aluminium)
    for(let i=0;i<=18;i++)f.box(dir*(6.092+i*.207),1.224,2.28,.027,1.107,.056,aluminium)
    f.line([dir*6.022,1.747,2.219],[dir*6.022,1.033,4.063],.049,aluminium)
    f.post(dir*6.022,.019,4.012,.037,1.054,aluminium)
  }
  f.box(0,8.294,.781,20.447,.798,1.637,granite,5)
  for(let i=0;i<5;i++)f.box((i-2)*3.728,7.857,.88,.789,.056,.481,0xfde7be,6)
  glassEntry(f,0,h,.581,5.409,4,{frame:aluminium,mat:0xbcbdb5,h:2.56})
  f.box(0,3.512,.689,5.866,.408,.169,0x424849)
  labels.add(f,0,3.507,.786,4.697,.41,'HEALTH SCIENCES BUILDING','street')
  apron(f,0,health.length-.059,19.853,3.651,0xafaaa5)
}

function planting(b){
  for(const [x,n] of healthPlanters){
    const f=frame(b,x,326.177,Math.PI)
    const w=n*1.072+.37
    f.box(0,.209,0,w,.402,1.591,granite,5)
    f.box(0,.433,0,w+.034,.072,1.624,limestone,5)
    f.box(0,.496,0,w-.293,.051,1.339,0x43372b)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*1.066
      const colour=[0x405126,0x384721,0x4b5926,0x45582c][i%4]
      f.post(u,.476,.015,.592,.376,colour,.729,6)
      f.post(u,.848,.015,.73,.218+i%4*.024,colour,.457,6)
    }
  }
}

export function healthSciences(b,labels) {
  front(b)
  end(b,wall(b,59,328.1,58.95,355.75))
  end(b,wall(b,141.2,355.8,141.2,328.15))
  entrance(b,labels)
  planting(b)
}

