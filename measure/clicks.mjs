/*
 * Draws made-up product screens where every click opens the next one, and writes down where and when each click was.
 *   node clicks.mjs OUT [seed] [count]
 */
import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
const [out, seed = "1", count = "100"] = process.argv.slice(2);
let s = (+seed * 2654435761) >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const WORDS = "Quarterly review,Ship the onboarding,Waiting for approval,Renewal next week,Draft saved,Assigned to design,Updated a moment ago,Needs a second look,Synced,Blocked by billing,Weekly digest,Two people viewing".split(","), DO = "Open,Continue,Save changes,Invite,Export,Review,Approve,Next,Create,Publish".split(",");
const LOOKS = [["#ffffff", "#111114", "#6b6b74", "#f4f4f6", "#3b5bff"], ["#fbf8f3", "#2a2320", "#85776e", "#f1ebe2", "#c2571a"], ["#0d0e11", "#ececf1", "#8a8b96", "#191b20", "#7c8cff"], ["#1e1e2e", "#cdd6f4", "#8a90ab", "#28283b", "#f5a97f"]];
const go = () => `<button data-go>${pick(DO)}</button>`;
const rows = (n, at, c) => Array.from({ length: n }, (_, i) => `<div class="row"><span>${pick(WORDS)}</span><span class="dim">${pick(WORDS)}</span>${i === at ? go() : "<span></span>"}</div>`).join("");
const KINDS = {
  table: () => { const n = int(6, 11); return `<h1>${pick(WORDS)}</h1>${rows(n, int(0, n - 1))}`; },
  form: () => `<h1>${pick(WORDS)}</h1>${Array.from({ length: int(2, 5) }, () => `<label class="dim">${pick(WORDS)}</label><div class="field">${pick(WORDS)}</div>`).join("")}<br>${go()}`,
  cards: () => { const at = int(0, 5); return `<h1>${pick(WORDS)}</h1><div class="grid">${Array.from({ length: 6 }, (_, i) => `<div class="card"><p>${pick(WORDS)}</p><p class="dim">${pick(WORDS)}</p>${i === at ? go() : ""}</div>`).join("")}</div>`; },
  dialog: () => `<h1>${pick(WORDS)}</h1>${rows(9, -1)}<div class="pop"><p>${pick(WORDS)}</p><p class="dim">${pick(WORDS)}. ${pick(WORDS)}.</p>${go()}</div>`,
  corner: () => `<h1>${pick(WORDS)}</h1>${rows(8, -1)}<div style="position:absolute;right:48px;${pick(["top:48px", "bottom:40px"])}">${go()}</div>`,
};
const css = (c) => `*{box-sizing:border-box;margin:0}body{background:${c[0]};color:${c[1]};font:400 15px/1.5 -apple-system,sans-serif;padding:56px 64px 40px 300px;height:900px;overflow:hidden}aside{position:fixed;inset:0 auto 0 0;width:236px;background:${c[3]};padding:48px 24px;display:grid;gap:16px;align-content:start;color:${c[2]}}h1{font-size:28px;margin-bottom:28px}.dim{color:${c[2]}}.row{display:grid;grid-template-columns:1fr 1fr 150px;height:56px;align-items:center;border-bottom:1px solid ${c[3]}}label{display:block;margin:18px 0 6px}.field{border:1px solid ${c[2]}55;border-radius:8px;padding:11px 14px;width:560px}button{font:inherit;border:0;margin-top:0;background:${c[4]};color:${c[0]};border-radius:8px;padding:9px 16px;width:max-content}br+button{margin-top:22px}.grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px}.card{background:${c[3]};border-radius:14px;padding:22px;height:220px;display:grid;align-content:start;gap:10px}.pop{position:absolute;left:${"50%"};top:50%;translate:-50% -50%;width:440px;background:${c[3]};border-radius:16px;padding:28px;display:grid;gap:16px;box-shadow:0 24px 80px #0006}`;

mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--force-device-scale-factor=2"] }), page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const frames = [], events = [], truth = [];
let t = 0, px = 0.5, py = 0.5, c = pick(LOOKS);
for (let i = 0; i <= +count; i++) {
  if (rnd() < 0.15) c = pick(LOOKS);
  await page.setContent(`<style>${css(c)}</style><aside><span>Home</span><span>Inbox</span><span>People</span><span>Reports</span></aside>${KINDS[pick(Object.keys(KINDS))]()}`);
  const r = await page.evaluate(() => { const r = document.querySelector("[data-go]").getBoundingClientRect(); return [r.x / 1440, r.y / 900, r.width / 1440, r.height / 900]; });
  const file = `${String(i).padStart(4, "0")}.jpg`;
  await page.screenshot({ path: `${out}/${file}`, type: "jpeg", quality: 92 });
  frames.push({ t: +t.toFixed(3), file });
  if (i === +count) { t += 3; break; }
  const wait = 2 + rnd() * 2.5, at = t + wait, x = r[0] + r[2] * (0.25 + rnd() * 0.5), y = r[1] + r[3] * (0.3 + rnd() * 0.4), move = 0.5 + rnd() * 0.5;
  for (let k = 0; k <= 30; k++) { const e = 1 - (1 - k / 30) ** 3; events.push({ kind: "pointer", t: +(at - 0.25 - move + (move * k) / 30).toFixed(3), x: px + (x - px) * e, y: py + (y - py) * e }); }
  events.push({ kind: "click", t: +at.toFixed(3), x, y });
  truth.push({ t: +at.toFixed(3), x, y, box: r });
  [px, py] = [x, y];
  t = at + 0.05 + rnd() * 0.25;
}
await b.close();
writeFileSync(`${out}/take.json`, JSON.stringify({ version: 1, width: 2880, height: 1800, end: +t.toFixed(3), frames, events }));
writeFileSync(`${out}/truth.json`, JSON.stringify(truth));
console.log(`${truth.length} clicks in ${t.toFixed(0)} s`);
