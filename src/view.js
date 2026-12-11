/* ───────── 전투 화면: 원근 무대 위에 적은 가운데 줄, 파티는 아래 줄 ─────────
   무대(240×200)를 한 번 그려서, 작은 창에는 가운데 띠만, 전투 창에는 전체를 보여 준다. */
const PIP_Y = 72, PIP_H = 128;
const BW_Y = 80, BW_H = 120;   // 11-22 04:43 사용자 「일직선 맵이 아닌 넓은 맵으로」: 전투 창이 무대 아래 120칸(2 : 1)을 본다 — 앞뒤로 흩어 설 땅이 보이게 (한 줄 때는 100 · 100)
// (아래는 한 줄 배치 때의 설명)   // 빌드 72 (11-20 사용자 「새로운 시안대로」): 전투 창은 무대의 아래 절반(가로로 긴 띠)만 보인다 — 모두 한 줄로 서고 땅은 발밑의 얇은 띠
const ZP = 1.5, ZE = 1.25;                                // 무대 배율: 앞줄 파티는 크게, 적은 조금 작게
const PH = 21 * ZP;                                       // 파티원 키 (논리 픽셀)
const zq = z => Math.max(0.25, Math.round(z * 4) / 4);   // 배율은 1/4 단위 (구운 그림을 다시 쓰게)
const eW = f => monW(f.id, f.sc) * ZE, eH = f => monH(f.id, f.sc) * ZE;
const V = { cvs: null, ctx: null, off: null, g: null, wc: null, w: null, lc: null, l: null, bcv: null, bctx: null, bopen: false,
  mode: '', lastN: 0, lastF: 0, scroll: 0, fx: [], ghosts: [], flash: {}, flash0: {}, lunge: {}, atk: {}, mot: {}, fmot: {}, fhit: {}, motLast: {}, skSeen: {}, jump: {}, fall: {}, stand: {}, tail: false, tailT: null, last: {}, shake: 0, giant: false,
  log: [], logN: 0, logP: 0, fname: {} };

function initView(canvas) {
  V.cvs = canvas;
  V.ctx = canvas.getContext('2d');
  [V.off, V.g] = mkCanvas(AW * HI, AH * HI);
  [V.wc, V.w] = mkCanvas(AW * HI, AH * HI);
  [V.lc, V.l] = mkCanvas(AW * HI, AH * HI);
  [V.g, V.w, V.l].forEach(x => x.setTransform(HI, 0, 0, HI, 0, 0));   // 논리 좌표로 그리면 두 배로 찍힌다
  V.bcv = $('bcv'); if (V.bcv) V.bctx = V.bcv.getContext('2d');
  sizeView();
  window.addEventListener('resize', sizeView);
}
function fitCanvas(cv, w, h) {
  if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const W = Math.max(w, Math.round(r.width * dpr)), H = Math.max(h, Math.round(r.height * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cv.getContext('2d').imageSmoothingEnabled = false;
}
function sizeView() { fitCanvas(V.cvs, AW * HI, PIP_H * HI); if (V.bopen) fitCanvas(V.bcv, AW * HI, BW_H * HI); }
const viewParty = () => (S && (S.parties.find(p => p.id === S.view) || S.parties[0])) || null;
function routePos(e) { return ((e.area === 'dungeon' ? FIELD_STAGES + e.stage : e.stage) - 1) * STAGE_LEN + e.pos; }

/* 자리: 파티는 아래 줄에 고르게, 적은 몸집만큼 띄워 가운데 줄에 */
const partyX = (i, n) => Math.round(AW / 2 + (i - (n - 1) / 2) * Math.min(38, 220 / Math.max(1, n)));
function foeXs(foes) {
  const ws = foes.map(f => Math.max(18, eW(f))), gap = 8;
  const tot = ws.reduce((s, v) => s + v, 0) + gap * (foes.length - 1), k = tot > 228 ? 228 / tot : 1;
  let x = AW / 2 - tot * k / 2;
  return foes.map((f, i) => { const cx = x + ws[i] * k / 2; x += (ws[i] + gap) * k; return Math.round(cx); });
}
// 두 배 해상도 도우미 (0.5 = 고해상도 한 칸)
function oval(g, x, y, rx, ry, c) { for (let j = -ry; j <= ry; j += 0.5) { const w = rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry))); if (w > 0.2) R(g, Math.round((x - w) * 2) / 2, y + j, Math.round(w * 4) / 2, 0.5, c); } }
const shadowAt = (g, x, y, rx) => oval(g, x, y + 0.5, rx, Math.max(1, rx * 0.28), 'rgba(10,6,14,0.3)');
function bar(g, x, y, w, f, col, h = 1.5) {
  f = Math.max(0, Math.min(1, f));
  R(g, x - w / 2 - 0.5, y - 0.5, w + 1, h + 1, '#0a0810');
  R(g, x - w / 2, y, w, h, mix(col, '#140c10', 0.72));
  if (f > 0) { R(g, x - w / 2, y, Math.max(0.5, Math.round(w * f * 2) / 2), h, col); R(g, x - w / 2, y, Math.max(0.5, Math.round(w * f * 2) / 2), 0.5, mix(col, '#ffffff', 0.35)); }
}

/* 스킬 이름은 글자로 띄운다 (화면 위 DOM). 작은 창과 전투 창 모두 */
function callout(x, y, text, cls) {
  if (document.hidden || (RP.page === 1 && !V.bopen)) return;   // 빌드 69: 레이드 원정대 창(네 칸)에는 글자를 띄우지 않는다
  const k = Math.min(2.5, (S && S.speed) || 1), dur = cls === 'boss' || cls === 'rare' ? 2.3 : 1.1;
  const boxes = V.bopen ? [['bcallouts', BW_Y, BW_H]] : [['callouts', PIP_Y, PIP_H]];
  for (const [id, y0, h] of boxes) {
    const box = $(id);
    if (!box) continue;
    while (box.children.length >= 5) box.firstChild.remove();
    const xp = Math.max(9, Math.min(91, x / AW * 100));
    const near = cls === 'boss' ? 0 : [...box.children].filter(c => !c.classList.contains('boss') && Math.abs(+c.dataset.x - xp) < 17).length;
    const s = document.createElement('span');
    s.className = 'call ' + (cls || '');
    s.textContent = text;
    s.dataset.x = xp;
    s.style.left = xp + '%';
    s.style.top = (cls === 'boss' ? Math.max(14, (ROW_E - 40 - y0) / h * 100) : Math.max(8, (y - y0) / h * 100 - near * 9)) + '%';
    if (k > 1 || cls === 'boss') s.style.animationDuration = (dur / k).toFixed(2) + 's';
    box.append(s);
    setTimeout(() => s.remove(), dur * 1050 / k);
  }
}
const clearCallouts = () => ['callouts', 'bcallouts'].forEach(id => { const b = $(id); if (b) b.textContent = ''; });

/* ───────── 빌드 69: 레이드 원정대 창 — 작은 창 둘째 장 (사용자 「원정창은 밀어서 넘기기」 · 「레이드 원정대 창은 r2로」) ─────────
   레이드 원정대(같은 e.grp)가 나가 있으면 작은 창을 옆으로 밀어 넘긴다: 첫째 장 = 파티 창(지금 보는 파티) · 둘째 장 = 파티마다 한 칸(2열).
   칸마다 그 파티의 장면을 V.off에 따로 그린다 — 효과 · 쓰러짐 · 기록 같은 장면 상태(RP_KEYS)는 파티마다 바꿔 끼운다. 다른 칸은 소리 · 글자 없이. */
const RP = { page: 0, st: {}, main: null, n: 0, cols: 2, rows: 0, ids: '', swiped: 0, k: 0 };
const RP_KEYS = ['mode', 'lastN', 'lastF', 'scroll', 'fx', 'ghosts', 'flash', 'flash0', 'lunge', 'atk', 'mot', 'fmot', 'fhit', 'motLast', 'skSeen', 'jump', 'fall', 'stand', 'tail', 'tailT', 'last', 'shake', 'giant', 'log', 'logN', 'logP', 'fname', 'dir', 'nj', 'hitA', 'lowSt', 'coach', 'coachK'];
const RP_CROP_Y = 100, RP_CROP_H = 100;   // 칸마다 무대의 이 띠 (파티 발밑 ~ 거인 머리)
const RP_COL = ['#f0c24a', '#4ad0c8', '#ff7a9a', '#b08aff', '#8ad84a', '#f08a4a'];
const rpFresh = () => ({ mode: '', lastN: 0, lastF: 0, scroll: 0, fx: [], ghosts: [], flash: {}, flash0: {}, lunge: {}, atk: {}, mot: {}, fmot: {}, fhit: {}, motLast: {}, skSeen: {}, jump: {}, fall: {}, stand: {}, tail: false, tailT: null, last: {}, shake: 0, giant: false, log: [], logN: 0, logP: 0, fname: {} });
function rpSwap(pid) { RP.main = {}; for (const k of RP_KEYS) RP.main[k] = V[k]; const st = RP.st[pid] || (RP.st[pid] = rpFresh()); for (const k of RP_KEYS) V[k] = st[k]; }
function rpBack(pid) { const st = RP.st[pid]; for (const k of RP_KEYS) st[k] = V[k]; for (const k of RP_KEYS) V[k] = RP.main[k]; RP.main = null; }
// 보여 줄 레이드 원정대: 지금 보는 파티가 든 원정대, 없으면 처음 찾은 원정대
function raidPipGroup() {
  if (!S || !S.parties) return [];
  const vp = viewParty(), g = vp && vp.exp && vp.exp.grp ? vp.exp.grp : (S.parties.find(p => p.exp && p.exp.grp) || { exp: {} }).exp.grp;
  return g ? raidGroup(g).slice(0, RAID_MAX_PARTIES) : [];
}
const pipRaidOn = () => RP.page === 1 && !V.bopen && raidPipGroup().length > 0;
function drawRaidPip(now, vt) {
  const ps = raidPipGroup(), cv = $('rcv');
  if (!cv || !ps.length) return;
  const n = ps.length, cols = n > 1 ? 2 : 1, rows = Math.ceil(n / cols);
  if (n !== RP.n) { RP.n = n; RP.cols = cols; RP.rows = rows; cv.style.aspectRatio = `${AW * cols} / ${RP_CROP_H * rows}`; layoutWin(); }
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = Math.max(AW * cols, Math.round(r.width * dpr)), H = Math.max(RP_CROP_H * rows, Math.round(r.height * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'), gap = Math.max(2, Math.round(2 * dpr)), qw = Math.floor((W - gap * (cols - 1)) / cols), qh = Math.floor((H - gap * (rows - 1)) / rows);
  c.imageSmoothingEnabled = false;
  const keep = new Set(ps.map(p => p.id)); for (const k of Object.keys(RP.st)) if (!keep.has(+k)) delete RP.st[k];
  RP.k = (RP.k + 1) % 2;
  ps.forEach((p, i) => {
    if (n > 2 && i % 2 !== RP.k) return;   // 셋 넘으면 칸마다 한 장 걸러 그린다 (칸마다 초당 30장 — 네 칸을 다 그리면 한 장에 ~15ms, 걸러 그리면 ~8ms)
    rpSwap(p.id); SFX_MUTE.on = i !== 0;
    try { drawFrame(now, vt, p); } finally { SFX_MUTE.on = false; rpBack(p.id); }
    const qx = (i % cols) * (qw + gap), qy = Math.floor(i / cols) * (qh + gap);
    c.drawImage(V.off, 0, RP_CROP_Y * HI, AW * HI, RP_CROP_H * HI, qx, qy, qw, qh);
  });
  c.fillStyle = '#000';
  if (cols > 1) c.fillRect(qw, 0, gap, H);
  for (let y = 1; y < rows; y++) c.fillRect(0, y * (qh + gap) - gap, W, gap);
  if (n % cols) c.fillRect(qw + gap, (rows - 1) * (qh + gap), W - qw - gap, qh);   // 빈 칸
}
// 칸 누르기: 몇 번째 파티 칸인지
function raidPipHit(ev) {
  const cv = $('rcv'); if (!cv || !RP.n) return -1;
  const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
  if (x < 0 || y < 0 || x > 1 || y > 1) return -1;
  const i = Math.min(RP.rows - 1, Math.floor(y * RP.rows)) * RP.cols + Math.min(RP.cols - 1, Math.floor(x * RP.cols));
  return i < RP.n ? i : -1;
}

function drawFrame(now, vt, pq) {   // pq: 레이드 원정대 창의 한 칸 (빌드 69 — 그 파티를 V.off에 그리기만 하고 내보내지 않는다)
  if (!pq && pipRaidOn()) { drawRaidPip(now, vt); return; }
  const t = vt != null ? vt : now / 1000, p = pq || viewParty(), e = p && p.exp;
  const key = (p ? p.id : 0) + ':' + (e ? 'x' : 'h');
  // 화면을 바꿨거나 오래 멈췄다 돌아오면 밀린 효과는 건너뛴다
  if (key !== V.mode || now - V.lastF > 1000) {
    if (key !== V.mode) { V.fx = []; V.ghosts = []; V.flash = {}; V.flash0 = {}; V.lunge = {}; V.atk = {}; V.mot = {}; V.fmot = {}; V.fhit = {}; V.jump = {}; V.fall = {}; V.stand = {}; clearCallouts(); }
    if (p && V.logP !== p.id) { V.log = []; V.logP = p.id; V.logN = 0; }
    V.mode = key; V.lastN = e ? e.evN : 0;
  }
  V.lastF = now;
  const g = V.g, w = V.w, dp = clockDp();
  const F = e && FIELDS[e.field];
  const id = e ? fieldBgId(F, e, e.stage) : 'front';   // 빌드 82: 칸마다 풍경 (canyon82.js — F.bgSt · bgAt · 원시림)
  const btr = e ? bgTrans(F, e) : null;   // 빌드 82: 풍경이 바뀌는 칸 사이를 걸어가며 이어진다
  const bg = getBg(id), oy = bg.tall ? 0 : BG_OY;
  V.wide = !!(e && (bg.wide || !F.raid));
  V.wb = bg.walk || (bg.hdSky ? WB_HD : WB_OLD);
  if (btr) V.wb = bgTrWalk(btr);   // 11-29: 걸을 수 있는 땅 띠   // 11-29 사용자 「직선 말고 넓은 맵」: 레이드 칸 말고는 모든 원정이 넓은 땅 배치 (예전: 넓은 그림 풍경만)   // 빌드 70: 넓은 땅 배치 (formSlots · foeSlots · zAt)
  // 옆으로 흐르는 풍경: 간 거리만큼 (길드 앞은 멈춰 있다)
  if (e) { const target = routePos(e) * 1.6; if (Math.abs(target - V.scroll) > 200) V.scroll = target; else if (!V.tail) V.scroll += (target - V.scroll) * 0.2; } else { V.scroll = 0; V.tail = false; }
  w.clearRect(0, 0, AW, AH);
  if (!e && typeof HQ_ART !== 'undefined' && HQ_ART.lobby) {   // 빌드 72 (11-21 01:58 사용자): 쉬는 파티는 길드 본부 1층 로비에 서 있다 — 로비 그림의 가운데(바 · 식탁)를 작은 창 크기로
    const im = HQ_ART.lobby, sw = im.height * AW / PIP_H; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; R(g, 0, 0, AW, AH, '#1a0f08'); g.drawImage(im, (im.width - sw) / 2, 0, sw, im.height, 0, PIP_Y, AW, PIP_H); g.restore();
    let list = p ? teamOf(p) : []; if (!list.length) list = S.advs.filter(a => a.status === 'idle').slice(0, 6); list = list.slice(0, 6);
    const slots = frontSlots(list.length); V.hitA = list.map((a, i) => [a.id, slots[i][0], slots[i][1], 0]);
    list.forEach((a, i) => { const [x, y] = slots[i], z = zq(y > 185 ? ZS : ZS * 0.92); shadowAt(w, x, y, 9 * z / ZS); w.save(); w.translate(x, y); drawAdv(w, a, t, { ph: i * 0.5, z, lobby: 1 }); w.restore(); });
    if (!pq && typeof rumorBubble === 'function') rumorBubble(slots, list);   // 빌드 78: 로비 모험가가 소문을 수군거린다 (regen78.js)
    g.drawImage(V.wc, 0, 0, AW, AH); if (pq) return; present(); return;
  }
  if (!pq && typeof rumorBubble === 'function') rumorBubble(null);   // 원정 화면에서는 말풍선을 치운다
  // 옛 240×128 풍경을 무대 아래쪽에 붙이고, 위는 하늘로 잇는다 (키 큰 풍경은 무대 전체)
  const T = todAt(dp, id);
  if (bg.under) R(g, 0, 0, AW, AH, '#000');
  else { R(g, 0, 0, AW, BG_OY + 1, T.sky[0]); if (T.star > 0.02) for (const st of STARS) { const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + st.b * 2) + st.p), a = T.star * tw * (0.5 + st.b * 0.5); if (a > 0.05) R(g, st.x, Math.round(st.y * BG_OY / 70), 1, 1, `rgba(255,250,235,${a.toFixed(2)})`); } }
  g.save(); g.translate(0, BG_OY + (bg.skyOy || 0)); drawSky(g, id, V.scroll, t, dp); g.restore(); if (bg.skyFill) R(g, 0, 0, AW, AH, bg.skyFill);   // 깊은 숲: 하늘이 안 보인다   // 넓은 땅은 지평선이 높아 하늘 띠를 위로
  V.landE = e;   // 빌드 78: 리젠 자리 그림(regen78.js)이 지금 그리는 원정의 땅 · 스테이지를 본다
  w.save(); w.translate(0, oy); if (btr) drawLandTr(w, btr, V.scroll, t, T); else drawLand(w, id, V.scroll, t, T); w.restore();
  if (!bg.under) groundWx(w, wxNow(e || null), oy);   // 겨울 눈 덮인 땅 · 젖은 땅
  else if (e && floodOn(e)) floodFloor(w, V.scroll, t, oy);   // 빌드 70: 물이 찬 스테이지 (under70.js)
  if (id === 'forest' && !bg.tall) { R(w, 0, 0, AW, BG_OY + 2, '#24472c'); for (let i = 0; i < 16; i++) { const x = ((i * 53 - V.scroll * 0.5) % (AW + 60) + AW + 60) % (AW + 60) - 30, y = BG_OY - 2 - (i % 3) * 7; ell(w, Math.round(x), y, 22, 8, i % 2 ? '#2f5a35' : '#2a5030'); ell(w, Math.round(x) - 6, y - 5, 10, 4, '#3f7a44'); } }   // 숲: 위쪽을 우듬지로 잇는다
  if (bg.under && !bg.tall) { R(w, 0, 0, AW, BG_OY + 1, bg.wall); for (let y = 4; y < BG_OY; y += 8) R(w, 0, y, AW, 1, shade(bg.wall, -0.25)); w.save(); w.beginPath(); w.rect(0, 0, AW, BG_OY); w.clip(); w.translate(0, BG_OY - 128); tile(w, bg.foreTall, V.scroll * 1.25, 0); w.restore(); }
  const lights = [], post = [];
  const dark = bg.under ? (bg.dark != null ? bg.dark : 0.34) : Math.max(T.dark[1], bg.dim || 0), dcol = bg.under ? '#05040a' : bg.dim && T.dark[1] < bg.dim ? '#020c18' : T.dark[0];   // bg.dim: 낮에도 어둑한 풍경(깊은 숲)
  if (e) fieldScene(w, t, p, e, lights, post, dark, bg); else townScene(w, t, p, lights, post, dark);
  w.save(); w.translate(0, oy); drawFore(w, id, V.scroll); w.restore();
  for (const l of bgLights(id, V.scroll, dark)) lights.push({ x: l.x, y: l.y + oy, r: l.r, c: l.c, glow: l.glow, flick: l.flick });
  if (dark > 0.01) applyDark(w, dark, dcol, lights);
  g.drawImage(V.wc, 0, 0, AW, AH);
  if (dark > 0.05) glows(g, lights, dark);
  g.save(); g.translate(0, oy); bgEmit(g, id, V.scroll, t, dark); g.restore();
  for (const f of post) f(g);
  if (e) fx(g, t);
  g.save(); g.translate(0, bg.tall ? 0 : BG_OY); drawAmbient(g, id, V.scroll, t, T); g.restore();
  if (!bg.under) drawWeather(g, wxNow(e || null), t, BG_OY);   // 비·눈·바람·안개 (실내·던전은 없다)
  if (pq) { V.shake = Math.max(0, V.shake - 0.4); return; }
  present();
}
// 작은 창에는 가운데 띠, 열려 있으면 전투 창에는 무대 전체
function present() {
  const sh = V.shake > 0 ? Math.round((Math.random() - 0.5) * V.shake) : 0;
  const put = (c, cv, y0, h) => {
    c.imageSmoothingEnabled = false;
    const sx = sh * (cv.width / AW);
    if (sx) { c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); }
    c.drawImage(V.off, 0, y0 * HI, AW * HI, h * HI, sx, 0, cv.width, cv.height);
  };
  if (V.bopen && V.bctx) put(V.bctx, V.bcv, BW_Y, BW_H);
  else put(V.ctx, V.cvs, PIP_Y, PIP_H);
  V.shake = Math.max(0, V.shake - 0.4);
}

/* 어둠: 빛이 닿는 곳만 남기고 덮는다 — 빌드 63: 빛 둘레를 부드럽게 흐리지 않고 계단 고리로 끊는다 */
const DARK_STEPS = [[0, 0.38, 1], [0.381, 0.62, 0.72], [0.621, 0.82, 0.42], [0.821, 0.97, 0.16]];
const GLOW_STEPS = [[0, 0.4, 1], [0.401, 0.7, 0.55], [0.701, 0.97, 0.22]];
function applyDark(w, a, col, lights) {
  const L = V.l;
  L.globalCompositeOperation = 'source-over';
  L.clearRect(0, 0, AW, AH);
  L.globalAlpha = a; L.fillStyle = col; L.fillRect(0, 0, AW, AH); L.globalAlpha = 1;
  L.globalCompositeOperation = 'destination-out';
  for (const l of lights) {
    const gr = L.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    for (const [p0, p1, v] of DARK_STEPS) { gr.addColorStop(p0, `rgba(0,0,0,${v})`); gr.addColorStop(p1, `rgba(0,0,0,${v})`); }   // 빌드 63: 흐린 둥근 빛 대신 계단 고리 (도트)
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    L.fillStyle = gr; L.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
  }
  L.globalCompositeOperation = 'source-over';
  w.save(); w.globalCompositeOperation = 'source-atop'; w.drawImage(V.lc, 0, 0, AW, AH); w.restore();
}
function glows(g, lights, dark) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    if (!l.glow) continue;
    const a = (0.08 + dark * 0.16) * (l.flick ? 0.85 + Math.random() * 0.15 : 1), r = l.r * 0.6;
    const gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
    for (const [p0, p1, v] of GLOW_STEPS) { gr.addColorStop(p0, rgba(l.c, (a * v).toFixed(3))); gr.addColorStop(p1, rgba(l.c, (a * v).toFixed(3))); }   // 빌드 63: 계단 빛 (도트)
    gr.addColorStop(1, rgba(l.c, 0));
    g.fillStyle = gr; g.fillRect(l.x - r, l.y - r, r * 2, r * 2);
  }
  g.restore();
}

