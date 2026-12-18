import { nightUniforms } from '../night.js'
import { studyRooms } from '../interiors.js'
import { crystalFinish } from './crystal.js'
import { T,tex } from '../kit.js'
import { receiveStudents } from '../shadows.js'

// Orthographic height samples of the actual roofs and tree crowns. The RG
// field takes half the memory of the previous 4-channel canvas. It is only
// decoded on entering free roam and is shared by the three city shaders.
function occlusion(field,region){
  const [x,z,w,h]=region
  if(field.byteLength!==w*h*2)throw Error('Invalid campus height field')
  const texture=new T.DataTexture(new Uint8Array(field),w,h,T.RGFormat)
  texture.userData.region=new T.Vector4(x,z,w,h)
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}
const common=`
varying vec3 posCity;
varying vec3 normCity;
varying vec4 metaCity;
uniform vec4 cityRegion;
uniform float cityDetail;
uniform float rainClock;
uniform sampler2D cloudCover,campusStone,brickTile,concreteTile,slateTile,walkTile,grassTile,panorama;
float hashRoom(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);return fract((h.x+h.y)*h.z);
}
float pulseCity(float distanceFromCentre,float halfWidth){
  float aa=max(fwidth(distanceFromCentre)*.58,.001);
  return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(distanceFromCentre));
}
vec3 citySky(vec3 ray) {
  float u=.591+(atan(ray.z,ray.x)-2.813)/6.2831853;
  float v=.501+asin(clamp(ray.y,-1.,1.))/3.14159265;
  return textureLod(panorama,vec2(u,clamp(v,.512,.965)),2.4).rgb*mix(vec3(1.),vec3(.048,.089,.169),night);
}
vec3 buffBrick(vec3 paint,vec2 p) {
  vec2 bond=p/vec2(.232,.082);
  vec2 grad=fwidth(bond);
  bond.x+=mod(floor(bond.y),2.)*.5;
  float cell=hashRoom(floor(bond));
  vec2 d=abs(fract(bond)-.5);
  vec2 mortar=smoothstep(vec2(.477,.438)-grad*.43,vec2(.477,.438)+grad*.43+.001,d);
  float fade=1.-smoothstep(.46,1.31,grad.y);
  float mineral=dot(texture2D(brickTile,p*.512).rgb,vec3(.46,.36,.18));
  vec3 tile=paint*(.59+mineral*1.63+fade*(cell-.5)*.294);
  float joint=max(mortar.x,mortar.y)*fade;
  return mix(tile,vec3(.354,.3,.231),joint*.81);
}
// Glazed masonry on the campus laboratory blocks. Separate tile bond
// from brickwork so a 400 mm course never reads as brick at arm's length.
vec3 glazedBlocks(vec3 paint,vec2 uv){
  vec2 p=uv/vec2(.538,.268);
  vec2 grad=fwidth(p);
  p.x+=mod(floor(p.y),2.)*.5;
  vec2 d=abs(fract(p)-.5);
  float coverage=1.-smoothstep(.26,.874,max(grad.x,grad.y));
  vec2 bevel=smoothstep(vec2(.486,.473)-grad*.46,vec2(.491,.482)+grad*.46,d);
  float mineral=texture2D(concreteTile,uv*.463).r;
  vec3 result=paint*(.792+.845*mineral+(hashRoom(floor(p))-.5)*.119);
  return result*(1.-.389*max(bevel.x,bevel.y)*coverage);
}
vec3 patina(vec3 paint,vec2 uv){
  float seam=pulseCity(fract(uv.x*1.73)-.5,.027);
  float marbling=texture2D(concreteTile,uv*.34).r;
  return paint*(.592+1.53*marbling-.25*seam);
}
vec3 floatCast(vec3 paint,vec2 uv){
  vec2 d=uv/vec2(2.74,.403);
  float fade=1.-smoothstep(.49,1.33,fwidth(d.y));
  float aggregate=texture2D(concreteTile,uv*.47).r;
  float joint=pulseCity(fract(d.y+.5)-.5,.024)*fade;
  float lip=pulseCity(fract(d.y+.444)-.5,.028)*fade;
  float tint=hashRoom(floor(d));
  float seam=pulseCity(fract(d.x+.5)-.5,.0036);
  return paint*(.51+aggregate*1.96+tint*.085-.44*joint+.092*lip-.16*seam);
}
vec2 skylineAt(vec2 p,float level){
  return textureLod(cloudCover,(p+cityRegion.xy)/cityRegion.zw,level).rg*vec2(255.,25.5);
}
float ambientCity(vec2 loc,float mip){
  vec2 heights=skylineAt(loc,mip);
  return 1.-max(.91*smoothstep(.0,9.,heights.x),.63*smoothstep(.0,10.,heights.y));
}
// Trace a short, soft horizon from the window itself. This keeps the sun,
// facade and tree line in the right world direction without another draw.
vec3 glazing(vec3 ray,vec3 normalAt,float distanceToEye){
  vec3 light=citySky(ray);
  float cost=1.-smoothstep(65.,132.,distanceToEye);
  if(cost<.01 || ray.y>.88)return light;
  vec3 start=posCity+normalAt*1.14;
  float occupied=0.,tree=0.,limit=cityDetail*2.+3.;
  float hit=6.,weight=0.,fog=0.;
  for(int k=0;k<5;k++){
    if(float(k)>=limit)break;
    float t=k==0?6.:k==1?16.:k==2?31.:k==3?51.:78.;
    vec3 q=start+ray*t;
    vec2 profile=skylineAt(q.xz,float(k)*.41);
    float gap=.77+t*.06;
    float solid=smoothstep(-gap,gap,profile.x-q.y)*smoothstep(.4,4.,profile.x);
    float leaf=smoothstep(-gap,gap,profile.y-q.y)*smoothstep(.8,4.,profile.y)
              *smoothstep(.15,.58,q.y/max(1.,profile.y));
    float total=max(solid,leaf);
    float amount=total*(1.-occupied);
    tree+=leaf*(1.-occupied);
    if(amount>weight){
      weight=amount;
      hit=t;
      fog=float(k)*.082;
    }
    occupied+=amount;
  }
  float sky=smoothstep(-.097,.13,ray.y);
  vec3 base=mix(light*vec3(.177,.165,.15),light,sky);
  if(occupied<.006)return mix(light,base,cost);
  // Subdued window openings and trees across the street. Keep the
  // horizontal coordinate in facade space when viewed obliquely.
  vec3 q=start+ray*hit;
  float along=normalAt.z*q.x-normalAt.x*q.z+normalAt.y*q.x;
  vec2 uv=vec2(along,(q.y+.054))/vec2(2.94,3.93);
  vec2 delta=abs(fract(uv)-.5);
  float pane=(1.-smoothstep(.241,.421,delta.x))*(1.-smoothstep(.221,.41,delta.y));
  float room=hashRoom(floor(uv));
  float ground=smoothstep(-1.6,.854,q.y);
  vec3 wall=mix(vec3(.099,.102,.109),vec3(.203,.194,.166),ground);
  wall*=1.-(.316+.331*room)*pane*ground*(1.-fog);
  vec3 foliage=vec3(.071,.127,.053);
  if(cityDetail>.4&&distanceToEye<73.){
    vec2 pos=vec2(along,q.y);
    float relief=textureLod(concreteTile,pos*.254,2.6+4.*fog).g;
    float leaves=textureLod(grassTile,pos*.293,2.4+4.*fog).g;
    wall*=.698+1.47*relief;
    foliage*=.31+4.61*leaves;
  }
  vec3 tint=mix(wall,foliage,clamp(tree/max(occupied,.01),0.,1.));
  return mix(light,mix(base,tint*mix(vec3(1.),vec3(.094,.132,.183),night),occupied),cost);
}
`
const init=`
vec3 N=normalize(normCity)*(gl_FrontFacing?1.:-1.);
vec3 E=normalize(cameraPosition-posCity);
vec3 bounce=reflect(-E,N);
vec3 L=normalize(vec3(-243.,94.,83.));
float cityRange=distance(cameraPosition,posCity);
float kind=floor(metaCity.x+.5);
float street=ambientCity(posCity.xz,3.6);
float proximity=1.-smoothstep(.18,4.5,posCity.y);
float fresnelCity=pow(clamp(1.-dot(N,E),0.,1.),3.);
`
const building=`
float stationAt=vStation;
float H=posCity.y;
float heightCity=metaCity.y*.4;
float levelH=metaCity.z*.05;
float repeatH=max(.8,metaCity.w*.04);
vec2 localMetres=vec2(dot(posCity.xz,vec2(N.z,-N.x)),H);
vec3 basePaint=diffuseColor.rgb;
float shade=.96,glassArea=0.;
vec3 reflection=vec3(0.);
float stone=step(.5,kind)*step(kind,1.5)+step(8.5,kind)*step(kind,9.5);
float brick=step(kind,.5)+step(6.5,kind)*step(kind,7.5);
float concrete=1.-max(brick,stone);
if(kind>=27.){
  vec2 p=localMetres;
  if(kind==29.){
    // Keep courses continuous over the elliptical auditorium.
    p.x=atan((posCity.x+365.03)/10.962,(26.025-posCity.z)/13.48)*12.22;
  }
  diffuseColor.rgb=glazedBlocks(basePaint,p);
  shade=.568+.391*smoothstep(.0,8.5,H)+.05*street;
}else if(kind==16.){
  vec2 coords=vec2(abs(N.z)>.52?posCity.x:posCity.z,H);
  diffuseColor.rgb=buffBrick(basePaint,coords);
  shade=.78+.22*smoothstep(0.,3.,H);
}else if(kind==17.){
  diffuseColor.rgb=patina(basePaint,localMetres);
}else if(kind==18.){
  diffuseColor.rgb=basePaint*(.19+texture2D(campusStone,localMetres*.321).rgb*1.55);
}else if(kind==23.) {
  diffuseColor.rgb=basePaint*(.31+texture2D(campusStone,localMetres*.302).rgb*1.5);
}else if(kind==21.) {
  diffuseColor.rgb=floatCast(basePaint,vec2(dot(N.zx*vec2(1.,-1.),posCity.xz),H));
  shade=.62+.31*smoothstep(.0,12.,H)+.07*street;
}else if(kind==22.) {
  // Angled glass planes follow the sloping survey mesh of Robarts Common.
  vec2 st=vec2((abs(N.x)>.84?posCity.z:posCity.x)*.617,(H-.60)*.2354);
  vec2 uv=fract(st+.5)-.5;
  float frame=max(pulseCity(uv.x,.018),pulseCity(uv.y,.012));
  float transom=pulseCity(uv.y+.318,.008);
  float noise=hashRoom(floor(st));
  vec3 tint=mix(vec3(.085,.164,.173),vec3(.139,.192,.201),noise);
  float slab=pulseCity(uv.y-.101,.091);
  float desk=pulseCity(uv.y-.291,.039)*pulseCity(fract(st.x*.5)-.5,.452);
  tint=mix(tint,vec3(.264,.262,.224),slab*.7+desk*.53);
  diffuseColor.rgb=mix(tint,vec3(.044,.057,.064),max(frame,transom*.86));
  glassArea=1.-max(frame,transom*.81);
  reflection=glazing(bounce,N,cityRange)*vec3(.61,.812,.916)*(.048+.075*smoothstep(-.066,.31,bounce.y)+.431*fresnelCity)*(.86+.15*noise);
  vec2 rc=vec2(st.x/3.,st.y);
  float suite=hashRoom(floor(rc));
  vec3 behind=vec3(.084,.091,.086);
  if(cityRange<80.)behind=studyView(behind,fract(rc)*vec2(4.86,4.24),
    -vec2(dot(E.xz,vec2(N.z,-N.x)),E.y)/max(.171,dot(N,E)),3.14,suite,.019,0.);
  reflection+=behind*roomLighting(suite,.25)*.837;
}else if(kind==25.||kind==26.){
  ${crystalFinish}
}else if(kind==24.){
  diffuseColor.rgb=buffBrick(basePaint,localMetres);
  shade=.617+.38*smoothstep(.12,7.,H);
}else if(kind>18.5) {
  vec2 tiles=posCity.xz*.34+vec2(H*.28);
  vec3 rock=texture2D(slateTile,tiles).rgb;
  vec3 gravel=texture2D(concreteTile,tiles*.53).rgb;
  diffuseColor.rgb*=kind<19.5?.41+rock*3.5:.42+gravel*2.3;
  shade=.82;
}else{
  // Distinct assemblies share a world-metre grid. Paired lights and spandrels,
  // limestone hoods, deeply inset concrete fins and interior blinds.
  vec2 unit=vec2(stationAt/repeatH,(H-.12)/max(levelH,1.));
  vec2 q=fract(unit)-.5;
  vec2 cell=floor(unit);
  float room=hashRoom(cell+vec2(107.8,40.77));
  float office=hashRoom(vec2(cell.x,kind));
  float cold=hashRoom(vec2(cell.y,kind));
  float windowWidth=.286,windowHeight=.284;
  float sill=.0;
  float steel=0.,ribs=0.,rounding=0.,balcony=0.;
  float curtain=float(kind==6.||kind==11.||kind==13.);
  if(kind==0.){windowWidth=.266;windowHeight=.276;}
  if(kind==1.||kind==9.){windowWidth=.303;windowHeight=.324;rounding=1.;}
  if(kind==2.){windowWidth=.302;windowHeight=.329;ribs=.28;}
  if(kind==3.){windowWidth=.304;windowHeight=.303;ribs=.63;}
  if(kind==4.){windowWidth=.492;windowHeight=.292;}
  if(kind==5.){windowWidth=.39;windowHeight=.374;ribs=1.;}
  if(curtain>.5){windowWidth=.493;windowHeight=.482;steel=1.;}
  if(kind==7.){windowWidth=.242;windowHeight=.306;rounding=.48;}
  if(kind==8.){windowWidth=.431;windowHeight=.395;steel=.82;balcony=1.;}
  if(kind==10.||kind==14.){windowWidth=0.;windowHeight=0.;}
  if(kind==12.){windowWidth=.093;windowHeight=.414;ribs=1.;steel=.42;}
  if(kind==15.){windowWidth=.396;windowHeight=.365;steel=.64;ribs=.73;}
  if(cell.y==0. && (curtain>.5||kind==5.||kind==4.)){windowHeight=.449;windowWidth=.46;}
  if(metaCity.w<.5||(.12+(cell.y+.48+windowHeight)*levelH>heightCity+.067&&heightCity<101.5)){
    windowWidth=0.;windowHeight=0.;rounding=0.;curtain=0.;
  }
  float x=abs(q.x),y=q.y-sill;
  float curve=rounding*(.165*(1.-sqrt(max(0.,1.-pow(min(1.,x/max(.01,windowWidth)),2.)))));
  if(kind==1.)curve*=.68;
  float top=windowHeight-curve;
  float Y=max(-windowHeight-y,y-top);
  float X=x-windowWidth;
  float delta=max(X,Y);
  float aa=min(.16,.57*max(fwidth(unit.x),fwidth(unit.y)))+.00085;
  float frame1=1.-smoothstep(.039-aa,.039+aa,delta);
  float reveal=1.-smoothstep(.008-aa,.008+aa,delta);
  float pane=1.-smoothstep(-.017-aa,-.017+aa,delta);
  if(windowWidth==0.){pane=0.;reveal=0.;frame1=0.;}
  float bottom=heightCity-H;
  float cap=1.-smoothstep(.15,.29,abs(bottom));
  vec2 uv=localMetres;
  vec3 coarse=texture2D(concreteTile,uv*.352).rgb;
  vec3 mineral=vec3(1.);
  if(stone>.5)mineral=texture2D(campusStone,uv*vec2(.286,.328)).rgb*1.57+vec3(.14);
  if(brick>.5)mineral=texture2D(brickTile,uv*vec2(.57,.595)).rgb*2.26+vec3(.32);
  if(concrete>.5)mineral=.65+coarse*1.48;
  vec3 wall=basePaint*mineral;
  if(kind==1.)wall*=vec3(.91,.954,1.09);
  if(kind==12.)wall*=.76+.216*pulseCity(fract(uv.x*6.)-.5,.368);
  float seam=pulseCity(q.y+.46,.009);
  float joint=pulseCity(q.x+.465,.006);
  float lip=pulseCity(q.y+.385,.024);
  float fluting=pulseCity(q.x,.385);
  if(kind==4.)wall*=1.-.35*seam-.11*joint+.11*lip;
  else if(ribs>.1)wall*=1.-.14*joint-.21*seam-.153*ribs*fluting;
  else wall*=1.-.064*seam;
  if(kind==14.)wall*=1.-.36*pulseCity(fract(uv.x*.74)-.5,.014);
  wall=mix(wall,basePaint*.78+vec3(.069,.058,.04),cap*.56);
  vec3 trim=mix(basePaint*1.36+vec3(.112,.094,.064),vec3(.072,.084,.098),steel);
  if(kind==1.)trim=vec3(.634,.543,.406)*(.79+coarse*.81);
  if(kind==9.)trim=vec3(.44,.258,.168)*(.76+coarse*.84);
  if(kind==0.||kind==7.)trim=vec3(.54,.47,.377);
  float over=step(.001,windowWidth)*pulseCity(q.y+windowHeight+.025,.021)*pulseCity(q.x,windowWidth+.052);
  wall=mix(wall,trim,frame1*.88);
  wall=mix(wall,trim*1.11,over*.78);
  wall*=1.-.14*step(.001,windowWidth)*pulseCity(q.y+windowHeight+.066,.019)*pulseCity(q.x,windowWidth+.045);
  wall=mix(wall,vec3(.041,.046,.051),reveal);
  float tilt=.86+.14*sin(17.*bounce.x+11.*bounce.z+sin(bounce.y*9.));
  float inset=clamp((min(windowWidth-x,top-y)-.012)*16.,0.,1.);
  vec2 motion=vec2(dot(vec2(N.z,-N.x),E.xz),E.y)*(.067/max(.29,dot(N,E)));
  vec2 interior=q+motion;
  vec3 glass=mix(vec3(.036,.052,.065),vec3(.063,.111,.15),steel);
  float blinds=step(.74,room)*smoothstep(.31*room-.38,.36*room-.38,interior.y);
  float split=pulseCity(interior.x+room*.22-.11,.19);
  vec3 officeCol=vec3(.39,.355,.294)*(.68+.48*office);
  float occupied=step(.952-.329*night,room);
  float horizon=smoothstep(-.165,.148,bounce.y-.09*office);
  if(pane>.02||kind==13.)reflection=glazing(bounce,N,cityRange)*vec3(.71,.823,.964)*(.043+.073*horizon+.338*fresnelCity);
  reflection*=tilt*(.78+.19*office+.19*cold);
  reflection+=vec3(.85,.66,.36)*pow(max(0.,dot(bounce,L)),129.)*(.63-.61*night);
  reflection+=mix(vec3(.218,.153,.092),vec3(.736,.416,.162),night)*occupied*(.48+.29*split)*(.8+.21*blinds);
  if(pane>.1&&cityRange<52.&&cityDetail>.4) {
    vec2 behind=vec2(q.x*repeatH,q.y*levelH)+vec2(1.614,1.61);
    vec2 slope=-vec2(dot(E.xz,vec2(N.z,-N.x)),E.y)/max(.21,dot(N,E));
    vec3 depth=studyView(vec3(.055,.057,.059),behind,slope,3.46,room,.018,step(H,2.98));
    float inside=(1.-smoothstep(26.,52.,cityRange))*(1.-blinds*.76);
    reflection+=depth*inside*roomLighting(room,0.);
  }
  glass*=.56+room*.52+cold*.39+.32*split;
  glass=mix(glass,officeCol,blinds*(.77+.14*sin(122.*interior.y)));
  float bars=pulseCity(q.y-.119,.013);
  bars=max(bars,pulseCity(q.x,kind==1.?.024:.011));
  if(kind==1.||kind==9.)bars=max(bars,pulseCity(x-.153,.017));
  if(kind==12.)bars=pulseCity(q.y-.14,.016);
  if(curtain>.5)bars=max(pulseCity(q.y-.212,.011),pulseCity(q.x,.007));
  float fade=1.-smoothstep(.21,.56,max(fwidth(unit.x),fwidth(unit.y)));
  bars*=fade;
  wall=mix(wall,glass*(.57+.43*inset),pane);
  wall=mix(wall,mix(trim*.52,vec3(.075,.083,.094),steel),bars*pane);
  wall=mix(wall,trim*.84,balcony*pulseCity(q.y+.302,.094));
  glassArea=pane*(1.-bars)*(.74+.26*inset);
  if(kind==13.&&windowWidth>.0)glassArea=max(glassArea,.78);
  if(kind==10.||kind==14.)glassArea=0.;
  diffuseColor.rgb=wall;
  shade=(.78+.22*smoothstep(0.,8.,H))*(1.-.37*proximity*(1.-street));
}
`
const street=`
vec2 region=posCity.xz;
vec3 grit=texture2D(concreteTile,region*.57).rgb;
vec3 slabs=texture2D(walkTile,region*.331).rgb;
float variation=.65+.52*grit.r+.45*texture2D(concreteTile,region*.111).r;
vec3 pigment=diffuseColor.rgb;
float walk=0.;
float flagstones=0.;
if(kind<1.5){
  pigment*=.36+grit*1.92+slabs*.23;
  walk=.62;
  // St George narrows into a paved table between the residence and
  // the Sidney Smith forecourt. There is no striped crossing mid-block.
  float x=region.x+177.858-(region.y+136.)*.0025;
  if(abs(x)<5.823&&region.y< -99.12&&region.y> -202.94){
    float ribbon=smoothstep(.237,.302,abs(fract((region.y+135.18)/10.22)-.5));
    float edge=pulseCity(abs(x)-3.56,.044);
    pigment*=vec3(1.798,1.65,1.535)*(.93+.32*ribbon)+.53*edge;
    flagstones=1.;
    walk=.935;
  }
}else if(kind==3.||kind==4.||kind==8.){
  pigment*=.26+slabs*1.64;
  if(kind==4.){
    flagstones=1.;
    pigment*=.964+.06*step(.48,fract((region.x+region.y)*.645));
    if(abs(region.x)<9.74&&region.y>125.&&region.y<297.){
      float x=region.x+.344+(region.y-130.)*.00152;
      float gutter=pulseCity(abs(x)-3.044,.154);
      pigment*=vec3(.958,1.026,1.114)*(1.22-.45*gutter+.21*step(3.216,abs(x)));
    }
    if(region.x> -169.49&&region.x< -154.55&&region.y>164.98&&region.y<183.65) pigment*=vec3(.56,.61,.67);
  }
  walk=1.;
}else if(kind==5.){
  vec3 cover=texture2D(grassTile,region*.43).rgb;
  pigment*=vec3(.59,.42,.41)+cover*vec3(1.86,3.1,2.00)+grit*.17;
}else if(kind==6.||kind==7.){
  pigment*=.64+grit*1.18;
  if(kind==6.)pigment*=.92+.08*step(.5,fract(region.y*.111));
}
if(walk>.75&&cityRange<52.){
  // Stagger masonry joints and vary the rain absorption tile by tile.
  vec2 size=mix(vec2(1.563,1.552),vec2(.447,.307),flagstones);
  vec2 cut=region/size;
  vec2 grad=fwidth(cut);
  cut.x+=.5*mod(floor(cut.y),2.)*flagstones;
  vec2 bit=abs(fract(cut)-.5);
  vec2 gap=smoothstep(.5-.0073/size-grad*.5,.5-.0073/size+grad*.5+.001,bit);
  float coverage=1.-smoothstep(.22,1.12,max(grad.x,grad.y));
  float value=hashRoom(floor(cut));
  pigment*=1.+coverage*(.172*(value-.5)-.522*max(gap.x,gap.y));
}
float nearAO=ambientCity(region,.45);
float shade=clamp(.52+.31*nearAO+.21*street,.52,1.);
float pocket=.59*texture2D(concreteTile,region*.095).r+.41*texture2D(concreteTile,region*.312).r;
float damp=smoothstep(.112,.263,pocket)*walk;
float held=smoothstep(.191,.262,pocket+.027*grit.r)*walk;
diffuseColor.rgb=pigment*variation*(1.-.212*damp)*shade;
vec3 wetSky=citySky(bounce);
if(walk>.1&&cityRange<56.&&cityDetail>.42){
  vec2 shift=(vec2(grit.r,slabs.g)-.28)*.112;
  vec3 ray=normalize(bounce+vec3(shift.x,shift.y,-shift.x));
  wetSky=mix(wetSky,glazing(ray,N,cityRange),1.-smoothstep(23.,55.,cityRange));
}
vec3 reflection=wetSky*(.017+.043*damp+.195*held)*(.14+fresnelCity)*shade;
reflection+=vec3(.46,.388,.268)*pow(max(0.,dot(bounce,L)),32.)*(.022+.106*damp)*(1.-night);
float glassArea=walk;
`

