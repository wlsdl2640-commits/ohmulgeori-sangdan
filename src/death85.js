/* 빌드 85 — 쓰러진 동료는 데려온다 (12-09 대표님 「죽으면 부상인걸로 하고 대려오게 하자 · 대성당은 쓰러진 모험가 다시 회복시키는 걸로」)
   · 싸움 중 HP 0 = 쓰러짐(대주교 「응급 소생」은 그 싸움 안에서만). 싸움이 끝날 때까지 못 일으키면 크게 다친 채 들것에 실린다(a.corpse — 이름만 옛것).
   · 들것(STRETCHER칸). 쓰러진 동료가 생기면 파티는 곧장 돌아온다. 짐칸이 모자라면 싼 짐부터 버린다(dropOver).
   · 시한 · 언데드는 없다(12-09 대표님이 거둠).
   · 전멸: 쓰러진 동료 · 짐이 그 칸에 남는다(S.lost85). 다른 파티가 그 칸을 지나면 데려오고(직접 회수), 대성당에서 협회 회수(1 · 2 · 3계층 300 · 450 · 600G, 첫 회 무료 · 돈이 모자라면 명성으로 긴급 회수).
   · 지상 → 대성당에서 회복(무료 · 중상 · 성장 그대로). 처음 한 번 소피아 설명. */
