/* 빌드 82 — 비콘 (11-29 밤 대표님 「비콘 넣음」 · 기획 decisions 54 ~ 56 · 회의 c1 3-12 · b5 수치)
   안전지대 밖 길목에 세우는 보호막 임시 짐 보관소. 데모 자리: 3-12(개미굴 버섯 정원 끝).
   · 세우기: 파티가 그 칸 끝을 지날 때(나아가는 길) — 파티 방침 p.bcn: 'auto'(짐이 절반 넘게 찼으면 · 기본) / 'always' / 'off'.
     협회 상점의 「비콘 설치 도구」를 하나 쓴다(창고에서). 길드 전체에 동시 BCN82.max곳 · 한 자리에 하나.
     파티 짐(전리품)을 무거운 것부터 BCN82.slots칸 · 무게 BCN82.w까지 옮겨 담는다 → 짐이 가벼워져 더 깊이 간다.
   · 찾기: 어느 파티든 그 칸을 지날 때(나아가는 길 끝 · 돌아오는 길 시작) 저절로 — 짐에 들어가는 만큼(같은 원정에서 막 세운 건 빼고). 다 찾으면 비콘은 사라진다.
   · 보호막은 BCN82.days일. 지나면 보호막이 꺼져 맡긴 짐을 잃는다(협회 소식 한 줄).
   · 직접 고르기(그 자리에서 묻기)는 아직 없다 — 자동 진행 흐름을 끊지 않게 방침으로만(c1 「출발 전 정한 방침에 따라 멈추지 않고」). */
const BCN82 = { max: 2, slots: 12, w: 60, days: 24, at: { antnest: [12] }, full: 0.5 };
ITEMS.beacon_kit = { name: '비콘 설치 도구', v: 1500, w: 2, icon: 'gem', c: '#f2a23a', g: 1, keep: 1,
  desc: `길목에 보호막 비콘을 세워 짐을 맡겨요(${BCN82.slots}칸 · 무게 ${BCN82.w} · ${BCN82.days}일). 같은 파티나 다른 파티가 지나가며 찾아와요. 지금은 개미굴 3-12에 세울 수 있어요.` };
