import { frame,TAU } from './geometry.js'
import { arch,sash,slate,bronze } from './masonry.js'
import { lancet,pointed,bone } from './gothic.js'
import { panel } from './curtain.js'

const stone=0xaaa59d, pale=0xd3be9a, smoke=0x9f9381, roof=0x585654
const oak=0x885136, iron=0x252728, copper=0x589685
const both=[-1,1]
const lining={trim:pale,frame:0x514b42,vertical:2,horizontal:4}

// Diagonal hips, a patinated faceted cupola and an open belfry on the
// ridge. The survey roof stops at 20 m, below the small metalwork.
function lantern(f){
  const n=10
  f.post(0,14.6,0,2.042,4.684,stone,1.961,n,2)
  for(const [y,r,h,c] of [[18.268,2.126,.297,smoke],[19.023,2.151,.433,pale],[22.87,2.114,.311,smoke],[23.262,2.107,.316,copper]])f.post(0,y,0,r,h,c,r,n,5)
  for(let i=0;i<n;i++){
    const side=f.local(0,0,0,(i+.5)*TAU/n)
    side.box(-.627,21.184,1.901,.346,4.036,.382,stone,2)
    side.box(-.627,21.511,2.155,.132,3.011,.135,pale,5)
    side.box(-.627,19.801,2.098,.421,.512,.211,pale,5)
    pointed(side,0,22.086,2.07,.467,.754,.156,.396,pale,8)
    side.box(0,22.856,1.87,1.398,.329,.372,smoke,2)
    side.post(-.627,22.718,1.901,.158,1.062,roof,.097,7)
    side.post(-.627,23.628,1.901,.21,.427,roof,.038,7)
  }
  let r=2.11,y=23.542
  for(const [top,h] of [[1.991,.684],[1.603,.832],[1.059,.674],[.442,.521],[.184,.413]]){
    f.post(0,y,0,r,h,copper,top,n,8)
    for(let i=0;i<n;i++){
      const p=f.local(0,0,0,TAU*i/n)
      p.line([0,y,r+.018],[0,y+h,top+.028],.047,0x3c7068,.042,5)
      p.post(0,y+h*.69,r*.31+top*.69+.06,.069,.115,copper)
    }
    r=top;y+=h
  }
  f.post(0,y,0,.317,.376,copper,.293)
  f.post(0,y+.363,0,.167,.615,copper,.054)
}
function turret(f,u,lift,small=false){
  const r=small?.57:.786,y=small?13.8:14.375
  f.post(u,0,lift,r,y,stone,r,8,2)
  for(const h of [.246,1.18,5.43,9.79,12.164,y]){
    f.post(u,h-.081,lift,r+.093,.179,h<5?smoke:bone,r+.091,8,5)
  }
  f.post(u,y,lift,r*.91,2.857,stone,r*.91,8,2)
  for(let j=0;j<5;j++){
    const side=f.local(u,y,lift,(j-2)*Math.PI*.25)
    lancet(side,0,.474,r*.81,.337,2.062,{lights:1,thick:.077,rise:.224,cross:0,vent:false,glass:0x282324})
  }
  f.post(u,y+2.696,lift,r*1.041,.272,smoke,r*1.052,8)
  let H=y+2.896,R=r*1.091
  for(let i=1;i<=4;i++){
    const h=.609,next=R-(i*.086)
    f.post(u,H,lift,R,h,roof,Math.max(.073,next),8,4)
    f.post(u,H,lift,R+.038,.065,iron,R+.027,8)
    H+=h;R=next
  }
  f.post(u,H,lift,.122,.46,iron,.082,8)
  f.box(u,H+.286,lift,.532,.167,.198,iron)
}
function woodPortal(f,y,court=false) {
  const z=.094,r=1.224,top=y+2.307
  lancet(f,0,y,z,2.491,2.842,{door:true,deep:true,thick:.226,trim:pale,rise:.546})
  for(const s of both){
    const u=.599*s
    f.box(u,y+1.121,.234,1.171,2.22,.093,oak,10)
    for(let j=0;j<9;j++){
      const t=j/9,l=t*s*1.183,u=(t+1/9)*s*1.183
      const top=x=>y+2.19+.475*Math.sqrt(Math.max(.0,1.-(x/1.214)**2))
      f.quad([l,y+2.19,.26],[u,y+2.19,.26],[u,top(u),.26],[l,top(l),.26],oak,10)
    }
    for(let i=0;i<8;i++)panel(f,u+(i-3.5)*.14,y+1.117,.282,.008,2.164,0x35251c)
    for(const h of [.59,1.961]){
      f.box(s*.699,y+h,.304,.975,.092,.044,iron)
      let prev
      for(let j=0;j<=14;j++){
        const phi=(j/14-.5)*Math.PI*1.688
        const now=[u+s*.374*Math.cos(phi),y+h+.287*Math.sin(phi),.342]
        if(prev)f.line(prev,now,.028,iron,.029,4)
        prev=now
      }
      for(const side of both)f.box(u+.323*s,y+h+side*.121,.342,.086,.085,.052,iron)
    }
    f.box(s*.158,y+1.102,.321,.136,.341,.052,iron)
    f.post(s*.158,y+1.035,.397,.04,.21,0xb7965e)
    for(const depth of [.295,.622]){
      const x=s*(1.578+.54*depth)
      f.post(x,y,depth,.206,2.495,pale,.191,8,5)
      f.post(x,y,depth,.316,.423,smoke,.324,8,5)
      f.post(x,y+2.395,depth,.314,.256,bone,.326,8,5)
    }
  }
  arch(f,0,top,.823,r+.409,.994,.251,.723,pale,18)
  arch(f,0,top,.937,r+.263,.843,.141,.404,bone,18)
  f.box(0,y+3.778,.369,4.781,.507,1.262,pale,5)
  f.box(0,y+4.062,.431,4.98,.114,1.402,bone,5)
  if(court){
    for(let j=-5;j<=5;j++){
      f.box(j*.362,y+3.78,1.059,.293,.266,.143,smoke,5)
      const t=f.local(j*.362,y+3.78,1.131)
      t.box(0,0,0,.176,.176,.066,bone,5,Math.PI/4)
    }
  }
}
function oriel(f,y,court){
  const w=court?4.41:3.606
  f.box(0,y+2.134,.333,w,3.887,.934,pale,5)
  for(const h of [.326,3.864,4.137]){
    f.box(0,y+h,.46,w+.663,.178,1.149,pale,5)
  }
  const m=court?5:4
  for(let i=0;i<m;i++){
    const u=(i-(m-1)*.5)*((w-.262)/m)
    sash(f,u,y+2.104,.809,(w-.261)/m-.124,3.115,lining)
    for(let k of [1.967,2.799])f.box(u,y+k,.966,(w-.261)/m,.107,.147,bone,5)
  }
  for(let s of both){
    const x=s*(w*.5+.196)
    f.post(x,y-.758,.499,.395,5.512,pale,.438,8,5)
    f.post(x,y+4.626,.499,.463,.218,bone,.442,8,5)
    f.post(x,y+4.826,.499,.401,.107,slate,.405)
    f.box(s*.813,y+4.436,.211,1.75,.671,1.159,smoke,2)
  }
  f.box(0,y+4.44,.947,.766,.767,.286,pale,5)
  f.tri([-.298,y+4.535,1.101],[0,y+4.146,1.101],[.298,y+4.535,1.101],0x786e56,5)
}