/* ───────── 길드 앞 (원정 중이 아닐 때): 입구 앞에 선 파티, 거리를 오가는 사람들 ───────── */
const TOWNSFOLK = [
  { cls: 'porter', look: { hair: '#5a3a22', skin: '#e0ac7e' }, id: 1, sp: 14, off: 0, dir: 1 },
  { cls: 'cleric', look: { hair: '#c9a04a', skin: '#f1c9a5' }, id: 2, sp: 11, off: 150, dir: -1 },
  { cls: 'archer', look: { hair: '#2b1d16', skin: '#c68a5e' }, id: 3, sp: 16, off: 260, dir: 1 }
];
// 입구 앞 자리: 넷까지 한 줄, 그보다 많으면 두 줄
function frontSlots(n) {
  if (n <= 4) { const sp = n > 3 ? 40 : 46; return Array.from({ length: n }, (_, i) => [Math.round(120 + (i - (n - 1) / 2) * sp), 190]); }
  const back = Math.ceil(n / 2), front = n - back, out = [];
  for (let i = 0; i < back; i++) out.push([Math.round(120 + (i - (back - 1) / 2) * 44), 181]);
  for (let i = 0; i < front; i++) out.push([Math.round(120 + (i - (front - 1) / 2) * 44 + (front === back ? 22 : 0)), 191]);
  return out;
}
/* ───────── 왕국 상단의 마차: 방문하는 동안 길드 앞 오른쪽에 서 있고, 올 때 굴러 들어오고 갈 때 굴러 나간다 ───────── */
const COACH_PARK = 166;   // 서 있을 때 마차 몸통 왼쪽 끝 x (말은 그 왼쪽, 문 앞을 가리지 않게)
const COACH_RUN = 3.2;    // 들어오고 나가는 데 걸리는 시간(초)
function coachState(t) {
  const v = S.king && S.king.visit, k = v ? v.k : null;
  if (k !== V.coachK) {   // 방문이 시작됐거나(들어온다) 끝났다(나간다)
    if (k) V.coach = { k, t0: t, out: 0 };
    else if (V.coach) { V.coach.out = 1; V.coach.t0 = t; }
    V.coachK = k;
  }
  const c = V.coach;
  if (!c || !KINGDOMS[c.k]) return null;
  const p = Math.min(1, (t - c.t0) / COACH_RUN), far = AW + 120;
  if (c.out) { if (p >= 1) { V.coach = null; return null; } return { k: c.k, x: Math.round(COACH_PARK + (far - COACH_PARK) * p * p), moving: 1 }; }
  const ease = 1 - Math.pow(1 - p, 3);
  return { k: c.k, x: Math.round(far - (far - COACH_PARK) * ease), moving: p < 1 };
}
// 왼쪽을 보는 화려한 사륜마차. X: 몸통 왼쪽 끝, gy: 땅. 왕국 색 몸통에 금 테두리, 백마 두 필, 마부.
// 작은 캔버스에 원래 크기로 그린 뒤 COACH_Z배로 또렷하게 키워 붙인다 (사람보다 큼직하게)
const COACH_Z = 1.5, COACH_OX = 52, COACH_OY = 57;
function drawCoach(w0, X, gy, t, D, moving, lights, dark) {
  if (!V.coachCv) V.coachCv = mkCanvas(112, 60);
  const [cv, w] = V.coachCv; w.clearRect(0, 0, cv.width, cv.height);
  const x = COACH_OX, gy0 = COACH_OY;
  shadowAt(w0, X + 24 * COACH_Z, gy, 30); shadowAt(w0, X - 22 * COACH_Z, gy, 14);
  const C = D.c, Cd = shade(C, -0.38), Cl = shade(C, 0.22), G = D.c2, Gd = shade(G, -0.3), Gl = shade(G, 0.35);
  const WD = '#4a3020', WDd = '#2e1c10', IR = '#26262e', GL = '#1a1a26';
  const bob = moving ? (Math.floor(t * 8) % 2 ? -1 : 0) : 0;
  const horse = (hx, hy, c, ph) => {   // hx: 가슴 앞(왼쪽) x, hy: 발 딛는 선
    const cd = shade(c, -0.28), mane = '#3a2a22';
    [[hx + 4, 0], [hx + 7, 2], [hx + 14, 1], [hx + 17, 3]].forEach(([lx, k]) => { const sw = moving ? Math.round(Math.sin(t * 15 + k * 1.6 + ph) * 2) : 0; R(w, lx + sw, hy - 8, 2, 8, k % 2 ? cd : c); R(w, lx + sw, hy - 1, 2, 1, '#1e1a1a'); });
    ell(w, hx + 11, hy - 11, 9, 4, c); R(w, hx + 4, hy - 9, 14, 1, cd);
    R(w, hx + 2, hy - 18, 4, 7, c); R(w, hx + 1, hy - 20, 4, 3, c); R(w, hx - 3, hy - 20, 5, 3, c); R(w, hx - 3, hy - 18, 3, 1, cd);
    R(w, hx + 2, hy - 22, 1, 2, c); R(w, hx + 4, hy - 22, 1, 2, c); R(w, hx - 2, hy - 19, 1, 1, '#1a1a1a');
    for (let i = 0; i < 6; i++) R(w, hx + 5 + i, hy - 20 + i, 1, 2, mane);
    const tf = Math.round(Math.sin(t * 3 + ph)); R(w, hx + 20, hy - 13, 1, 3, mane); R(w, hx + 21 + tf, hy - 11, 1, 5, mane);
    R(w, hx + 8, hy - 14, 1, 6, G); R(w, hx - 3, hy - 18, 6, 1, G); R(w, hx + 1, hy - 23, 1, 1, G);   // 금 마구와 깃
  };
  const wheel = (cx, cy, r) => {
    disc(w, cx, cy, r, IR); disc(w, cx, cy, r - 1, '#5a4a3a'); disc(w, cx, cy, r - 2, '#16141a');
    const a0 = moving ? -t * 9 : 0.4;
    for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 4; for (let s = -(r - 2); s <= r - 2; s++) R(w, Math.round(cx + Math.cos(a) * s), Math.round(cy + Math.sin(a) * s), 1, 1, '#c8a060'); }
    disc(w, cx, cy, 1, G);
  };
  const gyS = gy; const y = gy0 + bob; gy = gy0;
  horse(x - 30, gy - 2, '#d8d0c4', 1.3); horse(x - 33, gy, '#ece6dc', 0);
  R(w, x - 12, y - 11, 16, 1, WD); R(w, x - 14, y - 12, 3, 1, WD);   // 끌채
  for (let i = 0; i < 25; i++) R(w, x - 6 - i, y - 35 + Math.round(i * 0.68), 1, 1, '#5a4a3a');   // 고삐
  // 차대·발판·몸통
  R(w, x + 2, y - 12, 42, 2, WDd); R(w, x - 2, y - 11, 5, 2, WD); R(w, x + 44, y - 10, 4, 1, WD);
  R(w, x + 4, y - 32, 38, 19, C); R(w, x + 6, y - 13, 34, 2, C); R(w, x + 8, y - 11, 30, 1, Cd);
  R(w, x + 4, y - 32, 38, 1, Cl); R(w, x + 4, y - 14, 38, 1, Cd);
  R(w, x + 4, y - 25, 38, 1, G); R(w, x + 4, y - 16, 38, 1, Gd); R(w, x + 4, y - 32, 1, 18, Gd); R(w, x + 41, y - 32, 1, 18, Gd);
  for (const wx of [x + 8, x + 30]) { R(w, wx, y - 30, 8, 7, GL); R(w, wx, y - 30, 2, 7, G); R(w, wx + 6, y - 30, 2, 7, G); R(w, wx + 2, y - 29, 4, 2, '#4a5a7a'); }
  R(w, x + 19, y - 31, 9, 17, Cd); R(w, x + 20, y - 30, 7, 15, C); R(w, x + 21, y - 29, 5, 5, GL); R(w, x + 22, y - 28, 3, 1, '#4a5a7a');
  disc(w, x + 23, y - 20, 2, G); R(w, x + 22, y - 21, 3, 1, Gl); R(w, x + 26, y - 23, 1, 2, Gl);   // 문장과 손잡이
  // 지붕과 짐 난간, 꼭대기 장식, 뒤 짐가방
  R(w, x + 2, y - 35, 42, 3, '#2a2228'); R(w, x + 2, y - 35, 42, 1, '#3e343a'); R(w, x + 6, y - 37, 34, 2, '#3a2e34'); for (let i = 0; i < 6; i++) R(w, x + 8 + i * 6, y - 38, 1, 1, G);
  R(w, x + 22, y - 40, 2, 3, G); R(w, x + 21, y - 41, 4, 1, Gl);
  R(w, x + 42, y - 24, 5, 10, '#6a4a30'); R(w, x + 42, y - 24, 5, 1, '#8a6a44'); R(w, x + 43, y - 20, 3, 1, G);
  // 앞 등불
  R(w, x + 1, y - 31, 1, 3, IR); R(w, x - 1, y - 28, 4, 5, '#3a3a40'); R(w, x, y - 27, 2, 3, dark > 0.12 ? '#ffe8a0' : '#f0c060');
  if (lights && dark > 0.12) lights.push({ x: X + 1 * COACH_Z, y: gyS - 26 * COACH_Z, r: 34, c: '#f0c060', glow: 1, flick: 1 });
  // 마부석과 마부 (모자·얼굴·왕국 색 외투·채찍)
  R(w, x - 6, y - 33, 14, 2, WD); R(w, x - 6, y - 31, 2, 3, WD); R(w, x + 6, y - 31, 2, 3, WD);
  R(w, x - 3, y - 31, 2, 3, '#2a2228'); R(w, x, y - 31, 2, 3, '#2a2228'); R(w, x - 3, y - 28, 2, 1, '#1a1a1a'); R(w, x, y - 28, 2, 1, '#1a1a1a');   // 다리·구두
  R(w, x - 3, y - 38, 7, 5, G); R(w, x - 3, y - 38, 7, 1, Gl); R(w, x - 5, y - 36, 3, 1, G); R(w, x - 6, y - 36, 1, 1, '#e8b890');   // 외투·팔·손
  R(w, x - 1, y - 41, 3, 3, '#e8b890'); R(w, x - 2, y - 43, 5, 2, '#2a2228'); R(w, x - 1, y - 45, 3, 2, '#2a2228'); R(w, x - 2, y - 42, 5, 1, G);   // 얼굴·모자
  if (moving) { R(w, x - 9, y - 45, 1, 9, '#6a4a30'); R(w, x - 12 + (Math.floor(t * 6) % 2), y - 47, 3, 2, '#6a4a30'); }
  // 바퀴 (가까운 쪽이라 몸통 위에)
  wheel(x + 37, gy - 8, 8); wheel(x + 9, gy - 6, 6);
  w0.drawImage(cv, 0, 0, cv.width, cv.height, X - COACH_OX * COACH_Z, gyS - COACH_OY * COACH_Z, cv.width * COACH_Z, cv.height * COACH_Z);
}
function townScene(w, t, p, lights, post, dark) {
  // 거리를 지나가는 사람들 (파티 뒤, 밤에는 한 명만)
  TOWNSFOLK.forEach((v, i) => {
    if (i && dark > 0.3) return;
    const span = AW + 70, k = ((t * v.sp + v.off) % span + span) % span, x = v.dir > 0 ? k - 35 : AW + 35 - k;
    w.save(); w.translate(Math.round(x), 181); shadowAt(w, 0, 0, 7); if (v.dir < 0) w.scale(-1, 1); drawAdv(w, v, t, { walk: 1, ph: i, side: 1, z: zq(1.1) }); w.restore();
  });
  const coach = coachState(t);   // 왕국 상단의 마차 (파티 뒤)
  if (coach) drawCoach(w, coach.x, 181, t, KINGDOMS[coach.k], coach.moving, lights, dark);
  if (p && p.wagon) { const q2 = rig2Live(p); if (q2) drawRig(w, -6, 178, t, q2, false, 1); drawRig(w, 30, 182, t, p, false, 1); }   // 길드 앞에 세워 둔 이 파티의 마차 (빌드 65: 둘째 마차는 그 뒤)
  let list = p ? teamOf(p) : [];
  if (!list.length) list = S.advs.filter(a => a.status === 'idle').slice(0, 6);
  list = list.slice(0, 6);
  const slots = frontSlots(list.length);
  V.hitA = list.map((a, i) => [a.id, slots[i][0], slots[i][1], 0]);   // 빌드 66: 전투 창에서 길드원를 누르면 그 길드원 창
  list.forEach((a, i) => {
    const [x, y] = slots[i], z = zq(y > 185 ? ZS : ZS * 0.92);
    shadowAt(w, x, y, 9 * z / ZS);
    w.save(); w.translate(x, y); drawAdv(w, a, t, { ph: i * 0.5, z }); w.restore();
  });
}

