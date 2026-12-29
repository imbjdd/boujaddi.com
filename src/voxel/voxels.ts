import {
  BoxGeometry,
  Color,
  Euler,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Quaternion,
  Vector3,
} from 'three'

/** One box: where it sits, how big it is, and its colour. */
export type Voxel = {
  at: [x: number, y: number, z: number]
  size: [w: number, h: number, d: number]
  color: string
  /** Pitch, yaw and roll. Yaw is applied first. */
  turn?: [x: number, y: number, z: number]
}

const unit = new BoxGeometry(1, 1, 1)
const matrix = new Matrix4()
const position = new Vector3()
const scale = new Vector3()

/** Repeatable noise between 0 and 1, so the scene is the same on every visit. */
export function noise(i: number, k = 0) {
  const value = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return value - Math.floor(value)
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value))
export const smooth = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

/** Many boxes drawn in a single call. `glow` ignores the lights. */
export class Voxels extends InstancedMesh {
  private readonly rest: {
    at: Vector3
    size: Vector3
    turn: Quaternion
  }[]

  constructor(voxels: Voxel[], glow = false) {
    super(
      unit,
      glow ? new MeshBasicMaterial() : new MeshLambertMaterial(),
      voxels.length,
    )
    this.frustumCulled = false
    this.rest = voxels.map(({ at, size, turn = [0, 0, 0] }) => ({
      at: new Vector3(...at),
      size: new Vector3(...size),
      turn: new Quaternion().setFromEuler(new Euler(...turn, 'YXZ')),
    }))
    const color = new Color()
    voxels.forEach((voxel, i) => {
      this.setColorAt(i, color.set(voxel.color))
      this.place(i)
    })
  }

  /** Moves box `i` away from its resting place, or scales it. */
  place(i: number, grow = 1, dx = 0, dy = 0, dz = 0) {
    const { at, size, turn } = this.rest[i]
    position.set(at.x + dx, at.y + dy, at.z + dz)
    scale.copy(size).multiplyScalar(Math.max(grow, 0.0001))
    this.setMatrixAt(i, matrix.compose(position, turn, scale))
    this.instanceMatrix.needsUpdate = true
  }

  /** Builds the object up from the ground, box by box. 0 is empty, 1 is done. */
  assemble(progress: number) {
    this.rest.forEach(({ at }, i) => {
      const delay = clamp((at.y + 1.6) / 3.2) * 0.45 + noise(i) * 0.15
      const t = smooth((progress - delay) / 0.4)
      const away = 1 - t
      this.place(i, t, at.x * away, at.y * away * 0.4 + away * 1.2, at.z * away)
    })
  }

  /** Draws the boxes behind everything else, whatever their depth. */
  sendToBack() {
    this.renderOrder = -1
    ;(this.material as MeshBasicMaterial).depthWrite = false
    return this
  }

  release() {
    ;(this.material as MeshBasicMaterial | MeshLambertMaterial).dispose()
    this.dispose()
  }
}
