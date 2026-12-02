import type { Metadata } from 'next'
import { PageTitle, SitePage } from '../site-parts'
import { listedTools } from '../tools-data'
import { LAUNCH_HOME } from '../site'
import { TOOL_CARD, TOOL_SHOT } from '../ui'

export const metadata: Metadata = {
  title: 'All tools',
  // LH1b: no box leagues while the launch page is the home page (Box League's page goes to it, tools-data listedTools).
  description: LAUNCH_HOME
    ? 'Every free Padel Doc tool: match tagging and tracking, video analysis, tactics, Americanos, a scoreboard and racket balance.'
    : 'Every free Padel Doc tool: match tagging and tracking, video analysis, tactics, Americanos, box leagues, a scoreboard and racket balance.',
  alternates: { canonical: '/tools' },
}

// Every tool, each linking to its own page (the grid that was on the homepage until Kevin 26 Oct 2026). The footer's
// All tools links here. SP1 (Kevin 2 Dec 2026): the launch page's look, each tool a square card with a 2 px line, its
// screenshot over a 2 px line (ui.ts TOOL_CARD), the title with the copper bar.

export default function Tools() {
  return (
    <SitePage>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <section className="pt-12">
          <PageTitle size="text-5xl sm:text-6xl">All tools</PageTitle>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listedTools().map((t) => (
              <a key={t.slug} href={`/tools/${t.slug}`} className={TOOL_CARD}>
                <img src={t.shot} alt="" className={TOOL_SHOT} />
                <div className="p-4">
                  <h2 className="font-bold text-lg group-hover:underline underline-offset-4">{t.name}</h2>
                  <p className="mt-1 text-sm text-muted leading-snug">{t.line}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </SitePage>
  )
}
