const Light = (() => {
  // Row-major cells, directions east, south, west, north. 1 = backslash, -1 = slash.
  const time = (src, dir, need, avoid = [], hour = '15:00') => ({ src, dir, need, avoid, hour })
  const levels = [
    [
      '午睡',
      2,
      [7, 8, 10, 11, 12, 13, 14, 20],
      { 6: '枕头', 19: '猫垫' },
      [time(0, 0, [19], [6])],
      '橘子老了，跳不上窗台了。能把下午三点的太阳挪到它的垫子上吗？小声点，旁边那位刚下夜班。',
      '今天它终于肯睡自己的窝了。谢谢你，我的椅子又是我的了。',
      '柜子中间是不是留了一条缝？',
      { 2: 1, 16: 1 },
    ],
    [
      '花店开门',
      2,
      [0, 1, 2, 5, 7, 8, 9, 11, 13, 18, 20],
      { 16: '薄荷', 4: '薄荷' },
      [time(14, 0, [16, 4], [], '09:00')],
      '两盆薄荷都想晒太阳。光能穿过叶子，让它们分享同一束晨光吧。',
      '开门的时候，风把薄荷味吹到了街对面。隔壁送来两杯冰茶，留了一杯给你。',
      '让光穿过第一盆薄荷，再向上拐。',
      { 17: -1, 3: -1 },
    ],
    [
      '小小放映厅',
      4,
      [7, 8, 10, 11, 13, 14, 15, 20],
      { 3: '幕布', 6: '入口牌' },
      [time(0, 0, [6], [3])],
      '放映快开始了，门口的灯却坏了。帮我照亮入口牌，可别让银幕上的星空消失。',
      '最后一位观众也找到座位了。今晚的片尾字幕里，我偷偷加上了你的名字。',
      '从幕布下方绕过去，再往上走。',
      { 2: 1, 16: 1, 19: -1, 5: -1 },
    ],
    [
      '早餐与茶',
      2,
      [3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 17],
      { 16: '餐桌', 4: '茶几' },
      [time(0, 0, [16], [], '08:00'), time(20, 2, [4])],
      '早上在左边吃吐司，下午在右边喝茶。两扇窗轮流进光，镜子可得留在原地呀。',
      '早上的黄油化得正好，下午的茶色也漂亮。今天在家坐了一整天，真好。',
      '左边的光往下走，右边的光往上走。',
      { 2: 1, 18: 1 },
    ],
    [
      '倒班的人',
      4,
      [7, 8, 13, 14, 20],
      { 3: '床', 12: '衬衣', 15: '毛巾' },
      [time(0, 0, [12], [3], '08:00'), time(6, 2, [15], [3])],
      '白天是我的睡觉时间。早晨帮我晒晒衬衣，下午再晒毛巾。两个时段都要让床留在阴影里。',
      '睡了个好觉，醒来还有暖烘烘的毛巾。夜班前的这点小幸福，收到了。',
      '让两道光在中间交叉。交叉的格子里不用放镜子。',
      { 2: 1, 9: 1, 4: -1, 18: -1 },
    ],
    [
      '又见橘子',
      3,
      [0, 4, 5, 6, 14, 15, 16, 20],
      { 1: '窗台', 19: '猫垫' },
      [time(13, 2, [1], [], '08:00'), time(7, 0, [19])],
      '给橘子搭了个小台阶。早上它想去窗台看看鸟，下午还想回老地方睡。能再帮一次忙吗？',
      '它跟着太阳走了一整天。现在，整条街的窗都亮了。下次来，记得上楼摸摸它。',
      '让两束相向而来的光，在同一面镜子上分头走。',
      { 3: 1, 10: 1, 17: 1 },
    ],
    [
      '双生花',
      2,
      [6, 7, 8, 10, 11, 13, 14, 15, 19, 20],
      { 12: '铃兰', 18: '雏菊' },
      [time(0, 0, [12, 18])],
      '姐姐的铃兰和我的雏菊总在抢窗边的位置。师傅留下一颗分光晶，说今天两盆都能晒到太阳。',
      '我们把花盆挪在一起，给师傅拍了张合照。连影子都开了两朵花。',
      '一束向下，一束向右。在每朵花的正上方或正左方找转角。',
      { 5: 1, 16: 1 },
      { prism: 2, slope: 1 },
    ],
    [
      '夜场开灯',
      3,
      [0, 1, 6, 12, 13, 14, 15, 16],
      { 5: '星灯', 20: '街灯', 11: '幕布' },
      [time(7, 0, [5, 20], [11], '17:00')],
      '今晚第一场露天电影就要开演了。两盏灯都靠夕阳充电，记得让银幕留在暗处。',
      '街灯亮起来时，前排的孩子还以为电影里的星星跑出来了。',
      '分光后，先让直行的光在幕布前拐向下方。',
      { 2: -1, 10: 1, 17: 1 },
      { prism: 9, slope: -1 },
    ],
    [
      '隔墙花香',
      2,
      [0, 6, 7, 8, 10, 11, 13, 17, 18, 19, 20],
      { 1: '铃兰' },
      [time(14, 0, [1], [], '10:00')],
      '花房中间砌了道墙。两扇蓝色星门连着墙的两侧，光从哪边来，出去时就继续往哪边走。',
      '隔墙传来了花香。原来那边的小姑娘每天都在替我浇花。',
      '从下方进入第一扇星门，让光从另一扇门向上出来。',
      { 16: -1, 5: 1 },
      { gates: [9, 12] },
    ],
    [
      '时差邮局',
      3,
      [5, 6, 7, 8, 9, 20],
      { 13: '星灯', 10: '街灯' },
      [time(0, 0, [13], [], '08:00'), time(14, 0, [10], [], '17:00')],
      '早班邮差认星灯，晚班邮差认街灯。两班人共用一对星门，谁也没见过对方。',
      '今天我在两盏灯底下各放了一张明信片。明早他们就认识了。',
      '让两束光从不同的入口穿过星门，星灯从左边照，街灯可以从上方照。',
      { 3: 1, 11: -1, 18: -1 },
      { gates: [2, 16] },
    ],
    [
      '云上花圃',
      4,
      [2, 5, 6, 7, 13, 14, 15, 20],
      { 4: '雏菊', 12: '铃兰' },
      [time(0, 0, [4, 12])],
      '云上有一块小花圃。把星门和分光晶一起用，让高处和低处的花都能晒到太阳。',
      '种子搭着云回到了老街。等到明年春天，抬头就能看见花。',
      '先去找分光晶，再让其中一束借道星门。',
      { 1: 1, 8: 1, 3: -1, 19: -1 },
      { prism: 10, slope: -1, gates: [11, 16] },
    ],
    [
      '星河灯会',
      4,
      [13, 14, 17, 18],
      { 15: '雏菊', 4: '星灯', 7: '街灯', 1: '铃兰' },
      [time(0, 0, [15, 4], [], '08:00'), time(20, 2, [7, 1], [], '17:00')],
      '早上给雏菊和星灯送光，傍晚轮到街灯和铃兰。把这两束光接起来，我们就能开灯会啦。',
      '今夜老街的每扇窗都挂着一盏星灯。橘子蹲在窗台上，尾巴尖也亮着。',
      '晨光从上面进入分光晶。晚霞沿右侧上行，穿过星门，再向左穿过晶体。',
      { 2: 1, 16: -1, 19: 1, 5: 1 },
      { prism: 9, slope: 1, gates: [11, 3] },
    ],
    [
      '蓝色潮汐',
      3,
      [6, 7, 8, 10, 11, 13, 14, 15, 20],
      { 5: '海螺' },
      [time(0, 0, [5])],
      '这枚海螺只在蓝光下唱歌。让阳光先穿过蓝色滤片，再送回窗边吧。',
      '我把耳朵贴上去，听见了童年那片海。',
      '海螺已经被照亮了，但光的颜色还不对。先向下找蓝色滤片。',
      { 2: 1, 16: 1, 19: -1 },
      { filters: { 9: 2 }, colors: { 5: 2 } },
    ],
    [
      '晚霞染坊',
      2,
      [0, 1, 2, 7, 8, 9, 11, 12, 13, 18, 20],
      { 10: '灯笼', 6: '海螺' },
      [time(14, 0, [10, 6], [], '17:00')],
      '先给纸灯笼染上红霞，再把剩下的光染成海水的颜色。经过新滤片，旧颜色就会被替换。',
      '灯笼映着晚霞，海螺盛着夜色。我把这一天挂在了门口。',
      '同一束光可以换两次颜色。让它从灯笼下方向上走。',
      { 17: -1, 3: -1 },
      { filters: { 15: 1, 4: 2 }, colors: { 10: 1, 6: 2 } },
    ],
    [
      '两岸灯火',
      3,
      [0, 1, 14, 15, 16, 20],
      { 6: '灯笼', 18: '海螺', 13: '幕布' },
      [time(7, 0, [6, 18], [13])],
      '河两岸一边挂红灯笼，一边摆蓝海螺。河心的船在放电影，别照到幕布。',
      '灯亮的那一刻，两岸的人一起鼓掌。电影还没开始呢。',
      '让上方的光去染红，直行的光染蓝后在幕布前转弯。',
      { 2: -1, 12: 1, 19: -1 },
      { prism: 9, slope: -1, filters: { 4: 1, 11: 2 }, colors: { 6: 1, 18: 2 } },
    ],
    [
      '紫藤初开',
      3,
      [6, 7, 8, 10, 11, 13, 14, 15, 20],
      { 18: '紫藤' },
      [time(0, 0, [18])],
      '这株紫藤要同时接到红光和蓝光才肯开花。分光后，让两束光在花架上相遇吧。',
      '两种颜色碰在一起，第一串花就开了。小蜜蜂比我还先发现。',
      '蓝光从左边来，红光从右边来。记得留出花架两侧的转角。',
      { 5: 1, 16: 1, 19: -1 },
      { prism: 2, slope: 1, filters: { 4: 1, 9: 2 }, colors: { 18: 3 } },
    ],
    [
      '海上邮路',
      4,
      [0, 1, 6, 10, 13, 14, 20],
      { 12: '海螺', 17: '灯笼' },
      [time(7, 0, [12, 17])],
      '岛上的灯塔坏了。把光送进星门，先叫醒蓝色海螺，再点亮码头的红灯笼。',
      '船靠岸了。邮差递来一封沾着海盐的信，是给借光师的。',
      '从左往右进入下方的星门。蓝光经过海螺后，还要再向左走。',
      { 8: 1, 15: 1, 5: 1, 19: -1 },
      { gates: [16, 3], filters: { 4: 2, 18: 1 }, colors: { 12: 2, 17: 1 } },
    ],
    [
      '花海归航',
      5,
      [7, 8, 14, 15, 20],
      { 18: '紫藤', 3: '海螺' },
      [time(0, 0, [18], [], '08:00'), time(13, 2, [3], [], '17:00')],
      '来信说，母亲想在清晨看紫藤花开，傍晚听海螺唱歌。两扇窗之间，能不能只借用这五面镜子？',
      '海螺唱到第二段，她就认出了那是儿时的摇篮曲。谢谢你，送我们回到了花开的那年。',
      '早晨把光从上面送进分光晶。傍晚从右侧借用早晨的转角，沿墙向上。',
      { 2: 1, 12: 1, 16: 1, 19: -1, 5: 1 },
      { prism: 9, slope: 1, filters: { 10: 1, 17: 2, 4: 2 }, colors: { 18: 3, 3: 2 } },
    ],
  ].map(([title, max, walls, objects, times, letter, reply, hint, solution, devices = {}]) => {
    const { prism, slope, gates = [], filters = {}, colors = {} } = devices
    const free = Array.from({ length: 21 }, (_, i) => i).filter(
      (i) =>
        !filters[i] &&
        i !== prism &&
        !gates.includes(i) &&
        !walls.includes(i) &&
        !objects[i] &&
        !times.some((t) => t.src === i),
    )
    return {
      title,
      max,
      walls,
      objects,
      times,
      letter,
      reply,
      hint,
      solution,
      free,
      prism,
      slope,
      gates,
      filters,
      colors,
    }
  })
  function trace(l, t, m) {
    const lit = new Set(),
      seen = new Set(),
      paths = [],
      received = {},
      satisfied = new Set()
    // Each segment has a single color. A gate or filter starts a fresh segment.
    function segment(i, color) {
      const points = [[i % 7, Math.floor(i / 7)]]
      points.color = color
      paths.push(points)
      return points
    }
    function visit(i, d, color, p) {
      lit.add(i)
      if (l.gates.includes(i)) {
        i = l.gates[1 - l.gates.indexOf(i)]
        lit.add(i)
        p = segment(i, color)
      }
      if (l.filters?.[i] && color !== l.filters[i]) {
        color = l.filters[i]
        p = segment(i, color)
      }
      received[i] = (received[i] || 0) | color
      if (l.colors?.[i] === 3) return // Wisteria absorbs both rays.
      if (m[i]) d ^= m[i] === 1 ? 1 : 3
      if (i === l.prism) advance(i, d ^ (l.slope === 1 ? 1 : 3), color, segment(i, color))
      advance(i, d, color, p)
    }
    function advance(i, d, color, p) {
      const key = (i * 4 + d) * 3 + color
      if (seen.has(key)) return
      seen.add(key)
      const a = [1, 0, -1, 0][d],
        b = [0, 1, 0, -1][d],
        k = i + a + 7 * b
      if ((i % 7) + a < 0 || (i % 7) + a > 6 || k < 0 || k >= 21 || l.walls.includes(k)) {
        p.push([(i % 7) + a * 0.5, Math.floor(i / 7) + b * 0.5])
        return
      }
      p.push([k % 7, Math.floor(k / 7)])
      visit(k, d, color, p)
    }
    visit(t.src, t.dir, 0, segment(t.src, 0))
    for (const i of t.need) {
      const mask = l.colors?.[i] || 0
      if (lit.has(i) && (received[i] & mask) === mask) satisfied.add(i)
    }
    for (const i of t.avoid) if (!lit.has(i)) satisfied.add(i)
    return { lit, paths, received, satisfied, ok: satisfied.size === t.need.length + t.avoid.length }
  }
  // All levels are tested to require exactly max mirrors.
  function closest(l, current) {
    let best = l.solution,
      cost = Infinity
    const trial = {}
    function search(start, left, distance) {
      if (distance >= cost) return
      if (!left) {
        if (l.times.every((t) => trace(l, t, trial).ok)) {
          best = { ...trial }
          cost = distance
        }
        return
      }
      for (let j = start; j <= l.free.length - left; j++) {
        const i = l.free[j]
        for (const d of [1, -1]) {
          trial[i] = d
          search(j + 1, left - 1, distance + (current[i] === d ? 0 : current[i] ? 1 : 2))
        }
        delete trial[i]
      }
    }
    search(0, l.max, 0)
    return best
  }
  return { levels, trace, closest }
})()
if (typeof module !== 'undefined') module.exports = Light
