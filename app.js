const $ = (s) => document.querySelector(s),
  { levels, trace } = Light
const icons = {
  house: 'M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H9v-5H7v5H3V9H1Z',
  help: 'M4 1h8v2h2v4h-2v2h-2v2H7V8h2V6h2V4H5v2H2V3h2ZM7 13h3v2H7Z',
  sound: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1ZM10 5h2v6h-2ZM13 3h2v10h-2Z',
  mute: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1ZM10 5h2v2h1V5h2v2h-1v2h1v2h-2V9h-1v2h-2V9h1V7h-1Z',
  prev: 'M9 2h3v2h-2v2H8v4h2v2h2v2H9v-2H7v-2H5V6h2V4h2Z',
  undo: 'M6 1v4h6v2h2v2h1v4h-3V9h-2V8H6v4H4v-2H2V8H0V5h2V3h2V1Z',
  reset: 'M4 2h8v2h2V1h2v7H9V6h2V5H5v2H3v4h2v1h6v-2h3v3h-2v2H4v-2H2v-2H0V6h2V4h2Z',
  hint: 'M5 1h6v1h2v2h1v5h-2v2h-2v1H6v-1H4V9H2V4h1V2h2ZM6 14h4v2H6Z',
  mail: 'M0 3h16v10H0ZM2 5v1h2v2h2v2h4V8h2V6h2V5h-3v2H9v1H7V7H5V5Z',
  sun: 'M7 0h2v3H7ZM7 13h2v3H7ZM0 7h3v2H0ZM13 7h3v2h-3ZM5 4h6v2h1v4h-1v2H5v-2H4V6h1ZM2 2h2v2H2ZM12 2h2v2h-2ZM2 12h2v2H2ZM12 12h2v2h-2Z',
  moon: 'M6 1h3v2H7v5h2v2h5v2h-2v2H5v-1H3v-2H1V5h2V3h3Z',
  check: 'M1 7h3v2h2v2h1V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1Z',
}
function icon(id) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill-rule="evenodd" ' +
    (id === 'next' ? 'transform="translate(16 0) scale(-1 1)"' : '') +
    ' d="' +
    icons[id === 'next' ? 'prev' : id] +
    '"/></svg>'
  )
}
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
ctx = $('#logo').getContext('2d')
for (let i = 0; i < 8; i++) {
  let a = (i * Math.PI) / 4
  line(
    11 + 8 * Math.cos(a),
    11 + 8 * Math.sin(a),
    11 + 10 * Math.cos(a),
    11 + 10 * Math.sin(a),
    '#ffca60',
    2,
  )
}
oval(12, 12, 6, 6, '#ff943e')
oval(12, 11, 5, 5, '#ffde6b')
box(10, 9, 3, 2, cream)
$('#stock').innerHTML = '<canvas width="24" height="24"></canvas>镜子 <strong></strong>'
ctx = $('#stock canvas').getContext('2d')
for (let [c, w] of [
  [ink, 9],
  [gold, 7],
  ['#539fc5', 5],
  ['#c1fbff', 3],
  ['white', 1],
])
  line(5 - (w >> 1), 18 - (w >> 1), 18 - (w >> 1), 5 - (w >> 1), c, w)
const dialog = $('dialog'),
  board = $('#board'),
  tiles = $('#tiles'),
  reduce = matchMedia('(prefers-reduced-motion: reduce)')
const key = 'borrowed-light-v1'
let state = { done: [], level: 0, m: {}, mute: false, drafts: {} }
try {
  Object.assign(state, JSON.parse(localStorage.getItem(key)))
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {}
}
let level = state.level,
  l = levels[level],
  m = state.m,
  slot = state.drafts[level]?.slot ?? 0,
  selected = null,
  historyList = [],
  redoList = [],
  results,
  drag,
  preview,
  finish = false,
  start = 0,
  synth
