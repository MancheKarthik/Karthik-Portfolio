/*
 * One picture, rendered two ways. `study` paints an eye in plain greys; `drawData` reads it as a grid of
 * values and `drawPencil` hatches it by hand. Both sample the same study, so they line up exactly.
 */
export const W = 1000
export const H = 720
const CELL = 14

type Ctx = CanvasRenderingContext2D
type Point = [number, number]
type Study = { tone: (x: number, y: number) => number }
export type Cell = { x: number; y: number; size: number; alpha: number }

const IRIS = { x: 508, y: 372, r: 124 }
const TAU = Math.PI * 2

/** Seeded, so every visit gets the same drawing. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const grey = (v: number, a = 1) => `rgb(${v * 255} ${v * 255} ${v * 255} / ${a})`

// The lids, as cubic curves from the inner corner to the outer one.
const UPPER: Point[] = [[196, 446], [330, 236], [610, 150], [822, 398]]
const LOWER: Point[] = [[196, 446], [350, 560], [650, 590], [822, 398]]

const on = ([a, b, c, d]: Point[], t: number): Point => {
  const s = 1 - t
  const mix = (i: 0 | 1) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]
  return [mix(0), mix(1)]
}

const curve = (c: Ctx, p: Point[], dy = 0) => {
  c.moveTo(p[0][0], p[0][1] + dy)
  c.bezierCurveTo(p[1][0], p[1][1] + dy, p[2][0], p[2][1] + dy, p[3][0], p[3][1] + dy)
}

const almond = () => {
  const path = new Path2D()
  path.moveTo(...UPPER[0])
  path.bezierCurveTo(...UPPER[1], ...UPPER[2], ...UPPER[3])
  path.bezierCurveTo(...LOWER[2], ...LOWER[1], ...LOWER[0])
  return path
}

/** A tapered hair. */
const hair = (c: Ctx, [x, y]: Point, [mx, my]: Point, [ex, ey]: Point, width: number) => {
  c.beginPath()
  c.moveTo(x - width / 2, y)
  c.quadraticCurveTo(mx - width / 3, my, ex, ey)
  c.quadraticCurveTo(mx + width / 3, my, x + width / 2, y)
  c.fill()
}

const lashes = (c: Ctx) => {
  const rand = seeded(11)
  for (let i = 0; i < 58; i++) {
    const t = 0.1 + (i / 57) * 0.89
    const [x, y] = on(UPPER, t)
    const length = (34 + 62 * t) * (0.75 + rand() * 0.4)
    const lean = (t - 0.4) * 1.5 + (rand() - 0.5) * 0.25
    hair(c, [x, y + 4], [x + lean * length * 0.35, y - length * 0.35], [x + lean * length, y - length * 0.85], 7)
  }
  for (let i = 0; i < 34; i++) {
    const t = 0.24 + (i / 33) * 0.7
    const [x, y] = on(LOWER, t)
    const length = (16 + 20 * t) * (0.7 + rand() * 0.5)
    const lean = (t - 0.45) * 1.3
    hair(c, [x, y + 8], [x + lean * length * 0.3, y + 8 + length * 0.6], [x + lean * length, y + 8 + length], 3.5)
  }
}

const brow = (c: Ctx) => {
  const rand = seeded(29)
  for (let i = 0; i < 420; i++) {
    const t = rand()
    const thick = 27 * Math.min(1, t * 5 + 0.45) * (1 - t * 0.72)
    const x = 178 + t * 690
    const y = 150 - Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) * 78 + t * t * 72 + (rand() - 0.5) * 2 * thick
    const length = 34 + rand() * 26
    const rise = 0.95 - t * 1.15
    hair(c, [x, y], [x + length * 0.4, y - length * rise * 0.6], [x + length, y - length * rise * 0.8], 3.4)
  }
}

