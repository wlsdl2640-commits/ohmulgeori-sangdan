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
  const row = sid ? (C.sk && C.sk[sid]) || (D[sid] ? sid : null) : basic ? C.def : null;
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
    if (t < t1) { i = Math.floor(D.pk - (t1 - t) * FX81_FPS); x = f.x0; y = f.y0; }
    else if (t < f.T) { const k = (t - t1) / Math.max(0.01, f.fd); i = D.pk; x = f.x0 + (f.x1 - f.x0) * k; y = f.y0 + (f.y1 - f.y0) * k; }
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
