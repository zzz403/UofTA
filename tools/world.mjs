// Rebuild the same deterministic campus in Node, without a GPU or a DOM.
// Geometry export is used for offline daylight baking and the race verifier.
import { build } from 'esbuild'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

export async function world() {
  const code = `
    import { T, scene, lights, seedScene, barriers, floors, distantBarriers } from './kit.js'
    import { university } from './architecture.js'
    import { surroundings } from './campus.js'
    import { grounds } from './grounds.js'
    import { rainGarden,pools } from './weather.js'
    import { lanes } from '../tools/streams.js'
    export {pools}
    export function route(){
      seedScene(3034745247)
      rainGarden()
      seedScene(3676707620)
      return lanes()
    }
    const ctx = new Proxy({}, {get(){return ()=>ctx}})
    const document = {createElement(){return {getContext(){return ctx}}}}
    globalThis.document = document
    const fake={shadowMap:{},capabilities:{maxTextureSize:4096}}
    export {scene,barriers,floors,distantBarriers}
    export function assemble(){
      lights(fake,false)
      university()
      surroundings()
      seedScene(63666153)
      grounds()
    }`
  const { outputFiles } = await build({
    stdin: { contents: code, resolveDir: resolve('src') },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    loader: { '.webp': 'empty', '.bin': 'empty', '.png': 'empty' },
    plugins: [
      {
        name: 'node-mesh',
        setup(b) {
          b.onLoad({ filter: /kit\.js$/ }, (args) => ({
            contents: readFileSync(args.path, 'utf8').replace(
              'await loader.loadAsync(url)',
              'new T.Texture()',
            ),
          }))
        },
      },
    ],
  })
  const save = globalThis.document
  try {
    const w = await import(
      'data:text/javascript;base64,' + Buffer.from(outputFiles[0].text).toString('base64')
    )
    w.assemble()
    return { ...w, run: w.route() }
  } finally {
    if (save === undefined) delete globalThis.document
    else globalThis.document = save
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { scene, barriers, floors } = await world()
  let data = {}
  for (const o of scene.children) {
    if (!o.geometry) continue
    const k = o.name || o.material.type
    let a = (data[k] ||= [0, 0, 0])
    a[0]++
    a[1] += o.geometry.attributes.position.count
    a[2] += (o.geometry.index?.count || 0) / 3
  }
  console.table(data)
  console.log('blockers', barriers.length, 'stairs', floors.length)
}
