import type { Metadata } from 'next'
import { PageTitle, SitePage } from '../site-parts'
import { BTN_PRIMARY, LINK, LINK_TAP } from '../ui'

export const metadata: Metadata = {
  title: 'Help build padel-vision',
  description:
    'A community project teaching a computer to tag padel matches. Tag a match with the free tagger, send the video, and help make auto-tagging work for club players.',
  alternates: { canonical: '/contribute' },
}

const steps = [
  {
    title: 'Tag a match',
    body: 'Use the free YouTube Match Tagger. Press 1st serve or 2nd serve at each serve. Your serve press marks the start of the point. Your point tag marks the end, so Rally end is optional.',
  },
  {
    title: 'Press Contribute',
    body: 'It sits in the tagger header. Pick the video file: .mp4 or .mov, up to 8 GB. It has to be the same recording you tagged, from the same start, or your tags won’t line up.',
  },
  {
    title: 'Tick four boxes and upload',
    body: 'The video goes straight from your browser to our storage. A long match takes a while. If the upload stops, it carries on from where it left off.',
  },
  {
    title: 'Save your remove link',
    body: 'When it’s done you get a link that deletes your video and tags. It’s shown once, so save it.',
  },
]

const ticks = [
  'I filmed this match or have permission to share it.',
  'All four players agree to the video being used to train padel-vision.',
  'All players in the video are 18 or over.',
  'I understand the model may be used in free and paid products by thepadeldoc.com.',
]

// SP1 (Kevin 2 Dec 2026): a section heading in the launch page's look, bold, a short copper bar under it (h2rule).
const label = 'text-xl font-bold tracking-tight'
const h2rule = <span aria-hidden="true" className="mt-3 mb-4 block h-1 w-12 bg-copper" />

export default function Contribute() {
  return (
    <SitePage>
      <div className="mx-auto max-w-2xl px-5 sm:px-6 pt-16 sm:pt-24">
        <header className="mb-10">
          <PageTitle kicker="Community project">
            Help build <span className="whitespace-nowrap">padel-vision</span>
          </PageTitle>
        </header>

        <p className="text-text/90 leading-relaxed mb-4 max-w-prose">
          padel-vision is a model we&rsquo;re teaching to tag padel matches on its own: first where each rally
          starts and ends, then the shots. It learns from real club matches that players have tagged by hand.
        </p>
        <p className="text-text/90 leading-relaxed mb-14 max-w-prose">
          Contributing is optional. The tagger stays free whether you contribute or not.
        </p>

        <section>
          <h2 className={label}>How it works</h2>
          {h2rule}
          <ol className="border-t-2 border-line">
            {steps.map((s, i) => (
              <li key={s.title} className="border-b border-edge py-4 flex gap-4">
                <span className="font-mono text-link text-sm font-bold w-5 shrink-0">{i + 1}</span>
                <div className="flex flex-col gap-1">
                  <span className="font-bold">{s.title}</span>
                  <span className="text-muted text-sm leading-relaxed">{s.body}</span>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="hidden sm:inline-flex">
              <a href="/tagger" className={BTN_PRIMARY}>
                Open the tagger
              </a>
            </span>
            <span className="text-muted sm:hidden">
              The tagger works on a laptop or computer. Open thepadeldoc.com/contribute there to take part.
            </span>
          </div>
        </section>

        <section className="mt-14">
          <h2 className={label}>What you send</h2>
          {h2rule}
          <div className="border-t-2 border-line pt-4 text-text/90 leading-relaxed max-w-prose space-y-3">
            <p>
              The video file, and a copy of your tags as they are when you press Upload. Changing the match
              afterwards doesn&rsquo;t change the copy.
            </p>
            <p>
              An email address if you want updates on padel-vision. It&rsquo;s optional. We don&rsquo;t keep the
              file name, since it can carry names or places.
            </p>
            <p>
              How we look after what you send is in our{' '}
              <a className={LINK} href="/privacy#what">privacy policy</a>.
            </p>
          </div>
        </section>

        <section className="mt-14">
          <h2 className={label}>What you agree to</h2>
          {h2rule}
          <ul className="border-t-2 border-line">
            {ticks.map((t) => (
              <li key={t} className="border-b border-edge py-3 text-sm text-text/90 flex gap-3">
                <span className="text-link font-mono font-bold" aria-hidden="true">&#10003;</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-muted text-sm">All four are required. Nothing is ticked for you.</p>
        </section>

        <section className="mt-14">
          <h2 className={label}>Changing your mind</h2>
          {h2rule}
          <div className="border-t-2 border-line pt-4 text-text/90 leading-relaxed max-w-prose space-y-3">
            <p>
              Open your remove link and press Remove it. The video and tags are deleted. That can&rsquo;t be
              undone.
            </p>
            <p>
              Lost the link? Email{' '}
              <a className={LINK} href="mailto:kevin@padelpro.ie">
                kevin@padelpro.ie
              </a>{' '}
              with your contribution ID and we&rsquo;ll remove it.
            </p>
          </div>
        </section>

        <footer className="mt-16 text-sm">
          <a className={LINK_TAP} href="/">
            &larr; Back to tools
          </a>
        </footer>
      </div>
    </SitePage>
  )
}
