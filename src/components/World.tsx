import { useEffect, useRef } from 'react'

/** The landscape under the page. Purely decorative, so it is hidden from readers. */
export function World() {
  const section = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    // Keeps Three.js out of the server bundle.
    if (import.meta.env.SSR) return
    const element = section.current
    if (!element) return
    let gone = false
    let unmount: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('#/voxel/world')
          .then(({ mountWorld }) => {
            if (gone || !canvas.current) return
            unmount = mountWorld(canvas.current, element)
          })
          // Without WebGL, a short strip of evening sky ends the page.
          .catch(() => {
            element.dataset.flat = 'true'
          })
      },
      { rootMargin: '800px 0px' },
    )
    observer.observe(element)
    return () => {
      gone = true
      observer.disconnect()
      unmount?.()
    }
  }, [])

  return (
    <div ref={section} className="world" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}
