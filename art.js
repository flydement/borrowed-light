// Draw at native pixel resolution. All sprites are painted locally.
let ctx, seed
function rand(n) {
  seed = (seed * 16807) % 2147483647
  return Math.floor((seed / 2147483647) * n)
}
function box(x, y, w, h, c) {
  ctx.fillStyle = c
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}
function line(x, y, a, b, c, w = 1) {
  const steps = Math.max(Math.abs(x - a), Math.abs(y - b), 1)
  for (let i = 0; i <= steps; i++) box(x + ((a - x) * i) / steps, y + ((b - y) * i) / steps, w, w, c)
}
function oval(x, y, w, h, c) {
  for (let k = -h; k <= h; k++) {
    let r = Math.round(w * Math.sqrt(1 - (k / (h + 0.3)) ** 2))
    box(x - r, y + k, 2 * r + 1, 1, c)
  }
}
function grad(x, y, w, h, colors) {
  let g = ctx.createLinearGradient(0, y, 0, y + h)
  colors.forEach((c, i) => g.addColorStop(i / (colors.length - 1), c))
  box(x, y, w, h, g)
}
function glow(x, y, r, c) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, c)
  g.addColorStop(1, c.slice(0, 7) + '00')
  box(x - r, y - r, r * 2, r * 2, g)
}
function sky() {
  const canvas = document.querySelector('#sky')
  const W = (canvas.width = Math.max(240, Math.round(innerWidth / 2.6))),
    H = (canvas.height = Math.round(innerHeight / 2.6))
  ctx = canvas.getContext('2d')
  seed = 381
  grad(0, 0, W, H, ['#353167', '#665399', '#c680aa', '#ffae8a', '#ffcb87', '#945789'])
  for (let i = 0; i < W * 0.25; i++) {
    const x = rand(W),
      y = rand(H * 0.39)
    box(x, y, 1, 1, '#fff3d3aa')
    if (rand(9) === 0) {
      box(x - 1, y, 3, 1, '#ffe9ab')
      box(x, y - 1, 1, 3, '#fff2cc')
    }
  }
  let mx = Math.floor(W * 0.165),
    my = Math.floor(H * 0.19)
  glow(mx, my, 31, '#ffde9c4d')
  for (let y = -10; y <= 10; y++)
    for (let x = -10; x <= 10; x++)
      if (x * x + y * y <= 100 && (x - 4) ** 2 + (y + 4) ** 2 > 88) box(mx + x, my + y, 1, 1, '#ffe9ac')
  for (let i = 0; i < 23; i++) {
    let x = rand(W),
      y = H * (0.28 + rand(37) / 100),
      s = 8 + rand(18)
    ctx.globalAlpha = 0.2 + rand(3) / 10
    for (let j = -3; j <= 3; j++) {
      const h = Math.max(2, rand(s) + 3 - Math.abs(j) * 3)
      for (let k = 0; k < h; k += 2) {
        let r = Math.ceil(s * Math.sqrt(1 - (k / h) ** 2))
        box(x + j * s - r, y - k, 2 * r, 2, k > h - 4 ? '#ffd4ae' : '#f999ac')
      }
    }
    box(x + rand(40), y + 4, s, 1, '#ffe0ab')
  }
  ctx.globalAlpha = 1
  for (let layer = 0; layer < 3; layer++) {
    const c = ['#9b638b', '#684974', '#3c315a'][layer]
    for (let x = -20; x < W;) {
      const w = 12 + rand(18 + layer * 12),
        y = Math.round(H * (0.67 + layer * 0.11)) - rand(50)
      box(x, y, w, H, c)
      box(x + 3, y - 4, 6, 5, c)
      if (rand(2)) line(x + 6, y - 13, x + 6, y, c)
      if (layer === 2) {
        for (let k = 0; k < w / 2; k++)
          box(x + k, y - Math.floor(k * 0.55), w - 2 * k, 2 + Math.floor(k * 0.55), '#342949')
      }
      for (let j = 4; j < w - 4; j += 7)
        for (let k = y + 6; k < H; k += 10)
          box(x + j, k, 3, 5, rand(4) ? '#281f493e' : ['#ffc08d', '#ffb575', '#ffcf87'][layer])
      x += w + rand(4)
    }
  }
  for (let side of [0, 1]) {
    let x = side ? W - 34 : 29,
      y = Math.floor(H * (side ? 0.435 : 0.54)),
      c = '#3a2a51'
    box(x, y, 4, H, c)
    for (let j of [4, 11]) {
      box(x - 10, y + j, 24, 2, c)
      for (let k of [-8, 10]) box(x + k, y + j - 3, 2, 4, c)
      for (let a = -130; a <= 130; a++) box(x + a, y + j + Math.abs(a) * 0.48 - a * a * 0.003, 1, 1, c)
    }
    for (let i = 0; i < 180; i++)
      oval(side ? W - rand(90) : rand(90), H - rand(48), rand(14), rand(12), '#28223f')
  }
  grad(0, H * 0.75, W, H * 0.25, ['#241d4400', '#211931bf'])
}
const ink = '#351e38',
  wood = '#884143',
  gold = '#ffc16c',
  cream = '#fff3bb'
