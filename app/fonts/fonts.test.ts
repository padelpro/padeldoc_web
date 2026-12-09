// The site's two fonts come from the site itself (FN1, Kevin 9 Dec 2026): a build fetches nothing from Google, so a
// Netlify build cannot stop at "An error occurred in next/font" again. This pins the files (the bytes Google served
// to next/font/google on 9 Dec 2026: Spline Sans v16, IBM Plex Mono v23), their licences, and how app/layout.tsx
// declares them, so the page's font CSS stays what next/font/google wrote for it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..', '..')
const read = (p: string) => readFileSync(join(root, p), 'utf8')
const filesUnder = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? filesUnder(p) : [p]
})

// name, bytes, SHA-256
const FILES: [string, number, string][] = [
  ['ibm-plex-mono-cyrillic-400.woff2', 5472, '77eabc24c693d98b54dff97ca5052da0f7a24e69b797193a0b6a1ea094c56c92'],
  ['ibm-plex-mono-cyrillic-500.woff2', 5464, 'c9507256e987c507ba0f36631978e3d898933ecfabc893560fa4473d9ce19b97'],
  ['ibm-plex-mono-cyrillic-600.woff2', 5532, 'b64d53b3ffb7d9f7ae86ae645c38236ef83957c10fc2fbc48af7137c3496edac'],
  ['ibm-plex-mono-cyrillic-ext-400.woff2', 4348, 'c6f09ee0e0a24b7c85ecb2a601eb99332f65b1f6b37c31e0bbe73fb307625eca'],
  ['ibm-plex-mono-cyrillic-ext-500.woff2', 4336, '311098be73eac339128f0b5a6e33d72645b6f87488541fdf467c402152d297fd'],
  ['ibm-plex-mono-cyrillic-ext-600.woff2', 4320, 'f746246b6b0b641f99d9e26e0bf4e42197bde692126857857f0195a94362d52a'],
  ['ibm-plex-mono-latin-400.woff2', 10016, '52de70091213c9eab340e2a7ac59e7b6b2b94e089bf69ef38479b22cfde4274c'],
  ['ibm-plex-mono-latin-500.woff2', 10056, 'f17f51948d10b67d907393ccbac551912f2c2bd2c5af19be3aabe2f456f8fe54'],
  ['ibm-plex-mono-latin-600.woff2', 10108, '5b7716398b823c97f0553b4d0d45bdba9b8a6efe73c429d3fc1cbceadd64adb0'],
  ['ibm-plex-mono-latin-ext-400.woff2', 8780, 'e2318e4993a9cd4a2aad0eb1798c41d8bddec6ee7850f627e44653c15712a2b6'],
  ['ibm-plex-mono-latin-ext-500.woff2', 8872, 'ded8ac6ac2369f6cdc3b8f55b172e02bfcd3ab6b92744e40b477e2a978db03c2'],
  ['ibm-plex-mono-latin-ext-600.woff2', 8968, '382bddd14c18b4909e61044933271060a09d536f1800c74c2005cf1d4b0d7b61'],
  ['ibm-plex-mono-symbols2-400.woff2', 2956, '5dfe096c2fc37fc780e3a061c753d1ad4aacf4749fee104d08713f4a167913a1'],
  ['ibm-plex-mono-symbols2-500.woff2', 2892, 'ca434d24cfdf35f0ee4c1fd8c7f7d77ac3e7ac8656423b14ba0bd4a80f9acd90'],
  ['ibm-plex-mono-symbols2-600.woff2', 2956, '078d6e57bf60481df735df5661deb3a7a589f7fe9bb6e5ab4effe769e04de599'],
  ['ibm-plex-mono-vietnamese-400.woff2', 3972, '7aa405510f9da1e3b14fe24425d2b0f4123fbece19596bd9e50a76f5c85a7054'],
  ['ibm-plex-mono-vietnamese-500.woff2', 4004, '4010f58bc2759100ae409dbcb1b6490ab3ae8bf040d5787be29dd9cf7f10ea32'],
  ['ibm-plex-mono-vietnamese-600.woff2', 4148, 'a24038dec8b85117fe5c80057abf549cb6c9d785a5bcd723005495c5d3f0439a'],
  ['spline-sans-latin-ext.woff2', 21048, 'd13b339c84af67cc3b402cc08f2f53e08f29b65b9ca5ac7b729b5b4243a02638'],
  ['spline-sans-latin.woff2', 57844, '14ed7b4db18fb8fd77f252da580df74f457f81a788cff0b71f357e882279156c'],
]

