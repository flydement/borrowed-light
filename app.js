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
let state = { done: [], level: 0, m: {}, mute: false }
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
  slot = 0,
  selected = null,
  historyList = [],
  results,
  drag,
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
    '点地板放下镜子，再点镜子转向。拖动镜子可以换位置，也可以点下方的「移动」或「收回」。<p>让阳光穿过所有太阳标记，避开月亮标记。家具会挡光。目标出现绿色对勾时，就满足了这一项。</p>点击关卡名阅读来信。第四关起，可点按或滑动时间预览，两段时间共用一套镜子。',
    [['开始借光']],
  )
$('#title').onclick = () => show('第 ' + (level + 1) + ' 封委托 · ' + l.title, l.letter, [['收好来信']])
$('#hint').onclick = () =>
  show('一点提示', l.hint, [
    ['再试一次'],
    [
      '查看摆法',
      () =>
        show(
          '从左到右数七列',
          Object.entries(l.solution)
            .map(
              ([i, d]) =>
                '第 ' +
                (Math.floor(i / 7) + 1) +
                ' 行，第 ' +
                ((i % 7) + 1) +
                ' 列　' +
                (d === 1 ? '╲' : '╱'),
            )
            .join('<br>'),
          [['知道了']],
        ),
    ],
  ])
function change(n) {
  level = n
  l = levels[n]
  m = {}
  slot = 0
  selected = null
  historyList = []
  finish = false
  render()
}
$('#prev').onclick = () => change(level - 1)
$('#next').onclick = () => change(level + 1)
function collection() {
  show('老街委托簿　' + state.done.length + ' / 6', '<div class="building"></div>')
  levels.forEach((v, i) => {
    const b = document.createElement('button'),
      done = state.done.includes(i)
    b.innerHTML =
      '<canvas width="336" height="196"></canvas>' + (done ? '✓ ' : '0' + (i + 1) + ' ') + v.title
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
            ['重玩', () => change(i)],
            ['返回', collection],
          ])
        : (dialog.close(), i !== level && change(i))
  })
}
$('#levels').onclick = collection
function paint(ms) {
  scene(
    board,
    l,
    m,
    l.times[slot],
    results[slot],
    selected,
    finish,
    reduce.matches ? 1800 : ms - start,
    level,
  )
}
function render() {
  document.body.classList.toggle('dual', l.times.length === 2)
  results = l.times.map((t) => trace(l, t, m))
  Object.assign(state, { level, m })
  save()
  $('#prev').disabled = level === 0
  $('#next').disabled = level === 5
  $('#title').innerHTML = '<b>0' + (level + 1) + '</b>' + l.title + icon('mail')
  const t = l.times[slot],
    r = results[slot]
  let tasks = '<time>' + t.hour + '</time>'
  for (const i of [...t.need, ...t.avoid]) {
    const avoid = t.avoid.includes(i),
      ok = r.lit.has(i) !== avoid
    tasks +=
      '<span class="goal ' +
      (ok ? 'ok' : avoid ? 'bad' : '') +
      '">' +
      icon(ok ? 'check' : avoid ? 'moon' : 'sun') +
      (avoid ? '避开' : '照亮') +
      l.objects[i] +
      '</span>'
  }
  $('#tasks').innerHTML = tasks
  $('#times').replaceChildren()
  if (l.times.length > 1)
    l.times.forEach((v, i) => {
      let b = document.createElement('button')
      b.innerHTML = '<canvas width="70" height="30"></canvas>' + v.hour + (results[i].ok ? ' ✓' : '')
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
      results[i].path.forEach(([x, y], j, p) => {
        if (j) line(p[j - 1][0] * 10 + 5, p[j - 1][1] * 10 + 5, x * 10 + 5, y * 10 + 5, gold, 2)
      })
    })
  const left = l.max - Object.keys(m).length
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
let moving = false
function edit(fn, i) {
  historyList.push(m)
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
}
tiles.onpointercancel = () => {
  drag = null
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
let tx
$('#times').onpointerdown = (e) => (tx = e.clientX)
$('#times').onpointerup = (e) => {
  if (Math.abs(tx - e.clientX) > 20) {
    slot = e.clientX < tx ? 1 : 0
    render()
  }
}
$('#undo').onclick = () => {
  m = historyList.pop()
  selected = null
  render()
}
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
        level < 5 ? ['下一关', () => change(level + 1)] : ['再玩一次', () => change(level)],
      ])
    },
    reduce.matches ? 50 : level === 5 ? 1900 : 950,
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
