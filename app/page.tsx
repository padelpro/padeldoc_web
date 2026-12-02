import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import HomePage from './home-page'
import UsageBeacon from './usage-beacon'
import { IS_DEMO, LAUNCH_HOME } from './site'
import LaunchPage from './launch-page'
import launchCopy from './_copy/launch.json'
import { homeMetadata } from './launch'

// LH1 (Kevin 2 Dec 2026): with the launch page as the home page, its own title, description and share card (words in
// _copy/launch.json "meta"). Off: the layout's, as before.
export const metadata: Metadata = LAUNCH_HOME ? homeMetadata(launchCopy.meta) : {}

// The homepage itself is in home-page.tsx. UsageBeacon counts a visit for the admin's usage dashboard.
// On the demo build (demo.thepadeldoc.com) / is the Try it as screen, which the player bundle draws at /signin there
// (padel-coach-src src/demo/TryItAs.jsx); next.config.ts moves / to it, and this is the same move if a request ever
// reaches the page.
export default function Home() {
  if (IS_DEMO) redirect('/signin')
  return (
    <>
      <UsageBeacon />
      {LAUNCH_HOME ? <LaunchPage /> : <HomePage />}
    </>
  )
}
