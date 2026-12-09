/* 빌드 82 — 스킬 얻는 길 개편 (11-29 대표님 · 회의 f1 뒤 대표님이 바꾼 안 — ai-meeting decisions 33장 아래 줄들)
   · 처음(Lv1) · 전직 때 기본 스킬 2개 (직업 기본 스킬 + 하나)
   · 교관에게서 차수마다 3개 (수업 값 1차 3,000 · 2차 15,000 · 3차 60,000 · 4차 100,000G — 훈련소, 스킬북 없이)
   · 나머지는 모두 드랍: 스킬마다 떨어뜨리는 몬스터가 정해져 있다(SK82_SRC — 도감 · 스킬 목록에 보임). 무작위 단계 책은 더는 안 떨어진다
   · 배운 스킬은 잃지 않는다: 배운 것(a.skills)과 끼운 것을 나눈다 — a.skoff[id]가 있으면 빼 둔 스킬(칸 밖 · 자동 전투에서 안 씀 · 수동 효과도 꺼짐).
     끼운 수는 스킬 칸(skillSlots — 4칸 + 레벨마다)까지. 「잊기」 대신 「빼기」.
   · 마탑 9권 합성은 없앰 → 스킬북 조합 레시피(2권 → 새 스킬) — 데모: 독화살 + 화살비 → 독비
   · 2층 리젠보스(수문쇠 집게괴수) 스킬북은 회의안대로 고정: 광폭화 · 산탄 화살 · 얼음 감옥 · 광역 치유 · 마비 침 · 짐 노새
   · 2 ~ 4차 드랍 스킬은 데모 뒤 직업마다 새로 만든다 — 그때까지 2 ~ 4차는 기본 2 → 교관 3(모자라면 있는 만큼) → 남는 것 드랍 */
