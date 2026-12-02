import type { Metadata } from 'next'
import { intro, sections, rows, outro, tableIntro, VERSION } from '../legal/cookie-content'
import { LegalFooter } from '../legal/blocks'
import { PageTitle, SitePage } from '../site-parts'
import { CARD, LEGAL_H2, LINK } from '../ui'

export const metadata: Metadata = {
  title: 'Cookie policy',
  description: 'Every cookie and browser storage item the Padel Doc tools use, what it holds and how long it lasts.',
  alternates: { canonical: '/cookies' },
}

const para = 'my-4 text-text/85 leading-relaxed'
// A section heading with a short copper bar under it (SP1).
const bar = <span aria-hidden="true" className="mt-3 block h-1 w-12 bg-copper" />

// SP1 (Kevin 2 Dec 2026): the launch page's look. The title with the copper bar, section headings with a short copper
// bar, the table in a square card with a 2 px line and a 2 px line under its heading row, copper-dark links. Words
// unchanged.
export default function Cookies() {
  return (
    <SitePage>
      <div className="mx-auto max-w-2xl px-5 sm:px-6 pt-16 sm:pt-24">
        <header className="mb-10">
          <PageTitle kicker="Legal">Cookie policy</PageTitle>
          <p className="mt-5 text-sm text-muted">{VERSION} · Part of our <a className={LINK} href="/privacy">privacy policy</a></p>
        </header>

        {intro.map((t, i) => <p key={i} className={para}>{t}</p>)}

        {sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className={LEGAL_H2}>{s.title}</h2>
            {bar}
            {s.text.map((t, i) => <p key={i} className={para}>{t}</p>)}
          </section>
        ))}

        <section className="mt-10">
          <h2 className={LEGAL_H2}>What the tools store on your device</h2>
          {bar}
          <p className={para}>{tableIntro}</p>
          <div data-cookie-table className={`mt-4 overflow-x-auto ${CARD}`}>
            <table className="w-full text-sm">
              <thead className="bg-panel-2 text-left text-xs font-bold uppercase tracking-wider text-text border-b-2 border-line">
                <tr>
                  <th className="px-3 py-2.5">Tool</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5">What it holds</th>
                  <th className="px-3 py-2.5">Lasts</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-edge align-top">
                    <td className="px-3 py-2.5 whitespace-nowrap text-text">{r.tool}</td>
                    <td className="px-3 py-2.5 font-mono text-xs text-text/90 break-words">{r.name}</td>
                    <td className="px-3 py-2.5 text-text/85">{r.holds}</td>
                    <td className="px-3 py-2.5 text-muted">{r.lasts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {outro.map((t, i) => <p key={i} className={para}>{t}</p>)}
        <LegalFooter />
      </div>
    </SitePage>
  )
}
