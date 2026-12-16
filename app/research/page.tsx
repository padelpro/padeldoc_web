import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { PageTitle, SitePage } from '../site-parts'
import { CARD, LINK_TAP, TAG, TAG_OUTLINE } from '../ui'
import { IS_DEMO, MAIN_SITE } from '../site'
import copy from '../_copy/research.json'
import { imageUrl, latestPost, loadPosts, longDate, postPath, SITE } from './posts'
import { SeenMark } from './seen-mark'

// /research: every post, newest first (padel-coach-src specs/research-blog-spec.md). Built at build time; on the demo
// build it is thepadeldoc.com's page (next.config.ts sends it there first: no copy of it on demo.thepadeldoc.com).
export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: copy.indexTitle,
  description: copy.indexDescription,
  alternates: { canonical: '/research', types: { 'application/rss+xml': [{ url: '/research/feed.xml', title: copy.rssTitle }] } },
  openGraph: { type: 'website', siteName: 'The Padel Doc', url: '/research', title: `${copy.indexTitle} · The Padel Doc`,
    description: copy.indexDescription, images: [{ url: '/og.png', width: 1200, height: 630, alt: 'The Padel Doc' }] },
  twitter: { card: 'summary_large_image', title: `${copy.indexTitle} · The Padel Doc`, description: copy.indexDescription,
    images: [{ url: '/og.png', alt: 'The Padel Doc' }] },
}

export default function ResearchIndex() {
  if (IS_DEMO) redirect(`${MAIN_SITE}/research`)
  const posts = loadPosts()
  const blog = {
    '@context': 'https://schema.org', '@type': 'Blog', name: copy.rssTitle, url: `${SITE}/research`, description: copy.indexDescription,
    blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}${postPath(p.slug)}`, datePublished: p.date })),
  }
  return (
    <SitePage back={copy.backToApp}>
      <SeenMark date={latestPost(posts)?.date ?? null} />
      {/* SP1 (Kevin 2 Dec 2026): the launch page's look. The title with the copper bar; each post a square card with a
          2 px line, its picture in a 2 px frame, the type a square copper tag, a draft an outlined one. */}
      <div className="mx-auto max-w-[720px] px-4 sm:px-6 pt-10 sm:pt-16">
        <PageTitle>{copy.heading}</PageTitle>
        <p className="mt-6 text-base sm:text-[17px] leading-[1.6] text-text/85">{copy.intro}</p>

        {posts.length === 0 ? (
          <p className={`mt-10 ${CARD} p-6 text-muted`}>{copy.empty}</p>
        ) : (
          <ul className="mt-10 space-y-5">
            {posts.map((p) => (
              <li key={p.slug}>
                <a href={postPath(p.slug)} data-post-card className={`group flex flex-col sm:flex-row gap-4 ${CARD} p-4 hover:border-copper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper`}>
                  <img src={imageUrl(p.image)} alt="" className="w-full sm:w-40 aspect-[16/9] sm:aspect-square object-cover object-top sm:object-center border-2 border-line bg-panel-2 shrink-0" loading="lazy" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                      <time dateTime={p.date}>{longDate(p.date)}</time>
                      <span className={TAG}>{copy.types[p.type]}</span>
                      {p.slides && <span>{copy.slidesCount.replace('{n}', String(p.slides.length))}</span>}
                      {p.draft && <span className={`${TAG_OUTLINE} text-text`}>{copy.draft}</span>}
                    </div>
                    <h2 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight leading-snug group-hover:underline underline-offset-4">{p.title}</h2>
                    <p className="mt-2 text-base sm:text-[17px] leading-[1.6] text-text/85">{p.summary}</p>
                    <span className="mt-3 inline-flex items-center min-h-11 font-semibold text-link underline underline-offset-4">{copy.read}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-10">
          <a href="/research/feed.xml" className={`text-sm ${LINK_TAP}`}>{copy.rss}</a>
        </p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blog).replace(/</g, '\\u003c') }} />
    </SitePage>
  )
}
