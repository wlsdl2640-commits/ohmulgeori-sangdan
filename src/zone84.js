/* 빌드 84 (12-08 대표님 「1 ㄱㄱ」): 구역 그림 → 건물 → 방
   · 구역 단추: 미궁도시 · 미궁탑 · 길드 본부. 미궁도시 · 길드 본부는 구역 그림(건물 모양 테두리: 평소 흰 선 · 누르면 금빛 + 살짝 밝게, 휜 리본 이름표)을 먼저 보여 준다.
     건물을 누르면 빈 경치 쪽에 설명 창(폭 30% · ✕) → 「들어가기 ▶」로 그 방(옛 장소 화면). 방에서는 「◀ 구역으로」.
   · 미궁탑 안 = 4층 칸(g10 · 12-08): 꼭대기 비행장 / 2층 대성당 · 협회장 접견실 · 마탑 / 1층 대장간 · 로비 · 도서관 / 지하1 물류창고 · 화물 하역장 · 미궁 출발 로비 · 승강기 점검실.
     좌우 = 같은 층 옆 칸, 위아래 = 가운데 칸에서만. 로비에 「광장으로 나가기」.
   · 그림: data-zone84.js(ZONE84_IMG · ROOM84 — tools/saved/zone83/export_zone84.py). 경계선 tools/saved/zone83/poly_t1.py · idx_gz3.png.
   · 시설 메뉴(12-08 확정): 스킬북 조합을 마탑에서 도서관으로. */

/* ── 방 그림 · 새 방 ── */
for (const k in ROOM84) { const im = new Image(); im.onload = () => { HQ_ART[k] = im; HQ.views = {}; }; im.src = ROOM84[k]; }
Object.assign(FLOOR_INFO, {
  t_air:    { name: '미궁탑 비행장', win: null, art: 't_air' },
  t_office: { name: '협회장 접견실', win: null, art: 't_office' },
  t_store:  { name: '협회 물류창고', win: null, art: 't_store' },
  t_dock:   { name: '화물 하역장', win: null, art: 't_dock' },
  t_depart: { name: '미궁 출발 로비', win: 'exp', art: 't_depart' },
  t_lift:   { name: '승강기 점검실', win: null, art: 't_lift' }
});
Object.assign(FLOOR_INFO.assoc, { art: 't_lobby', name: '미궁탑 로비' });
FLOOR_INFO.smithy.art = 't_smithy'; FLOOR_INFO.library.art = 't_library'; FLOOR_INFO.temple.art = 't_temple'; FLOOR_INFO.tower.art = 't_tower';
FLOOR_INFO.warehouse.art = 'g_store'; FLOOR_INFO.shop.art = 'g_hall'; FLOOR_INFO.kitchen.art = 'g_kitchen'; FLOOR_INFO.alchemy.art = 'g_alch';
FLOOR_INFO.training.art = 'g_train'; FLOOR_INFO.pen.art = 'g_pen'; FLOOR_INFO.farm.art = 'g_farm'; FLOOR_INFO.stable.art = 'g_stable';
const T84_NEW = ['t_air', 't_office', 't_store', 't_dock', 't_depart', 't_lift'];
HQ_ZONES.tower.ids.push(...T84_NEW); HQ_ZONES.tower.open.push(...T84_NEW);
HQ_ZONES.city.name = '미궁도시';
HQ_ZONE_IDS.splice(0, HQ_ZONE_IDS.length, 'city', 'tower', 'guild');

/* ── 미궁탑 칸 ── */
const T84_GRID = [[null, null, 't_air', null], [null, 'temple', 't_office', 'tower'], [null, 'smithy', 'assoc', 'library'], ['t_store', 't_dock', 't_depart', 't_lift']];
const T84_FLOOR = ['꼭대기', '2층', '1층', '지하1'], T84_MID = 2;
const t84Pos = id => { for (let r = 0; r < 4; r++) { const c = T84_GRID[r].indexOf(id); if (c >= 0) return [r, c]; } return null; };
const t84At = (r, c) => (T84_GRID[r] && T84_GRID[r][c]) || null;