// See Batch.quad. All four corners share an index base, even if an
// earlier arch inserted an odd number of triangles. Send a constant
// per-window tint and floor count with perspective-correct corner UVs.
const glassVertex=`
  if(surface.x>=32.){
    float modern=step(144.,surface.x);
    float code=surface.x-(32.+112.*modern);
    float corner=mod(code,4.);
    float first=float(gl_VertexID)-corner;
    float seed=fract(mod(first,937.)*.618034);
    vec2 st=vec2(float(corner==1.||corner==2.),step(2.,corner));
    metaCity=vec4(1.+13.*modern,st,2.+floor(.25*code)+.998*seed);
  }
`
// A shallow reveal and a view through to the ceiling, back and side
// walls. Intersections are calculated in facade metres, so details
// remain behind the glazing when walking past it at an angle.
const interior=`
// A shared lobby behind the whole bank of doors. Ground-level door panes
// have explicit geometry tags, including when the building is on a podium.
vec3 vestibuleView(vec2 p,vec2 size,vec2 slope,float depth,vec2 hit,
                  float top,float ground,float side,float aa,float seed){
  float x=hit.x-.5*size.x;
  // Back of the entrance hall. A low baseboard, timber panels, a wall
  // display and corridor opening remain behind the inner glass doors.
  vec3 plaster=mix(vec3(.165,.16,.141),vec3(.133,.131,.118),seed);
  float inner=1.-smoothstep(.0,.12,abs(x)-1.09);
  float jamb=1.-smoothstep(.05,.05+aa,abs(abs(x)-1.126));
  vec3 corridor=mix(vec3(.048,.058,.063),vec3(.17,.155,.12),
      .18+.82*smoothstep(.08,.74,abs(x+.44)));
  corridor*=.61+.39*smoothstep(.03,.62,hit.y);
  corridor+=vec3(.12,.112,.085)*smoothstep(1.5,2.21,hit.y);
  float beam=1.-smoothstep(.029,.031+aa,abs(fract(1.27*(x+slope.x))-.5));
  corridor*=1.-.54*beam;
  float opening=inner*(1.-smoothstep(2.2,2.24,hit.y));
  vec3 c=mix(plaster,corridor,opening);
  c=mix(c,vec3(.025,.023,.022),jamb*step(hit.y,2.27));
  c*=.95+.23*smoothstep(.4,1.6,hit.y);
  c*=.42+.58*smoothstep(.11,.11+aa,hit.y);
  float poster=insetRect(vec2(x-1.93,hit.y-1.514),vec2(.40,.566),aa);
  vec3 blue=mix(vec3(.009,.037,.103),vec3(.054,.102,.141),seed);
  c=mix(c,blue,poster);
  c+=poster*insetRect(vec2(x-1.88,hit.y-1.81),vec2(.251,.052),aa)*.31;
  c+=poster*insetRect(vec2(x-1.84,hit.y-1.56),vec2(.202,.101),aa)
     *(.06+.127*step(.46,fract(hit.y*29.)));
  c=mix(c,vec3(.093,.052,.03)*(.83+.16*fract(depth*2.3)),side);
  // Ceiling panels and downlights. The dimmer floor picks up a broader
  // version of the same light pattern and a ribbed entrance mat.
  vec2 tile=abs(fract(vec2(x*.479,(depth-.59)*.423)+.5)-.5);
  float lum=insetRect(tile,vec2(.183,.051),.012+aa*.218);
  float frame=max(tile.x,tile.y);
  vec3 lid=plaster*(.92-.33*smoothstep(.487,.493+aa*.067,frame));
  lid+=vec3(.953,.91,.82)*lum+vec3(.08)*exp(-5.6*length(tile));
  c=mix(c,lid,top);
  float seam=1.-smoothstep(.002,.012+aa,min(abs(fract(x*1.63)-.5),abs(fract(depth*1.63)-.5)));
  vec3 tileFloor=vec3(.073,.069,.065)*(1.-.245*seam)+.075*exp(-6.2*length(tile));
  float mat=insetRect(vec2(x,depth-1.12),vec2(.5*size.x+.31,1.04),aa);
  tileFloor=mix(tileFloor,vec3(.017,.022,.025)*(.92+.12*cos(depth*129.)),mat);
  c=mix(c,tileFloor,ground);
  // Interior doors stand at a different depth. Details slide against
  // the far wall as the player sidesteps past the outer bank.
  vec2 door=p+vec2(-size.x*.5,.04)+slope*2.58;
  float row=abs(fract(door.x/1.027)-.5)*1.027;
  float reveal=1.-smoothstep(.458,.471+aa,row);
  float innerDoors=smoothstep(2.55,2.62,depth);
  float solid=max(max(1.-reveal,1.-step(.168,door.y)),1.-smoothstep(.027,.039+aa,abs(door.y-2.231)));
  solid=max(solid,1.-smoothstep(.025,.026+aa,abs(door.y-1.024)));
  float handle=insetRect(vec2(row-.376,door.y-1.165),vec2(.014,.247),aa);
  c=mix(c,c*vec3(.71,.802,.854)+vec3(.013,.024,.028),innerDoors);
  c=mix(c,vec3(.034,.037,.038),innerDoors*solid);
  return c+innerDoors*handle*vec3(.277,.268,.243);
}
vec3 inRoom(vec3 eye,vec3 n,float modern,float range,vec3 paint,out vec3 transmitted){
  transmitted=vec3(0.);
  vec2 st=metaCity.yz;
  float rows=floor(metaCity.w)-1.;
  float entry=step(27.5,rows);
  rows=mix(rows,1.,entry);
  float seed=fract(metaCity.w);
  vec2 u=vec2(dFdx(st.x),dFdy(st.x)),v=vec2(dFdx(st.y),dFdy(st.y));
  vec2 right=normalize(vec2(normCity.z,-normCity.x));
  float along=dot(posCity.xz,right);
  vec2 du=vec2(dFdx(along),dFdy(along)),dv=vec2(dFdx(posCity.y),dFdy(posCity.y));
  vec2 size=abs(vec2(dot(u,du),dot(v,dv)))/max(vec2(dot(u,u),dot(v,v)),vec2(1.e-12));
  size=clamp(size,vec2(.28),vec2(200.));
  vec2 slope=-vec2(dot(eye.xz,right),eye.y)/max(.148,dot(eye,n));
  vec2 edge=(.5-abs(st-.5))*size;
  vec2 px=max(abs(du)+abs(dv),vec2(.001));
  float pixel=max(px.x,px.y);
  float fade=(1.-smoothstep(33.,91.,range))*(1.-smoothstep(.054,.312,pixel));
  float inner=smoothstep(.0,.082+pixel,min(edge.x,edge.y));
  // Distance to the lining behind the exterior frame, including the top
  // reveal's contact shadow. Narrow return faces use plain glass.
  float rim=.45+.55*inner;
  float skyGap=(1.-st.y)*size.y;
  rim*=.61+.39*smoothstep(.018,.18+pixel,skyGap);
  vec2 modules=vec2(mix(max(1.,floor(size.x/5.62+.44)),1.,entry),rows);
  vec2 id=floor(st*modules);
  float room=hashRoom(id+vec2(seed*118.4,seed*57.9));
  vec3 body=paint*(.47+.62*room);
  float lobby=max(entry,1.-smoothstep(2.72,4.81,posCity.y));
  vec3 light=roomLighting(room,lobby);
  light=mix(light,mix(vec3(1.18,1.12,1.04),vec3(3.46,2.26,1.36),night),entry);
  transmitted=(body*.372+vec3(.023,.026,.035))*light;
  if(fade<.01||abs(n.y)>.01)return body;
  vec2 width=size/modules;
  vec2 p=fract(st*modules)*width;
  float ceiling=mix(mix(.33,.15,modern),.72,entry);
  // Ray-box exit, with a small lip above the window and walls outside
  // each reveal. The lighting does not float on the glass plane.
  float sideSpace=mix(.37,2.34,entry);
  vec2 span=mix(p+vec2(sideSpace,mix(.42,.05,entry)),width-p+vec2(sideSpace,ceiling),step(vec2(0.),slope));
  vec2 depth=span/max(abs(slope),vec2(.001));
  float back=mix(2.71+room*2.91,6.29,entry);
  float d=min(min(depth.x,depth.y),back);
  vec2 inside=p+d*slope;
  float top=step(depth.y,depth.x)*step(depth.y,back)*step(.0,slope.y);
  float floorHit=step(depth.y,depth.x)*step(depth.y,back)*step(slope.y,.0);
  float side=step(depth.x,depth.y)*step(depth.x,back);
  float occlusion=.26+.74*smoothstep(.07,.86,d);
  vec3 colour=mix(vec3(.021,.024,.027),vec3(.106,.084,.056),room*room);
  colour*=.65+.44*top-.46*floorHit-.29*side;
  // A few light fittings on the ceiling. Rooms without them stay cool.
  if(cityDetail>.4&&top>.5&&room+entry>.48){
    vec2 tile=fract(vec2(inside.x-.5*width.x,d-1.56)/vec2(2.39,2.47)+.5)-.5;
    float light=1.-smoothstep(.0,.026+pixel,max(abs(tile.x)-.187,abs(tile.y)-.052));
    colour+=vec3(.424,.38,.294)*light*smoothstep(.46,1.,d);
    colour*=.82+.18*smoothstep(.005,.026,min(.5-abs(tile.x),.5-abs(tile.y)));
  }
  vec3 deep=(body*.247+colour*1.236)*occlusion;
  if(entry>.5){
    deep=vestibuleView(p,width,slope,d,inside,top,floorHit,side,max(.008,pixel*.62),room)*occlusion;
  }
  else if(pixel<.155&&range<47.&&width.x>.39&&width.y>.39){
    float door=step(posCity.y-p.y,.496)*step(width.x,1.87);
    float sill=clamp(posCity.y-p.y,0.,.779);
    vec2 innerPoint=p+vec2(.162,sill);
    float furniture=(1.-smoothstep(29.,47.,range))*(1.-smoothstep(.19,1.,abs(n.y)));
    deep=mix(deep,studyView(deep,innerPoint,slope,d,room,max(.008,pixel*.56),door),furniture);
  }
  // Roller shades belong to the sash, even when several sashes share
  // one survey wall. Keep the entrance glass unobstructed.
  float blind=(1.-entry)*step(.57,room)*smoothstep(1.6,2.59,posCity.y-p.y);
  if(blind>.01){
    vec2 q=p+slope*.143;
    float start=width.y*(.312+.516*fract(room*27.57));
    float shade=smoothstep(start-.014-pixel,start+.014+pixel,q.y);
    float slat=cos(q.y*123.)*(1.-smoothstep(.012,.048,pixel));
    vec3 linen=mix(vec3(.232,.198,.159),vec3(.166,.172,.179),modern);
    deep=mix(deep,linen*(.74+.19*seed+.081*slat),shade*blind);
  }
  transmitted=mix(transmitted,deep*light*rim,fade);
  return mix(body,deep,fade)*mix(1.,rim,fade);
}
`
const trim=`
vec2 uv=abs(N.y)>.52?posCity.xz:vec2(abs(N.z)>.52?posCity.x:posCity.z,posCity.y);
vec3 basePaint=diffuseColor.rgb;
vec3 mineral=texture2D(concreteTile,uv*.4).rgb;
float shade=.586+.193*street+.236*smoothstep(.0,5.1,posCity.y);
float glassArea=0.;
vec3 reflection=vec3(0.);
diffuseColor.rgb=basePaint*(.83+.67*mineral);
if(kind==1.||kind==14.){
  float modern=step(13.5,kind);
  float top=smoothstep(-.061,.237,bounce.y);
  float edge=pow(max(0.,1.-clamp(dot(N,E),0.,1.)),1.75);
  float variation=metaCity.w>=2.?fract(metaCity.w):.5;
  float ratio=mix(.052+.055*top,.042+.089*top,modern)+.454*edge;
  diffuseColor.rgb=basePaint*.793;
  vec3 transmitted=vec3(0.);
  if(metaCity.w>=2.)diffuseColor.rgb=inRoom(E,N,modern,cityRange,basePaint,transmitted)*.19;
  else transmitted=basePaint*.182*roomLighting(hashRoom(floor(posCity.xy*.185+posCity.zy*.165)),0.);
  glassArea=1.;
  vec3 tint=mix(vec3(.799,.894,.986),vec3(.642,.863,1.),modern);
  reflection=glazing(bounce,N,cityRange)*tint*ratio*(.811+.308*variation);
  reflection+=vec3(.94,.783,.562)*pow(max(0.,dot(bounce,L)),131.)*(.727-.713*night);
  reflection+=transmitted*(1.-.76*edge);
}
if(kind==2.)diffuseColor.rgb=basePaint*(.19+texture2D(campusStone,uv*.321).rgb*1.55);
if(kind==3.)diffuseColor.rgb=basePaint*(.34+texture2D(brickTile,uv*.536).rgb*1.98);
if(kind==4.)diffuseColor.rgb=basePaint*(.42+texture2D(slateTile,uv*.344).rgb*2.63);
if(kind==5.)diffuseColor.rgb=basePaint*(.53+mineral*2.12);
if(kind==6.){glassArea=1.;reflection=basePaint*.65;}
if(kind==7.)diffuseColor.rgb=buffBrick(basePaint,uv);
if(kind==8.)diffuseColor.rgb=patina(basePaint,uv);
if(kind==18.)diffuseColor.rgb=glazedBlocks(basePaint,uv);

#ifdef QUAD_JETS
if(kind==19.) {
  // Small quadrangle reflecting pools. Read the existing environment
  // field at the perturbed normal, with no second camera pass.
  vec2 drift=vec2(rainClock*.021,rainClock*.046);
  vec2 phase=texture2D(concreteTile,uv*.293+drift).rg;
  phase-=texture2D(concreteTile,uv.yx*.253-drift).gr;
  vec3 ripple=normalize(N+vec3(phase.x,0.,phase.y)*.172);
  vec3 ray=reflect(-E,ripple);
  float d=length(vec2(mod(uv.x+84.025,3.806)-1.903,uv.y+360.768));
  if(posCity.x>-40.)d=length(vec2(mod(uv.x+24.4675,6.451)-3.2255,uv.y+381.297));
  float push=sin(d*42.-7.*rainClock)*(1.-smoothstep(.22,1.141,d));
  reflection=glazing(ray,ripple,cityRange)*vec3(.66,.75,.76)*(.125+.429*fresnelCity)+.012*push;
  reflection+=vec3(1.,.92,.81)*pow(max(0.,dot(ray,L)),121.);
  diffuseColor.rgb=basePaint*.764;
  glassArea=1.;
}
if(kind==20.) {
  // Water issuing from the three low jets.
  vec2 flow=floor(posCity.xz*137.);
  float t=rainClock*3.377+hashRoom(flow)*7.821;
  float h=posCity.y;
  float sheet=sin(108.*h+11.*t);
  float sparkle=sin(171.*h-4.*t+19.*posCity.x);
  if(h<.52&&sheet>.36)discard;
  diffuseColor.rgb=basePaint*(.421+.224*sparkle);
  reflection=vec3(.41,.46,.49)*(.63+.41*sparkle);
  glassArea=1.;
}
#endif
if(kind==10.){
   diffuseColor.rgb=basePaint*(.86+mineral*.69-.36*pulseCity(fract(uv.x*8.)-.5,.022));
}
if(kind==12.) {
   vec2 diamond=vec2(uv.x*.79+uv.y*.481,uv.x*.79-uv.y*.481)*9.;
   float line=max(pulseCity(fract(diamond.x)-.5,.042),pulseCity(fract(diamond.y)-.5,.042));
   diffuseColor.rgb=basePaint*(.7+.137*hashRoom(floor(diamond))+.407*line);
   glassArea=1.-line;
   reflection=glazing(bounce,N,cityRange)*vec3(.736,.832,.91)*(.128+.274*fresnelCity);
}
if(kind==17.)diffuseColor.rgb=basePaint*(.28+texture2D(campusStone,uv*.306).rgb*1.57);
if(kind==15.)diffuseColor.rgb=floatCast(basePaint,uv);
if(kind==16.){
  // Fade the ribs to their pixel-average coverage at grazing angles.
  float freq=uv.x*8.8;
  float rib=mix(.392,pulseCity(fract(freq)-.5,.196),1.-smoothstep(.235,.726,fwidth(freq)));
  float joint=pulseCity(fract(uv.y*.262)-.5,.016);
  diffuseColor.rgb=basePaint*(.74+mineral*1.43-.34*rib+.41*joint);
}
if(kind==13.){
  // Engraving density, without substituting made-up names.
  vec2 cell=uv*vec2(42.,19.);
  float ink=pulseCity(fract(cell.y)-.5,.29)*pulseCity(fract(cell.x)-.5,.363);
  float gap=step(.16,hashRoom(floor(cell)))*step(.064,fract(uv.x*1.51));
  diffuseColor.rgb=basePaint*(.833+mineral-.263*ink*gap);
}
if(kind==11.){
  vec2 ca=uv/vec2(.366,.18);
  vec2 gradient=fwidth(ca);
  ca.x+=mod(floor(ca.y),2.)*.5;
  vec2 edge=vec2(.5)-abs(fract(ca)-.5);
  vec2 line=1.-smoothstep(vec2(.016,.029)-gradient*.45,vec2(.016,.029)+gradient*.45+.001,edge);
  float wear=texture2D(concreteTile,uv*.68).r;
  diffuseColor.rgb=basePaint*(.371+wear*2.23+.247*hashRoom(floor(ca))-.371*max(line.x,line.y)*(1.-smoothstep(.339,.85,gradient.y)));
}
if(kind==9.){
  float fleck=texture2D(grassTile,uv*1.26).g;
  float leaf=texture2D(grassTile,uv.yx*.82).g;
  diffuseColor.rgb=basePaint*(.043+2.12*fleck+1.48*leaf)*(.68+.41*smoothstep(.3,1.4,posCity.y));
}
`

