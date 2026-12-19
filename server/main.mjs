// Small single-process origin for the game and the shared campus leaderboard.
// Serve only the generated game directory. Neither source nor the DB is public.
import { createServer as httpServer } from 'node:http'
import { Readable } from 'node:stream'
import { existsSync, readdirSync, readFileSync, mkdirSync } from 'node:fs'
import { extname, resolve, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { constants, brotliCompressSync, gzipSync } from 'node:zlib'
import { raceVersion } from '../src/race.js'
import { handle, digest, failure } from './api.mjs'
import { localStore } from './local.mjs'
const base = fileURLToPath(new URL('../', import.meta.url))
const kind = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.bin': 'application/octet-stream',
}
function publishedFiles(root) {
  const files = new Map()
  if (!existsSync(join(root, 'index.html'))) throw Error('Build the game first with npm run build')
  for (const f of readdirSync(root, { withFileTypes: true })) {
    if (
      !/^(?:(?:index|uoft)\.html|classdash-[A-Z0-9]{8}\.js|campus-[a-z0-9_]+-[A-Z0-9]{8}\.(?:bin|webp|jpg|woff2))$/.test(
        f.name,
      )
    )
      continue
    const type = kind[extname(f.name)]
    if (!type || !f.isFile()) continue
    const path = join(root, f.name)
    const url = '/' + f.name
    const raw = readFileSync(path)
    const variants = { identity: raw }
    if (type.startsWith('text/') && raw.length > 700) {
      variants.gzip = gzipSync(raw)
      variants.br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
    }
    files.set(url, { type, variants, tag: '"' + digest(raw).slice(0, 24) + '"' })
  }
  const html = files.get('/index.html')?.variants.identity.toString('utf8')
  if (!html?.includes('<meta name="classdash-course" content="' + raceVersion + '">'))
    throw Error('Web build and ranking course differ. Rebuild with npm run build.')
  const entry = html.match(/src="\.(\/classdash-[A-Z0-9]{8}\.js)"/)?.[1]
  const script = files.get(entry)?.variants.identity.toString('utf8')
  if (!script) throw Error('Missing game script. Copy all of dist/ or run npm run build.')
  for (const [asset] of script.matchAll(/\/campus-[a-z0-9_]+-[A-Z0-9]{8}\.(?:bin|webp|jpg|woff2)/g)) {
    if (!files.has(asset)) throw Error('Missing game asset ' + asset)
  }
  if (!files.get('/uoft.html')?.variants.identity.toString('utf8').includes('<base href="/uoft/">'))
    throw Error('Build the /uoft entry with npm run build')
  files.set('/', files.get('/index.html'))
  return files
}
export function createGameServer({
  database = resolve(base, 'data/scores.sqlite'),
  root = resolve(base, 'dist'),
  now = Date.now,
  publicOrigin = '',
  secure = false,
  proxy = false,
} = {}) {
  const origin = publicOrigin ? new URL(publicOrigin).origin : ''
  const secureCookie = secure || origin.startsWith('https:')
  const files = publishedFiles(root)
  if (database !== ':memory:') mkdirSync(dirname(database), { recursive: true })
  const store = localStore(database, now)
  const server = httpServer({ requestTimeout: 15000, headersTimeout: 12000 }, async (req, res) => {
    const json = (code, payload) => {
      if (res.headersSent) return
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(JSON.stringify(payload))
    }
    try {
      res.setHeader('X-Content-Type-Options', 'nosniff')
      res.setHeader('Referrer-Policy', 'same-origin')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
      )
      const url = new URL(req.url, 'http://game.local')
      const prefix = /^\/uoft(?:\/|$)/.test(url.pathname) ? '/uoft' : ''
      const relative = url.pathname.slice(prefix.length) || '/'
      const path = prefix && (relative === '/' || relative === '/index.html') ? '/uoft.html' : relative
      const get = req.method === 'GET' || req.method === 'HEAD'
      if (get && files.has(path)) {
        const { type, variants, tag } = files.get(path)
        const accept = new Map(
          (req.headers['accept-encoding'] || '').split(',').map((item) => {
            const [name, q] = item
              .toLowerCase()
              .trim()
              .split(/\s*;\s*q\s*=\s*/)
            return [name, q === undefined ? 1 : Number(q)]
          }),
        )
        const encoding = ['br', 'gzip']
          .filter((k) => variants[k] && accept.get(k) > 0)
          .sort((a, b) => accept.get(b) - accept.get(a))[0]
        const content = variants[encoding || 'identity']
        res.setHeader('ETag', 'W/' + tag)
        res.setHeader('Vary', 'Accept-Encoding')
        res.setHeader(
          'Cache-Control',
          path === '/' || path.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
        )
        if (req.headers['if-none-match'] === 'W/' + tag) {
          res.writeHead(304)
          res.end()
          return
        }
        if (encoding) res.setHeader('Content-Encoding', encoding)
        res.writeHead(200, { 'Content-Type': type, 'Content-Length': content.length })
        return res.end(req.method === 'HEAD' ? undefined : content)
      }
      if (get && path === '/healthz') return json(200, { status: 'ok', course: raceVersion })
      if (get && path === '/favicon.ico') {
        res.writeHead(204)
        return res.end()
      }
      if (!path.startsWith('/api/')) throw failure(404, 'missing')
      const address = (proxy && req.headers['x-real-ip']) || req.socket.remoteAddress
      const request = new Request((origin || 'http://' + req.headers.host) + url.pathname + url.search, {
        headers: req.headers,
        method: req.method,
        ...(!get ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
      })
      const response = await handle(request, { address, store, now, prefix, secure: secureCookie, origin })
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(req.method === 'HEAD' ? undefined : Buffer.from(await response.arrayBuffer()))
    } catch (error) {
      if (!error.status) console.error('Game request failed:', error.code || error.name)
      json(error.status || 500, { error: error.status ? error.message : 'server' })
    }
  })
  server.on('close', () => store.close())
  return server
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const dev = process.argv.includes('--dev')
  const server = createGameServer({
    root: dev ? resolve(base, '.cache/dev') : undefined,
    database: process.env.SCORES_FILE || undefined,
    publicOrigin: process.env.PUBLIC_ORIGIN || '',
    proxy: process.env.TRUST_PROXY === '1',
    secure: process.env.COOKIE_SECURE === '1',
  })
  const host = dev ? '127.0.0.1' : process.env.HOST || '127.0.0.1'
  server.listen(Number(process.env.PORT || 4179), host, () => {
    console.log('CLASS DASH running at http://' + host + ':' + server.address().port)
  })
  for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => server.close())
}
