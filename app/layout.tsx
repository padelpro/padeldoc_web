import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Script from 'next/script'
import './globals.css'
// The press and the menus (MO1b, Kevin 11 Dec 2026): padel-coach-src's motion rules, put here by its release.
import './_tools/site-motion.css'
import { IS_DEMO, PLAUSIBLE_DOMAIN } from './site'
import { DemoRibbon } from './_demo/ribbon'

// The site's two fonts come from the site itself (FN1, Kevin 9 Dec 2026): the build fetches nothing from Google, so a
// Netlify build can no longer stop at "An error occurred in next/font". The files in app/fonts are the ones Google
// served to next/font/google for these settings on 9 Dec 2026 (Spline Sans v16, IBM Plex Mono v23), byte for byte,
// each family's licence beside them (app/fonts/fonts.test.ts holds their hashes).
// The page's CSS is what next/font/google wrote: Google's CSS has one @font-face per subset and weight, each with its
// unicode-range, all under the family's own name. So here: one call per subset, with the family's name and the
// subset's range given, the same weights, swap, and only the latin files preloaded. The names "Spline Sans" and
// "IBM Plex Mono" matter: the sign-up form's bundle (app/_tools/signup-form.js) asks for them by name.
// The fallback faces (Arial, sized to each font) are in globals.css with the numbers next/font/google gave them.
// next/font wants every value written out here, so nothing below is shared through a constant.
const splineSans = localFont({
  src: [
    { path: './fonts/spline-sans-latin.woff2', weight: '400', style: 'normal' },
    { path: './fonts/spline-sans-latin.woff2', weight: '500', style: 'normal' },
    { path: './fonts/spline-sans-latin.woff2', weight: '600', style: 'normal' },
    { path: './fonts/spline-sans-latin.woff2', weight: '700', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'Spline Sans' },
    { prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
  ],
  variable: '--font-spline-sans',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Spline Sans Fallback'],
})
const splineSansLatinExt = localFont({
  src: [
    { path: './fonts/spline-sans-latin-ext.woff2', weight: '400', style: 'normal' },
    { path: './fonts/spline-sans-latin-ext.woff2', weight: '500', style: 'normal' },
    { path: './fonts/spline-sans-latin-ext.woff2', weight: '600', style: 'normal' },
    { path: './fonts/spline-sans-latin-ext.woff2', weight: '700', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'Spline Sans' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

const ibmPlexMono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-latin-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
  ],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['IBM Plex Mono Fallback'],
})
const ibmPlexMonoLatinExt = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-latin-ext-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-ext-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-ext-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})
const ibmPlexMonoVietnamese = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-vietnamese-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-vietnamese-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-vietnamese-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})
const ibmPlexMonoSymbols2 = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-symbols2-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-symbols2-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-symbols2-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+2000-2001, U+2004-2008, U+200A, U+23B8-23BD, U+2500-259F' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})
const ibmPlexMonoCyrillic = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-cyrillic-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-cyrillic-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-cyrillic-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})
const ibmPlexMonoCyrillicExt = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-cyrillic-ext-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-cyrillic-ext-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-mono-cyrillic-ext-600.woff2', weight: '600', style: 'normal' },
  ],
  declarations: [
    { prop: 'font-family', value: 'IBM Plex Mono' },
    { prop: 'unicode-range', value: 'U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F' },
  ],
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
})

export const metadata: Metadata = {
  metadataBase: new URL('https://thepadeldoc.com'),
  title: {
    template: '%s · Padel Doc',
    default: 'Padel Doc: free padel tools',
  },
  description:
    'Free padel tools. Track matches, run Americanos, analyse video, set racket balance and plan tactics. No account needed.',
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'The Padel Doc',
    url: '/',
    images: [
      { url: '/og.png', width: 1200, height: 630, alt: 'The Padel Doc — free padel tools' },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [{ url: '/og.png', alt: 'The Padel Doc — free padel tools' }],
  },
  // The demo build only (demo.thepadeldoc.com, padel-coach-src specs/demo-site-spec.md 9.3): no page in a search engine.
  ...(IS_DEMO ? { robots: { index: false, follow: false } } : {}),
}

// The browser's bar colour: the tools' light band (padeldoc.js chromeLight).
export const viewport: Viewport = {
  themeColor: '#e9e4dc',
  colorScheme: 'light',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the research pages set data-theme on <html> before React starts (app/research/theme.ts).
    // React writes nothing for it into the page.
    <html lang="en" className={`${splineSans.variable} ${ibmPlexMono.variable}`} suppressHydrationWarning>
      <body>
        {/* The demo build only: the ribbon after the page, as the tools' one. thepadeldoc.com's own tree is exactly
            as it was (one child, no empty slot), so its pages come out byte for byte the same. */}
        {IS_DEMO ? <><main>{children}</main><DemoRibbon /></> : <main>{children}</main>}
        {/* Privacy-light analytics; no cookies, no personal data. thepadeldoc.com only: the demo build has none.
            The rule is site.ts plausibleOn, written out here: next.config.ts puts PADELDOC_SITE in as text at build
            time, so on the demo this is "demo" !== "demo" in this file and the minifier drops the tag, address and all.
            Through an import (IS_DEMO, plausibleOn) it can't, and the address stayed in the code (Kevin 18 Nov 2026). */}
        {process.env.PADELDOC_SITE !== 'demo' && (
          <Script
            defer
            data-domain={PLAUSIBLE_DOMAIN}
            src="https://plausible.io/js/script.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
