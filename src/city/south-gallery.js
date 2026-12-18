import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { gallery } from './south-access.js'
import { wall, light, apron, iron, placard } from './south-trim.js'

const limestone=0xbdb4a0, dressed=0xd4c8ae, rough=0x9a9489, green=0x1f4238
const metal=0xc7c8b8, slate=0x72747a, copper=0x537067
const patina=[0x839488,0x8b998c,0x7b8b81,0x86988e]

function roof(b,f,w,d){
  const W=w*.5,D=d*.5,t=13.492,h=16.917,dx=4.416,dz=4.387
  const corners=[[W,t,D],[W,t,-D],[-W,t,-D],[-W,t,D]]
  const ridge=[[W-dx,h,D-dz],[W-dx,h,dz-D],[dx-W,h,dz-D],[dx-W,h,D-dz]]
  f.quad(...ridge,0x606365,5)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.quad(corners[i],corners[j],ridge[j],ridge[i],slate,4)
    f.line(corners[i],corners[j],.079,0x898b8d)
    f.line(corners[i],ridge[i],.051,0xa2a49d)
  }
  for(let i=-1;i<=1;i++){
    const x=i*4.324
    f.box(x,t+.736,D-.984,1.086,1.509,.843,0x646868,5)
    panel(f,x,t+.989,D-.549,.698,.753,0x455156,14)
    f.box(x,t+1.495,D-1.126,1.212,.108,1.603,0x51585a)
  }
}

// The four oxidized reliefs are low-poly studies of the cloak, stance
// and scroll motifs on this facade, without attempting portrait likeness.
function figure(f,x,j){
  const q=f.local(x,4.471,.052),tone=patina[j],turn=j%2===0?1:-1
  q.box(0,-.202,.283,.845,.412,.582,0x837963,5)
  q.box(0,.046,.318,.893,.165,.644,patina[(j+1)%4],8)
  for(const d of [-1,1]){
    const u=d*.137
    q.box(u,.192,.415,.142,.143,.334,tone,8)
    q.line([u,.242,.326],[d*.178,1.281,.333],.063,tone,.146,6,8)
    q.post(d*.166,.713,.344,.161,.505,tone,.153,6,8)
  }
  q.post(0,.902,.29,.392,1.179,tone,.319,7,8)
  q.post(0,1.238,.323,.25,.842,tone,.386,7,8)
  q.post(0,2.037,.332,.356,.162,tone,.117,7,8)
  q.post(0,2.148,.342,.103,.162,tone,.122,6,8)
  q.post(0,2.283,.373,.109,.207,tone,.178,8,8)
  q.post(0,2.482,.372,.177,.138,tone,.124,8,8)
  q.post(0,2.597,.373,.203,.136,tone,.078,8,8)
  if(j===1||j===2)q.post(0,2.571,.38,.248,.051,tone,.219,7,8)
  for(let d of [-1,1]){
    const side=d*turn
    q.line([side*.256,1.934,.347],[side*.417,1.549,.501],.174,tone,.136,6,8)
    q.line([side*.417,1.549,.501],[side*.127,d<0?1.326:1.73,.652],.118,tone,.085,6,8)
    q.line([side*.204,2.144,.581],[0,1.794,.668],.045,tone,.021,5,8)
    q.line([side*.187,1.299,.623],[side*.266,.92,.556],.041,tone,.079,5,8)
  }
  if(j!==2)q.line([-.372,1.36,.655],[.232,1.294,.659],.07,patina[(j+1)%4],.072,6,8)
  else q.box(.126,1.51,.661,.247,.332,.065,tone,8)
}

function frontWall(f) {
  panel(f,0,6.743,.04,f.w,13.621,rough,2)
  f.box(0,.824,.042,f.w,1.697,.197,limestone,5)
  f.box(0,1.711,.075,f.w+.08,.09,.312,dressed,5)
  f.box(0,13.307,.052,f.w+.127,.291,.266,limestone,5)
  f.box(0,13.525,.101,f.w+.314,.096,.449,0x66675e)
}

