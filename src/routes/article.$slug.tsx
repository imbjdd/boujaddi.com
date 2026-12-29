import { createFileRoute, notFound } from '@tanstack/react-router'

import { articles } from '#/articles'
import { links } from '#/content'

const findArticle = (slug: string) => articles.find((a) => a.slug === slug)

export const Route = createFileRoute('/article/$slug')({
  loader: ({ params }) => {
    if (!findArticle(params.slug)) throw notFound()
  },
  head: ({ params }) => {
    const article = findArticle(params.slug)
    if (!article) return {}
    const title = `${article.title} · salim boujaddi`
    return {
      meta: [
        { title },
        { name: 'description', content: article.summary },
        { property: 'og:title', content: title },
        { property: 'og:description', content: article.summary },
        { property: 'og:type', content: 'article' },
      ],
    }
  },
  component: ArticlePage,
})

function ArticlePage() {
  const { slug } = Route.useParams()
  const article = findArticle(slug)
  if (!article) return null

  return (
    <main className="column article">
      <article>
        <a
          className="article__back"
          href="/#wrote"
          data-sound="backward"
        >
          ← everything i wrote
        </a>
        <h1 className="article__title">{article.title}</h1>
        <time className="article__meta" dateTime={article.published}>
          {article.meta}
        </time>
        <div className="article__body">{article.body}</div>
        <a className="article__more" href={links.x}>
          follow me on x <span aria-hidden="true">→</span>
        </a>
      </article>
    </main>
  )
}
