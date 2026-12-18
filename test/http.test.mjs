import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mkdtempSync, rmSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { createGameServer } from '../server/main.mjs'
import { raceVersion as version } from '../src/race.js'
import { across, paved } from '../src/routes.js'
import { follow } from './course.mjs'
const lawn = follow(across),
  ring = follow(paved)
async function fixture(t, opts = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'classdash-'))
  const database = join(dir, 'tmp.sqlite')
  let now = 1800000000000,
    server,
    base
  async function stop() {
    if (server?.listening) await new Promise((r) => server.close(r))
  }
  async function start() {
    await stop()
    server = createGameServer({ database, now: () => now, ...opts })
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    base = 'http://127.0.0.1:' + server.address().port
  }
  t.after(async () => {
    await stop()
    rmSync(dir, { force: true, recursive: true })
  })
  await start()
  function device() {
    let cookie = ''
    async function call(path, data, expected = 200, extra = {}) {
      let post = data !== undefined
      const headers = {
        ...(post ? { 'Content-Type': 'application/json', origin: opts.publicOrigin || base } : {}),
        cookie,
        ...extra,
      }
      const resp = await fetch(base + '/api/' + path, {
        method: post ? 'POST' : 'GET',
        headers,
        body: post ? (typeof data === 'string' ? data : JSON.stringify({ version, ...data })) : undefined,
      })
      const obj = await resp.json()
      assert.equal(resp.status, expected, JSON.stringify([path, resp.status, obj]))
      assert.equal(resp.headers.get('cache-control'), 'no-store')
      const token = resp.headers.get('set-cookie')
      if (token) {
        assert.match(token, /HttpOnly/)
        assert.match(token, /SameSite=Lax/)
        if (opts.publicOrigin?.startsWith('https:')) assert.match(token, /Secure/)
        cookie = token.split(';')[0]
      }
      return obj
    }
    const ticket = async () => (await call('start', {}, 201)).ticket
    const list = async () => call('leaderboard')
    return { call, ticket, list }
  }
  return {
    device,
    add: (ms) => (now += ms),
    start,
    stop,
    database,
    get base() {
      return base
    },
  }
}
test('two independent browsers, verified score, retries, restart and deletion', async (t) => {
  const f = await fixture(t)
  const a = f.device(),
    b = f.device()
  assert.equal((await a.list()).total, 0)
  const first = { ticket: await a.ticket(), name: 'Blue', commands: ring.commands }
  const second = {
    ticket: await b.ticket(),
    name: '林同学',
    commands: lawn.commands,
    ticks: 1,
    metres: 10,
    time: 0.01,
  }
  assert.equal((await b.call('finish', second, 409)).error, 'early')
  f.add(53000)
  assert.equal((await a.call('finish', second, 409)).error, 'ticket')
  assert.equal((await a.call('finish', first)).mine.rank, 1)
  const posted = await b.call('finish', second)
  assert.deepEqual(posted.mine, {
    page: 0,
    name: '林同学',
    ticks: lawn.s.tick,
    rank: 1,
    metres: Math.round(lawn.s.distance),
  })
  assert.deepEqual(await b.call('finish', second), posted)
  assert.equal((await b.call('finish', { ...second, name: 'Other' }, 409)).error, 'ticket')
  assert.equal((await b.call('finish', { ...second, commands: ring.commands }, 409)).error, 'ticket')
  assert.equal((await a.list()).mine.rank, 2)
  const before = await b.list()
  assert.equal(before.total, 2)
  assert.deepEqual(
    before.items.map((r) => r.me),
    [true, false],
  )
  for (const row of before.items)
    assert.deepEqual(Object.keys(row).sort(), ['me', 'metres', 'name', 'rank', 'ticks'])
  const pending = await a.ticket()
  await f.stop()
  const db = new DatabaseSync(f.database, { readOnly: true })
  assert.deepEqual(
    db
      .prepare('PRAGMA table_info(finishes)')
      .all()
      .map((r) => r.name),
    ['course', 'runner', 'name', 'ticks', 'metres', 'posted'],
  )
  db.close()
  await f.start()
  assert.deepEqual(await b.list(), before)
  assert.equal((await a.call('finish', { ...first, ticket: pending }, 409)).error, 'ticket')
  const tie = await a.ticket()
  f.add(51000)
  assert.equal((await a.call('finish', { ...first, ticket: tie, commands: lawn.commands })).mine.rank, 1)
  assert.deepEqual(
    (await b.list()).items.map((r) => r.rank),
    [1, 1],
  )
  await b.call('remove', {})
  assert.equal((await a.list()).mine.rank, 1)
  assert.equal((await b.list()).mine, null)
  assert.equal((await b.list()).total, 1)
  await a.call('remove', {})
  assert.equal((await a.list()).total, 0)
})
test('origin and body validation, version, expired and invalid attempts', async (t) => {
  const f = await fixture(t, { publicOrigin: 'https://class.test' })
  const a = f.device(),
    b = f.device()
  assert.equal((await a.call('start', {}, 403, { origin: 'https://another.test' })).error, 'origin')
  assert.equal((await a.call('start', {}, 403, { 'sec-fetch-site': 'cross-site' })).error, 'origin')
  assert.equal((await a.call('start', {}, 415, { 'Content-Type': 'text/plain' })).error, 'format')
  assert.equal((await a.call('start', { version: 'old' }, 409)).error, 'version')
  assert.equal((await a.call('start', 'malformed', 400)).error, 'format')
  assert.equal((await a.call('start', '1'.repeat(513), 413)).error, 'size')
  assert.equal((await a.call('leaderboard?page=-1', undefined, 400)).error, 'page')
  assert.equal((await b.call('remove', {}, 403)).error, 'cookies')
  const payload = { ticket: await a.ticket(), commands: lawn.commands, name: 'A' }
  f.add(60000)
  assert.equal((await a.call('finish', { ...payload, name: '<name>' }, 400)).error, 'name')
  assert.equal((await a.call('finish', { ...payload, commands: '??' }, 400)).error, 'run')
  assert.equal((await a.call('finish', { ...payload, commands: 'YQ==' }, 422)).error, 'run')
  assert.equal((await a.call('finish', payload, 409)).error, 'ticket')
  payload.ticket = await a.ticket()
  f.add(46 * 60 * 1000)
  assert.equal((await a.call('finish', payload, 409)).error, 'ticket')
  assert.equal((await a.list()).total, 0)
})
test('request limits reset after the window and do not stop browsing', async (t) => {
  const f = await fixture(t)
  const a = f.device()
  for (let i = 0; i < 24; i++) await a.ticket()
  assert.equal((await a.call('start', {}, 429)).error, 'busy')
  assert.equal((await a.list()).total, 0)
  f.add(61000)
  assert.ok(await a.ticket())
})
test('only the published app is public, cache headers match asset lifetimes', async (t) => {
  const f = await fixture(t)
  const get = (path, opts) => fetch(f.base + path, opts)
  const page = await get('/')
  assert.equal(page.status, 200)
  assert.equal(page.headers.get('cache-control'), 'no-cache')
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/)
  const html = await page.text()
  const file = html.match(/src="\.(\/classdash-[A-Z0-9]{8}\.js)"/)?.[1]
  assert.ok(file)
  const script = await get(file, { method: 'HEAD', headers: { 'accept-encoding': 'br, gzip' } })
  assert.equal(script.headers.get('content-encoding'), 'br')
  assert.match(script.headers.get('cache-control'), /immutable/)
  assert.equal((await get(file, { headers: { 'if-none-match': script.headers.get('etag') } })).status, 304)
  assert.deepEqual(await (await get('/healthz')).json(), { status: 'ok', course: version })
  for (const path of ['/data/scores.sqlite', '/.env', '/src/race.js', '/server/main.mjs', '/package.json'])
    assert.equal((await get(path)).status, 404)
})
test('short /uoft URL and slash variant use the same base, assets, route and scoped cookie', async (t) => {
  const f = await fixture(t, { publicOrigin: 'https://www.augz.ai' })
  for (const suffix of ['', '/', '/index.html']) {
    const res = await fetch(f.base + '/uoft' + suffix + '?lang=en')
    assert.equal(res.status, 200)
    const html = await res.text()
    const path = html.match(/<base href="([^"]+)"/)?.[1]
    assert.equal(path, '/uoft/')
    const base = new URL(path, res.url)
    const script = new URL(html.match(/<script src="([^"]+)"/)[1], base)
    assert.match(script.pathname, /^\/uoft\/classdash-.*\.js$/)
    const code = await (await fetch(script)).text()
    const assets = [
      ...new Set(
        [...code.matchAll(/\.\/campus-[a-z0-9_]+-[A-Z0-9]{8}\.(?:webp|bin|woff2)/g)].map((m) => m[0]),
      ),
    ]
    assert.ok(assets.length >= 20)
    for (const asset of assets) {
      const r = await fetch(new URL(asset, base), { method: 'HEAD' })
      assert.equal(r.status, 200, asset)
      assert.ok(Number(r.headers.get('content-length')) > 100)
      assert.match(r.headers.get('cache-control'), /immutable/)
    }
  }
  const resp = await fetch(f.base + '/uoft/api/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://www.augz.ai' },
    body: JSON.stringify({ version }),
  })
  assert.equal(resp.status, 201)
  assert.match(resp.headers.get('set-cookie'), /Path=\/uoft; .*HttpOnly; Secure/)
  assert.ok((await resp.json()).ticket)
  for (const p of [
    '/uoft2',
    '/uoft/.env',
    '/uoft/src/course.json',
    '/uoft/data/scores.sqlite',
    '/uoft/server/schema.sql',
  ])
    assert.equal((await fetch(f.base + p)).status, 404)
})