function field(b,f,u,size=1.594,bottom=true) {
  for(let y of bottom?[3.807,9.621]:[9.621]){
    const h=y>8?3.843:3.365
    panel(f,u,y,.094,size+.454,h+.416,limestone,5)
    light(b,f,u,y,.107,size,h,2,5,metal)
    f.box(u,y-h*.5-.139,.116,size+.504,.216,.392,dressed,5)
    for(let d of [-1,1])f.box(u+d*(size*.5+.124),y,.117,.194,h+.311,.246,limestone,5)
  }
  if(!bottom)return
  f.box(u,6.626,.093,size+.441,1.664,.136,0xb79b78,5)
  panel(f,u,6.651,.17,size+.108,1.431,0xbfa98a,5)
  f.tri([u-.504,6.896,.183],[u+.537,6.994,.183],[u+.261,6.355,.183],0xaa967d,5)
}

function doorway(b,labels) {
  const f=frame(b,gallery.x,gallery.z,gallery.a)
  const h=gallery.h
  apron(f,0,gallery.length-.063,gallery.w,9.413)
  f.box(0,h+1.907,.122,2.837,3.944,.237,0x443f36,5)
  for(const d of [-1,1]){
    const u=d*.609
    f.box(u,h+1.613,.224,1.177,3.213,.144,green,10)
    for(let j=0;j<3;j++){
      f.line([u,h+.584+j*.999,.303],[u,h+.584+j*.999,.366],.406,0x415e4e,.394,12)
      f.line([u,h+.584+j*.999,.352],[u,h+.584+j*.999,.397],.362,green,.333,12)
    }
    f.box(d*.134,h+1.156,.456,.065,.578,.102,0xaf9e73)
    f.box(d*1.611,h+2.207,.259,.474,4.83,.756,limestone,5)
    f.box(d*1.62,h+.328,.332,.623,.674,.782,dressed,5)
    f.box(d*1.619,h+4.611,.347,.67,.316,.884,dressed,5)
    f.box(d*1.611,h+4.928,.323,.615,.287,.851,limestone,5)
    f.post(d*2.526,h-.016,2.507,.126,.818,iron,.123,8)
    f.post(d*2.526,h+.786,2.507,.122,.143,dressed,.127,8,6)
    f.post(d*2.526,h+.929,2.507,.143,.069,iron,.116,8)
    f.box(d*2.731,h*.5+.031,1.529,.274,h+.067,3.091,limestone,5)
  }
  f.box(0,h+3.581,.231,3.129,.619,.583,limestone,5)
  f.box(0,h+4.036,.233,3.451,.22,.634,dressed,5)
  f.tri([-1.582,h+4.12,.128],[1.58,h+4.12,.128],[0,h+4.964,.128],limestone,5)
  for(let s of [-1,1])f.line([s*1.695,h+4.102,.347],[0,h+5.012,.347],.103,dressed)
  labels.add(f,0,h+3.621,.532,2.329,.366,'Canadiana Gallery','stone')
  placard(f,labels,4.249,6.077,'14 Queen’s Park Crescent')
}

export function canadianaGallery(b,labels) {
  const f=wall(b,186.5,41.05,186.95,10.8)
  frontWall(f)
  field(b,f,-10.551,1.753,false)
  const positions=[-6.317,-1.714,2.889,7.492,12.095]
  for(let i=0;i<positions.length;i++){
    field(b,f,positions[i])
    if(i>0)figure(f,positions[i]-2.3015,i-1)
  }
  doorway(b,labels)
  for(const [x,z,X,Z,n] of [[186.95,10.8,172.5,10.55,4],[172.5,10.55,172.15,31.7,6],
    [184.45,54.05,184.1,41.1,3],[158.95,53.85,184.45,54.05,7],[158.95,40.5,158.95,53.85,3]]){
    const side=wall(b,x,z,X,Z)
    frontWall(side)
    for(let i=0;i<n;i++)field(b,side,(i+.5-n*.5)*side.w/n,1.343)
  }
  roof(b,f.local(0,0,-7.254),30.984,15.152)
  roof(b,frame(b,171.663,47.37,-.007843),26.233,13.953)
}
