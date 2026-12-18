// Both the single-process game and the stateless Vercel function use this
// request contract, the same validation, and the same fixed-step replay for each track.
import { createHash, randomBytes } from 'node:crypto'
import { runnerName } from '../src/identity.js'
import { bytesPerFrame, verifyRun } from '../src/race.js'
import { classic, trackById } from '../src/tracks.js'
import { verifyTrial } from '../src/trials.js'
import { steeringV1 } from './steering-v1.mjs'

const random = () => randomBytes(24).toString('base64url')
export const digest = (value) => createHash('sha256').update(value).digest('base64url')
const validID = (value) => typeof value === 'string' && /^[a-zA-Z0-9_-]{32}$/.test(value)
export const ticketTTL = 45 * 60 * 1000
const cookieKey = 'classdash-id'
export const failure = (status, key) => Object.assign(new Error(key), { status })
export const json = (status, payload, headers = {}) =>
  Response.json(payload, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  })

async function parseBody(req, limit) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type') || ''))
    throw failure(415, 'format')
  if (+req.headers.get('content-length') > limit) throw failure(413, 'size')
  const blocks = []
  let length = 0
  if (!req.body) throw failure(400, 'format')
  for await (const block of req.body) {
    length += block.length
    if (length > limit) throw failure(413, 'size')
    blocks.push(block)
  }
  try {
    const value = JSON.parse(Buffer.concat(blocks).toString('utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error()
    return value
  } catch {
    throw failure(400, 'format')
  }
}

export async function handle(
  req,
  { store, address, now = Date.now, origin = '', secure = false, prefix = '' },
) {
  try {
    const url = new URL(req.url)
    const action = /^\/(?:uoft\/)?api\/(leaderboard|start|finish|remove)$/.exec(url.pathname)?.[1]
    if (!action) throw failure(404, 'missing')
    const track = trackById(url.searchParams.get('track') ?? 'classic')
    if (!track) throw failure(400, 'track')
    const { rate, version, seconds } = track
    const maxTicks = rate * seconds
    const ts = now()
    const cookie = req.headers
      .get('cookie')
      ?.split(';')
      .map((s) => s.trim())
      .find((s) => s.startsWith(cookieKey + '='))
      ?.slice(cookieKey.length + 1)
    let runner = validID(cookie) ? digest(cookie) : ''
    const limits = [['v:' + address, 350]]
    const guard = async () => {
      if (
        !(await store.allow(
          limits.map(([key, max]) => [digest(key), max]),
          ts,
        ))
      )
        throw failure(429, 'busy')
    }
    if (action === 'leaderboard' && ['GET', 'HEAD'].includes(req.method)) {
      const page = Number(url.searchParams.get('page') || 0)
      if (!Number.isSafeInteger(page) || page < 0) throw failure(400, 'page')
      await guard()
      const rows = await store.list(runner, page, version)
      return json(200, { version, ...rows })
    }
    if (req.method !== 'POST' || action === 'leaderboard') throw failure(405, 'method')
    const source = req.headers.get('origin')
    if (source && source !== (origin || url.origin)) throw failure(403, 'origin')
    if (req.headers.get('sec-fetch-site') === 'cross-site') throw failure(403, 'origin')
    const body = await parseBody(req, action === 'finish' ? 24576 : 512)
    if (body.version !== version) throw failure(409, 'version')
    limits.push(['p:' + address, 120])

    if (action === 'start') {
      const headers = {}
      if (!runner) {
        const token = random()
        runner = digest(token)
        const path = prefix === '/uoft' ? '/uoft' : '/'
        headers['Set-Cookie'] =
          cookieKey +
          '=' +
          token +
          '; Max-Age=31536000; Path=' +
          path +
          '; SameSite=Lax; HttpOnly' +
          (secure ? '; Secure' : '')
      }
      limits.push(['s:' + runner, 24])
      await guard()
      const ticket = random()
      await store.issue(digest(ticket), runner, ts, version)
      return json(201, { ticket }, headers)
    }
    if (!runner) throw failure(403, 'cookies')
    if (action === 'remove') {
      await guard()
      await store.remove(runner, version)
      return json(200, { removed: true })
    }
    if (!validID(body.ticket)) throw failure(409, 'ticket')
    if (body.controls !== undefined && body.controls !== track.controls) throw failure(409, 'version')
    limits.push(['f:' + runner, 12])
    await guard()
    const id = digest(body.ticket)
    const ticket = await store.lookup(id, runner, version)
    if (!ticket || ts - ticket.start > ticketTTL) throw failure(409, 'ticket')
    const name = runnerName(body.name)
    if (!name) throw failure(400, 'name')
    if (typeof body.commands !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(body.commands))
      throw failure(400, 'run')
    const tape = Buffer.from(body.commands, 'base64')
    if (tape.toString('base64') !== body.commands || tape.length > bytesPerFrame * maxTicks)
      throw failure(400, 'run')
    const elapsed = (tape.length * 1000) / (bytesPerFrame * rate)
    if (ts - ticket.start + 1250 < elapsed) throw failure(409, 'early')
    // The client never chooses its score. Persist a one-way proof, no input stream.
    const signature = body.controls === undefined ? '' : body.controls + '\0'
    const proof = digest(signature + name + '\0' + body.commands)
    if (ticket.receipt) {
      if (ticket.proof !== proof) throw failure(409, 'ticket')
      return json(200, ticket.receipt)
    }
    const result =
      track === classic
        ? verifyRun(tape)
        : verifyTrial(track, tape, body.controls === undefined ? steeringV1 : null)
    if (!result) {
      await store.invalidate(id, runner, version)
      throw failure(422, 'run')
    }
    // Another instance might have submitted the same ticket during verification.
    const receipt = await store.complete({ id, runner, proof, name, result, ts, version })
    if (!receipt) throw failure(409, 'ticket')
    return json(200, receipt)
  } catch (error) {
    if (!error.status) console.error('Leaderboard request failed', error.code || error.name)
    return json(error.status || 503, { error: error.status ? error.message : 'unavailable' })
  }
}
