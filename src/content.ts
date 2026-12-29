export const site = 'https://boujaddi.com'

export const links = {
  x: 'https://x.com/salimboujaddi',
  linkedin: 'https://www.linkedin.com/in/salim-boujaddi/',
  github: 'https://github.com/imbjdd',
  rss: '/feed.xml',
}

export const projects = [
  {
    /** Which 3D object stands for the project, in `src/voxel/tiles.ts`. */
    kind: 'ergon' as const,
    name: 'ergon',
    description: 'ai cost intelligence for every company',
    href: 'https://ergon.to',
    image: '/projects/ergon.jpg',
    alt: 'Pixel art of a shiba in a red bandana sitting next to a campfire',
  },
  {
    kind: 'atlas' as const,
    name: 'hackathon atlas',
    description: 'a directory of hackathons from around the world',
    href: 'https://hackathonatlas.com/',
    image: '/projects/hackathon-atlas.jpg',
    alt: 'Pixel art of a globe covered in glowing map pins at sunset',
  },
  {
    kind: 'breathe' as const,
    name: 'breathe.',
    description: 'a breathing guide that paces your breath with light',
    href: 'https://apps.apple.com/us/app/breathe-breathing-light-guide/id6762678044',
    image: '/projects/breathe.jpg',
    alt: 'Pixel art of a person meditating under a glowing ring of light at night',
  },
]

export const experience = [
  {
    company: 'scope (yc p26)',
    logo: '/logos/scope.svg',
    role: 'founding engineer',
    dates: 'oct 2026 – present',
  },
  {
    company: 'ergon',
    logo: '/logos/ergon.svg',
    role: 'co-founder & cto',
    dates: 'jul – sep 2026',
  },
  {
    company: 'stairling',
    logo: '/logos/stairling.png',
    role: 'ai engineer',
    dates: 'jun – aug 2026',
  },
  {
    company: 'stealth',
    role: 'member of technical staff, rl environments',
    dates: 'apr – jun 2026',
  },
  {
    company: 'rippletide',
    logo: '/logos/rippletide.png',
    role: 'founding engineer',
    dates: 'oct 2025 – apr 2026',
  },
  {
    company: 'trendtrack',
    logo: '/logos/trendtrack.png',
    role: 'product engineer',
    dates: 'jan – mar 2026',
  },
  {
    company: 'linkpact',
    logo: '/logos/linkpact.png',
    role: 'ai consultant',
    dates: 'jun – sep 2025',
  },
]

export const talks = [
  {
    title: 'ai agents: transforming central banking',
    meta: 'european central bank, october 8, 2025',
    short: 'ecb, oct 2025',
    date: '2025-10-08',
  },
  {
    title: 'workshop: idea brainstorming with several mentors',
    meta: 'hack the fork, december 13, 2025',
    short: 'hack the fork, dec 2025',
    date: '2025-12-13',
  },
]