// 상태이상 표시: 막대 위에 색점 (중독 초록 · 화상 주황 · 출혈 빨강 · 냉기 하늘 · 감전 노랑 · 마비 보라 · 기절 흰색 · 쇠약 회색)
function staDots(g, st, x, y) {
  if (!st) return;
  let i = 0;
  for (const k of STATUS_IDS) if (st[k]) { R(g, x + i * 3, y, 2, 2, STATUS[k].c); i++; }
}
/* ───────── 원정 (옆모습): 파티는 왼쪽, 적은 오른쪽. 앞줄이 크고 뒷줄이 작다 ───────── */
const ORBIT = { elementalist: ['#7ae0a0', '#f0a040'], necromancer: ['#b88aff', '#6a4aa8'] };
const SLOT_P = [[98, 198], [66, 192], [90, 186], [58, 180], [82, 174], [50, 168], [36, 196], [26, 184], [44, 172], [16, 176]];   // 적 자리(거울로) — 길드원는 빌드 69부터 formSlots
// 대형 자리 (빌드 69, 사용자 11-13 21:22 대형 · 11-14 00:42 「길드원들 너무 가까워 거리를 살짝 더줘」): core.js formRank 줄마다 x(앞 → 뒤),
//   줄 안에서는 가까이(아래) → 멀리(위)로 비스듬히. 근접이 넷 이상이면 넷째부터 가운데 줄 맨 앞, 탈것은 그 줄 먼 칸, 들것은 맨 뒤 줄, 빈 줄은 앞으로 당긴다.
//   줄 사이는 시안의 26 → 34(줄이 넷 이상이면 화면에 들게 좁힌다), 줄 안 깊이도 시안보다 조금 넓게.
const FORM_X0 = 124, FORM_GAP = 34, FORM_XMIN = 32, FORM_SKEW = 0.9;   // 줄 넷(짐꾼까지 찬 파티)이면 줄 사이 30.7 — 맨 뒤 짐꾼의 등짐이 화면 밖으로 나가지 않게
const FORM_Y = { 1: [192], 2: [198, 184], 3: [199, 187, 175], 4: [199, 191, 183, 175], 5: [199, 193, 187, 181, 175] };
// 빌드 70 시험: 넓은 땅(bg.wide — 곡창지대 평원)은 앞뒤로 흩어져 선다 — 줄 안 깊이를 넓게 · 줄마다 깊이를 엇갈리게 · 멀리 선 사람은 조금만 뒤로
const FORM_Y_W = { 1: [176], 2: [190, 156], 3: [193, 168, 143], 4: [194, 174, 155, 138], 5: [195, 179, 163, 149, 138] }, FORM_SKEW_W = 0.45, FORM_YO_W = [0, -18, 9, -24, 4];
const SLOT_PW = [[94, 182], [70, 158], [100, 140], [60, 194], [84, 168], [48, 146], [112, 196], [40, 172], [76, 136], [30, 190]];
const LINE_Y = 192, LINE_X0 = 108, LINE_GAP = 24, LINE_XMIN = 12, LINE_FX0 = 100, LINE_FGAP = 26, LINE_FXMIN = 14;   // 빌드 72 한 줄 배치: 모두 같은 줄(y) · 앞사람 x · 사람 사이 · 맨 뒤 한계 / 적(거울로): 맨 앞 · 사이 · 맨 뒤
// 넓은 맵 (11-22 04:43 사용자 「일직선 맵이 아닌 넓은 맵으로 … 모험가들이 사선으로도 움직이게」): 넓은 땅(bg.wide)에서는 줄(근접 → 원거리 → 힐러 → 짐꾼)마다 앞뒤(y WIDE_Y0 ~ WIDE_Y1)로 흩어 선다.
//   싸울 때 근접은 맡은 적 앞까지 걸어가 붙고(fieldScene 「넓은 맵」), 그 밖의 땅은 예전 한 줄 그대로.
// 11-29 사용자 「저기 못 걷는 곳을 걷고 있잖아」: 자리는 설계 띠(WIDE_Y0 ~ WIDE_Y1)로 정하고, 그리는 풍경의 걸을 수 있는 땅 띠 V.wb([위, 아래])에 맞춰 옮긴다(wy).
//   넓은 그림 풍경(평원 · 숲 …)은 WB_HD, 옛 풍경(협곡이 빌린 valley 같은 것)은 땅이 얇아 WB_OLD. 풍경에 walk: [위, 아래]가 있으면 그것.
const WB_HD = [134, 184], WB_OLD = [174, 198];
const WB = () => V.wb || [WIDE_Y0, WIDE_Y1], wy = y => { const [a, b] = WB(); return Math.round(a + (y - WIDE_Y0) / (WIDE_Y1 - WIDE_Y0) * (b - a)); };
const WIDE_Y0 = 140, WIDE_Y1 = 198, WIDE_YC = 169, WIDE_X0 = 104, WIDE_GAP = 26, WIDE_XMIN = 18, WIDE_DY = 17, WIDE_SKEW = 0.12;
const WIDE_FOE = [[186, 170], [200, 148], [206, 194], [218, 162], [224, 144], [228, 184], [234, 154], [236, 176]];   // 11-29: 오른쪽 끝에서 나와 걸어온다   // 적 자리 (오른쪽을 보고 갈 때의 x · y)
// 11-22 04:59 사용자 「전위 최대 3 중위 최대 3 후위 최대 3으로 해서 자리를 3곳으로 고정하되, 짐꾼은 후위에서도 항상 중앙」:
//   줄 셋(전위 · 중위 · 후위 — job72.js posOf) × 자리 셋(위 · 가운데 · 아래). 한 줄에 한 명이면 가운데, 둘이면 위 · 아래, 셋이면 다 채운다. 짐꾼은 늘 후위 가운데.
//   넷째부터(옛 저장 · 원정대)는 그 줄 뒤에 반 칸 물려 세운다. 쓰러진 사람(들것)은 맨 뒤.
const WIDE_POR_X = 20, WIDE_COLX = [104, 74, 46], WIDE_ROWY = [148, 169, 190], WIDE_ROWDX = [0, 0, 0];   // 11-22 05:09 사용자 「가려도 상관 없고」 — 세 자리는 한 줄로   // 줄 x(전위 → 후위) · 자리 y(위 · 가운데 · 아래)
function formSlotsWide(team, p) {
  const cols = [[], [], []], downs = [], out = [], FM = p ? formOf(p) : null;
  const put = (i, x, y) => { out[i] = [Math.round(x - (WIDE_Y1 - y) * WIDE_SKEW), wy(y)]; };
  // 11-29 사용자 배치(form81.js): 정한 자리 그대로 — 전위 · 중위 · 후위 줄마다 위 · 가운데 · 아래, 짐꾼은 후위 뒤 가운데
  if (FM) { let dn = 0; team.forEach((a, i) => { if (a.down) { put(i, 10 - dn * 6, dn++ % 2 ? 186 : 166); return; } if (isPorter(a)) { put(i, WIDE_POR_X, WIDE_ROWY[1]); return; } const s = FM[a.id]; if (s == null) { put(i, WIDE_POR_X, WIDE_ROWY[0]); return; } put(i, WIDE_COLX[Math.floor(s / 3)], WIDE_ROWY[s % 3]); }); out.petX = WIDE_POR_X - 4; return out; }
  team.forEach((a, i) => { if (a.down) downs.push(i); else cols[Math.max(0, Math.min(2, posOf(a)))].push(i); });
  cols.forEach((L, ci) => {
    const x = WIDE_COLX[ci], pi = ci === 2 ? L.findIndex(i => jobBase(team[i].cls) === 'porter') : -1;
    let rest = L.slice(), order;
    if (pi >= 0) { put(L[pi], x, WIDE_ROWY[1]); rest.splice(pi, 1); order = [0, 2]; }   // 짐꾼은 가운데 · 나머지는 위 → 아래
    else order = rest.length === 1 ? [1] : rest.length === 2 ? [0, 2] : [0, 1, 2];
    rest.forEach((i, k) => { if (k < order.length) put(i, x + WIDE_ROWDX[order[k]], WIDE_ROWY[order[k]]); else { const m = k - order.length; put(i, x - 13 - 8 * Math.floor(m / 2), m % 2 ? 182 : 166); } });
  });
  downs.forEach((i, k) => put(i, 22 - k * 6, k % 2 ? 186 : 166));
  out.petX = 30; return out;
}
function formSlots(team, p) {   // 빌드 72: 한 줄
  if (V.wide) return formSlotsWide(team, p);   // 그 밖의 땅: 대형 차례(근접 → 원거리 → 힐러 → 짐꾼 → 들것) 그대로 앞에서 뒤로
  const o = team.map((a, i) => [a.down ? 4 : formRank(a.cls), rideKind(a) ? 1 : 0, i]).sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]), n = o.length;
  const gap = n > 1 ? Math.min(LINE_GAP, (LINE_X0 - LINE_XMIN) / (n - 1)) : LINE_GAP, out = [];
  o.forEach(([, , i], k) => { out[i] = [Math.round(LINE_X0 - gap * k), LINE_Y]; });
  out.petX = Math.max(6, Math.round(LINE_X0 - gap * n)); return out;
}
function formSlots71(team) {   // 빌드 69 ~ 71: 줄마다 깊이로 흩어 서는 대형 (쓰지 않음 — 되돌릴 때를 위해 남김)
  const cols = [[], [], [], [], []];
  team.forEach((a, i) => { let r = a.down ? 4 : formRank(a.cls), o = 1; if (r === 0 && cols[0].length >= 3) { r = 1; o = 0; } cols[r].push([i, o, rideKind(a) ? 1 : 0]); });
  cols.forEach(L => L.sort((p, q) => p[2] - q[2] || p[1] - q[1] || p[0] - q[0]));   // 탈것은 그 줄 먼 칸 · 넘친 근접은 그 줄 맨 앞
  const used = cols.filter(L => L.length).length, gap = used > 1 ? Math.min(FORM_GAP, (FORM_X0 - FORM_XMIN) / (used - 1)) : FORM_GAP;
  const out = []; let ci = 0, last = FORM_X0;
  for (const L of cols) {
    if (!L.length) continue;
    const W = V.wide, yo = W ? FORM_YO_W[ci] || 0 : 0, x0 = last = FORM_X0 - gap * ci++, ys = (W ? FORM_Y_W : FORM_Y)[Math.min(5, L.length)];
    L.forEach(([ti], k) => { const y = Math.max(136, Math.min(196, ys[Math.min(k, ys.length - 1)] + yo)); out[ti] = [Math.round(x0 - (199 - y) * (W ? FORM_SKEW_W : FORM_SKEW)), y]; });
  }
  out.petX = Math.max(8, Math.round(last - 24));   // 펫은 맨 뒤 줄 뒤
  return out;
}
// 과장 동작 (11-22 04:59 사용자 「우선 전사부터 움직임 영상처럼 추가하거나, 수정」 — 사용자가 보여 준 굵은 도트 오토배틀처럼): 그림 장은 그대로 두고 몸 전체를 튀기고 · 찌그리고 · 기울인다.
//   걷기 = 통통 튐(디딜 때 납작) · 서 있기 = 숨쉬기 · 공격 = 뒤로 젖혔다가 맞히는 때에 쭉 내지르고 늘어남 · 맞음 = 움찔 찌그러짐. JUICE72에 직업(1차 뿌리)을 넣으면 그 직업에 켜진다.
const JUICE72 = { warrior: { hop: 2.2, step: 8.5, crouch: 0.06, lunge: 5, stretch: 0.10 } };
// 11-22 05:09 사용자 「왜 싸우다가 뒤로 가는 거야?」: 공격 준비로 몸을 뒤로 빼던 것(lean)을 없앴다 — 뒤로는 한 칸도 가지 않는다. 준비 = 제자리에서 살짝 웅크림, 맞히는 때 = 앞으로 내지름, 그 뒤 = 부드럽게 제자리로.
const j72ease = x => x * x * (3 - 2 * x);
function juice72(a, i, t, o) {
  const J = JUICE72[jobBase(a.cls)], r = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0 };
  if (o.mo) {   // 공격: e = 시작부터 지난 시간 · hit = 맞히는 때
    const hit = Math.max(0.12, o.mo.hit || 0.3), e = o.mo.e, pre = Math.min(0.22, hit * 0.6);
    if (e < hit - pre) { const k = j72ease(Math.min(1, e / Math.max(0.05, hit - pre))); r.sy = 1 - J.crouch * k; r.sx = 1 + J.crouch * 0.6 * k; }   // 웅크림 (제자리)
    else if (e < hit) { const k = j72ease((e - (hit - pre)) / pre); r.dx = J.lunge * k; r.sy = 1 - J.crouch * (1 - k) - J.stretch * 0.5 * k; r.sx = 1 + J.crouch * 0.6 * (1 - k) + J.stretch * k; r.rot = 0.05 * k; }   // 내지름
    else { const k = 1 - j72ease(Math.min(1, (e - hit) / 0.3)); r.dx = J.lunge * k; r.sx = 1 + J.stretch * k; r.sy = 1 - J.stretch * 0.5 * k; r.rot = 0.05 * k; }   // 돌아옴
  } else if (o.walk) { const ph = t * (o.run ? J.step * 1.25 : J.step) + i * 1.7, h = Math.abs(Math.sin(ph)), land = h < 0.25 ? 1 - h / 0.25 : 0;
    r.dy = -h * J.hop; r.sy = 1 - 0.05 * land + 0.02 * h; r.sx = 1 + 0.04 * land - 0.015 * h; }
  else { const b = Math.sin(t * (o.fighting ? 4.2 : 2.6) + i * 1.3); r.sy = 1 + 0.02 * b; r.sx = 1 - 0.012 * b; }
  if (o.hurt) { const k = Math.min(1, -o.hurt / 1.2); r.sx *= 1 + 0.07 * k; r.sy *= 1 - 0.08 * k; }   // 맞음: 제자리에서 움찔 (뒤로 밀리지 않는다)
  return r;
}
const ZS = 1.25;   // 옆모습 배율
// 11-29 사용자 「직선 말고 넓은 맵」: 픽셀랩 모험가 · 몬스터(키 44칸 안팎)를 넓은 땅에서는 WIDE_K배로 줄여 그린다(0.5 = 그림 한 점이 화면 한 점, 또렷) — 전투 창(240 × 120)이 넓은 들판처럼 보이게. 배율은 1/8 단위
const WIDE_K = 0.5, HK = () => (V.wide ? WIDE_K : 1), zq8 = z => Math.max(0.25, Math.round(z * 8) / 8);
const giantZ = f => V.wide ? zq8(WIDE_K * Math.min(1.75, 100 / monW(f.id))) : zq(Math.min(1.75, 100 / monW(f.id)));
const zAt = y => V.wide ? zq8(WIDE_K * ZS * (0.8 + 0.2 * Math.max(0, Math.min(1, (y - WB()[0]) / Math.max(1, WB()[1] - WB()[0]))))) : zq(ZS * (0.8 + 0.2 * Math.max(0, Math.min(1, (y - 166) / 32))));   // 넓은 땅: y 136(먼 곳) ~ 192(앞)
const SHADOW_R = 9;
const LINE_FL = 126;   // 적 줄의 왼쪽 끝 (길드원 맨 앞 108 + 몸 반)
function foeSlots(foes) {
  if (foes.length === 1 && foes[0].giant) { const f = foes[0], z = giantZ(f); return [[AW - monW(f.id) * z / 2 - 8, 194]]; }
  if (V.wide) return foes.length === 1 ? [[196, wy(WIDE_YC)]] : foes.map((f, i) => { const q = WIDE_FOE[i % WIDE_FOE.length]; return [q[0], wy(q[1])]; });   // 넓은 맵: 앞뒤로 흩어 선다
  // 빌드 72 (11-20): 적도 한 줄 — 몸 너비만큼 띄운다(이끼 골렘 · 숲의 수호령처럼 넓은 몬스터가 옆 몬스터를 덮지 않게). 자리가 모자라면 고르게 겹친다
  const W = foes.map(f => Math.max(16, Math.min(90, monW(f.id)))), sum = W.reduce((a, b) => a + b, 0), k = Math.min(1, (AW - 2 - LINE_FL) / sum);
  if (foes.length === 1) return [[Math.round(Math.min(AW - W[0] / 2, Math.max(150, LINE_FL + W[0] / 2))), LINE_Y]];
  let x = Math.max(LINE_FL, AW - 2 - sum * k - 16 * (1 - k)); return foes.map((f, i) => { const c = x + W[i] * k / 2; x += W[i] * k; return [Math.round(c), LINE_Y]; });
}
function fieldScene(w, t, p, e, lights, post, dark, bg) {
  const all = teamOf(p), team = all.filter(a => !a.down).concat(all.filter(a => a.down));   // 들것은 맨 끝
  const fighting = e.foes.length > 0, camping = !!e.camp && !fighting, waiting = !!e.wait && !fighting;
  const walking0 = !fighting && !camping && !waiting;
  const F = FIELDS[e.field];
  const gap = !fighting && !camping && e.encs[e.ei] != null ? Math.abs(e.encs[e.ei] - e.pos) : 99;
  const foes = fighting ? e.foes : camping || gap > 30 ? [] : (e.next || []);
  const appr = fighting ? 0 : Math.max(0, Math.min(1, gap / 30));
  V.giant = foes.some(f => f.giant);
  for (const f of e.foes.concat(e.next || [])) V.fname[f.uid] = f.name || MONS[f.id].name;
  const pos = {}, draws = [], dir = e.mode === 'return' ? -1 : 1, mx = x => (dir > 0 ? x : AW - x);
  V.dir = dir;
  const FS = formSlots(team, p);
  team.forEach((a, i) => { const [x, y] = FS[i], q = pos['a' + a.id] = [mx(x), y], ru = a.down ? 0 : -rideTop(a); if (ru) q.ru = ru; });   // 탈것 (빌드 65): 숫자 · 알림은 기수 머리 위에
  foeSlots(foes).forEach(([x, y], i) => { pos['f' + foes[i].uid] = [mx(x + appr * 90), y]; });
  // 넓은 맵 (11-22 04:43): ① 싸울 때 근접 길드원은 맡은 적(마지막으로 때린 적 · 없으면 차례대로) 앞까지 가서 붙는다 ② 자리가 바뀌면 순간 이동하지 않고 걸어서(사선으로도) 간다 — mv.on[k]이면 걷는 그림
  const mv = V.mv || (V.mv = { t, cur: {}, on: {} }), dtv = Math.max(0, Math.min(0.12, t - mv.t)); mv.t = t;
  if (V.wide && !camping) {
    if (fighting) {
      // 11-29 사용자 「직선 말고 넓은 맵 … 몬스터도 움직이고, 모험가도 움직인다고. 근거리는 앞으로 이동」: 근접 길드원과 몬스터가 서로를 향해 걸어가 가운데쯤에서 맞붙는다.
      //   길드원(전위 근접)은 맡은 적의 지금 자리 앞까지, 몬스터는 자기에게 붙은 근접 쪽(없으면 가까운 길드원 — 자기가 때리던 사람을 조금 더 고름)으로 걸어온다.
      //   싸우는 동안은 뒤로 가지 않는다(11-22 「왜 싸우다가 뒤로 가는 거야?」): 길드원은 앞으로만, 몬스터는 길드원 쪽으로만 움직인다.
      const live = e.foes.filter(f => f.hp > 0 && !f.giant && pos['f' + f.uid]), cnt = {}, eng = {}, goal = {}, fcnt = {}; let mi = 0;
      const cp = k => (mv.cur[k] && Math.abs(mv.cur[k][0] - pos[k][0]) <= 150 ? mv.cur[k] : pos[k]), cy = y => Math.max(WB()[0] + 2, Math.min(WB()[1], y));
      const rch = (f, y) => Math.min(24, eW(f) * 0.5 * zAt(y) / ZE) + 8;   // 닿는 거리 (줄인 그림에 맞춤)
      if (live.length) team.forEach(a => {
        if (a.down || CLASSES[a.cls].act !== 'melee' || formRank(a.cls) > 1 || rideKind(a)) return;   // 전위(전사 · 도적 계열)만 붙는다 — 짐꾼은 뒤에 남는다
        const f = live.find(o => o.uid === (V.tgt || {})['a' + a.id]) || live[mi % live.length]; mi++;
        const fk = 'f' + f.uid, fq = cp(fk), n = cnt[f.uid] = (cnt[f.uid] || 0) + 1, reach = rch(f, fq[1]) + (n > 2 ? 6 : 0);
        (eng[fk] || (eng[fk] = [])).push(['a' + a.id, reach]);
        goal['a' + a.id] = [fq[0] - dir * reach, cy(fq[1] + [0, 8, -8, 13][Math.min(3, n - 1)])];
      });
      const alive = team.filter(a => !a.down && pos['a' + a.id]);
      live.forEach(f => {
        const fk = 'f' + f.uid, me = cp(fk), E = eng[fk], tg = (V.ftgt || {})[fk];
        let ak = E ? E[0][0] : null, reach = E ? E[0][1] : rch(f, me[1]);
        if (!ak) { let best = 1e9; alive.forEach(a => { const q = cp('a' + a.id), d = Math.hypot(q[0] - me[0], q[1] - me[1]) - (a.id === tg ? 24 : 0); if (d < best) { best = d; ak = 'a' + a.id; } }); }
        if (!ak) return;
        const aq = cp(ak), n = fcnt[ak] = (fcnt[ak] || 0) + 1;
        if (foeRanged(f)) {   // 빌드 82 (11-29 대표님 「멈춰서 쏘기인데, 거리가 너무 멀다 싶으면 다시 앞으로 조금 걸어옴」): 쏘는 몬스터는 제자리에서 쏜다 — 노리는 길드원이 RNG_FAR보다 멀면 RNG_NEAR까지만 걸어온다
          const R = mv.rng || (mv.rng = {}), dx = Math.abs(me[0] - aq[0]);
          if (dx > RNG_FAR) R[fk] = 1; else if (dx <= RNG_NEAR) R[fk] = 0;
          goal[fk] = R[fk] ? [aq[0] + dir * RNG_NEAR, me[1]] : [me[0], me[1]]; return;
        }
        goal[fk] = [aq[0] + dir * (reach + (E ? 0 : (n - 1) * 6)), E ? me[1] : cy(aq[1] + [0, -10, 10, -18, 18][Math.min(4, n - 1)])];
      });
      for (const k in goal) {
        if (!mv.cur[k]) mv.cur[k] = [pos[k][0], pos[k][1]];   // 빌드 82: 싸움 첫 장에 걸음 자리가 없으면 나온 자리부터 걷는다 (예전엔 목표 자리로 바로 옮겨져 몬스터가 순간 이동했다)
        const q = pos[k], c = cp(k), G = goal[k], fw = (k[0] === 'a' ? 1 : -1) * dir;   // fw: 이 쪽의 앞 (+x · −x)
        q[0] = fw > 0 ? Math.max(G[0], c[0]) : Math.min(G[0], c[0]); q[0] = Math.max(12, Math.min(AW - 12, q[0])); q[1] = G[1];
      }
    }
    for (const k in pos) {
      if (k[1] === 'P' || (k[0] === 'f' && !fighting)) { delete mv.cur[k]; mv.on[k] = 0; continue; }
      const q = pos[k], c = mv.cur[k];
      if (!c || Math.abs(c[0] - q[0]) > 150) { mv.cur[k] = [q[0], q[1]]; mv.on[k] = 0; continue; }
      const dx = q[0] - c[0], dy = q[1] - c[1], d = Math.hypot(dx, dy), sp = (k[0] === 'a' ? 46 : 40) * dtv;   // 걷는 빠르기 (칸/초)
      if (d <= sp || d < 0.6) { c[0] = q[0]; c[1] = q[1]; mv.on[k] = 0; } else { c[0] += dx / d * sp; c[1] += dy / d * sp; mv.on[k] = d > 2 ? 1 : 0; }
      q[0] = Math.round(c[0] * 2) / 2; q[1] = Math.round(c[1] * 2) / 2;
    }
  } else { mv.cur = {}; mv.on = {}; }
  // 빌드 70: 쓰러지는 동안은 모두 서 있던 자리 그대로 — 쓰러지면 대형 맨 끝(들것)으로 가고 남은 사람이 앞으로 당겨 서는데, 예전엔 쓰러지는 그림부터 뒤에서 나왔다
  const inFall = a => { const k = 'a' + a.id, st = V.stand[k], ft = V.fall[k]; return !!(a.down && st && (ft != null && ft >= st[2] - 0.2 ? t - ft < (hdWarOn(a) ? HDW_DIE_T : 0.5) : t - st[2] < 0.3)); };
  const hold = team.some(inFall);
  team.forEach(a => {
    const k = 'a' + a.id, q = pos[k], st = V.stand[k];
    if (hold && st && (!a.down || inFall(a))) { q[0] = st[0]; q[1] = st[1]; return; }
    if (!a.down) V.stand[k] = [q[0], q[1], t];
  });
  const pet = petOfParty(p);
  if (pet) pos['aP' + pet.id] = [mx(FS.petX), V.wide ? wy(WIDE_YC + 14) : LINE_Y];
  // 빌드 72: 몬스터가 곧 나온다는 알림 — 아직 화면 밖에 있을 때(만날 자리까지 30 ~ 70) 나올 쪽 가장자리에서 깜빡이고, 몬스터가 화면에 들어오면 사라진다
  if (walking0 && e.next && e.next.length && gap > 30 && gap <= 46) post.push(g => {
    const ax = mx(AW - 11), ay = LINE_Y - 30, on = Math.floor(t * 4) % 2 === 0, bob = Math.round(Math.sin(t * 6) * 1.5);
    R(g, ax - 5, ay - 8 + bob, 11, 15, '#1a1420'); R(g, ax - 4, ay - 7 + bob, 9, 13, on ? '#c0392b' : '#8a2a22');
    R(g, ax - 1, ay - 5 + bob, 3, 6, '#ffe46a'); R(g, ax - 1, ay + 2 + bob, 3, 2, '#ffe46a');
    for (let k = 0; k < 3; k++) R(g, ax + (dir > 0 ? 7 + k * 2 : -9 - k * 2), ay - 1 + bob - (k === 1 ? 0 : 0), 1, 3 - Math.abs(k - 1), on ? '#ffe46a' : '#c0392b');   // 나오는 쪽을 가리키는 잔금
  });
  Object.assign(V.last, pos);
  V.hitA = team.map(a => { const q = pos['a' + a.id]; return [a.id, q[0], q[1], q.ru || 0]; });   // 빌드 66: 누르는 자리 (전투 창)
  events(e, pos, t, team, p);
  // 빌드 70: 리마스터 전사가 마지막 한 방을 휘두르는 동안은 걷지 않는다 (싸움은 맞히기 전에 끝나 있다 — 동작이 길어져 휘두르며 미끄러지는 것이 보였다). 땅도 그동안 멈춘다 (drawFrame)
  const tail0 = walking0 && team.some(a => !a.down && hdWarOn(a) && motNow(a, t, 1));
  if (!tail0) V.tailT = null; else if (V.tailT == null) V.tailT = t;
  const tail = tail0 && t - V.tailT < 1.2, walking = walking0 && !tail;
  V.tail = tail;

  // 던전 입구: 1-50 끝에서 길 끝에 서 있다
  const fs = S.fields[e.field];
  if (e.area === 'field' && fs && !F.raid && !isLab(e.field) && (waiting || (e.stage === fstages(F) && e.mode === 'advance' && !fighting && e.pos > 55))) {
    const k = waiting ? 0 : Math.max(0, Math.min(1, (STAGE_LEN - e.pos) / 45));
    w.save(); w.translate(190 + k * 120, bg.gateY || GY + BG_OY); w.scale(1.25, 1.25); drawGate(w, F.dungeon.bg, fs.cleared ? 1 : fs.found ? 0 : 2); w.restore();
  }

  // 야영 (빌드 65 camp65.js): 모닥불 · 마부 텐트 · 코네스토가 웨건 · 불침번 교대 · 탈것은 내려서
  if (camping) { campScene(w, t, p, e, team, pos, lights, post, dark, bg); return; }

  // 쓰러지는 적: 뒤로 넘어지며 사라진다
  V.ghosts = V.ghosts.filter(gh => t - gh.t0 < (gh.dm ? 1.5 : 0.9));
  for (const gh of V.ghosts) {
    if (gh.dm === undefined) gh.dm = !gh.adv && typeof HD_DEATH !== 'undefined' && HD_DEATH[gh.id] && hdMon(gh.id) ? HD_DEATH[gh.id] : null;   // 빌드 72: 쓰러지는 그림이 있는 몬스터(숲의 수호령)
    if (gh.dm) { const k = t - gh.t0, fade = k < 1.05 ? 1 : Math.max(0, 1 - (k - 1.05) / 0.45), fi = Math.min(9, Math.floor(k / 0.08)); draws.push({ y: gh.y, f: g => { g.save(); g.globalAlpha = fade; g.translate(gh.x, gh.y); g.scale(gh.face, 1); FLASH = k < 0.1 ? '#ffffff' : null; drawMon(g, gh.id, 0, { hk: HK(), sc: gh.sc, z: gh.z, mot: { mk: gh.dm, f: fi } }); FLASH = null; g.restore(); } }); continue; }
    const k = t - gh.t0, fall = Math.min(1, k / 0.32), ang = fall * fall * Math.PI / 2, fade = k < 0.45 ? 1 : Math.max(0, 1 - (k - 0.45) / 0.45);
    draws.push({ y: gh.y, f: g => {
      g.save(); g.globalAlpha = fade; g.translate(gh.x, gh.y);
      if (gh.adv) { g.scale(gh.face, 1); FLASH = k < 0.1 ? '#ffffff' : null; drawAdv(g, gh.adv, 0, { hk: HK(), side: 1, down: 1, z: gh.z }); }
      else { g.rotate(gh.face < 0 ? ang : -ang); g.scale(gh.face, 1); FLASH = k < 0.1 ? '#ffffff' : null; drawMon(g, gh.id, 0, { hk: HK(), sc: gh.sc, z: gh.z }); }
      FLASH = null; g.restore();
      if (k > 0.3) for (let i = 0; i < 6; i++) { const a = i * 1.05 + gh.x, u = (k - 0.3) / 0.6; R(g, Math.round((gh.x + Math.cos(a) * (6 + u * 18)) * 2) / 2, Math.round((gh.y - 6 - Math.sin(a) * 0.5 * (6 + u * 14) - u * 10) * 2) / 2, 2 - u, 2 - u, 'rgba(220,210,200,' + (0.7 * (1 - u)).toFixed(2) + ')'); }
    } });
  }

  // 적
  foes.forEach((f, i) => {
    const [x, y] = pos['f' + f.uid], z = f.giant ? giantZ(f) : zAt(y), fmo = fmotOK(f) ? fmotNow(f, t) : null;   // 언데드 동작 (빌드 43)
    const lg = fmo ? -fmotDx(f, fmo, z) * dir : (V.lunge['f' + f.uid] || 0) > t ? -5 * dir : 0;
    const jy = fmo ? fmotJy(f, fmo, z) : 0;   // 짐승이 뛰어오른 높이 (빌드 44): 그림자는 땅에
    const did = fmotOK(f) ? pxuLow(f) : f.id, lw0 = (V.lowSt || (V.lowSt = {}))[f.uid];   // 다친 모습 (빌드 44: 들쥐왕은 HP 30% 아래에서 망토가 찢어진다)
    V.lowSt[f.uid] = did;
    const lo = lw0 !== undefined && lw0 !== did ? pxuLowOf(f.id, did) : null;   // 빌드 70: 문턱 여럿 (길드장 패턴) — 문턱마다 효과 lo.fx
    if (lo) V.fx.push({ k: 'skh', id: lo.fx || 'u:low:tear', x: x + 9 * z * dir, y: y - 13 * z, fy: y, h: 21 * z, t0: t, pre: 0, d: 1.2, big: 1, last: 1, dir: -dir, ax: x });
    if (fmo) post.push(g => fmotFx(g, f, fmo, x, y + jy, z, dir));
    const em = f.emerge && fighting ? emerge82(V.em82 || (V.em82 = {}), f, t) : null, emW = eW(f) * z / ZE, emH = eH(f) * z / ZE;   // 빌드 82: 문지기 개미가 굴문에서 빠져나온다 (ant82.js)
    if (em != null) post.push(g => emerge82Dirt(g, x, y, emW, emH, em, t, dir));
    draws.push({ y, f: g => {
      g.save(); g.translate(x + lg, y);
      if (em == null || em >= 1) shadowAt(g, 0, 0, Math.min(46, eW(f) * 0.45 * z / ZE) * (jy < -6 ? 0.7 : 1));
      if (jy) g.translate(0, jy);
      g.scale(-dir, 1);
      if (em != null) { const ox = emerge82Draw(g, emW, emH, em, t); if (ox) g.translate(ox, 0); }
      FLASH = !f.giant && (V.flash['f' + f.uid] || 0) > t && (V.flash0['f' + f.uid] || 0) <= t ? '#ffffff' : null;   // 레이드 몬스터는 번쩍이지 않는다
      if (f.adv) drawAdv(g, f.adv, t, { hk: HK(), side: 1, z, ph: i * 0.5, atk: lg ? 1 : 0 });   // 투기장 상대: 길드원 옆모습
      else { const hl = PXU[did] && PXU[did].hitLook, h0 = V.flash0['f' + f.uid], dd = hl && h0 != null && t >= h0 && t < h0 + (PXU[did].hitT || 0.4) ? hl : did;   // 맞으면 잠깐 다른 모습 (빌드 53: 켈피는 물로 풀렸다 돌아온다)
        const wk = (!fighting && appr > 0) || !!(V.mv && V.mv.on['f' + f.uid]);   // 빌드 70: 다가오는 동안 걷기 줄 (그림 몬스터 — 멧돼지 둘)
        drawMon(g, dd, t, { hk: HK(), ph: i * 0.37, sc: f.sc, z, mot: fmo, walk: wk }); if (f.rare && !FLASH) { FLASH = '#ffd040'; g.globalAlpha = 0.28 + 0.14 * Math.sin(t * 6); drawMon(g, dd, t, { hk: HK(), ph: i * 0.37, sc: f.sc, z, mot: fmo, walk: wk }); g.globalAlpha = 1; } }   // 희귀종: 금빛으로 반짝인다
      FLASH = null; g.restore();
    } });
    if (f.rare) post.push(g => { const h = eH(f) * z / ZE; for (let k = 0; k < 4; k++) { const ph = t * 1.6 + k * 1.57, sx = x + Math.cos(ph) * (10 + k * 3), sy = y - h * (0.3 + 0.6 * ((Math.sin(ph * 0.7 + k) + 1) / 2)), on = Math.sin(t * 5 + k * 2) > 0; if (on) { R(g, Math.round(sx), Math.round(sy) - 1, 1, 3, '#fff6c0'); R(g, Math.round(sx) - 1, Math.round(sy), 3, 1, '#ffd040'); } } });
    if (f.nest) post.push(g => { const yy = y - eH(f) * z / ZE - 5; R(g, x - 3, yy, 7, 2, '#a8743e'); R(g, x - 2, yy - 1, 5, 1, '#d8b878'); R(g, x - 1, yy - 2, 1, 1, '#f0e8d8'); R(g, x + 1, yy - 2, 1, 1, '#f0e8d8'); });
    if (!fighting) return;
    if (f.giant) post.push(g => { const fr0 = Math.max(0, f.hp / f.maxHp); bar(g, Math.min(x, AW - 56), y + 4, 100, fr0, '#e0503f', 3); drawNum(g, Math.min(x, AW - 56), y + 9, Math.ceil(fr0 * 100) + '%', '#ffffff'); });
    else post.push(g => {
      const bw = Math.max(14, Math.min(30, eW(f) * 0.6 * z / ZE));
      bar(g, x, y + 3, bw, f.hp / f.maxHp, f.boss ? '#f0b43c' : '#e0503f');
      if (f.dots) { const dl = Object.values(f.dots); if (dl.length) R(g, x - bw / 2 - 3, y + 3, 1.5, 1.5, dl.some(o => o.magic) ? '#b88aff' : '#7ad83c'); }
      if (f.shd > 0) R(g, x - bw / 2, y + 5, Math.max(1, Math.min(bw, bw * f.shd / f.maxHp * 3)), 1, '#8ad8ff');   // 몬스터 보호막
      if (f.ph1) R(g, x + bw / 2 + 1.5, y + 1, 1.5, 1.5, f.ph2 ? '#ff3a2a' : '#ff9a3a');   // 우두머리 분노 · 마지막 발악
      staDots(g, f.sta, x - bw / 2, y);
      if (f.slow > 0) R(g, x + bw / 2 + 1.5, y + 3, 1.5, 1.5, '#8ad8ff');
      if (f.fb) { const yy = y - eH(f) * z / ZE - 6; R(g, x - 3, yy, 7, 2, '#f0b43c'); R(g, x - 3, yy - 2, 1, 2, '#f0b43c'); R(g, x, yy - 2, 1, 2, '#f0b43c'); R(g, x + 3, yy - 2, 1, 2, '#f0b43c'); }
    });
  });

  // 펫: 파티 뒤에서 따라다니며 cd마다 앞으로 튀어나온다 (빌드 48: 파티와 같은 쪽을 본다 — 예전에는 뒤를 보고 있었다 · 큰 펫은 너비 44 안으로)
  //   빌드 70: 새 그림 새끼 펫(pxpet70.js — 24~34픽셀)은 너비 26 안으로 (예전 1.1 × 너비 18은 새 그림을 너무 줄였다)
  if (pet) {
    const [px, py] = pos['aP' + pet.id], pz = zAt(py) * (pet.stage ? 0.72 * monFit(petLook(pet), 44) : PXU[petLook(pet)] ? monFit(petLook(pet), 26) : 1.1), pat = V.atk['aP' + pet.id], plunge = pat && t - pat < 0.3;
    const hop = walking ? Math.abs(Math.sin(t * 7)) * 2 : plunge ? Math.sin((t - pat) / 0.3 * Math.PI) * 4 : Math.abs(Math.sin(t * 2.5)) * 0.6;
    const pdx = (plunge ? Math.sin((t - pat) / 0.3 * Math.PI) * 14 : 0) * dir;
    draws.push({ y: py - 1, f: g => {
      shadowAt(g, px + pdx, py, 5 * pz);
      g.save(); g.translate(px + pdx, py - hop); g.scale(dir, 1);
      drawMon(g, petLook(pet), t, { ph: 0.7, z: pz });
      g.restore();
    } });
  }
  // 마차: 파티 뒤를 따라온다 (던전·레이드·투기장에는 두고 온다)
  if (p.wagon && !bg.under && (e.area === 'field' || e.area === 'trade' || e.area === 'wave')) {
    draws.push({ y: 160, f: g => drawRig(g, mx(20), 170, t, p, walking, dir) });
    const q2 = rig2Live(p); if (q2) draws.push({ y: 158, f: g => drawRig(g, mx(-12), 166, t + 0.37, q2, walking, dir) });   // 빌드 65: 캐러밴 마스터의 둘째 마차가 뒤따른다
  }
  // 파티
  team.forEach((a, i) => {
    const [x0, y0] = pos['a' + a.id], z = zAt(y0);
    const hw = hdWarOn(a), fallT = hw ? HDW_DIE_T : 0.5;   // 빌드 70: 전사 1차 리마스터 — 쓰러지는 16장을 1초에 · 베기 자취 · 불꽃은 그림 장에 있다 (스킬 빛은 그대로)
    const ft = V.fall['a' + a.id], falling = ft && t - ft < fallT;
    if (a.down && !falling) {   // 들것 위에 누워 있다
      draws.push({ y: y0, f: g => { shadowAt(g, x0, y0, 18 * z / ZS); g.save(); g.translate(x0, y0); g.scale(dir * z / ZS, z / ZS); stretcherHi(g, a, t, walking); g.restore(); } });
      return;
    }
    const at = V.atk['a' + a.id], lunging = at && t - at < 0.26, atkF = lunging ? (t - at < 0.08 ? 0 : 1) : 0;
    const melee = CLASSES[a.cls].act === 'melee';
    const jt = V.jump['a' + a.id], jy = jt && t >= jt && t - jt < 0.4 ? -Math.round(Math.sin((t - jt) / 0.4 * Math.PI) * 14) : 0;
    const rk = rideKind(a);   // 탈것 (빌드 65): 탄 채 쏘고 휘두른다 — 몸이 나가거나 뛰지 않는다 (pxs.js PXS_RIDE)
    const mo = !a.down && !falling ? motNow(a, t) : null, mF = mo && (rk ? rideDo(a, () => pxsMotFr(mo.mk, mo.f)) : pxsMotFr(mo.mk, mo.f));   // 공격 동작 (빌드 40)
    const msk = mo && mo.sk && SKFX[mo.sk], dashK = msk && msk.dash && mo.f >= 3 && mo.f <= 6 ? 1.8 : 1;   // 스킬 효과 (빌드 41): 돌진은 더 멀리
    const mjy = mo && !rk ? Math.round(motJy(mo) * 2 * z) : 0;   // 도약 찌르기 (빌드 42): 동작이 뛰는 높이를 정한다
    const rcT = V.flash0['a' + a.id], rc = rcT != null && t >= rcT && t - rcT < 0.18 ? -1.2 * (1 - (t - rcT) / 0.18) : 0;   // 맞은 세기 (juice72의 움찔에 쓴다 — 05:09부터 자리는 밀리지 않는다)
    const dx = ((mo ? (hw ? 0 : mF.dx * 2 * z * dashK) : lunging && melee && atkF ? 8 : 0) + (jy ? 10 : 0)) * dir, y = y0 + jy + mjy;   // 리마스터 장은 그림 안에서 몸이 나간다 (뒷발이 닻)
    if (mo && (!hw || (mo.sk && SKFX[mo.sk] && !SKFX[mo.sk].cast))) post.push(g => { if (hw) hdSkFx(g, a, mo, SKFX[mo.sk], x0, y, dir, t); else motFx(g, a, mo, x0 + ((jy ? 10 : 0) + (dashK > 1 ? mF.dx * 2 * z * (dashK - 1) : 0)) * dir, y, z, dir, t); });   // 리마스터 전사: 스킬 빛을 그림의 칼 자리에 (hd70.js hdSkFx — 엔진 그림 칸에 맞춘 motFx는 자리가 안 맞는다)
    if (workDraw(draws, e, a, t)) return;   // 빌드 72: 갈무리 · 약초 캐는 짐꾼은 그 자리에서 작업 자세로 (herb72.js)
    const jc = JUICE72[jobBase(a.cls)] ? juice72(a, i, t, { walk: (walking || (V.mv && V.mv.on['a' + a.id] && !mo)) && !falling, mo, fighting, hurt: rc, run: e.mode === 'return' }) : null;
    draws.push({ y: y0, f: g => {
      const O = { hk: HK(), walk: (walking || (V.mv && V.mv.on['a' + a.id] && !mo)) && !falling, run: e.mode === 'return', ph: i * 0.5, atk: lunging && !mo, atkF, mot: mo, z, side: 1, die: falling && hw ? Math.max(0, Math.min(1, (t - ft) / fallT)) : null,
        wph: hw && dir > 0 ? V.scroll / HDW_STRIDE : null };   // 리마스터 걷기: 땅이 흐르는 빠르기만큼 발을 옮긴다 (hd70.js HDW_STRIDE)
      shadowAt(g, x0 + dx + (hw ? hdWarSx(a, t, O) * dir : 0), y0, (rk ? rideShadow(a) : jy || mjy < -4 ? 7 : SHADOW_R) * z / ZS);
      if (msk) skGhosts(g, a, mo, msk, x0 + dx, y, z, dir, t);
      g.save(); g.translate(x0 + dx + (jc ? jc.dx * dir : 0), y + (jc ? jc.dy : 0)); g.scale(dir, 1);
      if (jc && !falling) { if (jc.rot) g.rotate(jc.rot); g.scale(jc.sx, jc.sy); }
      if (falling && !hw) { const k = Math.max(0, Math.min(1, (t - ft) / 0.3)); g.rotate(-k * k * Math.PI / 2); }
      FLASH = (V.flash['a' + a.id] || 0) > t && (V.flash0['a' + a.id] || 0) <= t ? '#ffffff' : null;
      drawAdv(g, a, t, O);
      FLASH = null; g.restore();
    } });
    if (ORBIT[a.cls]) post.push(g => { const [c1, c2] = ORBIT[a.cls]; for (let k = 0; k < 2; k++) { const ang = t * 3 + k * Math.PI; R(g, Math.round((x0 + Math.cos(ang) * 12) * 2) / 2, Math.round((y - PH * 0.55 + Math.sin(ang) * 4) * 2) / 2, 1.5, 1.5, k ? c2 : c1); } });
    const d = derive(a);
    post.push(g => {
      bar(g, x0, y0 + 3, 22, a.hp / d.maxHp, '#e0503f');
      bar(g, x0, y0 + 5.5, 22, a.mp / Math.max(1, d.maxMp), '#4a8ae8', 1);
      const shp = e.buffs.reduce((s2, b) => s2 + (b.stat === 'shield' && b.to === a.id ? Math.max(0, b.hp) : 0), 0); if (shp) bar(g, x0, y0 + 1.5, 22, Math.min(1, shp / d.maxHp), '#8ad8ff', 1);   // 보호막
      if ((a.fat || 0) >= 60) R(g, x0 + 12.5, y0 + 3, 1.5, 1.5, a.fat >= 85 ? '#e0503f' : '#f0b43c');
      staDots(g, e.sta && e.sta[a.id], x0 - 11, y0);
      if (e.taunt && e.taunt.aid === a.id) drawNum(g, x0, y - (21 - rideTop(a)) * z - 6, '!', '#ff5a4a');
    });
  });
  // 뒤에 선 것부터 그린다
  herbDraw(draws, e);   // 빌드 72: 약초 군락지 · 피어나는 약초 (herb72.js)
  draws.sort((a, b) => a.y - b.y).forEach(d => d.f(w));
  if (floodOn(e)) floodFeet(w, t, team.filter(a => !a.down).map(a => pos['a' + a.id]).concat(foes.filter(f => !(MONS[f.id] && MONS[f.id].fly)).map(f => pos['f' + f.uid])).filter(Boolean), walking);   // 빌드 70: 물에 잠긴 발목 · 물결 (under70.js)
  if (dark > 0.25 && team.length && !bg.under) { const [px0, py0] = pos['a' + team[0].id], lx = px0 + 11 * dir, ly = py0 - 12; lights.push({ x: lx, y: ly, r: 70, c: '#f0c060', glow: 1, flick: 1 }); post.push(g => { R(g, lx - 1, ly - 1.5, 2.5, 3, '#f7d070'); R(g, lx - 0.5, ly - 0.5, 1, 1, '#ffffff'); }); }
  else if (bg.under && team.length) lights.push({ x: 80, y: 170, r: 96, c: '#f0c060' });
  if (waiting) post.push(g => { const k = Math.floor(t * 2) % 2; drawNum(g, 190, GY + BG_OY - 40 - k, '?', '#f0b43c'); });
}
// 걷는 동안 길 위의 자국이 다가온다
function roadMarks(w, t, dist, bg) {
  const c = bg.under ? 'rgba(0,0,0,0.22)' : 'rgba(40,24,10,0.18)';
  for (let i = 0; i < 9; i++) {
    const zz = 1.1 + ((i * 0.9 - dist * 0.045) % 8.1 + 8.1) % 8.1, X = ((i * 37) % 7 - 3) * 0.16, [x, y] = ap(X, 0, zz), s = 120 / zz / HI;
    R(w, Math.round((x / HI - s * 0.12) * 2) / 2, Math.round(y / HI * 2) / 2, Math.max(0.5, Math.round(s * 0.24 * 2) / 2), Math.max(0.5, Math.round(s * 0.04 * 2) / 2), c);
  }
}

