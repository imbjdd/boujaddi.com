import { Group } from 'three'

import { Voxels } from '#/voxel/voxels'
import type { Voxel } from '#/voxel/voxels'

const rad = Math.PI / 180

const box = (
  color: string,
  ...[x, y, z, w, h, d]: [number, number, number, number, number, number]
): Voxel => ({ color, at: [x, y, z], size: [w, h, d] })

const fur = '#f08a2c'
const cream = '#fff3df'
const dark = '#1d1a1a'
const red = '#e02f2a'

const shibaBody = [
  box(fur, 0, -0.45, -0.15, 0.95, 1.05, 0.95),
  box(cream, 0, -0.45, 0.33, 0.6, 0.8, 0.1),
  box(red, 0, 0.05, 0.02, 1.15, 0.2, 1.15),
  box(red, 0.1, -0.16, 0.56, 0.44, 0.28, 0.12),
  box(cream, -0.32, -0.92, 0.45, 0.32, 0.22, 0.42),
  box(cream, 0.32, -0.92, 0.45, 0.32, 0.22, 0.42),
]
const shibaTail = [
  box(fur, 0, 0, 0, 0.28, 0.75, 0.28),
  box(cream, 0, 0.46, 0, 0.3, 0.22, 0.3),
]
const shibaHead = [
  box(fur, 0, 0.62, 0.1, 1.3, 1, 1.05),
  box(cream, 0, 0.4, 0.72, 0.68, 0.44, 0.36),
  box(cream, 0, 0.25, 0.4, 1.1, 0.24, 0.55),
  box(dark, 0, 0.56, 0.93, 0.22, 0.14, 0.1),
  box(dark, -0.36, 0.78, 0.63, 0.15, 0.2, 0.05),
  box(dark, 0.36, 0.78, 0.63, 0.15, 0.2, 0.05),
  box(cream, -0.36, 0.98, 0.63, 0.16, 0.08, 0.04),
  box(cream, 0.36, 0.98, 0.63, 0.16, 0.08, 0.04),
  box(fur, -0.45, 1.26, 0.05, 0.34, 0.36, 0.26),
  box(fur, 0.45, 1.26, 0.05, 0.34, 0.36, 0.26),
]

/** The dog from ergon. The head and tail turn on their own. */
export function shiba() {
  const root = new Group()
  const body = new Voxels(shibaBody)
  const head = new Voxels(shibaHead)
  const tail = new Voxels(shibaTail)
  tail.position.set(-0.55, -0.3, -0.62)
  root.add(body, head, tail)
  return { root, head, tail, parts: [body, head, tail] }
}

// Fifteen degrees per character, starting at the date line.
const land: Record<string, string> = {
  70: '.#######.##..##.########',
  56: '....##.#....##########..',
  42: '....####....#########...',
  28: '.....#.....#####.###....',
  14: '......#....#####.#.#....',
  0: '.......##....##....##...',
  '-14': '.......###...###.....#..',
  '-28': '.......##....##.....###.',
  '-42': '.......#................',
}

/** The globe from hackathon atlas, with a pin on a few cities. */
export function globe() {
  const radius = 1.36
  const voxels: Voxel[] = []
  const tile = (
    color: string,
    lat: number,
    lon: number,
    r: number,
    size: Voxel['size'],
  ) => {
    const p = lat * rad
    const l = lon * rad
    voxels.push({
      color,
      size,
      at: [
        Math.cos(p) * Math.sin(l) * r,
        Math.sin(p) * r,
        Math.cos(p) * Math.cos(l) * r,
      ],
      turn: [-p, l, 0],
    })
  }
  for (let lat = -84; lat <= 84; lat += 14) {
    const around = Math.cos(lat * rad)
    const count = Math.max(4, Math.round(24 * around))
    const width = (2 * Math.PI * (radius + 0.1) * around) / count
    for (let i = 0; i < count; i++) {
      const lon = -180 + (i * 360) / count
      const isLand = land[lat]?.[Math.round((lon + 180) / 15) % 24] === '#'
      const color = isLand
        ? '#43b04e'
        : Math.abs(lat) > 69
          ? '#f4f7ff'
          : '#1f55e8'
      tile(color, lat, lon, isLand ? radius + 0.05 : radius, [
        width,
        0.355,
        0.3,
      ])
    }
  }
  const pins = [
    [48, 2],
    [37, -122],
    [40, -74],
    [6, 8],
    [28, 77],
    [-23, -46],
    [52, 40],
    [35, 139],
  ]
  for (const [lat, lon] of pins)
    tile('#ffd23c', lat, lon, radius + 0.3, [0.15, 0.15, 0.24])

  const root = new Group()
  const mesh = new Voxels(voxels)
  root.add(mesh)
  return { root, parts: [mesh] }
}

