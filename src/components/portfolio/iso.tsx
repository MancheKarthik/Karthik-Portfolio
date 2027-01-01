import type { ReactNode } from "react"

/*
 * The drawing kit behind Connected Systems and the project schematics: a true isometric projection, so every
 * shape is described in plain x, y and height and all of them agree with each other.
 */
const COS = Math.cos(Math.PI / 6)
const n = (v: number) => Math.round(v * 10) / 10

export type P3 = [x: number, y: number, z?: number]

export const iso = ([x, y, z = 0]: P3) => [n((x - y) * COS), n((x + y) / 2 - z)] as const

export const line = (...points: P3[]) => `M${points.map((p) => iso(p).join(" ")).join("L")}`
const face = (...points: P3[]) => `${line(...points)}Z`

type Solid = { x: number; y: number; z?: number; w: number; d: number; h: number; className?: string; children?: ReactNode }

/** A block centred on x, y and standing on z. Children are drawn on its top face. */
export function Box({ x, y, z = 0, w, d, h, className = "", children }: Solid) {
  const [l, r, b, f, t] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2, z + h]
  return (
    <g className={`iso-solid ${className}`}>
      <path className="iso-left" d={face([l, f, t], [r, f, t], [r, f, z], [l, f, z])} />
      <path className="iso-right" d={face([r, f, t], [r, b, t], [r, b, z], [r, f, z])} />
      <path className="iso-top" d={face([l, b, t], [r, b, t], [r, f, t], [l, f, t])} />
      {children}
    </g>
  )
}

export function Disk({ x, y, z = 0, r, h, children }: { x: number; y: number; z?: number; r: number; h: number; children?: ReactNode }) {
  const [cx, bottom] = iso([x, y, z])
  const top = bottom - h
  const rx = n(r * Math.SQRT2 * COS)
  const ry = n(r * Math.SQRT1_2)
  return (
    <g className="iso-solid">
      <path className="iso-left" d={`M${n(cx - rx)} ${n(top)}V${n(bottom)}A${rx} ${ry} 0 0 0 ${n(cx + rx)} ${n(bottom)}V${n(top)}Z`} />
      <ellipse className="iso-top" cx={cx} cy={n(top)} rx={rx} ry={ry} />
      {children}
    </g>
  )
}

/** A 24 x 24 logo lying flat at the given height. */
export function Mark({ d, x, y, z = 0, size }: { d: string; x: number; y: number; z?: number; size: number }) {
  const k = size / 24
  const [e, f] = iso([x - size / 2, y - size / 2, z])
  return <path className="iso-mark" d={d} transform={`matrix(${[COS * k, k / 2, -COS * k, k / 2].map((v) => v.toFixed(4)).join(" ")} ${e} ${f})`} />
}