/* 천막·모닥불·들것 (두 배 해상도) */
function drawTentHi(ctx) {
  const g = pxGrid(40, 26);
  pxPut(g, pxRows(`
...............vv.......................
..............QQQQ......................
.............QQQQQQ.....................
............QQQQQQQQ....................
...........QQQQKKQQQQC..................
..........QQQQKKKKQQQQCC................
.........QQQQKKKKKKQQQQCCC..............
........QQQQKKKKKKKKQQQQCCCc............
.......QQQQKKKKKKKKKKQQQQCCCCc..........
......QQQQKKKKKKKKKKKKQQQQCCCCCc........
.....QQQQKKKKKKKKKKKKKKQQQQCCCCCCc......
....QQQQKKKKKKKKKKKKKKKKQQQQCCCCCCCc....
...QQQQKKKKKKKKKKKKKKKKKKQQQQCCCCCCCCc..
..QQQQKKKKKKKKKKKKKKKKKKKKQQQQCCCCCCCCCc
.vccccccccccccccccccccccccccccccccccccv.
`), 0, 10);
  pxBlit(ctx, pxBake('tentHi', g, { Q: '#e0c88a', C: '#c8a868', c: '#8a6a3a', K: '#2a1d14', v: '#6b4a2e' }, 20, 25));
}
// 텐트 옆 등불
function lanternHi(g, x, y, t) {
  const gr = pxGrid(8, 14);
  pxPut(gr, pxRows(`
...vv...
..vKKv..
..KYYK..
..KYYK..
..KyyK..
..vKKv..
...vv...
...v....
...v....
...v....
..vvv...
`), 0, 0);
  const f = Math.floor(t * 6) % 2;
  g.save(); g.translate(x, y);
  pxBlit(g, pxBake('lanternHi' + f, gr, { v: '#5e3c22', K: '#3a2a1a', Y: f ? '#fff0a0' : '#f0c040', y: '#f08a2a' }, 4, 13));
  g.restore();
}
// 12-11 야영 모닥불 = 픽셀랩 그림(data-fire84.js · 일렁임 8장 · 0.1초씩) — 전투 캐릭터 도트의 70% 크기(그림 한 칸 = 논리 0.47칸) · 그림이 풀리기 전에는 예전 모닥불
const FIRE84 = { im: null, k: 0.47 };
if (typeof Image !== 'undefined' && typeof FIRE84_DATA !== 'undefined') { const im = new Image(); im.onload = () => { FIRE84.im = im; }; im.src = FIRE84_DATA.url; }
function fire84(g, x, y, t) {
  const D = typeof FIRE84_DATA !== 'undefined' ? FIRE84_DATA : null; if (!FIRE84.im || !D) { fireHi(g, x, y, t); return; }
  const i = Math.floor(t * 10) % D.n, k = FIRE84.k, sm = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false; g.drawImage(FIRE84.im, i * D.w, 0, D.w, D.h, x - D.ax * k, y - D.ay * k, D.w * k, D.h * k); g.imageSmoothingEnabled = sm;
}
function fireHi(g, x, y, t) {
  g.save(); g.translate(x, y);
  const gr = pxGrid(30, 10);
  pxPut(gr, pxRows(`
......SSS..........SSS........
.....SNNNS...vvv..SNNNS.......
..SSS.SSS.vvVVVVvv.SSS.SSS....
.SNNNS...vVVVVVVVVv...SNNNS...
..SSS.....vvvvvvvv.....SSS....
`), 0, 2);
  pxBlit(g, pxBake('fireBase', gr, { S: '#8a8490', N: '#a8a2b0', v: '#5e3c22', V: '#7a5232' }, 15, 8));
  g.restore();
  const f = Math.floor(t * 10) % 4;
  [[-3, 6, '#c0392b'], [-1.5, 10, '#f08a3c'], [0, 13, '#f7c04a'], [1.5, 9, '#f08a3c'], [3, 5, '#c0392b']].forEach(([dx, h, c], i) => {
    const hh = h + ((i + f) % 3) - 1;
    R(g, x + dx - 0.75, y - 1 - hh, 1.5, hh, c);
  });
  R(g, x - 1.5, y - 7, 3, 4, '#fff2c0');
  for (let i = 0; i < 6; i++) { const k = ((t * 0.9 + i * 0.37) % 1), sx = x + Math.sin(i * 7 + t * 3) * 4, sy = y - 12 - k * 28; if (k < 0.8) R(g, Math.round(sx * 2) / 2, Math.round(sy * 2) / 2, 1, 1, k < 0.4 ? '#f7e04a' : '#f08a3c'); }
}
function stretcherHi(g, a, t, moving) {
  const by = moving ? Math.round(Math.sin(t * 9) * 1) / 2 : 0;
  R(g, -20, -3 + by, 40, 1, '#6b4a2e'); R(g, -21, -3 + by, 1, 1, '#8a6a44'); R(g, 20, -3 + by, 1, 1, '#8a6a44');
  R(g, -15, -4 + by, 30, 1.5, '#d8cdb0'); R(g, -15, -2.5 + by, 30, 0.5, '#a89a7a');
  R(g, -13, -2 + by, 0.5, 2, '#5e3c22'); R(g, 13, -2 + by, 0.5, 2, '#5e3c22');
  g.save(); g.translate(0, -3 + by); drawAdv(g, a, t, { down: 1, z: ZS, side: 1 }); g.restore();
  R(g, -0.5, -22 + by, 2, 0.5, '#e0503f'); R(g, 0, -22.5 + by, 1, 2, '#e0503f');
}

/* ───────── 사건 → 효과와 전투 기록 ───────── */
// 표창: 네 장으로 돌며 날아간다 (빌드 39). 0°·22.5°·45°·67.5° 별 + 검은 테두리. 색 = 표창 단계 모습
const SHURI_C = [['#b9bfcb', '#636873'], ['#f0f9ff', '#ff5959'], ['#7af04a', '#30303a'], ['#b48cff', '#633cb3']];
const SHURI_TRAIL = true;   // 시안 B: 잔상
const SHURI_FR = [0, 22.5, 45, 67.5].map(th => {
  const pts = new Map(); pts.set('0,0', 1);
  for (let k = 0; k < 4; k++) { const a = (th + 90 * k) * Math.PI / 180; for (const r of [1, 2.2]) pts.set(Math.round(r * Math.cos(a)) + ',' + Math.round(-r * Math.sin(a)), 0); }
  const star = [...pts].map(([q, c]) => { const [x, y] = q.split(',').map(Number); return [x, y, c]; }), out = new Map();
  for (const [x, y] of star) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!pts.has(q)) out.set(q, [x + dx, y + dy]); }
  return { star, out: [...out.values()] };
});
const shuriLook = id => { const a = typeof advById === 'function' ? advById(id) : null, g = a && a.eq && a.eq.off; return g && GTYPES[g.base] && GTYPES[g.base].thrown ? offLook(g.t) : 0; };
const PROJ = { arrow: 0.18, magic: 0.24, fire: 0.26, ice: 0.22, bolt: 0.06, holy: 0.1, wind: 0.24, dark: 0.26, jump: 0.2, spell: 0.2, note: 0.24, pet: 0 };
const SKILL_CLS = { heal: 'heal', buff: 'buff', taunt: 'buff', mdmg: 'magic', dot: 'dot', shield: 'buff', regen: 'heal', revive: 'heal' };
const BUFF_C = { atk: '#ff8a4a', def: '#7ab8ff', eva: '#e8e2d0', spd: '#ffe08a', matk: '#c89aff', block: '#9aa0a8', counter: '#f0c070', rheal: '#8af08a', shield: '#8ad8ff', regen: '#8af08a', crit: '#ffd060', cdr: '#c0a0ff', guard: '#9ab0c8' };
const HIT_C = { melee: ['#ffffff', '#fff2a0'], jump: ['#fff2a0', '#ffffff'], pet: ['#f0c070', '#ffffff'], arrow: ['#e8e2d0', '#ffffff'], magic: ['#b48aff', '#ffffff'], spell: ['#8ab8ff', '#ffffff'], fire: ['#ff7a2a', '#ffe08a'], ice: ['#8ad8ff', '#ffffff'], bolt: ['#fff8a0', '#ffffff'], holy: ['#fff0b0', '#ffffff'], wind: ['#7ae0a0', '#c8ffd8'], dark: ['#7a3ad0', '#d8a8ff'], note: ['#f0d870', '#ffffff'] };
// 스킬 효과 (빌드 41): 돌진 잔상 · 온몸 기운 (그림을 스킬 색으로 겹쳐 그린다)
function skGhosts(g, a, mo, sk, x, y, z, dir, t) {
  const P = SK_PAL[sk.pal], one = (ox, oy, al) => { g.save(); g.globalAlpha = al; g.translate(x + ox, y + oy); g.scale(dir, 1); FLASH = P[2]; drawAdv(g, a, t, { hk: HK(), side: 1, z, mot: mo }); FLASH = null; g.restore(); };
  if (sk.dash && mo.f >= 4 && mo.f <= 6) for (let k = 1; k <= 3; k++) one(-k * 9 * dir, 0, 0.5 - k * 0.12);
  if (sk.charge === 'aura' && mo.first && mo.f >= 1 && mo.f <= 3 && Math.floor(t * 20) % 2) for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) one(ox, oy, 0.55);
}
/* 공격 동작 (빌드 40): 칼을 든 길드원는 여러 장 동작(pxs.js PXS_MOT). 기본 공격은 무작위 자세, 스킬은 스킬에 맞는 자세(MOT_SKILL).
   여러 번 치는 스킬은 동작을 잇는다: 앞 동작의 맞히는 장을 MOT_HOLD만큼 보이고 다음 동작은 셋째 장(MOT_CHAIN0)부터.
   적 쪽 효과·숫자·소리·번쩍임은 맞히는 장에 맞춰 늦춘다(motOn이 남은 시간을 돌려준다). 막으면 방패 막기, 치유·강화는 칼 치켜들기/방패 세우기 */
