// The misty court wallpaper (WP1, Kevin 4 Dec 2026): Kevin's own photo behind the coach's Home and a player's page in
// the app (padel-coach-src components/Wallpaper.jsx), under a veil (white at 50% in light, navy at 90% in dark).
//   node scripts/wallpaper.mjs <the photo.png>     writes public/images/launch/misty-court-{1627,1024}.{avif,jpg}
//   node scripts/wallpaper.mjs --check             measures the four files as they are
// The copies are 1627 and 1024 px wide (never enlarged), AVIF and JPEG, with no metadata. The PNG is not shipped.
//
// THE LIFT. Grey words sit bare on the wallpaper, and under white at 50% they need the picture no darker than a
// relative luminance of about 0.28 to read 4.5 to 1. The photo's darkest pixels (the racket's frame and holes, at the
// left edge) are 0.15, which leaves grey at 3.7 to 1. So before encoding, a pixel darker than LIFT.knee is mixed towards
// white, just enough: the darkest lands on LIFT.floor, a pixel at the knee or lighter is not touched, and the ones
// between keep their order. Mixing with white keeps the hue (it is a veil a pixel). About 6% of the picture changes,
// nearly all of it the racket. The floor is above the 0.28 so the encoders' own noise and a browser's scaling stay
// clear of it. The app pins the result (padel-coach-src components/wallpaper.js WALL_PHOTO); the test here pins the files.
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const NAME = 'misty-court'
export const DIR = 'public/images/launch'
export const WIDTHS = [1627, 1024]
export const QUALITY = { avif: 85, jpg: 82 }
export const LIFT = { floor: 0.32, knee: 0.4 }

// WCAG relative luminance of an sRGB pixel (0 to 255 a channel).
const LIN = Float64Array.from({ length: 256 }, (_, v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
export const lum = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b]

// The darkest and lightest pixels of raw RGB data.
export function extremes(data) {
  let lo = Infinity, hi = -Infinity
  for (let i = 0; i < data.length; i += 3) {
    const l = lum(data[i], data[i + 1], data[i + 2])
    if (l < lo) lo = l
    if (l > hi) hi = l
  }
  return { darkest: lo, lightest: hi }
}

// Raw RGB data with its darkest pixels lifted. -> { data, changed (pixels), most (levels a channel moved at most) }
export function lift(data, { floor, knee } = LIFT) {
  const lo = extremes(data).darkest
  const out = Buffer.from(data)
  let changed = 0, most = 0
  if (!(lo < floor)) return { data: out, changed, most }
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2], l = lum(r, g, b)
    if (l >= knee) continue
    const want = floor + (l - lo) * (knee - floor) / (knee - lo)
    // The least white that reaches it, mixed in the picture's own values as a veil is.
    let a = 0, z = 1
    for (let n = 0; n < 20; n++) {
      const k = (a + z) / 2
      const m = (v) => Math.round(v + k * (255 - v))
      if (lum(m(r), m(g), m(b)) >= want) z = k; else a = k
    }
    const m = (v) => Math.round(v + z * (255 - v))
    out[i] = m(r); out[i + 1] = m(g); out[i + 2] = m(b)
    if (out[i] !== r || out[i + 1] !== g || out[i + 2] !== b) changed++
    most = Math.max(most, out[i] - r, out[i + 1] - g, out[i + 2] - b)
  }
  return { data: out, changed, most }
}

export const fileOf = (width, ext) => `${NAME}-${width}.${ext}`
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

// sharp comes with Next (its image pipeline); it is asked for only when this file is run, never by the test's imports.
const root = fileURLToPath(new URL('..', import.meta.url))
const sharpOf = () => createRequire(join(root, 'package.json'))('sharp')
const rawOf = (sharp, input, opts) => sharp(input, opts).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true })

async function measure(sharp) {
  for (const w of WIDTHS) for (const ext of ['avif', 'jpg']) {
    const f = join(root, DIR, fileOf(w, ext))
    const { data, info } = await rawOf(sharp, f)
    const x = extremes(data)
    console.log(`${fileOf(w, ext)}  ${info.width} x ${info.height}  ${statSync(f).size} bytes  darkest ${x.darkest.toFixed(4)}  lightest ${x.lightest.toFixed(4)}  sha256 ${sha256(readFileSync(f))}`)
  }
}

async function make(sharp, src) {
  const meta = await sharp(src).metadata()
  const { data, info } = await rawOf(sharp, src)
  const before = extremes(data)
  const lifted = lift(data)
  const after = extremes(lifted.data)
  console.log(`${src}: ${meta.width} x ${meta.height}. Darkest ${before.darkest.toFixed(4)} -> ${after.darkest.toFixed(4)}; ` +
    `${(100 * lifted.changed / (info.width * info.height)).toFixed(2)}% of the pixels changed, by ${lifted.most} levels at most.`)
  for (const w of WIDTHS) {
    const base = () => sharp(lifted.data, { raw: { width: info.width, height: info.height, channels: 3 } }).resize({ width: Math.min(w, info.width), withoutEnlargement: true, kernel: 'lanczos3' })
    await base().avif({ quality: QUALITY.avif, effort: 9, chromaSubsampling: '4:4:4' }).toFile(join(root, DIR, fileOf(w, 'avif')))
    await base().jpeg({ quality: QUALITY.jpg, mozjpeg: true, progressive: true }).toFile(join(root, DIR, fileOf(w, 'jpg')))
  }
  await measure(sharp)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = process.argv[2]
  if (!arg) { console.error('usage: node scripts/wallpaper.mjs <the photo.png> | --check'); process.exit(1) }
  const sharp = sharpOf()
  if (arg === '--check') await measure(sharp); else await make(sharp, arg)
}
