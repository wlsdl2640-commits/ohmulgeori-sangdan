/* 빌드 81 — 고른 픽셀랩 스킬 효과를 전투에 (11-29 — 마법사 · 사제 · 도적 1차, 그림 data-fx81.js = tools/saved/fx81/export_fx81.py)
   효과 줄 이름 = 그 직업 hd80 동작 줄(HD80_CFG[직업].sk가 게임 스킬을 줄로 바꾼다 · 기본 공격은 def 줄). 픽셀랩 그림으로 싸우는 모험가(hdWarOn)만.
   mode fly = 무기 끝에서 생겨(키운 장) 적에게 날아가 맞는 때에 pk장 → 남은 장은 적 자리
        tgt = 적 몸 가운데(c) · 발밑(b)에 pk장이 맞는 때
        self = 쓴 사람 발에서 dx(보는 쪽) · dy만큼, pk장이 맞는 때(공격) · 시전 0.35초 뒤(강화 · 치유)
   그림 한 칸 = 모험가 그림과 같은 굵기(절반 그림 1칸 = 논리 1칸 × 넓은 맵 배율 HK). 이 효과가 있으면 예전 스킬 효과(skh · skp · 투사체)는 그리지 않는다. */
const FX81_FPS = 14, FX81_FLY_POST = 3, FX81_POST_MAX = 1.6;   // 맞은 뒤 사라지는 장: 날아간 효과는 세 배 빠르게, 그 밖은 1.6초 안에 (메테오 · 화염구가 4초 넘게 남아 싸움이 끝난 뒤에도 떨어지고 있었다)
function fx81Of(a, sid, basic) {
  if (typeof FX81_DATA === 'undefined' || !a || typeof hdWarOn !== 'function' || !hdWarOn(a)) return null;
  const c = jobBase(a.cls), C = typeof HDCFG !== 'undefined' && HDCFG[c], D = FX81_DATA[c]; if (!C || !D) return null;
  const row = sid ? (D[sid] ? sid : (C.sk && C.sk[sid])) : basic ? C.def : null;   // 빌드 82: 스킬 id 효과가 먼저 (궁수는 동작 줄 하나를 여러 스킬이 나눠 씀)
  return row && D[row] ? { c, row, D: D[row] } : null;
}
function fx81Img(D) { if (!D.img) { D.img = new Image(); D.img.src = D.url; } return D.img.complete && D.img.naturalWidth ? D.img : null; }
// 효과 하나 넣기: T = pk장이 오는 때(맞는 때), fly면 d = 나는 시간(T − d에 무기 끝을 떠난다)
function fx81Push(o, aid, T, d, src, fm, fy, dir) {
  const D = o.D, pre = D.pk / FX81_FPS, sp = D.mode === 'fly' ? FX81_FLY_POST : Math.max(1, (D.n - D.pk) / FX81_FPS / FX81_POST_MAX), post = (D.n - D.pk) / FX81_FPS / sp, t0 = T - (D.mode === 'fly' ? d : 0) - pre;
  V.fx.push({ k: 'px81', c: o.c, row: o.row, aid, T, fd: D.mode === 'fly' ? d : 0, x0: src ? src[0] : 0, y0: src ? src[1] : 0, x1: fm ? fm[0] : 0, y1: fm ? fm[1] : 0, fy: fy != null ? fy : fm ? fm[1] : 0, dir: dir || 1, hk: HK(), sp, t0, d: T - t0 + post });
}
function fx81Draw(g, f, t) {
  const D = FX81_DATA[f.c] && FX81_DATA[f.c][f.row], img = D && fx81Img(D); if (!img) return;
  let i, x, y;
  if (D.mode === 'fly') {
    const t1 = f.T - f.fd;   // 떠나는 때
    let x0 = f.x0;
    if (D.place === 'tip') { x0 = f.x0 + (D.ax - D.lx) * f.hk * f.dir; if ((x0 - f.x1) * f.dir > 0) x0 = f.x1; }   // 빌드 82 궁수 화살 줄기: 줄기 뒤끝이 활에서 시작한다 (닻 = 화살촉)
    if (t < t1) { i = Math.floor(D.pk - (t1 - t) * FX81_FPS); x = x0; y = f.y0; }
    else if (t < f.T) { const k = (t - t1) / Math.max(0.01, f.fd); i = D.pk; x = x0 + (f.x1 - x0) * k; y = f.y0 + (f.y1 - f.y0) * k; }
    else { i = Math.floor(D.pk + (t - f.T) * FX81_FPS * f.sp); x = f.x1; y = f.y1; }
  } else {
    i = Math.floor(D.pk + (t - f.T) * FX81_FPS * (t > f.T ? f.sp : 1));
    if (D.mode === 'tgt') { x = f.x1; y = D.place === 'b' ? f.fy : f.y1; }
    else { const q = V.last && V.last['a' + f.aid]; if (!q) return; x = q[0] + D.dx * f.hk * f.dir; y = q[1] + D.dy * f.hk; }
  }
  if (i < 0 || i >= D.n) return;
  g.save(); g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); g.scale(f.dir * f.hk, f.hk);
  g.drawImage(img, i * D.w, 0, D.w, D.h, -D.ax, -D.ay, D.w, D.h); g.restore();
}

