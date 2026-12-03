import { start, advance } from './gamekit.js'
export function playGame(canvas, g, over) {
  const c = canvas.getContext('2d'), keys = {}; let w = start(g), tap = null, n = 0, live = true
  const key = e => { if (e.key.startsWith('Arrow')) { keys[e.key] = e.type === 'keydown'; e.preventDefault() } }
  addEventListener('keydown', key); addEventListener('keyup', key)
  const point = e => { const r = canvas.getBoundingClientRect(); tap = [(e.clientX - r.left) / r.width * 17, (e.clientY - r.top) / r.height * 13]; e.preventDefault() }
  canvas.onpointerdown = e => { if (w.over) w = start({ ...g, seed: g.kind === 'maze' ? g.seed : Math.random() * 1e6 | 0 }); else point(e) }; canvas.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') point(e) }; canvas.onpointerup = () => { tap = null }
  const timer = setInterval(() => {
    if (!live) return; n++
    let dx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), dy = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)
    if (tap) { const ex = tap[0] - .5 - w.x, ey = tap[1] - .5 - w.y; if (g.kind === 'maze') { if (Math.abs(ex) > Math.abs(ey)) { dx = Math.sign(ex); dy = 0 } else { dx = 0; dy = Math.sign(ey) } } else dx = Math.abs(ex) > .5 ? Math.sign(ex) : 0 }
    if (!w.over && (g.kind !== 'maze' || n % 4 === 0)) { advance(w, g.kind === 'maze' ? dx : dx * .45, dy); if (w.over) over?.(w.score) }
    const S = canvas.width / 17; c.fillStyle = g.sky; c.fillRect(0, 0, canvas.width, canvas.height); const dot = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc((x + .5) * S, (y + .5) * S, r * S, 0, 7); c.fill() }
    if (w.map) { w.map.forEach((r, y) => r.forEach((v, x) => { if (v) { c.fillStyle = g.bad; c.fillRect(x * S, y * S, S, S) } })); w.gemsAt.forEach(([x, y]) => dot(x, y, .25, g.good)) } else for (const o of w.things) o.bad ? (c.fillStyle = g.bad, c.fillRect((o.x + .15) * S, (o.y + .15) * S, S * .7, S * .7)) : dot(o.x, o.y, .35, g.good)
    dot(w.x, w.y, .42, g.hero); dot(w.x - .14, w.y - .05, .07, '#18242b'); dot(w.x + .14, w.y - .05, .07, '#18242b'); c.fillStyle = '#fff'; c.font = `${S * .7}px system-ui`; c.fillText(`${w.score}${w.map ? '  ·  ' + w.left : '  ' + '♥'.repeat(Math.max(0, w.lives))}`, S * .4, S * .8)
    if (w.over) { c.fillStyle = '#000a'; c.fillRect(0, 0, canvas.width, canvas.height); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(`Score ${w.score}. Tap to play again`, canvas.width / 2, canvas.height / 2); c.textAlign = 'start' }
  }, 33)
  return () => { live = false; clearInterval(timer); removeEventListener('keydown', key); removeEventListener('keyup', key) }
}