/** The ring of light from breathe. */
export function ring() {
  const root = new Group()
  const halo = new Voxels(
    Array.from({ length: 28 }, (_, i): Voxel => {
      const a = (i / 28) * Math.PI * 2
      return {
        color: i % 2 ? '#1fb4f5' : '#7fdcff',
        at: [Math.cos(a) * 1.35, Math.sin(a) * 1.35, 0],
        size: [0.27, 0.27, 0.42],
        turn: [0, 0, a],
      }
    }),
  )
  const orb: Voxel[] = []
  for (let x = -2; x <= 2; x++)
    for (let y = -2; y <= 2; y++)
      for (let z = -2; z <= 2; z++) {
        const distance = Math.hypot(x, y, z)
        if (distance > 2.3 || distance <= 1.4) continue
        orb.push(
          box('#2b3fd6', x * 0.25, y * 0.25, z * 0.25, 0.25, 0.25, 0.25),
        )
      }
  const core = new Voxels(orb)
  root.add(halo, core)
  return { root, halo, core, parts: [halo, core] }
}

/** A pine, one unit wide, standing on y = 0. */
export const pine: Voxel[] = [
  box('#6b4226', 0, 0.15, 0, 0.2, 0.4, 0.2),
  box('#1f7a48', 0, 0.5, 0, 0.95, 0.35, 0.95),
  box('#26895a', 0, 0.84, 0, 0.7, 0.35, 0.7),
  box('#2f9b69', 0, 1.18, 0, 0.45, 0.35, 0.45),
  box('#3cad79', 0, 1.46, 0, 0.2, 0.25, 0.2),
]

export const logs: Voxel[] = [
  { ...box('#7a4a2a', 0, 0.1, 0, 1.3, 0.2, 0.22), turn: [0, 0, 0.12] },
  { ...box('#8d5733', 0, 0.12, 0.05, 1.3, 0.2, 0.22), turn: [0, 0, -0.12] },
  box('#6b3f22', 0, 0.12, 0, 0.22, 0.2, 1.2),
]

export const flames: Voxel[] = [
  box('#ff5a1f', -0.3, 0.42, 0, 0.34, 0.34, 0.34),
  box('#ff5a1f', 0.3, 0.42, 0, 0.34, 0.34, 0.34),
  box('#ff7a1f', 0, 0.45, 0, 0.46, 0.46, 0.46),
  box('#ff7a1f', -0.16, 0.76, 0, 0.32, 0.32, 0.32),
  box('#ff8f24', 0.18, 0.84, 0, 0.3, 0.3, 0.3),
  box('#ffb02e', 0, 0.62, 0.2, 0.36, 0.36, 0.36),
  box('#ff8f24', 0.02, 1.14, 0, 0.26, 0.26, 0.26),
  box('#ffd34d', 0, 0.42, 0.2, 0.3, 0.3, 0.3),
  box('#ffb02e', -0.06, 1.42, 0, 0.17, 0.17, 0.17),
]

export const embers: Voxel[] = Array.from({ length: 7 }, (_, i) =>
  box(i % 2 ? '#ffd34d' : '#ffe9a8', 0, 1.3, 0, 0.09, 0.09, 0.09),
)