// ───────── 빌드 82: 버프 스킬 머리 위 아이콘 (11-25 대표님 「버프 스킬은 전부 머리 위에 관련 아이콘이 나왔다 사라지게」 — war_v2/fx4/buffhud.py와 같은 움직임) ─────────
//   그림 data-hud82.js(HUD82_DATA — export_hud82.py) · 픽셀랩 그림으로 싸우는 모험가만 · 시전 사건(view.js skill)에서 넣는다.
//   아래에서 솟아(옅게 → 진하게) 살짝 넘쳤다 자리 잡고, 1칸 위아래로 숨 쉬다, HUD82_T초 동안 보이고 끝에서 옅어진다. 그림 두 칸 = 논리 한 칸 × 넓은 맵 배율.
const HUD82_T = 1.9, HUD82_RISE = [[10, 0.35], [5, 0.7], [-2, 1], [1, 1], [0, 1]], HUD82_IMG = {};
function hud82Of(a, sid) { return typeof HUD82_DATA !== 'undefined' && HUD82_DATA[sid] && a && typeof hdWarOn === 'function' && hdWarOn(a) ? HUD82_DATA[sid] : null; }
function hud82Push(sid, aid, t) { V.fx.push({ k: 'hud82', sid, aid, t0: t, d: HUD82_T, hk: HK() }); }
function hud82Draw(g, f, t) {
  const D = HUD82_DATA[f.sid], q = V.last && V.last['a' + f.aid]; if (!D || !q) return;
  let im = HUD82_IMG[f.sid]; if (!im) { im = HUD82_IMG[f.sid] = new Image(); im.src = D.url; } if (!im.complete || !im.naturalWidth) return;
  const u = t - f.t0, n = Math.floor(u * 14); if (u < 0 || u > HUD82_T) return;
  const [dy, al0] = n < HUD82_RISE.length ? HUD82_RISE[n] : [(n >> 2) % 2 ? -1 : 0, 1], al = al0 * Math.min(1, (HUD82_T - u) / 0.45);
  const k = 0.5 * Math.max(0.75, f.hk), w = D.w * k, h = D.h * k, head = q[1] - (q.ru || 0) * f.hk - 62 * f.hk;
  g.save(); g.globalAlpha = al; g.drawImage(im, Math.round((q[0] - w / 2) * 2) / 2, Math.round((head - h + dy * k) * 2) / 2, w, h); g.restore();
}

