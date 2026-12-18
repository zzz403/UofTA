// Three independent depths behind a pane. Evaluate the intersection in
// local metres, so a desk moves past the door behind it when walking along
// a glass wall. The silhouette and ceiling lighting share the same room seed.
export const studyRooms=`
float insetRect(vec2 p,vec2 halfSize,float aa){
  vec2 d=abs(p)-halfSize;
  return 1.-smoothstep(-aa,aa,max(d.x,d.y));
}
vec3 roomLighting(float seed,float entrance) {
  float on=step(.559-.21*entrance,fract(seed*7.733+.26));
  float dim=.013+.014*seed;
  vec3 glow=mix(vec3(.992,.574,.249),vec3(.831,.901,.956),step(.764,fract(seed*71.1+.79)));
  return mix(vec3(.94,1.,1.04)+.26*on*glow,vec3(dim,dim*1.41,dim*2.21)+glow*on*(1.28+2.57*seed),night);
}
vec3 studyView(vec3 back,vec2 p,vec2 slope,float hit,float room,float aa,float hall) {
  // Door, transom and a lit hallway across the room.
  vec2 r=p+slope*2.46;
  float bay=fract(room*13.467);
  float doorX=mod(r.x+bay*3.7,4.26)-2.13;
  float inDoor=insetRect(vec2(doorX,r.y-1.163),vec2(1.027,1.182),aa);
  float glass=insetRect(vec2(doorX,r.y-1.37),vec2(.942,.827),aa);
  float mullion=insetRect(vec2(doorX,r.y-1.165),vec2(.035,1.18),aa);
  vec3 wall=mix(vec3(.057,.044,.035),vec3(.168,.177,.171),hall);
  vec3 annex=mix(vec3(.08,.113,.137),vec3(.296,.256,.175),bay);
  float lintel=step(2.014,r.y)*(1.-step(2.071,r.y));
  float farther=fract((p.x+slope.x*3.28+.07)*.69);
  annex*=.64+.6*smoothstep(.03,.152,farther)*(.54+.49*smoothstep(.03,.29,r.y));
  annex+=vec3(.117,.105,.079)*smoothstep(1.61,2.27,r.y);
  wall=mix(wall,annex,glass*(1.-mullion)*(1.-lintel));
  back=mix(back,wall,inDoor*smoothstep(2.43,2.5,hit));
  // Bookshelves at the back, with solid shelves and lines of spines.
  vec2 shelfPt=p+slope*1.964;
  vec2 bookshelf=vec2(mod(shelfPt.x+bay*2.,3.46)-1.73,shelfPt.y-1.02);
  float shelf=insetRect(bookshelf,vec2(.944,.99),aa)*step(.527,bay)*(1.-hall);
  float spine=fract(floor(shelfPt.x*14.9)*.4167+room*54.497);
  float shelfY=fract(shelfPt.y*2.574);
  vec3 volume=mix(vec3(.016,.038,.043),vec3(.137,.058,.026),spine);
  volume+=.06*step(.761,spine);
  volume*=.73+.85*smoothstep(.12,.29,fract(shelfPt.x*14.9));
  volume=mix(volume,vec3(.019,.016,.014),smoothstep(.68+.22*spine,.89+.11*spine,shelfY));
  volume=mix(volume,vec3(.14,.102,.063),1.-smoothstep(.06,.084,shelfY));
  back=mix(back,volume,shelf*smoothstep(1.92,2.,hit));
  // Study table, small screen and an independent chair one row nearer.
  vec2 deskPt=p+slope*1.224;
  float centre=mod(deskPt.x+room*7.13,2.41)-1.205;
  float desktop=insetRect(vec2(centre,deskPt.y-.741),vec2(.973,.052),aa);
  float leg=insetRect(vec2(abs(centre)-.884,deskPt.y-.363),vec2(.029,.362),aa);
  vec2 screen=vec2(centre-.176,deskPt.y-1.062);
  float monitor=insetRect(screen,vec2(.292,.178),aa);
  float lcd=insetRect(screen,vec2(.266,.152),aa);
  float stand=insetRect(vec2(centre-.176,deskPt.y-.86),vec2(.034,.107),aa);
  float desk=step(.11,bay)*(1.-hall)*smoothstep(1.196,1.25,hit);
  vec3 wood=mix(vec3(.147,.086,.043),vec3(.22,.19,.147),room);
  back=mix(back,wood,desktop*desk);
  back=mix(back,vec3(.014,.019,.023),max(leg,max(stand,monitor)*step(.26,room))*desk);
  back+=lcd*desk*step(.37,room)*vec3(.028,.055,.089);
  vec2 chairPt=p+slope*.848;
  float seatX=mod(chairPt.x+room*7.13-.063,2.41)-1.205;
  float chair=insetRect(vec2(seatX,chairPt.y-.742),vec2(.211,.243),aa);
  chair=max(chair,insetRect(vec2(seatX,chairPt.y-.489),vec2(.246,.04),aa));
  chair=max(chair,insetRect(vec2(abs(seatX)-.176,chairPt.y-.245),vec2(.023,.24),aa));
  return mix(back,mix(vec3(.061,.025,.018),vec3(.021,.037,.053),bay),chair*desk);
}
`