function sound(freq = 700, d = 0.16, type = 'sine') {
  if (state.mute || !window.AudioContext) return
  synth ??= new AudioContext()
  const o = synth.createOscillator(),
    g = synth.createGain()
  o.type = type
  o.frequency.value = freq
  o.connect(g)
  g.connect(synth.destination)
  g.gain.setValueAtTime(0.045, synth.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, synth.currentTime + d)
  o.start()
  o.stop(synth.currentTime + d)
}
function show(title, body, actions = []) {
  $('section').innerHTML = '<h2>' + title + '</h2>' + body + '<div class="actions"></div>'
  for (const [text, fn] of actions) {
    const b = document.createElement('button')
    b.textContent = text
    b.className = 'primary'
    b.onclick = () => {
      dialog.close()
      fn?.()
    }
    $('.actions').append(b)
  }
  if (!dialog.open) dialog.showModal()
}
$('#close').onclick = () => dialog.close()
dialog.onclose = () => {
  if (finish) {
    finish = false
    render()
  }
}
// Quiet street ambience after the first user gesture.
let ambience
function street() {
  if (state.mute || document.hidden || !window.AudioContext) return
  synth ??= new AudioContext()
  if (!ambience) {
    const data = synth.createBuffer(1, synth.sampleRate * 4, synth.sampleRate)
    const samples = data.getChannelData(0)
    let sample = 0
    for (let i = 0; i < samples.length; i++) {
      sample = 0.98 * sample + 0.02 * (Math.random() * 2 - 1)
      samples[i] = sample * Math.sin((Math.PI * i) / samples.length)
    }
    const source = synth.createBufferSource()
    source.buffer = data
    source.loop = true
    ambience = synth.createGain()
    source.connect(ambience)
    ambience.connect(synth.destination)
    source.start()
  }
  ambience.gain.value = 0.08
}
document.addEventListener('pointerdown', street, { once: true })
document.addEventListener('visibilitychange', () => {
  if (ambience) ambience.gain.value = document.hidden || state.mute ? 0 : 0.08
})
function updateSound() {
  if (ambience) ambience.gain.value = state.mute ? 0 : 0.08
  $('#audio').innerHTML = icon(state.mute ? 'mute' : 'sound')
  $('#audio').title = state.mute ? '开启声音' : '关闭声音'
}
$('#audio').onclick = () => {
  state.mute = !state.mute
  updateSound()
  street()
  save()
  sound()
}
$('#help').onclick = () =>
  show(
    '借光师手册',
    '点地板放下镜子，再点镜子转向。拖动镜子可以换位置，也可以点下方的「移动」或「收回」。<p>让阳光穿过所有太阳标记，避开月亮标记。家具会挡光。目标出现绿色对勾时，就满足了这一项。</p>点击关卡名阅读来信。点击时段或按左右方向键预览，所有时段共用一套镜子。铜钟里的镜子按时刻表自动转向，不可移动。<p>粉色分光晶会让光继续直行，同时沿白线反射另一束。蓝色星门成对出现，光从另一扇门沿原方向射出。</p>红圆、蓝方滤片会替换光的颜色。紫藤会吸收抵达的光，需要同时收到红光和蓝光，已收到的标记会变白。<p>拖动时可预览各时段，松手确认。切关保留摆法。用 Ctrl 或 ⌘ 加 Z 撤销，加 Shift 重做。</p>',
    [['开始借光']],
  )
