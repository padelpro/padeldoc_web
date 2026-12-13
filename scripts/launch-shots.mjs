// node scripts/launch-shots.mjs [--out <dir>] [--only tracker-phone,watch,tagger,analyser]
// Retakes the four app pictures on the landing page (public/images/launch): the Match Tracker on a phone, the watch's
// live score, the Match Tagger and the Technique Analyser. Made-up names and a made-up video only: never a real player.
// Job LP1, Kevin 30 Nov 2026.
//
// - The pages come from this repo's public/ (the released tools), served on 127.0.0.1:5296 with netlify.toml's rewrites.
//   Signed out: no Worker, no demo keys. Every request to *.workers.dev or thepadeldoc.com is blocked, so nothing is
//   saved anywhere and every run comes out the same.
// - The video for the Tagger and the Analyser is made here with ffmpeg (on the PATH) from the AI-made photo in
//   padel-coach-src (Claude outputs/landing/landing-hero.jpg, two players, no real people): 12 s, 1280x720 H.264, a slow
//   zoom so it plays as a video. It lives in a temp folder and is deleted at the end, so nothing big is committed.
//   Since WS2 (Kevin 13 Dec 2026) the Tagger's clip is its own, from TAGGER_PHOTO (the full court from behind the back
//   glass), and the Tagger's browser reaches only this computer: anything else is stopped and listed.
// - The watch is drawn by padel-watch's own scripts/shots.mjs (Node, no watch needed). Its test match is between
//   "Kevin & Dean" and "Aoife & Ben", so a copy of that script is run from the temp folder with the names swapped for
//   made-up ones (Sam & Alex v Maya & Leo) and stopped after the view we use. No padel-watch file is changed.
// - The Analyser's skeleton needs the internet: MediaPipe comes from cdn.jsdelivr.net and its model from
//   storage.googleapis.com, as on the live site.
// - Each picture is saved as WebP (ffmpeg's libwebp), under about 200 KB. Tagger and Analyser are taken at 1280x800
//   (2x) and scaled to 1600 px wide, so they stay sharp shown about 640 px wide on a phone or a retina screen.
// - Playwright isn't a dependency here: it's found in node_modules, PLAYWRIGHT_DIR, or a sibling project that has it
//   (as scripts/shots.mjs finds it).
import { createServer } from "node:http";
import { readFile, stat, mkdir } from "node:fs/promises";
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join, extname, normalize, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const PUBLIC = join(ROOT, "public");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : null; };
const OUT = resolve(arg("--out") || join(PUBLIC, "images", "launch"));
const ONLY = (arg("--only") || "").split(",").map((s) => s.trim()).filter(Boolean);
const want = (name) => !ONLY.length || ONLY.includes(name);
const PORT = 5296;
const SITE = `http://127.0.0.1:${PORT}`;
const MAX_BYTES = 200 * 1024;

// The sibling projects: from the main checkouts (C:\users\hp\<repo>) or a worktree folder (C:\Users\Hp\wt-x\<repo>).
const sibling = (name, ...inside) => [join(ROOT, "..", name, ...inside), join(ROOT, "..", "..", name, ...inside)].find((p) => existsSync(p))
  || join(ROOT, "..", name, ...inside);
// The photo is untracked in padel-coach-src, so a worktree of it doesn't have it: the main checkout's copy then.
const PHOTO = process.env.LAUNCH_PHOTO || sibling("padel-coach-src", "Claude outputs", "landing", "landing-hero.jpg");
// The Tagger's own photo (WS2, Kevin 13 Dec 2026): made-up players, the full court from behind the back glass, already cut
// to 16:9 (1600x900). Its clip zooms only a little, from the middle, so the whole court stays in the frame.
const TAGGER_PHOTO = process.env.TAGGER_PHOTO || sibling("padel-coach-src", "Claude outputs", "ws2", "tagger-court-1600.jpg");
const WATCH = process.env.PADEL_WATCH || sibling("padel-watch");
// The made-up players, the same in every picture.
const NAMES = { A1: "Sam", A2: "Alex", B1: "Maya", B2: "Leo" };

