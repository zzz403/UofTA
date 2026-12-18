import { DatabaseSync } from 'node:sqlite'
import { pageSize } from '../src/identity.js'
import { raceVersion } from '../src/race.js'

// Only a runner's fastest finish in a course version is public. Ties share
// rank, with a stable row order by posting time and then a private tiebreaker.
export function standings(file, fallback = raceVersion) {
  const db = new DatabaseSync(file)
  db.exec(`
   PRAGMA journal_mode=WAL;
   PRAGMA synchronous=NORMAL;
   PRAGMA busy_timeout=3500;
   CREATE TABLE IF NOT EXISTS finishes (
      course TEXT NOT NULL, runner TEXT NOT NULL, name TEXT NOT NULL,
      ticks INTEGER NOT NULL CHECK (ticks BETWEEN 1 AND 3000), metres INTEGER NOT NULL,
      posted INTEGER NOT NULL, PRIMARY KEY(course,runner)
   ) STRICT;
   CREATE INDEX IF NOT EXISTS fastest ON finishes(course,ticks,posted,runner);
 `)
  const best = db.prepare(`INSERT INTO finishes(course,runner,name,ticks,metres,posted)
   VALUES(?,?,?,?,?,?) ON CONFLICT(course, runner) DO UPDATE SET
     name=excluded.name, ticks=excluded.ticks, metres=excluded.metres, posted=excluded.posted
     WHERE excluded.ticks < finishes.ticks`)
  const mine = db.prepare(`SELECT name,ticks,metres,posted FROM finishes WHERE course=? AND runner=?`)
  const rank = db.prepare(`SELECT 1+count(*) AS rank FROM finishes WHERE course=? AND ticks<?`)
  const position = db.prepare(`SELECT count(*) AS n FROM finishes WHERE course=?
     AND (ticks,posted,runner)<(?,?,?)`)
  const count = db.prepare('SELECT count(*) AS total FROM finishes WHERE course=?')
  const top = db.prepare(`SELECT name,ticks,metres,(runner=?) AS me FROM finishes
    WHERE course=? ORDER BY ticks,posted,runner LIMIT ? OFFSET ?`)
  const remove = db.prepare('DELETE FROM finishes WHERE course=? AND runner=?')
  function personal(runner, version) {
    let entry = mine.get(version, runner)
    if (!entry) return null
    const { name, ticks, metres, posted } = entry
    const index = position.get(version, ticks, posted, runner).n
    return { name, ticks, metres, rank: rank.get(version, ticks).rank, page: Math.floor(index / pageSize) }
  }
  return {
    put(runner, name, result, now, version = fallback) {
      const improved = best.run(version, runner, name, result.ticks, result.metres, now).changes === 1
      return { improved, mine: personal(runner, version) }
    },
    list(runner, wanted, version = fallback) {
      const total = count.get(version).total
      const page = Math.min(wanted, Math.max(0, Math.ceil(total / pageSize) - 1))
      const items = top.all(runner, version, pageSize, page * pageSize).map((row) => ({
        ...row,
        me: !!row.me,
        rank: rank.get(version, row.ticks).rank,
      }))
      return { page, total, items, mine: personal(runner, version) }
    },
    remove(runner, version = fallback) {
      return remove.run(version, runner).changes === 1
    },
    close() {
      db.close()
    },
  }
}
