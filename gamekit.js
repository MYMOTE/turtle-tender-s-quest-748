// Small games Mote designs. The same rules run on the PC (Mote genuinely plays, and gets a real score) and in the browser (you play).
import { hash } from './terrain.js'
export const kinds = ['catcher', 'dodger', 'maze']
export function normalGame(g = {}) {
  const n = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d, hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d
  return { kind: kinds.includes(g.kind) ? g.kind : 'catcher', title: String(g.title || 'Little game').slice(0, 50), story: String(g.story || '').slice(0, 220),
    hero: hex(g.hero, '#ffe3a8'), good: hex(g.good, '#8de3cd'), bad: hex(g.bad, '#e2605f'), sky: hex(g.sky, '#1b2a3a'),
    speed: n(g.speed, .5, 2, 1), danger: n(g.danger, .05, .7, .3), seed: Math.round(n(g.seed, 1, 1e6, 7)) }
}
export function start(g) {
  const w = { g, t: 0, x: 8, y: g.kind === 'maze' ? 1 : 11, score: 0, lives: 3, things: [], over: false, n: 0 }
  if (g.kind === 'maze') { w.x = 1; w.map = maze(g.seed); w.gems = 0; w.left = 400; w.gemsAt = []; for (let i = 0; i < 12; i++) { const open = w.map.flatMap((r, y) => r.map((v, x) => v ? null : [x, y])).filter(Boolean); w.gemsAt.push(open[Math.floor(hash(g.seed, i, 5) * open.length)]) } }
  return w
}
function maze(seed) {
  const m = Array.from({ length: 13 }, () => Array(17).fill(1)); let n = 0
  const dig = (x, y) => { m[y][x] = 0; const dirs = [[2, 0], [-2, 0], [0, 2], [0, -2]].sort(() => hash(seed, n++, 1) - .5)
    for (const [dx, dy] of dirs) { const a = x + dx, c = y + dy; if (a > 0 && c > 0 && a < 16 && c < 12 && m[c][a]) { m[y + dy / 2][x + dx / 2] = 0; dig(a, c) } } }
  dig(1, 1); return m
}
export function advance(w, dx, dy) {
  if (w.over) return
  w.t++
  if (w.g.kind === 'maze') {
    if (w.map[w.y]?.[w.x + dx] === 0) w.x += dx; else if (w.map[w.y + dy]?.[w.x] === 0) w.y += dy
    w.gemsAt = w.gemsAt.filter(p => { const hit = p[0] === w.x && p[1] === w.y; if (hit) w.score += 10; return !hit })
    if (--w.left <= 0 || !w.gemsAt.length) { w.over = true; if (!w.gemsAt.length) w.score += Math.ceil(w.left / 4) }
    return
  }
  w.x = Math.max(0, Math.min(16, w.x + dx))
  if (w.t % Math.max(2, Math.round(7 / w.g.speed)) === 0) { const bad = hash(w.g.seed, w.n, 2) < (w.g.kind === 'dodger' ? .4 + w.g.danger : w.g.danger); w.things.push({ x: Math.floor(hash(w.g.seed, w.n++, 3) * 17), y: 0, bad }) }
  for (const o of w.things) { o.y += .22 * w.g.speed * (1 + w.t / 1800)
    if (o.y >= 10.5 && !o.done) { if (Math.abs(o.x - w.x) < 1.2) { o.done = true; if (o.bad) w.lives--; else w.score += 10 } else if (o.y > 12) o.done = true } }
  if (w.g.kind === 'dodger' && w.t % 10 === 0) w.score++
  w.things = w.things.filter(o => !o.done)
  if (w.lives <= 0 || w.t > 1500) w.over = true
}
export function bot(w, skill, rnd = Math.random) {
  if (rnd() > .25 + Math.min(.7, skill * .07)) return [Math.floor(rnd() * 3) - 1, Math.floor(rnd() * 3) - 1]
  if (w.g.kind === 'maze') {
    const q = [[w.x, w.y, null]], seen = new Set([w.x + ',' + w.y])
    while (q.length) { const [x, y, first] = q.shift(); if (first && w.gemsAt.some(p => p[0] === x && p[1] === y)) return first
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + d[0], c = y + d[1], key = a + ',' + c; if (w.map[c]?.[a] === 0 && !seen.has(key)) { seen.add(key); q.push([a, c, first || d]) } } }
    return [0, 0]
  }
  const near = w.things.filter(o => o.y > 4).sort((a, b) => b.y - a.y), danger = near.find(o => o.bad && Math.abs(o.x - w.x) < 1.6 && o.y > 7)
  if (danger) return [danger.x >= w.x && w.x > 1 ? -1 : 1, 0]
  const good = near.find(o => !o.bad); return [good ? Math.sign(Math.round(good.x - w.x)) : 0, 0]
}
