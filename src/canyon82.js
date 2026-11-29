/* ───────── 빌드 82: 2층 점토 협곡 넓은 풍경 셋 · 칸 사이 이어지는 풍경 (11-29 대표님 「3개 다 넣고, 딱 필요한 스테이지에 넣어. 대신 이동하다가 자연스럽게 이어져야」) ─────────
   · 그림 = 픽셀랩 시안 A · B · C(tools/saved/plx81/canyon_bg)의 땅을 픽셀랩으로 아래로 이어 그려 넓히고(tools/saved/plx82/canyon_layers/inpaint82.py)
     겹 둘로 나눔 — 중경(벼랑 · 수로 · 수문, 하늘은 비움) · 땅(export_cy82.py → data-cy82.js). 좌우는 hd70.js buildWideHD가 뒤집어 이어 붙인다.
   · 칸: 2-1 ~ 2-7 = C 붉은 메사(마른 협곡 어귀 — 도마뱀 · 딱정벌레 · 벌) · 2-8 ~ 2-13 = A 무너진 수로(물웅덩이 — 두꺼비 · 황소벌레 · 수달, 2-10 수로턱 집게벌레)
         · 2-14 ~ 2-20 = B 청동 수문(2-17 리젠보스 「청동 수문」 · 2-20 벽흙 들소)
   · 이어짐: 풍경이 다른 두 칸의 경계(앞 칸 끝 BG_TR[0] ~ 뒤 칸 BG_TR[1])를 걷는 동안, 새 풍경이 걸어가는 쪽(앞으로 가면 오른쪽, 돌아올 때는 왼쪽)에서
     도트 바둑 무늬 경계(BG_TR_SOFT칸)로 밀려 들어온다. 무리를 만나는 자리(앞으로 42 ~ 54)보다 앞에서 끝나 싸움 중에는 늘 한 풍경이다.
     걸을 수 있는 땅 띠(V.wb)도 그동안 두 풍경 사이를 잇는다. */
FIELDS.canyon.bg = 'cyC_hd';
FIELDS.canyon.bgSt = [[1, 'cyC_hd'], [8, 'cyA_hd'], [14, 'cyB_hd']];
if (typeof CLIMATE !== 'undefined' && !CLIMATE.canyon) CLIMATE.canyon = CLIMATE.valley;   // 예전 풍경(바람계곡)의 날씨 그대로 — 협곡 바람
for (const k of ['A', 'B', 'C']) {
  const id = 'cy' + k;
  HD_LD_UPS[id] = 0;   // 넓은 땅 그대로 (그림 자리는 data-cy82.js의 y가 정한다)
  BG_MAKERS[id + '_hd'] = () => buildWideHD(id, buildValley);
  DAY_SKY[id + '_hd'] = DAY_SKY.valley;
  if (typeof CY82_WALK !== 'undefined') HD_BG_WALK[id] = CY82_WALK[id];
}

if (typeof FO82_WALK !== 'undefined') Object.assign(HD_BG_WALK, FO82_WALK);   // 숲 풍경 넷: 흙길을 넓힌 땅 (data-fo82.js — 11-29 대표님 3/6 「A」)

