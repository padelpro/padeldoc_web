import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { tools, listedTools } from '../../tools-data'
import { PageTitle, SitePage } from '../../site-parts'
import UsedByStrip from '../../used-by-strip'
import { BTN_PRIMARY, BTN_BIG, CARD, H2, LINK_TAP, TOOL_CARD, TOOL_SHOT } from '../../ui'

export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const t = tools.find((x) => x.slug === slug)
  if (!t) return {}
  return { title: t.name, description: t.line, alternates: { canonical: `/tools/${t.slug}` } }
}

// A short copper bar under a section heading (SP1, the launch page's look).
const rule = <span aria-hidden="true" className="mt-3 block h-1 w-12 bg-copper" />

// One tool's page. SP1 (Kevin 2 Dec 2026): the launch page's look. The title with the copper bar, the Open button in
// copper (ui.ts BTN_PRIMARY), the screenshot in a square 2 px frame, square copper bullets, Good to know in a square
// card, the steps between 2 px and light lines, Goes well with as /tools's cards. Words unchanged.
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const t = tools.find((x) => x.slug === slug)
  if (!t) notFound()
  const others = listedTools().filter((x) => x.slug !== t.slug && x.who.some((w) => t.who.includes(w))).slice(0, 3)
  const open = t.cta ? t.cta.label : t.slug === 'coach' ? 'Set up free' : `Open the ${t.name}`

  return (
    <SitePage>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">

        <section className="pt-8 pb-12 max-w-3xl">
          <a href="/tools" className="inline-flex items-center min-h-11 text-sm font-semibold text-muted hover:text-text hover:underline underline-offset-4">All the tools</a>
          <div className="mt-2"><PageTitle size="text-5xl sm:text-6xl">{t.name}</PageTitle></div>
          <p className="mt-6 text-xl text-text/85 leading-relaxed max-w-prose">{t.line}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className={t.laptop ? 'hidden sm:inline-flex' : 'inline-flex'}>
              <a href={t.href} className={`${BTN_PRIMARY} ${BTN_BIG}`}>{open}</a>
            </span>
            <span className="text-sm text-muted">{t.cta ? t.cta.note : t.account ? 'Free to sign up.' : 'Free, no account needed.'}</span>
          </div>
          {t.signIn && (
            <a href={t.signIn.href} className={`mt-3 text-sm ${LINK_TAP}`}>{t.signIn.label}</a>
          )}
          {t.laptop && (
            <p className="mt-4 text-sm font-semibold text-link sm:hidden">This one works on a laptop or computer. Open thepadeldoc.com there to use it.</p>
          )}
        </section>

        <div data-tool-shot className="border-2 border-line bg-panel-2 overflow-hidden">
          <img src={t.shot} alt={`${t.name} screen`} className="block w-full" />
        </div>

        {t.slug === 'box-league' && <UsedByStrip className="mt-16" />}

        <section className="mt-20 grid gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className={H2}>What it does</h2>
            {rule}
            <ul className="mt-6 space-y-3">
              {t.points.map((p) => (
                <li key={p} className="flex gap-3 text-lg text-text/85">
                  <span className="mt-[0.55em] h-2 w-2 shrink-0 bg-copper" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            {t.notes && (
              <div className={`mt-10 ${CARD} p-5`}>
                <h3 className="font-bold">Good to know</h3>
                <ul className="mt-3 space-y-2 text-text/80">
                  {t.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {t.steps && (
            <div>
              <h2 className={H2}>How it works</h2>
              {rule}
              <ol className="mt-6 border-t-2 border-line">
                {t.steps.map((s, i) => (
                  <li key={s.title} className="border-b border-edge py-5 flex gap-5">
                    <span className="font-mono font-semibold text-link text-lg w-6 shrink-0">{i + 1}</span>
                    <div>
                      <p className="font-bold text-lg">{s.title}</p>
                      <p className="mt-1 text-text/75 leading-relaxed">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>

        {others.length > 0 && (
          <section className="mt-24">
            <h2 className={H2}>Goes well with</h2>
            {rule}
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {others.map((o) => (
                <a key={o.slug} href={`/tools/${o.slug}`} className={TOOL_CARD}>
                  <img src={o.shot} alt="" className={TOOL_SHOT} />
                  <div className="p-4">
                    <h3 className="font-bold text-lg group-hover:underline underline-offset-4">{o.name}</h3>
                    <p className="mt-1 text-sm text-muted leading-snug">{o.line}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

      </div>
    </SitePage>
  )
}
