/* 빌드 82 — 요리 개편 첫 묶음 (11-29 밤 대표님 「요리 개편 진행」 · 회의 f2 합의안 — 고를 것은 GPT · 제미나이 공통 추천(A)으로, 아침 확인)
   · 도시락: 파티 도시락을 최대 2개(하나는 짐의 예비) — 하나가 **나아가는 길 싸움 20번**. 이긴 싸움마다 하나씩 줄고, 다 먹으면 예비를 연다.
     돌아오는 길에는 효과 · 차감을 멈춘다(recall). 남은 예비는 돌아오면 창고로(보급품 짐 e.sup).
   · 야영 식사: 짐 속 일반 마물육 1 + 야영 양념 1회분 → 야영 시작 때 누군가 체력 · 마나 80% 이하이거나 숙면 피로 12 이상이면 구워 먹는다
     (원정당 3번) — 살아 있는 파티원마다 최대 체력 · 마나 20% · 숙면 피로 −12. 우두머리 · 리젠보스 고기와 벼는 안 쓴다 · 협회 매입가 낮은 고기부터.
     야영 양념 주머니 320G · 4회분 · 무게 1(주방 · 선술집에서 삼). 쓰다 남은 회분은 길드에 모아 둔다(S.spicePart — 다시 4회분이 되면 주머니로).
   · 선술집: 모험가 영입 옆에서 완성 도시락 2종(들쥐 꼬치 · 뿔토끼 감자 스튜) — 값 = 재료값 × 1.4(최소 450G, 10G 올림).
   · 굴턱 마을 식당은 안전지대(마을) 시스템이 생기면. */
const FOOD82 = { fights: 20, carry: 2, meals: 3, mealHp: 0.2, mealSleep: 12, need: 0.8, needSleep: 12, spice: 4, tavern: ['rat_skewer', 'rabbit_tomato'] };
ITEMS.camp_spice = { name: '야영 양념 주머니', v: 320, w: 1, icon: 'potion', c: '#c88a2a', g: 0, keep: 1, desc: `야영 때 마물육을 구워 먹는 양념 ${FOOD82.spice}회분. 원정에 하나 챙겨 가요(파티 도시락처럼 저절로).` };
const food82Price = id => { const F = FOODS[id]; if (!F) return 0; let c = 0; for (const [k, q] of Object.entries(F.need || {})) c += q * (KITCHEN_BUY[k] || (typeof SEASON72 !== 'undefined' && SEASON72[k] ? SEASON72[k][1] : 0) || (ITEMS[k] ? ITEMS[k].v : 0)); return Math.ceil(Math.max(450, c * 1.4) / 10) * 10; };
// ── 출발: 예비 도시락 · 양념 주머니 ──
const _startExp82f = startExp;
startExp = function (p, fid, o) {   // eslint-disable-line no-func-assign
  const r = _startExp82f(p, fid, o), e = p.exp; if (!e || e.food82) return r;
  e.food82 = 1;
  if (e.food) { e.foodLeft = FOOD82.fights; const k = 'food_' + e.food;
    if ((S.inv[k] || 0) < 1 && p.autoCook && typeof cookFood === 'function') cookFood(e.food, true);
    if ((S.inv[k] || 0) > 0 && FOOD82.carry > 1) { addTo(S.inv, k, -1); addTo(e.sup, k, 1); } }
  if (p.campMeal !== false) {
    if ((S.spicePart || 0) > 0) { e.spice = S.spicePart; S.spicePart = 0; addTo(e.sup, 'camp_spice', 1); }
    else if ((S.inv.camp_spice || 0) > 0) { addTo(S.inv, 'camp_spice', -1); addTo(e.sup, 'camp_spice', 1); e.spice = FOOD82.spice; }
  }
  return r;
};
// ── 싸움마다 도시락 차감 (나아가는 길에서 이긴 싸움) ──
const _ev82f = ev;
ev = function (e, type, data) {   // eslint-disable-line no-func-assign
  if (type === 'clear' && e && e.food && e.mode === 'advance' && e.foodLeft != null) {
    e.foodLeft--;
    if (e.foodLeft <= 0) { const k = 'food_' + e.food, p = typeof partyOfE === 'function' ? partyOfE(e) : null;
      if ((e.sup[k] || 0) > 0) { addTo(e.sup, k, -1); e.foodLeft = FOOD82.fights; if (p) log(`${p.name}이(가) 예비 도시락(${FOODS[e.food].name})을 열었다.`); }
      else { if (p) log(`${p.name}의 도시락(${FOODS[e.food].name})이 다 떨어졌다.`); e.foodDone = e.food; e.food = null; } }
  }
  return _ev82f(e, type, data);
};
const _recall82f = recall;
recall = function (p, why) {   // eslint-disable-line no-func-assign
  const e = p && p.exp; if (e && e.mode === 'advance' && e.food) { e.foodHold = e.food; e.food = null; }   // 돌아오는 길에는 효과를 멈춘다
  return _recall82f(p, why);
};
// ── 야영 식사 ──
const meat82Ok = k => { if (!k.startsWith('mm_')) return false; const id = k.slice(3); if (id === 'scarecrow' || !MONS[id]) return false; const m = MONS[id];
  return !(m.fb || m.boss || m.regen || ALL_FIELDS.some(f => FIELDS[f] && (FIELDS[f].bosses || []).includes(id))); };
