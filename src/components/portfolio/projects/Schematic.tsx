import type { ReactNode } from "react"
import type { SchematicId } from "@/data/portfolio"
import { Box, Disk, line } from "../iso"

/*
 * Stand-ins for projects without screenshots, drawn with the same kit as the hero. They show what kind of thing a
 * project is, carry no data, are labelled as illustrations, and give way as soon as there are `shots` or a `video`.
 */
export function Schematic({ id }: { id: SchematicId }) {
  return (
    <svg className="schematic media__fill" viewBox={FRAMES[id]} preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
      {DRAWINGS[id]}
    </svg>
  )
}

/** Each drawing centred, with room around it for the preview to drift and crop. */
const FRAMES: Record<SchematicId, string> = {
  knowledge: "-480 -325 940 588",
  storefront: "-495 -325 940 588",
}

const page = [-26, -14, -2, 10]

const DRAWINGS: Record<SchematicId, ReactNode> = {
  // Documents go in, one core reads them all, actions come out.
  knowledge: (
    <>
      <path className="schematic__wire" d={line([-210, -100], [-110, -100], [-110, -40], [-60, -40])} />
      <path className="schematic__wire" d={line([-210, 0], [-60, 0])} />
      <path className="schematic__wire" d={line([-210, 100], [-110, 100], [-110, 40], [-60, 40])} />
      <path className="schematic__wire is-live" d={line([80, 0], [150, 0], [150, -100], [190, -100])} />
      <path className="schematic__wire is-live" d={line([80, 0], [190, 0])} />
      <path className="schematic__wire is-live" d={line([150, 0], [150, 100], [190, 100])} />
      {[-100, 0, 100].map((y, i) => (
        <g key={y}>
          {[0, 9, 18, 27].slice(0, 4 - (i % 2)).map((z) => (
            <Box key={z} x={-235} y={y} z={z} w={64} d={76} h={3}>
              {z === (i % 2 ? 18 : 27) &&
                page.map((v, k) => (
                  <path key={v} className="iso-detail" d={line([-257, y + v, z + 3], [k === 3 ? -232 : -213, y + v, z + 3])} />
                ))}
            </Box>
          ))}
        </g>
      ))}
      <Box x={0} y={0} z={-8} w={170} d={170} h={8} />
      <Box x={0} y={0} z={12} w={128} d={128} h={14} />
      <Box x={0} y={0} z={40} w={92} d={92} h={12} />
      <Disk x={0} y={0} z={66} r={26} h={10} />
      {[-100, 0, 100].map((y) => (
        <Box key={y} x={225} y={y} w={54} d={54} h={26}>
          <path className="iso-detail is-live" d={line([213, y + 1, 26], [222, y + 10, 26], [239, y - 9, 26])} />
        </Box>
      ))}
    </>
  ),
  // A shelf of products, and the line that picks from it, packs and sends.
  storefront: (
    <>
      <Box x={-105} y={0} z={-8} w={290} d={290} h={8} />
      <path className="schematic__wire is-live" d={line([40, 0], [330, 0])} />
      <path className="schematic__wire" d={line([40, -26], [330, -26])} />
      <path className="schematic__wire" d={line([40, 26], [330, 26])} />
      {[-90, 0, 90].flatMap((dx, i) =>
        [-90, 0, 90].map((y, j) => {
          const h = [44, 24, 58, 30, 52, 20, 24, 40, 32][i * 3 + j]
          const x = -105 + dx
          return (
            <Box key={`${dx} ${y}`} x={x} y={y} w={60} d={60} h={h}>
              <path className="iso-detail" d={line([x, y - 30, h], [x, y + 30, h], [x, y + 30, h * 0.55])} />
            </Box>
          )
        }),
      )}
      {[110, 200, 290].map((x) => (
        <Box key={x} x={x} y={0} z={3} w={40} d={40} h={30}>
          <path className="iso-detail is-live" d={line([x - 9, 1, 33], [x - 2, 8, 33], [x + 10, -7, 33])} />
        </Box>
      ))}
    </>
  ),
}
