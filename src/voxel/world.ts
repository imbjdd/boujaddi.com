import {
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Euler,
  Group,
  Matrix4,
  PerspectiveCamera,
  PointLight,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'

import { play } from '#/sound'
import { embers, flames, logs, pine, shiba } from '#/voxel/models'
import { clamp, noise, smooth, Voxels } from '#/voxel/voxels'
import type { Voxel } from '#/voxel/voxels'

const rad = Math.PI / 180
/** The ground is the top of a planet far bigger than the screen. */
const RADIUS = 8
const CENTER = new Vector3(0, -9.1, -1)
const STEP = 3.4
const JUMP_MS = 620

/** A point on the planet: `across` runs left to right, `toward` nears the camera. */
function onPlanet(across: number, toward: number, r: number) {
  const p = across * rad
  const t = toward * rad
  return new Vector3(
    Math.sin(p) * r,
    Math.cos(p) * Math.cos(t) * r,
    Math.cos(p) * Math.sin(t) * r,
  ).add(CENTER)
}

function ground() {
  const voxels: Voxel[] = []
  for (let j = -4; j <= 9; j++)
    for (let i = -19; i <= 19; i++) {
      const n = Math.sin(i * 0.9 + 0.4) + Math.cos(j * 0.8 + i * 0.35)
      const sea = n < -0.75
      const height = sea ? 0.3 : 0.42 + (Math.abs(i * 7 + j * 13) % 4) * 0.045
      const at = onPlanet(i * STEP, j * STEP, RADIUS - 0.2 + height / 2)
      // Lean with the ground: roll across it, then pitch toward the camera.
      const turn = new Euler().setFromQuaternion(
        new Quaternion().setFromEuler(
          new Euler(j * STEP * rad, 0, -i * STEP * rad),
        ),
        'YXZ',
      )
      voxels.push({
        at: [at.x, at.y, at.z],
        size: [0.485, height, 0.485],
        color: sea
          ? '#2348d8'
          : ['#2f8f4a', '#38a055', '#2a8344'][Math.abs(i * 5 + j * 3) % 3],
        turn: [turn.x, turn.y, turn.z],
      })
    }
  return new Voxels(voxels)
}

/** Stands a group on the ground. */
function stand(across: number, toward: number, size: number, turn = 0) {
  const group = new Group()
  group.position.copy(onPlanet(across, toward, RADIUS + 0.27))
  group.rotation.set(0, turn, -across * rad)
  group.scale.setScalar(size)
  return group
}

/** Copies a model to many places in one mesh. */
function scatter(model: Voxel[], places: Group[]) {
  const matrix = new Matrix4()
  const point = new Vector3()
  const turn = new Euler()
  return places.flatMap((place) => {
    place.updateMatrix()
    matrix.copy(place.matrix)
    turn.setFromQuaternion(place.quaternion, 'YXZ')
    return model.map((voxel): Voxel => {
      point.set(...voxel.at).applyMatrix4(matrix)
      const s = place.scale.x
      return {
        color: voxel.color,
        at: [point.x, point.y, point.z],
        size: [voxel.size[0] * s, voxel.size[1] * s, voxel.size[2] * s],
        turn: [turn.x, turn.y, turn.z],
      }
    })
  })
}

const trees = [
  [-15, 0, 0.5],
  [-19, 3, 0.62],
  [-23, -2, 0.55],
  [-26, 5, 0.7],
  [-11.5, -4, 0.36],
  [12, -3, 0.4],
  [16, 1, 0.56],
  [20, -2, 0.5],
  [23, 4, 0.7],
  [27, 0, 0.6],
  // Only wide screens reach these.
  [-31, 1, 0.65],
  [-35, 4, 0.6],
  [-40, 0, 0.7],
  [31, 3, 0.55],
  [35, -1, 0.7],
  [40, 2, 0.6],
]
const pins = [
  [9, 8],
  [-12, 12],
  [15, 11],
  [-17, 9],
  [20, 13],
  [6.5, 14],
  [-29, 10],
  [30, 9],
]

function starfield() {
  const voxels: Voxel[] = []
  const add = (x: number, y: number, s: number, color: string) =>
    voxels.push({ at: [x, y, -0.8], size: [s, s, s], color })
  for (let i = 0; i < 190; i++)
    add(
      noise(i, 1) * 13 - 6.5,
      1.1 - Math.sqrt(noise(i, 2)) * 2.1,
      0.01 + noise(i, 3) * 0.022,
      i % 4 ? '#ffffff' : '#ffe2a0',
    )
  // The milky way climbs to the right.
  for (let i = 0; i < 170; i++) {
    const t = noise(i, 4)
    add(
      -1.4 + t * 5.4,
      -0.95 + t * 1.95 + (noise(i, 5) + noise(i, 6) - 1) * 0.42,
      0.008 + noise(i, 7) * 0.018,
      ['#ffffff', '#bfe4ff', '#d9ccff'][i % 3],
    )
  }
  return new Voxels(voxels, true).sendToBack()
}

const TRAIL = 14
function shootingStar() {
  const group = new Group()
  group.add(
    new Voxels(
      Array.from({ length: TRAIL }, (_, i): Voxel => {
        const s = 0.044 * (1 - i / (TRAIL + 1))
        return {
          at: [i * 0.056, 0, 0],
          size: [s, s, s],
          color: i < 3 ? '#ffffff' : '#a9c6ff',
        }
      }),
      true,
    ).sendToBack(),
  )
  group.rotation.z = 0.48
  group.visible = false
  return group
}

/**
 * The landscape at the bottom of the page. Night falls as it scrolls into view:
 * `--night` drives the CSS sky, and the same value drives the lights and stars.
 */
export function mountWorld(canvas: HTMLCanvasElement, section: HTMLElement) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 30)

  const day = { ambient: new Color('#ffffff'), sun: new Color('#fff4dd') }
  const dusk = { ambient: new Color('#94a7ff'), sun: new Color('#cfe4ff') }
  const ambient = new AmbientLight(0xffffff, 1.5)
  const sun = new DirectionalLight(0xffffff, 1.6)
  sun.position.set(-1, 5, 2.5)
  const firelight = new PointLight('#ff9a3c', 9, 6)
  firelight.position.set(0.2, -0.45, 0.55)
  scene.add(ambient, sun, firelight)

  const land = ground()
  const forest = new Voxels(
    scatter(
      pine,
      trees.map(([a, t, s]) => stand(a, t, s, a * 0.05)),
    ),
  )
  const spots = pins.map(([a, t]) => stand(a, t, 0.3))
  const poles = new Voxels(
    scatter([{ at: [0, 0.25, 0], size: [0.08, 0.5, 0.08], color: '#fff' }], spots),
  )
  const lamps = new Voxels(
    scatter(
      [{ at: [0, 0.62, 0], size: [0.32, 0.32, 0.32], color: '#ffd23c' }],
      spots,
    ),
    true,
  )
  const stars = starfield()
  const comet = shootingStar()

  const fire = stand(1.6, 10, 0.4, 0.3)
  const wood = new Voxels(logs)
  const flame = new Voxels(flames, true)
  const sparks = new Voxels(embers, true)
  fire.add(wood, flame, sparks)

  const dog = shiba()
  const seat = stand(-6.6, 9, 0.4, 0.62)
  const hop = new Group()
  // The model is centred on its chest; its paws belong on the ground.
  dog.root.position.y = 1.03
  hop.add(dog.root)
  seat.add(hop)
  scene.add(land, forest, poles, lamps, stars, comet, fire, seat)
  scene.updateMatrixWorld(true)
  const dogBounds = new Box3().setFromObject(seat).expandByScalar(0.05)

  const starCount = stars.count
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  let night = still ? 1 : 0
  let shownNight = -1
  let frame = 0
  let visible = false
  let last = 0
  let clock = 0
  let jumpedAt = -Infinity
  let landed = true
  let nextComet = 3
  let cometAt = -Infinity
  let hovering = false
  const aim = { x: 0, y: 0 }
  const look = { x: 0, y: 0 }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Narrow screens centre on the dog and the fire.
    const narrow = clamp((1.1 - camera.aspect) / 0.5)
    camera.position.set(-0.42 * narrow, 0, 5)
    // Phones step back so that both stay whole.
    camera.zoom = Math.min(1, camera.aspect / 0.6)
    camera.updateProjectionMatrix()
    if (still || !frame) render()
  }

  function readScroll() {
    if (still) return
    const box = section.getBoundingClientRect()
    night = smooth(((window.innerHeight - box.top) / box.height - 0.3) / 0.62)
  }

  function applyNight() {
    if (Math.abs(night - shownNight) < 0.001) return
    shownNight = night
    section.style.setProperty('--night', night.toFixed(3))
    ambient.color.lerpColors(day.ambient, dusk.ambient, night)
    ambient.intensity = 2.1 - night * 0.6
    sun.color.lerpColors(day.sun, dusk.sun, night)
    sun.intensity = 2.6 - night * 1.1
  }

  function render() {
    applyNight()
    // Stars switch on one by one, then twinkle.
    for (let i = 0; i < starCount; i++) {
      const on = smooth((night - 0.45 - noise(i, 8) * 0.45) / 0.1)
      const twinkle = still
        ? 1
        : 0.8 + 0.35 * Math.sin(clock * (1 + noise(i, 9) * 2) + i)
      stars.place(i, on * twinkle)
    }
    flames.forEach((voxel, i) => {
      const reach = voxel.at[1]
      const sway = still ? 0 : Math.sin(clock * 7 + i * 1.7)
      flame.place(
        i,
        1 + sway * 0.14,
        sway * 0.05 * reach,
        still ? 0 : Math.sin(clock * 9 + i * 2.3) * 0.05 * reach,
      )
    })
    embers.forEach((_, i) => {
      const life = (clock * 0.35 + i / embers.length + 0.1) % 1
      sparks.place(
        i,
        (1 - life) * 1.1,
        Math.sin(life * 6 + i * 2) * 0.28,
        life * 1.5,
      )
    })
    const flicker = still
      ? 1
      : 1 + Math.sin(clock * 11) * 0.08 + Math.sin(clock * 17.3) * 0.06
    firelight.intensity = (1.5 + night * 7.5) * flicker
    renderer.render(scene, camera)
  }

  function tick(now: number) {
    const elapsed = Math.min(now - (last || now), 50)
    last = now
    clock += elapsed / 1000
    const ease = 1 - Math.exp(-elapsed / 140)
    look.x += (aim.x - look.x) * ease
    look.y += (aim.y - look.y) * ease
    dog.head.rotation.set(look.y * 0.3, look.x * 0.75, 0)
    dog.tail.rotation.z =
      Math.sin(clock * (hovering ? 18 : 5)) * (hovering ? 0.4 : 0.12)

    const jump = (now - jumpedAt) / JUMP_MS
    if (jump < 1) {
      hop.position.y = Math.sin(jump * Math.PI) * 1.1
      hop.rotation.y = smooth(jump) * Math.PI * 2
    } else if (!landed) {
      landed = true
      hop.position.y = 0
      hop.rotation.y = 0
      play('drop')
    }
    // Squash for a moment on landing.
    const squash = jump >= 1 && jump < 1.3 ? Math.sin(((jump - 1) / 0.3) * Math.PI) : 0
    hop.scale.set(1 + squash * 0.08, 1 - squash * 0.14, 1 + squash * 0.08)

    if (night > 0.85 && clock > nextComet) {
      cometAt = clock
      nextComet = clock + 6 + noise(Math.floor(clock), 10) * 6
      const middle = camera.position.x
      const spread = Math.min(camera.aspect, 1.6) * 1.6
      comet.position.set(
        middle + noise(Math.floor(clock), 11) * spread,
        0.9,
        -0.8,
      )
    }
    const flight = clock - cometAt
    comet.visible = flight < 1.1
    if (comet.visible) {
      const step = elapsed / 1000
      comet.position.x -= step * 1.5
      comet.position.y -= step * 0.78
      comet.scale.setScalar(Math.sin(clamp(flight / 1.1) * Math.PI) || 0.0001)
    }
    render()
    frame = visible ? requestAnimationFrame(tick) : 0
  }

  function overDog(event: PointerEvent | MouseEvent) {
    const box = canvas.getBoundingClientRect()
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    )
    raycaster.setFromCamera(pointer, camera)
    return raycaster.ray.intersectsBox(dogBounds)
  }

  const face = new Vector3()
  function onPointerMove(event: PointerEvent) {
    if (!visible || event.pointerType !== 'mouse') return
    const box = canvas.getBoundingClientRect()
    face.copy(seat.position)
    face.y += 0.65
    face.project(camera)
    const x = box.left + ((face.x + 1) / 2) * box.width
    const y = box.top + ((1 - face.y) / 2) * box.height
    // The body faces the fire, so looking at the viewer is already a turn.
    aim.x = Math.max(-1, Math.min(1, (event.clientX - x) / 500 - 0.35))
    aim.y = Math.max(-1, Math.min(1, (event.clientY - y) / 400))
    hovering = event.target === canvas && overDog(event)
    canvas.style.cursor = hovering ? 'pointer' : ''
  }

  function onClick(event: MouseEvent) {
    if (!landed || !overDog(event)) return
    landed = false
    jumpedAt = performance.now()
    play('lift')
  }

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const sight = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible && !still && !frame) {
      last = 0
      readScroll()
      frame = requestAnimationFrame(tick)
    }
  })
  sight.observe(canvas)
  if (!still) {
    window.addEventListener('scroll', readScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('click', onClick)
  }
  readScroll()
  resize()

  return () => {
    cancelAnimationFrame(frame)
    visible = false
    sizes.disconnect()
    sight.disconnect()
    window.removeEventListener('scroll', readScroll)
    window.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('click', onClick)
    scene.traverse((object) => {
      if (object instanceof Voxels) object.release()
    })
    renderer.dispose()
  }
}
