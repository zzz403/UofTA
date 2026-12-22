// Static site and Vercel Functions consume one checked-in, baked course.
// No server code, sample scores, or database URLs are copied to dist/.
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'
import { resolve, basename } from 'node:path'
import { inflateSync } from 'node:zlib'
import { course, raceVersion } from '../src/race.js'
import lighting from '../src/lighting.json' with { type: 'json' }

const hash = (data) => createHash('sha256').update(data).digest('hex')
const { id, ...body } = course
if (hash(JSON.stringify(body)).slice(0, 12) !== id)
  throw Error('Course checksum mismatch. Run npm run build.')
const samples = lighting.layout.reduce((n, pair) => n + pair[1], 0)
if (inflateSync(readFileSync('assets/daylight.bin')).byteLength !== samples + 768 * 768)
  throw Error('Missing or incomplete baked daylight')

// Keep the development bundle out of both the release directory and offline HTML.
const dev = process.argv.includes('--dev')
const dir = resolve(dev ? '.cache/dev' : 'dist')
mkdirSync(dir, { recursive: true })
const { outputFiles } = await build({
  entryPoints: ['src/tour.js'],
  define: { __LOCAL_DEV__: String(dev) },
  outdir: dir,
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  legalComments: 'none',
  entryNames: 'classdash-[hash]',
  assetNames: 'campus-[name]-[hash]',
  loader: { '.webp': 'file', '.woff2': 'file', '.bin': 'file' },
})
for (const file of outputFiles) writeFileSync(file.path, file.contents)
const script = basename(outputFiles.find((file) => file.path.endsWith('.js')).path)
const cover = readFileSync('assets/front-campus.jpg')
const card = 'campus-share-' + hash(cover).slice(0, 8).toUpperCase() + '.jpg'
writeFileSync(resolve(dir, card), cover)
const template = readFileSync('src/page.html', 'utf8').replace(
  '<!-- runtime -->',
  '<script src="./' + script + '" defer fetchpriority="high"></script>',
)
const notices = readFileSync('index.html', 'utf8').split('\n<!--\n').pop()

function shareTags(prefix) {
  const configured =
    process.env.PUBLIC_BASE_URL || (process.env.VERCEL_URL ? 'https://' + process.env.VERCEL_URL : '')
  if (!configured) return []
  const site = new URL(configured)
  if (
    site.username ||
    site.password ||
    site.search ||
    site.hash ||
    !/^\/(?:uoft\/?)?$/.test(site.pathname) ||
    !['http:', 'https:'].includes(site.protocol)
  ) {
    throw Error('PUBLIC_BASE_URL must be an origin or a public /uoft URL')
  }
  const canonical = site.origin + (process.env.PUBLIC_BASE_URL ? site.pathname.replace(/\/$/, '') : prefix)
  return [
    '<link rel="canonical" href="' + canonical + '">',
    '<meta property="og:url" content="' + canonical + '">',
    '<meta property="og:image" content="' + canonical + '/' + card + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="UofTA. A skateboarder tows a speaker across Front Campus with 50 seconds to class.">',
    '<meta name="twitter:card" content="summary_large_image">',
  ]
}

function page(prefix) {
  // Next.js canonicalizes /uoft/ to /uoft. Both need the same base for the
  // script, WebGL textures, FontFace, the light field and leaderboard requests.
  const meta = [
    ...(prefix ? ['<base href="' + prefix + '/">'] : []),
    '<meta name="classdash-course" content="' + raceVersion + '">',
    ...shareTags(prefix),
  ]
  return (
    template.replace('<meta charset="utf-8" />', (s) => s + '\n    ' + meta.join('\n    ')) +
    '\n<!--\n' +
    notices
  )
}
writeFileSync(resolve(dir, 'index.html'), page(''))
writeFileSync(resolve(dir, 'uoft.html'), page('/uoft'))

const current = new Set(outputFiles.map((f) => f.path))
current.add(resolve(dir, card))
for (const name of readdirSync(dir)) {
  if (!/^(campus-.+|classdash)-[A-Z0-9]{8}\.(webp|woff2|js|bin|jpg)$/.test(name)) continue
  if (!current.has(resolve(dir, name))) unlinkSync(resolve(dir, name))
}
console.log((dev ? 'Local game in .cache/dev/' : 'Hosted game in dist/ and offline game in index.html') + ' • ' + raceVersion)