// The ranges Google's CSS gives each subset (the same for both families where both have the subset).
const RANGE: Record<string, string> = {
  latin: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
  'latin-ext': 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF',
  vietnamese: 'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
  symbols2: 'U+2000-2001, U+2004-2008, U+200A, U+23B8-23BD, U+2500-259F',
  cyrillic: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
  'cyrillic-ext': 'U+0460-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F',
}

// Each localFont({ ... }) call in the layout, read as text: next/font wants literals, so the text is the truth.
type Call = { name: string; body: string; paths: [string, string][]; family: string; range: string; variable: string | null; preload: boolean }
function calls(): Call[] {
  const layout = read('app/layout.tsx')
  return [...layout.matchAll(/const (\w+) = localFont\(\{([\s\S]*?)\n\}\)/g)].map((m) => {
    const body = m[2]
    const one = (re: RegExp) => (re.exec(body) || [])[1] ?? null
    return {
      name: m[1], body,
      paths: [...body.matchAll(/\{ path: '\.\/fonts\/([^']+)', weight: '(\d+)', style: 'normal' \}/g)].map((p) => [p[1], p[2]] as [string, string]),
      family: one(/\{ prop: 'font-family', value: '([^']+)' \}/) || '',
      range: one(/\{ prop: 'unicode-range', value: '([^']+)' \}/) || '',
      variable: one(/\n  variable: '([^']+)',/),
      preload: !/\n  preload: false,/.test(body),
    }
  })
}

test('the font files: the twenty Google served, byte for byte, and nothing else', () => {
  const found = readdirSync(here).filter((n) => /\.(woff2?|ttf|otf|eot)$/.test(n)).sort()
  assert.deepEqual(found, FILES.map(([n]) => n).sort())
  for (const [name, bytes, sha] of FILES) {
    const b = readFileSync(join(here, name))
    assert.equal(b.length, bytes, name)
    assert.equal(createHash('sha256').update(b).digest('hex'), sha, name)
    assert.equal(b.subarray(0, 4).toString('latin1'), 'wOF2', `${name} is a woff2 file`)
  }
})

test('each family has its licence beside it: the SIL Open Font License 1.1, with the family\'s own copyright line', () => {
  const spline = read('app/fonts/OFL-spline-sans.txt'), plex = read('app/fonts/OFL-ibm-plex-mono.txt')
  for (const text of [spline, plex]) {
    assert.match(text, /SIL OPEN FONT LICENSE Version 1\.1 - 26 February 2007/)
    assert.match(text, /PERMISSION & CONDITIONS/)
    assert.match(text, /TERMINATION/)
    assert.match(text, /DISCLAIMER/)
  }
  assert.match(spline, /^Copyright 2021 The Spline Sans Project Authors \(https:\/\/github\.com\/SorkinType\/SplineSans\)/)
  assert.match(plex, /^Copyright © 2017 IBM Corp\. with Reserved Font Name "Plex"/)
})

