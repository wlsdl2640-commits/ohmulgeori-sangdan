/* ───────── 빌드 82: 3층 개미굴 (11-29 대표님 「그대로 진행하고 둘 다 사용」 — 회의 c1 개미굴 · e10 레벨표 · decisions 15장) ─────────
   · 20칸 · Lv28 ~ 37 · 3-10 중간 우두머리 문지기 개미 Lv35(굴문을 막던 원반 머리) · 3-20 층 주인 굴의 여왕개미 Lv40(일개미를 계속 부른다)
   · 칸 이름(e10): 3-1 ~ 4 굴 입구 · 5 ~ 7 먹이길 · 8 ~ 9 애벌레방 · 10 굴문 · 11 ~ 15 병정 통로 · 16 ~ 20 여왕 둥지
   · 풍경: 3-1 ~ 3-9 = A 버섯 정원 굴(데이터 data-ant82.js) · 3-10 ~ 3-20 = B 육각 알방 · 큰 굴(문지기가 막던 굴문 너머) — canyon82.js의 칸 사이 이어짐을 그대로 쓴다
   · 그림 · 동작은 data-pxl78.js(export78.py — anim74 개미굴 10종, 11-25 고른 그림), 동작 갈래는 hd70.js
   · 정원 일개미(11-29 「1번으로」) · 부전나비 애벌레(b00) 동작은 anim82 — 번데기가 깨어나면 · 여왕이 부르면 일개미 */