function stoneGable(f,court=false){
  const half=court?5.921:6.217, top=20.076
  const y=12
  f.tri([-half,y,.057],[half,y,.057],[0,top,.057],stone,2)
  for(const s of both){
    const p=[s*half,y,.057],q=[0,top,.057]
    const depth=court?-6.502:-7.397
    f.quad(p,q,[0,top,depth],[p[0],y,depth],roof,4)
    f.line([s*(half+.16),y-.191,.176],[0,top+.115,.176],.162,roof,.162,6)
    f.line([s*half,y-.46,.138],[0,top-.327,.138],.125,bone,.125,6,5)
    for(let i=0;i<14;i++){
      const t=(i+.5)/14
      f.box(s*half*(1-t),y+(top-y)*t-.603,.131,.21,.17,.236,pale,5)
    }
  }
  if(court)f.tri([-half,y,-6.5],[half,y,-6.5],[0,top,-6.5],stone,2)
  f.post(0,top-.561,.13,.181,.798,bronze,.274,6)
  f.post(0,top+.19,.13,.126,.498,bronze,.015,6)
}

function rails(f){
  for(const s of both){
    const x=s*3.631
    f.box(x,1.944,.961,.258,1.117,2.26,iron)
      f.box(x,2.437,.932,.297,.113,2.298,bronze)
      f.box(x,1.296,1.014,.502,.415,2.435,stone,2)
      f.box(x,.63,1.027,.521,1.372,2.401,stone,2)
    f.box(x,.633,3.561,.472,1.306,2.598,stone,2)
    const lamp=f.local(s*3.831,0,5.297)
    lamp.box(0,.829,0,1.171,1.664,1.182,stone,2)
    for(const h of [.154,1.503,1.748])lamp.box(0,h,0,1.354,.162,1.337,smoke,5)
    lancet(lamp,0,.294,.595,.664,1.062,{glass:0x5c5048,cross:0,lights:1})
    lamp.post(0,1.829,0,.141,1.291,iron,.092,8)
    lamp.post(0,2.97,0,.219,.164,bronze,.376,6)
    lamp.post(0,3.132,0,.251,.591,0x8d8f79,.316,6,1)
    lamp.post(0,3.72,0,.411,.326,iron,.085,6)
    for(let i=0;i<6;i++){
      lamp.local(0,0,0,i*TAU/6).line([0,3.123,.243],[0,3.732,.346],.024,iron)
    }
    const u=s*3.009
    f.line([u,2.483,.46],[u,2.483,2.28],.044,iron)
    f.line([u,2.483,2.28],[u,1.014,5.954],.045,iron)
    f.post(u,1.421,1.196,.042,1.061,iron)
    for(let j=0;j<=3;j++)f.post(u,1.441-j*.474,2.261+j*1.224,.049,1.046,iron)
  }
}
export function trinity(b){
  lantern(frame(b,77,-369.043,-.012,1.683))
  for(let rear of [false,true]){
    const f=rear?frame(b,77.1,-378.803,Math.PI-.02631):frame(b,76.875,-360.423,-.01215)
    stoneGable(f,rear)
    const Y=rear?.083:1.452
    f.box(0,5.988,-.017,rear?11.549:12.413,12.041,.183,stone,2)
    for(const h of [.552,1.251,12.065])f.box(0,h,.104,rear?11.83:12.671,.156,.38,h===12.065?smoke:pale,5)
    for(let s of both){
      turret(f,s*(rear?5.224:5.754),.131,rear)
      for(let j=0;j<2;j++){
        sash(f,s*(rear?3.776:3.962),6.605+4.876*j,.122,1.239,1.778,lining)
        if(!rear)sash(f,s*(7.194+j*1.401),11.012,-2.301,1.065,1.763,lining)
      }
      if(rear){
        sash(f,s*3.851,2.438,.162,1.363,1.786,lining)
        sash(f,s*1.48,14.07,.111,.72,1.491,lining)
      }else{
        lancet(f,s*3.972,.621,.101,1.047,2.823,{thick:.143,door:true,lights:1,trim:pale,rise:.28})
        lancet(f,s*1.084,13.832,.084,1.281,1.647,{thick:.116,rise:.397,trim:pale,deep:true})
        for(let j=0;j<2;j++)for(let k=0;k<2;k++)sash(f,s*(7.147+j*1.422),2.407+4.503*k,-2.273,1.039,1.895,lining)
      }
      f.box(s*2.251,Y+1.889,.217,.478,3.79,.677,pale,5)
      f.box(s*2.23,Y+.333,.411,.707,.661,.681,smoke,5)
    }
    sash(f,0,11.524,.137,2.129,1.773,{...lining,vertical:3})
    if(rear){
      sash(f,0,14.076,.148,1.023,1.492,lining)
      for(const h of [9.926,12.884])f.box(0,h,.314,5.967,.152,.832,copper,8)
    }
    woodPortal(f,Y,rear)
    oriel(f,Y+4.096,rear)
    if(!rear)rails(f)
    else f.box(0,.054,.782,4.661,.115,1.611,pale,5)
  }
  // Along Hoskin: shallow parapets, cornice and string courses.
  for(const [x,z,length] of [[60.608,-365.26,12.596],[50.535,-362.871,7.412],[93.332,-365.134,12.07],[103.487,-362.286,8.423],[113,-364.344,10.499]]){
    const f=frame(b,x,z,-.012)
    for(let y of [.603,1.054,11.794,12.305])f.box(0,y,.012,length+.062,.166,.39,y<1?smoke:bone,5)
    f.box(0,12.222,-.027,length,.656,.285,stone,2)
    const n=Math.round(length/.817)
    for(let i=0;i<=n;i++)f.box(length*(i/n-.5),11.631,.121,.157,.201,.187,pale,5)
  }
}