const _startCamp82f = startCamp;
startCamp = function (p, e) {   // eslint-disable-line no-func-assign
  const r = _startCamp82f(p, e); try { campMeal82(p, e); } catch (err) { /* 식사는 덤 */ } return r;
};
function campMeal82(p, e) {
  if (!e || p.campMeal === false || (e.meals || 0) >= FOOD82.meals || !(e.spice > 0)) return;
  const team = teamOf(p).filter(a => !a.down); if (!team.length) return;
  const need = team.some(a => { const d = derive(a); return a.hp <= d.maxHp * FOOD82.need || (d.maxMp && a.mp <= d.maxMp * FOOD82.need) || (a.sleep || 0) >= FOOD82.needSleep; });
  if (!need) return;
  const meats = Object.keys(e.bag).filter(k => (e.bag[k] || 0) > 0 && meat82Ok(k)).sort((x, y) => (ITEMS[x].v || 0) - (ITEMS[y].v || 0));
  if (!meats.length) return;
  const mk = meats[0]; addTo(e.bag, mk, -1); e.spice--; if (e.spice <= 0) addTo(e.sup, 'camp_spice', -1); e.meals = (e.meals || 0) + 1;
  for (const a of team) { const d = derive(a); a.hp = Math.min(d.maxHp, a.hp + d.maxHp * FOOD82.mealHp); if (d.maxMp) a.mp = Math.min(d.maxMp, (a.mp || 0) + d.maxMp * FOOD82.mealHp); a.sleep = Math.max(0, (a.sleep || 0) - FOOD82.mealSleep); }
  log(`${p.name}이(가) 모닥불에 ${ITEMS[mk].name}을(를) 구워 먹었다. 체력 · 마나 ${Math.round(FOOD82.mealHp * 100)}% · 숙면 피로 −${FOOD82.mealSleep} (원정 ${e.meals}/${FOOD82.meals}번째)`, 'good');
}
// ── 돌아오면: 쓰다 남은 양념은 길드 몫으로(주머니가 다시 4회분이 되면 하나로) ──
const _arrive82f = arrive;
arrive = function (p) {   // eslint-disable-line no-func-assign
  const e = p && p.exp;
  if (e && e.spice != null && (e.sup.camp_spice || 0) > 0) { addTo(e.sup, 'camp_spice', -1); if (e.spice >= FOOD82.spice) addTo(S.inv, 'camp_spice', 1); else { S.spicePart = (S.spicePart || 0) + e.spice; while (S.spicePart >= FOOD82.spice) { S.spicePart -= FOOD82.spice; addTo(S.inv, 'camp_spice', 1); } } e.spice = 0; }
  return _arrive82f(p);
};
// ── 사기: 선술집 도시락 · 양념 주머니 ──
function buy82(k, price) {
  if (S.gold < price) return '돈이 모자라요.'; if (!roomItem(k)) return WH_FULL;
  S.gold -= price; S.stats.spent = (S.stats.spent || 0) + price; addTo(S.inv, k, 1); changed(); return '';
}
function tavernBox82() {
  const rows = FOOD82.tavern.filter(id => FOODS[id]).map(id => { const F = FOODS[id], pr = food82Price(id);
    return `<div class="li">${iconImg('food_' + id)}<div class="grow stack"><span>${F.name} <span class="muted">· 창고 ${S.inv['food_' + id] || 0}</span></span><span class="sub">${foodFxText(F.fx)} · 나아가는 길 싸움 ${FOOD82.fights}번</span></div><button type="button" class="btn sm gold" data-act="buy82" data-k="food_${id}" data-p="${pr}"${S.gold < pr ? ' disabled' : ''}>${fmt(pr)}G</button></div>`; }).join('');
  const sp = `<div class="li">${iconImg('camp_spice')}<div class="grow stack"><span>야영 양념 주머니 <span class="muted">· 창고 ${S.inv.camp_spice || 0}${S.spicePart ? ` (+ 남은 ${S.spicePart}회분)` : ''}</span></span><span class="sub">${ITEMS.camp_spice.desc}</span></div><button type="button" class="btn sm" data-act="buy82" data-k="camp_spice" data-p="${ITEMS.camp_spice.v}"${S.gold < ITEMS.camp_spice.v ? ' disabled' : ''}>${fmt(ITEMS.camp_spice.v)}G</button></div>`;
  return `<div class="sec"><b>선술집 도시락</b><span>완성품 · 주방 것과 같은 효과</span></div><div class="list">${rows}${sp}</div>`;
}
ACT.buy82 = d => say(buy82(d.k, +d.p) || `${ITEMS[d.k].name}을(를) 샀어요.`);
const _advPanel82 = PANELS.adv;
PANELS.adv = () => { const h = _advPanel82(); return advCatCur() === 'guest' ? h + tavernBox82() : h; };
const _kitchenBox82 = BLD_BOX.kitchen;
BLD_BOX.kitchen = () => _kitchenBox82() + `<div class="sec"><b>야영 양념</b><span>원정에 하나씩 저절로 챙겨 가요</span></div><div class="sub muted">도시락은 파티마다 최대 ${FOOD82.carry}개(하나는 예비) · 하나가 나아가는 길 싸움 ${FOOD82.fights}번. 야영 때 누가 지쳐 있으면 짐 속 마물육을 양념에 구워 먹어요(원정 ${FOOD82.meals}번 · 체력 · 마나 ${Math.round(FOOD82.mealHp * 100)}% · 숙면 피로 −${FOOD82.mealSleep}).</div><div class="list"><div class="li">${iconImg('camp_spice')}<div class="grow stack"><span>야영 양념 주머니 <span class="muted">· 창고 ${S.inv.camp_spice || 0}</span></span></div><button type="button" class="btn sm" data-act="buy82" data-k="camp_spice" data-p="${ITEMS.camp_spice.v}"${S.gold < ITEMS.camp_spice.v ? ' disabled' : ''}>${fmt(ITEMS.camp_spice.v)}G</button></div></div>`;
// 2 · 3층 마물육(canyon79 · ant82가 뒤에 만든다)도 솥 재료로 — cook68.js COOK_MATS는 그 앞에서 만들어져 빠져 있었다
FOOD_IDS.flatMap(id => Object.keys(FOODS[id].need)).forEach(k => { if (ITEMS[k] && !COOK_MATS.includes(k)) COOK_MATS.push(k); });