// ───────── 빌드 82: 몸 감싸는 빛 (11-25 대표님 「자세 고정 v1 · v2의 몸에서 빛나며 감싸는 효과 아주 좋음」 · 도발 v4 붉은 테 — 11-29 밤 「전사 몸 감싸는 빛 효과 진행」) ─────────
//   효과 도구 시안(자세 고정 v4 B 2721ff60 · 도발 v4 6ac11695)은 몸 그림의 테두리 · 가장자리 빛을 바꾸는 효과라 그림만 떼어 낼 수 없다 →
//   같은 구성(몸 둘레 테 · 몸이 빛으로 물듦 · 가장자리에서 솟는 반짝이)을 게임이 그때그때의 동작 장 모양을 따라 그린다. 픽셀랩 그림으로 싸우는 모험가만(art.js drawAdv).
//   스킬 → 빛 갈래 WRAP82 · 파티 강화(tgt party)는 동료도 감싼다. 이 스킬들은 예전 엔진 시전 효과(skc)를 그리지 않는다.
const WRAP82_PAL = {
  white: { ring: ['#a8b4c8', '#d8e0ec', '#ffffff'], tint: '#ffffff', spark: ['#ffffff', '#d8e0ec'] },
  red:   { ring: ['#7a1a24', '#eb4a4a', '#ff9a8a'], tint: '#ff7a6a', spark: ['#ffd0b0', '#eb4a4a'] },
  gold:  { ring: ['#a8742a', '#ffd38e', '#fff4d0'], tint: '#ffe0a0', spark: ['#fff4d0', '#ffb84a'] },
  steel: { ring: ['#58607a', '#a8b4c8', '#e8eef8'], tint: '#c8d4e8', spark: ['#e8eef8', '#8a98b0'] },
  water: { ring: ['#2a5a9a', '#6ab0ff', '#d0ecff'], tint: '#9ad0ff', spark: ['#e0f4ff', '#6ab0ff'] }
};
const WRAP82 = { ironwall: 'white', guard: 'white', taunt: 'red', provoke: 'red', berserk: 'red', resolve: 'gold', warcry: 'gold', shout: 'gold', shieldbag: 'white', medkit: 'water', ironskin: 'steel' };
const WRAP82_T = 1.7, WRAP82_ON = {}, WRAP82_C = new WeakMap();
function wrap82Push(sid, aid, t) { const k = WRAP82[sid]; if (k) WRAP82_ON[aid] = { k, t0: t }; }
function wrap82Ring(cv, pal, w) {   // 동작 장 하나의 둘레 테 (w칸 바깥으로, 안쪽부터 밝은 색) — 장마다 한 번 굽는다
  let T = WRAP82_C.get(cv); if (!T) WRAP82_C.set(cv, T = {}); const key = pal + w; if (T[key]) return T[key];
  const W = cv.width + 2 * w, H = cv.height + 2 * w, [c, x] = mkCanvas(W, H); x.drawImage(cv, w, w);
  const d = x.getImageData(0, 0, W, H).data, out = x.createImageData(W, H), o = out.data, P = WRAP82_PAL[pal].ring.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const op = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < H && d[(Y * W + X) * 4 + 3] > 60;
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    if (op(X, Y)) continue; let best = 99;
    for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) { const m = Math.abs(dx) + Math.abs(dy); if (m && m <= w && m < best && op(X + dx, Y + dy)) best = m; }
    if (best > w) continue; const col = P[Math.min(P.length - 1, P.length - best)], i = (Y * W + X) * 4; o[i] = col[0]; o[i + 1] = col[1]; o[i + 2] = col[2]; o[i + 3] = best === 1 ? 255 : 170;
  }
  x.clearRect(0, 0, W, H); x.putImageData(out, 0, 0); return (T[key] = c);
}
function wrap82Draw(ctx, a, s, t) {   // art.js drawAdv — 리마스터 장을 그린 바로 뒤 (같은 변환 · 같은 배율)
  const W0 = a && WRAP82_ON[a.id]; if (!W0 || !s || !s.cv || !s.hs) return;
  const u = t - W0.t0; if (u < 0) return; if (u > WRAP82_T) { delete WRAP82_ON[a.id]; return; }
  const I = Math.min(1, u / 0.25) * Math.min(1, (WRAP82_T - u) / 0.55), P = WRAP82_PAL[W0.k], hs = s.hs, w = Math.max(2, Math.round(hs * 1.4));
  const ring = wrap82Ring(s.cv, W0.k, w), pulse = 0.75 + 0.25 * Math.sin(u * 14);
  ctx.save();
  ctx.globalAlpha = 0.28 * I * pulse; ctx.drawImage(hdTint(s.cv, P.tint), -s.ax / hs, -s.ay / hs, s.w / hs, s.h / hs);   // 몸이 빛으로 물든다
  ctx.globalAlpha = I; ctx.drawImage(ring, -(s.ax + w) / hs, -(s.ay + w) / hs, ring.width / hs, ring.height / hs);   // 둘레 테
  const bw = s.w / hs, bh = s.h / hs, x0 = -s.ax / hs;
  for (let n = 0; n < 10; n++) { const ph = (u * 0.9 + skH(n, 7)) % 1, al = I * (1 - ph); if (al < 0.05) continue;   // 가장자리에서 솟는 반짝이
    const X = Math.round(x0 + bw * (0.2 + 0.6 * skH(n, 3))), Y = Math.round(-bh * (0.15 + 0.85 * ph) * 0.8);
    ctx.globalAlpha = al; R(ctx, X, Y - 1, 1, 2, P.spark[0]); ctx.globalAlpha = al * 0.6; R(ctx, X, Y + 1, 1, 2, P.spark[1]); }   // 오르는 빛 알갱이 (꼬리가 옅게)
  ctx.restore();
}
