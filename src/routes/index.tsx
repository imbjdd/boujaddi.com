import { Link, createFileRoute } from '@tanstack/react-router'

import { articles } from '#/articles'
import { CompanyLogo } from '#/components/CompanyLogo'
import { ProjectTile } from '#/components/ProjectTile'
import { World } from '#/components/World'
import { experience, links, projects, talks } from '#/content'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [{ property: 'og:url', content: 'https://boujaddi.com/' }],
    links: [
      // The card with buttons that Discord shows for the home page.
      {
        rel: 'discord:component-embed',
        type: 'application/json',
        href: 'https://boujaddi.com/discord-embed.json',
      },
    ],
  }),
  component: Home,
})

const month = new Intl.DateTimeFormat('en', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const entries = [
  ...articles.map(({ slug, title, published }) => ({
    slug,
    title,
    date: published,
    meta: month.format(new Date(published)).toLowerCase(),
  })),
  ...talks.map(({ title, short, date }) => ({
    slug: undefined,
    title,
    date,
    meta: short,
  })),
].sort((a, b) => b.date.localeCompare(a.date))

function Home() {
  return (
    <>
      <div className="column home">
        <header id="about">
          <div className="who">
            <img
              src="/photos/avatar.jpg"
              alt="Salim smiling"
              width={56}
              height={56}
            />
            <div>
              <h1>salim boujaddi</h1>
              <p>founding engineer at scope (yc p26)</p>
            </div>
          </div>
          <p className="intro">
            i make <strong>ai things people actually use</strong>. i've worked
            across ai startups, consulting and research, won{' '}
            <strong>$10k+ in hackathon prizes</strong>, and once talked ai
            agents at the <strong>european central bank</strong>.
          </p>
        </header>

        <main>
          <section className="tiles" id="made" aria-label="stuff i made">
            {projects.map((project, order) => (
              <ProjectTile key={project.name} project={project} order={order} />
            ))}
          </section>

          <section>
            <h2>where i've been</h2>
            <ul>
              {experience.map((job) => (
                <li className="row job" key={job.company}>
                  <CompanyLogo src={job.logo} />
                  <span className="job__company">{job.company}</span>
                  <span className="job__role">{job.role}</span>
                  <span className="row__meta">{job.dates}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="wrote">
            <h2>said and wrote</h2>
            <ul>
              {entries.map(({ slug, title, meta }) => (
                <li className="row" key={title}>
                  {slug ? (
                    <Link to="/article/$slug" params={{ slug }}>
                      {title}
                    </Link>
                  ) : (
                    <span>{title}</span>
                  )}
                  <span className="row__meta">{meta}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="links" id="say-hi">
          <a href={links.x}>x</a>
          <a href={links.linkedin}>linkedin</a>
          <a href={links.github}>github</a>
          <a href={links.rss}>rss</a>
          <a className="links__end" href="/privacy">
            privacy
          </a>
          <span>2027</span>
        </footer>
      </div>
      <World />
    </>
  )
}
