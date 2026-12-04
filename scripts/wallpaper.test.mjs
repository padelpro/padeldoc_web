// scripts/wallpaper.mjs (WP1, Kevin 4 Dec 2026): the misty court wallpaper's four files, and the lift that keeps grey
// words readable on it. The files are read as bytes (no image library here); the lift runs on made-up pixels.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, existsSync } from 'node:fs'
import { NAME, DIR, WIDTHS, QUALITY, LIFT, lum, extremes, lift, fileOf, sha256 } from './wallpaper.mjs'

const here = new URL('..', import.meta.url)
const bytes = (f) => readFileSync(new URL(`${DIR}/${f}`, here))

// A JPEG's size, from its frame header (SOF0 or SOF2).
function jpegSize(b) {
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) return null
    const marker = b[i + 1], len = b.readUInt16BE(i + 2)
    if (marker === 0xc0 || marker === 0xc2) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) }
    i += 2 + len
  }
  return null
}
// An AVIF's size, from its ispe box (4 bytes of version and flags, then the width and the height).
function avifSize(b) {
  const at = b.indexOf(Buffer.from('ispe'))
  return at < 0 ? null : { width: b.readUInt32BE(at + 8), height: b.readUInt32BE(at + 12) }
}

// What the committed files are: scripts/wallpaper.mjs --check prints these. A new encode is a new line here.
const FILES = {
  'misty-court-1627.avif': { bytes: 41563, sha256: '92a82956be3b6eeadd6ecdef2cc33a08c9c494431cc5d3383c240620f0691dd7', width: 1627, height: 967 },
  'misty-court-1627.jpg': { bytes: 50844, sha256: '0a6df3e2474f6856330eda948be960ece5710c131fd306cae7e46237c2176cc0', width: 1627, height: 967 },
  'misty-court-1024.avif': { bytes: 24075, sha256: '1ceebe930b2b77894f0fa76d3cf894289ff2f616b2787b3894e541de389130a9', width: 1024, height: 609 },
  'misty-court-1024.jpg': { bytes: 26283, sha256: '9f89922b8f9a3b436913da78081299eee3fc0e622113ffae0220230a54fddf7b', width: 1024, height: 609 },
}

test('the four files: AVIF and JPEG at 1627 and 1024 wide, never enlarged, where the TW1 photos are', () => {
  assert.equal(NAME, 'misty-court')
  assert.equal(DIR, 'public/images/launch')
  assert.deepEqual(WIDTHS, [1627, 1024])
  assert.deepEqual(Object.keys(FILES).sort(), WIDTHS.flatMap((w) => [fileOf(w, 'avif'), fileOf(w, 'jpg')]).sort())
  for (const [f, want] of Object.entries(FILES)) {
    const b = bytes(f)
    assert.equal(statSync(new URL(`${DIR}/${f}`, here)).size, want.bytes, `${f}: its size`)
    assert.equal(sha256(b), want.sha256, `${f}: the file scripts/wallpaper.mjs made`)
    const size = f.endsWith('.jpg') ? jpegSize(b) : avifSize(b)
    assert.deepEqual(size, { width: want.width, height: want.height }, `${f}: ${want.width} wide`)
    assert.ok(size.width <= 1627, 'never wider than the photo itself')
  }
  assert.ok(FILES['misty-court-1627.avif'].bytes < 120 * 1024, 'the big AVIF is under 120 KB')
  assert.ok(Object.values(FILES).every((x) => x.bytes < 120 * 1024), 'and so is every other')
  assert.deepEqual(QUALITY, { avif: 85, jpg: 82 })
})

test('no metadata in them, and the PNG itself is not shipped', () => {
  for (const f of Object.keys(FILES)) {
    const s = bytes(f).toString('latin1')
    assert.ok(!s.includes('Exif'), `${f}: no EXIF`)
    assert.ok(!s.includes('<x:xmpmeta') && !s.includes('http://ns.adobe.com/xap'), `${f}: no XMP`)
  }
  assert.ok(!existsSync(new URL(`${DIR}/${NAME}.png`, here)) && !existsSync(new URL(`public/images/${NAME}.png`, here)))
})

test('the lift: only the darkest pixels move, towards white, to the floor; the rest of the picture is as it was', () => {
  assert.deepEqual(LIFT, { floor: 0.32, knee: 0.4 })
  // The racket's darkest grey, a mid grey under the knee, one just over it, the mist, white.
  const px = [[99, 109, 124], [150, 158, 168], [175, 180, 188], [220, 226, 232], [255, 255, 255]]
  const src = Buffer.from(px.flat())
  assert.ok(lum(...px[0]) < 0.16 && lum(...px[1]) < LIFT.knee && lum(...px[2]) >= LIFT.knee)
  const out = lift(src)
  const got = px.map((_, i) => [...out.data.subarray(i * 3, i * 3 + 3)])
  assert.ok(Math.abs(lum(...got[0]) - LIFT.floor) < 0.004, 'the darkest lands on the floor')
  assert.ok(extremes(out.data).darkest >= LIFT.floor - 0.004)
  assert.ok(lum(...got[1]) > lum(...px[1]) && lum(...got[1]) < LIFT.knee, 'between the two: lifted a little, still under the knee')
  assert.ok(lum(...got[0]) < lum(...got[1]), 'and still in order')
  assert.deepEqual(got.slice(2), px.slice(2), 'at the knee or lighter: not touched')
  assert.equal(out.changed, 2)
  assert.ok(got[0][0] <= got[0][1] && got[0][1] <= got[0][2], 'mixed with white: the blue-grey keeps its hue')
  // A picture with nothing under the floor comes back as it was.
  const light = Buffer.from([200, 200, 200, 240, 240, 240])
  assert.deepEqual([...lift(light).data], [...light])
  assert.equal(lift(light).changed, 0)
  // Under white at 50% the floor reads: the app's muted grey (#4b5560) 4.5 to 1 or better.
  const veiled = got[0].map((v) => (255 + v) / 2)
  const grey = lum(0x4b, 0x55, 0x60)
  const L = 0.2126 * ((veiled[0] / 255 + 0.055) / 1.055) ** 2.4 + 0.7152 * ((veiled[1] / 255 + 0.055) / 1.055) ** 2.4 + 0.0722 * ((veiled[2] / 255 + 0.055) / 1.055) ** 2.4
  assert.ok((L + 0.05) / (grey + 0.05) >= 4.5, 'the reason for the lift')
})
