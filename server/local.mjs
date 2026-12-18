// For a single long-lived Node process. The optional cloud entry uses Postgres
// for all three kinds of state, including short-lived tickets and rate limits.
import { standings } from './standings.mjs'
import { failure, ticketTTL } from './api.mjs'
export function localStore(file, now = Date.now) {
  const ranks = standings(file)
  const tickets = new Map(),
    hits = new Map()
  const interval = setInterval(() => {
    const ts = now()
    for (const [id, entry] of tickets) if (ts - entry.start > ticketTTL) tickets.delete(id)
    for (const [key, entry] of hits) if (entry.until < ts) hits.delete(key)
  }, 60000)
  interval.unref()
  return {
    allow(limits, ts) {
      for (const [key, max] of limits) {
        let h = hits.get(key)
        if (!h || h.until <= ts) {
          if (!h && hits.size >= 20000) return false
          h = { count: 0, until: ts + 60000 }
          hits.set(key, h)
        }
        if (++h.count > max) return false
      }
      return true
    },
    issue(id, runner, ts, version) {
      if (tickets.size >= 24000) throw failure(429, 'busy')
      tickets.set(id, { runner, start: ts, version })
    },
    lookup(id, runner, version) {
      const entry = tickets.get(id)
      return entry?.runner === runner && entry.version === version ? entry : null
    },
    complete({ id, runner, proof, name, result, ts, version }) {
      const entry = tickets.get(id)
      if (!entry || entry.runner !== runner || entry.version !== version) return null
      if (entry.receipt) return proof === entry.proof ? entry.receipt : null
      entry.proof = proof
      entry.receipt = ranks.put(runner, name, result, ts, version)
      return entry.receipt
    },
    invalidate(id, runner, version) {
      const entry = tickets.get(id)
      if (entry?.runner === runner && entry.version === version && !entry.receipt) tickets.delete(id)
    },
    list: ranks.list,
    remove(runner, version) {
      for (const [id, t] of tickets) if (t.runner === runner && t.version === version) tickets.delete(id)
      return ranks.remove(runner, version)
    },
    close() {
      clearInterval(interval)
      ranks.close()
    },
  }
}
