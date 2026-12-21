import type { Metadata } from 'next'
import { PageTitle, SitePage } from '../site-parts'
import { LINK_TAP } from '../ui'

export const metadata: Metadata = {
  title: { absolute: 'About — The Padel Doc' },
  alternates: { canonical: '/about' },
}

export default function About() {
  return (
    <SitePage>
      {/* SP1 (Kevin 2 Dec 2026): the launch page's look, the title with the copper bar. CW4 (Kevin 20 Dec 2026): the story cut to who, why and the promise. */}
      <div className="mx-auto max-w-2xl px-5 sm:px-6 pt-16 sm:pt-24">
        <header className="mb-10">
          <PageTitle>About</PageTitle>
        </header>

        <p className="text-text/90 leading-relaxed mb-14 max-w-prose">
          I'm a padel coach based in Dublin with a PhD in Sport Science, which
          is where the name comes from. It also shapes how I coach: I don't
          guess. If I tell a player their bandeja is late, it's because the
          video shows it frame by frame. Everything here gets tested on real
          courts with real players before it goes near this site. If
          something's broken or missing, tell me and I'll probably build it.
        </p>

        <footer className="mt-16 text-sm">
          <a className={LINK_TAP} href="/">
            ← Back to tools
          </a>
        </footer>
      </div>
    </SitePage>
  )
}