/* ── 구역 그림 ── */
const Z84 = {
  city: { src: ZONE84_IMG.city, idx: ZONE84_IMG.cityIdx, pop: 'tr', spots: [
    { n: '서책거리', c: [95, 134], d: '가운데고리 왼쪽 · 헌책방 골목 · 지도 · 나침반 가게 · 루미너스교 구호원' },
    { n: '원로길', c: [598, 133], d: '가운데고리 오른쪽 · 펜브란 회관 · 창립 길드 기념뜰 · 외국 상회 숙소' },
    { n: '벽그늘길', c: [149, 197], d: '바깥고리 왼쪽 · 우리 길드 본부 골목 · 잡화 수선점 · 뒷골목 시궁창거리(떠돌이 상인이 온 날만)', map: 'guild', go: '길드 본부로 ▶' },
    { n: '수레거리', c: [542, 197], d: '바깥고리 오른쪽 · 수레 공방 · 리오베른 채석반 사무소 · 타르네브 운송 차고' },
    { n: '화덕거리', c: [71, 316], d: '놋등강 남쪽 · 선술집 · 공동 화덕 · 먹거리 노점', key: 'tavern0' },
    { n: '나루시장', c: [615, 316], d: '놋등강 남쪽 · 항구 · 곡물 노점 · 나룻배 선착장', key: 'port0' },
    { n: '큰문광장', c: [349, 160], d: '미궁탑 앞 광장 — 도시 행사 자리' },
    { n: '미궁탑', c: [352, 96], d: '모험가 협회 · 대장간 · 도서관 · 대성당 · 마탑 · 미궁 출발 로비', key: 'assoc0' },
    { n: '석상대교', c: [345, 300], d: '다리 + 바깥 성문 · 도시 알림판 · 성문 경비초소 · 수레 대기터' }] },
  guild: { src: ZONE84_IMG.guild, idx: ZONE84_IMG.guildIdx, pop: 'bl', spots: [
    { n: '창고', id: 'warehouse', d: '메인 창고 · 창고 1~10' }, { n: '길드 본부', id: 'shop', d: '로비 · 숙소 · 모험가 · 원정대' },
    { n: '주방', id: 'kitchen', d: '도시락 만들기' }, { n: '연금술 연구실', id: 'alchemy', d: '물약 · 치료약 만들기' },
    { n: '훈련소', id: 'training', d: '숙련 배우기 · 훈련' }, { n: '사육장', id: 'pen', d: '펫 · 알 부화' },
    { n: '재배소', id: 'farm', d: '약초 기르기' }, { n: '마구간', id: 'stable', d: '말 · 마차 · 탈것' }] }
};
HQ.map = 'guild';
const ZM = { el: null, cv: null, g: null, sel: -1, tf: null, px: {}, dn: null, drag: 0 };
function z84Load(z) {
  const Z = Z84[z]; if (Z.loading) return; Z.loading = 1;
  const a = new Image(), b = new Image(); let n = 0;
  const done = () => { if (++n < 2) return;
    const W = a.width, H = a.height, [c, x] = mkCanvas(W, H); x.drawImage(b, 0, 0); const ix = x.getImageData(0, 0, W, H).data;
    x.clearRect(0, 0, W, H); x.drawImage(a, 0, 0); const src = x.getImageData(0, 0, W, H).data;
    Z.spots.forEach((s, k) => {
      const v = (k + 1) * 20, m = new Uint8Array(W * H); let sx = 0, sy = 0, sn = 0, y1 = 0;
      for (let i = 0; i < W * H; i++) if (Math.abs(ix[i * 4] - v) < 6) { m[i] = 1; sx += i % W; const yy = (i / W) | 0; sy += yy; sn++; if (yy > y1) y1 = yy; }
      s.m = m; if (!s.c) s.c = [Math.round(sx / sn), Math.min(Math.round(sy / sn) + 14, y1 - 8)];
      const d1 = z84Dil(m, W, H), d2 = z84Dil(d1, W, H);
      const mk = (c0, c1, c2) => { const [cc, xx] = mkCanvas(W, H), id = xx.createImageData(W, H), o = id.data;
        for (let i = 0; i < W * H; i++) { let q = null; if (d2[i] && !d1[i]) q = c2; else if (d1[i] && !m[i]) q = c1; else if (m[i] && z84Edge(m, i, W, H)) q = c0; if (q) { o[i * 4] = q[0]; o[i * 4 + 1] = q[1]; o[i * 4 + 2] = q[2]; o[i * 4 + 3] = 255; } }
        xx.putImageData(id, 0, 0); return cc; };
      s.ra = mk([255, 241, 176], [232, 182, 74], [58, 36, 18]); s.rw = mk([234, 235, 238], [192, 194, 200], [40, 40, 46]);
      const [cc, xx] = mkCanvas(W, H), id = xx.createImageData(W, H);
      for (let i = 0; i < W * H; i++) if (m[i]) { for (let j = 0; j < 3; j++) id.data[i * 4 + j] = src[i * 4 + j]; id.data[i * 4 + 3] = 255; }
      xx.putImageData(id, 0, 0); s.cut = cc;
    });
    Z.im = a; Z.ready = 1; if (HQ.map === z) z84Show(); };
  a.onload = done; b.onload = done; a.src = Z.src; b.src = Z.idx;
}
function z84Dil(m, W, H) { const o = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i]) { o[i] = 1; continue; }
  for (let dy = -1; dy <= 1 && !o[i]; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && m[Y * W + X]) { o[i] = 1; break; } } } return o; }
function z84Edge(m, i, W, H) { const x = i % W, y = (i / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || !m[Y * W + X]) return true; } return false; }

