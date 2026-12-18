// Water on masonry is a broken film over rough stone. Only connected
// hollows carry a coherent reflection. Neither layer alters the map of
// gameplay puddles in the grass. All positions and distances are in metres.
export const pavingSurface = (steps) => `
  vec2 stonePos = wPos.xz;
  vec2 cell = vMapUv * 7.;
  vec2 footprint = max(fwidth(cell),vec2(.0003));
  vec2 marginUV = min(fract(cell),1.-fract(cell));
  vec2 jointAA = 1.-smoothstep(vec2(.009)-footprint*.5,vec2(.009)+footprint*.5,marginUV);
  vec2 lipAA = 1.-smoothstep(vec2(.024)-footprint*.55,vec2(.024)+footprint*.55,marginUV);
  float focus = 1.-smoothstep(.075,.46,max(footprint.x,footprint.y));
  float joint = max(jointAA.x,jointAA.y)*focus;
  float lip = max(lipAA.x,lipAA.y)*focus;
  float tint = textureLod(fieldNoise,(floor(cell)+.5)/256.,0.).r-.5;
  float wide = turfNoise(stonePos*.309+vec2(16.91,14.7));
  float worn = turfNoise(stonePos*.764+vec2(11.28,7.12));
  float coarse = turfNoise(stonePos*2.37+vec2(.71,.283));
  float pepper = turfNoise(stonePos*9.7+vec2(5.5,3.6));
  float salt = turfNoise(stonePos*69.31);
  // Drying is uneven even along the same run of slabs. Water beads
  // along the saw cuts and extends into the low portions of the apron.
  vec2 hall = abs(stonePos-vec2(-53.38,97.9));
  vec2 apron = vec2(hall.x-hall.y,hall.x+hall.y)*.70710678;
  float byHall = 1.-smoothstep(15.,24.,abs(apron.x));
  float shelter = byHall*(1.-smoothstep(24.86,27.42,apron.y));
  float drying = 1.-smoothstep(20.,29.1,length(hall));
  float chStep = (1.-smoothstep(10.04,10.66,abs(apron.x)))*exp(-max(0.,apron.y-25.72)*4.8)*step(25.54,apron.y);
  float relief = .428*wide+.289*worn+.178*coarse+.077*pepper+.028*salt;
  float sink = relief-tint*.048*focus-.11*drying-.065*shelter;
  // Shallow drainage troughs along the portico and at the turn of the walk.
  // A wide crown separates them so the columns break up in the reflection.
  vec2 drain = apron + vec2((wide-.5)*.89+(.5-worn)*.52,(coarse-.5)*.43+(worn-.5)*.74+(.5-salt)*.071);
  float bank=abs(drain.y-27.34+.28*(wide-.5))*.84;
  float swale=abs(drain.y-30.25-.132*drain.x)*1.02;
  float rill=(1.-smoothstep(.03,1.21,bank))*(1.-smoothstep(9.,14.,abs(drain.x-1.5)));
  float low=(1.-smoothstep(.02,1.14,swale))*(1.-smoothstep(2.9,5.15,abs(drain.x-13.22)));
  float spill=max(.224*rill,.254*low);
  sink+=spill;
  float hollow = ${steps ? '0.' : 'smoothstep(.587,.644,sink+.013*lip)'};
  float damp = smoothstep(.25,.635,relief+spill+.052*lip-.1*shelter-.107*drying);
  // The light and dark aggregate flecks share the measured normal and
  // roughness maps. Avoid raising the contrast of sub-pixel grout.
  float granules = clamp(.89+.22*salt+.045*(pepper-.5),.87,1.13);
  float pores = 1.-.61*joint+.123*(lip-joint);
  vec3 variation = mix(vec3(.97,.993,1.018),vec3(1.045,1.016,.98),wide);
  float ash = dot(diffuseColor.rgb,vec3(.281,.627,.092));
  diffuseColor.rgb=mix(diffuseColor.rgb,ash*vec3(.995,.99,1.),.418);
  diffuseColor.rgb*=variation*(1.+.149*tint*focus)*granules*mix(pores,1.,hollow*.72);
  diffuseColor.rgb*=mix(1.054,.701,damp)*(1.-.19*hollow);
  roughnessFactor = clamp(roughnessFactor*(1.-.195*damp)-.14*hollow+.073*joint,.454,.98);
`
export const rainOnStone = (steps) => `
  float groundShade=ambientField(at);
  float sky = clamp(.28+.72*groundShade-.27*shelter,.19,1.);
  outgoingLight-=reflectedLight.directSpecular*(.535-.178*hollow);
  // A broad lobe from the moist aggregate, plus a much sharper view in
  // shallow pools. A grazing view still retains diffuse stone between pools.
  float film = (.014+.069*damp+.132*fresnel*(.28+.72*damp))*(1.-.63*joint);
  float pool = (.279+.602*fresnel)*(.945+.085*pepper);
  coverage = mix(film*sky,pool*(.63+.37*sky),hollow);
  blur = mix(3.45-.78*damp,.36+.54*(1.-damp),hollow);
  dv = (grainA-grainB)*mix(.153,.015,hollow);
  dv += (vec2(coarse,pepper)-.5)*(.0032-.0028*hollow);
  sharp = mix(.14+.12*damp,.82,hollow);
  outgoingLight*=vec3(.96,.998,1.016)*(.5+.535*groundShade)*(1.-.48*chStep);
  ${steps ? `
    float top=step(.98,abs(normalize(cross(dFdx(wPos),dFdy(wPos))).y));
    coverage*=top*.47;
    outgoingLight*=mix(.73,1.,top);
  ` : ''}
`

