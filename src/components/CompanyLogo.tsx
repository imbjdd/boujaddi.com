/** A pixelated logo, for the company that can't be named. */
const censored = [
  ['#dfe3f5', '#b9c2f0', '#8f9cf0', '#c9cff3', '#eceefa'],
  ['#a9b4f1', '#5b6cf0', '#3a4be0', '#7d8bf2', '#cfd5f6'],
  ['#8c9af2', '#3445d8', '#1d2aa8', '#4c5dea', '#a3aff2'],
  ['#bcc5f3', '#6a7af1', '#4051e4', '#8a97f2', '#d8dcf7'],
  ['#eef0fb', '#c3cbf4', '#9ca8f1', '#d3d8f6', '#f3f4fc'],
]

/** The small mark in front of a company. */
export function CompanyLogo({ src }: { src?: string }) {
  if (src) {
    return <img className="job__logo" src={src} alt="" width={28} height={28} />
  }
  return (
    <svg
      className="job__logo"
      viewBox="0 0 5 5"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {censored.flatMap((row, y) =>
        row.map((fill, x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />
        )),
      )}
    </svg>
  )
}
