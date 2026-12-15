const { levels, trace } = require('./game')
const assert = require('node:assert/strict')
for (const [n, l] of levels.entries()) {
  let wins = 0
  function valid(m) {
    const paths = l.times.map((t) => trace(l, t, m))
    if (!paths.every((p) => p.ok)) return false
    if (n === 5) assert(Object.keys(m).some((k) => paths.every((p) => p.lit.has(+k))))
    return true
  }
  assert(Object.keys(l.solution).every((k) => l.free.includes(+k)))
  assert(valid(l.solution), l.title)
  function walk(m, start, count) {
    if (valid(m)) {
      assert.equal(count, l.max, l.title + JSON.stringify(m))
      wins++
    }
    if (count === l.max) return
    for (let i = start; i < l.free.length; i++)
      for (const d of [-1, 1]) walk({ ...m, [l.free[i]]: d }, i + 1, count + 1)
  }
  walk({}, 0, 0)
  console.log(l.title, wins)
}