const MOT_BASIC = ['down', 'up', 'side', 'thrust'];
const MOT_SKILL = {
  bash: 'down', sweep: 'side', earthsplit: 'down', titanblow: 'down', kn_charge: 'thrust', dw_smash: 'down', shockwave: 'down', awk_warrior: 'down', awk2_warrior: 'down',
  ar_combo: ['down', 'up', 'side'], ar_finish: 'thrust',
  arena: ['down', 'up'], execute: ['down', 'up', 'down'], spinslash: 'side', glory: ['down', 'up', 'side'], finale: ['side', 'up', 'down', 'thrust'], colosseum: 'side',
  shieldbash: 'bash', lancecharge: 'thrust', holystrike: 'down', judgment: 'raise', divinity: 'raise',
  twinslash: ['down', 'up'], crossslash: 'down', blitz: ['thrust', 'side', 'up', 'down', 'thrust'], twinstorm: ['side', 'side'],
  bladewaltz: ['side', 'up', 'down'], swordrain: ['down', 'down'], thousandcut: ['down', 'up', 'side', 'thrust'],
  flameblade: 'down', frostblade: 'side', thunderblade: 'up', spellsword: 'thrust', starblade: 'down', dimension: 'side', swordsaint: 'down'
};
const MOT_HOLD = 0.08, MOT_CHAIN0 = 2, MOT_PAL = [['#ffffff', '#fff2a0', '#a8a090'], ['#fffbe0', '#ffd84a', '#c8a060']];   // 효과 색: 보통 · 치명타
const motToHit = q => (q.T || pxsMotT(q.mk)).slice(q.f0 || 0, pxsMotHit(q.mk)).reduce((s, v) => s + v, 0);
const motTA = (a, mk, sk) => hdMotT(a, mk, sk) || pxsMotT(mk);   // 이 길드원의 장마다 초 — 빌드 70: 전사 1차 리마스터(16장)는 동작을 길게 (hd70.js HDW_MOT)
const motT = (mk, hold, a, sk) => motTA(a, mk, sk).map((v, f) => v + (f === 2 ? hold || 0 : 0));   // 스킬: 셋째 장(모으기)을 hold초 더 붙잡는다
/* 무기 갈래마다 (빌드 42): 기본 공격 자세 · 그 갈래가 가진 동작 · 다른 갈래 동작을 이 갈래로 바꾸는 표(역할: 내려치기 cut · 올려치기 rise · 휩쓸기 sweep ·
   찌르기 stab · 난도질 flurry · 내려찍기 slam · 쏘기 shoot · 모아 쏘기 cast · 치켜들기 raise) */
const MOT_POOL = {
  sword: ['down', 'up', 'side', 'thrust'], dagger: ['down', 'up', 'side', 'thrust', 'hack'], heavy: ['down', 'up', 'side', 'smash'],
  pole: ['pthrust', 'pup', 'plow', 'pswing'], staff: ['spush', 'sjab', 'sswing'], bow: ['bshot', 'bshot', 'bshot', 'bdiag', 'bdiag', 'bswing'], lute: ['lstrum', 'lstrum', 'lstrum', 'lswing'],
  // 빌드 65 새 무기 (pxs-wpn65.js): 채찍 · 정글칼 · 트럼프 카드 · 완드 · 오브 · 네크로노미콘
  whip: ['wcrack', 'wcrack', 'wside', 'wflick'], machete: ['down', 'up', 'side', 'hack', 'mchop'], card: ['cflick', 'cflick', 'cflick', 'cfan'],
  wand: ['vflick', 'vflick', 'vflick', 'vswirl'], orb: ['opush', 'opush', 'opush', 'olift'], book: ['bkcast', 'bkcast', 'bkcast', 'bkshut']
};
const MOT_REPEAT = { bshot: 1, lstrum: 1 };   // 잇달아 나와도 되는 자세 (보통 쏘기·켜기)
const MOT_POOL_K = { staff: { melee: ['sjab', 'sswing'] }, heavy: { magic: ['spush', 'spushup'], spell: ['spush', 'spushup'] }, lute: { melee: ['lswing'] } };
const MOT_SWORDISH = ['down', 'up', 'side', 'thrust', 'hack', 'bash', 'block', 'raise', 'guard', 'salute', 'taunt', 'parry', 'ready', 'toss'];
const MOT_OWN = {
  sword: MOT_SWORDISH, dagger: MOT_SWORDISH, heavy: MOT_SWORDISH.filter(k => k !== 'thrust' && k !== 'hack').concat(['smash', 'spush', 'spushup']),
  pole: ['pthrust', 'pup', 'plow', 'pswing', 'pjump', 'pspin', 'praise'], staff: ['spush', 'sjab', 'spushup', 'sswing', 'scharge', 'sraise'],
  bow: ['bshot', 'bfull', 'bdiag', 'brapid', 'bswing', 'braise'], lute: ['lstrum', 'lraise', 'lswing'],
  whip: ['wcrack', 'wside', 'wflick', 'wtwirl', 'wraise'], machete: MOT_SWORDISH.concat(['mchop']), card: ['cflick', 'cfan', 'cshow'],
  wand: ['vflick', 'vswirl', 'vraise'], orb: ['opush', 'olift', 'ospin'], book: ['bkcast', 'bkraise', 'bkshut']
};
const MOT_ROLE = { down: 'cut', up: 'rise', side: 'sweep', thrust: 'stab', hack: 'flurry', smash: 'slam', bash: 'stab', block: 'raise', raise: 'raise', guard: 'raise', salute: 'raise', taunt: 'raise', parry: 'raise', ready: 'raise', toss: 'rise',
  pthrust: 'stab', pup: 'rise', plow: 'stab', pswing: 'cut', pjump: 'slam', pspin: 'sweep', praise: 'raise', spush: 'shoot', sjab: 'stab', spushup: 'rise', sswing: 'cut', scharge: 'cast', sraise: 'raise',
  bshot: 'shoot', bfull: 'cast', bdiag: 'rise', brapid: 'flurry', bswing: 'cut', braise: 'raise', lstrum: 'shoot', lraise: 'raise', lswing: 'cut',
  wcrack: 'cut', wside: 'sweep', wflick: 'rise', wtwirl: 'flurry', wraise: 'raise', mchop: 'slam', cflick: 'shoot', cfan: 'flurry', cshow: 'raise',
  vflick: 'shoot', vswirl: 'cast', vraise: 'raise', opush: 'shoot', olift: 'cast', ospin: 'raise', bkcast: 'shoot', bkraise: 'cast', bkshut: 'slam' };
