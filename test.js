const { levels, trace, closest } = require('./game')
const assert = require('node:assert/strict')
for (const [n, l] of levels.entries()) {
  let wins = 0
  function valid(m) {
    const paths = l.times.map((t) => trace(l, t, m))
    if (!paths.every((p) => p.ok)) return false
    if (n === 5 || n === 11 || n === 17)
      assert(Object.keys(m).some((k) => paths.every((p) => p.lit.has(+k))))
    return true
  }
  assert(Object.keys(l.solution).every((k) => l.free.includes(+k)))
  assert(valid(l.solution), l.title)
  function walk(m, start, count) {
    if (valid(m)) {
      assert.equal(count, l.max, l.title + JSON.stringify(m))
      assert.deepEqual(closest(l, m), m)
      wins++
    }
    if (count === l.max) return
    for (let i = start; i < l.free.length; i++)
      for (const d of [-1, 1]) walk({ ...m, [l.free[i]]: d }, i + 1, count + 1)
  }
  walk({}, 0, 0)
  console.log(l.title, wins)
}
const split = levels[6]
const rays = trace(split, split.times[0], split.solution)
assert.equal(rays.paths.length, 2)
for (const i of [5, 16]) assert.equal(trace(split, split.times[0], { [i]: 1 }).ok, false)
const portal = levels[8]
const jump = trace(portal, portal.times[0], portal.solution)
assert.deepEqual(jump.paths[1].slice(0, 2), [
  [5, 1],
  [5, 0],
])
assert(!jump.lit.has(10) && !jump.lit.has(11))
const post = levels[9]
assert.deepEqual(closest(post, { 19: -1 }), { 3: 1, 12: -1, 19: -1 })
// One branch returns to the splitter and the other still reaches the target.
const loop = trace(
  { walls: [], prism: 2, slope: 1, gates: [] },
  { src: 1, dir: 0, need: [5], avoid: [] },
  { 16: -1, 14: 1, 0: -1 },
)
assert(loop.ok)
assert(loop.paths.flat().length < 30)

// A yellow beam may cross a target without satisfying its color requirement.
const shell = levels[12]
const plain = trace(shell, shell.times[0], {})
assert(plain.lit.has(5) && !plain.satisfied.has(5) && !plain.ok)
const dye = levels[13]
const swapped = trace(dye, dye.times[0], dye.solution)
assert.equal(swapped.received[10], 1)
assert.equal(swapped.received[6], 2)
const flower = levels[15]
for (const [mirrors, expected] of [
  [{ 16: 1 }, 2],
  [{ 5: 1, 19: -1 }, 1],
  [flower.solution, 3],
]) {
  const r = trace(flower, flower.times[0], mirrors)
  assert.equal(r.received[18], expected)
  assert.equal(r.ok, expected === 3)
  for (const path of r.paths) assert(!path.slice(0, -1).some(([x, y]) => x + 7 * y === 18))
}
const finale = levels[17]
const morning = { ...finale.solution }
delete morning[5]
assert.deepEqual(
  finale.times.map((t) => trace(finale, t, morning).ok),
  [true, false],
)

// A clock takes no inventory slot and its orientation is owned by the time, not by the player.
for (const l of levels.filter((v) => v.clock !== undefined)) {
  assert(!l.free.includes(l.clock))
  assert.equal(new Set(l.times.map((t) => t.turn)).size, 2)
  for (const t of l.times) assert(trace(l, t, l.solution).lit.has(l.clock), l.title)
  assert(
    l.times.some((t) => !trace(l, { ...t, turn: -t.turn }, l.solution).ok),
    l.title,
  )
}
const day = levels[23]
assert.deepEqual(
  day.times.map((t) => trace(day, t, { 3: -1, 17: 1, 19: -1 }).ok),
  [true, false, false],
)
