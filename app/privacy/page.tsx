import type { Metadata } from 'next'
import { intro, sections, VERSION, CONTACT } from '../legal/privacy-content'
import { Blocks, LegalFooter } from '../legal/blocks'
import { PageTitle, SitePage } from '../site-parts'
import { IS_DEMO } from '../site'
import { CARD, LEGAL_H2, LINK, LINK_TAP } from '../ui'
import { DemoPrivacy } from '../_demo/privacy'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What The Padel Doc and PadelPro.ie collect, why, who sees it, how long it is kept and your rights.',
  alternates: { canonical: '/privacy' },
}

export default function Privacy() {
  // The demo build: the demo's own short notice in place of the policy (padel-coach-src specs/demo-site-spec.md 9.4).
  if (IS_DEMO) return <DemoPrivacy />
  return (
    <SitePage>
      {/* SP1 (Kevin 2 Dec 2026): the launch page's look. The title with the copper bar, the contents in a square card with
          a 2 px line (each link 44 px to tap), section headings with a short copper bar, copper-dark links. Words unchanged. */}
      <div className="mx-auto max-w-2xl px-5 sm:px-6 pt-16 sm:pt-24">
        <header className="mb-10">
          <PageTitle kicker="Legal">Privacy policy</PageTitle>
          <p className="mt-5 text-sm text-muted">{VERSION} · Questions to <a className={LINK} href={`mailto:${CONTACT}`}>{CONTACT}</a></p>
        </header>

        <Blocks blocks={intro} />

        <nav aria-label="Sections" data-contents className={`my-8 ${CARD} px-5 py-3 text-sm`}>
          <ul>
            {sections.map((s) => <li key={s.id}><a className={LINK_TAP} href={`#${s.id}`}>{s.title}</a></li>)}
          </ul>
        </nav>

        {sections.map((s) => (
          <section key={s.id} id={s.id} className="mt-12 scroll-mt-8">
            <h2 className={LEGAL_H2}>{s.title}</h2>
            <span aria-hidden="true" className="mt-3 block h-1 w-12 bg-copper" />
            <Blocks blocks={s.blocks} />
          </section>
        ))}

        <p className="mt-12 text-sm text-muted">{VERSION}. Our <a className={LINK} href="/cookies">cookie policy</a> lists everything stored on your device.</p>
        <LegalFooter />
      </div>
    </SitePage>
  )
}