const MOT_FAMR = {
  sword:  { cut: 'down', rise: 'up', sweep: 'side', stab: 'thrust', flurry: 'hack', slam: 'down', shoot: 'thrust', cast: 'raise', raise: 'raise' },
  dagger: { cut: 'down', rise: 'up', sweep: 'side', stab: 'thrust', flurry: 'hack', slam: 'down', shoot: 'thrust', cast: 'raise', raise: 'raise' },
  heavy:  { cut: 'down', rise: 'up', sweep: 'side', stab: 'down', flurry: 'down', slam: 'smash', shoot: 'spush', cast: 'spushup', raise: 'raise' },
  pole:   { cut: 'pswing', rise: 'pup', sweep: 'pspin', stab: 'pthrust', flurry: 'pthrust', slam: 'pjump', shoot: 'pthrust', cast: 'praise', raise: 'praise' },
  staff:  { cut: 'sswing', rise: 'spushup', sweep: 'sswing', stab: 'sjab', flurry: 'sjab', slam: 'sswing', shoot: 'spush', cast: 'scharge', raise: 'sraise' },
  bow:    { cut: 'bswing', rise: 'bdiag', sweep: 'bswing', stab: 'bshot', flurry: 'brapid', slam: 'bswing', shoot: 'bshot', cast: 'bfull', raise: 'braise' },
  lute:   { cut: 'lswing', rise: 'lswing', sweep: 'lswing', stab: 'lstrum', flurry: 'lstrum', slam: 'lswing', shoot: 'lstrum', cast: 'lraise', raise: 'lraise' },
  whip:    { cut: 'wcrack', rise: 'wflick', sweep: 'wside', stab: 'wcrack', flurry: 'wtwirl', slam: 'wcrack', shoot: 'wcrack', cast: 'wraise', raise: 'wraise' },
  machete: { cut: 'down', rise: 'up', sweep: 'side', stab: 'thrust', flurry: 'hack', slam: 'mchop', shoot: 'thrust', cast: 'raise', raise: 'raise' },
  card:    { cut: 'cflick', rise: 'cflick', sweep: 'cfan', stab: 'cflick', flurry: 'cfan', slam: 'cfan', shoot: 'cflick', cast: 'cshow', raise: 'cshow' },
  wand:    { cut: 'vflick', rise: 'vflick', sweep: 'vswirl', stab: 'vflick', flurry: 'vflick', slam: 'vswirl', shoot: 'vflick', cast: 'vswirl', raise: 'vraise' },
  orb:     { cut: 'opush', rise: 'olift', sweep: 'opush', stab: 'opush', flurry: 'opush', slam: 'olift', shoot: 'opush', cast: 'olift', raise: 'ospin' },
  book:    { cut: 'bkshut', rise: 'bkraise', sweep: 'bkshut', stab: 'bkcast', flurry: 'bkcast', slam: 'bkshut', shoot: 'bkcast', cast: 'bkraise', raise: 'bkraise' }
};
const MOT_THROW = { cflick: 1, cfan: 3 };
const CARD_FR = [['ZZ', 'ZT', 'ZZ'], ['.ZZ', 'ZTZ', 'ZZ.'], ['ZZZ', 'ZTZ'], ['ZZ.', 'ZTZ', '.ZZ']].map(rows => {   // 돌며 나는 카드 넉 장: 세움 · 사선 · 눕힘 · 사선 (흰 면 · 붉은 무늬 · 짙은 테)
  const px = [], own = new Set(), oy = Math.floor(rows.length / 2), ox = Math.floor(rows[0].length / 2);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { px.push([x - ox, y - oy, ch === 'T' ? '#d0302a' : '#f4f0e6']); own.add((x - ox) + ',' + (y - oy)); } }));
  const out = []; for (const [x, y] of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (x + dx) + ',' + (y + dy); if (!own.has(q)) { own.add(q); out.push([x + dx, y + dy]); } }
  return { px, out };
});   // 빌드 65: 카드를 던지는 동작 — 근접 기본 공격이라도 카드가 날아간다 (장 수)
// 이 길드원가 쓸 동작: 그 갈래에 있으면 그대로, 없으면 역할이 같은 동작
function motFam(a, mk) {
  const fam = pxsFam(a);
  if (MOT_OWN[fam].includes(mk)) return mk === 'bash' && !pxsMotShield(a) ? MOT_FAMR[fam].stab : mk;
  return MOT_FAMR[fam][MOT_ROLE[mk] || 'cut'];
}
function motPool(a, k) {
  const fam = pxsFam(a), byK = MOT_POOL_K[fam] && MOT_POOL_K[fam][k];
  let pool = byK || MOT_POOL[fam];
  if (pxsMotShield(a) && MOT_OWN[fam].includes('bash')) pool = pool.concat('bash');
  if (fam === 'sword' && (PXL[a.cls] || {}).twin) pool = pool.concat('hack');   // 쌍검은 난도질도
  return pool;
}
function motPick(a, sid, i, k) {
  const m = sid && ((SKFX[sid] && SKFX[sid].mot) || MOT_SKILL[sid]);
  if (m) return motFam(a, Array.isArray(m) ? m[i % m.length] : m);
  const pool = motPool(a, k), last = V.motLast[a.id];   // 같은 자세가 잇달아 나오지 않게
  const pick = pool.filter(q => q !== last || MOT_REPEAT[q]), mk = pick.length ? pick[Math.floor(Math.random() * pick.length)] : pool[0];
  V.motLast[a.id] = mk; return mk;
}
// 빌드 69 밤 기본 공격 실행 (core.js battle 'swing'): 쿨타임이 돌면 휘두르기 시작해 x.w초 뒤에 맞힌다 — 실행이 길면 맞히기 두 장 앞(모으는 장)을 붙잡고, 짧으면 앞 장들을 빨리.
// 뒤따르는 기본 공격 사건(hit b · 빗나감 fmiss)이 이 동작을 이어받는다(motOn). 스킬 동작 중이면 끊지 않는다
function motSwing(a, x, t) {
  if (!a || a.down || !pxsMotOK(a)) return;
  const m0 = V.mot['a' + a.id]; if (m0 && !m0.sw && motNow(a, t + 0.05)) return;
  const mk = motPick(a, null, 0, x.k), T0 = motTA(a, mk), hi = pxsMotHit(mk), h0 = T0.slice(0, hi).reduce((s, v) => s + v, 0), w = Math.max(0.05, x.w || 0), hold = Math.max(0, hi - 2);
  const T = w >= h0 ? T0.map((v, f) => (f === hold ? v + w - h0 : v)) : T0.map((v, f) => (f < hi ? v * w / h0 : v));
  V.mot['a' + a.id] = { t: -1, sid: '', n: {}, sw: t + w, q: [{ mk, t0: t, f0: 0, c: 0, sk: null, T }] };
}
// 사건 하나(hit·fmiss)에 동작을 붙이고 맞히는(쏘는) 때까지 남은 초를 돌려준다 (동작이 없으면 0)
function motOn(a, x, t) {
  if (!a || a.down || !pxsMotOK(a) || x.sid === 'shuri' || x.sid === 'bolt' || x.k === 'pet') return 0;
  const key = 'a' + a.id, sid = x.sid || (x.ctr ? 'ctr' : '');
  let m = V.mot[key];
  if (m && m.sw && (x.b || (x.type === 'fmiss' && !x.sk))) {   // 빌드 69 밤: 휘두르기 시작한 기본 공격을 이어받는다 (맞히는 장이 지금쯤) — 너무 늦게 오면(기절로 실행이 멈췄던 것) 새 동작
    if (t <= m.sw + 0.6) { m.t = t; m.sid = sid; m.n = {}; }
    m.sw = 0;
  }
  if (x.dot) { if (!m || m.t !== t || !m.dot) return 0; m.lastQ = m.q[0]; return m.q[0].t0 + motToHit(m.q[0]) - t; }   // 지속 피해: skill 사건이 건 동작에 맞춘다
  const sk = x.sid && SKFX[x.sid] && SKFX[x.sid].mot ? x.sid : null;
  if (!m || m.t !== t || m.sid !== sid) {
    const mk = motPick(a, x.sid, 0, x.k); let t0 = t, pre = null;
    if (m && !m.sw && hdWarOn(a)) {   // 빌드 70 리마스터 전사: 동작이 길어서(0.95초) 하던 공격이 맞히기도 전에 새 공격으로 바뀌면 눈에 띈다 — 맞히는 장 조금 뒤까지는 보여 주고 잇는다
      const q0 = motQ(m, t), keep = q0 && motNow(a, t, 1) ? q0.t0 + motToHit(q0) + HDW_KEEP : 0;
      if (keep > t) { t0 = keep; pre = [q0]; }
    }
    m = V.mot[key] = { t, sid, n: {}, pre, q: [{ mk, t0, f0: 0, c: x.c, sk, T: motT(mk, sk && SKFX[sk].hold, a, sk) }] };
  }
  const n = (m.n[x.d] = (m.n[x.d] || 0) + 1) - 1;
  while (m.q.length <= n) { const q = m.q[m.q.length - 1], mk = motPick(a, x.sid, m.q.length, x.k); m.q.push({ mk, t0: q.t0 + motToHit(q) + MOT_HOLD, f0: MOT_CHAIN0, c: x.c, sk, T: motTA(a, mk, sk) }); }
  if (x.c) m.q[n].c = 1;
  m.lastN = n + 1; m.lastQ = m.q[n];
  return Math.max(0.001, m.q[n].t0 + motToHit(m.q[n]) - t);   // 이어받은 기본 공격은 맞히는 장이 이미 지났을 수 있다 (0이면 동작 없는 것으로 본다)
}
// 공격이 아닌 동작 (막기·치켜들기·방패 세우기): 다른 동작 중이 아닐 때(휘두르던 무기를 끊지 않는다), 막기는 방패가 있을 때 · 갈래에 맞게 바꾼다
function motCast(a, mk, t, blk, sk, now) {   // now: 지금 (t가 나중이면 — 막기는 맞는 때에 맞춰 조금 뒤에 시작한다)
  if (!a || a.down || !pxsMotOK(a)) return;
  if (blk && !pxsMotShield(a)) return;
  const m0 = V.mot['a' + a.id], busy = motNow(a, t + 0.1, 1), hw = hdWarOn(a);
  let t0 = t;
  if (busy) {
    // 빌드 70 리마스터 전사: 공격 동작이 길어서(0.95초) 그대로면 막기가 자주 묻힌다 → 하던 공격이 이미 맞혔고 잇는 동작이 없으면, 거두는 장을 끊고 방패를 든다
    if (!(blk && now != null && hw && hdMotAtk(busy.mk, a))) return;
    const q = motQ(m0, t + 0.1), cut = q.t0 + motToHit(q) + HDW_KEEP;
    if (q !== m0.q[m0.q.length - 1] || m0.after || cut > t + HDW_BLOCK_PRE - 0.05) return;   // 맞는 때(t + HDW_BLOCK_PRE)까지 방패를 들 틈이 없으면 그만둔다
    t0 = Math.max(t, cut);
  }
  if (mk === 'guard' && !pxsMotShield(a)) mk = 'raise';
  mk = motFam(a, mk);
  const q = { mk, t0, f0: 0, sk: sk || null, T: motT(mk, sk && SKFX[sk] && SKFX[sk].hold, a, sk) };
  if (now != null && t0 > now && m0 && hw && motNow(a, now, 1)) { m0.after = q; return; }   // 리마스터 전사: 지금 하던 동작은 그때까지 보이고 그 뒤에 잇는다
  V.mot['a' + a.id] = { t, sid: '#' + mk, n: {}, q: [q] };
}
const motQ = (m, t) => { let q = null; if (m.pre) for (const s of m.pre) if (t >= s.t0) q = s; for (const s of m.q) if (t >= s.t0) q = s; if (m.after && t >= m.after.t0) q = m.after; return q; };   // 지금 하는 동작 칸 (pre: 맞힐 때까지 보여 줄 앞 동작 · after: 다 끝난 뒤에 이을 동작 — 리마스터 전사)
function motNow(a, t, peek) {   // peek: 보기만 (끝난 동작을 지우지 않는다 — 나중 때를 물을 때)
  const m = V.mot['a' + a.id]; if (!m) return null;
  const q = motQ(m, t);
  if (!q) return null;
  let e = t - q.t0; const T = q.T || pxsMotT(q.mk), q0 = m.q.includes(q) ? m.q[0] : q, last = m.after || m.q[m.q.length - 1];
  for (let f = q.f0; f < T.length; f++) { if (e < T[f]) return { mk: q.mk, f, p: e / T[f], c: q.c, sk: q.sk, e: t - q0.t0, hit: motToHit(q0), first: q === q0, T, f0: q.f0 }; e -= T[f]; }
  if (!peek && q === last) delete V.mot['a' + a.id];
  return null;
}
// 뛰는 높이 (뭉툭 칸, 위 −): 장 사이를 부드럽게
const motJy = mo => { const A = pxsMotFr(mo.mk, mo.f).jy || 0, B = mo.f < 7 ? pxsMotFr(mo.mk, mo.f + 1).jy || 0 : 0; return A + (B - A) * (mo.p || 0); };
// 맞히는(쏘는) 장의 무기 끝 → 화면 자리: 화살·마법·음표가 여기서 떠난다
function motTip(a, mk, q, z) {
  return rideDo(a, ro => {   // 탈것 (빌드 65): 탄 기수의 무기 끝
    const F = pxsMotFr(mk, pxsMotHit(mk)), wk = pxsWk(a), fam = PXS_FAMW[wk] || 'sword', A = pxsMAxis(F, wk);
    let X, Y;
    if (fam === 'bow') { X = A.o[0] + A.fwd[0] * 2.5; Y = A.o[1] + A.fwd[1] * 2.5; }
    else if (fam === 'lute' && F.la != null) { const lp = F.lp || [1, 3]; X = PXS_SH[0] + F.lean + lp[0] + 2; Y = PXS_SH[1] + F.cr + lp[1] - 1; }
    else { X = A.o[0] + A.u[0] * (A.L1 - 0.6); Y = A.o[1] + A.u[1] * (A.L1 - 0.6); }
    const dir = V.dir || 1, [ox, oy] = ro || [0, 0];
    return [q[0] + (2 * (X + F.dx) - 19 + 1 + ox) * z * dir, q[1] + (2 * Y - 47 + 1 + 2 * (F.jy || 0) + oy) * z];
  });
}
// 칼끝 자취·찌르기 번쩍임·방패 충격·막기 불꽃: 그림과 같은 칸(뭉툭 칸 = 2×2 논리 픽셀), 어둠 위에
function motFx(g, a, mo, x0, y, z, dir, t) {
  const sk = mo.sk && SKFX[mo.sk] && !SKFX[mo.sk].cast ? SKFX[mo.sk] : null;
  g.save(); g.translate(x0, y); g.scale(dir * z, z);
  rideDo(a, ro => {   // 탈것 (빌드 65): 탄 기수 자리로 옮겨 그린다
    if (ro) g.translate(ro[0], ro[1]);
    if (!(sk && skAdvFx(g, a, mo, sk, t || 0))) {
      const s = advMotSpr(a, mo.mk, mo.f), F = s.mfx, pal = MOT_PAL[mo.c ? 1 : 0];
      if (F) for (const L of [F.back, F.front]) for (const [X, Y, ci] of L) R(g, 2 * X - 19, 2 * Y - 47, 2, 2, pal[ci]);
    }
  });
  g.restore();
}
function events(e, pos, t, team, p) {
  const at = k => (pos[k] != null ? pos[k] : V.last[k]);
  const jx = () => { V.nj = ((V.nj || 0) + 1) % 5; return (V.nj - 2) * 5; }, jy = () => (V.nj % 2) * -5;   // 숫자가 겹치지 않게 조금씩 비킨다
  const foe = uid => e.foes.find(o => o.uid === uid);
  const fz = (f, y) => (f && f.giant ? giantZ(f) : zAt(y));
  const fmid = uid => { const f = foe(uid), q = at('f' + uid); return q ? [q[0], q[1] - (f ? Math.min(60, monH(f.id, f.sc) * fz(f, q[1])) : 12) * 0.5] : null; };
  const ftop = uid => { const f = foe(uid), q = at('f' + uid); return q ? [q[0], q[1] - (f ? Math.min(90, monH(f.id, f.sc) * fz(f, q[1])) : 16) - 4] : null; };
  const amid = id => { const q = at('a' + id); return q ? [q[0] + 4 * (V.dir || 1), q[1] - (12 + (q.ru || 0)) * zAt(q[1])] : null; };   // q.ru = 탈것에 탄 기수가 올라간 높이 (빌드 65)
  const atop = id => { const q = at('a' + id); return q ? [q[0], q[1] - (21 + (q.ru || 0)) * zAt(q[1]) - 6] : null; };
  const advOf = id => team.find(a => a.id === id);
  const mute = SFX_MUTE.on, sfxAt = (k, d) => (mute ? 0 : d > 0.02 ? setTimeout(() => sfx(k), d * 1000) : sfx(k));   // 빌드 69: 레이드 원정대 창의 다른 칸은 소리 없이
  for (let xi = 0; xi < e.ev.length; xi++) {
    const x = e.ev[xi];
    if (x.n <= V.lastN) continue;
    if (x.type === 'swing') { V.lastN = x.n; motSwing(advOf(x.s), x, t); continue; }   // 빌드 69 밤: 기본 공격 실행 시작 (동작만)
    if (x.type === 'clear') for (const k in V.mot) if (V.mot[k].sw) delete V.mot[k];   // 싸움이 끝나면 휘두르던 기본 공격은 거둔다
    if ((x.type === 'hit' || x.type === 'fmiss') && x.s && x.d != null && !x.dot) (V.tgt || (V.tgt = {}))['a' + x.s] = x.d;   // 넓은 맵: 근접이 붙을 적
    if ((x.type === 'hurt' || x.type === 'miss') && x.s != null && x.d != null && !x.dot) (V.ftgt || (V.ftgt = {}))['f' + x.s] = x.d;   // 11-29: 몬스터가 때리던 길드원 (걸어갈 쪽)
    const md = x.type === 'hit' || x.type === 'fmiss' ? motOn(advOf(x.s), x, t) : 0;   // 칼 동작: 맞히는 장까지 남은 시간
    const fd = (x.type === 'hurt' && !x.dot) || x.type === 'miss' || x.type === 'aoe' || (x.type === 'shield' && !x.on) ? fmotOn(e, x, t, e.ev[xi + 1], at) : 0;   // 몬스터 동작 (빌드 43): 맞는 때까지
    const hd = !fd && (x.type === 'hurt' || x.type === 'miss') && x.hn ? x.hn * FMOT_HN : 0;   // 빌드 69 몬스터 연타: 예전 그림 몬스터도 한 대씩 늦게 (새 그림은 fmotOn이)
    if (x.type === 'hit') { /* 소리는 맞는 때에 (아래 hit) */ }
    else if (x.type === 'hurt' && !x.dot) sfxAt('hurt', fd + hd);
    else if (x.type === 'heal' || x.type === 'pot' || x.type === 'fheal') sfx(x.type === 'pot' ? 'pot' : 'heal');
    else if (x.type === 'buff' || x.type === 'revive' || (x.type === 'shield' && x.on && !x.ms)) sfx('buff');   // 빌드 69: 마석 보호막(싸움 시작)은 소리 없이
    else if (x.type === 'kill') sfx('kill');
    else if (x.type === 'lvl' || x.type === 'petlvl') sfx('lvl');
    else if (x.type === 'down') sfx('down');
    else if (x.type === 'loot' || x.type === 'gear') sfx('loot');
    else if (x.type === 'miss' || x.type === 'fmiss') sfxAt('miss', x.type === 'miss' ? fd + hd : md);
    else if (x.type === 'mastery') sfx('mast');
    else if (x.type === 'spawn' && x.boss) sfx('boss');
    else if (x.type === 'arena') sfx(x.win ? 'win' : 'lose');
    else if (x.type === 'wave') sfx('buff');
    else if (x.type === 'sta' && x.side !== 'f') sfxAt('warn', Math.max(0, (V.fhit['a' + x.d] || 0) - t));
    V.lastN = x.n;
    logEvent(x, e, p);
    if (x.type === 'hit') {
      const fm = fmid(x.d), ft = ftop(x.d);
      if (!fm) { if (!x.dot && x.v) sfx(x.c ? 'crit' : HIT_SFX[x.k] === undefined ? 'hit' : HIT_SFX[x.k]); continue; }
      if (x.k === 'reflect') { const tr = Math.max(t, (V.fhit && V.fhit['a' + x.by]) || t) + 0.08; V.fx.push({ k: 'num', x: ft[0] + jx(), y: ft[1] + jy(), s: String(x.v), c: '#dcd0ff', t0: tr, d: 0.7 }); V.fx.push({ k: 'bubble', x: fm[0], y: fm[1], t0: tr, d: 0.4, c: '#efe8ff' }); continue; }   // 빌드 69 거울 마법의 오팔: 맞은 뒤에 되돌린 피해
      if (x.k === 'poison' || x.k === 'curse' || x.k === 'burn' || x.k === 'bleed') { const cc = x.k === 'curse' ? '#c89aff' : x.k === 'burn' ? '#ff8a2a' : x.k === 'bleed' ? '#ff4a4a' : '#9ae86a'; V.fx.push({ k: 'num', x: ft[0] + jx(), y: ft[1] + jy(), s: String(x.v), c: cc, t0: t, d: 0.7 }); V.fx.push({ k: 'bubble', x: fm[0], y: fm[1], t0: t, d: 0.5, c: cc }); continue; }
      const am = amid(x.s);
      if (!am) { if (!x.dot && x.v) sfxAt(x.c ? 'crit' : HIT_SFX[x.k] === undefined ? 'hit' : HIT_SFX[x.k], md); continue; }
      if (!md) V.atk['a' + x.s] = t;   // 칼 동작이 없으면 예전 두 장 공격
      const mq = md && V.mot['a' + x.s] ? V.mot['a' + x.s].lastQ : null;   // 이 사건의 동작 칸 (빌드 42: 쏘는 자리 · 도약)
      if (x.k === 'jump' && !(mq && pxsMotFr(mq.mk, 3).jy)) V.jump['a' + x.s] = t + Math.max(0, md - 0.2);   // 동작이 뛰지 않으면 예전처럼 뛴다
      // 스킬 효과 (빌드 41): 초승달·땅 금은 적마다 늦게 닿는다 · (빌드 42) 지속 피해 스킬은 skill 사건이 건 동작의 스킬
      const am0 = V.mot['a' + x.s], sid = x.sid || (x.dot && mq && am0 && am0.dot ? am0.sid : null), sk = sid ? SKFX[sid] : null, dirv = V.dir || 1;
      const thr = !!(mq && MOT_THROW[mq.mk] && !x.dot && !PROJ[x.k] && !(sk && sk.proj));   // 빌드 65: 카드 던지기 — 근접 기본 공격이라도 카드가 날아간다
      const aq0 = at('a' + x.s), src = mq && aq0 && (PROJ[x.k] || (sk && sk.proj) || thr) ? motTip(advOf(x.s), mq.mk, aq0, zAt(aq0[1])) : am;   // 화살·마법은 무기 끝에서
      let tw = 0, x0w = 0;
      if (sk && (sk.hit === 'wave' || sk.hit === 'quake')) { x0w = am[0] + (sk.hit === 'wave' ? 26 : 30) * dirv; tw = Math.abs(fm[0] - x0w) / (sk.hit === 'wave' ? SK_WAVE : SK_QUAKE); }
      const mel = mq && PXS_MOT_MELEE[mq.mk], arcK = mq && mq.mk === 'bdiag' ? 1.6 : 1, pre = (sk && SK_PRE[sk.hit]) || 0;
      const t1 = t + md + tw, delay = mel ? 0 : thr ? Math.max(pre, 0.17) : Math.max(pre, ((sk && sk.proj ? SK_PROJ_T[sk.proj] : PROJ[x.k]) || 0) * arcK), [c1, c2] = HIT_C[mel ? 'melee' : x.k] || HIT_C.melee;   // 사선 화살은 더 오래 난다 · 활·류트로 치면 바로
      if (!x.dot && x.v) sfxAt(x.c ? 'crit' : HIT_SFX[x.k] === undefined ? 'hit' : HIT_SFX[x.k], t1 + delay - t);
      const p81 = !x.dot && !x.pet ? fx81Of(advOf(x.s), sid, !sid && x.b) : null;   // 빌드 81: 고른 픽셀랩 스킬 효과 (fx81.js) — 있으면 예전 스킬 효과 · 투사체 대신
      if (p81) {
        const fq = at('f' + x.d), dl = p81.D.mode === 'fly' ? Math.max(delay, 0.28) : delay;
        if (p81.D.mode === 'self') { const once = V.skSeen[x.s] && V.skSeen[x.s].key === sid + ':' + t ? V.skSeen[x.s] : (V.skSeen[x.s] = { key: sid + ':' + t }); if (!once.p81) { once.p81 = 1; fx81Push(p81, x.s, t1 + dl, 0, null, null, null, dirv); } }
        else fx81Push(p81, x.s, t1 + dl, dl, src, fm, fq ? fq[1] : fm[1] + 10, dirv);
      } else if (sk) {
        const act = V.mot['a' + x.s], nth = act && act.sid === sid && act.lastN ? act.lastN : 1, last = nth >= ((SKILLS[sid] && SKILLS[sid].hits) || 1), fq = at('f' + x.d);
        V.fx.push({ k: 'skh', id: sid, x: fm[0], y: fm[1], fy: fq ? fq[1] : fm[1] + 10, h: fq ? Math.max(8, fq[1] - ft[1] - 4) : 20, t0: t1 + delay - pre, pre, d: 1.3 + pre, big: sk.lastBig ? (last ? sk.lastBig : 0) : sk.big || 0, last, dir: dirv, ax: am[0] });
        if (sk.proj && !mel) V.fx.push({ k: 'skp', id: sid, style: sk.proj, x0: src[0], y0: src[1], x1: fm[0], y1: fm[1], t0: t1, d: delay, arc: arcK > 1 ? 34 : sk.proj === 'flask' || sk.proj === 'junk' ? 16 : 0, dir: dirv, big: sk.big || 0 });
        const once = V.skSeen[x.s] && V.skSeen[x.s].key === sid + ':' + t ? V.skSeen[x.s] : (V.skSeen[x.s] = { key: sid + ':' + t });
        if (sk.hit === 'rain' && !once.r) { once.r = 1; for (let j = 0; j < 3; j++) V.fx.push({ k: 'skp', id: sid, style: 'arrow', x0: src[0], y0: src[1], x1: src[0] + (24 + j * 10) * dirv, y1: src[1] - 140, t0: t1 + j * 0.035, d: 0.2, dir: dirv }); }   // 화살비: 하늘로 쏘아 올린다
        if ((sk.hit === 'wave' || sk.hit === 'quake') && !once.w) {   // 한 번 쓸 때 한 번: 초승달 · 땅 금 (가장 먼 적까지)
          once.w = 1; const xs = e.foes.map(f => at('f' + f.uid)).filter(Boolean).map(q => q[0]), xe = xs.length ? (dirv > 0 ? Math.max(...xs) : Math.min(...xs)) + 10 * dirv : fm[0];
          if (sk.hit === 'wave') V.fx.push({ k: 'skw', id: x.sid, x0: x0w, y: fm[1], dir: dirv, t0: t + md, d: Math.abs(xe - x0w) / SK_WAVE + 0.3 });
          else V.fx.push({ k: 'skq', id: x.sid, x0: x0w, xe, gy: fq ? fq[1] : fm[1] + 10, dir: dirv, t0: t + md, d: Math.abs(xe - x0w) / SK_QUAKE + 1.2 });
        }
        if (sk.shake && last && !once.s) { once.s = 1; V.fx.push({ k: 'shk', id: sid, n: sk.shake, t0: t1 + delay, d: 0.1 }); }
      }
      const P = { x0: src[0], y0: src[1], x1: fm[0], y1: fm[1], t0: t1, d: delay, arc: arcK > 1 ? 34 : undefined };
      if (mq && PXS_MOT_SUB[mq.mk] && !x.dot) {   // 난도질: 베는 장마다 적에게 작은 불꽃
        const T = mq.T || pxsMotT(mq.mk); let tt = mq.t0;
        for (let f = mq.f0 || 0; f < T.length; f++) { if (PXS_MOT_SUB[mq.mk].includes(f) && f !== pxsMotHit(mq.mk)) V.fx.push({ k: 'burst', x: fm[0] + (f % 2 ? 4 : -3), y: fm[1] + (f % 3) * 3 - 3, t0: tt + T[f] * 0.5, d: 0.16, c: c1, c2 }); tt += T[f]; }
      }
      if (p81 || (sk && !sk.keep)) { /* 스킬 효과가 투사체·베기·터짐을 대신한다 */ }
      else if (mel) { /* 활·류트로 친다: 투사체 없음 */ }
      else if (thr) for (let j = 0; j < MOT_THROW[mq.mk]; j++) V.fx.push(Object.assign({ k: 'card', fr0: j }, P, { y1: P.y1 + (j - (MOT_THROW[mq.mk] - 1) / 2) * 5, t0: P.t0 + j * 0.03 }));   // 카드 (부채는 세 장)
      else if (x.sid === 'shuri') V.fx.push(Object.assign({ k: 'shuri', c: x.el && ELEMS[x.el] ? [ELEMS[x.el].c, SHURI_C[shuriLook(x.s)][1]] : SHURI_C[shuriLook(x.s)] }, P));   // 속성 특별 암기는 그 속성 색 (빌드 65)
      else if (x.k === 'arrow') V.fx.push(Object.assign({ k: 'arrow', c: x.dot ? '#7ad83c' : x.el && ELEMS[x.el] ? ELEMS[x.el].c : c1 }, P));   // 속성 화살은 그 색
      else if (x.k === 'magic' || x.k === 'spell' || x.k === 'note') V.fx.push(Object.assign({ k: 'orb', c: c1, c2, ring: 1, size: 2 }, P));
      else if (x.k === 'fire') V.fx.push(Object.assign({ k: 'orb', c: c1, c2, trail: 1, size: 3 }, P));
      else if (x.k === 'dark') V.fx.push(Object.assign({ k: 'orb', c: c1, c2, ring: 1, size: 3 }, P));
      else if (x.k === 'ice') V.fx.push(Object.assign({ k: 'shard', c: c1, c2 }, P));
      else if (x.k === 'wind') V.fx.push(Object.assign({ k: 'gust', c: c1, c2 }, P));
      else if (x.k === 'bolt') V.fx.push({ k: 'bolt', x: fm[0], y: fm[1] + 8, t0: t1, d: 0.22 });
      else if (x.k === 'holy') V.fx.push({ k: 'pillar', x: fm[0], y: fm[1] + 10, t0: t1, d: 0.45, c: c1, c2 });
      if (!sk && !thr && (x.k === 'melee' || x.k === 'jump' || x.k === 'pet' || mel)) V.fx.push({ k: 'slash', x: fm[0], y: fm[1], t0: t1 + delay, d: 0.22, c: x.c ? '#fff2a0' : '#ffffff', big: x.c || x.k === 'jump', dir: V.dir || 1 });
      if (!sk) V.fx.push({ k: 'burst', x: fm[0], y: fm[1], t0: t1 + delay, d: x.c ? 0.4 : 0.28, c: c1, c2, big: x.c });
      V.flash['f' + x.d] = t1 + delay + 0.09; V.flash0['f' + x.d] = t1 + delay;
      if (x.dot) V.fx.push({ k: 'spark', x: fm[0], y: fm[1], t0: t1 + delay, d: 0.5, c: '#7ad83c' });
      else if (x.imm) V.fx.push({ k: 'num', x: ft[0] + jx(), y: ft[1] + jy(), s: '면역', c: '#a9b0bd', t0: t1 + delay, d: 0.8 });
      else V.fx.push({ k: 'num', x: ft[0] + jx(), y: ft[1] + jy(), s: String(x.v), c: x.c ? '#f7e04a' : x.wk ? '#ffa04a' : x.res ? '#9ab4d0' : '#ffffff', t0: t1 + delay, d: x.c ? 0.9 : 0.7, big: x.c || x.wk });
      if (x.wk && !x.c) V.fx.push({ k: 'num', x: ft[0], y: ft[1] - 8, s: '약점', c: '#ffa04a', t0: t1 + delay, d: 0.7 });
      if (x.c) V.fx.push({ k: 'num', x: ft[0], y: ft[1] - 8, s: 'CRITICAL', c: '#ffb43c', t0: t1 + delay, d: 0.8 });
    } else if (x.type === 'fmiss') {
      const ft = ftop(x.d);
      if (!md) V.atk['a' + x.s] = t;
      if (ft) V.fx.push({ k: 'num', x: ft[0] + 2, y: ft[1] - 4, s: 'MISS', c: '#a9b0bd', t0: t + md, d: 0.6 });
    } else if (x.type === 'hurt' && x.dot) {
      const aq = at('a' + x.d);
      if (aq) { V.fx.push({ k: 'num', x: aq[0] + jx(), y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 6, s: String(x.v), c: STATUS[x.k] ? STATUS[x.k].c : '#ff6a5a', t0: t, d: 0.7 }); V.fx.push({ k: 'bubble', x: aq[0], y: aq[1] - 10, t0: t, d: 0.5, c: STATUS[x.k] ? STATUS[x.k].c : '#ff6a5a' }); }
    } else if (x.type === 'sta') {
      const q = at((x.side === 'f' ? 'f' : 'a') + x.d), St = STATUS[x.k], dl = x.side !== 'f' ? Math.max(0, (V.fhit['a' + x.d] || 0) - t) : 0;
      if (q && St && x.res) callout(q[0], q[1] - (21 + (q.ru || 0)) * zAt(q[1]) - 10, '저항', 'dot');   // 빌드 69 우두머리 행동 방해 저항
      else if (q && St) { const cy = q[1] - (21 + (q.ru || 0)) * zAt(q[1]) - 10; if (dl > 0.02) setTimeout(() => callout(q[0], cy, St.name + '!', 'dot'), dl * 1000); else callout(q[0], cy, St.name + '!', 'dot'); V.fx.push({ k: 'buff', x: q[0], y: q[1], t0: t + dl, d: 0.6, c: St.c }); }
    } else if (x.type === 'cure') {
      const aq = at('a' + x.d);
      if (aq) V.fx.push({ k: 'heal', x: aq[0], y: aq[1], t0: t, d: 0.6, c: '#c8f0ff' });
    } else if (x.type === 'hurt') {
      const am = amid(x.d), aq = at('a' + x.d);
      if (!am) continue;
      const T1 = t + fd + hd;   // 맞는 때 (언데드는 동작이 닿는 때 · 그 밖은 바로 — 연타는 한 대씩 늦게)
      if (!fd && !hd) V.lunge['f' + x.s] = t + 0.14;
      else if (hd) V.lunge['f' + x.s] = T1 + 0.1;
      if (x.blk) { V.fx.push({ k: 'num', x: aq[0] + 2, y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 12, s: 'BLOCK', c: '#c8d8ff', t0: T1, d: 0.6 }); { const ba = advOf(x.d); motCast(ba, 'block', T1 - (hdWarOn(ba) ? HDW_BLOCK_PRE : 0.1), 1, null, t); } }   // 리마스터 전사는 방패를 올리는 장이 길어 더 일찍 시작한다
      V.flash['a' + x.d] = T1 + 0.1; V.flash0['a' + x.d] = T1; V.fhit['a' + x.d] = T1;
      const fm = fmid(x.s);
      if (fd) fmotHitFx(e, x, t, fd, am, aq, at);   // 언데드: 갈래 효과 (투사체 · 맞히기)
      else {
        if (fm && x.k === 'magic') V.fx.push({ k: 'orb', x0: fm[0], y0: fm[1], x1: am[0], y1: am[1], t0: t - 0.12, d: 0.14, c: '#d86aff', c2: '#ffffff', size: 2 });
        V.fx.push({ k: 'slash', x: am[0] + (x.hn ? 3 * (x.hn % 2 ? 1 : -1) : 0), y: am[1] + (x.hn || 0) * 2, t0: T1, d: 0.18, c: '#ff8a7a', dir: -(V.dir || 1) });
        V.fx.push({ k: 'burst', x: am[0], y: am[1], t0: T1, d: 0.25, c: '#ff6a5a', c2: '#ffd0c0' });
      }
      V.fx.push({ k: 'num', x: aq[0] + (x.hn ? (x.hn % 2 ? 5 : -5) : 0), y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 6 - (x.hn || 0) * 4, s: String(x.v), c: x.c ? '#ff9a3a' : '#ff6a5a', t0: T1, d: 0.7 });
    } else if (x.type === 'miss') {
      const aq = at('a' + x.d);
      if (!fd && !hd) V.lunge['f' + x.s] = t + 0.14;
      if (aq) V.fx.push({ k: 'num', x: aq[0] + 2, y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 12 - (x.hn || 0) * 4, s: x.df ? '튕김' : 'MISS', c: x.df ? '#ffe08a' : '#cfe8ff', t0: t + fd + hd, d: 0.6 });   // df = 튕겨내기(닌자)
    } else if (x.type === 'aoe') {
      const q = at('f' + x.s);
      if (fd) fmotAoe(e, x, t, fd, team, at);   // 언데드 광역기: 박쥐 떼 · 죽음의 파동 · 죽음의 회전 · 암흑 강타
      else { V.lunge['f' + x.s] = t + 0.25; V.shake = Math.max(V.shake, 3); V.fx.push({ k: 'wave', x: q ? q[0] : 170, y: 190, t0: t, d: 0.4 }); }
    } else if (x.type === 'heal' || x.type === 'pot' || x.type === 'mana') {
      const aq = at('a' + x.d);
      if (!aq) continue;
      const blue = x.type === 'mana';
      V.fx.push({ k: 'num', x: aq[0], y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 6, s: '+' + x.v, c: blue ? '#7ab8ff' : '#7bd36a', t0: t, d: 0.8 });
      V.fx.push({ k: 'heal', x: aq[0], y: aq[1], t0: t, d: 0.7, c: x.type === 'pot' ? '#ff7a8a' : blue ? '#8ac8ff' : '#8af08a' });
    } else if (x.type === 'skill') {
      const aq = at('a' + x.s), s = SKILLS[x.id], sk = SKFX[x.id], ma = advOf(x.s), mot = ma && pxsMotOK(ma), cast = s && !['dmg', 'mdmg', 'dot'].includes(s.kind);
      if (aq && s) { callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, s.name, SKILL_CLS[s.kind] || ''); if (!sk || (!sk.cast && !mot)) V.fx.push({ k: 'cast', x: aq[0], y: aq[1], t0: t, d: 0.35, c: s.kind === 'heal' || s.kind === 'regen' ? '#8af08a' : s.kind === 'mdmg' ? '#b48aff' : '#fff2a0' }); }
      if (cast && mot) motCast(ma, sk && sk.mot ? sk.mot : (s.kind === 'buff' && ['def', 'block', 'guard'].includes(s.stat)) || s.kind === 'shield' ? 'guard' : 'raise', t, 0, sk ? x.id : null);
      else if (s && s.kind === 'dot' && mot && !x.pet) { const mk = motPick(ma, x.id, 0, s.fx || (s.magic ? 'magic' : 'melee')), sk2 = sk && sk.mot ? x.id : null; V.mot['a' + ma.id] = { t, sid: x.id, dot: 1, n: {}, q: [{ mk, t0: t, f0: 0, sk: sk2, T: motT(mk, sk2 && sk.hold, ma) }] }; }   // 지속 피해 스킬도 동작 (빌드 42)
      else if (s && !mot && (s.kind === 'mdmg' || s.kind === 'heal' || s.kind === 'regen')) V.atk['a' + x.s] = t;
      const c81 = cast && aq ? fx81Of(ma, x.id) : null;   // 빌드 81: 강화 · 치유 · 보호막의 픽셀랩 효과 (쓴 사람 자리)
      if (cast && aq && hud82Of(ma, x.id)) hud82Push(x.id, x.s, t + 0.2);   // 빌드 82: 버프 스킬 머리 위 아이콘
      const wr82 = cast && aq && typeof WRAP82 !== 'undefined' && WRAP82[x.id];   // 빌드 82: 몸 감싸는 빛 (파티 강화면 동료도)
      if (wr82) { wrap82Push(x.id, x.s, t + 0.15); if (s.tgt === 'party') team.forEach(m => { if (!m.down && m.id !== x.s) wrap82Push(x.id, m.id, t + 0.3); }); }
      if (c81 && c81.D.mode === 'self') fx81Push(c81, x.s, t + 0.35, 0, null, null, null, V.dir || 1);
      else if (cast && sk && sk.cast && aq && !wr82) V.fx.push({ k: 'skc', id: x.id, x: aq[0], y: aq[1], z: zAt(aq[1]), dir: V.dir || 1, t0: t, d: 1.6, tg: sk.party ? team.filter(m => !m.down && m.id !== x.s).map(m => at('a' + m.id)).filter(Boolean).map(q => [q[0], q[1], zAt(q[1])]) : [] });
    } else if (x.type === 'buff') {
      const s = SKILLS[x.id], col = x.pet ? BUFF_C[x.pet === 'song' ? 'atk' : 'def'] : s && s.kind === 'taunt' ? '#ff5a4a' : BUFF_C[s && s.stat] || '#e8e2d0';
      if (x.pet) { const pq = at('a' + x.s); if (pq) callout(pq[0], pq[1] - 18, PET_ACT_NAME[x.pet] + '!', 'buff'); }
      const list = x.party ? team.map(a => a.id) : [x.s];
      list.forEach(id => { const aq = at('a' + id); if (aq) V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t, d: 0.7, c: col }); });
    } else if (x.type === 'shield') {   // 보호막이 생기거나 깎일 때: 하늘색 테
      const aq = at('a' + x.d); if (aq) V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t + fd, d: x.on ? 0.7 : 0.35, c: '#8ad8ff' });
      if (!x.on) V.fhit['a' + x.d] = t + fd;   // 빌드 69: 보호막이 다 막은 한 방도 맞는 때 (오팔 반사 숫자가 그때 뜬다)
    } else if (x.type === 'cover') {    // 엄호: 탱커 위에 방패 글자
      const aq = at('a' + x.s); if (aq) callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, '엄호!', 'buff');
    } else if (x.type === 'combo') {    // 연계: 중첩 수
      const aq = at('a' + x.s); if (aq && (x.c === 3 || x.c === COMBO_MAX)) callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, x.c === COMBO_MAX ? '연계 MAX' : `연계 ${x.c}`, '');
    } else if (x.type === 'noammo') {   // 화살이 떨어진 궁수
      const aq = at('a' + x.s); if (aq) callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, x.k === 'shuri' ? '암기 없음!' : x.k === 'bolt' ? '볼트 없음!' : '화살 없음!', 'noammo');
    } else if (x.type === 'jackpot') {  // 대박
      const aq = at('a' + x.s); if (aq) callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, '대박!', 'buff');
    } else if (x.type === 'revive') {   // 부활: 금빛 테
      const aq = at('a' + x.d); if (aq) { V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t, d: 1.0, c: '#ffe08a' }); callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, '부활!', 'buff'); }
    } else if (x.type === 'kill') {
      const q = at('f' + x.d);
      if (q) V.ghosts.push({ id: pxuDead(x.id, x.d), adv: x.adv || null, x: q[0], y: q[1], t0: t, sc: x.sc || 0, face: -(V.dir || 1), z: zAt(q[1]) });   // 쓰러질 때도 그 적의 모습 그대로 (빌드 46: 모습 넷 · 찢어진 망토)
    } else if (x.type === 'loot' || x.type === 'gear') {
      const gh = V.ghosts[V.ghosts.length - 1], q = gh ? [gh.x, gh.y] : [160, 180];
      V.fx.push({ k: 'icon', id: x.type === 'gear' ? gearKeyIcon('g:' + x.base + ':' + x.t) : x.id, x: q[0] + (x.type === 'gear' ? 6 : 0), y: q[1] - 10, t0: t + 0.3, d: x.type === 'gear' ? 1.4 : 0.9 });
    } else if (x.type === 'down') {
      const aq = at('a' + x.d), dl = Math.max(0, (V.fhit['a' + x.d] || 0) - t);   // 몬스터 동작이 닿는 때에 쓰러진다 (빌드 43)
      if (aq) { V.fall['a' + x.d] = t + dl; V.fx.push({ k: 'num', x: aq[0], y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 12, s: 'DOWN', c: '#ff6a5a', t0: t + dl, d: 1.4 }); V.fx.push({ k: 'burst', x: aq[0], y: aq[1] - 10, t0: t + dl, d: 0.4, c: '#ff6a5a', c2: '#ffffff', big: 1 }); }
      if (dl > 0.02) V.fx.push({ k: 'shk', id: 'bash', n: 4, t0: t + dl, d: 0.1 }); else V.shake = 4;
    } else if (x.type === 'lvl') {
      const aq = at('a' + x.d);
      if (aq) { V.fx.push({ k: 'levelup', x: aq[0], y: aq[1], t0: t, d: 1.4 }); V.fx.push({ k: 'num', x: aq[0], y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 14, s: 'LEVEL UP', c: '#ffd84a', t0: t + 0.1, d: 1.3, big: 1 }); }
    } else if (x.type === 'petlvl') {
      const aq = at('aP' + x.pet);
      if (aq) V.fx.push({ k: 'num', x: aq[0], y: aq[1] - 16, s: 'LEVEL UP', c: '#ffd84a', t0: t + 0.1, d: 1.1 });
    } else if (x.type === 'fskill') {   // 몬스터 스킬 이름 띠 (빌드 63)
      const ft = ftop(x.s), fq = at('f' + x.s);
      if (ft) callout(ft[0], ft[1] - 2, x.name, 'msk');
      if (fq && !['hit', 'drain', 'all'].includes(x.kind)) V.fx.push({ k: 'cast', x: fq[0], y: fq[1], t0: t, d: 0.4, c: x.kind === 'heal' ? '#8af08a' : '#ff9a6a' });
    } else if (x.type === 'fdispel') {   // 빌드 69 몬스터 「강화 지우기」
      team.filter(m => !m.down).forEach(m => { const q = at('a' + m.id); if (q) V.fx.push({ k: 'buff', x: q[0], y: q[1], t0: t + 0.2, d: 0.6, c: '#8a8ab8' }); });
      const ft = ftop(x.s); if (ft) callout(ft[0], ft[1] - 14, '강화 지움!', 'dot');
    } else if (x.type === 'ftaunt') {    // 빌드 69 몬스터 「도발」
      const fq = at('f' + x.s), ft = ftop(x.s); if (fq) V.fx.push({ k: 'buff', x: fq[0], y: fq[1], t0: t, d: 0.8, c: '#ff5a4a' }); if (ft) V.fx.push({ k: 'num', x: ft[0], y: ft[1] - 10, s: '!', c: '#ff5a4a', t0: t, d: 1.2, big: 1 });
    } else if (x.type === 'mpburn') {    // 빌드 69 몬스터 「마나 태우기」
      const aq = at('a' + x.d); if (aq) V.fx.push({ k: 'num', x: aq[0] - 6, y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 14, s: '-' + x.v + ' MP', c: '#7ab8ff', t0: t + 0.1, d: 0.8 });
    } else if (x.type === 'fbuff') {
      const fq = at('f' + x.d); if (fq) V.fx.push({ k: 'buff', x: fq[0], y: fq[1], t0: t, d: 0.7, c: BUFF_C[x.stat] || '#ff9a6a' });
      { const ff = e.foes && e.foes.find(o => o.uid === x.d), mk = ff && 'i_' + ff.id + '_curl'; if (ff && HD_MOT[mk] && fmotOK(ff)) V.fmot['f' + ff.uid] = { mk, cat: 'skl', t0: t, T: pxuMotT(ff.id, mk), hit: 0, fl: 0, from: 'fbuff' }; }   // 11-28: 몸을 마는 강화 동작(광맥 콩벌레)
    } else if (x.type === 'fphase') {   // 우두머리 단계: 분노 · 마지막 발악
      const ft = ftop(x.s); callout(ft ? ft[0] : 170, 120, `${V.fname[x.s] || '우두머리'} ${x.pat ? `패턴 「${x.pn || ''}」!` : x.k === 2 ? '마지막 발악!' : x.k === 0 ? (x.n ? '졸개를 불렀다!' : '버티기!') : '분노!'}`, 'boss'); V.shake = Math.max(V.shake, x.k === 2 ? 6 : x.k === 0 ? 3 : 4);   // 빌드 70: 패턴 이름 (길드장)
      const fq = at('f' + x.s); if (fq) V.fx.push({ k: 'buff', x: fq[0], y: fq[1], t0: t, d: 1.0, c: x.k === 2 ? '#ff3a2a' : x.k === 0 ? '#8ac8ff' : '#ff9a3a' });
    } else if (x.type === 'ffear') {
      const ft = ftop(x.s); if (ft) callout(ft[0], ft[1] - 2, x.c ? '멍하니' : '겁먹음', 'dot');
    } else if (x.type === 'fhit') {     // 홀린 몬스터가 같은 편을 친다
      const fm = fmid(x.d), ft = ftop(x.d);
      if (fm) { V.fx.push({ k: 'slash', x: fm[0], y: fm[1], t0: t + 0.1, d: 0.2, c: '#ff8ad0', dir: 1 }); V.fx.push({ k: 'num', x: ft[0] + jx(), y: ft[1] + jy(), s: String(x.v), c: '#ffb0e0', t0: t + 0.1, d: 0.7 }); V.flash['f' + x.d] = t + 0.19; V.flash0['f' + x.d] = t + 0.1; }
      V.lunge['f' + x.s] = t + 0.14;
    } else if (x.type === 'ahit') {     // 홀린 길드원가 같은 편을 친다
      const am = amid(x.d), aq = at('a' + x.d);
      if (am && aq) { V.fx.push({ k: 'slash', x: am[0], y: am[1], t0: t + 0.1, d: 0.2, c: '#ff8ad0', dir: -(V.dir || 1) }); V.fx.push({ k: 'num', x: aq[0], y: aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 6, s: String(x.v), c: '#ffb0e0', t0: t + 0.1, d: 0.7 }); }
      V.atk['a' + x.s] = t;
    } else if (x.type === 'stoff') {    // 수면에서 깸 · 빙결이 깨짐 · 매혹 · 혼란이 풀림
      const q = x.side === 'f' ? ftop(x.d) : atop(x.d);
      if (q) callout(q[0], q[1] - 4, x.k === 'sleep' ? '깨어남' : x.k === 'freeze' ? '얼음이 깨졌다!' : '정신이 듦', x.k === 'freeze' ? 'buff' : 'dot');
    } else if (x.type === 'subst') {    // 쓰러질 한 방을 한 번 피한다
      const aq = at('a' + x.d); if (aq) { V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t, d: 0.8, c: '#c8b48a' }); callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, '바꿔치기!', 'buff'); }
    } else if (x.type === 'endure') {   // 빌드 69 불멸의 호박: 쓰러질 한 방을 HP 1로
      const aq = at('a' + x.d), t2 = Math.max(t, (V.fhit && V.fhit['a' + x.d]) || t);
      if (aq) { V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t2, d: 0.9, c: '#ffc24a' }); callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 4, '버텼다!', 'buff'); }
    } else if (x.type === 'fheal') {
      const fq = at('f' + x.d);
      if (fq) { V.fx.push({ k: 'heal', x: fq[0], y: fq[1], t0: t, d: 0.7, c: '#8af08a' }); V.fx.push({ k: 'num', x: fq[0], y: fq[1] - 24, s: '+' + x.v, c: '#8af08a', t0: t, d: 0.8 }); }
    } else if (x.type === 'arena') {
      V.fx.push({ k: 'num', x: AW / 2, y: 96, s: x.win ? 'VICTORY' : 'DEFEAT', c: x.win ? '#ffd84a' : '#ff6a5a', t0: t + 0.2, d: 2.2, big: 1 });
      callout(AW / 2, 120, x.win ? '승리! 관중이 환호한다' : '패배… 들것에 실려 나간다', 'boss');
      if (x.win) V.shake = 3;
    } else if (x.type === 'mastery') {
      const aq = at('a' + x.s), s = SKILLS[x.id];
      if (aq && s) { callout(aq[0], aq[1] - (21 + (aq.ru || 0)) * zAt(aq[1]) - 14, `${s.name} 숙련 ${x.lv}`, 'mast'); V.fx.push({ k: 'buff', x: aq[0], y: aq[1], t0: t + 0.2, d: 0.8, c: '#8af0c0' }); }
    } else if (x.type === 'spawn' && (x.boss || x.amb)) {
      V.shake = x.boss ? 6 : 4;
      if (x.name) callout(170, 120, x.name, 'boss');
      if (x.rare) callout(170, 104, '희귀종 출현!', 'rare');
    } else if (x.type === 'spawn' && x.rare) { callout(170, 120, '희귀종 출현!', 'rare'); sfx('buff'); }
    else if (x.type === 'chest') { V.fx.push({ k: 'num', x: AW / 2, y: 96, s: 'TREASURE', c: '#ffd84a', t0: t + 0.1, d: 1.6, big: 1 }); callout(AW / 2, 120, '보물 상자를 열었다', 'boss'); }
    else if (x.type === 'enter') V.shake = 3;
  }
}

