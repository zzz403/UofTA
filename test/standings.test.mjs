import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { standings } from '../server/standings.mjs'
import { runnerName, pageSize } from '../src/identity.js'

test('public names support multiple languages and exclude blank, control and markup characters', () => {
  assert.equal(runnerName('   多大  同学 '), '多大 同学')
  assert.equal(runnerName("Chloe\u0301 O'Neil"), "Chloé O'Neil")
  assert.equal(runnerName('علي ٢'), 'علي ٢')
  assert.equal(runnerName('0'), '0')
  assert.equal(runnerName('a'.repeat(16)), 'a'.repeat(16))
  for (const s of [
    [],
    null,
    15,
    undefined,
    ' ',
    '*',
    'a\nb',
    '<b>',
    'a\u202eb',
    '🥐',
    '-hello',
    '猫'.repeat(17),
  ])
    assert.equal(runnerName(s), null)
})
test('best only, competition ranks across pages, stable order, course isolation and self removal', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'classdash-'))
  const database = join(dir, 'tmp.sqlite')
  const main = standings(database, 'a')
  const other = standings(database, 'b')
  t.after(() => {
    main.close()
    other.close()
    rmSync(dir, { force: true, recursive: true })
  })
  assert.deepEqual(main.list('u1', 0), { page: 0, total: 0, items: [], mine: null })
  const times = [1910, 1920, 1930, 1940, 1950, 1950, 1971]
  times.forEach((ticks, i) => main.put('u' + i, 'Runner ' + i, { ticks, metres: 170 }, 1000 + i))
  const page = main.list('u5', 9)
  assert.equal(pageSize, 5)
  assert.equal(page.page, 1)
  assert.equal(page.mine.page, 1)
  assert.equal(page.mine.rank, 5)
  assert.deepEqual(
    main.list('', 0).items.map((r) => r.rank),
    [1, 2, 3, 4, 5],
  )
  assert.deepEqual(
    page.items.map((r) => r.rank),
    [5, 7],
  )
  assert.deepEqual(
    page.items.map((r) => r.me),
    [true, false],
  )
  assert.equal(page.items[0].name, 'Runner 5')
  assert.equal(main.put('u6', 'slow', { ticks: 2100, metres: 183 }, 2000).improved, false)
  assert.equal(main.put('u6', 'same', { ticks: 1971, metres: 170 }, 2010).mine.name, 'Runner 6')
  const first = main.put('u6', 'new', { ticks: 1835, metres: 169 }, 3000)
  assert.equal(first.improved, true)
  assert.deepEqual(first.mine, { name: 'new', rank: 1, ticks: 1835, metres: 169, page: 0 })
  assert.equal(other.list('u6', 0).total, 0)
  other.put('u6', 'new', { ticks: 1835, metres: 169 }, 3000)
  assert.equal(main.remove('u6'), true)
  assert.equal(main.list('u6', 0).mine, null)
  assert.equal(main.list('u6', 0).total, 6)
  assert.equal(other.list('u6', 0).total, 1)
})
