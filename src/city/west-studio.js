import { frame } from './geometry.js'
import { panel } from './curtain.js'
import { lip, wall, sides, paving } from './west-common.js'
import { gable, casement } from './west-forms.js'
import { arch } from './masonry.js'
import { masseyFront } from './west-north-access.js'

const limestone=0xe4dfcc, buff=0xd0c9b5, dark=0x1f2832, slate=0x3d3f45
const trim=0x42403b, ash=0xb5ab95, iron=0x323639, glass=0x2f4450
const brick=0xa05443, mortar=0xb8ac9b, leaf=0x496432

function pointed(b,f,u,y,v,w,h){
  const r=w*.5, spring=y+h-.981*w
  const p=(i,t,d)=>{
    const x=i/8-1,X=1-Math.abs(x)
    return [u+x*(r+t),spring+Math.sqrt(X*(3-X))*(.694*w+.707*t),v+d]
  }
  panel(f,u,(spring+y)*.5,v+.067,w,spring-y+.019,glass,1)
  for(let i=0;i<16;i++){
    f.tri(p(i,0,.067),[u,spring-.012,v+.067],p(i+1,0,.067),glass,1)
    f.quad(p(i,0,.151),p(i,.119,.152),p(i+1,.119,.151),p(i+1,0,.151),buff,5)
    f.quad(p(i,0,.037),p(i+1,0,.037),p(i+1,0,.151),p(i,0,.151),iron)
    f.quad(p(i,.119,.017),p(i,.119,.152),p(i+1,.119,.152),p(i+1,.119,.017),limestone,5)
  }
  for(const s of sides){
    f.box(u+(r+.034)*s,(spring+y)*.5,v+.094,.081,spring-y,.144,iron)
    f.box(u+(r+.164)*s,spring,v+.082,.307,.132,.237,buff,5)
    f.box(u+r*.719*s,y-.185,v+.062,.149,.196,.222,trim)
  }
  f.box(u,y-.068,v+.069,w+.351,.143,.338,iron)
  b.level=1
  panel(f,u,spring,v+.081,w,.044,iron)
  panel(f,u,(spring+y)*.5,v+.088,w,.042,iron)
  b.level=0
}

function theatreDoor(f,labels){
  const {h}=masseyFront[0]
  f.box(0,h+1.133,.071,1.84,2.373,.191,dark)
  for(const s of sides){
    const u=s*.412
    f.box(u,h+1.132,.175,.814,2.221,.124,0x282831,10)
    for(let i=0;i<4;i++)for(const x of [-.178,.178]){
      panel(f,u+x,h+.336+i*.527,.249,.314,.431,0x17171a)
      panel(f,u+x,h+.336+i*.527,.262,.227,.342,0x39363a,10)
    }
    f.post(s*.114,h+.793,.284,.029,.383,ash,.029,6)
    f.post(s*1.049,h,.309,.166,2.222,buff,.141,9,5)
    f.post(s*1.049,h+2.187,.337,.213,.174,limestone,.249,9,5)
    f.box(s*1.049,h+2.373,.29,.512,.129,.502,limestone,5)
    for(const k of sides)f.post(s*1.049+k*.157,h+2.236,.498,.071,.103,buff,.085,6)
  }
  f.box(0,h+2.668,.231,2.973,.481,.547,ash,5)
  f.box(0,h+2.993,.237,3.116,.19,.702,buff,5)
  f.box(0,h+3.083,.234,3.287,.087,.773,trim)
  labels.add(f,0,h+2.669,.527,2.974,.425,'Studio Theatre','stone')
}

// Both approaches run across the facade. Their two half-landings meet
// at the door and share a single guard on the street side.
function masseySteps(b,f,labels){
  const {h,pad,w,d,length}=masseyFront[0]
  for(const step of masseyFront){
    const g=frame(b,step.x,step.z,step.a),s=step.s
    for(const k of sides){
      const u=k*.804,z=pad+.094
      const A=[u,h+.916,z],B=[u,1.034,length+.041]
      if(k===-s){
        g.line(A,[u,h+.916,.004],.037,iron)
        g.line([u,h+.542,z],[u,h+.542,.004],.039,iron)
      }
      g.line(A,B,.041,iron,.041,7)
      g.line([u,A[1]-.387,A[2]],[u,B[1]-.387,B[2]],.029,iron)
      for(const j of [0,.5,1]){
        const H=A[1]*(1-j)+B[1]*j
        g.post(u,H-1.065,A[2]*(1-j)+B[2]*j,.038,1.068,iron,.038,6)
      }
    }
    g.box(-s*.894,1.036,pad*.5,.184,2.077,pad+.156,limestone,7)
    g.box(-s*.884,1.408,pad,.306,2.911,.354,limestone,7)
    g.box(-s*.883,.366,length,.391,.806,.346,buff,7)
    const p1=[-s*.874,2.076,pad],p2=[-s*.874,.734,length]
    g.line(p1,p2,.169,ash,.17,4,5)
    const v=-s*(w*.5+.016)
    g.quad([v,0,pad],[v,2.076,pad],[v,.718,length],[v,.052,length],limestone,7)
    paving(g,0,length+.606,w,1.473)
  }
  f.box(-3.719,1.876,.147,1.169,1.289,.229,dark,10)
  f.tri([-4.29,2.513,.263],[-3.719,2.747,.263],[-3.148,2.513,.263],dark,10)
  panel(f,-3.719,1.876,.278,.984,1.063,0x565655,1)
  for(const s of sides){
    const u=-3.719+s*.239
    panel(f,u,1.916,.293,.368,.557,s>0?buff:ash,5)
    panel(f,u,2.075,.302,.329,.068,s>0?iron:brick)
  }
  f.box(0,.458,2.169,2.104,.068,.473,iron)
  for(const s of sides)f.box(s*.926,.261,2.184,.051,.527,.418,iron)
  for(let j=0;j<25;j++)panel(f,(j-12)*.081,.749,1.989,.043,.584,iron)
  f.box(0,1.038,1.986,2.072,.058,.054,iron)
  f.box(-2.654,1.5,2.839,1.011,1.523,.106,ash,5)
  labels.add(f,-2.65,1.735,2.902,.99,.216,'Luella Massey')
  for(const s of sides){
    f.post(-2.641+s*.535,.053,2.834,.039,2.287,trim,.038,6)
    f.box(s*1.845,.266,4.591,1.039,.498,.836,buff,15)
    for(let j=0;j<5;j++)f.post(s*1.843+.264*Math.cos(j*2),.494,4.593+.196*Math.sin(j*2),.287,.31,leaf,.152,6,9)
  }
}

