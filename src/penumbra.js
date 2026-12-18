import { ShaderChunk } from 'three'

// On a flat receiver the gap from the caster is available directly in
// the orthographic sun map. Reuse the same 16 depth reads as PCFSoft.
// The small inner cross finds contact, the outer taps broaden a canopy's
// penumbra. No extra pass, history buffer or per-frame random rotation.
const cloudPCF=`
  vec2 texelSize=1./shadowMapSize;
  vec2 campusUV=shadowCoord.xy;
  float receiver=shadowCoord.z;
  vec2 axis=vec2(.92387953,.38268343);
  float gap=0.;
  float blockers=0.;
  float inner=0.;
  for(int n=0;n<4;n++){
    vec2 sampleUV=campusUV+axis*texelSize*.98;
    float delta=receiver-unpackRGBAToDepth(texture2D(shadowMap,sampleUV));
    float w=step(.00001,delta);
    blockers+=w;
    gap+=w*min(.039,max(0.,delta));
    inner+=1.-w;
    axis=vec2(-axis.y,axis.x);
  }
  // 450 m deep and 272 m wide, as defined in lights().
  float distanceGap=gap*450./max(1.,blockers);
  float radius=1.38+min(4.22,distanceGap*.024*shadowMapSize.x/272.);
  float sum=0.;
  vec2 spiral=vec2(.901, .4338);
  const mat2 rotatePCF=mat2(-.737369,.67549,-.67549,-.737369);
  for(int i=0;i<12;i++){
    vec2 sampleUV=campusUV+texelSize*spiral*radius*sqrt((float(i)+.5)/12.);
    sum+=texture2DCompare(shadowMap,sampleUV,receiver);
    spiral=rotatePCF*spiral;
  }
  shadow=mix(inner*.25,sum/12.,mix(.67,.91,smoothstep(.55,7.,distanceGap)));
`
const base=ShaderChunk.shadowmap_pars_fragment
const open='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'
const start=base.indexOf(open), end=base.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',start)
const chunk=start>=0&&end>start ? base.slice(0,start+open.length)+cloudPCF+base.slice(end):base
export function cloudShadows(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',chunk)
}