const DTH85 = { rec: [300, 450, 600], fame: [30, 45, 60] };
const dth85Out = e => e && e.area !== 'arena' && e.area !== 'wave';
const dth85Layer = f => { const F = FIELDS[f]; return Math.max(1, Math.min(3, parseInt(F ? fno(F) : 1, 10) || (F && F.tier) || 1)); };
function dth85Make(a, e) {
  a.corpse = { f: e.field, st: e.stage };
  log(`${a.name}이(가) 일어서지 못했다. 크게 다친 채 들것에 실린다. 대성당으로 데려가 회복시켜야 한다.`, 'bad');
  HOOKS.toast(`${a.name} 쓰러짐 · 대성당으로`);
}
// 대성당에서 회복한다 (성장 그대로 · 중상)
function dth85Revive(a, quiet) {
  a.corpse = null; a.down = false; a.hp = Math.max(1, a.hp || 0);
  if (a.status === 'lost') a.status = 'idle';
  injure(a, Math.max(2, a.inj ? a.inj.sev : 2));
  log(`${a.name}이(가) 대성당에서 사제의 신성력으로 깨어났다. (${INJ[a.inj.sev].name} · 성장 그대로)`, 'good');
  if (!quiet) HOOKS.toast(`${a.name} 회복 · 대성당`);
  if (!S.flags.dth85) { S.flags.dth85 = 1; queueModal({ title: '대성당 · 회복', body: ['소피아: 「미궁 안에서 쓰러진 분은 죽지 않아요. 미궁의 힘이 숨을 붙잡아 두거든요.」', '「다만 스스로는 일어나지 못해요. 동료가 이곳까지 모셔 와야 사제님들이 신성력으로 깨울 수 있어요.」', '「값은 받지 않아요. 크게 다친 몸으로 깨어나니, 치료실에서 충분히 쉬게 해 주세요.」'] }); }
}
// 주인 없는 남은 짐 정리
function dth85Tick() {
  const L = S.lost85 || [];
  for (let i = L.length - 1; i >= 0; i--) if (!L[i].ids.length && (L[i].exp <= today() || !Object.keys(L[i].bag).length && !L[i].gbag.length)) { if (Object.keys(L[i].bag).length || L[i].gbag.length) log(`${FIELDS[L[i].f].name}에 남겨 둔 ${L[i].by}의 짐을 미궁이 삼켰다.`, 'bad'); L.splice(i, 1); }
}
// 싸움이 끝났는데 쓰러진 채면 들것 → 곧장 돌아온다
function dth85Fight(p) {
  const e = p.exp; if (!dth85Out(e) || e.foes.length) return;
  const nw = teamOf(p).filter(a => a.down && !a.corpse);
  if (!nw.length || nw.length === teamOf(p).length) return;
  nw.forEach(a => dth85Make(a, e));
  if (e.mode === 'advance') recall(p, 'loss');
}
// 다른 파티가 그 칸을 지나면 쓰러진 동료와 짐을 데려온다
function dth85Pick(p) {
  const e = p.exp; if (!dth85Out(e) || e.foes.length || !(S.lost85 || []).length) return;
  for (const L of S.lost85) {
    if (L.f !== e.field || L.by === p.name || (L.st != null && e.stage !== L.st)) continue;
    if (!L.ids.length && !Object.keys(L.bag).length && !L.gbag.length) continue;
    const ids = L.ids.slice(); L.ids = [];
    e.corp85 = (e.corp85 || []).concat(ids);
    for (const k in L.bag) addTo(e.bag, k, L.bag[k]); L.bag = {};
    e.gbag.push(...L.gbag); L.gbag = [];
    if (ids.length) {
      log(`${p.name}이(가) ${fno(FIELDS[e.field])}-${e.stage}에서 ${ids.map(advById).filter(Boolean).map(a => a.name).join(', ')}을(를) 찾아 들것에 실었다.`, 'good');
      HOOKS.toast(`${p.name}: 쓰러진 동료를 찾았다`);
      if (e.mode === 'advance') recall(p, 'loss');
    }
    dropOver(p, e);
  }
}
// 들것은 짐칸을 차지한다 — 원정대가 실어 가는 다른 파티 동료
{ const _used85 = usedOf;
  usedOf = function (p) { return _used85(p) + (p.exp && p.exp.corp85 ? p.exp.corp85.length * STRETCHER : 0); };   // eslint-disable-line no-func-assign
}
{ const _sw85 = stepWorld;
  stepWorld = function (dt) {   // eslint-disable-line no-func-assign
    for (const p of S.parties) if (p.exp) { dth85Fight(p); dth85Pick(p); }
    _sw85(dt);
    dth85Tick();
  };
}
// 지상 도착: 쓰러진 동료는 대성당으로
{ const _arr85 = arrive;
  arrive = function (p) {   // eslint-disable-line no-func-assign
    const e = p.exp;
    if (e) {
      teamOf(p).filter(a => a.corpse).forEach(a => dth85Revive(a));
      (e.corp85 || []).map(advById).filter(Boolean).forEach(a => dth85Revive(a));
      e.corp85 = [];
    }
    _arr85(p);
  };
}
// 전멸: 협회 구조대 없음 — 쓰러진 동료와 짐이 그 칸에 남는다
{ const _wipe85 = wipe;
  wipe = function (p) {   // eslint-disable-line no-func-assign
    const e = p.exp; if (!dth85Out(e)) { _wipe85(p); return; }
    const F = FIELDS[e.field], team = teamOf(p);
    const L = { id: (S.lostId85 = (S.lostId85 || 0) + 1), f: e.field, st: e.stage, by: p.name, ids: team.map(a => a.id), bag: Object.assign({}, e.bag), gbag: e.gbag.slice(), exp: today() + 3 };
    team.forEach(a => { a.down = true; a.hp = 0; a.status = 'lost'; a.trips++; if (!a.corpse) a.corpse = { f: e.field, st: e.stage }; });
    (e.corp85 || []).forEach(id => L.ids.push(id));   // 실어 가던 다른 파티 동료도 그 칸에 남는다
    (S.lost85 || (S.lost85 = [])).push(L);
    S.stats.wipes = (S.stats.wipes || 0) + 1;
    log(`${p.name}이(가) ${F.name} ${fno(F)}-${e.stage || 1}에서 전멸했다. 쓰러진 동료들과 짐이 그 자리에 남았다.`, 'bad');
    queueModal({ title: `${p.name} 전멸`, body: [`${F.name}에서 파티가 모두 쓰러졌다. 쓰러진 동료들과 짐은 그 자리에 남아 있다.`, '다른 파티를 그곳으로 보내 직접 데려오거나, 대성당에서 협회 회수를 맡기면 대성당에서 회복한다.'] });
    p.last = { got: {}, gear: 0, kills: e.kills, field: e.field, wiped: 1 };
    p.exp = null;
    changed();
  };
}
// 대성당: 잃은 동료 · 협회 회수
function dth85Cost(L) { const n = dth85Layer(L.f) - 1; return S.flags.rec85 ? { g: DTH85.rec[n], f: DTH85.fame[n] } : { g: 0, f: 0 }; }
function lostBox() {
  const L = (S.lost85 || []).filter(x => x.ids.length);
  if (!L.length) return '';
  const rows = L.map(x => {
    const as = x.ids.map(advById).filter(Boolean), c = dth85Cost(x), F = FIELDS[x.f];
    const btn = !c.g ? `<button type="button" class="btn sm gold" data-act="dth85" data-k="${x.id}">협회 회수 (첫 회 무료)</button>`
      : S.gold >= c.g ? `<button type="button" class="btn sm gold" data-act="dth85" data-k="${x.id}">협회 회수 ${fmt(c.g)}G</button>`
      : `<button type="button" class="btn sm" data-act="dth85" data-k="${x.id}" data-f="1">긴급 회수 · 명성 −${c.f}</button>`;
    return `<div class="li"><div class="grow"><span>${as.map(a => esc(a.name)).join(', ')}</span><span class="sub">${esc(F.name)} ${fno(F)}-${x.st || 1}</span></div>${btn}</div>`;
  }).join('');
  return `<div class="card hl"><div class="h">미궁에 남은 동료</div><div class="sub">쓰러진 동료를 대성당으로 데려오면 회복시킬 수 있어요. 다른 파티가 그 칸을 지나가면 직접 데려와요.</div>${rows}</div>`;
}
Object.assign(ACT, { dth85: d => {
  const L = (S.lost85 || []).find(x => x.id === +d.k); if (!L || !L.ids.length) return;
  const c = dth85Cost(L);
  if (c.g && d.f !== '1') { if (S.gold < c.g) return; S.gold -= c.g; }
  else if (c.g) S.fame = Math.max(0, S.fame - c.f);
  S.flags.rec85 = 1;
  const as = L.ids.map(advById).filter(Boolean); L.ids = [];
  log(`협회 회수대가 ${as.map(a => a.name).join(', ')}을(를) 대성당으로 옮겼다${c.g ? d.f === '1' ? ` (긴급 · 명성 −${c.f})` : ` (${fmt(c.g)}G)` : ' (첫 회 무료)'}. 짐은 그 자리에 남았다.`, 'good');
  as.forEach(a => dth85Revive(a, true));
  toast(`${as.map(a => a.name).join(', ')} 회복`);
} });
{ const _tb85 = templeBox;
  templeBox = function () { return lostBox() + _tb85(); };   // eslint-disable-line no-func-assign
}
{ const _as85 = advState;
  advState = function (a, p) { return a.corpse ? `<span class="red-t">쓰러짐 · ${a.status === 'lost' ? '미궁에 남음' : '대성당으로 가는 중'}</span>` : _as85(a, p); };   // eslint-disable-line no-func-assign
}
