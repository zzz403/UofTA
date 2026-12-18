// City of Toronto 3D Massing. Each edge of each footprint gets a continuous
// window grid in metres. Group the geometry by district, not by storey.
import mass from './mass.json'
import { T, scene } from './kit.js'

const vertexShader = `
attribute vec3 facade;
attribute vec2 layoutData;
varying vec3 tint,wp,wn,uvBuilding;
varying vec2 styleHeight;
void main(){
  wp=position;
  wn=normal;
  tint=color;
  uvBuilding=facade;
  styleHeight=layoutData;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`
const fragmentShader = `
 varying vec3 tint,wp,wn,uvBuilding;
 varying vec2 styleHeight;
 float rnd(vec2 q){
   vec3 p=fract(vec3(q.xyx)*vec3(.1031,.11369,.13787));
   p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);
 }
 // Integrate a periodic rectangular pulse over a pixel. This keeps the
 // mullions and balcony bands stable when viewed from across the lawn.
 float pulse(float p,float w){
   float d=max(fwidth(p),.0001);
   float a=p-.5*d,b=p+.5*d;
   return clamp(((floor(b)-floor(a))*w+min(fract(b),w)-min(fract(a),w))/d,0.,1.);
 }
 void main(){
  vec3 N=normalize(wn);
  vec3 V=normalize(cameraPosition-wp);
  float haze=1.-exp(-.000394*max(0.,length(cameraPosition-wp)-105.));
  float type=styleHeight.x;
  float height=styleHeight.y;
  float steel=step(1.5,type),terrace=step(2.5,type);
  vec2 at=uvBuilding.xy;
  float id=uvBuilding.z;
  float cell=rnd(floor(at)+id);
  float band=rnd(vec2(floor(at.y),id));
  vec3 sun=normalize(vec3(-243.,94.,83.));
  float lit=max(0.,dot(N,sun));
  vec3 R=reflect(-V,N);
  vec3 ambient=vec3(.48,.53,.65)+lit*vec3(.63,.50,.34);
  float side=clamp(.3+.64*wp.y/height,.19,1.);
  vec3 wall=tint*ambient;
  float u=pulse(at.x+.94,mix(.66,.945,steel));
  float v=pulse(at.y+.77,mix(.57,.78,steel));
  float smoothness=1.-smoothstep(.49,1.49,max(fwidth(at.x),fwidth(at.y)));
  float mullion=pulse(at.x,.033)*steel;
  vec3 glass=mix(vec3(.042,.071,.093),vec3(.079,.158,.22),steel);
  float streak=sin(19.*R.x+4.*R.z+sin(R.y*36.));
  glass*=mix(.92,.54*cell+.43*band+.43,smoothness)*(.88+streak*.148+.32*side);
  glass+=vec3(.18,.255,.33)*(.6*pow(1.-max(dot(V,N),.0),3.)+.08);
  glass+=vec3(.87,.61,.32)*pow(max(0.,dot(R,sun)),72.);
  glass=mix(glass,vec3(.64,.49,.284),smoothstep(.964,.988,cell)*smoothness*.42);
  float blind=step(.76,cell)*pulse(at.y+.43,.275);
  glass=mix(glass,tint*.75,blind*.52*smoothness);
  vec3 col=mix(wall,glass,u*v);
  col=mix(col,wall*1.13,mullion);
  float line=pulse(at.y+.01,.072);
  float rib=pulse(at.x/3.,.052);
  col*=1.-.25*line-.12*steel*rib;
  vec3 rail=mix(tint*.64,vec3(.29,.34,.36),.58);
  col=mix(col,rail*(.52+.65*lit),terrace*pulse(at.y+.89,.232));
  col=mix(col,wall*1.26,terrace*line);
  col*=.78+.22*side;
  float top=height-wp.y;
  col=mix(col,wall*.38,1.-smoothstep(.08,.29,top));
  if(N.y>.9)col=tint*.63;
  if(type<-.5)col=wall*(.57+.21*pulse(wp.y*2.7,.56));
  vec3 air=mix(vec3(.36,.457,.59),vec3(.73,.62,.49),pow(max(.0,dot(sun,-V)),6.));
  gl_FragColor=vec4(mix(col,air,haze),1.);
  #include <colorspace_fragment>
 }`
