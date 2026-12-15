// The launch page's drawn samples (HP1, Kevin 15 Dec 2026): the pure parts. PURE, in a .ts file so Node's test runner
// can load it (usage-sentence.ts says why); tested in launch.test.ts. No words here: they are in _copy/launch.json
// "samples". The page is launch-page.tsx, the panels launch-panel.tsx.

// The hero photo's own size (public/images/launch/hero-2560.jpg is 2576 by 1093), and the pose drawn over its front
// player IN THE PHOTO'S COORDINATES: each joint was placed on the real photo by looking (the right foot's ankle and
// knee behind, the hip, the near shoulder, the elbow, the wrist at the bat, the front knee and ankle). The photo and
// the drawing sit in one box and are cut together (HERO_CUT), so a joint is on the player at every width.
export const HERO_PHOTO = { width: 2576, height: 1093 }
export type Joint = 'backAnkle' | 'backKnee' | 'hip' | 'shoulder' | 'elbow' | 'wrist' | 'frontKnee' | 'frontAnkle'
export const POSE: { joints: Record<Joint, [number, number]>; bones: [Joint, Joint][]; angleAt: Joint; label: { x: number; y: number; width: number; height: number } } = {
  joints: {
    backAnkle: [385, 925],
    backKnee: [573, 898],
    hip: [599, 713],
    shoulder: [782, 571],
    elbow: [814, 666],
    wrist: [922, 806],
    frontKnee: [776, 747],
    frontAnkle: [746, 932],
  },
  bones: [['backAnkle', 'backKnee'], ['backKnee', 'hip'], ['hip', 'shoulder'], ['shoulder', 'elbow'], ['elbow', 'wrist'], ['hip', 'frontKnee'], ['frontKnee', 'frontAnkle']],
  // The one angle label: at the back knee, the joint whose drawn angle is the label's 106 degrees (angleOf, tested),
  // on the court beside it.
  angleAt: 'backKnee',
  label: { x: 354, y: 802, width: 150, height: 66 },
}

// The angle drawn at the labelled joint, in whole degrees: the label must say what the drawing shows.
export function angleOf(): number {
  const at = POSE.joints[POSE.angleAt]
  const [a, b] = POSE.bones.filter((x) => x.includes(POSE.angleAt)).map((x) => POSE.joints[x[0] === POSE.angleAt ? x[1] : x[0]]).map(([x, y]) => [x - at[0], y - at[1]])
  return Math.round((Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1]))) * 180) / Math.PI)
}

// The small arc at the labelled joint, between its two bones, as an SVG path in the photo's coordinates.
export function angleArc(radius: number): string {
  const at = POSE.joints[POSE.angleAt]
  const ends = POSE.bones.filter((b) => b.includes(POSE.angleAt)).map((b) => POSE.joints[b[0] === POSE.angleAt ? b[1] : b[0]])
  if (ends.length !== 2) return ''
  const [a, b] = ends.map(([x, y]) => { const dx = x - at[0], dy = y - at[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d] })
  const p = (u: number[]) => `${(at[0] + u[0] * radius).toFixed(1)} ${(at[1] + u[1] * radius).toFixed(1)}`
  // y runs down the screen: a positive cross product means the second bone is clockwise from the first.
  const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0
  return `M${p(a)} A${radius} ${radius} 0 0 ${sweep} ${p(b)}`
}

// How the box cuts the photo. A phone: the box is 7 by 4, less wide than the photo, so the photo fills its height and
// 30% of what is cut goes off the left. From md: the box is 2.95 by 1, wider than the photo, so the photo fills its
// width and 80% of what is cut goes off the top. (The same sums as object-fit: cover with object-position.)
export const HERO_CUT = { phone: { shape: 7 / 4, x: 0.3 }, wide: { shape: 2.95, y: 0.8 } }
// The part of the photo each cut shows, in the photo's coordinates.
export function heroWindow(cut: 'phone' | 'wide'): { left: number; top: number; right: number; bottom: number } {
  const { width, height } = HERO_PHOTO, own = width / height
  if (cut === 'phone') {
    const seen = width * (HERO_CUT.phone.shape / own), left = (width - seen) * HERO_CUT.phone.x
    return { left, top: 0, right: left + seen, bottom: height }
  }
  const seen = height * (own / HERO_CUT.wide.shape), top = (height - seen) * HERO_CUT.wide.y
  return { left: 0, top, right: width, bottom: top + seen }
}

// The Tracker sample's strip: "1" a point won (a mark up), "0" a point lost (a mark down). The count beside it is
// worked out from the same marks, so the two never disagree.
export const marksOf = (points: unknown): boolean[] => String(points ?? '').split('').filter((c) => c === '1' || c === '0').map((c) => c === '1')
export function tally(points: unknown): { won: number; lost: number; said: string } {
  const m = marksOf(points), won = m.filter(Boolean).length
  return { won, lost: m.length - won, said: `${won} / ${m.length - won}` }
}

// The player page sample: a row's change from then to now, in the copy's words ("up {n}", "down {n}"); '' for none.
export function changeOf(then: number, now: number, words: { up: string; down: string }): string {
  const d = now - then
  if (!Number.isFinite(d) || d === 0) return ''
  return (d > 0 ? words.up : words.down).replace('{n}', String(Math.abs(d)))
}