const ANT82 = {
  ant_worker:     ['정원 일개미',       'quad', '#a83a1a', '#4a1a0a', 1.35, 1.25, 1.15, 1.05, 'monster|earth', [['bite', '작은 턱 물기', { mult: 1.3 }]],                                                     null,                    ['shell'],         null, ['bag', 'carry', 0]],   // 11-29 「일개미 1번으로」(plx73/workerant/01)
  ant_larva:      ['부전나비 애벌레',   'quad', '#d8e8f0', '#3a3430', 1.50, 0.95, 1.25, 0.75, 'beast|nature',  [['howl', '여왕 소리 흉내', { mul: 1.12, dur: 6 }]],                                          null,                    ['hide'],          ['부전나비 애벌레 살', '여왕개미 소리를 흉내 내며 개미에게 길러진 통통한 살.'], ['acc', 'hp', 0]],   // b00 — 여왕 소리를 흉내 내 곁의 개미를 북돋운다
  //               이름                 모양     몸색        어두운색    HP    공격  방어  빠르기 타입|속성        기술                                                                                         상태이상(맞힐 때)         부속품              마물육                                                 두루마리
  ant_soldier:    ['큰머리 병정개미',   'quad', '#9a3a1a', '#4a1a0a', 1.85, 1.40, 1.70, 0.85, 'monster|earth', [['guard', '큰머리 막아서기'], ['bite', '굽은 턱 물기']],                              ST69('bleed', 0.12, 5),  ['shell', 'ore'],  null, ['armor', 'def', 0.03]],
  ant_trapjaw:    ['덫턱개미',          'quad', '#3a3430', '#1a1614', 1.45, 1.55, 1.20, 1.15, 'monster|earth', [['gore', '덫턱 튕기기', { sta: { k: 'stun', p: 0.3, d: 1 } }]],                       ST69('stun', 0.08, 0.8), ['shell'],         null, ['weapon', 'crit', 0]],
  ant_honeypot:   ['꿀단지개미',        'quad', '#c8781a', '#6a3a10', 1.70, 1.20, 1.30, 0.80, 'monster|earth', [['shield', '꿀 보호막', { pct: 0.18 }]],                                              null,                    ['shell'],         ['꿀단지개미 꿀배', '호박빛 꿀을 가득 머금은 달큰한 배.'], ['acc', 'hp', 0]],
  ant_aphids:     ['진딧물 무리',       'quad', '#8ac84a', '#3a6a1a', 1.30, 1.05, 1.00, 1.00, 'beast|nature',  [['mend', '단물 나누기', { pct: 0.15 }]],                                               null,                    ['hide'],          ['진딧물 단물 알갱이', '개미가 키우던 진딧물의 단물이 굳은 알갱이.'], ['bag', 'carry', 0]],
  ant_pupa:       ['알방 번데기',       'quad', '#e8dcc0', '#8a7a5a', 1.60, 0.90, 1.50, 0.70, 'monster|earth', [['guard', '고치 굳히기'], ['summon', '깨어나기', { mon: ['ant_worker'], n: 1, max: 1, cd: 8 }]], null, ['hide', 'shell'], null, ['armor', 'hp', 0]],
  ant_antlion:    ['개미귀신',          'quad', '#b89a6a', '#5a4a2a', 1.75, 1.50, 1.40, 0.90, 'beast|earth',   [['bite', '모래 구덩이에서 솟기', { sta: { k: 'stun', p: 0.2, d: 1 } }]],                ST69('bleed', 0.15, 5),  ['hide', 'bone'],  ['개미귀신 살', '모래 속에서 버티던 단단한 살.'], ['weapon', 'atk', 0]],
  ant_fungus:     ['포자에 먹힌 개미',  'quad', '#8a7a6a', '#3a3430', 1.55, 1.35, 1.20, 0.95, 'monster|nature', [['miasma', '포자 번지기', { mult: 0.45 }]],                                          ST69('poison', 0.2, 6),  ['shell'],         null, ['acc', 'mres', 0]],
  ant_mimic:      ['개미 흉내 거미',    'quad', '#2a2a34', '#121218', 1.40, 1.60, 1.05, 1.30, 'beast|dark',    [['stab', '옆으로 돌아 덮치기']],                                                           ST69('bleed', 0.15, 5),  ['hide'],          ['흉내 거미 다리살', '개미인 척하던 거미의 쫄깃한 다리살.'], ['armor', 'eva', 0]],
  ant_gatekeeper: ['문지기 개미',       'quad', '#6a4a3a', '#2a1a14', 4.60, 1.70, 2.10, 0.85, 'monster|earth', [['gore', '원반 머리 돌진', { sta: { k: 'stun', p: 0.25, d: 1.2 } }], ['guard', '굴문 막기']], ST69('stun', 0.1, 1),  ['shell', 'ore'],  null, null],
  ant_queen:      ['굴의 여왕개미',     'quad', '#5a1a24', '#2a0a10', 8.80, 1.95, 2.10, 0.85, 'monster|earth', [['bite', '거대한 턱'], ['summon', '일개미 부르기', { mon: ['ant_worker'], n: 2, max: 99, cd: 8 }], ['quake', '천장 무너뜨리기', { mult: 0.8 }], ['howl', '페로몬 지휘', { mul: 1.15, dur: 3 }]], ST69('bleed', 0.2, 6), ['shell', 'bone'], ['여왕개미 알주머니살', '여왕개미의 크고 부드러운 알주머니 살.'], null]
};
ITEMS.ant_mandible = { name: '개미 턱', v: 64, w: 2, icon: 'ore', c: '#7a3a1a', desc: '3계층 개미굴 개미들의 단단한 턱. 개미굴 몬스터들의 공용 부속품.' };
const ANT82_BIG = { ant_gatekeeper: 3, ant_queen: 3 };
for (const [id, [name, plan, body, dark, mh, ma, md, spd, tag, sk, sta, mats, meat, scr]] of Object.entries(ANT82)) {
  MONS[id] = { name, plan, body, dark, len: 12, h: 6, mh, ma, md, spd, minS: 99, drops: [['ant_mandible', 1, ANT82_BIG[id] || 1]] };
  const [ty, el] = tag.split('|'); MONS[id].ty = ty.split(' '); MONS[id].el = el ? [el] : [];
  MONS[id].msk = sk.map(([tpl, nm, o], i) => Object.assign({}, MSK[tpl], o || {}, { id: tpl + i, tpl, name: nm || MSK[tpl].name }));
  if (sta) MONS[id].sta = sta;
  MAT_OF[id] = mats;
  if (meat) { const k = 'mm_' + id; ITEMS[k] = { name: meat[0], v: 34, w: 1, icon: (ITEMS.raw_meat && ITEMS.raw_meat.icon) || 'blob', c: '#c8783a', mmeat: id, desc: `${meat[1]} (마물육 — ${name})` }; }
  if (scr) DROP79.mon[id] = scr;
}
DROP79.boss.mid.ant_gatekeeper = { m: ['armor', 'def'], cat: { cat_vit: 0.07 }, whet: 0.15 };
DROP79.boss.lord.ant_queen = { m: ['weapon', 'atk'], cat: { cat_str: 0.05, cat_vit: 0.03, cat_int: 0.03, cat_agi: 0.03 }, whet: 0.4 };