const SK82_BASE = { warrior: ['bash', 'taunt'], archer: ['aimed', 'poisonarrow'], mage: ['fireball', 'icelance'], cleric: ['heal', 'firstaid'], rogue: ['backstab', 'smoke'], porter: ['throwjunk', 'medkit'] };
const SK82_TRAIN = { warrior: ['sweep', 'ironskin', 'resolve'], archer: ['rain', 'piercing', 'eagleeye'], mage: ['weaken', 'burst', 'manashield'], cleric: ['cure', 'holy', 'sanctuary'], rogue: ['shadow', 'quickstep', 'riposte'], porter: ['shout', 'shieldbag', 'shockwave'] };
const SK82_FEE = [0, 3000, 15000, 60000, 100000];
const SK82_REGEN2 = ['berserk', 'scatterarrow', 'iceprison', 'massheal', 'parasting', 'packmule'];
const SK82_DEMO = [['plains', 1, 13], ['canyon', 13, 28], ['antnest', 28, 42]];   // 데모 층과 그 층이 맡는 스킬 레벨 [이상, 미만)
const SK82_RATE = { mob: 0.015, boss: 0.12 };   // 그 스킬을 떨어뜨리는 몬스터 한 마리 · 우두머리(층 주인 · 중간 우두머리)
CY79_BOOKS = SK82_REGEN2.slice();
const sk82Own = c => Object.keys(SKILLS).filter(id => { const s = SKILLS[id]; return s && !s.cut && !s.recipe && s.cls && s.cls.includes(c); }).sort((x, y) => (SKILLS[x].lv - SKILLS[y].lv) || (x < y ? -1 : 1));
for (const c of Object.keys(CLASSES)) {
  if (SK82_BASE[c] || !CLASSES[c].innate) continue;
  const L = sk82Own(c).filter(id => id !== CLASSES[c].innate);
  SK82_BASE[c] = [CLASSES[c].innate, L[0]].filter(Boolean); SK82_TRAIN[c] = L.slice(1, 4);
}
const sk82TierFee = c => SK82_FEE[Math.max(1, Math.min(4, jobTier(c)))];
// 이 모험가가 교관에게 배울 수 있는 것 [id, 직업] — 지나온 직업 길 모두
const sk82Trainer = a => chainOf(a.cls).flatMap(c => (SK82_TRAIN[c] || []).map(id => [id, c]));
const sk82BaseOf = a => chainOf(a.cls).flatMap(c => SK82_BASE[c] || []);
function sk82Free(a, id) { return !!a && (sk82BaseOf(a).includes(id) || sk82Trainer(a).some(([x]) => x === id)); }   // data-rpg.js skillNeedsBook이 본다 (책 없이 배움)
const sk82TrainFee = (a, id) => { const t = sk82Trainer(a).find(([x]) => x === id); return t ? sk82TierFee(t[1]) : 0; };
// ── 끼운 스킬 ──
const skOn = (a, id) => !(a.skoff && a.skoff[id]);
const skEquipped = a => (a.skills || []).filter(id => skOn(a, id));
function sk82Fix(a) {   // 기본 스킬을 채우고, 칸을 넘는 끼운 스킬은 빼 둔다 (배운 건 지우지 않는다)
  if (!a || !CLASSES[a.cls]) return;
  a.skills = (a.skills || []).filter(id => SKILLS[id]);
  for (const id of sk82BaseOf(a)) if (SKILLS[id] && !a.skills.includes(id)) a.skills.push(id);   // 기본 스킬은 레벨과 상관없이
  const inn = CLASSES[a.cls].innate; if (inn && !a.skills.includes(inn)) a.skills.unshift(inn);
  a.skoff = a.skoff || {}; let n = 0;
  for (const id of a.skills) { if (a.skoff[id]) continue; if (n >= skillSlots(a)) a.skoff[id] = 1; else n++; }
}
const _makeAdv82 = makeAdv;
makeAdv = function (o) {   // eslint-disable-line no-func-assign
  const a = _makeAdv82(o); sk82Fix(a); return a;
};
// ── 드랍: 스킬마다 정해진 몬스터 ──
const SK82_SRC = {}, SK82_MON = {};   // 스킬 → [몬스터 …] / 몬스터 → [스킬 …]
(function () {
  // 드랍에서 빼는 것: 리젠보스 책 · 직업 기본 스킬, 그리고 그 스킬을 배우는 모든 직업에게 기본 스킬인 것
  const free = (id, c) => (SK82_BASE[c] || []).includes(id);   // 11-29 밤 대표님 「교관에게 배우는 스킬도 드랍에」 — 교관 스킬도 드랍 표에 (기본 스킬만 뺀다)
  const noDrop = new Set([...REGEN_BOOKS78, ...SK82_REGEN2, ...Object.values(CLASSES).map(C => C.innate),
    ...Object.keys(SKILLS).filter(id => { const L = (SKILLS[id].cls || []).filter(c => CLASSES[c]); return L.length && L.every(c => free(id, c)); })]);
  const others = ALL_FIELDS.filter(k => { const F = FIELDS[k]; return F && !F.raid && !F.treasure && !F.hidden && (F.mons || []).length && !SK82_DEMO.some(d => d[0] === k); }).sort((x, y) => FIELDS[x].lv - FIELDS[y].lv);
  const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  for (const id of Object.keys(SKILLS)) {
    const s = SKILLS[id]; if (!s || s.cut || s.recipe || !s.cls || !s.cls.length || s.awk || noDrop.has(id)) continue;
    if (!s.cls.some(c => c === 'all' || CLASSES[c])) continue;
    const d = SK82_DEMO.find(([, lo, hi]) => s.lv >= lo && s.lv < hi);
    let fk = d && d[0];
    if (!fk) { const c = others.filter(k => FIELDS[k].lv <= s.lv); fk = c.length ? c[c.length - 1] : others[0]; }
    const M = (FIELDS[fk].mons || []).filter(m => MONS[m] && !MONS[m].regen), h = hash(id);
    const pick = M.length <= 2 ? M : [M[h % M.length], M[(h + 1 + (h >> 5) % (M.length - 1)) % M.length]];
    SK82_SRC[id] = { f: fk, m: [...new Set(pick)] };
    for (const m of SK82_SRC[id].m) (SK82_MON[m] = SK82_MON[m] || []).push(id);
  }
  // 우두머리(층 주인 · 중간 우두머리)는 그 층의 드랍 스킬 중 하나를 더 잘 떨어뜨린다
  for (const k of ALL_FIELDS) { const F = FIELDS[k]; if (!F || !F.bosses) continue; const L = Object.keys(SK82_SRC).filter(id => SK82_SRC[id].f === k); if (!L.length) continue; for (const b of F.bosses) if (b && !SK82_MON[b]) SK82_MON[b] = L.slice(); }
  // 도감 · 옛 표가 이 표를 보게
  for (const id of Object.keys(BOOK_MONS)) delete BOOK_MONS[id];
  for (const m of Object.keys(MON_BOOKS)) delete MON_BOOKS[m];
  for (const id in SK82_SRC) BOOK_MONS[id] = SK82_SRC[id].m.slice();
  for (const m in SK82_MON) MON_BOOKS[m] = SK82_MON[m].slice();
})();
function sk82Drop(f, mul) {   // 몬스터 한 마리 → 떨어뜨릴 스킬북 하나(또는 null) · core.js kill이 부른다 (mul: 운 · 연구 · 도시락 · 전리품 배율)
  const L = SK82_MON[f.id]; if (!L || !L.length) return null;
  const p = (f.boss || f.fb ? SK82_RATE.boss : SK82_RATE.mob) * (mul || 1);
  return rnd() < p ? 'book_' + pickOne(L) : null;
}
bookFromText = function (id) {   // eslint-disable-line no-func-assign
  const s = SKILLS[id]; if (!s) return '';
  if (Object.values(CLASSES).some(C => C.innate === id) || Object.values(SK82_BASE).some(L => L.includes(id))) return '기본 스킬 (영입 · 전직하면 바로)';
  const tr = Object.keys(SK82_TRAIN).filter(c => SK82_TRAIN[c].includes(id));
  const parts = [];
  if (tr.length) parts.push(`교관 수업 (${tr.map(c => CLASSES[c].name).join(' · ')} · ${fmt(sk82TierFee(tr[0]))}G)`);
  if (REGEN_BOOKS78.includes(id)) parts.push('1계층 리젠보스 「저주 걸린 허수아비」');
  if (SK82_REGEN2.includes(id)) parts.push('2계층 리젠보스 「수문쇠 집게괴수」');
  if (s.recipe) parts.push(`마탑 조합 (${s.recipe.map(x => SKILLS[x].name).join(' + ')})`);
  const src = SK82_SRC[id]; if (src) parts.push(`${FIELDS[src.f].name}의 ${src.m.map(m => MONS[m].name).join(' · ')}`);
  return parts.join(' · ') || '스킬북';
};
// ── 스킬북 조합 (마탑) — 레시피: 정해진 2권 → 새 스킬북 1권 ──
const SK82_RECIPE = [{ a: 'poisonarrow', b: 'rain', out: 'poisonrain', fee: 3000 }];
// 이사벨 의뢰 「메아리 길목」 보상: 다음 조합 한 번은 반값 (12-09 대표님 「1」)
const rcFee = r => S.flags.rc84 ? Math.ceil(r.fee / 2) : r.fee;
function recipeWhy(r) {
  if (!S.bld.tower) return '마탑이 필요해요';
  const ka = 'book_' + r.a, kb = 'book_' + r.b;
  if (!((S.inv[ka] || 0) > 0)) return `스킬북 「${SKILLS[r.a].name}」이 필요해요`;
  if (!((S.inv[kb] || 0) > 0)) return `스킬북 「${SKILLS[r.b].name}」이 필요해요`;
  if (S.gold < rcFee(r)) return `${fmt(rcFee(r))}G가 필요해요`;
  if (!roomItem('book_' + r.out, ((S.inv[ka] || 0) === 1 ? 1 : 0) + ((S.inv[kb] || 0) === 1 ? 1 : 0))) return WH_FULL;
  return '';
}
function recipeDo(i) {
  const r = SK82_RECIPE[i]; if (!r) return '';
  const why = recipeWhy(r); if (why) return why + '.';
  addTo(S.inv, 'book_' + r.a, -1); addTo(S.inv, 'book_' + r.b, -1); const fee = rcFee(r), half = fee < r.fee; S.gold -= fee; if (half) S.flags.rc84 = 0; addTo(S.inv, 'book_' + r.out, 1);
  log(`마탑에서 「${SKILLS[r.a].name}」과 「${SKILLS[r.b].name}」 스킬북을 엮어 「${SKILLS[r.out].name}」 스킬북을 만들었다.${half ? ` (이사벨 덕에 반값 ${fmt(fee)}G)` : ''}`, 'good');
  queueModal({ title: '스킬북 조합', body: [`「${SKILLS[r.a].name}」 + 「${SKILLS[r.b].name}」 → 「${SKILLS[r.out].name}」`, SKILLS[r.out].desc, skJobLine(r.out)] });
  changed(); return '';
}
function recipeBox82() {
  const rows = SK82_RECIPE.map((r, i) => { const why = recipeWhy(r), o = SKILLS[r.out];
    return `<div class="li">${skIco(r.out)}<div class="grow stack"><span>${o.name} ${skChip(r.out)} <span class="muted">· ${SKILLS[r.a].name} ${S.inv['book_' + r.a] || 0}권 + ${SKILLS[r.b].name} ${S.inv['book_' + r.b] || 0}권 · ${rcFee(r) < r.fee ? `<s>${fmt(r.fee)}G</s> <span class="gold-t">${fmt(rcFee(r))}G (반값 1회)</span>` : fmt(r.fee) + 'G'}</span></span><span class="sub">${o.desc}</span></div><button type="button" class="btn sm gold" data-act="recipe82" data-i="${i}" title="${esc(why)}"${why ? ' disabled' : ''}>조합</button></div>`; }).join('');
  return `<div class="sec"><b>스킬북 조합</b><span>정해진 두 권 → 새 스킬북 한 권 · 두 권은 사라져요</span></div><div class="list">${rows}</div>`;
}
towerBox = function () { return _towerBox78() + letheBox() + recipeBox82(); };   // eslint-disable-line no-func-assign
BLD_SUM.library = () => '<div class="sub">스킬북은 몬스터가 떨어뜨리고, 조합은 마탑에서 해요.</div>';
ACT.recipe82 = d => say(recipeDo(+d.i));
// ── 옛 저장: 배운 스킬은 그대로, 기본 스킬을 채우고, 칸을 넘는 것은 빼 둔다 (불러올 때마다 · 바뀐 게 없으면 그대로) ──
function skill82() { S.advs.concat(S.cands || []).forEach(sk82Fix); if (!S.flags.v82sk) { S.flags.v82sk = 1; if (today() > 1 || S.advs.some(a => a.lv > 2)) S.modals.push({ title: '스킬 얻는 길이 바뀌었어요', body: STORY82_SK.slice() }); } }
const STORY82_SK = [
  '처음 영입하거나 전직하면 기본 스킬 2개를 받아요.',
  '차수마다 스킬 3개는 훈련소 교관에게 배워요 (1차 3,000G · 2차 15,000G · 3차 60,000G · 4차 100,000G — 스킬북 없이).',
  '나머지 스킬은 몬스터가 스킬북을 떨어뜨려요. 어느 몬스터인지는 스킬 목록 · 도감에 나와요. 무작위로 펼치는 단계 책은 더 떨어지지 않아요(가진 책은 펼칠 수 있어요).',
  '배운 스킬은 잃지 않아요. 스킬 칸에는 끼운 스킬만 들어가고, 나머지는 빼 두었다가 언제든 바꿔 끼워요.',
  '마탑의 9권 합성은 없어지고, 정해진 두 권을 엮는 스킬북 조합이 생겼어요 (독화살 + 화살비 → 독비).'
];
// 조합 전용 스킬은 옛 단계 책(펼치기)에서 안 나오게
if (typeof BOOK_POOL !== 'undefined') BOOK_POOL.forEach(L => { for (let i = L.length - 1; i >= 0; i--) if (SKILLS[L[i]] && SKILLS[L[i]].recipe) L.splice(i, 1); });
// 독비는 화살비 효과 그림을 쓴다
if (typeof FX81_DATA !== 'undefined' && FX81_DATA.archer && FX81_DATA.archer.rain && !FX81_DATA.archer.poisonrain) FX81_DATA.archer.poisonrain = FX81_DATA.archer.rain;