$('#title').onclick = () => show('第 ' + (level + 1) + ' 封委托 · ' + l.title, l.letter, [['收好来信']])
function number(i) {
  return String(i + 1).padStart(2, '0')
}
function locationText(i) {
  return '第 ' + (Math.floor(i / 7) + 1) + ' 行第 ' + ((i % 7) + 1) + ' 列'
}
function tip() {
  if (results.every((r) => r.ok)) return show('阳光已送达', '已经满足全部条件，可以交付啦。')
  const best = Light.closest(l, m)
  const extra = l.free.find((i) => m[i] && !best[i])
  const rotate = l.free.find((i) => m[i] && best[i] && m[i] !== best[i])
  const add = l.free.find((i) => !m[i] && best[i])
  const i = extra ?? rotate ?? add
  const instruction =
    extra !== undefined
      ? '收回这里的镜子'
      : rotate !== undefined
        ? '把这里的镜子转一次'
        : '在这里放一面 ' + (best[i] === 1 ? '╲' : '╱') + ' 镜子'
  show('下一步', locationText(i) + '，' + instruction + '。', [
    ['标出位置', () => tiles.querySelector('[data-i="' + i + '"]')?.classList.add('suggest')],
    [
      '完整摆法',
      () =>
        show(
          '参考摆法',
          Object.entries(best)
            .map(([k, d]) => locationText(+k) + '　' + (d === 1 ? '╲' : '╱'))
            .join('<br>'),
        ),
    ],
  ])
}
$('#hint').onclick = () => show('一点提示', l.hint, [['再试一次'], ['只看下一步', tip]])
function change(n, replay = false) {
  level = n
  l = levels[n]
  const draft = !replay && state.drafts[n]
  m = draft?.m ?? {}
  slot = draft?.slot ?? 0
  drag = preview = null
  selected = null
  historyList = []
  redoList = []
  finish = false
  render()
}
$('#prev').onclick = () => change(level - 1)
$('#next').onclick = () => change(level + 1)
function collection(page = Math.floor(level / 6)) {
  show(
    '老街委托簿　' + state.done.length + ' / ' + levels.length,
    '<div class="chapters"></div><div class="building"></div>',
  )
  ;['老街日常', '星光来信', '海边染坊', '钟楼一日'].forEach((text, j) => {
    const b = document.createElement('button')
    b.textContent = text
    b.className = page === j ? 'primary' : ''
    b.onclick = () => collection(j)
    $('.chapters').append(b)
  })
  levels.forEach((v, i) => {
    if (Math.floor(i / 6) !== page) return
    const b = document.createElement('button'),
      done = state.done.includes(i)
    b.innerHTML =
      '<canvas width="336" height="196"></canvas>' + (done ? '✓ ' : '') + number(i) + ' ' + v.title
    if (done) b.className = 'done'
    $('.building').append(b)
    scene(
      b.firstChild,
      v,
      done ? v.solution : {},
      v.times[0],
      trace(v, v.times[0], done ? v.solution : {}),
      null,
      done,
      1800,
      i,
    )
    if (!done) b.firstChild.style.filter = 'brightness(.55) saturate(.6)'
    b.onclick = () =>
      done
        ? show(v.title + ' · 回信', v.reply, [
            ['重玩', () => change(i, true)],
            ['返回', () => collection(page)],
          ])
        : (dialog.close(), i !== level && change(i))
  })
}
$('#levels').onclick = () => collection()
function paint(ms) {
  scene(
    board,
    l,
    preview ?? m,
    l.times[slot],
    preview ? trace(l, l.times[slot], preview) : results[slot],
    selected,
    finish,
    reduce.matches ? 1800 : ms - start,
    level,
  )
}
function render() {
  document.body.classList.toggle('dual', l.times.length > 1)
  results = l.times.map((t) => trace(l, t, m))
  state.drafts[level] = { m, slot }
  Object.assign(state, { level, m })
  save()
  $('#prev').disabled = level === 0
  $('#next').disabled = level === levels.length - 1
  $('#title').innerHTML = '<b>' + number(level) + '</b>' + l.title + icon('mail')
  updatePaths(results)
  const left = l.max - Object.keys(m).length
  $('#redo').disabled = !redoList.length
  $('#stock strong').textContent = left + '/' + l.max
  $('#undo').disabled = !historyList.length
  $('#reset').disabled = left === l.max
  $('#send').disabled = !results.every((r) => r.ok) || finish
  const guide = $('#guide')
  guide.textContent = finish
    ? '委托完成！'
    : selected === null
      ? !$('#send').disabled
        ? '阳光已送达，点击交付吧！'
        : '点击空格放置镜子　·　再次点击旋转　·　拖动移动'
      : '已选镜子'
  if (selected !== null && !finish) {
    guide.innerHTML +=
      ' <button id="move">移动</button><button id="take">收回</button><button id="cancel">取消</button>'
    $('#move').onclick = () => {
      moving = true
      guide.firstChild.textContent = '请点目标空格'
    }
    $('#take').onclick = () => edit((a) => delete a[selected], null)
    $('#cancel').onclick = () => {
      selected = null
      render()
    }
  }
  moving = false
  tiles.replaceChildren()
  if (!finish)
    for (let i of l.free) {
      let b = document.createElement('button')
      b.style.left = ((i % 7) * 100) / 7 + '%'
      b.style.top = (Math.floor(i / 7) * 100) / 3 + '%'
      b.dataset.i = i
      b.setAttribute(
        'aria-label',
        Math.floor(i / 7) + 1 + '行' + ((i % 7) + 1) + '列' + (m[i] ? '镜子' : '空地'),
      )
      b.onclick = (e) => {
        if (!e.detail) tap(i)
      }
      tiles.append(b)
    }
  paint(performance.now())
}
function updatePaths(view) {
  const t = l.times[slot],
    r = view[slot]
  let tasks = '<time>' + t.hour + '</time>'
  for (const i of [...t.need, ...t.avoid]) {
    const avoid = t.avoid.includes(i),
      ok = r.satisfied.has(i)
    const need = l.colors[i]
    const missing = need & ~r.received[i]
    const label = !need
      ? avoid
        ? '避开'
        : '照亮'
      : ok
        ? '已点亮'
        : ['', '缺红光', '缺蓝光', '缺红蓝'][missing] + ' · '
    tasks +=
      '<span class="goal ' +
      (ok ? 'ok' : avoid ? 'bad' : '') +
      '">' +
      icon(ok ? 'check' : avoid ? 'moon' : 'sun') +
      label +
      l.objects[i] +
      '</span>'
  }
  $('#tasks').innerHTML = tasks
  const devices = []
  if (Object.keys(l.filters).length) {
    devices.push('<span><b class="red">●</b> 红光　<b class="blue">■</b> 蓝光</span>')
    if (!t.turn)
      devices.push(t.need.some((i) => l.colors[i] === 3) ? '紫藤吸收红蓝两束光' : '滤片会改变光色')
  } else {
    if (l.prism !== undefined) devices.push('<span><b>◆</b> 分光晶 · 直行并反射</span>')
    if (l.gates.length) devices.push('<span class="gate"><b>◎</b> 星门 · 原方向穿出</span>')
  }
  if (t.turn)
    devices.unshift(
      '<span class="clockLabel">' + (t.turn === 1 ? '╲' : '╱') + ' 铜钟镜 · 随时间转向</span>',
    )
  $('#devices').innerHTML = devices.join('')
  document.body.classList.toggle('extended', devices.length > 0)
  $('main').inert = finish
  $('header').inert = finish
  $('#times').classList.toggle('three', l.times.length === 3)
  $('#times').replaceChildren()
  if (l.times.length > 1)
    l.times.forEach((v, i) => {
      let b = document.createElement('button')
      b.innerHTML = '<canvas width="70" height="30"></canvas>' + v.hour + (view[i].ok ? ' ✓' : '')
      b.setAttribute('aria-pressed', String(i === slot))
      if (i === slot) b.className = 'active'
      b.onclick = () => {
        slot = i
        render()
      }
      $('#times').append(b)
      ctx = b.firstChild.getContext('2d')
      box(0, 0, 70, 30, ink)
      for (let k of l.walls) box((k % 7) * 10, Math.floor(k / 7) * 10, 9, 9, wood)
      for (let k of v.need) box((k % 7) * 10 + 2, Math.floor(k / 7) * 10 + 2, 6, 6, '#68d9b1')
      for (let k of v.avoid) box((k % 7) * 10 + 2, Math.floor(k / 7) * 10 + 2, 6, 6, '#eb6159')
      for (const k of [...l.gates, l.prism].filter((k) => k !== undefined))
        box((k % 7) * 10 + 2, Math.floor(k / 7) * 10 + 2, 6, 6, k === l.prism ? '#ff84ca' : '#67cdff')
      for (const [k, c] of Object.entries(l.filters))
        box((k % 7) * 10 + 2, Math.floor(k / 7) * 10 + 2, 6, 6, c === 1 ? '#ff4566' : '#15bcff')
      if (v.turn) {
        const x = (l.clock % 7) * 10 + 5,
          y = Math.floor(l.clock / 7) * 10 + 5
        line(x - 4, y - v.turn * 4, x + 3, y + v.turn * 3, '#6affdf', 2)
      }
      for (const segment of view[i].paths)
        segment.forEach(([x, y], j, p) => {
          if (j)
            line(
              p[j - 1][0] * 10 + 5,
              p[j - 1][1] * 10 + 5,
              x * 10 + 5,
              y * 10 + 5,
              [gold, '#ff4566', '#15bcff'][segment.color],
              2,
            )
        })
    })
}
let moving = false
function edit(fn, i) {
  historyList.push(m)
  redoList = []
  m = { ...m }
  fn(m)
  selected = i
  sound()
  render()
}
function moveTo(from, to) {
  edit((a) => {
    a[to] = a[from]
    delete a[from]
  }, to)
}
function tap(i) {
  if (moving && !m[i]) return moveTo(selected, i)
  if (m[i]) return edit((a) => (a[i] *= -1), i)
  if (Object.keys(m).length < l.max) return edit((a) => (a[i] = 1), i)
  if (selected !== null) return moveTo(selected, i)
  $('#guide').textContent = '镜子用完了，拖动已有镜子换位置。'
}
tiles.onpointerdown = (e) => {
  if (!e.target.dataset.i || drag) return
  drag = { i: +e.target.dataset.i, id: e.pointerId }
  tiles.setPointerCapture(e.pointerId)
}
const under = (e) => document.elementFromPoint(e.clientX, e.clientY)
tiles.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  $('.over')?.classList.remove('over')
  const b = under(e)
  if (b?.dataset.i) b.classList.add('over')
  const j = Number(b?.dataset.i)
  if (drag.target === j) return
  drag.target = j
  preview = null
  if (m[drag.i] && l.free.includes(j) && !m[j]) {
    preview = { ...m, [j]: m[drag.i] }
    delete preview[drag.i]
  }
  updatePaths(preview ? l.times.map((t) => trace(l, t, preview)) : results)
  paint(performance.now())
}
tiles.onpointercancel = () => {
  if (preview) updatePaths(results)
  drag = preview = null
  paint(performance.now())
  $('.over')?.classList.remove('over')
}
tiles.onpointerup = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const i = drag.i,
    j = Number(under(e)?.dataset.i)
  tiles.onpointercancel()
  if (i === j) tap(i)
  else if (m[i] && l.free.includes(j) && !m[j]) moveTo(i, j)
}
function shiftTime(delta) {
  if (l.times.length < 2 || finish || drag || dialog.open) return
  slot = Math.max(0, Math.min(l.times.length - 1, slot + delta))
  render()
}
document.addEventListener('keydown', (e) => {
  if (!e.altKey && !e.metaKey && !e.ctrlKey && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    shiftTime(e.key === 'ArrowLeft' ? -1 : 1)
})
let tx
$('#times').onpointerdown = (e) => (tx = e.clientX)
$('#times').onpointerup = (e) => {
  if (Math.abs(tx - e.clientX) > 20) {
    shiftTime(e.clientX < tx ? 1 : -1)
  }
}
function travel(from, to) {
  if (!from.length || drag || finish) return
  to.push(m)
  m = from.pop()
  selected = null
  render()
}
$('#undo').onclick = () => travel(historyList, redoList)
$('#redo').onclick = () => travel(redoList, historyList)
document.addEventListener('keydown', (e) => {
  if (dialog.open || finish || drag || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return
  e.preventDefault()
  $(e.shiftKey ? '#redo' : '#undo').click()
})
$('#reset').onclick = () =>
  edit((a) => {
    for (let k in a) delete a[k]
  }, null)
$('#send').onclick = () => {
  if (!results.every((r) => r.ok)) return
  finish = true
  selected = null
  start = performance.now()
  if (!state.done.includes(level)) state.done.push(level)
  if (level === 5) slot = 1
  const replayDay = l.clock !== undefined && !reduce.matches
  if (replayDay) {
    slot = 0
    for (let i = 1; i < l.times.length; i++)
      setTimeout(() => {
        slot = i
        render()
        sound(660 + i * 110)
      }, i * 720)
  }
  render()
  ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => sound(f, 0.65), i * 120))
  if (level === 0 || level === 5) {
    for (let i = 0; i < 12; i++) setTimeout(() => sound(52 + (i % 3), 0.24, 'triangle'), 480 + i * 70)
  }
  const n = level
  setTimeout(
    () => {
      if (!finish || level !== n) return
      show(l.title + ' · 回信', l.reply, [
        ['委托簿', collection],
        level < levels.length - 1
          ? ['下一关', () => change(level + 1)]
          : ['再玩一次', () => change(level, true)],
      ])
    },
    reduce.matches ? 50 : replayDay ? l.times.length * 720 : level === 5 ? 1900 : 950,
  )
}
sky()
window.addEventListener('resize', sky)
updateSound()
render()
let last = 0
function tick(ms) {
  if (!reduce.matches && ms - last > 65 && !dialog.open) {
    paint(ms)
    last = ms
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