/* 효과 그리기: 투사체 → 명중 → 숫자 */
function fx(g, t) {
  V.fx = V.fx.filter(f => t - f.t0 < f.d);
  const P = (x, y, w, h, c) => R(g, Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h, c);
  const ring = (x, y, r, c, th = 1) => { const n = Math.max(8, Math.round(r * 2)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.45, th, th, c); } };
  for (const f of V.fx) {
    const k = (t - f.t0) / f.d;
    if (k < 0) continue;
    if (f.k === 'px81') { fx81Draw(g, f, t); continue; }
    if (f.k === 'hud82') { hud82Draw(g, f, t); continue; }   // 빌드 82: 버프 머리 위 아이콘   // 빌드 81: 픽셀랩 스킬 효과
    if (f.k === 'skh' || f.k === 'skw' || f.k === 'skq' || f.k === 'skc' || f.k === 'shk' || f.k === 'skp') { skDraw(g, f, t); continue; }   // 스킬 효과 (빌드 41) · 투사체 (빌드 43에서 바로잡음)
    if (f.k === 'ubat' || f.k === 'unova' || f.k === 'uspin' || f.k === 'urat' || f.k === 'ustorm' || f.k === 'ublizz' || f.k === 'usand' || f.k === 'ublade' || f.k === 'uflood' || f.k === 'ucoil' || f.k === 'umiasma' || f.k === 'urock' || f.k === 'ufire' || f.k === 'umeteor' || f.k === 'upillar' || f.k === 'ufang' || f.k === 'ulash' || f.k === 'utwist' || f.k === 'ufeath' || f.k === 'uzap' || f.k === 'uchain' || f.k === 'ugas') { fmotDraw(g, f, t); continue; }   // 몬스터 광역기 (빌드 43·44 · 48 번개 폭풍 · 49 눈보라 · 50 모래 해일 · 57 화산탄 비 · 불기둥 · 58 땅속 독니 · 가시 덩굴 채찍 · 59 회오리바람 · 깃털 폭풍 · 60 뇌전 숨결 · 번개 사슬)
    const L = f.x1 != null ? Math.hypot(f.x1 - f.x0, f.y1 - f.y0) || 1 : 1, AH = f.arc != null ? f.arc : f.k === 'arrow' ? 10 : 4;   // 포물선 높이 (사선으로 쏜 화살은 높이)
    let ux = f.x1 != null ? (f.x1 - f.x0) / L : 1, uy = f.x1 != null ? (f.y1 - f.y0) / L : 0;
    const px = f.x1 != null ? f.x0 + (f.x1 - f.x0) * k : 0, py = f.x1 != null ? f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * AH : 0;
    if (f.k === 'arrow' && f.x1 != null) { const tx = f.x1 - f.x0, ty = (f.y1 - f.y0) - Math.PI * Math.cos(k * Math.PI) * AH, tl = Math.hypot(tx, ty) || 1; ux = tx / tl; uy = ty / tl; }   // 화살은 날아가는 방향을 본다
    if (f.k === 'num') { if (f.big) { drawNum(g, f.x - 0.5, Math.round(f.y - k * 12) - 0.5, f.s, f.c); drawNum(g, f.x + 0.5, Math.round(f.y - k * 12), f.s, f.c); } drawNum(g, f.x, Math.round(f.y - k * 12), f.s, f.c); }
    else if (f.k === 'card') {   // 빌드 65: 날아가는 트럼프 카드 (돌며 난다 — 넉 장)
      const fr = (Math.floor(t * 20) + (f.fr0 || 0)) % 4, cx = Math.round(f.x0 + (f.x1 - f.x0) * k), cy = Math.round(f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * 3), F = CARD_FR[fr];
      for (const [x, y] of F.out) R(g, cx + x, cy + y, 1, 1, '#1a1414');
      for (const [x, y, c] of F.px) R(g, cx + x, cy + y, 1, 1, c);
    }
    else if (f.k === 'shuri') {
      const fr = Math.floor(t * 24) % 4, at = kk => [Math.round(f.x0 + (f.x1 - f.x0) * kk), Math.round(f.y0 + (f.y1 - f.y0) * kk - Math.sin(kk * Math.PI) * 4)];
      const draw = (q, F, al, line) => { const [cx, cy] = q; g.save(); g.globalAlpha = al; if (line) for (const [x, y] of F.out) R(g, cx + x, cy + y, 1, 1, '#1a1414'); for (const [x, y, c] of F.star) R(g, cx + x, cy + y, 1, 1, c ? f.c[1] : f.c[0]); g.restore(); };
      if (SHURI_TRAIL) for (const [j, al] of [[2, 0.28], [1, 0.5]]) if (k - j * 0.06 > 0) draw(at(k - j * 0.06), SHURI_FR[(fr + 4 - j) % 4], al, false);
      draw(at(k), SHURI_FR[fr], 1, true);
    }
    else if (f.k === 'arrow') {
      for (let i = 0; i < 7; i++) P(px - ux * i, py - uy * i + (i > 4 ? 0.5 : 0), 1, 1, i < 5 ? f.c : 'rgba(255,255,255,0.4)');
      P(px + ux * 1.5, py + uy * 1.5, 1, 1, '#ffffff');
    } else if (f.k === 'orb') {
      const s = f.size || 2;
      if (f.trail) for (let i = 1; i <= 6; i++) { const u = i / 6; P(px - ux * i * 2.2 + Math.sin(t * 40 + i) * 1.2, py - uy * i * 2.2 - u * 3, s * (1 - u * 0.6), s * (1 - u * 0.6), i % 2 ? f.c : f.c2); }
      if (f.ring) for (let i = 0; i < 6; i++) { const a = t * 14 + i; P(px + Math.cos(a) * (s + 2), py + Math.sin(a) * (s + 1), 1, 1, i % 2 ? f.c : f.c2); }
      P(px - s / 2, py - s / 2, s, s, f.c); P(px - s / 2 + 0.5, py - s / 2 + 0.5, s - 1, s - 1, f.c2);
    } else if (f.k === 'shard') {
      for (let j = -1; j <= 1; j++) { const ox = -uy * j * 3, oy = ux * j * 3 + Math.abs(j); for (let i = 0; i < 5; i++) P(px + ox - ux * i, py + oy - uy * i, 1.5, 1, i ? f.c : f.c2); }
    } else if (f.k === 'gust') {
      for (let i = 0; i < 10; i++) { const a = t * 18 + i * 0.63, r = 2 + (i % 3) * 2; P(px + Math.cos(a) * r - ux * i * 1.2, py + Math.sin(a) * r * 0.6 - 3, 1.5, 1, i % 2 ? f.c : f.c2); }
    } else if (f.k === 'bolt') {
      const top = Math.max(10, f.y - 90), h = f.y - top;
      let qx = f.x, qy = top;
      g.save(); g.globalAlpha = k < 0.7 ? 1 : (1 - k) / 0.3;
      for (let i = 1; i <= 7; i++) { const nx = f.x + (i === 7 ? 0 : (Math.random() - 0.5) * 14), ny = top + h * i / 7; const n = Math.max(Math.abs(nx - qx), Math.abs(ny - qy)) * 2; for (let j = 0; j <= n; j++) { const u = j / n; P(qx + (nx - qx) * u, qy + (ny - qy) * u, 1.5, 1.5, '#fff8a0'); } if (i % 2) { const bx = nx + (Math.random() - 0.5) * 16; for (let j = 0; j < 6; j++) P(nx + (bx - nx) * j / 6, ny + j * 1.5, 1, 1, '#ffffff'); } qx = nx; qy = ny; }
      if (k < 0.3) { R(g, f.x - 12, f.y - 10, 24, 12, 'rgba(255,250,200,' + (0.5 * (1 - k / 0.3)).toFixed(2) + ')'); }
      g.restore();
    } else if (f.k === 'pillar') {
      const h = (f.y - 10) * Math.min(1, k * 3), a = k < 0.6 ? 1 : (1 - k) / 0.4;
      g.save(); g.globalAlpha = a;
      R(g, f.x - 7, f.y - h, 14, h, 'rgba(255,240,180,0.35)'); R(g, f.x - 4, f.y - h, 8, h, 'rgba(255,250,220,0.6)'); R(g, f.x - 1.5, f.y - h, 3, h, '#ffffff');
      for (let i = 0; i < 4; i++) ring(f.x, f.y - ((k * 60 + i * 15) % 60), 9 - i, f.c2);
      for (let i = 0; i < 8; i++) P(f.x + Math.sin(i * 2.1 + t * 5) * 9, f.y - ((k * 70 + i * 9) % 70), 1, 1, '#ffffff');
      g.restore();
    } else if (f.k === 'slash') {
      const r = f.big ? 13 : 9, s = f.dir, n = 14;
      for (let m = 0; m < (f.big ? 3 : 2); m++) for (let i = 0; i < n; i++) { const a = -2.2 + i * 0.34 + k * 1.2 - m * 0.25, rr = r - m * 2.5; if (i > k * n + 4 || i < (k - 0.4) * n) continue; P(f.x + s * Math.cos(a) * rr, f.y + Math.sin(a) * rr * 0.9, 1.5, 1.5, m ? f.c : '#ffffff'); }
    } else if (f.k === 'burst') {
      const r = (f.big ? 10 : 6) * Math.sin(Math.min(1, k * 1.2) * Math.PI / 2), n = f.big ? 12 : 8;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (f.big ? 0.2 : 0), len = r * (i % 2 ? 1 : 0.6); for (let j = 0; j < 3; j++) P(f.x + Math.cos(a) * (len - j * 1.2), f.y + Math.sin(a) * (len - j * 1.2) * 0.8, 1, 1, j ? f.c : f.c2); }
      if (k < 0.35) { const rr = (f.big ? 7 : 4) * (1 - k / 0.35); P(f.x - rr, f.y - rr * 0.7, rr * 2, rr * 1.4, f.c2); P(f.x - rr * 0.6, f.y - rr * 0.4, rr * 1.2, rr * 0.8, '#ffffff'); }
    } else if (f.k === 'wave') {
      const r = 6 + k * 150;
      ring(f.x, f.y - 2, r, '#e0503f', 2); ring(f.x, f.y - 2, r - 5, '#ff9a7a', 1.5);
    } else if (f.k === 'spark') {
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + k * 3; P(f.x + Math.cos(a) * (3 + k * 7), f.y + Math.sin(a) * (3 + k * 6) - k * 8, 1, 1, f.c); }
    } else if (f.k === 'bubble') {
      for (let i = 0; i < 4; i++) P(f.x + Math.sin(i * 2 + t * 6) * 5, f.y - 4 - ((k * 20 + i * 5) % 20), 1.5, 1.5, f.c);
    } else if (f.k === 'heal') {
      ring(f.x, f.y, 4 + k * 10, f.c, 1);
      for (let i = 0; i < 5; i++) { const x = f.x + Math.sin(i * 1.7) * 8, y = f.y - 6 - ((k * 36 + i * 7) % 36); P(x - 1.5, y, 4, 1.5, f.c); P(x - 0.5, y - 1, 2, 3.5, f.c); P(x, y, 1, 1, '#ffffff'); }
    } else if (f.k === 'buff') {
      g.save(); g.globalAlpha = 1 - k * 0.6;
      ring(f.x, f.y, 3 + k * 12, f.c, 1.5); ring(f.x, f.y - 2, 2 + k * 8, '#ffffff', 1);
      for (let i = 0; i < 6; i++) P(f.x + Math.cos(i * 1.05) * (6 + k * 4), f.y - 2 - ((k * 30 + i * 5) % 30), 1.5, 1.5, f.c);
      g.restore();
    } else if (f.k === 'cast') {
      for (let i = 0; i < 8; i++) { const a = t * 8 + i * 0.79, r = 10 - k * 6; P(f.x + Math.cos(a) * r, f.y - 10 + Math.sin(a) * r * 0.5, 1.5, 1.5, i % 2 ? f.c : '#ffffff'); }
    } else if (f.k === 'levelup') {
      const a = k < 0.7 ? 1 : (1 - k) / 0.3, h = 70 * Math.min(1, k * 2.5), wv = 10 + Math.sin(k * Math.PI) * 4;
      g.save(); g.globalAlpha = a;
      R(g, f.x - wv, f.y - h, wv * 2, h, 'rgba(255,220,100,0.22)'); R(g, f.x - wv * 0.55, f.y - h, wv * 1.1, h, 'rgba(255,240,170,0.45)'); R(g, f.x - 1.5, f.y - h, 3, h, 'rgba(255,255,230,0.9)');
      ring(f.x, f.y, 4 + k * 16, '#ffd84a', 1.5); ring(f.x, f.y, 2 + k * 9, '#ffffff', 1);
      for (let i = 0; i < 12; i++) { const u = (k * 1.6 + i * 0.13) % 1, x = f.x + Math.sin(i * 2.3) * 11, y = f.y - 4 - u * 60; P(x, y, 1.5, 1.5, i % 3 ? '#ffd84a' : '#ffffff'); if (i % 4 === 0) { P(x - 1.5, y, 4.5, 1, '#fff2a0'); P(x, y - 1.5, 1, 4.5, '#fff2a0'); } }
      g.restore();
    } else if (f.k === 'icon') drawIcon(g, f.id, Math.round(f.x - 5), Math.round(f.y - k * 18));
  }
}

