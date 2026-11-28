import { open, sleep } from './cdp.mjs';
import fs from 'fs';
const V = process.env.VAR, band = JSON.parse(process.env.BAND);
const url = 'data:image/png;base64,' + fs.readFileSync(`D:/work/ohmulgeori-sangdan/tools/saved/plx81/canyon_bg/${V}_ext.png`).toString('base64');
const B = await open('file:///C:/Users/wlsdl/AppData/Local/Temp/claude/bf0cecbd3cd9607d/7c79a6ea-5ef1-47ef-8d7e-b2f3accec304/scratchpad/ui79/hook80.html');
const E = x => B.ev(`window.__E(${JSON.stringify(x)})`);
await B.ev(`document.getElementById('t-start').click()`); await sleep(500);
await B.ev(`(() => { const i = document.getElementById('t-name'); i.value = '새벽 상단'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await B.ev(`document.getElementById('t-go').click()`); await sleep(3000);
await E(`window.__cy = new Image(); window.__cy.src = ${JSON.stringify(url)};`); await sleep(500);
await E(`(() => { const im = window.__cy, [mc] = mkCanvas(im.width, im.height), [gc] = mkCanvas(4, 2);
  HD70_DATA.bg.canyon_t = { hs: 2, ld: 34, back: { y: 64 }, mid: { y: 64 }, gr: { y: 180 }, skyOy: -58, gateY: 150 };
  HD.bgs.canyon_t = { back: im, mid: mc, gr: gc }; HD_BG_WALK.canyon_t = ${JSON.stringify(band)};
  BG_MAKERS.canyon_t = () => buildWideHD('canyon_t', buildValley); delete BG.canyon_t; FIELDS.canyon.bg = 'canyon_t'; })()`);
await E(`S.modals = []; closeModal(); Object.keys(S.flags).forEach(k => { S.flags[k] = S.flags[k] || 1; }); const p = S.parties[0]; p.members = []; ['warrior','rogue','mage','cleric','porter'].forEach(c => { const a = makeAdv({ cls: c, lv: 15 }); S.advs.push(a); p.members.push(a.id); }); startExp(p, 'plains'); p.exp.field = 'canyon'; p.exp.stage = 8; S.view = p.id; S.speed = 1; S.t = Math.floor(S.t / DAY_SEC) * DAY_SEC + DAY_SEC * 0.3; if (p.exp.encs) p.exp.pos = Math.max(0, (p.exp.encs[p.exp.ei] || 30) - 26); openWin('battle'); UI.dirty = true`);
await sleep(1500); await B.shot(`cye_${V}_0.png`);
let n = 1;
for (let i = 0; i < 200 && n < 4; i++) { const f = await E(`(S.parties[0].exp && S.parties[0].exp.foes.length) || 0`); if (f) { await sleep(700); await B.shot(`cye_${V}_${n}.png`); n++; } else await sleep(150); }
console.log(V, 'errs', B.errs.length, B.errs.slice(0, 3).map(s => String(s).slice(0, 200)));
B.close(); process.exit(0);