function z84Init() {
  if (ZM.el) return;
  const st = $('stage'), el = document.createElement('div'); el.className = 'zmap84'; el.id = 'zmap84';
  el.innerHTML = '<canvas aria-label="구역 그림. 건물을 누르면 설명이 떠요."></canvas><div class="zrib84"></div><div class="zpop84" hidden></div><button type="button" class="zsw84" hidden></button><div class="zhint84" hidden aria-hidden="true">◀ 끌어서 보기 ▶</div>';
  st.insertBefore(el, $('zonebar')); ZM.el = el; ZM.cv = el.querySelector('canvas'); ZM.g = ZM.cv.getContext('2d');
  const bk = document.createElement('button'); bk.type = 'button'; bk.className = 'zback84'; bk.id = 'zback84'; bk.hidden = true; st.insertBefore(bk, $('zonebar'));
  bk.addEventListener('click', () => { if (!S) return; sfx('open'); z84Back(); });
  const tn = document.createElement('div'); tn.className = 'tnav84'; tn.id = 'tnav84'; tn.hidden = true; st.insertBefore(tn, $('zonebar'));
  tn.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && S) { sfx('open'); hqGo(b.dataset.go); renderFloors(); } });
  ZM.cv.addEventListener('click', e => { if (ZM.drag) { ZM.drag = 0; return; } if (S) z84Tap(e.clientX, e.clientY); });
  // 12-10 세로 폰: 좌우로 끌기 (6칸 넘게 움직이면 끌기 — 손을 떼도 건물을 누른 것으로 치지 않는다)
  ZM.cv.addEventListener('pointerdown', e => { const T = ZM.tf; if (!T || T.lo == null || !T.lo) return; ZM.dn = { x: e.clientX, ox: T.ox, mv: 0 }; });
  ZM.cv.addEventListener('pointermove', e => { const d = ZM.dn, T = ZM.tf; if (!d || !T) return; const dx = (e.clientX - d.x) / T.zr;
    if (!d.mv && Math.abs(dx) < 6) return; d.mv = 1; if (S && S.flags) S.flags.pan84 = 1; ZM.px[HQ.map] = d.ox + dx; z84Show(); });
  const up = () => { if (ZM.dn && ZM.dn.mv) ZM.drag = 1; ZM.dn = null; setTimeout(() => { ZM.drag = 0; }, 60); };
  ZM.cv.addEventListener('pointerup', up); ZM.cv.addEventListener('pointercancel', up); ZM.cv.addEventListener('pointerleave', () => { if (ZM.dn) up(); });
  el.querySelector('.zsw84').addEventListener('click', e => { e.stopPropagation(); const Z = Z84[HQ.map]; if (!S || !Z || !Z.sw) return; sfx('open'); HQ.map = Z.sw[0]; ZM.sel = -1; z84Show(); });
  el.querySelector('.zpop84').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.x) { ZM.sel = -1; z84Show(); return; }
    const s = Z84[HQ.map].spots[ZM.sel]; if (!s) return; sfx('open'); z84Enter(s);
  });
  window.addEventListener('resize', () => { if (HQ.map) z84Show(); });
}
function z84Tf() {   // 그림을 화면에 꽉 채우기 (가운데 맞춤) — 좌표는 #app zoom 앞 CSS 화소, zr = zoom 배율
  const Z = Z84[HQ.map], el = ZM.el, r = el.getBoundingClientRect(), rw = el.offsetWidth || 1, rh = el.offsetHeight || 1, zr = r.width / rw || 1, dpr = window.devicePixelRatio || 1, W = Z.im.width, H = Z.im.height;
  if (rh > rw) {   // 12-10 세로 폰: 높이에 꽉 차게 · 좌우는 손가락으로 끌어 본다(ZM.px = 구역마다 기억한 왼쪽 끝)
    const k = rh / H, lo = Math.min(0, rw - W * k), px = ZM.px[HQ.map], ox = Math.max(lo, Math.min(0, px == null ? lo / 2 : px));
    ZM.px[HQ.map] = ox; return { k, ox, oy: 0, rw, rh, zr, dpr, lo };
  }
  const k = (Z.fit === 'contain' ? Math.min : Math.max)(rw / W, rh / H); return { k, ox: (rw - W * k) / 2, oy: (rh - H * k) / 2, rw, rh, zr, dpr };
}
function z84Show() {
  z84Init(); const z = HQ.map, Z = Z84[z]; if (!Z.ready) { z84Load(z); return; }
  const T = ZM.tf = z84Tf(), cv = ZM.cv, g = ZM.g, D = T.dpr * T.zr; cv.width = Math.round(T.rw * D); cv.height = Math.round(T.rh * D);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#120c08'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(D * T.k, 0, 0, D * T.k, D * T.ox, D * T.oy); g.imageSmoothingEnabled = false;
  g.drawImage(Z.im, 0, 0);
  Z.spots.forEach((s, i) => { if (i === ZM.sel) { g.drawImage(s.ra, 0, 0); g.globalAlpha = 0.18; g.globalCompositeOperation = 'lighter'; g.drawImage(s.cut, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    else { g.globalAlpha = 0.9; g.drawImage(s.rw, 0, 0); g.globalAlpha = 1; } });
  const Hd = Math.max(15, Math.round(T.rw * 0.029)), fs = Math.max(8, Math.round(Hd * 0.33));
  ZM.el.querySelector('.zrib84').innerHTML = Z.spots.map(s => { const n = s.n, long = n.length > 5, base = Math.round(Hd * 130 / 44), w = long ? Math.round(base * 1.06) : Math.max(base, Math.round(n.length * fs * 1.05 / (1 - 2 * 0.156)) + 4);
    const kx = long ? Math.min(1, (w * (1 - 2 * 0.156) - 2) / (n.length * fs * 0.98)) : 1;
    return `<span class="zr84" style="left:${T.ox + s.c[0] * T.k}px;top:${T.oy + s.c[1] * T.k}px;width:${w}px;height:${Hd}px;font-size:${fs}px;padding-top:${Math.round(Hd * 0.25)}px;line-height:${Math.round(Hd * 0.41)}px;background-image:url(${ZONE84_IMG.rib})"><b style="transform:scaleX(${kx.toFixed(2)})">${esc(n)}</b></span>`; }).join('');
  ZM.el.querySelector('.zhint84').hidden = !(T.lo && !(S.flags && S.flags.pan84));   // 12-10 세로 폰: 한 번 끌 때까지만
  const sw = ZM.el.querySelector('.zsw84'); sw.hidden = !Z.sw; if (Z.sw) sw.textContent = Z.sw[1];
  const pop = ZM.el.querySelector('.zpop84'), s = Z.spots[ZM.sel];
  pop.className = 'zpop84 ' + Z.pop;
  if (!s) { pop.hidden = true; return; }
  const go = z84Target(s);
  pop.innerHTML = `<button type="button" class="x" data-x="1" aria-label="닫기">✕</button><b>${esc(s.n)}</b><span>${esc(s.d)}</span>` + (go ? `<button type="button" class="go">${esc(go)}</button>` : '<small>아직 들어갈 곳이 없어요</small>');
  pop.hidden = false;
}
function z84Target(s) {   // 들어가기 단추 글
  if (s.map) return s.go;
  if (s.key) return '들어가기 ▶';
  if (s.id) return hqPlaces('all').some(f => f.id === s.id) ? '들어가기 ▶' : (S.bld[s.id] != null ? '건설하기 ▶' : '들어가기 ▶');
  return null;
}
function z84Tap(cx, cy) {
  const Z = Z84[HQ.map], T = ZM.tf; if (!Z || !Z.ready || !T) return;
  const r = ZM.cv.getBoundingClientRect(), x = Math.floor(((cx - r.left) / T.zr - T.ox) / T.k), y = Math.floor(((cy - r.top) / T.zr - T.oy) / T.k), W = Z.im.width;
  const k = x < 0 || y < 0 || x >= W || y >= Z.im.height ? -1 : Z.spots.findIndex(s => s.m[y * W + x]);
  ZM.sel = k === ZM.sel ? -1 : k; if (k >= 0) sfx('open'); z84Show();
}
function z84Enter(s) {
  if (s.map) { HQ.map = s.map; ZM.sel = -1; _hqZone84(s.map); renderFloors(); return; }
  const key = s.key || (s.id + '0');
  if (!hqPlaces('all').some(f => f.key === key)) { ZM.sel = -1; z84Show(); openWin('b', { b: s.id }); return; }   // 아직 안 지은 건물 → 건설 창
  HQ.map = null; ZM.sel = -1; hqGo(key, true); renderFloors();
}
function z84Back() {
  const z = HQ.zone === 'guild' ? 'guild' : HQ.zone === 'gul' ? (K84_SUB[hqPlace(HQ.cur).id] || 'gul') : 'city';
  HQ.map = z; _hqZone84(z); renderFloors();
}

/* ── 기존 길에 끼우기 ── */
const _hqZone84 = hqZone;
hqZone = function (z) {   // eslint-disable-line no-func-assign
  if (z === 'tower') { HQ.map = null; _hqZone84(z); hqGo('assoc0', true); return; }
  HQ.map = z; ZM.sel = -1; _hqZone84(z);
};
const _hqStep84 = hqStep;
hqStep = function (d) {   // eslint-disable-line no-func-assign
  if (HQ.map) return;
  if (HQ.zone !== 'tower') { _hqStep84(d); return; }
  const f = hqPlace(HQ.cur), p = t84Pos(f.id); if (!p) { hqGo('assoc0'); return; }
  const to = t84At(p[0], p[1] + d); if (to) hqGo(to + '0');
};
const _drawHQ84 = drawHQ;
drawHQ = function (now, vt) { if (HQ.map) return; _drawHQ84(now, vt); };   // eslint-disable-line no-func-assign
const _renderFloors84 = renderFloors;
renderFloors = function () {   // eslint-disable-line no-func-assign
  if (S) k84Zones();
  _renderFloors84();
  if (!S) return;
  z84Init();
  const st = $('stage'), on = !!HQ.map;
  st.classList.toggle('zmap-on', on); ZM.el.hidden = !on;
  const bk = $('zback84'), tn = $('tnav84');
  bk.hidden = on; bk.textContent = HQ.zone === 'guild' ? '◀ 길드 본부 구역' : HQ.zone === 'gul' ? '◀ 굴턱 마을' : HQ.zone === 'tower' ? '⇦ 광장으로 나가기' : '◀ 미궁도시';
  if (on) { tn.hidden = true; z84Show(); return; }
  if (HQ.zone !== 'tower') { tn.hidden = true; return; }
  // 미궁탑: 장소 판을 4층 칸 화살표로 바꾼다
  const f = hqPlace(HQ.cur), p = t84Pos(f.id), nm = id => FLOOR_INFO[id].name;
  const nav = (id, cls, arrow) => id ? `<button type="button" class="pnav ${cls}" data-go="${id}0" aria-label="${esc(nm(id))}(으)로"><i class="parr" style="background-image:url(${Q_ARROW})"></i><span class="pn">${esc(nm(id))}</span></button>`
    : `<button type="button" class="pnav ${cls}" disabled aria-hidden="true"><i class="parr" style="background-image:url(${Q_ARROW})"></i><span class="pn">&nbsp;</span></button>`;
  const L = p ? t84At(p[0], p[1] - 1) : 'assoc', R = p ? t84At(p[0], p[1] + 1) : null;
  const html = nav(L, 'prev') + `<button type="button" class="ptab" data-pwin="${f.id}" aria-label="${esc(f.name)} 창 열기"><span class="pnm">${esc(f.name)}</span><small>${p ? T84_FLOOR[p[0]] : '1층 · 로비 옆'}${FLOOR_INFO[f.id].win ? '' : ' · 둘러보기'}</small></button>` + nav(R, 'next');
  if (html !== UI.pbar) { $('placebar').innerHTML = html; UI.pbar = html; }
  let t = '';
  if (p && p[1] === T84_MID) {
    if (p[0] > 0) { const u = T84_GRID[p[0] - 1][T84_MID]; t += `<button type="button" class="tn84 up" data-go="${u}0">▲ ${esc(T84_FLOOR[p[0] - 1])} · ${esc(nm(u))}</button>`; }
    if (p[0] < 3) { const dn = T84_GRID[p[0] + 1][T84_MID]; t += `<button type="button" class="tn84 dn" data-go="${dn}0">▼ ${esc(T84_FLOOR[p[0] + 1])} · ${esc(nm(dn))}</button>`; }
  }
  if (f.id === 'assoc') t += '<button type="button" class="tn84 shop" data-go="gearshop0">협회 장비 상점</button><button type="button" class="tn84 shop2" data-go="potshop0">협회 포션 상점</button>';
  tn.innerHTML = t; tn.hidden = !t;
};
HQ.zone = 'guild';

/* ── 시설 메뉴: 스킬북 조합은 도서관으로 (마탑은 룬 · 장비 마법만) ── */
towerBox = function () { return _towerBox78() + letheBox(); };   // eslint-disable-line no-func-assign
{ const _lib84 = BLD_BOX.library; BLD_BOX.library = () => _lib84() + recipeBox82(); }

/* ── 미궁도시 장소 다섯 (회의 g12 · 12-08 팀장 확정) ── 방 그림 c_* · 인물은 이름 · 인사만(정면 대기 그림은 다음 차례) */
const C84 = {
  c_map:    { n: '지도방', who: '에드윈 마로크', fr: 'edwin', tag: '서책거리 지도상', lines: [['n', '어서 오세요. 서책거리 지도상 에드윈 마로크예요.'], ['n', '마스터, 오늘 살피실 계층의 지도를 펼쳐 드릴까요?']],
    menu: () => [['dex', '도감', '몬스터 · 장비 · 스킬 기록'], ['map', '지도 보기', '열린 계층 · 원정 목적지']] },
  c_hall:   { n: '창립 기념관', who: '비올라 벤트리', fr: 'viola', tag: '모험가 협회 기록관', lines: [['n', '어서 오십시오. 협회 기록관 비올라 벤트리입니다.'], ['n', '마스터, 은퇴한 모험가들의 기록을 보관하고 있습니다.']],
    menu: () => [['hall', '명예의 전당', '은퇴한 길드원 · 길드 보너스'], ['achv', '업적', '길드가 이룬 일']] },
  c_garage: { n: '타르네브 차고', who: '로렌츠 브레넬', fr: 'lorenz', tag: '타르네브 운송반장', lines: [['n', '어서 오시오. 타르네브 운송반장 로렌츠 브레넬이오.'], ['n', '왕국으로 가는 수레는 아직 손보는 중이오. 다 되면 부르겠소.']],
    menu: () => [] },
  c_notice: { n: '광장 알림터', who: '클레어 렌브룩', fr: 'claire', tag: '광장 안내원', lines: [['n', '어서 오세요! 광장 안내원 클레어 렌브룩이에요.'], ['n', '마스터, 광장에 새로 붙은 소식부터 보세요.']],
    menu: () => [], box: () => { const L = evState().filter(x => !x.done && x.type !== 'merchant'); return L.length ? L.map(x => eventCard(x.id)).join('') : '<div class="card"><div class="sub muted">지금 붙은 행사 소식이 없어요. 축제 · 둥지 · 희귀종 소식이 오면 여기에 붙어요.</div></div>'; } },
  c_gate:   { n: '성문초소', who: '제라드 페릭', fr: 'gerard', tag: '바깥 성문 경비대원', lines: [['n', '바깥 성문 경비대원 제라드 페릭입니다.'], ['n', '성문을 지나면 바깥고리입니다. 길은 알림판에서 보실 수 있습니다.']],
    menu: () => [['co_wx', '도시 알림판', '날씨 · 계절 · 오늘의 바깥']] }
};
const C84_SPOT = { 0: 'c_map', 1: 'c_hall', 3: 'c_garage', 6: 'c_notice', 8: 'c_gate' };
for (const id in C84) { FLOOR_INFO[id] = { name: C84[id].n, win: 'c84:' + id, art: id }; HQ_ZONES.city.ids.push(id); HQ_ZONES.city.open.push(id); }
for (const i in C84_SPOT) Z84.city.spots[i].key = C84_SPOT[i] + '0';
WIN_TITLE.c84 = '미궁도시';
{ const _hqOpen84 = hqOpen;
  hqOpen = function (h) { if (h && h.win && h.win.startsWith('c84:')) { openWin('c84', { p: h.win.slice(4) }); return; } _hqOpen84(h); };   // eslint-disable-line no-func-assign
}
PANELS.c84 = w => {
  const P = C84[w.p]; if (!P) return '';
  if (!UI.tkl84 || UI.tkl84.k !== w.p) UI.tkl84 = { k: w.p, i: 0 };
  const L = P.lines, i = Math.min(UI.tkl84.i, L.length - 1), me = L[i][0] === 'p', who = me ? (talkSpeaker(null) || {}).name || '우리 길드' : P.who;
  const txt = L[i][1].replace(/{p}/g, who).replace(/{g}/g, S.company || '우리 길드');
  const rows = [['talk', '대화하기', '인사 · 이야기'], ['', '의뢰', '이 인물의 부탁 (준비 중)', 1], ...P.menu()].map(([id, n, d, off]) =>
    `<button type="button" class="li c84b${off ? ' dim' : ''}"${off ? ' disabled' : ` data-act="${id === 'talk' ? 'c84talk' : 'sub'}" data-id="${id}" data-k="${w.p}"`}><div class="grow stack"><b>${esc(n)}</b><span class="sub">${esc(d)}</span></div></button>`).join('');
  const body = `<div class="card"><div class="h">${esc(P.n)}</div><div class="sub">${esc(P.who)} · ${esc(P.tag)}</div></div><div class="list">${rows}</div>` + (P.box ? P.box() : '');
  // 12-09 정면 대기 그림(FRONT82_DATA[P.fr])이 있는 인물만 — 그림 자리는 시설 창(talk82 .tkl-fig)과 같다
  const D = P.fr && typeof FRONT82_DATA !== 'undefined' && FRONT82_DATA[P.fr];
  const fig = D ? `<div class="tkl-fig" style="background-image:url(${D.src});--fw:${D.w}px;--fh:${D.h}px;--fe:-${D.w * D.n}px"></div>` : '';
  const npc = `<div class="tkl-n" style="background-image:url(${ROOM84[w.p] || ''})"><div class="tkl-tag"><b>${esc(P.who)}</b><span>${esc(P.tag)}</span></div>${fig}
    <div class="tkl-box${me ? ' me' : ''}"><b>${esc(who)}</b><div>${esc(txt)}</div><div class="tkl-ft"><span>${i + 1} / ${L.length}</span><button type="button" class="btn sm gold" data-act="c84talk" data-k="${w.p}">${i + 1 < L.length ? '다음 ▸' : '처음부터'}</button></div></div></div>`;
  return `<div class="tkl"><div class="tkl-w">${body}</div>${npc}</div>`;
};
Object.assign(ACT, { c84talk: d => { const n = C84[d.k].lines.length, c = UI.tkl84 && UI.tkl84.k === d.k ? UI.tkl84.i : 0; UI.tkl84 = { k: d.k, i: (c + 1) % n }; } });
// 대화 창 뒤 방 그림도 새 그림으로
Object.assign(ROOM_ART, { smithy: ROOM84.t_smithy, library: ROOM84.t_library, temple: ROOM84.t_temple, tower: ROOM84.t_tower, warehouse: ROOM84.g_store, kitchen: ROOM84.g_kitchen, alchemy: ROOM84.g_alch, pen: ROOM84.g_pen, stable: ROOM84.g_stable, farm: ROOM84.g_farm, training: ROOM84.g_train });

/* ── 미궁탑 둘러보기 방 다섯에 인물 · 메뉴 (회의 g13 · 12-09 팀장 확정) ── 접견실 = 길드 랭크 심사 · 후원, 나머지는 대화만 */
Object.assign(C84, {
  t_air:    { n: '미궁탑 비행장', who: '발터 베인록', fr: 'walter', tag: '미궁탑 비행장 관리인', lines: [['n', '마스터, 바깥 왕국의 연락선이 닿는 곳입니다.'], ['n', '사절이 내리면 제가 협회 로비로 안내합니다.']], menu: () => [] },
  t_office: { n: '협회장 접견실', who: '콘래드 모웰', fr: 'conrad', tag: '모험가 협회 마스터', lines: [['n', '허허, 왔구먼 마스터! 어서 들어오게.'], ['n', '심사 받으려면 원정 기록부터 두둑이 챙겨 오게나!']],
    menu: () => [['co_rank', '길드 랭크 심사', 'F ~ S 랭크 · 랭크마다 열리는 것'], ['co_spon', '길드 후원', '후원 단계 · 혜택']] },
  t_store:  { n: '협회 물류창고', who: '아델라 크레븐트', fr: 'adela', tag: '협회 물류창고지기', lines: [['n', '짐 찾으러 왔수? 길드 이름부터 대 보슈.'], ['n', '꼬리표만 맞으면 상자째 번쩍 들어다 드리리다!']], menu: () => [] },
  t_dock:   { n: '화물 하역장', who: '그렌 타우벨', fr: 'gren', tag: '모험가 협회 화물 구역 관리인', lines: [['n', '미궁에서 올라온 짐은 여기서 내립니다.'], ['n', '창고로 갈 짐부터 수레에 옮깁니다.']], menu: () => [] },
  t_lift:   { n: '승강기 점검실', who: '니나 슈펠트', fr: 'nina', tag: '모험가 협회 마법공학 기술자', lines: [['n', '잠깐만요. 마나 압력부터 볼게요.'], ['n', '바늘이 안정되면 승강기를 다시 움직여요.']], menu: () => [] }
});
for (const id of ['t_air', 't_office', 't_store', 't_dock', 't_lift']) { FLOOR_INFO[id].win = 'c84:' + id; ROOM84[id] = ROOM84[id] || ''; }

/* ── 시설 인물 의뢰 첫 묶음 (회의 g14 · 12-09) ── sq82 틀(reach · kill · deliver)을 시설 창 왼쪽 맨 위 카드로
   보상: 브루노 1,200G + 숫돌 1(내구도 수리 whetstone — 12-10 「숫돌 없음」은 팀장 착오라 g14대로 넣음) · 이사벨 1,600G(+ 스킬북 조합 할인 — 미정) · 소피아 1,200G(+ 고를 것) · 유디트 2,200G + 들판 우두머리의 증표(룬 새기기 재료) */
const FQ84 = {
  smithy:  { who: '브루노 케셀른', title: '엄니 자국', ask: '방패에 난 금이 멧돼지 엄니 자국 같네.', end: '이제 어디를 덧대야 할지 알겠네.', gold: 1200, items: { whetstone: 1 },
    steps: [{ t: 'kill', m: 'boar', n: 8, txt: '평원의 멧돼지 여덟 마리를 잡아 주게.', done: '수고했네. 이제 엄니 끝을 대 보면 알겠군.' },
            { t: 'deliver', it: 'boar_tusk', n: 4, txt: '멧돼지 엄니 네 개를 가져다주게.', done: '금이 난 자리에 엄니 끝이 꼭 들어맞는군.' }] },
  library: { who: '이사벨 로더넬', title: '메아리 길목', open: 'canyon', ask: '두 원정대가 같은 길목을 다르게 적었어요.', end: '발소리가 묻히는 갈림길이라고 기록해 둘게요.', gold: 1600, items: {}, flag: 'rc84', flagTxt: '스킬북 조합 반값 1회',
    steps: [{ t: 'reach', f: 'canyon', st: 6, txt: '점토 협곡 2-6까지 길을 확인해 주세요.', done: '거기까지는 두 기록의 길이 같아요.' },
            { t: 'kill', m: 'canyon_cave_bat', n: 6, txt: '협곡박쥐 여섯 마리를 잡아 주세요.', done: '박쥐 소리가 잦아드니 동료 발소리가 들렸대요.' }] },
  temple:  { who: '소피아 웰도른', title: '찢긴 붕대', ask: '갈고리에 다친 분들이 오늘도 찾아왔어요.', end: '루미나의 빛이 돌아오는 길을 비추기를.', gold: 1200, items: { pot_s: 3 },
    steps: [{ t: 'deliver', it: 'scare_straw', n: 3, txt: '평원에서 마법 걸린 짚단 세 개를 가져다주세요.', done: '상처에 엉겨 붙어 있던 짚과 같아요.' },
            { t: 'kill', m: 'scare_c4', n: 8, txt: '갈고리든 허수아비 여덟 마리를 쓰러뜨려 주세요.', done: '이제 들판을 지나는 분들이 한결 안심하겠어요.' }] },
  tower:   { who: '유디트 렌바르트', title: '턱과 룬', open: 'antnest', ask: '룬판 상자가 자꾸 열려요. 잠깐, 적을게요.', end: '됐어요. 이제 상자를 들고 뛰어도 되겠어요.', gold: 2200, items: { crest_0: 1 },
    steps: [{ t: 'kill', m: 'ant_trapjaw', n: 6, txt: '덫턱개미 여섯 마리요. 턱을 어떻게 닫는지 봐 주세요.', done: '턱끝이 맞물린다고요? 잠깐, 적을게요.' },
            { t: 'deliver', it: 'ant_mandible', n: 4, txt: '개미 턱 네 개만요. 걸쇠에 맞춰 볼게요.', done: '이 각도면… 아, 딸깍 잠겨요. 적었어요.' }] }
};
const fqState = () => S.fq84 || (S.fq84 = {});
function fqOk(k) {
  const Q = FQ84[k], st = fqState()[k]; if (!st || st.done) return false; const s = Q.steps[st.s]; if (!s) return false;
  if (s.t === 'reach') return ((S.fields[s.f] && S.fields[s.f].best) || 0) >= s.st;
  if (s.t === 'kill') return sqKills(s.m) - (st.base || 0) >= s.n;
  return (S.inv[s.it] || 0) >= s.n;
}
function fqProg(k) {
  const Q = FQ84[k], st = fqState()[k], s = Q.steps[st.s];
  if (s.t === 'reach') return `${fno(FIELDS[s.f])}-${s.st}까지 (지금 ${(S.fields[s.f] && S.fields[s.f].best) || 0})`;
  if (s.t === 'kill') return `${MONS[s.m].name} ${Math.min(s.n, sqKills(s.m) - (st.base || 0))}/${s.n}`;
  return `${ITEMS[s.it].name} 창고 ${S.inv[s.it] || 0}/${s.n}`;
}
function fqCard(k) {
  const Q = FQ84[k]; if (!Q) return '';
  if (Q.open && !isUnlocked(Q.open)) return `<div class="card dim"><div class="h">의뢰 <small>잠김</small></div><div class="sub muted">${esc(FIELDS[Q.open].name)}이 열리면 ${esc(Q.who)}의 부탁이 생겨요.</div></div>`;
  const st = fqState()[k], rew = `${fmt(Q.gold)}G` + Object.entries(Q.items).map(([i, n]) => ` · ${ITEMS[i].name} ${n}개`).join('') + (Q.flagTxt ? ` · ${Q.flagTxt}` : '');
  if (!st) return `<div class="card hl"><div class="h">의뢰 · ${esc(Q.title)} <small>새 부탁</small></div><div class="sub">「${esc(Q.ask)}」</div><div class="sub muted">보상 ${rew}</div><div class="btns"><button type="button" class="btn sm gold" data-act="fq84" data-k="${k}">받기</button></div></div>`;
  if (st.done) return `<div class="card dim"><div class="h">의뢰 · ${esc(Q.title)} <small>끝냄</small></div><div class="sub muted">「${esc(Q.end)}」</div></div>`;
  const s = Q.steps[st.s], ok = fqOk(k);
  return `<div class="card hl"><div class="h">의뢰 · ${esc(Q.title)} <small>${st.s + 1}/${Q.steps.length}단계</small></div><div class="sub">「${esc(s.txt)}」</div><div class="sub ${ok ? 'ok-t' : 'muted'}">${esc(fqProg(k))}</div><div class="sub muted">보상 ${rew}</div>
    <div class="btns"><button type="button" class="btn sm${ok ? ' gold' : ''}" data-act="fq84" data-k="${k}"${ok ? '' : ' disabled'}>${s.t === 'deliver' ? '납품하고 보고' : '보고'}</button></div></div>`;
}
Object.assign(ACT, { fq84: d => {
  const k = d.k, Q = FQ84[k], A = fqState(); let st = A[k];
  if (!st) { const s0 = Q.steps[0]; A[k] = { s: 0, base: s0.t === 'kill' ? sqKills(s0.m) : 0 }; toast(`의뢰 「${Q.title}」를 받았어요.`); return; }
  if (st.done || !fqOk(k)) return;
  const s = Q.steps[st.s]; if (s.t === 'deliver') addTo(S.inv, s.it, -s.n);
  toast(`${Q.who}: 「${s.done}」`); st.s++;
  const nx = Q.steps[st.s];
  if (nx) { st.base = nx.t === 'kill' ? sqKills(nx.m) : 0; return; }
  st.done = 1; if (Q.flag) S.flags[Q.flag] = 1; S.gold += Q.gold; S.stats.earned += Q.gold; for (const i in Q.items) stashItem(i, Q.items[i], true);
  toast(`의뢰 「${Q.title}」 끝 · ${fmt(Q.gold)}G${Q.flagTxt ? ' · ' + Q.flagTxt : ''}${Object.keys(Q.items).length ? ' · ' + Object.entries(Q.items).map(([i, n]) => ITEMS[i].name + ' ' + n).join(' · ') : ''}`);
} });
{ const _pb84 = PANELS.b;
  PANELS.b = w => { const h = _pb84(w); if (!FQ84[w.b]) return h; const tag = '<div class="tkl-w">'; return h.includes(tag) ? h.replace(tag, tag + fqCard(w.b)) : fqCard(w.b) + h; };
}

/* ── 굴턱 마을 (12-10 대표님 「ㄱㄱ」) ── 3계층 개미굴이 열리면 구역 단추 「굴턱 마을」
   · 두 구역: 도시 구역(hub70/stay/city.png — MZ3 + 협회 꾸밈) · 화물 구역(stay/cargo.png 넓은 그림, 화면에 다 들어오게 contain) — 왼쪽 위 단추로 오간다
   · 누르는 곳 = 12-01 확정 테두리(hub70/mask · stay/rw_cargo*) · 방 그림 k_* = 픽셀랩(MZ3 그림체, ai-test/gul84)
   · 인물 일곱 = 정면 대기(anim19 ~ 25) + 인사 4줄(회의 g9 · 12-07 확정, 고를 것 1B · 2A · 3B) · 메뉴는 아직 대화만 */
HQ_ZONES.gul = { name: '굴턱 마을', ids: [], open: [] };
Object.assign(C84, {
  k_branch: { n: '모험가 협회 굴턱 지부', who: '니클라스 볼렌', fr: 'niklas', tag: '모험가 협회 굴턱 지부 서기', menu: () => [], lines: [
    ['n', '굴턱 지부 서기 니클라스 볼렌입니다.'], ['n', '협회 소식은 여기서 안내합니다.'], ['p', '의뢰를 보고 싶습니다.'], ['n', '이쪽으로 오십시오. 의뢰부터 안내하겠습니다.']] },
  k_store: { n: '협회 창고', who: '체스터 핀델', fr: 'chester', tag: '모험가 협회 창고지기', menu: () => [], lines: [
    ['n', '창고지기 체스터 핀델이라네. 꼬리표를 주게.'], ['n', '어디, 적힌 숫자를 한 번 더 보겠네.'], ['p', '같은 표를 두 번이나 보세요?'], ['n', '짐이 바뀌면 찾으러 온 사람만 고생하네.']] },
  k_warp: { n: '워프게이트', who: '프리다 놀턴', fr: 'frida', tag: '모험가 협회 워프게이트 기사', menu: () => [], lines: [
    ['n', '기사 프리다 놀턴. 보일러 점검은 끝났어.'], ['n', '마나 탱크도 이상 없어.'], ['p', '지나갈 때 조심할 게 있나요?'], ['n', '문 앞에서 멈추지 말고 쭉 지나가.']] },
  k_gate: { n: '성문', who: '가스파르 애시던', fr: 'gaspard', tag: '굴턱 마을 경비대 성문지기', menu: () => [], lines: [
    ['n', '어서 와! 성문지기 가스파르 애시던이야.'], ['n', '짐 실은 수레가 돌게 길을 좀 비워 줘.'], ['p', '그럼 어디로 비킬까요?'], ['n', '성벽 쪽으로 붙어. 천천히 들어와!']] },
  k_smithy: { n: '대장간', who: '디트리히 숄른', fr: 'dietrich', tag: '굴턱 마을 대장장이', menu: () => [], lines: [
    ['n', '장비 좀 보여 봐라. 이음새가 헐겁구나.'], ['n', '대장장이 디트리히 숄른이다. 자주 보는 마모다.'], ['p', '이 정도도 손볼 수 있어요?'], ['n', '손볼 수 있다. 이음새부터 조이면 된다.']] },
  k_inn: { n: '여관', who: '로잘린 베이크로프트', fr: 'rosalind', tag: '굴턱 마을 여관 주인', menu: () => [], lines: [
    ['n', '쉬어 가실래요? 여관 주인 로잘린 베이크로프트예요.'], ['n', '손님 얼굴을 보면 어느 방에 묵으셨는지 떠올라요.'], ['p', '{p}입니다. 방까지 다 기억하세요?'], ['n', '그럼요. 오늘 뵌 얼굴도 기억해 둘게요.']] },
  k_market: { n: '교역 광장', who: '쥘리에트 트레산', fr: 'juliette', tag: '굴턱 마을 상인회 장터지기', menu: () => [], lines: [
    ['n', '교역 광장은 처음이오? 쥘리에트 트레산이오.'], ['n', '팔러 온 분께는 배치도로 자리를 안내하오.'], ['p', '저는 물건을 사러 왔어요.'], ['n', '무얼 찾으시오? 가게가 있는 쪽을 짚어 드리겠소.']] },
  // 12-10 화물 엘리베이터 = 마르타 펜로크(12-03 확정 인물) · 인사 = 회의 g15(제미나이 빈 답으로 GPT 혼자) 그대로 · 직함은 지상 하역장 그렌과 겹치지 않게 「굴턱」
  k_lift: { n: '화물 엘리베이터', who: '마르타 펜로크', fr: 'marta', tag: '모험가 협회 굴턱 화물 관리인', menu: () => [], lines: [
    ['n', '화물 구역 관리인 마르타 펜로크예요. 짐 무게는요?'], ['n', '지상 하역장으로 보낼 짐엔 꼬리표가 필요해요.'], ['p', '짐승도 올려 보낼 수 있어요?'], ['n', '살아 있는 건 못 실어요. 알은 예외예요.']] }
});
const K84_SUB = { k_market: 'gul', k_branch: 'gul', k_inn: 'gul', k_smithy: 'gul', k_warp: 'gulc', k_store: 'gulc', k_lift: 'gulc', k_gate: 'gulc' };
for (const id in K84_SUB) { FLOOR_INFO[id] = { name: C84[id].n, win: 'c84:' + id, art: id }; HQ_ZONES.gul.ids.push(id); HQ_ZONES.gul.open.push(id); }
Z84.gul = { src: ZONE84_IMG.gul, idx: ZONE84_IMG.gulIdx, pop: 'br', sw: ['gulc', '⚙ 화물 구역 ▶'], spots: [
  { n: '교역 광장', key: 'k_market0', d: '상인회 장터지기 쥘리에트 트레산 · 골목마다 가게가 다른 큰 시장' },
  { n: '협회 지부', key: 'k_branch0', d: '모험가 협회 굴턱 지부 · 서기 니클라스 볼렌' },
  { n: '여관', key: 'k_inn0', d: '여관 주인 로잘린 베이크로프트' },
  { n: '대장간', key: 'k_smithy0', d: '대장장이 디트리히 숄른 · 장비 손보기' }] };
Z84.gulc = { src: ZONE84_IMG.gulc, idx: ZONE84_IMG.gulcIdx, pop: 'br', fit: 'contain', sw: ['gul', '🏘 도시 구역 ▶'], spots: [
  { n: '워프게이트', key: 'k_warp0', d: '모험가 협회 워프게이트 · 기사 프리다 놀턴' },
  { n: '협회 창고', key: 'k_store0', d: '모험가 협회 창고 · 창고지기 체스터 핀델' },
  { n: '화물 엘리베이터', key: 'k_lift0', d: '짐을 지상 협회 하역장으로 올려 보내는 승강기 · 관리인 마르타 펜로크' },
  { n: '성문', key: 'k_gate0', d: '굴턱 마을 경비대 · 성문지기 가스파르 애시던 · 마을 밖으로' }] };
function k84Zones() {   // 개미굴이 열리면 「굴턱 마을」 단추
  const on = isUnlocked('antnest'), i = HQ_ZONE_IDS.indexOf('gul');
  if (on && i < 0) HQ_ZONE_IDS.push('gul'); else if (!on && i >= 0) HQ_ZONE_IDS.splice(i, 1);
  if (!on && HQ.zone === 'gul') { HQ.map = 'guild'; _hqZone84('guild'); }
}
// 12-10 화면 확인: 장소 창 제목 = 그 장소 이름(굴턱 방도 「미궁도시」로 나오던 것)
{ const _wt84 = winTitle;
  winTitle = function (w) { if (w && w.id === 'c84' && C84[w.p]) return C84[w.p].n; return _wt84(w); };   // eslint-disable-line no-func-assign
}