function gableWall(b,f){
  f.box(0,3.462,-.028,10.131,7.078,.122,limestone,7)
  f.box(-4.101,3.517,-.692,2.042,7.091,1.436,limestone,7)
  const ridge=[0,11.827,.049]
  f.tri([-5.052,6.977,.042],ridge,[5.052,6.977,.042],limestone,7)
  for(const s of sides){
    const l=[s*5.117,7.022,.194],t=[s*1.108,10.867,.19]
    f.quad(l,t,[t[0],10.867,-7.116],[l[0],7.022,-7.033],slate,4)
    f.quad(t,ridge,[0,11.837,-7.222],[t[0],10.867,-7.116],slate,4)
    f.line(l,t,.085,ash,.085,5)
    f.box(s*4.811,3.738,.141,.421,7.556,.407,buff,7)
    lip(f,s*4.812,7.565,.128,.532,.17,.337,limestone)
    for(const Y of [3.123,5.871])f.box(s*4.813,Y,.187,.487,.143,.499,limestone,5)
    const x=s*2.217
    pointed(b,f,x,5.124,.06,1.065,2.423)
    panel(f,x,3.339,.134,1.256,1.076,0x4c5251,1)
    lip(f,x,2.762,.047,1.427,.128,.254,trim,0)
    for(const i of [-1,0,1])f.box(x+i*.517,2.667,.169,.126,.18,.132,trim)
  }
  arch(f,0,10.855,.248,1.071,1.093,.133,.269,buff,13,5)
  for(let j=0;j<14;j++){
    const p=i=>[1.109*Math.cos(i*Math.PI/14),10.851+1.111*Math.sin(i*Math.PI/14),.09]
    f.tri([0,10.816,.09],p(j),p(j+1),limestone,7)
  }
  pointed(b,f,0,5.124,.086,1.828,3.987)
}

function gardenFence(b,x,z,X,Z){
  const {f,w}=wall(b,x,z,X,Z)
  for(const u of [0,w*.5,w])f.post(u,.041,0,.041,1.248,iron,.041,6)
  for(const y of [.143,1.127])f.box(w*.5,y,0,w,.056,.066,iron)
  b.level=1
  const n=Math.ceil(w/.135)
  for(let j=1;j<n;j++)panel(f,j*w/n,.682,.019,.032,1.17,iron)
  b.level=0
}

export function studioTheatre(b,labels){
  const f=frame(b,-377.706,-401.413)
  gableWall(b,f)
  theatreDoor(f,labels)
  masseySteps(b,f,labels)
  paving(f,0,3.87,9.354,4.241)
  gardenFence(b,-372.342,-401.558,-372.335,-395.556)
  gardenFence(b,-372.335,-395.556,-374.184,-395.61)
  const side=wall(b,-372.65,-401.45,-372.4,-425.75)
  const g=side.f
  panel(g,side.w*.5,3.489,.081,side.w,6.996,limestone,7)
  for(let j=0;j<4;j++){
    const u=3.826+j*4.601
    pointed(b,g,u,3.155,.128,1.491,2.943)
    casement(b,g,u,.593,.196,1.116,.961,1,iron)
    g.box(u-2.283,3.562,.083,.376,7.077,.331,buff,7)
  }
  lip(g,10.676,6.966,.078,21.328,.188,.251,trim,0)
  for(const u of [1.47,20.373])g.post(u,.057,.269,.076,6.912,iron,.077,6)
  const left=wall(b,-394.3,-402.95,-382.75,-402.825)
  const a=left.f
  gable(a,4.226,7.109,.366,6.012,3.696,6.142,brick,buff,3,slate)
  for(const x of [1.957,4.276,6.679,9.719]){
    for(const y of [2.408,5.482])casement(b,a,x,y,.089,1.183,1.864,1,mortar,ash,.592)
  }
  casement(b,a,4.227,8.578,.404,1.223,1.622,2,ash,limestone)
  for(let j=0;j<16;j++){
    const u=j*.697+.152
    a.box(u,6.441,.122,.806,1.134+(j%4)*.352,.483,leaf,9)
  }
  for(const p of [[-394.15,-413.35,-394.3,-402.95],[-384.9,-420,-393,-420.05]]){
    const g=wall(b,...p)
    for(const y of [2.463,5.557])for(let j=0;j<3;j++)casement(b,g.f,(j+.5)*g.w/3,y,.107,1.249,1.878,2,ash)
  }
}
