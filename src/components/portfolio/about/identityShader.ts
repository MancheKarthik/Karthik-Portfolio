/**
 * The "Logic meets imagination" surface: one full-stage quad, raw WebGL, no library.
 * Three words are packed into the R, G and B channels of a single texture. Left of the seam they
 * are sampled into a pixel grid on ink; right of it they are hatched in graphite on paper.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `
precision highp float;
uniform sampler2D uWords;
uniform vec2 uRes, uPointer;
uniform float uSeam, uFinale, uMorph, uTime, uVelocity, uCell, uHover;
uniform vec3 uInk, uBone, uAccent;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.3) * .3 + noise(p * 4.3 + 1.7) * .15; }

float logicWord(vec2 uv){ vec3 w = texture2D(uWords, uv).rgb; return mix(w.r, w.b, uFinale); }
float artWord(vec2 uv){
  vec3 w = texture2D(uWords, uv).rgb;
  float gate = smoothstep(uMorph * 1.3 - .3, uMorph * 1.3, fbm(uv * vec2(9., 5.)) );
  return mix(w.b, w.g, uMorph <= 0. ? 1. : uMorph >= 1. ? 0. : gate);
}

// Pencil strokes along direction a: spacing s, thickness from pressure.
float hatch(vec2 px, float a, float s, float pressure){
  vec2 d = vec2(cos(a), sin(a));
  float across = dot(px, vec2(-d.y, d.x));
  float along = dot(px, d);
  across += (noise(vec2(along * .012, floor(across / s) * 3.1)) - .5) * s * .9;
  float id = floor(across / s);
  float grain = noise(vec2(along * .35, id * 7.)) * .5 + noise(px * .9) * .5;
  float edge = abs(fract(across / s) - .5) * 2.;
  float w = pressure * (.72 + .28 * noise(vec2(along * .02, id)));
  return smoothstep(w, w - .28, edge) * smoothstep(.16, .5, grain);
}

void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uRes;
  float unit = uCell / 10.;

  // The seam is a torn edge that leans towards the pointer and frays with scroll speed.
  float reach = exp(-pow((uv.y - uPointer.y) * 3.2, 2.)) * uHover;
  float torn = (fbm(vec2(uv.y * 5., uTime * .05)) - .5) * (.075 + uVelocity * .16) + (noise(vec2(uv.y * 70., 3.)) - .5) * .006;
  float seam = uSeam + torn + (uPointer.x - uSeam) * reach * .5;
  float d = uv.x - seam;

  // Logic
  vec2 cell = floor(px / uCell);
  vec2 inCell = abs(fract(px / uCell) - .5);
  vec2 cuv = (cell + .5) * uCell / uRes;
  float lit = logicWord(cuv);
  float near = smoothstep(.22, 0., length((cuv - uPointer) * vec2(uRes.x / uRes.y, 1.))) * uHover;
  float tick = step(.93, hash(cell + floor(uTime * 2.)));
  float r = mix(.07, .4 - tick * .1, lit) + near * mix(.1, .06, lit);
  float dotv = step(max(inCell.x, inCell.y), r);
  float front = smoothstep(.1, 0., abs(d)) * step(.45, hash(cell + 3.));
  vec3 dotc = mix(mix(uBone * .24, uBone, lit), uAccent, max(front * mix(.4, 1., lit), near * lit * .9));
  vec3 logic = mix(uInk, dotc, dotv);

  // Imagination
  vec2 wob = (vec2(fbm(px * .006 / unit), fbm(px * .006 / unit + 9.)) - .5) * (.012 + uVelocity * .05);
  vec2 auv = uv + wob;
  float art = artWord(auv);
  vec2 o = 2.4 * unit / uRes;
  float gx = artWord(auv + vec2(o.x, 0.)) - artWord(auv - vec2(o.x, 0.));
  float gy = artWord(auv + vec2(0., o.y)) - artWord(auv - vec2(0., o.y));
  float outline = smoothstep(.25, .9, length(vec2(gx, gy))) * (.55 + .45 * noise(px * .5 / unit));
  vec2 hp = px / unit;
  float shade = smoothstep(.75, .3, uv.y + (fbm(uv * 4.) - .5) * .35);
  float g = hatch(hp, .95, 6.5, .74) * art;
  g = max(g, hatch(hp + 40., .42, 7.5, .3 + shade * .5) * art * shade);
  g = max(g, outline);
  g = max(g, hatch(hp, 1.02, 13., .3) * smoothstep(.13, .0, d) * .32);
  float tooth = noise(hp * .8) * .5 + noise(hp * 1.7) * .5;
  vec3 paper = uBone * (.955 + tooth * .06);
  vec3 graphite = mix(uInk, uInk + .16, tooth);
  float nearA = smoothstep(.2, 0., length((uv - uPointer) * vec2(uRes.x / uRes.y, 1.))) * uHover;
  vec3 imagination = mix(paper, mix(graphite, uAccent, nearA * .85), g);

  float side = smoothstep(-.0008, .0008, d);
  vec3 col = mix(logic, imagination, side);
  col *= 1. - smoothstep(.022, 0., -d) * (1. - side) * .75;
  gl_FragColor = vec4(col, 1.);
}`

export type ShaderState = {
  seam: number
  finale: number
  morph: number
  velocity: number
  hover: number
  px: number
  py: number
}

export type IdentityShader = {
  resize: () => void
  render: (time: number, state: ShaderState) => void
  destroy: () => void
}

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

/** Returns null when WebGL or shader compilation is unavailable; the CSS version stays in place. */
export function createIdentityShader(canvas: HTMLCanvasElement, words: [string, string, string]): IdentityShader | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" })
  if (!gl) return null

  const program = gl.createProgram()!
  const shaders = [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ].map(([type, source]) => {
    const shader = gl.createShader(type as number)!
    gl.shaderSource(shader, source as string)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    return shader
  })
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Identity shader unavailable:", shaders.map((s) => gl.getShaderInfoLog(s)).join("\n"))
    return null
  }
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = {
    res: at("uRes"), pointer: at("uPointer"), seam: at("uSeam"), finale: at("uFinale"), morph: at("uMorph"),
    time: at("uTime"), velocity: at("uVelocity"), cell: at("uCell"), hover: at("uHover"),
  }
  const css = getComputedStyle(document.documentElement)
  gl.uniform3fv(at("uInk"), hexToRgb(css.getPropertyValue("--bg-primary").trim()))
  gl.uniform3fv(at("uBone"), hexToRgb(css.getPropertyValue("--text-primary").trim()))
  gl.uniform3fv(at("uAccent"), hexToRgb(css.getPropertyValue("--accent-primary").trim()))

  const paintWords = (w: number, h: number) => {
    const board = document.createElement("canvas")
    board.width = w
    board.height = h
    const ctx = board.getContext("2d")!
    const family = getComputedStyle(canvas).fontFamily
    ctx.fillStyle = "#000"
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = "lighter"
    ctx.textAlign = "center"
    ctx.textBaseline = "alphabetic"
    words.forEach((word, i) => {
      ctx.font = `700 100px ${family}`
      const size = Math.min((w * 0.9 * 100) / ctx.measureText(word).width, h * 0.58)
      ctx.font = `700 ${size}px ${family}`
      const m = ctx.measureText(word)
      ctx.fillStyle = ["#f00", "#0f0", "#00f"][i]
      ctx.fillText(word, w / 2, h * 0.47 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
    })
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, board)
  }

  const resize = () => {
    // 1.5 is plenty for hatching and halves the fragment cost on retina screens.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    if (!w || !h || (w === canvas.width && h === canvas.height)) return
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
    gl.uniform2f(u.res, w, h)
    gl.uniform1f(u.cell, Math.round(10 * dpr))
    paintWords(w, h)
  }
  resize()

  return {
    resize,
    render: (time, s) => {
      gl.uniform1f(u.time, time)
      gl.uniform1f(u.seam, s.seam)
      gl.uniform1f(u.finale, s.finale)
      gl.uniform1f(u.morph, s.morph)
      gl.uniform1f(u.velocity, s.velocity)
      gl.uniform1f(u.hover, s.hover)
      gl.uniform2f(u.pointer, s.px, s.py)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy: () => {
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      shaders.forEach((s) => gl.deleteShader(s))
      gl.deleteProgram(program)
    },
  }
}
