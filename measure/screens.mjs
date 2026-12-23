/*
 * Draws made-up product screens and writes down exactly where the private things are.
 *   node screens.mjs OUT [seed] [count] [plain]
 * With "plain" nothing is private and everything only looks like it. Same seed, same screens.
 */
import { chromium } from "playwright-core"; // npm install playwright-core, and Chrome
import { mkdirSync, writeFileSync } from "node:fs";
const [out, seed = "1", count = "200", plain] = process.argv.slice(2), HOLD = 2.4;
let s = (+seed * 2654435761) >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)], int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), from = (set, n) => Array.from({ length: n }, () => pick(set)).join("");
const D = "0123456789", L = "abcdefghijklmnopqrstuvwxyz", AN = L + L.toUpperCase() + D;
const first = "ava noah mia liam zoe omar lena ravi nina hugo iris theo maya finn anya jude rosa kai elif marc".split(" "), last = "chen silva novak okafor weber rossi khan moreau lind park costa ahmed brandt kaur dunn ortiz".split(" ");
const luhn = (d) => { const t = [...d].reverse().reduce((a, c, i) => a + (i % 2 ? +c : +c * 2 > 9 ? +c * 2 - 9 : +c * 2), 0); return d + ((10 - (t % 10)) % 10); };
const PRIVATE = {
  email: () => `${pick(first)}${pick([".", "_", "", "-"])}${pick(last)}${pick(["", "", int(1, 99)])}@${pick(["gmail.com", "outlook.com", "northpeak.io", "hey.com", "kestrel.dev", "mail.lumora.co", "tuesday-labs.com"])}`,
  phone: () => pick([() => `+1 (${int(201, 989)}) 555-01${from(D, 2)}`, () => `(${int(201, 989)}) 555-01${from(D, 2)}`, () => `+44 7700 900${from(D, 3)}`, () => `+91 98${from(D, 3)} ${from(D, 5)}`, () => `+49 30 ${from(D, 4)} ${from(D, 4)}`])(),
  card: () => { const n = luhn(pick(["4" + from(D, 1), "51", "55"]) + from(D, 13)); return pick([n.replace(/(.{4})(?=.)/g, "$1 "), n.replace(/(.{4})(?=.)/g, "$1-"), n]); },
  key: () => pick([() => "sk-" + from(AN, 40), () => "sk_live_" + from(AN, 24), () => "gh" + "p_" + from(AN, 36), () => "AKIA" + from(D + L.toUpperCase(), 16), () => "xoxb-" + from(D, 11) + "-" + from(AN, 24), () => "AIza" + from(AN, 35)])(),
};
const PLAIN = [() => `Order #${from(D, 8)}`, () => `v${int(1, 9)}.${int(0, 20)}.${int(0, 9)}`, () => `2026-${int(10, 12)}-${int(10, 28)} ${int(10, 23)}:${int(10, 59)}`, () => `commit ${from("abcdef" + D, 12)}`, () => `$${int(1, 99)},${from(D, 3)}.00`, () => `@${pick(first)}${pick(last)}`, () => `Ticket ${from(D, 4)} ${from(D, 4)}`, () => `task-list_${from(L, 8)}`, () => `${int(10, 250)}.${int(0, 250)}.${int(0, 250)}.${int(1, 250)}`, () => `ISBN 978-${from(D, 1)}-${from(D, 4)}-${from(D, 4)}-${from(D, 1)}`, () => `SKU-${from(D, 6)}`, () => "name@example.com"];
const FILL = ["Quarterly review", "Ship the new onboarding", "Waiting for approval", "Renewal is due next week", "Draft saved", "Assigned to design", "Updated a moment ago", "Needs a second look", "Synced", "Blocked by billing"];
const FONTS = ["-apple-system", "Helvetica Neue", "Avenir Next", "Georgia", "Verdana"], MONO = ["Menlo", "SF Mono", "Courier New"];
const LIGHT = [["#ffffff", "#111114", "#6b6b74", "#f4f4f6", "#3b5bff"], ["#fbf8f3", "#2a2320", "#85776e", "#f1ebe2", "#c2571a"], ["#f5f7fb", "#1b2333", "#6d7890", "#ffffff", "#0a7d55"]];
const DARK = [["#0d0e11", "#ececf1", "#8a8b96", "#191b20", "#7c8cff"], ["#1e1e2e", "#cdd6f4", "#8a90ab", "#28283b", "#f5a97f"], ["#0a1410", "#d5f5e4", "#76968a", "#13211b", "#3ddc97"]];
const KINDS = {
  table: (v) => { const at = int(0, 8); return `<h1>Customers</h1>${Array.from({ length: 9 }, (_, i) => `<div class="row"><span>${pick(first)} ${pick(last)}</span><span>${i === at ? v : pick(PLAIN)()}</span><span class="dim">${pick(FILL)}</span></div>`).join("")}`; },
  form: (v) => `<h1>Account</h1>${[pick(FILL), v, pick(PLAIN)()].map((x, i) => `<label class="dim">${["Workspace", "Contact", "Reference"][i]}</label><div class="field">${x}</div>`).join("")}<span class="go">Save changes</span>`,
  chat: (v) => `<h1>Support</h1><div class="msg">Hi, can you check ${pick(PLAIN)()}?</div><div class="msg me">Sure. What should I use to reach you?</div><div class="msg">You can use ${v} thanks</div><div class="msg me">${pick(FILL)}</div>`,
  terminal: (v) => `<div class="mono">$ deploy --watch<br>building ${pick(PLAIN)()}<br>${pick(PLAIN)()}<br>TOKEN=${v}<br>done in ${int(2, 40)}s<br>$ status<br>${pick(PLAIN)()}</div>`,
  code: (v) => `<div class="mono"><i>${int(1, 9)}</i> import { client } from "./client"<br><i>10</i> const id = "${pick(PLAIN)()}"<br><i>11</i> const value = "${v}"<br><i>12</i> export default client(value, id)<br><i>13</i> // ${pick(FILL)}</div>`,
  menu: (v) => `<h1>${pick(FILL)}</h1><p class="dim">${pick(FILL)}. ${pick(FILL)}.</p><div class="pop"><span>${pick(first)} ${pick(last)}</span><span class="dim">${v}</span><hr><span>Settings</span><span>Sign out</span></div>`,
  receipt: (v) => `<h1>Receipt</h1>${["Plan", "Paid with", "Total"].map((k, i) => `<div class="row"><span class="dim">${k}</span><span>${[pick(FILL), v, pick(PLAIN)()][i]}</span></div>`).join("")}`,
  toast: (v) => `<h1>Activity</h1>${FILL.slice(0, 6).map((x) => `<div class="row"><span>${x}</span><span class="dim">${pick(PLAIN)()}</span></div>`).join("")}<div class="toast">Invite sent to ${v}</div>`,
};
const css = (c, f, m, size) => `*{box-sizing:border-box;margin:0}body{background:${c[0]};color:${c[1]};font:400 ${size}px/1.5 "${f}",sans-serif;padding:56px 64px 40px 300px;height:900px;overflow:hidden}aside{position:fixed;inset:0 auto 0 0;width:236px;background:${c[3]};padding:48px 24px;display:grid;gap:16px;align-content:start;color:${c[2]}}h1{font-size:28px;font-weight:600;margin-bottom:28px}b{font-weight:inherit}.dim{color:${c[2]}}.row{display:grid;grid-template-columns:1fr 1.7fr 1fr;padding:14px 0;border-bottom:1px solid ${c[3]}}label{display:block;margin:18px 0 6px}.field{border:1px solid ${c[2]}55;border-radius:8px;padding:11px 14px;width:560px}.go{display:inline-block;margin-top:26px;background:${c[4]};color:${c[0]};border-radius:8px;padding:10px 18px}.msg{background:${c[3]};border-radius:14px;padding:12px 16px;width:max-content;max-width:640px;margin-bottom:12px}.me{margin-left:300px}.mono{font-family:"${m}",monospace;line-height:1.9}.mono i{color:${c[2]};margin-right:20px;font-style:normal}.pop{position:absolute;right:64px;top:64px;width:360px;background:${c[3]};border-radius:12px;padding:18px;display:grid;gap:10px;box-shadow:0 12px 40px #0003}.pop hr{border:0;width:100%;border-top:1px solid ${c[2]}33}.toast{position:absolute;right:40px;bottom:36px;background:${c[1]};color:${c[0]};border-radius:10px;padding:14px 20px}`;

mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--force-device-scale-factor=2"] }), page = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const frames = [], truth = [], names = Object.keys(PRIVATE), kinds = Object.keys(KINDS);
for (let i = 0, k = 0; i < +count; i++) {
  const t = +(i * HOLD).toFixed(3), type = plain ? null : names[k++ % 4], kind = pick(kinds);
  const value = type ? PRIVATE[type]() : pick(PLAIN)(), dark = rnd() < 0.5, c = pick(dark ? DARK : LIGHT), size = pick([12, 13, 14, 15, 16, 18]);
  await page.setContent(`<style>${css(c, pick(FONTS), pick(MONO), size)}</style><aside><span>Home</span><span>Inbox</span><span>People</span><span>Reports</span></aside>${KINDS[kind](`<b data-p>${value}</b>`)}`);
  const boxes = await page.evaluate(() => [...document.querySelector("[data-p]").getClientRects()].map((r) => [r.x / 1440, r.y / 900, r.width / 1440, r.height / 900]));
  const file = `${String(i).padStart(4, "0")}.jpg`;
  await page.screenshot({ path: `${out}/${file}`, type: "jpeg", quality: 92 });
  frames.push({ t, file });
  truth.push({ i, t, end: +(t + HOLD).toFixed(3), type, kind, dark, size, value, boxes });
}
await b.close();
writeFileSync(`${out}/take.json`, JSON.stringify({ version: 1, width: 2880, height: 1800, end: +(+count * HOLD).toFixed(3), frames, events: [] }));
writeFileSync(`${out}/truth.json`, JSON.stringify(truth));
console.log(`${count} screens, ${truth.filter((x) => x.type).length} with something private`);
