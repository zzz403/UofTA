import {openGates} from './gates.js'
// Only fetched when the player first chooses Free roam. Offline builds inline
// the same three zlib streams, and use the very same decoder and validation.
export function decodeBlocks(buffer) {
  const bytes = new DataView(buffer)
  const size = bytes.getUint32(0, true)
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, size)))
  let offset = 4 + size
  const columns = (count) => {
    const data = new Int16Array(buffer, offset, 3 * count)
    for (let col = 0; col < 3; col++) {
      const first = col * count
      for (let i = first + 1; i < first + count; i++) data[i] += data[i - 1]
    }
    offset += 6 * count
    return data
  }
  const models = header.map(([id, style, h, nv, nf]) => {
    const v = columns(nv)
    const triangles = columns(nf)
    const points = new Array(nv)
    for (let i = 0; i < nv; i++) points[i] = [v[i] * .05, v[i + 2 * nv] * .05, v[i + nv] * .05]
    return { id, style, height:h / 10, points, triangles, nf }
  })
  if (offset !== buffer.byteLength) throw Error('Incomplete exterior geometry')
  return openGates(models)
}

export async function unpack(source) {
  let stream
  if (source.endsWith('.bin')) {
    const response = await fetch(source)
    if (!response.ok) throw Error('Could not load the campus')
    stream = response.body
  } else {
    const bytes = atob(source), input = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) input[i] = bytes.charCodeAt(i)
    stream = new Blob([input]).stream()
  }
  return new Response(stream.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
}

export function pairs(line) {
  const vertices = []
  for (let i=0;i<line.length;i+=2) vertices.push([line[i]*.1,line[i+1]*.1])
  return vertices
}
export function inside(x,z,polygon) {
  let value=false
  for (let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[i], [c,d]=polygon[j]
    if ((b>z)!==(d>z) && x < (c-a)*(z-b)/(d-b)+a) value=!value
  }
  return value
}

export const seed = initial => {
  let value=initial>>>0
  return () => (value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296
}

export function segments(model, callback) {
  const {nf,points,triangles:t}=model
  for(let i=0;i<nf;i++) callback(points[t[i]],points[t[i+nf]],points[t[i+2*nf]])
}
