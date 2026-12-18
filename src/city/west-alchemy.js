// The reliefs are laid out left to right as seen by the walker. The
// project committee's 2023 survey records that one of the west symbols
// moved around the corner; it appears at the east end of Willcocks.
const bronze=0x365149,face=0x344744

function relief(b,mount,u,size,id){
  const f=mount.local(u,3.46,.094)
  function band(x,y,X,Y,t=.138){
    const s=size*t*.5/Math.hypot(X-x,Y-y)
    const c=(Y-y)*s,d=(x-X)*s
    const p=[x*size+c,y*size+d],q=[X*size+c,Y*size+d]
    const r=[X*size-c,Y*size-d],a=[x*size-c,y*size-d]
    f.quad([...p,.162],[...q,.162],[...r,.162],[...a,.162],face,8)
    b.level=1
    for(const [A,B] of [[p,q],[r,a]])f.quad([...A,-.052],[...B,-.052],[...B,.162],[...A,.162],bronze,8)
    b.level=0
  }
  function path(...p){
    for(let i=2;i<p.length;i+=2)band(p[i-2],p[i-1],p[i],p[i+1])
  }
  function circle(x,y,r,count=r>.25?12:8){
    const xy=(j,R)=>[size*(x+Math.cos(Math.PI*2*j/count)*R),size*(y+Math.sin(Math.PI*2*j/count)*R)]
    for(let j=0;j<count;j++){
      const p=xy(j,r+.068),q=xy(j+1,r+.068),a=xy(j,r-.068),d=xy(j+1,r-.068)
      f.quad([...p,.164],[...q,.164],[...d,.164],[...a,.164],face,8)
      b.level=1
      f.quad([...p,-.032],[...q,-.032],[...q,.164],[...p,.164],bronze,8)
      b.level=0
    }
  }
  function tri(x,y,r,h){
    f.tri([(x-r)*size,y*size,.169],[(x+r)*size,y*size,.169],[x*size,(y+h)*size,.169],face,8)
  }
  function fork(){
    for(const s of [-1,0,1]){
      band(0,.081,.321*s,-.451)
      circle(.367*s,-.559,.125)
    }
  }
  switch(id){
    case 0:
      circle(-.193,0,.44);band(-.193,.399,-.193,-.408)
      band(-.181,0,.759,0);band(.561,.241,.561,-.241)
      break
    case 1:
      path(-.186,.724,-.168,.46,0,.339,.162,.461,.179,.719)
      circle(0,.111,.245)
      for(const s of [-1,1])path(s*.063,-.126,s*.233,-.611,s*.477,-.119,s*.035,-.119)
      break
    case 2:
      path(0,.604,-.386,-.051,.386,-.051,0,.604)
      band(-.307,.787,.159,.117);band(.307,.787,-.159,.117)
      band(0,-.088,0,-.737);band(-.269,-.481,.269,-.481)
      break
    case 3:
      circle(0,.579,.161)
      for(const s of [-1,1]){circle(s*.385,-.063,.157);band(s*.139,.478,s*.317,.103)}
      band(-.253,-.065,.247,-.065);band(0,-.078,0,-.771);band(-.32,-.482,.32,-.482)
      break
    case 4:
      circle(0,-.218,.388)
      band(0,-.611,0,.794);band(-.328,.567,.328,.567);band(-.385,-.218,.385,-.218)
      break
    case 5:
      path(-.369,.785,-.271,.516,0,.436,.271,.516,.369,.785)
      circle(0,.102,.338)
      band(0,-.236,0,-.724);band(-.291,-.611,.291,-.611)
      break
    case 6:
      circle(0,-.129,.364)
      path(-.447,-.593,0,.493,.447,-.593)
      band(0,.384,0,.822);band(-.182,.639,.182,.639)
      break
    case 7:
      circle(0,.082,.445);band(0,-.377,0,.539);band(0,.079,.429,.079)
      for(const s of [-1,1])circle(s*.694,.079,.189)
      circle(0,-.564,.189)
      break
    case 8:
      for(const x of [-.449,0,.449])band(x,-.539,x,.537)
      for(const y of [-.227,.216])band(-.419,y,.421,y)
      for(const s of [-1,1])tri(0,s*.423,.248,s*.457)
      break
    case 9:circle(0,.376,.311);fork();break
    case 10:
      path(-.405,.048,0,.713,.405,.048,-.405,.048)
      path(-.558,-.658,0,.027,.558,-.658);band(0,-.704,0,.021)
      break
    case 11:
      path(-.42,.246,-.42,.646,.431,.646,.431,.246,-.42,.246)
      band(0,.634,0,.022);fork();break
    case 12:
      circle(0,.35,.253);path(-.351,.745,0,.586,.351,.745)
      band(-.459,.015,.459,.015);band(-.459,-.321,.459,-.321);circle(0,-.371,.178)
      break
    case 13:
      band(-.372,.063,.372,.063);band(0,.453,0,-.413)
      for(const s of [-1,1]){circle(0,.039+.561*s,.145);circle(.468*s,.057,.126)}
      break
    case 14:
      for(const x of [-.299,0,.299])band(x,-.735,x,.732)
      band(-.591,0,.579,0);tri(.469,0,.126,.196)
      path(.489,.182,.714,0,.489,-.182)
      break
    case 15:
      path(-.483,-.575,-.483,.637,.111,-.589,.111,.637,.419,.637,.593,.451,.492,.117,.129,.021,.612,-.569)
      break
    case 16:
      circle(0,-.378,.295)
      path(0,-.081,0,.609,.264,.609)
      band(-.278,.135,.276,.135);band(-.118,.398,.276,.398)
      break
  }
}

export function eastReliefs(b,f){
  for(let j=0;j<7;j++)relief(b,f,1.569+j*3.139,.946,j)
}
export function northReliefs(b,f){
  for(let j=0;j<8;j++)relief(b,f,2.229+j*4.502+(j>=4?5.452:0),1.224,7+j)
}
export function westReliefs(b,f){
  for(let j=0;j<2;j++)relief(b,f,6.246+j*5.344,1.095,15+j)
}