test('no file of the site asks next/font/google for a font, so a build fetches none', () => {
  const sources = [...filesUnder(join(root, 'app')), join(root, 'next.config.ts')].filter((p) => /\.(tsx?|jsx?|mjs|css)$/.test(p) && !/\.test\.ts$/.test(p))
  assert.ok(sources.length > 40)
  for (const p of sources) {
    const text = readFileSync(p, 'utf8')
    // (An import of it, in any form; a comment may still say where the files came from.)
    assert.equal(/(from\s+|require\(\s*|import\(\s*)['"]next\/font\/google['"]/.test(text), false, `${p} uses next/font/google`)
    assert.equal(/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(text), false, `${p} names Google's font hosts`)
  }
  assert.match(read('app/layout.tsx'), /^import localFont from 'next\/font\/local'$/m)
})

test('the layout declares what next/font/google wrote: one call per subset, the family by name, its range, swap', () => {
  const all = calls()
  assert.deepEqual(all.map((c) => c.name), ['splineSans', 'splineSansLatinExt', 'ibmPlexMono', 'ibmPlexMonoLatinExt', 'ibmPlexMonoVietnamese',
    'ibmPlexMonoSymbols2', 'ibmPlexMonoCyrillic', 'ibmPlexMonoCyrillicExt'])
  const used = new Set<string>()
  for (const c of all) {
    const spline = c.name.startsWith('splineSans')
    assert.equal(c.family, spline ? 'Spline Sans' : 'IBM Plex Mono', c.name)
    // Spline Sans is one variable file per subset, declared once per weight; IBM Plex Mono is one file per weight.
    assert.deepEqual(c.paths.map(([, w]) => w), spline ? ['400', '500', '600', '700'] : ['400', '500', '600'], c.name)
    const subset = c.paths[0][0].replace(/^(spline-sans|ibm-plex-mono)-/, '').replace(/(-\d+)?\.woff2$/, '')
    for (const [file, weight] of c.paths) {
      assert.equal(file, spline ? `spline-sans-${subset}.woff2` : `ibm-plex-mono-${subset}-${weight}.woff2`, c.name)
      used.add(file)
    }
    assert.equal(c.range, RANGE[subset], `${c.name}: the ${subset} range`)
    assert.match(c.body, /\n  display: 'swap',/, c.name)
    // The fallback faces are globals.css's, with Google's numbers: next must not work out its own.
    assert.match(c.body, /\n  adjustFontFallback: false,/, c.name)
    // Only the latin files are preloaded, and only the latin call of each family sets the CSS variable.
    assert.equal(c.preload, subset === 'latin', `${c.name}: preload`)
    assert.equal(c.variable, subset !== 'latin' ? null : spline ? '--font-spline-sans' : '--font-ibm-plex-mono', `${c.name}: variable`)
    if (subset === 'latin') assert.match(c.body, spline ? /\n  fallback: \['Spline Sans Fallback'\],/ : /\n  fallback: \['IBM Plex Mono Fallback'\],/, c.name)
  }
  assert.deepEqual([...used].sort(), FILES.map(([n]) => n).sort(), 'every file is used, and no other')
  assert.match(read('app/layout.tsx'), /<html lang="en" className=\{`\$\{splineSans\.variable\} \$\{ibmPlexMono\.variable\}`\}/)
})

test('the fallback faces and the names the rest of the site asks for', () => {
  const css = read('app/globals.css')
  assert.match(css, /@font-face \{ font-family: "Spline Sans Fallback"; src: local\("Arial"\); ascent-override: 95\.03%; descent-override: 23\.33%; line-gap-override: 0\.00%; size-adjust: 101\.39%; \}/)
  assert.match(css, /@font-face \{ font-family: "IBM Plex Mono Fallback"; src: local\("Arial"\); ascent-override: 76\.16%; descent-override: 20\.43%; line-gap-override: 0\.00%; size-adjust: 134\.59%; \}/)
  assert.match(css, /--font-sans: var\(--font-spline-sans\), /)
  assert.match(css, /--font-mono: var\(--font-ibm-plex-mono\), /)
  // Why the families keep their own names: the sign-up form's bundle (the padel-coach-src release's) asks by name.
  const form = read('app/_tools/signup-form.js')
  assert.ok(form.includes('"Spline Sans"'), 'the sign-up form asks for Spline Sans by name')
  assert.ok(form.includes('"IBM Plex Mono"'), 'the sign-up form asks for IBM Plex Mono by name')
})
