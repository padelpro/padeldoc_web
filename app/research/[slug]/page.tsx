import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { PageTitle, SitePage } from '../../site-parts'
import { LINK_TAP, TAG, TAG_OUTLINE } from '../../ui'
import { IS_DEMO, MAIN_SITE } from '../../site'
import copy from '../../_copy/research.json'
import { AUTHOR, articleJsonLd, imageUrl, latestPost, loadPosts, longDate, postPath, renderMarkdown } from '../posts'
import { SeenMark } from '../seen-mark'
import { carouselHtml } from '../carousel'
import { CarouselWire } from '../carousel-client'

// /research/<slug>: one post, its markdown turned into HTML at build time (posts.ts renderMarkdown, sanitised). Only the
// posts the build shows exist: a draft has no page in the release build. None on the demo build.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  if (IS_DEMO) return []
  return loadPosts().map((p) => ({ slug: p.slug }))
}

const find = (slug: string) => loadPosts().find((p) => p.slug === slug)

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const p = find(slug)
  if (!p) return {}
  const img = { url: imageUrl(p.image), alt: copy.imageAlt.replace('{title}', p.title) }
  return {
    title: p.title,
    description: p.summary,
    keywords: p.tags,
    authors: [{ name: AUTHOR }],
    alternates: { canonical: postPath(p.slug) },
    openGraph: { type: 'article', siteName: 'The Padel Doc', url: postPath(p.slug), title: p.title, description: p.summary,
      publishedTime: p.date, authors: [AUTHOR], tags: p.tags, images: [img] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.summary, images: [img] },
  }
}

export default async function ResearchPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (IS_DEMO) redirect(`${MAIN_SITE}${postPath(slug)}`)
  const p = find(slug)
  if (!p) notFound()
  return (
    <SitePage back={copy.backToApp}>
      <SeenMark date={latestPost(loadPosts())?.date ?? null} />
      {/* SP1 (Kevin 2 Dec 2026): the launch page's look. The kicker in copper caps, the title with the copper bar, the
          type a square copper tag; the hero picture in a square 2 px frame; the body's headings, quotes and tables in
          globals.css .r-body. */}
      <article className="mx-auto max-w-[720px] px-4 sm:px-6 pt-8 sm:pt-14">
        <a href="/research" className="inline-flex items-center min-h-11 text-sm font-semibold text-muted hover:text-text hover:underline underline-offset-4">{copy.heading}</a>
        <div className="mt-2">
          <PageTitle kicker={p.kicker} size="text-[32px] sm:text-5xl">{p.title}</PageTitle>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted">
          <time dateTime={p.date}>{longDate(p.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{AUTHOR}</span>
          <span className={TAG}>{copy.types[p.type]}</span>
          {p.draft && <span className={`${TAG_OUTLINE} text-text`}>{copy.draft}</span>}
        </div>
        {/* With slides (Kevin 24 Nov 2026): the carousel takes the hero picture's place, above the body. Without: as before. */}
        {p.slides ? (
          <>
            <div className="mt-8" dangerouslySetInnerHTML={{ __html: carouselHtml(p, copy.carousel) }} />
            <CarouselWire liveLabel={copy.carousel.live} />
          </>
        ) : (
          <img src={imageUrl(p.image)} alt={copy.imageAlt.replace('{title}', p.title)} className="mt-8 w-full border-2 border-line bg-panel-2" />
        )}
        <div className="r-body mt-8" dangerouslySetInnerHTML={{ __html: renderMarkdown(p.body) }} />
        <footer className="mt-14 border-t-2 border-line pt-6">
          <p className="text-base sm:text-[17px] leading-[1.6] font-bold">{copy.footerLine}</p>
          <a href="/research" className={`mt-1 ${LINK_TAP}`}>{copy.back}</a>
        </footer>
      </article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJsonLd(p) }} />
    </SitePage>
  )
}