/* ───────── 전투 기록: 사건을 문장으로 ───────── */
// 받침이 있으면 앞의 조사, 없으면 뒤의 조사
function jo(w, a, b) { const c = String(w).charCodeAt(String(w).length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); }
const LOG_MAX = 80;
const blindLog = (e, id) => !!(e && e.sta && e.sta[id] && e.sta[id].blind);
function logEvent(x, e, p) {
  const A = id => { if (typeof id === 'string' && id[0] === 'P') { const pt = petById(+id.slice(1)); return pt ? pt.name : '펫'; } const a = advById(id); return a ? a.name : '동료'; };
  const Fn = uid => V.fname[uid] || '몬스터';
  const ally = s => `<b class="lg-a">${esc(s)}</b>`, foe = s => `<b class="lg-f">${esc(s)}</b>`, num = (v, c) => `<b class="lg-${c || 'n'}">${fmt(v)}</b>`;
  const add = (h, c) => { V.log.push({ n: ++V.logN, h, c: c || '' }); if (V.log.length > LOG_MAX) V.log.shift(); };
  if (x.type === 'hit') {
    if (x.dot && !x.v) return;
    if (x.k === 'reflect') return add(`${ally(A(x.by))}의 오팔이 ${foe(Fn(x.d))}에게 ${num(x.v)} 피해를 되돌렸습니다.`, 'dim');   // 빌드 69 마석 반사
    if (x.k === 'poison' || x.k === 'curse' || x.k === 'burn' || x.k === 'bleed') return add(`${foe(jo(Fn(x.d), '이', '가'))} ${x.k === 'curse' ? '저주' : x.k === 'burn' ? '화상' : x.k === 'bleed' ? '출혈' : '독'}(으)로 ${num(x.v)} 피해를 입었습니다.`, 'dim');
    if (x.pet) return add(`펫 ${ally(A(x.s))}의 ${PET_ACT_NAME[PETS[(petById(+String(x.s).slice(1)) || { kind: 'wolf' }).kind].act] || '공격'}! ${foe(Fn(x.d))}에게 ${num(x.v)} 피해.`);
    if (x.k === 'pet') return add(`${ally(A(x.s))}의 동료 짐승이 ${foe(Fn(x.d))}에게 ${num(x.v)} 피해!`);
    if (x.imm) return add(`${foe(Fn(x.d))}에게는 ${ally(A(x.s))}의 공격이 통하지 않는다! <i class="lg-c">면역</i>`, 'dim');
    return add(`${x.ctr ? '<i class="lg-c">반격!</i> ' : ''}${x.wk ? '<i class="lg-c">약점!</i> ' : ''}${x.c ? '<i class="lg-c">치명타!</i> ' : ''}${ally(jo(A(x.s), '이', '가'))} ${foe(Fn(x.d))}에게 ${num(x.v, x.c ? 'c' : '')} 피해를 줬습니다.`);
  }
  if (x.type === 'fmiss') return add(`${ally(A(x.s))}의 ${x.sk ? '스킬' : '공격'}이 ${foe(Fn(x.d))}에게 빗나갔습니다.${x.sk || blindLog(e, x.s) ? ' (눈멂)' : ''}`, 'dim');
  if (x.type === 'hurt' && x.dot) return add(`${ally(jo(A(x.d), '이', '가'))} ${STATUS[x.k] ? STATUS[x.k].name : '독'}(으)로 ${num(x.v, 'r')} 피해를 입었습니다.`, 'dim');
  if (x.type === 'hurt' && x.peck) return add(`<i class="lg-c">까마귀!</i> ${foe(Fn(x.s))}의 까마귀가 ${ally(A(x.d))}을(를) 쪼았다 — ${num(x.v, 'r')} 피해.`);
  if (x.type === 'hurt') return add(`${x.echo ? '<i class="lg-c">분신!</i> ' : ''}${foe(Fn(x.s))}의 ${x.echo ? '등 뒤 분신이 따라 벤다' : '공격'}! ${ally(jo(A(x.d), '이', '가'))} ${num(x.v, 'r')} 피해를 입었습니다.${x.blk ? ' <i class="lg-c">막았다!</i>' : ''}`);
  if (x.type === 'sta') { const St = STATUS[x.k]; if (St && x.res) add(`${foe(jo(Fn(x.d), '이', '가'))} ${St.name}에 저항했습니다 (연달아 건 행동 방해).`, 'sk'); else if (St) add(x.side === 'f' ? `${foe(jo(Fn(x.d), '이', '가'))} ${St.name} 상태가 됐습니다.` : `${ally(jo(A(x.d), '이', '가'))} ${St.name} 상태가 됐습니다!`, x.side === 'f' ? 'sk' : 'warn'); return; }
  if (x.type === 'cure') return add(`${ally(A(x.d))}의 상태이상이 풀렸습니다.`, 'dim');
  if (x.type === 'resist') return add(`${ally(A(x.d))}: 섬광 룬이 ${STATUS[x.k] ? STATUS[x.k].name : '눈멂'}을(를) 막았습니다.`, 'dim');   // 빌드 64 룬 개편
  if (x.type === 'miss') return add(x.df ? `${ally(jo(A(x.d), '이', '가'))} ${foe(Fn(x.s))}의 공격을 튕겨 냈습니다.` : x.bl ? `${foe(Fn(x.s))}의 공격이 ${ally(A(x.d))}에게 빗나갔습니다. (눈멂)` : `${ally(jo(A(x.d), '이', '가'))} ${foe(Fn(x.s))}의 공격을 피했습니다.`, 'dim');
  if (x.type === 'aoe') { if (!x.ms) add(x.gas ? `${foe(Fn(x.s))}의 독 안개! 독 약병이 날아든다.` : `${foe(Fn(x.s))}의 광역 공격!`, 'warn'); return; }   // 빌드 70: 독 안개 (길드장 패턴 2)
  if (x.type === 'flood') return add('물이 찬 길 — 발목까지 차오른 물에 걸음이 느려진다.', 'dim');   // 빌드 70 옛 제국 수로
  if (x.type === 'fskill') return add(`${foe(Fn(x.s))}의 「${esc(x.name)}」!`, 'warn');
  if (x.type === 'fdispel') return add(`${foe(jo(Fn(x.s), '이', '가'))} 걸린 강화 ${x.n}개를 지웠다!`, 'warn');   // 빌드 69
  if (x.type === 'ftaunt') return add(`${foe(jo(Fn(x.s), '이', '가'))} 도발한다 — ${Math.round(x.t)}초 동안 공격이 그쪽으로 쏠린다.`, 'warn');
  if (x.type === 'mpburn') return add(`${ally(A(x.d))}의 MP가 ${num(x.v, 'b')} 타 버렸다.`, 'dim');
  if (x.type === 'fphase' && x.pl) return add(`<i class="lg-c">패턴 「${esc(x.pn || '')}」!</i> ${esc(x.pl)}`, 'warn');   // 빌드 78 리젠보스: 패턴마다 제 기록 한 줄
  if (x.type === 'fphase' && x.pat) return add(`<i class="lg-c">패턴 「${esc(x.pn || '')}」!</i> ${foe(jo(Fn(x.s), '이', '가'))} ${x.pat === 1 ? `${x.n ? `매연 그림자 분신 ${x.n}을 불러내고 ` : ''}등 뒤의 분신과 함께 벤다.` : '독 약병을 꺼내 들었다 — 광역기가 독 안개(맹독 · 눈멂)가 된다.'}`, 'warn');   // 빌드 70 길드장 패턴
  if (x.type === 'fphase') return add(x.k === 2 ? `<i class="lg-c">마지막 발악!</i> ${foe(jo(Fn(x.s), '이', '가'))} 광역기를 더 자주 쓴다${x.n ? ' · 졸개를 불렀다' : ''}.` : x.k === 0 ? `<i class="lg-c">버티기!</i> ${foe(jo(Fn(x.s), '이', '가'))} ${x.n ? '졸개를 불렀다' : '보호막을 둘렀다'}.` : `<i class="lg-c">분노!</i> ${foe(Fn(x.s))}의 공격이 빨라졌다.`, 'warn');
  if (x.type === 'fsum') return add(`${foe(jo(Fn(x.s), '이', '가'))} ${esc(MONS[x.id] ? MONS[x.id].name : '졸개')}${x.n > 1 ? ` 무리(${x.n})` : ''}를 불렀다!`, 'warn');
  if (x.type === 'ffear') return add(x.c ? `${foe(Fn(x.s))}은(는) 홀렸지만 칠 상대가 없어 멍하니 서 있다.` : `${foe(jo(Fn(x.s), '이', '가'))} 겁에 질려 머뭇거린다.`, 'dim');
  if (x.type === 'fhit') return add(`${foe(jo(Fn(x.s), '이', '가'))} 홀려서 ${foe(Fn(x.d))}에게 ${num(x.v)} 피해!`, 'sk');
  if (x.type === 'ahit') return add(`${ally(jo(A(x.s), '이', '가'))} 홀려서 ${ally(A(x.d))}을(를) 쳤다! (${num(x.v, 'r')})`, 'warn');
  if (x.type === 'stoff') { const St = STATUS[x.k], who = x.side === 'f' ? foe(Fn(x.d)) : ally(A(x.d)); return add(x.k === 'sleep' ? `${who}: 맞고 잠에서 깼다.` : x.k === 'freeze' ? `${who}: 얼음이 불에 깨졌다! (그 한 방 ×${FIGHT.thaw})` : `${who}: ${St ? St.name : ''}이(가) 풀렸다.`, 'dim'); }
  if (x.type === 'subst') return add(`${ally(jo(A(x.d), '이', '가'))} 쓰러질 한 방을 피했다!`, 'lvl');
  if (x.type === 'endure') return add(`${ally(jo(A(x.d), '이', '가'))} 불멸의 호박으로 쓰러질 한 방을 HP 1로 버텼다!`, 'lvl');   // 빌드 69 마석
  if (x.type === 'heal' && typeof x.s === 'string') { const pt = petById(+x.s.slice(1)); return add(`펫 ${ally(pt ? pt.name : '펫')}의 ${pt ? PET_ACT_NAME[PETS[pt.kind].act] : '회복'}! ${ally(A(x.d))}의 HP를 ${num(x.v, 'g')} 회복.`); }
  if (x.type === 'heal' && x.rg) return add(`${ally(jo(A(x.d), '이', '가'))} 재생으로 HP를 ${num(x.v, 'g')} 회복했습니다.`, 'dim');
  if (x.type === 'heal') return add(x.s === x.d ? `${ally(jo(A(x.d), '이', '가'))} HP를 ${num(x.v, 'g')} 회복했습니다.` : `${ally(jo(A(x.s), '이', '가'))} ${ally(A(x.d))}의 HP를 ${num(x.v, 'g')} 치유했습니다.`);
  if (x.type === 'shield') return add(x.on ? `${ally(A(x.d))}에게 ${x.ms ? '방벽의 아쿠아마린 ' : ''}보호막 ${num(x.v, 'b')}이 생겼습니다.` : `${ally(A(x.d))}의 보호막이 ${num(x.v, 'b')}을(를) 막아냈습니다.`, 'dim');
  if (x.type === 'cover') return add(`${ally(jo(A(x.s), '이', '가'))} ${ally(A(x.d))}을(를) 감싸 대신 맞았습니다!`, 'sk');
  if (x.type === 'combo') { if (x.c === 3 || x.c === COMBO_MAX) add(`${ally(A(x.s))}의 연계 ${x.c}중첩! (피해 +${Math.round((TR(advById(x.s) || { cls: 'warrior' }).combo || 0) * x.c * 100)}%)`, 'dim'); return; }
  if (x.type === 'jackpot') return add(`<i class="lg-c">대박!</i> ${ally(A(x.s))}의 한 방이 크게 터졌습니다.`, 'lvl');
  if (x.type === 'revive') return add(`<i class="lg-c">부활!</i> ${ally(jo(A(x.s), '이', '가'))} 쓰러진 ${ally(A(x.d))}을(를) 일으켜 세웠습니다.`, 'lvl');
  if (x.type === 'pot' && x.k) return add(`${ally(jo(A(x.d), '이', '가'))} ${ITEMS[x.k].name}(으)로 ${cureName(ITEMS[x.k].cure)}을(를) 풀었습니다.`);
  if (x.type === 'pot') return add(`${ally(jo(A(x.d), '이', '가'))} 회복 물약으로 HP ${num(x.v, 'g')} 회복.`);
  if (x.type === 'mana') return add(`${ally(jo(A(x.d), '이', '가'))} 마나 물약으로 MP ${num(x.v, 'b')} 회복.`);
  if (x.type === 'skill') { const s = SKILLS[x.id]; if (s) add(`${ally(jo(A(x.s), '이', '가'))} 「${esc(s.name)}」${s.kind === 'heal' || s.kind === 'regen' ? '을(를) 외웠습니다.' : '!'}`, 'sk'); return; }
  if (x.type === 'kill') return add(`${foe(jo(Fn(x.d), '을', '를'))} 처치했습니다!`, 'kill');
  if (x.type === 'wave') return add(`${x.cur}번째 무리를 막았습니다! (${x.cur}/${x.n})`, 'kill');
  if (x.type === 'loot') { const it = ITEMS[x.id]; if (it) add(`전리품 <b class="lg-l">${esc(it.name)}</b> 획득`, 'loot'); return; }
  if (x.type === 'gear') return add(`장비 <b class="lg-l">${esc(GTYPES[x.base].name)}</b> 획득!`, 'loot');
  if (x.type === 'down') return add(`${ally(jo(A(x.d), '이', '가'))} 쓰러졌습니다. 들것에 싣습니다.`, 'bad');
  if (x.type === 'lvl') { const a = advById(x.d); if (a) add(`${ally(A(x.d))} 레벨 업! LV ${a.lv}`, 'lvl'); return; }
  if (x.type === 'petlvl') { const pt = petById(x.pet); if (pt) add(`펫 ${ally(pt.name)} 레벨 업! LV ${pt.lv}`, 'lvl'); return; }
  if (x.type === 'fheal') return add(`${foe(jo(Fn(x.s), '이', '가'))} ${foe(Fn(x.d))}의 HP를 ${num(x.v, 'g')} 회복시켰습니다.`, 'dim');
  if (x.type === 'arena') return add(x.win ? '<i class="lg-c">승리!</i> 투기장의 관중이 환호합니다.' : '패배했습니다. 들것에 실려 모래판을 나갑니다.', x.win ? 'lvl' : 'bad');
  if (x.type === 'mastery') { const s = SKILLS[x.id]; if (s) add(`${ally(A(x.s))}의 「${esc(s.name)}」 숙련도가 ${x.lv}단계가 되었습니다. (위력 +${x.lv * 3}%)`, 'lvl'); return; }
  if (x.type === 'spawn') { const fs = e.foes.map(f => f.name || MONS[f.id].name); if (fs.length) add(`${x.boss ? '<i class="lg-c">보스!</i> ' : x.amb ? '<i class="lg-c">기습!</i> ' : ''}${fs.map(foe).join(', ')} 출현`, x.boss ? 'warn' : ''); return; }
  if (x.type === 'clear') return add('전투에서 이겼습니다.', 'dim');
  if (x.type === 'flee') return add(x.skip ? '파티가 싸움을 피해 지나갑니다.' : '파티가 전투에서 물러났습니다.', 'bad');
  if (x.type === 'camp') return add(x.tent ? '텐트를 치고 쉬어 갑니다. 피로가 빨리 풀립니다.' : '모닥불을 피우고 쉬어 갑니다.', 'dim');
  if (x.type === 'wake') return add('다시 길을 나섭니다.', 'dim');
  if (x.type === 'enter') return add(`${esc(FIELDS[e.field].dungeon.name)}에 들어섰습니다.`, 'warn');
  if (x.type === 'turn') return add('길드로 발길을 돌립니다.', 'dim');
}

/* 날씨와 생물 (빛을 입힌 뒤에 그린다) */

/* ───────── 전투 창: 무대 전체 + 전투 기록 ───────── */
function openBattle() { const top = winTop(); if (top && top.id === 'battle') return; openWin('battle'); }
function showBattle(on) {
  V.bopen = !!on;
  $('bwin').hidden = !on;
  clearCallouts();
  if (!on) return;
  V.bdrawn = 0; V.bparty = -1; $('bw-log').textContent = '';
  requestAnimationFrame(() => { fitCanvas(V.bcv, AW * HI, BW_H * HI); renderBattle(); });
}
// 글자 부분: 제목, 진행, 기록 (그림은 drawFrame이 그린다)
function renderBattle() {
  if (!V.bopen || !S) return;
  const p = viewParty(), e = p && p.exp;
  $('bw-title').textContent = p ? `${p.name} · ${e ? whereStr(e) : '길드 앞'}` : '원정';
  $('bw-st').textContent = !p ? '' : e ? expStatus(p) : p.members.length ? '대기 중 · 원정 메뉴에서 출발' : '파티원이 없어요';
  const k = e ? (e.stage - 1 + e.pos / STAGE_LEN) / (e.area === 'dungeon' ? DUNGEON_FLOORS : fstages(FIELDS[e.field])) : 0;
  $('bw-prog').style.width = Math.round(Math.max(0, Math.min(1, k)) * 100) + '%';
  $('bw-load').hidden = !e; if (e) $('bw-load').innerHTML = `짐 <span class="${usedOf(p) >= capOf(p) ? 'warn' : 'gold'}">${usedOf(p)}/${capOf(p)}</span>`;
  { const ps = S.parties.filter(x => !x.raidOnly || x.exp), box = $('bw-pts'), html = ps.length > 1 ? ps.map(x => { const ex = x.exp; return `<button type="button" class="pchip${p && x.id === p.id ? ' on' : ''}" data-view="${x.id}"><i class="dot ${!ex ? '' : ex.foes.length ? 'fight' : ex.camp ? 'camp' : ex.mode === 'return' ? 'back' : 'go'}"></i>${esc(x.name)}${ex ? ' · ' + (ex.area === 'field' ? `${fno(FIELDS[ex.field])}-${ex.stage}` : ex.stage + '층') : ''}</button>`; }).join('') : ''; box.hidden = !html; if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; } }   // 11-21 17:27 사용자 「작은창 키우면 다른 원정대 볼 수도 없고」
  const rt = $('bw-ret');
  rt.hidden = !e || e.mode === 'return'; rt.dataset.id = p ? p.id : '';
  const gate = $('bw-gate');
  gate.hidden = !(e && e.wait === 'gate');
  if (!gate.hidden) gate.querySelectorAll('button').forEach(x => { x.dataset.id = p.id; });
  // 통계 보기: 기록 대신 이번 원정의 전투 통계를 그린다
  const box = $('bw-log');
  if (V.bstats) { const html = `<div class="bstats"><div class="sub">${e ? '이번 원정' : '지난 원정'} · 누가 얼마나 때리고 맞았는지</div>${bstatRows(e ? e.stats : p && p.last ? p.last.stats : null, p && p.last ? p.last.names : null)}</div>`; if (box.dataset.h !== html) { box.innerHTML = html; box.dataset.h = html; } V.bdrawn = -1; return; }
  if (box.dataset.h) { box.textContent = ''; delete box.dataset.h; V.bdrawn = -1; }
  // 기록: 새 줄만 붙인다 (파티를 바꾸면 처음부터)
  const first = V.log.length ? V.log[0].n : 0;
  if (V.bparty !== V.logP || V.bdrawn < first - 1 || V.bdrawn > V.logN) { box.textContent = ''; V.bdrawn = Math.max(0, first - 1); V.bparty = V.logP; }
  const stick = box.scrollHeight - box.scrollTop - box.clientHeight < 24;
  let html = '';
  for (const l of V.log) if (l.n > V.bdrawn) html += `<p class="${l.c}">${l.h}</p>`;
  if (html) {
    box.insertAdjacentHTML('beforeend', html);
    V.bdrawn = V.logN;
    while (box.children.length > LOG_MAX) box.firstChild.remove();
    if (stick) box.scrollTop = box.scrollHeight;
  }
  if (!V.log.length && !box.children.length) box.innerHTML = '<p class="dim empty">아직 기록이 없어요. 전투가 벌어지면 여기에 적혀요.</p>';
  else if (V.log.length) { const em = box.querySelector('.empty'); if (em) em.remove(); }
}

/* 첫 화면: 거리 무대에 네 사람 */
function drawStill(g, id, cast, t) {
  const dp = clockDp(), T = todAt(dp, 'front');
  R(g, 0, 0, AW, BG_OY + 1, T.sky[0]);
  g.save(); g.translate(0, BG_OY); drawSky(g, 'front', 0, t, dp); g.restore();
  drawLand(g, 'front', 0, t, T);
  const slots = frontSlots(cast.length);
  cast.forEach((a, i) => { const [x, y] = slots[i]; shadowAt(g, x, y, 9); g.save(); g.translate(x, y); drawAdv(g, a, t, { ph: i * 0.5, z: zq(ZS) }); g.restore(); });
  drawFore(g, 'front', 0);
  bgEmit(g, 'front', 0, t, T.dark[1]);
}