function frame(x, y, w, h, c) {
  box(x + 2, y, w - 4, h, ink)
  box(x, y + 2, w, h - 4, ink)
  box(x + 2, y + 2, w - 4, h - 4, c)
  box(x + 2, y + 2, w - 4, 1, '#ffca8a99')
  box(x + 2, y + h - 4, w - 4, 2, '#3a163a66')
}
function plant(x, y, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  for (let i = -2; i <= 2; i++) {
    const h = 12 + rand(11)
    line(0, -6, i * 4, -h, '#38443e', 2)
    for (let j = 0; j < 3; j++) {
      let u = i * 4 + (j === 1 ? -3 : 2),
        v = -h + j * 3
      oval(u, v, 3, 3, '#244348')
      oval(u, v - 1, 3, 2, ['#559561', '#86b851', '#397565'][rand(3)])
      box(u - 1, v - 3, 2, 1, '#e1df72')
    }
  }
  frame(-7, -10, 14, 11, '#d86243')
  box(-7, -9, 14, 3, '#ffae63')
  box(-4, -6, 2, 4, '#ff9454')
  ctx.restore()
}
function books(x, y, n) {
  for (let i = 0; i < n; i++) {
    const h = 7 + rand(7),
      w = 3 + rand(3)
    box(x, y - h, w, h, ink)
    box(x + 1, y - h, w - 1, h - 1, ['#b84f4c', '#509998', '#df8845', '#6960a3'][rand(4)])
    box(x + 1, y - h + 2, w - 1, 1, '#ffd58d')
    x += w
  }
}
function backdrop(n) {
  seed = 893 + n
  // Timber shell and wallpaper
  frame(14, 12, 308, 176, '#783642')
  frame(21, 17, 294, 164, '#623652')
  const paper = ['#8b4f58', '#497368', '#523d6c', '#ac653f', '#466180', '#8b4f58'][n]
  for (let i = 0; i < 28; i++) {
    box(27 + i * 10, 20, 9, 55, paper)
    box(27 + i * 10, 20, 1, 55, '#ffb38d33')
  }
  box(27, 65, 281, 12, ink)
  box(27, 66, 281, 6, '#aa5850')
  box(27, 66, 281, 1, '#f99761')
  // Bookshelf
  frame(140, 26, 65, 40, '#b56548')
  for (let y of [43, 60]) {
    box(144, y - 13, 57, 14, '#462338')
    books(145, y, 8)
    box(180, y - 7, 18, 7, '#de9557')
    box(187, y - 5, 5, 2, ink)
    box(143, y + 1, 60, 2, '#ed985a')
  }
  plant(191, 27, 0.75)
  // Mountain print
  frame(101, 33, 26, 26, '#fdbb72')
  grad(105, 37, 18, 18, ['#9066a2', '#ffac73'])
  oval(116, 43, 3, 3, '#ffe79c')
  for (let j = 0; j < 18; j++) box(105 + j, 54, 1, -Math.floor(6 + Math.sin(j * 0.55) * 3), '#4b3a64')
  if (n === 1) {
    frame(136, 59, 72, 7, wood)
    for (let i = 0; i < 4; i++) {
      plant(146 + i * 17, 60, 0.8)
      for (let j = 0; j < 3; j++)
        oval(141 + i * 17 + j * 5, 42 + rand(6), 2, 2, ['#ff7491', '#ffdd75', '#ffdabe'][i % 3])
    }
  } else if (n === 2) {
    frame(138, 25, 69, 41, '#8c4250')
    box(142, 29, 61, 31, '#302945')
    for (let i = 0; i < 33; i++) box(143 + rand(59), 30 + rand(27), 1, 1, cream)
    oval(172, 44, 10, 10, gold)
    oval(176, 41, 9, 9, '#302945')
    for (let y = 29; y < 60; y++) {
      const w = 4 + Math.floor(Math.abs(49 - y) * 0.45)
      box(142, y, w, 1, '#c03752')
      box(203 - w, y, w, 1, '#c03752')
    }
  } else if (n === 3) {
    frame(139, 25, 69, 40, '#9d503d')
    for (let y of [37, 54])
      for (let x of [153, 173, 193]) {
        oval(x, y, 7, 7, ink)
        oval(x, y, 6, 6, '#ffe7b0')
        oval(x, y, 4, 4, '#77999a')
        oval(x, y, 3, 3, cream)
      }
  } else if (n === 4) {
    line(134, 26, 212, 26, cream)
    for (let j = 0; j < 4; j++) {
      let x = 137 + 19 * j
      box(x, 27, 16, 28, ink)
      box(x + 1, 28, 14, 25, ['#dc7f74', '#ffe1b4', '#739da5', '#8574ac'][j])
      box(x + 1, 46, 14, 2, cream)
      box(x + 6, 24, 3, 7, wood)
    }
  }
  // Clock
  oval(230, 39, 10, 10, ink)
  oval(230, 39, 8, 8, '#ed9357')
  oval(230, 39, 7, 7, cream)
  line(230, 39, 230, 34, wood)
  // Tall glowing window and curtains
  frame(36, 19, 56, 53, '#c87242')
  grad(40, 23, 48, 44, ['#ff9a52', '#ffda6a', '#fff9b1'])
  oval(61, 46, 11, 11, '#fffccc')
  for (let j = 0; j < 11; j++) box(40 + 4 * j, 66, 4, -rand(11), '#ffb84c')
  box(62, 22, 3, 45, '#cf7146')
  box(39, 42, 50, 3, '#cf7146')
  for (let i = 0; i < 46; i++) {
    let w = 5 + Math.floor(Math.abs(i - 30) * 0.37)
    for (let x of [32, 97 - w]) {
      box(x, 22 + i, w, 1, '#702d42')
      box(x + 1, 22 + i, w - 2, 1, '#c24844')
      box(x + 2, 22 + i, 2, 1, '#ff8750')
    }
  }
  frame(31, 65, 66, 7, '#dc7941')
  plant(88, 66, 0.65)
  // trailing vine and bedside lamp
  frame(254, 40, 44, 7, '#c87242')
  plant(283, 40, 0.78)
  books(257, 40, 4)
  for (let j = 0; j < 9; j++) oval(297 + rand(4), 36 + j * 4, 3, 3, j % 2 ? '#47764d' : '#8aaa52')
  box(256, 56, 3, 12, ink)
  box(251, 64, 13, 3, ink)
  for (let i = 0; i < 10; i++) box(252 - i / 2, 48 + i, 11 + i, 1, i < 8 ? '#ffb855' : '#fff6ac')
  glow(257, 55, 22, '#ffb72e88')
  // Beams and tiled roof
  for (let x of [15, 308]) {
    frame(x, 14, 13, 166, wood)
    box(x + 3, 16, 2, 160, '#dc724c')
  }
  frame(7, 5, 322, 16, '#8a3941')
  for (let i = 0; i < 22; i++) {
    let x = 10 + i * 14 + Math.floor(i / 2)
    frame(x, 3, 16, 14, '#c34e40')
    box(x + 3, 6, 3, 7, '#ed6946')
    box(x + 3, 5, 10, 2, '#ff9960')
  }
  for (let i = 0; i < 280; i++) {
    let y = 19 + Math.round(8 * Math.sin((Math.PI * (i % 70)) / 70))
    box(28 + i, y, 1, 1, ink)
    if (i % 14 === 7) {
      box(28 + i, y, 1, 4, ink)
      oval(28 + i, y + 4, 2, 2, '#ffc145')
      box(28 + i, y + 3, 1, 2, cream)
      glow(28 + i, y + 4, 8, '#ffa92291')
    }
  }
  // Floorboards
  for (let i = 0; i < 12; i++) {
    let y = 74 + i * 9
    box(28, y, 280, 9, '#834147')
    for (let x = 28; x < 308;) {
      let w = Math.min(308 - x, 22 + rand(44))
      box(x, y, w - 1, 8, ['#c37657', '#b66653', '#bf7053', '#cd7a55'][rand(4)])
      box(x, y, w - 1, 1, '#ed965e')
      if (w > 13) box(x + 2, y + 3 + rand(4), rand(w - 6), 1, '#99464366')
      x += w
    }
  }
  frame(12, 181, 312, 11, '#934044')
  box(15, 183, 306, 2, '#e0784e')
  glow(63, 57, 65, '#ffb53069')
}
function furniture(x, y, i) {
  oval(x, y + 12, 18, 4, '#52253c76')
  if (i % 7 === 0 || i % 7 === 6) {
    plant(x, y + 12, 1.3)
    return
  }
  frame(x - 18, y - 10, 36, 24, '#a9553f')
  frame(x - 18, y - 14, 36, 10, '#da7c44')
  if (i % 2) {
    box(x - 15, y - 4, 30, 15, '#502339')
    books(x - 14, y + 10, 6)
  } else
    for (let j of [-1, 6]) {
      frame(x - 16, y + j - 3, 32, 9, '#c86b43')
      box(x - 3, y + j, 6, 2, '#61303b')
      box(x - 2, y + j, 4, 1, gold)
    }
  if (i % 3 === 1) plant(x - 4, y - 10, 0.72)
  else if (i % 3 === 2) books(x - 11, y - 10, 4)
  else {
    box(x - 8, y - 14, 17, 4, '#793854')
    box(x - 7, y - 13, 15, 2, '#ffd88f')
  }
}
function cat(x, y, stretch) {
  const orange = '#f28232'
  ctx.save()
  ctx.translate(x, y)
  if (stretch) ctx.rotate(-0.14)
  oval(4, 3, 11, 8, ink)
  oval(4, 3, 10, 7, orange)
  for (let i of [0, 5, 10]) box(i, -3, 2, 4, '#b94521')
  oval(6, 6, 6, 4, '#ffe4a0')
  oval(-6, 0, 8, 7, ink)
  for (let j of [-13, -4]) {
    for (let k = 0; k < 6; k++) box(j, -10 + k, 2 + k, 1, ink)
    box(j + 1, -7, 2, 4, '#ff9860')
  }
  oval(-6, 0, 7, 6, orange)
  oval(-6, 3, 6, 3, '#fff0bd')
  box(-11, 0, 3, 1, ink)
  box(-5, 0, 3, 1, ink)
  box(-7, 2, 1, 1, '#8b3030')
  for (let i of [-9, -5]) oval(i - (stretch ? 4 : 0), 7, 2, 1, cream)
  line(14, 5, 12, 9, ink, 3)
  line(12, 9, 4, 10, ink, 3)
  line(14, 4, 12, 8, orange, 3)
  line(12, 8, 4, 9, orange, 3)
  box(4, 9, 4, 2, cream)
  ctx.restore()
}
function object(x, y, name, lit, finish, roomIndex, msCat) {
  if (name === '猫垫') {
    oval(x, y + 6, 19, 10, ink)
    oval(x, y + 5, 18, 9, '#cc4544')
    oval(x, y + 4, 16, 7, '#ffad6a')
    oval(x, y + 4, 14, 6, '#d95944')
    if (!finish || roomIndex !== 5) cat(x, y - 2, finish && msCat > 220)
  } else if (name === '枕头' || name === '床') {
    frame(x - 18, y - 21, 36, 38, wood)
    frame(x - 16, y - 16, 32, 29, '#efe0b6')
    oval(x, y - 9, 12, 5, cream)
    oval(x + (lit ? 3 : 0), y - 8, 8, 7, ink)
    oval(x, y - 6, 6, 5, '#fcaa78')
    box(x - 5, y - 7, 3, 1, ink)
    box(x + 1, y - 7, 3, 1, ink)
    frame(x - 17, y - 3, 34, 17, '#7061a4')
    box(x - 15, y - 1, 30, 3, '#c8b0dd')
    for (let i = -10; i <= 10; i += 10) box(x + i, y + 5, 3, 3, '#ecd6c6')
  } else if (name === '薄荷') plant(x, y + 11, 1.25)
  else if (name === '幕布') frame(x - 18, y - 16, 36, 30, '#ece1c8')
  else if (name === '入口牌') {
    frame(x - 16, y - 10, 32, 21, '#388570')
    box(x - 9, y, 18, 2, cream)
    line(x + 4, y - 5, x + 9, y, cream, 2)
    line(x + 4, y + 5, x + 9, y, cream, 2)
  } else if (['衬衣', '毛巾'].includes(name)) {
    frame(x - 17, y - 13, 34, 28, wood)
    box(x - 14, y - 9, 28, 25, '#95524d')
    box(x - 9, y - 11, 18, 20, cream)
    if (name === '衬衣') {
      box(x - 13, y - 10, 26, 7, cream)
      box(x - 2, y - 11, 5, 3, wood)
    } else box(x - 9, y + 3, 18, 3, '#599a99')
  } else {
    frame(x - 16, y - 6, 32, 18, wood)
    frame(x - 18, y - 10, 36, 16, '#f1a45c')
    if (name === '窗台') plant(x + 9, y, 0.68)
    else {
      oval(x, y, 9, 4, cream)
      box(x - 5, y - 8, 9, 7, name === '餐桌' ? '#cb6535' : '#488a85')
    }
  }
}
const pos = ([a, b]) => [48 + a * 40, 92 + b * 36]
const cell = (i) => pos([i % 7, Math.floor(i / 7)])
function scene(canvas, l, m, t, res, selected, finish, ms, roomIndex) {
  ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, 336, 196)
  if (canvas.dataset.level !== String(roomIndex)) {
    const cached = document.createElement('canvas')
    cached.width = 336
    cached.height = 196
    ctx = cached.getContext('2d')
    backdrop(roomIndex)
    canvas.bg = cached
    canvas.dataset.level = roomIndex
    ctx = canvas.getContext('2d')
  }
  ctx.drawImage(canvas.bg, 0, 0)
  seed = 334
  const angle = ((Number(t.hour.slice(0, 2)) - 3) * Math.PI) / 6
  line(230, 39, 230 + Math.round(Math.cos(angle) * 5), 39 + Math.round(Math.sin(angle) * 5), wood)
  for (const i of l.walls) furniture(...cell(i), i)
  const gridOpacity = finish ? Math.max(0, 1 - ms / 450) : 1
  ctx.globalAlpha = gridOpacity
  if (gridOpacity)
    for (const i of l.free) {
      let [x, y] = cell(i)
      box(x - 19, y - 17, 38, 34, '#ffdb9325')
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          let c = selected === i ? '#fffbd4' : '#ffe19cbb'
          box(x + a * 18, y + b * 16, -a * 6, -b, c)
          box(x + a * 18, y + b * 16, -a, -b * 6, c)
        }
      box(x - 1, y - 1, 2, 2, '#ffe0a8a6')
    }
  ctx.globalAlpha = 1
  for (let s of l.times) {
    let [x, y] = cell(s.src)
    x += s.dir === 0 ? -25 : 25
    frame(x - 7, y - 17, 15, 34, wood)
    box(x - 4, y - 14, 9, 28, s === t ? '#fff294' : '#67568d')
    box(x - 4, y, 9, 2, '#ce7b4c')
  }
  for (let i in l.objects) object(...cell(+i), l.objects[i], res.lit.has(+i), finish, roomIndex, ms)
  const path = res.path.map(pos)
  path[0][0] += t.dir === 0 ? -24 : 24
  ctx.globalCompositeOperation = 'lighter'
  for (let j = 1; j < path.length; j++) {
    let [x, y] = path[j - 1],
      [a, b] = path[j]
    for (let [w, c] of [
      [20, '#ff70001c'],
      [12, '#ffa00032'],
      [6, '#ffb00064'],
      [2, '#fff595'],
    ])
      box(
        Math.min(x, a) - (a === x ? w / 2 : 0),
        Math.min(y, b) - (b === y ? w / 2 : 0),
        Math.abs(x - a) || w,
        Math.abs(b - y) || w,
        c,
      )
    let len = Math.abs(a - x) + Math.abs(b - y)
    for (let k = 0; k < len; k += 12) {
      let f = ((k + ms / 55) % len) / len
      box(x + (a - x) * f + rand(5) - 2, y + (b - y) * f + rand(15) - 7, 1 + rand(2), 1, cream)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
  glow(...path[0], 39, '#ffcf35b5')
  for (let i in m) {
    const [x, y] = cell(+i),
      d = m[i]
    if (selected === +i) glow(x, y, 20, '#fff2979c')
    for (let [w, c] of [
      [9, ink],
      [7, gold],
      [5, '#5689a1'],
      [3, '#b7fbff'],
      [1, '#ffffff'],
    ])
      line(x - 11 - (w >> 1), y - d * 11 - (w >> 1), x + 11 - (w >> 1), y + d * 11 - (w >> 1), c, w)
  }
  for (let i of [...t.need, ...t.avoid]) {
    let [x, y] = cell(i),
      avoid = t.avoid.includes(i),
      lit = res.lit.has(i)
    if (lit && !avoid) glow(x, y, 30, '#ffda5873')
    if (finish) continue
    y -= 21
    oval(x, y, 7, 7, ink)
    oval(x, y, 6, 6, lit === avoid ? (avoid ? '#e65043' : '#ffb936') : '#48aa80')
    if (lit !== avoid) {
      line(x - 3, y, x - 1, y + 2, cream, 2)
      line(x - 1, y + 2, x + 3, y - 3, cream, 2)
    } else if (avoid) {
      box(x - 1, y - 4, 2, 5, cream)
      box(x - 1, y + 2, 2, 2, cream)
    } else {
      box(x - 4, y, 9, 1, ink)
      box(x, y - 4, 1, 9, ink)
      box(x - 2, y - 2, 5, 5, ink)
      box(x - 1, y - 1, 3, 3, cream)
    }
  }
  if (finish && roomIndex === 5) {
    const f = Math.min(1, ms / 1600)
    cat(88 + 160 * f, 90 + 72 * f - Math.abs(Math.sin(f * 15)) * 4, true)
  }
}
