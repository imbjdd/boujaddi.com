import {
  AmbientLight,
  DirectionalLight,
  Group,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'

import { globe, ring, shiba } from '#/voxel/models'
import { clamp } from '#/voxel/voxels'
import type { Voxels } from '#/voxel/voxels'

export type TileKind = 'ergon' | 'atlas' | 'breathe'

const ASSEMBLE_MS = 1300

type Model = {
  root: Group
  parts: Voxels[]
  /** Resting pitch, yaw and roll. */
  pose: [number, number, number]
  grow: number
  /** What the object does while hovered. `amount` eases from 0 to 1. */
  play?: (seconds: number, amount: number) => void
}

function build(kind: TileKind): Model {
  if (kind === 'ergon') {
    const { root, parts, tail, head } = shiba()
    return {
      root,
      parts,
      pose: [0.18, 0.55, 0],
      grow: 1.22,
      play: (seconds, amount) => {
        tail.rotation.z = Math.sin(seconds * 16) * 0.35 * amount
        head.rotation.z = Math.sin(seconds * 3) * 0.08 * amount
      },
    }
  }
  if (kind === 'atlas') {
    const { root, parts } = globe()
    return {
      root,
      parts,
      pose: [0.35, -0.2, 0.15],
      grow: 1.1,
      play: (seconds) => {
        parts[0].rotation.y = seconds * 0.7
      },
    }
  }
  const { root, parts, halo, core } = ring()
  return {
    root,
    parts,
    pose: [0.2, -0.55, 0],
    grow: 1.08,
    play: (seconds, amount) => {
      const breath = Math.sin(seconds * 1.6) * amount
      core.scale.setScalar(1 + breath * 0.28)
      halo.scale.setScalar(1 + breath * 0.07)
    },
  }
}

// The three tiles share one WebGL context and copy its picture out.
let shared: { renderer: WebGLRenderer; users: number } | undefined

function acquire() {
  shared ??= {
    renderer: new WebGLRenderer({ alpha: true, antialias: true }),
    users: 0,
  }
  shared.users++
  return shared.renderer
}

function letGo() {
  if (!shared || --shared.users > 0) return
  shared.renderer.dispose()
  shared.renderer.forceContextLoss()
  shared = undefined
}

/** Draws one project's object. It only redraws while something is moving. */
export function mountTile(
  canvas: HTMLCanvasElement,
  link: HTMLElement,
  kind: TileKind,
  order: number,
) {
  const renderer = acquire()
  const context = canvas.getContext('2d')!
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const scene = new Scene()
  scene.add(new AmbientLight(0xffffff, 1.5))
  const sun = new DirectionalLight(0xffffff, 2.6)
  sun.position.set(-3, 5, 6)
  scene.add(sun)
  const camera = new PerspectiveCamera(45, 1, 0.1, 20)
  camera.position.z = 5

  const model = build(kind)
  const holder = new Group()
  holder.add(model.root)
  holder.rotation.set(...model.pose)
  scene.add(holder)

  let frame = 0
  let last = 0
  let built = still ? 1 : 0
  let wait = order * 140
  let active = false
  let amount = 0
  let played = 0
  const aim = { x: 0, y: 0 }
  const look = { x: 0, y: 0 }

  function draw() {
    const size = Math.round(
      canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2),
    )
    if (!size) return
    if (canvas.width !== size) canvas.width = canvas.height = size
    renderer.setSize(size, size, false)
    renderer.render(scene, camera)
    context.clearRect(0, 0, size, size)
    context.drawImage(renderer.domElement, 0, 0)
  }

  function tick(now: number) {
    const elapsed = Math.min(now - (last || now), 50)
    last = now
    if (wait > 0) wait -= elapsed
    else if (built < 1) {
      built = clamp(built + elapsed / ASSEMBLE_MS)
      for (const part of model.parts) part.assemble(built)
    }

    const ease = 1 - Math.exp(-elapsed / 110)
    amount += ((active ? 1 : 0) - amount) * ease
    look.x += (aim.x - look.x) * ease
    look.y += (aim.y - look.y) * ease
    if (amount > 0.002) {
      played += (elapsed / 1000) * amount
      model.play?.(played, amount)
    }
    holder.rotation.set(
      model.pose[0] + look.y * 0.3,
      model.pose[1] + look.x * 0.6,
      model.pose[2],
    )
    holder.scale.setScalar(1 + (model.grow - 1) * amount)
    draw()

    const moving =
      built < 1 ||
      active ||
      amount > 0.002 ||
      Math.abs(aim.x - look.x) + Math.abs(aim.y - look.y) > 0.002
    frame = moving ? requestAnimationFrame(tick) : 0
    if (!moving) last = 0
  }

  function wake() {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const box = canvas.getBoundingClientRect()
    // Tiles scrolled out of sight stay asleep.
    if (box.bottom < 0 || box.top > window.innerHeight) return
    const reach = 500
    aim.x = Math.max(
      -1,
      Math.min(1, (event.clientX - box.left - box.width / 2) / reach),
    )
    aim.y = Math.max(
      -1,
      Math.min(1, (event.clientY - box.top - box.height / 2) / reach),
    )
    wake()
  }
  const enter = () => {
    active = true
    wake()
  }
  const leave = () => {
    active = false
  }

  const resize = new ResizeObserver(() => {
    if (!frame) draw()
  })
  if (still) draw()
  else {
    for (const part of model.parts) part.assemble(0)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    link.addEventListener('pointerenter', enter)
    link.addEventListener('pointerleave', leave)
    link.addEventListener('focus', enter)
    link.addEventListener('blur', leave)
    wake()
  }
  resize.observe(canvas)

  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    link.removeEventListener('pointerenter', enter)
    link.removeEventListener('pointerleave', leave)
    link.removeEventListener('focus', enter)
    link.removeEventListener('blur', leave)
    for (const part of model.parts) part.release()
    letGo()
  }
}