function bcnList() {   // 보호막이 꺼진 비콘은 여기서 치운다
  const L = S.beacons || (S.beacons = []), now = today();
  for (let i = L.length - 1; i >= 0; i--) if (L[i].exp <= now) { const b = L[i]; L.splice(i, 1); log(`${FIELDS[b.f].name} ${fno(FIELDS[b.f])}-${b.st}의 비콘 보호막이 꺼져 맡긴 짐(${bcnSum(b)})을 잃었다.`, 'bad'); }
  return L;
}
const bcnAt = (f, st) => bcnList().find(b => b.f === f && b.st === st);
const bcnW = b => wOf(b.items) + b.gear.reduce((s, g) => s + (GTYPES[g.base] ? GTYPES[g.base].w : 0), 0);
const bcnN = b => Object.keys(b.items).length + b.gear.length;
const bcnSum = b => [...Object.entries(b.items).map(([k, q]) => `${ITEMS[k] ? ITEMS[k].name : k} ${q}`), ...b.gear.map(g => gearName(g))].join(' · ') || '빈 비콘';
function bcnPlace(p, e) {
  const pol = p.bcn || 'auto'; if (pol === 'off' || e.area !== 'field' || e.mode !== 'advance') return;
  if (bcnAt(e.field, e.stage) || bcnList().length >= BCN82.max || !((S.inv.beacon_kit || 0) > 0)) return;
  const cap = capOf(p), used = usedOf(p); if (pol === 'auto' && used < cap * BCN82.full) return;
  const b = { id: (S.bcnId = (S.bcnId || 0) + 1), f: e.field, st: e.stage, items: {}, gear: [], exp: today() + BCN82.days, by: p.name };
  const cand = [...Object.entries(e.bag).filter(([k, q]) => q > 0 && ITEMS[k] && ITEMS[k].w > 0).map(([k, q]) => ({ k, q, w: ITEMS[k].w })),
    ...e.gbag.map(g => ({ g, q: 1, w: GTYPES[g.base] ? GTYPES[g.base].w : 1 }))].sort((x, y) => y.w * y.q - x.w * x.q);
  let W = 0;
  for (const c of cand) {
    if (bcnN(b) >= BCN82.slots) break;
    if (c.g) { if (W + c.w > BCN82.w) continue; b.gear.push(c.g); e.gbag.splice(e.gbag.indexOf(c.g), 1); W += c.w; continue; }
    const n = Math.min(c.q, Math.floor((BCN82.w - W) / c.w)); if (n <= 0) continue;
    b.items[c.k] = n; addTo(e.bag, c.k, -n); W += n * c.w;
  }
  if (!bcnN(b)) return;
  addTo(S.inv, 'beacon_kit', -1); bcnList().push(b); e.bcnNew = b.id; e.full = false;
  log(`${p.name}이(가) ${fno(FIELDS[e.field])}-${e.stage}에 보호막 비콘을 세우고 짐을 맡겼다: ${bcnSum(b)} (무게 ${W} · ${BCN82.days}일)`, 'good');
  if (typeof HOOKS !== 'undefined' && HOOKS.toast) HOOKS.toast(`${p.name}: ${fno(FIELDS[e.field])}-${e.stage}에 비콘을 세웠다`);
}
function bcnPick(p, e) {
  const b = e.area === 'field' && bcnAt(e.field, e.stage); if (!b || e.bcnNew === b.id) return;
  let got = 0;
  for (const k of Object.keys(b.items)) { const w = ITEMS[k].w || 0, room = capOf(p) - usedOf(p), n = w > 0 ? Math.min(b.items[k], Math.floor(room / w)) : b.items[k]; if (n > 0) { addTo(e.bag, k, n); b.items[k] -= n; got += n; if (!b.items[k]) delete b.items[k]; } }
  for (let i = b.gear.length - 1; i >= 0; i--) { const g = b.gear[i], w = GTYPES[g.base] ? GTYPES[g.base].w : 1; if (capOf(p) - usedOf(p) >= w) { e.gbag.push(g); b.gear.splice(i, 1); got++; } }
  if (!got) return;
  if (!bcnN(b)) { S.beacons.splice(S.beacons.indexOf(b), 1); log(`${p.name}이(가) ${fno(FIELDS[b.f])}-${b.st}의 비콘에서 짐을 모두 찾았다. 비콘을 거두었다.`, 'good'); }
  else log(`${p.name}이(가) ${fno(FIELDS[b.f])}-${b.st}의 비콘에서 짐 일부를 찾았다. 남은 것: ${bcnSum(b)}`, 'good');
}
const _stageClear82 = stageClear;
stageClear = function (p, e) {   // eslint-disable-line no-func-assign
  if (e && e.area === 'field' && BCN82.at[e.field] && BCN82.at[e.field].includes(e.stage)) { bcnPick(p, e); bcnPlace(p, e); }
  return _stageClear82(p, e);
};
const _stageBack82 = stageBack;
stageBack = function (p, e) {   // eslint-disable-line no-func-assign
  if (e && e.area === 'field' && BCN82.at[e.field] && BCN82.at[e.field].includes(e.stage)) bcnPick(p, e);
  return _stageBack82(p, e);
};
// ── 화면: 원정대 창 파티 카드 아래 · 협회 상점에서 도구 사기 ──
const BCN_POL = { auto: '짐이 절반 넘으면', always: '늘 세우기', off: '세우지 않기' };
function bcnBox(p) {
  const L = bcnList(), have = S.inv.beacon_kit || 0, pol = p.bcn || 'auto';
  const rows = L.map(b => `<div class="li"><div class="grow stack"><span>${FIELDS[b.f].name} ${fno(FIELDS[b.f])}-${b.st} <span class="muted">· ${esc(b.by)} · 무게 ${bcnW(b)}/${BCN82.w} · ${bcnN(b)}/${BCN82.slots}칸 · 보호막 ${Math.max(0, b.exp - today())}일</span></span><span class="sub">${bcnSum(b)}</span></div></div>`).join('');
  return `<div class="card"><div class="sec" style="margin-top:0"><b>보호막 비콘</b><span>길드 ${L.length}/${BCN82.max}곳 · 설치 도구 ${have}개</span></div>
    <div class="sub muted">개미굴 3-12 끝을 지날 때 방침대로 비콘을 세워 짐을 맡기고, 어느 파티든 그 칸을 지나면 찾아와요. 보호막은 ${BCN82.days}일.</div>
    <div class="btns">${Object.entries(BCN_POL).map(([k, n]) => `<button type="button" class="btn sm${pol === k ? ' on gold' : ''}" data-act="bcnpol" data-p="${p.id}" data-k="${k}">${n}</button>`).join('')}<button type="button" class="btn sm" data-act="bcnbuy"${S.gold < ITEMS.beacon_kit.v ? ' disabled' : ''}>설치 도구 사기 ${fmt(ITEMS.beacon_kit.v)}G</button></div>
    ${rows ? `<div class="list">${rows}</div>` : ''}</div>`;
}
const _partyCard82 = partyCard;
partyCard = function (p) { return _partyCard82(p) + bcnBox(p); };   // eslint-disable-line no-func-assign
ACT.bcnpol = d => { const p = S.parties.find(x => x.id === d.p || String(x.id) === d.p); if (p) p.bcn = d.k; };
ACT.bcnbuy = () => { if (S.gold < ITEMS.beacon_kit.v) { say('돈이 모자라요.'); return; } if (!roomItem('beacon_kit')) { say(WH_FULL); return; } S.gold -= ITEMS.beacon_kit.v; addTo(S.inv, 'beacon_kit', 1); say('비콘 설치 도구를 샀어요.'); };
