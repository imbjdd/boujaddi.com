import { useEffect, useRef, useState } from 'react'

import type { projects } from '#/content'

/** A project and its 3D object. Without WebGL, its picture stands in. */
export function ProjectTile({
  project,
  order,
}: {
  project: (typeof projects)[number]
  order: number
}) {
  const link = useRef<HTMLAnchorElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    // Keeps Three.js out of the server bundle.
    if (import.meta.env.SSR) return
    let gone = false
    let unmount: (() => void) | undefined
    // Three.js loads after the text is on screen.
    import('#/voxel/tiles')
      .then(({ mountTile }) => {
        if (gone || !canvas.current || !link.current) return
        unmount = mountTile(canvas.current, link.current, project.kind, order)
      })
      .catch(() => {
        if (!gone) setFlat(true)
      })
    return () => {
      gone = true
      unmount?.()
    }
  }, [project.kind, order])

  return (
    <a
      ref={link}
      className={`tile tile--${project.kind}`}
      href={project.href}
    >
      <span className="tile__stage" aria-hidden="true">
        {flat ? <img src={project.image} alt="" /> : <canvas ref={canvas} />}
      </span>
      <span className="tile__name">{project.name}</span>
      <span className="tile__description">{project.description}</span>
    </a>
  )
}