// --- Playwright, wherever it's installed ----------------------------------------------------------------------------
function loadPlaywright() {
  const tries = [join(ROOT, "package.json"), process.env.PLAYWRIGHT_DIR && join(process.env.PLAYWRIGHT_DIR, "..", "package.json"),
    ...["padel-content", "ippa"].map((p) => join(sibling(p), "package.json"))].filter(Boolean);
  for (const t of tries) {
    try { return createRequire(t)("playwright"); } catch { /* next */ }
  }
  console.error("launch-shots: Playwright not found. Install it somewhere (npm i -D playwright) or set PLAYWRIGHT_DIR to its folder.");
  process.exit(1);
}

// --- the site, with netlify.toml's rewrites ------------------------------------------------------------------------
const REWRITES = [];
{
  const toml = readFileSync(join(ROOT, "netlify.toml"), "utf8");
  for (const block of toml.split("[[redirects]]").slice(1)) {
    const from = /from\s*=\s*"([^"]+)"/.exec(block), to = /to\s*=\s*"([^"]+)"/.exec(block), status = /status\s*=\s*(\d+)/.exec(block);
    if (from && to && status && status[1] === "200" && to[1].startsWith("/")) REWRITES.push({ from: from[1], to: to[1] });
  }
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
  ".jpg": "image/jpeg", ".woff2": "font/woff2", ".wasm": "application/wasm", ".mp4": "video/mp4" };
async function fileFor(path) {
  const clean = normalize(decodeURIComponent(path)).replace(/^([\\/])+/, "");
  const full = join(PUBLIC, clean);
  if (!full.startsWith(PUBLIC)) return null;
  try {
    const s = await stat(full);
    if (s.isFile()) return full;
    if (s.isDirectory() && existsSync(join(full, "index.html"))) return join(full, "index.html");
  } catch { /* fall through */ }
  for (const r of REWRITES) {
    const hit = r.from.endsWith("/*") ? path === r.from.slice(0, -2) || path.startsWith(r.from.slice(0, -1)) : path === r.from;
    if (hit) return join(PUBLIC, r.to);
  }
  return null;
}
const server = createServer(async (req, res) => {
  const f = await fileFor(new URL(req.url, SITE).pathname);
  if (!f) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream", "Cache-Control": "no-store" });
  res.end(await readFile(f));
});

// --- helpers ----------------------------------------------------------------------------------------------------------
const HIDE = `
  [class*="cookie" i], [id*="cookie" i], [aria-label*="cookie" i], [class*="consent" i], [id*="consent" i],
  [data-dev], [data-dev-only], .dev-only { display: none !important; }
  *, *::before, *::after { caret-color: transparent !important; }
`;
const ffmpeg = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "ignore", "inherit"] });
const button = (page, name) => page.getByRole("button", { name, exact: true }).first();
const tap = async (page, name, wait = 150) => { await button(page, name).click(); await page.waitForTimeout(wait); };
const visible = (loc) => loc.isVisible().catch(() => false);

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; }))));
  });
  await page.waitForTimeout(600);
}

// A file picked the way a person would: the page's own chooser, answered with `file`.
async function chooseFile(page, open, file) {
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 10000 }), open()]);
  await chooser.setFiles(file);
}

// The Match setup sheet (shared by the Tracker and the Tagger): the four names, Sam serves first for his pair, Maya for hers.
async function fillSetup(page) {
  for (const [id, name] of Object.entries(NAMES)) await page.locator(`input[placeholder="${id}"]`).first().fill(name);
  await tap(page, "Team A");
  await button(page, NAMES.A1).click().catch(() => {});
  await button(page, NAMES.B1).click().catch(() => {});
  await tap(page, "Golden point");
  await tap(page, "Save", 500);
}