function surface(mode,cover,detail,clock){
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,shadowSide:T.DoubleSide,vertexColors:true})
  if(mode==='pool')mat.defines={...mat.defines,QUAD_JETS:1}
  const walls=mode==='blocks' 
  mat.customProgramCacheKey=()=>'city-'+mode
  mat.onBeforeCompile=(shader)=>{
    shader.uniforms.cityDetail=detail
    shader.uniforms.rainClock=clock
    shader.uniforms.cityRegion={value:cover.userData.region}
    for(const [name,value] of Object.entries({
      cloudCover:cover,campusStone:tex.masonry,brickTile:tex.brick,concreteTile:tex.rough,slateTile:tex.slate,
      walkTile:tex.pave,grassTile:tex.turf,panorama:tex.skyURL
    }))shader.uniforms[name]={value}
    shader.vertexShader=`
      varying vec3 posCity;
      varying vec3 normCity;
      varying vec4 metaCity;
      attribute vec4 surface;
      ${walls?'attribute float station; varying float vStation;':''}
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      posCity=(modelMatrix*vec4(position,1.)).xyz;
      normCity=normal;
      #ifdef USE_INSTANCING
        posCity=(instanceMatrix*vec4(position,1.)).xyz;
        normCity=mat3(instanceMatrix)*normal;
      #endif
      metaCity=surface;
      ${mode==='trim'||mode==='pool'?glassVertex:''}
      ${walls?'vStation=station;':''}
    `)
    shader.fragmentShader=common+(mode==='street'?'':studyRooms)+((mode==='trim'||mode==='pool')?interior:'')+(walls?'varying float vStation;\n':'')+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+init+(walls?building:mode==='street'?street:trim))
      .replace('#include <opaque_fragment>',`
        outgoingLight=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse*shade;
        outgoingLight+=glassArea*reflection;
        if(night>.5){
          outgoingLight+=localLight(posCity,N)*diffuseColor.rgb*(1.-.73*glassArea);
          ${mode==='street'?'outgoingLight+=afterRain(posCity,E,grit.r*2.73,.152*damp+.746*held)*walk;':''}
        }
        #include <opaque_fragment>
      `)
    nightUniforms(shader,true)
    if(mode==='street')receiveStudents(shader,'posCity.xz')
  }
  return mat
}

export function finishes(field,mobile,region=[784.5,1232.5,1792,2432]){
  const cover=occlusion(field,region),detail={value:mobile?0:1}
  const clock={value:0}
  const create=key=>surface(key,cover,detail,clock)
  return {blocks:create('blocks'),street:create('street'),trim:create('trim'),pool:create('pool'),detail,clock,cover}
}