// 그 칸의 풍경 id
function fieldBgId(F, e, st) {
  if (e.area === 'dungeon') return F.dungeon.bg;
  if (F.bgSt) { let id = F.bg; for (const [s, b] of F.bgSt) if (st >= s) id = b; return id; }
  return F.bg === 'forest' && st > 20 ? 'primeval' : F.bgAt && st >= F.bgAt[0] ? F.bgAt[1] : F.bg;   // bgAt: 그 필드부터 다른 풍경 (깊은 숲 2-2-41 ~ = 세계수 밑동)
}
const BG_TR = [-16, 36], BG_TR_SOFT = 96;   // 경계 앞뒤로 이어지는 거리(칸 안 걸음) · 바둑 무늬 띠 너비(논리 칸)
// 지금 두 풍경 사이를 걷고 있으면 { from, to, u } (u 0 = 앞 칸 풍경 … 1 = 뒤 칸 풍경), 아니면 null
function bgTrans(F, e) {
  if (!F || !e || e.area !== 'field' || e.camp) return null;
  const at = (s0, d) => {
    if (s0 < 1 || s0 >= fstages(F)) return null;
    const a = fieldBgId(F, e, s0), b = fieldBgId(F, e, s0 + 1); if (a === b) return null;
    const A = getBg(a), B = getBg(b); if (!A.tall || !B.tall) return null;
    return { from: a, to: b, u: Math.max(0, Math.min(1, (d - BG_TR[0]) / (BG_TR[1] - BG_TR[0]))) };
  };
  if (e.pos <= BG_TR[1]) { const r = at(e.stage - 1, e.pos); if (r) return r; }   // 이 칸의 처음 = 앞 칸과의 경계
  if (e.pos >= STAGE_LEN + BG_TR[0]) return at(e.stage, e.pos - STAGE_LEN);       // 이 칸의 끝 = 뒤 칸과의 경계
  return null;
}
function bgTrWalk(tr) {
  const A = getBg(tr.from).walk || WB_HD, B = getBg(tr.to).walk || WB_HD;
  return [Math.round(A[0] + (B[0] - A[0]) * tr.u), Math.round(A[1] + (B[1] - A[1]) * tr.u)];
}
// 바둑 무늬(4×4 Bayer) 띠: 왼쪽 0 … 오른쪽 1, 두 논리 칸이 한 칸
let BGTR_RAMP = null, BGTR_CV = null, BGTR_MK = null;
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bgTrRamp() {
  if (BGTR_RAMP) return BGTR_RAMP;
  const [cv, x] = mkCanvas(BG_TR_SOFT * HI, AH * HI); x.fillStyle = '#fff';
  for (let cx = 0; cx < BG_TR_SOFT / 2; cx++) for (let cy = 0; cy < AH / 2; cy++) {
    const v = (cx + 0.5) / (BG_TR_SOFT / 2); if (v > (BAYER4[(cy % 4) * 4 + (cx % 4)] + 0.5) / 16) x.fillRect(cx * 2 * HI, cy * 2 * HI, 2 * HI, 2 * HI);
  }
  return (BGTR_RAMP = cv);
}
function drawLandTr(w, tr, scroll, t, T) {
  drawLand(w, tr.from, scroll, t, T);
  if (tr.u <= 0) return;
  if (!BGTR_CV || BGTR_CV[0].width !== w.canvas.width || BGTR_CV[0].height !== w.canvas.height) { BGTR_CV = mkCanvas(w.canvas.width, w.canvas.height); BGTR_MK = mkCanvas(w.canvas.width, w.canvas.height); }
  const [cv, x] = BGTR_CV, [mc, mx] = BGTR_MK, M = w.getTransform();
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(M); x.imageSmoothingEnabled = false;
  drawLand(x, tr.to, scroll, t, T);
  // 경계 bx(논리): 앞으로 가면 오른쪽 밖에서 왼쪽 밖까지 — 새 풍경이 걸어가는 쪽에서 밀려 온다
  const S = BG_TR_SOFT, bx = Math.round((VW + S / 2 - tr.u * (VW + S)) / 2) * 2, lx = bx - S / 2;
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mc.width, mc.height); mx.setTransform(M);
  mx.drawImage(bgTrRamp(), lx, -M.f / M.d, S, AH); mx.fillStyle = '#fff'; mx.fillRect(lx + S, -M.f / M.d - 4, VW, AH + 8);
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(mc, 0, 0); x.restore();
  w.save(); w.setTransform(1, 0, 0, 1, 0, 0); w.drawImage(cv, 0, 0); w.restore();
}

// ───────── 쏘는 몬스터는 멈춰서 쏜다 (11-29 대표님 「A 멈춰서 쏘기인데, 거리가 너무 멀다 싶으면 다시 앞으로 조금 걸어옴」) ─────────
//   기본 공격이 투사체(화살 · 지푸라기 · 마력 구슬 · 음표 …)인 몬스터 = 동작 갈래 fx.atk.p가 있거나 MONS.ranged. view.js fieldScene 싸움 걸음이 쓴다.
//   노리는 길드원과 가로 거리가 RNG_FAR(논리 칸)를 넘으면 걷기 시작해 RNG_NEAR가 되면 멈춘다(그 사이에서는 그대로 — 멈칫멈칫하지 않게).
const RNG_FAR = 118, RNG_NEAR = 96, RNG_C = {};
function foeRanged(f) {
  if (RNG_C[f.id] != null) return RNG_C[f.id];
  const A = typeof hdAct === 'function' ? hdAct(f.id) : typeof PXU_ACT !== 'undefined' ? PXU_ACT[f.id] : null, m = MONS[f.id];
  return (RNG_C[f.id] = !!((A && A.fx && A.fx.atk && A.fx.atk.p) || (m && m.ranged)));
}