// PNG to WebP, as small as it needs to be: quality 88 down to 60 until it's under MAX_BYTES. `width` scales it first.
function toWebp(png, webp, width) {
  const scale = width ? ["-vf", `scale=${width}:-1:flags=lanczos`] : [];
  for (const q of [88, 84, 80, 76, 72, 68, 64, 60]) {
    ffmpeg(["-i", png, ...scale, "-c:v", "libwebp", "-quality", String(q), "-compression_level", "6", "-preset", "picture", webp]);
    if (statSync(webp).size <= MAX_BYTES) return q;
  }
  return 60;
}
const dims = (file) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file]).toString().trim().replace(",", "x");

// --- the video: 12 s from the photo, a 16:9 crop round the players and a slow zoom in ---------------------------------
function makeVideo(dir, photo = PHOTO, name = "landing-clip.mp4", court = false) {
  if (!existsSync(photo)) throw new Error(`no photo at ${photo} (set ${court ? "TAGGER_PHOTO" : "LAUNCH_PHOTO"})`);
  const out = join(dir, name);
  const [w, h] = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", photo]).toString().trim().split(",").map(Number);
  const cw = Math.min(w, Math.round((h * 16) / 9 / 2) * 2), ch = Math.min(h, Math.round((cw * 9) / 16 / 2) * 2);
  const cx = Math.max(0, Math.min(w - cw, Math.round(w * 0.06)));   // the players stand in the left half of the photo
  // the court photo: 3% in over the 12 s, from the middle; the landing photo: 10%, towards the players on the left
  const zoom = court ? "z='1+0.03*on/300':x='(iw-iw/zoom)*0.5'" : "z='1+0.1*on/300':x='(iw-iw/zoom)*0.35'";
  ffmpeg(["-loop", "1", "-i", photo, "-vf",
    `crop=${cw}:${ch}:${cx}:0,scale=2560:1440,zoompan=${zoom}:y='(ih-ih/zoom)*0.5':d=1:s=1280x720:fps=25,format=yuv420p`,
    "-frames:v", "300", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-movflags", "+faststart", out]);
  return out;
}

// --- 1. the Tracker on a phone -----------------------------------------------------------------------------------------
// A match under way: three games played on the score buttons, then a game's shots tracked in full (who, outcome, shot,
// where it was hit), so the live score, the momentum line and the session's list all have something in them.
async function tracker(page) {
  await page.getByRole("button", { name: "Dismiss tour tip" }).click().catch(() => {});
  await tap(page, "Setup", 400);
  await fillSetup(page);
  const point = async (team) => { await page.getByRole("button", { name: /^\+ Point/ }).nth(team === "A" ? 0 : 1).click(); await page.waitForTimeout(120); };
  for (const game of ["A", "B", "A", "B", "A"]) for (let i = 0; i < 4; i++) await point(game);
  const court = () => page.locator("svg").filter({ has: page.locator("pattern, line") }).last();
  const SHOTS = [["Sam", "Winner", "Volley", 0.3, 0.1], ["Leo", "Unforced", "Lob", 0.7, 0.8], ["Alex", "Winner", "Overhead", 0.8, 0.2],
    ["Maya", "Winner", "Groundstroke", 0.2, 0.9], ["Sam", "Unforced", "Return", 0.1, 0.9], ["Alex", "Forced", "Chiquita", 0.7, 0.3]];
  for (const [who, outcome, shot, fx, fy] of SHOTS) {
    await page.getByRole("button", { name: new RegExp(`^${who}\\b`) }).first().click();
    await tap(page, outcome);
    await tap(page, shot);
    const hand = page.getByRole("button", { name: fx < 0.5 ? "Forehand" : "Backhand", exact: true });
    if (await hand.count()) await hand.first().click().catch(() => {});
    const c = court();
    await c.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const b = await c.boundingBox();
    const teamA = Object.entries(NAMES).find(([, n]) => n === who)[0][0] === "A";
    await page.mouse.click(b.x + b.width * (0.12 + fx * 0.76), b.y + b.height * (teamA ? 0.56 + fy * 0.36 : 0.08 + fy * 0.36));
    await page.waitForTimeout(250);
  }
  // back to the top: the live score first, as the phone shows it between points
  await page.evaluate(() => {
    const s = [...document.querySelectorAll("*")].find((e) => e.scrollHeight > e.clientHeight + 50 && /auto|scroll/.test(getComputedStyle(e).overflowY));
    (s || document.scrollingElement).scrollTo(0, 0);
  });
  await page.waitForTimeout(2500);   // the Logged tick fades
}

// --- 3. the Tagger --------------------------------------------------------------------------------------------------
// A new match from the video file, the names in Match setup, nine shots tagged with where each was hit, then the Review
// side scrolled to its shot map. Tags 1 s apart are allowed here (the default is 5 s) since the clip is only 12 s.
const TAGS = [[0.5, "Sam", "Winner", "Volley", "Forehand", 0.3, 0.62], [1.7, "Maya", "Unforced", "Lob", "Backhand", 0.7, 0.2],
  [2.9, "Alex", "Winner", "Overhead", "Forehand", 0.75, 0.6], [4.1, "Leo", "Forced", "Volley", "Backhand", 0.6, 0.35],
  [5.3, "Sam", "Unforced", "Return", "Forehand", 0.2, 0.92], [6.5, "Maya", "Winner", "Groundstroke", "Forehand", 0.25, 0.1],
  [7.7, "Alex", "Winner", "Chiquita", "Backhand", 0.65, 0.7], [8.9, "Leo", "Unforced", "Bajada", "Backhand", 0.8, 0.15],
  [10.1, "Sam", "Winner", "Overhead", "Forehand", 0.4, 0.58]];
async function tagger(page, clip) {
  await chooseFile(page, () => button(page, "New match: Upload").click(), clip);
  await page.waitForTimeout(2000);
  // Since TF1 (4 Dec 2026) a loaded video opens in focus mode, its menus hidden and Match setup a button of its own;
  // before that, Match setup was in the Setup menu.
  if (!(await visible(button(page, "Match setup")))) {
    await page.getByRole("button", { name: /^Setup/ }).first().click();
    await page.waitForTimeout(300);
  }
  await page.getByText("Match setup", { exact: true }).first().click();
  await page.waitForTimeout(400);
  await fillSetup(page);
  // tagging starts once the video has been played or moved
  await tap(page, "Forward 5s", 300); await tap(page, "Back 5s", 300);
  const opponent = (who) => (["Sam", "Alex"].includes(who) ? "Maya" : "Sam");
  for (const [t, who, outcome, shot, hand, fx, fy] of TAGS) {
    await page.evaluate((t) => { document.querySelector("video").currentTime = t; }, t);
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: new RegExp(`^${who}`) }).first().click();
    await tap(page, outcome);
    await tap(page, shot);
    // the steps the shot asks for, in whatever order: an overhead's kind, the hand, why the error, who forced it, then where
    // each step answered once (a chosen hand stays on screen as a button, so it can't be the test of what's next)
    const done = new Set();
    const step1 = async (name) => {
      if (done.has(name) || !(await visible(button(page, name)))) return false;
      done.add(name);
      await tap(page, name);
      return true;
    };
    for (let step = 0; step < 6; step++) {
      const spot = page.getByText("Tap where the shot was hit from.", { exact: true });
      if (await visible(spot)) {
        const c = spot.locator("xpath=ancestor::*[.//*[local-name()='svg']][1]").locator("svg").last();
        await c.scrollIntoViewIfNeeded();
        const b = await c.boundingBox();
        await page.mouse.click(b.x + b.width * (0.15 + fx * 0.7), b.y + b.height * (0.08 + fy * 0.84));
        await page.waitForTimeout(300);
        break;
      }
      if (!(await step1("Bandeja")) && !(await step1(hand)) && !(await step1("Net")) && !(await step1(opponent(who)))) break;
    }
    if (await visible(button(page, "Finish"))) await tap(page, "Finish", 300);
  }
  await page.evaluate(() => { const v = document.querySelector("video"); v.pause(); v.currentTime = 6.2; });
  await tap(page, "Review", 800);
  // the shot map in view on the right, the video on the left
  const map = page.getByText(/^Shot map/i).first();
  await map.waitFor({ timeout: 8000 });
  await map.evaluate((el) => {
    el.scrollIntoView({ block: "start" });
    let p = el.parentElement;
    while (p && !(p.scrollHeight > p.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
    if (p) p.scrollBy(0, -34);
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  // the menus back, as the first picture had them (the match's name, the file, Setup and Share)
  if (await visible(button(page, "Show menus"))) await tap(page, "Show menus", 400);
  // the video fills its box (no black bars at the sides)
  await button(page, "Fill").click().catch(() => {});
  await page.waitForTimeout(600);
}

// --- 4. the Analyser ----------------------------------------------------------------------------------------------------
// The video, the whole 12 s as the section, Pose on (the skeleton and its joint angles), a frame a few seconds in.
async function analyser(page, clip) {
  await page.getByText("Just me", { exact: true }).first().click({ timeout: 2000 }).catch(() => {});
  await chooseFile(page, () => page.getByText("Choose a video", { exact: true }).first().click(), clip);
  await page.waitForTimeout(1500);
  await tap(page, "Use this section", 1500);
  for (let i = 0; i < 40; i++) await page.keyboard.press("ArrowRight");   // 40 frames on: 1.6 s into the zoom
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Pose: show the skeleton" }).click();
  // MediaPipe and its model come from the internet; wait for the angle labels
  await page.waitForFunction(() => /\d+°/.test(document.body.innerText) || [...document.querySelectorAll("canvas")].length > 1, null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4000);
}

// --- 2. the watch -----------------------------------------------------------------------------------------------------
// padel-watch's shots script, copied to `dir` with its imports pointed back at padel-watch, the names made up and a stop
// after the view we use: 07-score-game-point (Sam & Alex lead a game to love, 40-0 on Maya's serve: Break point).
const WATCH_VIEW = "07-score-game-point";
function watchShot(dir) {
  const src = join(WATCH, "scripts", "shots.mjs");
  if (!existsSync(src)) throw new Error(`no padel-watch at ${WATCH} (set PADEL_WATCH)`);
  const mock = pathToFileURL(join(WATCH, "scripts", "zos-mock")).href + "/";
  let s = readFileSync(src, "utf8").replaceAll("'./zos-mock/", `'${mock}`);
  s = s.replace(/\bKevin\b/g, "Sam").replace(/\bDean\b/g, "Alex").replace(/\bAoife\b/g, "Maya").replace(/\bBen\b/g, "Leo");
  const stop = `shot('${WATCH_VIEW}')`;
  if (!s.includes(stop)) throw new Error(`padel-watch's shots script has no ${WATCH_VIEW} view any more: pick another in launch-shots.mjs`);
  s = s.replace(stop, `${stop}; page.onDestroy(); if (profile) rmSync(profile, { recursive: true, force: true }); process.exit(0)`);
  const copy = join(dir, "watch-shots.mjs");
  writeFileSync(copy, s);
  const out = join(dir, "watch");
  execFileSync(process.execPath, [copy, out], { cwd: WATCH, stdio: ["ignore", "ignore", "inherit"], timeout: 300000 });
  const png = join(out, `${WATCH_VIEW}.png`);
  if (!existsSync(png)) throw new Error("the watch view wasn't drawn (padel-watch's shots script needs Edge or Chrome)");
  return png;
}

// --- go ---------------------------------------------------------------------------------------------------------------
await mkdir(OUT, { recursive: true });
const work = mkdtempSync(join(tmpdir(), "launch-shots-"));
const made = [];
let browser = null;
try {
  if (want("watch")) {
    toWebp(watchShot(work), join(OUT, "watch.webp"));
    made.push("watch");
  }
  if (["tracker-phone", "tagger", "analyser"].some(want)) {
    const clip = want("analyser") ? makeVideo(work) : null;
    const courtClip = want("tagger") ? makeVideo(work, TAGGER_PHOTO, "court-clip.mp4", true) : null;
    const { chromium } = loadPlaywright();
    await new Promise((r, j) => { server.once("error", j); server.listen(PORT, "127.0.0.1", r); });
    browser = await chromium.launch();
    const SHOTS = [
      { name: "tracker-phone", path: "/tracker", viewport: { width: 390, height: 844 }, scale: 2, mobile: true, before: tracker,
        store: { pc_tour_seen_tracker: "true" } },
      { name: "tagger", path: "/tagger", viewport: { width: 1280, height: 860 }, scale: 2, width: 1600, before: tagger, court: true, local: true,
        store: { pc_tour_seen_vtag: "true", pc_vtag_betanotice: "true", pc_vtag_defaultpanel: JSON.stringify({ preRoll: 1, postRoll: 1, minGap: 1,
          buttons: [{ type: "Volley", outcome: "winner", key: "q" }, { type: "Smash", outcome: "winner", key: "w" }, { type: "Bandeja", outcome: "winner", key: "e" },
            { type: "Víbora", outcome: "winner", key: "r" }, { type: "Volley", outcome: "unforced", key: "a" }, { type: "Groundstroke", outcome: "unforced", key: "s" }] }) } },
      { name: "analyser", path: "/analyse", viewport: { width: 1280, height: 800 }, scale: 2, width: 1600, before: analyser, store: {} },
    ];
    for (const s of SHOTS.filter((x) => want(x.name))) {
      const context = await browser.newContext({ viewport: s.viewport, deviceScaleFactor: s.scale, isMobile: !!s.mobile, hasTouch: !!s.mobile,
        colorScheme: "light", locale: "en-IE", timezoneId: "Europe/Dublin" });
      try {
        await context.addInitScript((kv) => { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); }, { pc_theme: JSON.stringify("light"), ...s.store });
        await context.route(/^https?:\/\/([^/]*\.)?(workers\.dev|thepadeldoc\.com)(\/|$)/, (route) => route.abort());
        // local: only this computer (WS2). Every other request is stopped and listed, so the report can say what was asked.
        const away = [];
        if (s.local) await context.route((u) => !/^(https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/|data:|blob:)/.test(u.href), (route) => { away.push(route.request().url()); return route.abort(); });
        const page = await context.newPage();
        page.on("pageerror", (e) => console.warn(`  ${s.name}: page error: ${e.message}`));
        page.on("console", (m) => { if (m.type() === "error") console.warn(`  ${s.name}: console error: ${m.text()}`); });
        await page.goto(SITE + s.path, { waitUntil: "domcontentloaded" });
        await page.addStyleTag({ content: HIDE });
        await settle(page);
        await s.before(page, s.court ? courtClip : clip);
        if (s.local) console.log(`  ${s.name}: ${away.length} request(s) beyond this computer, all stopped${away.length ? ":\n    " + [...new Set(away)].join("\n    ") : ""}`);
        const png = join(work, `${s.name}.png`);
        await page.screenshot({ path: png, animations: "disabled" });
        toWebp(png, join(OUT, `${s.name}.webp`), s.width);
        made.push(s.name);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  if (browser) await browser.close();
  server.close();
  rmSync(work, { recursive: true, force: true });
}
for (const name of made) {
  const f = join(OUT, `${name}.webp`);
  console.log(`${name}.webp  ${dims(f)}  ${Math.round(statSync(f).size / 1024)} KB`);
}