function study(): Study {
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext("2d", { willReadFrequently: true })!
  c.fillStyle = "#000"
  c.fillRect(0, 0, W, H)

  const glow = (x: number, y: number, rx: number, ry: number, stops: [number, string][]) => {
    c.save()
    c.translate(x, y)
    c.scale(1, ry / rx)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx)
    stops.forEach(([at, color]) => g.addColorStop(at, color))
    c.fillStyle = g
    c.fillRect(-rx, -rx, rx * 2, rx * 2)
    c.restore()
  }
  // Soft edges are built from widening strokes, which every browser draws the same way.
  const soft = (path: () => void, value: number, width: number, strength: number) => {
    for (let i = 12; i > 0; i--) {
      c.beginPath()
      path()
      c.strokeStyle = grey(value, strength / 12)
      c.lineWidth = (width * i) / 12
      c.stroke()
    }
  }
  c.lineCap = "round"

  // Skin, lit from the upper left and lost at the edges.
  glow(500, 350, 500, 350, [[0, grey(0.6)], [0.5, grey(0.5)], [0.8, grey(0.2)], [1, grey(0)]])
  glow(400, 190, 250, 80, [[0, grey(1, 0.24)], [1, grey(1, 0)]])
  glow(440, 610, 270, 70, [[0, grey(1, 0.16)], [1, grey(1, 0)]])
  glow(168, 400, 90, 130, [[0, grey(0, 0.5)], [1, grey(0, 0)]])
  soft(() => curve(c, UPPER, -46), 0, 46, 1.5)
  soft(() => curve(c, LOWER, 50), 0, 34, 0.6)

  // The eyeball, rounded off into both corners and shaded by the lid.
  const shape = almond()
  c.save()
  c.clip(shape)
  c.fillStyle = grey(0.4)
  c.fillRect(0, 0, W, H)
  glow(505, 410, 310, 190, [[0, grey(0.98)], [0.55, grey(0.86)], [1, grey(0.34)]])
  glow(212, 446, 44, 30, [[0, grey(0.5)], [1, grey(0.5, 0)]])

  const { x, y, r } = IRIS
  glow(x, y, r, r, [[0, grey(0.1)], [0.45, grey(0.32)], [0.72, grey(0.55)], [0.88, grey(0.3)], [0.97, grey(0.05)], [1, grey(0.05, 0)]])
  const rand = seeded(5)
  for (let i = 0; i < 170; i++) {
    const a = rand() * TAU
    const from = r * (0.42 + rand() * 0.12)
    const to = r * (0.66 + rand() * 0.24)
    c.beginPath()
    c.moveTo(x + Math.cos(a) * from, y + Math.sin(a) * from)
    c.lineTo(x + Math.cos(a) * to, y + Math.sin(a) * to)
    // Light crosses the eye and gathers opposite the highlight.
    c.strokeStyle = grey(rand() > 0.3 ? 1 : 0, 0.16 + 0.3 * Math.max(0, Math.cos(a - 0.9)))
    c.lineWidth = 1.5 + rand() * 2.5
    c.stroke()
  }
  c.fillStyle = grey(0)
  c.beginPath()
  c.arc(x, y, r * 0.4, 0, TAU)
  c.fill()
  soft(() => curve(c, UPPER, 8), 0, 76, 1.3)
  c.fillStyle = grey(1)
  c.beginPath()
  c.ellipse(x - 42, y - 44, 19, 23, 0.5, 0, TAU)
  c.fill()
  c.restore()

  // Wet rim, lid line, hair.
  soft(() => curve(c, LOWER, 5), 0.85, 11, 1.4)
  soft(() => curve(c, UPPER), 0, 17, 5)
  c.fillStyle = grey(0)
  lashes(c)
  brow(c)

  const { data } = c.getImageData(0, 0, W, H)
  return {
    tone: (px, py) => {
      const ix = px | 0
      const iy = py | 0
      return ix < 0 || iy < 0 || ix >= W || iy >= H ? 0 : data[(iy * W + ix) * 4] / 255
    },
  }
}

/** The study averaged into squares: the brighter the value, the bigger the square. */
function measure({ tone }: Study): Cell[] {
  const cells: Cell[] = []
  for (let x = CELL / 2; x < W; x += CELL) {
    for (let y = CELL / 2; y < H; y += CELL) {
      let sum = 0
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) sum += tone(x + i * 2.8, y + j * 2.8)
      const v = sum / 25
      if (v > 0.02) cells.push({ x, y, size: 2 + (CELL - 4) * v, alpha: 0.25 + 0.75 * v })
    }
  }
  return cells
}

/** Draws the grid with columns arriving from the left. `progress` runs 0 to 1. */
export function drawData(c: Ctx, cells: Cell[], color: string, progress: number) {
  c.clearRect(0, 0, W, H)
  c.fillStyle = color
  for (const { x, y, size, alpha } of cells) {
    const k = Math.min(1, Math.max(0, progress * 1.4 - (x / W)) / 0.4)
    if (!k) continue
    const s = size * k
    c.globalAlpha = alpha * k
    c.fillRect(x - s / 2, y - s / 2, s, s)
  }
  c.globalAlpha = 1
}

/** Short strokes that follow the form: out from the pupil, around the eyeball, along the brow bone. */
export function drawPencil(c: Ctx, { tone }: Study, color: string) {
  const rand = seeded(3)
  const inEye = almond()
  c.strokeStyle = color
  c.lineCap = "round"
  const STEP = 4.4
  for (let gy = 0; gy < H; gy += STEP) {
    for (let gx = 0; gx < W; gx += STEP) {
      let x = gx + (rand() - 0.5) * 7
      let y = gy + (rand() - 0.5) * 7
      const v = tone(x, y)
      const chance = rand()
      if (v < 0.03 || chance > 0.25 + v * 1.1) continue

      const dx = x - IRIS.x
      const dy = y - IRIS.y
      const iris = Math.hypot(dx, dy) < IRIS.r && v < 0.97 && c.isPointInPath(inEye, x * SCALE, y * SCALE)
      // Skin is laid down in two crossing directions, as a hand would.
      const cross = !iris && rand() < 0.3
      const angle = iris ? Math.atan2(dy, dx) : Math.atan2(dx * 0.42, -dy * 1.5) + (cross ? 0.9 : 0.16)
      const wobble = (rand() - 0.5) * 0.24
      const reach = iris ? 3 : 6

      c.beginPath()
      c.moveTo(x, y)
      for (let i = 0; i < reach; i++) {
        x += Math.cos(angle + wobble * i * 0.4) * 3
        y += Math.sin(angle + wobble * i * 0.4) * 3
        // Lift the pencil at an edge, which keeps lashes and lids crisp.
        if (Math.abs(tone(x, y) - v) > 0.16) break
        c.lineTo(x, y)
      }
      c.globalAlpha = Math.min(1, 0.1 + v * 0.85)
      c.lineWidth = 0.7 + v * 1.1 + rand() * 0.4
      c.stroke()
    }
  }
  c.globalAlpha = 1
}

/** Canvas pixels per unit of the picture. */
export const SCALE = 2

export function prepare() {
  const picture = study()
  return { picture, cells: measure(picture) }
}
