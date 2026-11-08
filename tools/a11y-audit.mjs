// Usage: node tools/a11y-audit.mjs   (phone connected over adb, the screen to check in front)
// Lists tappable elements and flags any under 48 dp or without a label a screen reader could speak.
import { execFileSync } from 'node:child_process';

const ADB = process.env.ADB ?? 'adb';
const run = (...a) => execFileSync(ADB, a, { encoding: 'utf8', env: { ...process.env, MSYS_NO_PATHCONV: '1' } });

run('shell', 'uiautomator', 'dump', '/sdcard/ui.xml');
const xml = run('exec-out', 'cat', '/sdcard/ui.xml');
const density = Number(/(\d+)/.exec(run('shell', 'wm', 'density').split('\n').pop() || run('shell', 'wm', 'density'))?.[1] ?? 420) / 160;
const min = 48 * density;

const nodes = [...xml.matchAll(/<node [^>]*>/g)].map((m) => m[0]);
const attr = (n, k) => new RegExp(`${k}="([^"]*)"`).exec(n)?.[1] ?? '';
let bad = 0;
let tappable = 0;
for (const n of nodes) {
  if (attr(n, 'clickable') !== 'true' || attr(n, 'package') !== 'com.najam.enough') continue;
  const [x1, y1, x2, y2] = (/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(attr(n, 'bounds')) ?? []).slice(1).map(Number);
  const w = x2 - x1;
  const h = y2 - y1;
  const label = attr(n, 'content-desc') || attr(n, 'text');
  tappable++;
  const problems = [];
  if (Math.min(w, h) < min - 1) problems.push(`too small ${Math.round(w / density)}x${Math.round(h / density)} dp`);
  if (!label) problems.push('no label (a child may carry it)');
  if (problems.length) bad++;
  console.log(`${problems.length ? 'FLAG' : 'ok  '} ${Math.round(w / density)}x${Math.round(h / density)} dp  "${label.slice(0, 50)}" ${problems.join('; ')}`);
}
console.log(`${tappable} tappable, ${bad} flagged`);