// 칸마다 짝 [낮 주종, 낮 짝, 밤 주종, 밤 짝] — 개미는 무리로 덤빈다(무리표 pack20이 협곡보다 한 마리씩 많다)
const ANT82_PACK = { 1: ['ant_worker', 'ant_aphids'], 2: ['ant_worker', 'ant_soldier'], 3: ['ant_worker', 'ant_aphids'], 4: ['ant_worker', 'ant_soldier'],
  5: ['ant_honeypot', 'ant_worker'], 6: ['ant_worker', 'ant_fungus', 'ant_mimic', 'ant_worker'], 7: ['ant_antlion', 'ant_worker'], 8: ['ant_pupa', 'ant_worker'], 9: ['ant_pupa', 'ant_honeypot'],
  10: ['ant_soldier', 'ant_trapjaw'], 11: ['ant_soldier', 'ant_trapjaw'], 12: ['ant_trapjaw', 'ant_honeypot'], 13: ['ant_worker', 'ant_mimic'], 14: ['ant_fungus', 'ant_pupa'], 15: ['ant_larva', 'ant_worker'],
  16: ['ant_larva', 'ant_pupa'], 17: ['ant_trapjaw', 'ant_fungus', 'ant_mimic', 'ant_fungus'], 18: ['ant_soldier', 'ant_pupa'], 19: ['ant_honeypot', 'ant_soldier'] };