export function district() {
  const zones = new Map(),
    skyline = new T.ShaderMaterial({ vertexColors: true, vertexShader, fragmentShader, side: T.DoubleSide })
  const palette = [
    0x99877c, 0xa49280, 0xbbaf99, 0xb4b2ac, 0x929fa9, 0xaab4bc, 0x8799a7, 0x778893, 0xa6b2bd, 0x6b7b89,
    0x8096a3, 0x718b93,
  ]
  let count = 0
  for (const [x, z, h, ring] of mass) {
    if ((Math.abs(x) < 152 && z > -189 && z < 165) || h < 4 || (Math.abs(x) < 65 && Math.abs(z - 2230) < 80))
      continue
    const dist = Math.hypot(x, z),
      id = ++count,
      seed = ((Math.imul(id, 1597334677) >>> 0) % 10007) / 10007
    const key = [Math.floor(x / 340), Math.floor(z / 340)].join()
    if (!zones.has(key))
      zones.set(key, { position: [], normal: [], color: [], facade: [], layoutData: [], index: [] })
    const arr = zones.get(key)
    arr.footprints ||= []
    arr.footprints.push([x, z, arr.index.length])
    const type = h < 29 ? 0 : h < 58 ? 1 + Math.floor(seed * 1.99) : seed < 0.38 ? 3 : 2
    const color = new T.Color(palette[Math.floor(seed * 5) + (type === 0 ? 0 : type === 1 ? 2 : 6)])
    const floor = type === 0 ? 3.59 : type === 3 ? 2.99 : 3.38
    const drop = Math.max(0, z - 280) * 0.014
    function shell(poly, low, high, style, tint) {
      let n = poly.length
      const coords = poly.map(([a, b]) => new T.Vector2(a, b))
      const winding = T.ShapeUtils.isClockWise(coords) ? -1 : 1
      function push(a, y, b, nx, nz, u, v, roof = false) {
        arr.position.push(a, y, b)
        arr.normal.push(nx, roof ? 1 : 0, nz)
        arr.facade.push(u, v, id * 13)
        arr.color.push(tint.r, tint.g, tint.b)
        arr.layoutData.push(style, high)
      }
      for (let j = 0; j < n; j++) {
        let [a, b] = poly[j],
          [c, d] = poly[(j + 1) % n],
          len = Math.hypot(c - a, d - b)
        if (len < 0.02) continue
        const nx = ((d - b) / len) * winding,
          nz = ((a - c) / len) * winding
        const bays = Math.max(1, Math.round(len / (style === 0 ? 2.67 : 1.72))),
          rows = Math.max(1, Math.round((high - low) / floor))
        let offset = arr.position.length / 3
        push(a, low, b, nx, nz, 0, 0)
        push(c, low, d, nx, nz, bays, 0)
        push(c, high, d, nx, nz, bays, rows)
        push(a, high, b, nx, nz, 0, rows)
        arr.index.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3)
      }
      const off = arr.position.length / 3
      for (let [a, b] of poly) push(a, high, b, 0, 0, 0, 0, true)
      for (let tri of T.ShapeUtils.triangulateShape(coords, [])) arr.index.push(...tri.map((k) => off + k))
    }
    shell(ring, -drop - 0.08, h - drop, type, color)
    // Recessed mechanical penthouses on flat roofs only. Keep the survey height
    // dominant and omit details on small or interlocking footprint fragments.
    if (h < 21 || dist > 1310 || seed < 0.18) continue
    const X = ring.map((p) => p[0]),
      Z = ring.map((p) => p[1]),
      w = Math.max(...X) - Math.min(...X),
      d = Math.max(...Z) - Math.min(...Z)
    if (w < 13 || d < 11 || w > 110 || d > 110) continue
    const a = w * (0.091 + 0.114 * seed),
      b = d * (0.083 + 0.112 * (1 - seed))
    const top = h - drop
    shell(
      [
        [x - a, z - b],
        [x + a, z - b],
        [x + a, z + b],
        [x - a, z + b],
      ],
      top - 0.1,
      top + Math.min(4.1, h * 0.055),
      -1,
      color,
    )
    if (h > 62 && seed > 0.62)
      shell(
        [
          [x - a * 0.52, z - b * 0.63],
          [x + a * 0.49, z - b * 0.63],
          [x + a * 0.49, z + b * 0.37],
          [x - a * 0.52, z + b * 0.37],
        ],
        top + 2,
        top + 5.7,
        -1,
        color,
      )
  }
  for (const { index, footprints, ...data } of zones.values()) {
    const g = new T.BufferGeometry()
    for (const [name, a] of Object.entries(data))
      g.setAttribute(name, new T.Float32BufferAttribute(a, name === 'layoutData' ? 2 : 3))
    g.setIndex(index)
    g.computeBoundingSphere()
    let mesh = new T.Mesh(g, skyline)
    mesh.name = 'district'
    mesh.userData.footprints = footprints
    scene.add(mesh)
  }
}
