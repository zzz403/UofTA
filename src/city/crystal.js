import { frame } from './geometry.js'
import { glassEntry,panel } from './curtain.js'

// Distances to the oblique glazing bands on the facets of the Michael
// Lee-Chin Crystal. A screen-space filter keeps the narrow standing seams
// readable from opposite Bloor without turning into moving moiré lines.
export const crystalFinish=`
  float X=posCity.x,Z=posCity.z;


  float slope=N.x*sign(N.z);
  bool north=abs(N.z)>.676;
  bool east=slope>.13;
  bool westFace=!north&&abs(N.x)>.566;
  vec2 panelUV;
  float cut=100.;
  float accent=100.;
  if(north&&east){
    float u=X-230.;
    panelUV=vec2(u*.816+H*.598,H*.816-u*.598);
    cut=min(abs((H-.703*u-.817)*.811)-2.638,abs((u+.539*H-14.16)*.879)-.322);
    accent=min(abs(u+.519*H-10.12)-.163,abs(H+.868*u-26.724)-.241);
  }else if(north){
    float u=X-191.35;
    panelUV=vec2(.838*u-.546*H,.546*u+.838*H);
    float panes=abs((u+.729*H-18.701)*.79)-mix(2.788,.259,smoothstep(3.9,11.213,H));
    cut=min(panes,abs(H-.522*u-1.808)-.48);
    cut=min(cut,abs(u-24.681)-.427);
    accent=min(abs(u+.704*H-21.018)-.152,abs(H-.053*u-17.284)-.214);
  }else if(westFace){
    float u=-(Z+688.42);
    panelUV=vec2(.882*u+.472*H,.882*H-.472*u);
    cut=min(abs((H-.666*u-9.298)*.853)-2.866,abs(u+.393*H-3.672)-.231);
    accent=min(abs(u+.373*H-7.16)-.183,abs(H+.622*u-17.323)-.221);
  }else{
    panelUV=vec2(X*.784-Z*.621,Z*.784+X*.621);
    cut=min(abs(X+Z*.428+58.53)-.369,abs(X-Z*.671-667.)-.281);
  }
  if(kind==26.){cut=-6.;accent=100.;}
  float aa=max(.013,.59*fwidth(cut));
  float pane=1.-smoothstep(-aa,aa,cut);
  float rim=1.-smoothstep(.11-aa,.11+aa,min(abs(cut),accent));
  vec2 metal=panelUV*vec2(2.498,.247);
  vec2 w=fwidth(metal);
  float rib=pulseCity(fract(metal.x)-.5,.035)*(1.-smoothstep(.17,.99,w.x));
  float join=pulseCity(fract(metal.y)-.5,.004);
  float grade=hashRoom(floor(metal));
  vec3 sky=citySky(bounce);
  float polish=.882+.112*grade-.386*rib-.174*join;
  vec3 nickel=vec3(.596,.647,.675)*polish;
  vec2 glassUV=panelUV/vec2(1.579,1.418);
  if(kind==26.)glassUV=vec2((X-225.)*.812,(H-.288)*.586);
  float mullion=max(pulseCity(fract(glassUV.x)-.5,.022),pulseCity(fract(glassUV.y)-.5,.023));
  float glazingArea=pane*(1.-mullion)*(1.-rim);
  vec3 glass=vec3(.061,.12,.168)*(.76+.283*hashRoom(floor(glassUV)));
  vec3 graphite=vec3(.031,.046,.065);
  vec3 cloud=sky*(.122+.134*fresnelCity);
  if(glazingArea>.02)cloud=mix(cloud,glazing(bounce,N,cityRange)*(.208+.383*fresnelCity),glazingArea);
  diffuseColor.rgb=mix(mix(nickel,glass,pane),graphite,max(rim,mullion*pane));
  shade=.75+.25*smoothstep(.1,11.,H);
  glassArea=(1.-.919*max(rim,mullion*pane));
  reflection=cloud+vec3(1.,.859,.687)*pow(max(0.,dot(bounce,L)),64.)*.671;
`

// Bloor entrance as viewed from the forecourt, before the ongoing
// OpenROM works. Bronze mullions and the inner vestibule follow the
// diagonal bearing of the recessed central plane, not the city grid.
export function crystal(b,labels){
  const f=frame(b,225.274,-687.469,-2.5962)
  const graphite=0x232a31,aluminium=0x86939c
  const dark=0x343d41
  f.box(0,1.588,.107,9.105,3.166,.415,graphite)
  for(let s of [-1,1]){
    glassEntry(f,s*1.624,.049,.346,3.069,2,{h:2.468,frame:dark})
    panel(f,s*3.849,1.421,.376,1.041,2.654,0x314450,14)
    for(let j=0;j<2;j++)f.box(s*(3.219+j*1.207),1.54,.392,.136,3.117,.213,aluminium)
  }
  f.box(0,2.968,.428,9.129,.627,.312,graphite)
  labels.add(f,0,2.997,.614,5.106,.461,'ROYAL ONTARIO MUSEUM','street')
  f.box(0,3.365,1.084,9.875,.256,2.484,0x4b565a)
  for(let j=-3;j<=3;j++){
    f.box(1.528*j,3.198,1.078,.083,.119,2.458,aluminium)
    f.box(1.524*j,3.217,1.746,.128,.066,.132,0xffefb9,6)
  }
  f.box(0,3.399,2.267,9.919,.127,.178,aluminium)
  f.box(0,.05,.854,9.421,.064,2.193,0x8e877e,11)
  for(const s of [-1,1]){
    f.box(s*4.752,2.553,.254,.255,5.084,.481,dark)
    f.box(s*4.752,4.677,.521,.522,.874,.193,0xab2935)
    f.line([s*4.756,4.626,.37],[s*4.756,3.476,2.278],.042,aluminium)
  }
}