const ANT82_ST20 = {};
for (const [s, P] of Object.entries(ANT82_PACK)) for (const id of P) { const r = ANT82_ST20[id] || (ANT82_ST20[id] = [99, 0]); r[0] = Math.min(r[0], +s); r[1] = Math.max(r[1], +s); }
FIELDS.antnest = {
  no: 3, name: '개미굴', lv: 28, bg: 'antA_hd', tier: 0,
  desc: '굴턱 마을 아래로 끝없이 이어지는 거대한 개미굴. 버섯 정원과 알방을 지나면 문지기가 막은 굴문 너머에 여왕의 방이 있다.',
  mons: Object.keys(ANT82).filter(id => !ANT82_BIG[id]),
  bosses: ['ant_gatekeeper', null, null, null, 'ant_queen'],
  stages: 20, lvTab: [28, 28, 29, 29, 30, 30, 31, 31, 32, 34, 33, 34, 34, 35, 35, 36, 36, 37, 37, 40],   // e10: 3-10 문지기 = 칸 + 1 = Lv35 · 3-20 여왕은 표 그대로(lordX) = Lv40
  st20: ANT82_ST20,
  pack20: Array.from({ length: 20 }, (_, i) => [8, 13, 16, 18].includes(i + 1) ? [2, 4, 2, 4] : [2, 3, 2, 3]),
  same20: 0.75,
  lordX: { hp: 8.8, atk: 1.95, def: 2.1 },
  herbs: ['herb', 'mugwort'],
  bgSt: [[1, 'antA_hd'], [10, 'antB_hd']],
  next: 'forest'
};
const _st20Pack82 = st20Pack;
st20Pack = function (F, e, pool, extra) {   // eslint-disable-line no-func-assign
  const P = F === FIELDS.antnest && ANT82_PACK[e.stage]; if (!P) return _st20Pack82(F, e, pool, extra);
  const nt = isNight(), main = nt && P[2] ? P[2] : P[0], mate = nt && P[3] ? P[3] : P[1];
  const R = F.pack20[Math.max(0, Math.min(19, e.stage - 1))]; let n = e.mode === 'return' ? 1 : ri(nt ? R[2] : R[0], nt ? R[3] : R[1]); n = Math.min(5, n + (extra || 0));
  if (n < 2 || rnd() < (F.same20 || 0.75)) return Array(n).fill(main);
  const nb = Math.floor(n / 2); return Array(n - nb).fill(main).concat(Array(nb).fill(mate));
};
// 풍경 (canyon82.js — 칸 사이 이어짐 · 걸을 땅 띠)
for (const k of ['A', 'B']) {
  const id = 'ant' + k;
  HD_LD_UPS[id] = 0;
  BG_MAKERS[id + '_hd'] = () => buildWideHD(id, () => buildUnder('cave'));
  DAY_SKY[id + '_hd'] = DAY_SKY.valley;
  if (typeof ANT82_WALK !== 'undefined') HD_BG_WALK[id] = ANT82_WALK[id];
}
if (typeof CLIMATE !== 'undefined' && !CLIMATE.antnest) CLIMATE.antnest = { note: '땅속이라 비 · 눈이 들이치지 않는다', indoor: 1 };   // 날씨 없음 (던전처럼)
// 펫 먹이 (3층) · 소식
PET_FOOD79.pf_antnest = { exp: 320, aff: 7, need: { mm_ant_honeypot: 1, mm_ant_aphids: 1, mm_canyon_pool_toad: 1 }, buy: 420 };
ITEMS.pf_antnest = { name: '꿀단지 경단', v: 90, w: 1, icon: 'blob', c: '#e8a83a', petFood: 1, keep: 1, desc: '꿀단지개미 꿀배와 진딧물 단물 알갱이를 두꺼비 살과 빚은 펫 먹이. 펫 경험치 +320 · 호감도 +7.' };
for (const k of PET_IDS) PETS[k].likes = Object.keys(PET_FOOD79);
if (PLOG79.antnest) PLOG79.antnest[1] = '권장 Lv28 ~ 40 · 버섯 정원과 알방을 지나 굴문의 문지기를 넘으면 여왕의 방. 개미는 무리로 덤비니 여럿을 한 번에 치는 기술을, 여왕이 부르는 일개미에 대비할 것.';
// 계층 순서: 2층 점토 협곡 → 3층 개미굴 → 4 ~ 8층 원시림
if (!ALL_FIELDS.includes('antnest')) ALL_FIELDS.splice(ALL_FIELDS.indexOf('canyon') + 1, 0, 'antnest');
FIELDS.canyon.next = 'antnest';
// 문지기 개미 등장 (회의 c1 · 11-25 대표님 「녀석이 막고 있던 구멍에서 빠져나오면서 전투로 들어가는 출현 기믹」):
//   굴문(어두운 구멍) 앞을 머리로 막고 있다가 흙을 떨어뜨리며 몸을 빼낸다. 그동안(ANT82_EMERGE초) 첫 행동이 늦다. 한 싸움에 한 번.
const ANT82_EMERGE = { ant_gatekeeper: 1.8 };
const _fieldBoss82 = fieldBoss;
fieldBoss = function (F, stage, lv) {   // eslint-disable-line no-func-assign
  const f = _fieldBoss82(F, stage, lv), d = f && ANT82_EMERGE[f.id];
  if (d) { f.cd = (f.cd || 0) + d; f.emerge = d; }
  return f;
};
// 화면: k = 0 ~ 1 빠져나옴 · 1 ~ 1.6 굴문이 옅어짐 (처음 그린 때부터 잰다). 끝나면 null
function emerge82(S, f, t) {
  if (!f.emerge) return null; if (S[f.uid] == null) S[f.uid] = t;
  const k = (t - S[f.uid]) / f.emerge; return k < 1.6 ? k : null;
}
const EM82_E = k => { const a = Math.min(1, k); return 1 - Math.pow(1 - a, 2.2) + (a < 0.85 ? 0.018 * Math.sin(a * 40) : 0); };   // 몸을 꿈틀대며 빼낸다
function emerge82Draw(g, W, H, k, t) {   // 몬스터 쪽(scale(-dir) 뒤 — +x가 파티 쪽) 좌표. 굴문을 그리고 클립을 건다, 몸을 옮길 x를 돌려줌
  const cx = -W * 0.18, rx = W * 0.62, ry = H * 0.82, al = k < 1 ? 1 : Math.max(0, 1 - (k - 1) / 0.6);
  g.save(); g.globalAlpha = al;
  for (let yy = 0; yy < ry; yy += 1) { const hw = rx * Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)), x0 = Math.round(cx - hw), w = Math.max(1, Math.round(hw * 2));
    R(g, x0 - 2, -yy - 1, 2, 1, '#6a4a30'); R(g, x0 + w, -yy - 1, 2, 1, '#4a3222'); R(g, x0, -yy - 1, w, 1, yy > ry - 3 ? '#4a3222' : yy > ry - 7 ? '#2a1a10' : '#170e09');
    if (yy <= ry - 7 && w > 8) { R(g, x0, -yy - 1, 3, 1, '#2a1a10'); R(g, x0 + w - 3, -yy - 1, 3, 1, '#2a1a10'); } }   // 굴 안쪽 테두리를 조금 밝게
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + i * 0.14), sx = Math.round(cx - Math.cos(a) * (rx + 1)), sy = -Math.round(Math.sin(a) * (ry + 1)); R(g, sx - 2, sy - 2, 5, 4, '#5a3e28'); R(g, sx - 1, sy - 2, 3, 1, '#8a6a48'); }   // 굴문 가장자리 흙덩이
  R(g, Math.round(cx - rx * 0.7), -Math.round(ry) - 2, Math.round(rx * 1.4), 2, '#7a5a3a');
  g.restore();
  if (k >= 1) return 0;
  g.beginPath(); g.rect(cx, -H * 3, W * 4, H * 3 + 6); g.ellipse(cx, 0, rx, ry, 0, Math.PI, Math.PI * 2); g.clip();
  return (cx - W * 0.55) * (1 - EM82_E(k));
}
function emerge82Dirt(g, x, y, W, H, k, t, dir) {   // 세상 좌표 — 굴문 위에서 흙이 떨어지고, 다 빠져나오면 먼지
  const cx = x - dir * W * 0.18, rx = W * 0.62, ry = H * 0.82;
  if (k < 1.1) for (let i = 0; i < 9; i++) { const ph = (t * 1.4 + i * 0.37) % 1, px = Math.round(cx + (((i * 7) % 9) / 8 - 0.5) * rx * 1.3), py = Math.round(y - ry + ph * ry); R(g, px, py, 2, 2, i % 3 ? '#7a5a3a' : '#a8845a'); }
  if (k > 0.85 && k < 1.5) { const q = (k - 0.85) / 0.65, a = 1 - q; g.save(); g.globalAlpha = 0.7 * a;
    for (let i = 0; i < 6; i++) { const r = 3 + q * 10 + (i % 3) * 2, px = Math.round(x - dir * (i - 2.5) * W * 0.12), py = Math.round(y - 3 - q * 6 - (i % 2) * 3); R(g, px - r, py - Math.round(r / 2), r * 2, r, i % 2 ? '#b89a72' : '#9a7a56'); }
    g.restore(); }
}
