/* 빌드 85 — 시체 · 언데드 (12-09 대표님 설정 「미궁 안에서 죽은 자는 죽지 않는다」 · 회의 g15 · decisions 12-09)
   · 싸움 중 HP 0 = 쓰러짐(대주교 「응급 소생」은 그 싸움 안에서만). 싸움이 끝날 때까지 못 일으키면 시체.
   · 시체 = 들것(STRETCHER칸 · 입던 장비 포함). 시체가 생기면 파티는 곧장 돌아온다. 짐칸이 모자라면 싼 짐부터 버린다(dropOver).
   · 시한 DTH85.days일(시험값). 안전지대에서는 절반 속도(dth85Safe — 안전지대 시스템이 생기면 이어 붙임). 지상에 닿으면 멈춘다.
   · 전멸: 시체 · 짐이 그 칸에 남는다(S.lost85). 다른 파티가 그 칸을 지나면 데려오고(직접 회수), 대성당에서 협회 회수(1 · 2 · 3계층 300 · 450 · 600G, 첫 회 무료 · 돈이 모자라면 명성으로 긴급 회수).
   · 지상 → 대성당 자동 안치 → 높은 단계 사제가 신성력으로 되살림(무료 · 중상 · 성장 그대로). 처음 한 번 소피아 설명.
   · 시한이 지나면 언데드 = 영영 잃는다(장비도). 이름만 S.fallen85에 남는다. */
const DTH85 = { days: 3, safe: 0.5, rec: [300, 450, 600], fame: [30, 45, 60] };
const dth85Out = e => e && e.area !== 'arena' && e.area !== 'wave';
function dth85Safe(a) { return false; }   // 안전지대(마을) 시스템이 아직 없다 — 생기면 여기서 참을 돌려 절반 속도
function dth85Left(a) {
  const s = Math.max(0, a.corpse ? a.corpse.left : 0), d = Math.floor(s / DAY_SEC), h = Math.floor((s % DAY_SEC) / DAY_SEC * 24);
  return d ? `${d}일 ${h}시간` : `${h}시간`;
}
const dth85Layer = f => { const F = FIELDS[f]; return Math.max(1, Math.min(3, parseInt(F ? fno(F) : 1, 10) || (F && F.tier) || 1)); };
function dth85Make(a, e) {
  a.corpse = { left: DTH85.days * DAY_SEC, f: e.field, st: e.stage };
  log(`${a.name}이(가) 일어서지 못했다. 시체가 되어 들것에 실린다. ${DTH85.days}일 안에 대성당으로 데려가야 한다.`, 'bad');
  HOOKS.toast(`${a.name} 시체 · 남은 시간 ${dth85Left(a)}`);
}
// 대성당에서 되살아난다 (짐 · 성장 그대로 · 중상)
function dth85Revive(a, quiet) {
  a.corpse = null; a.down = false; a.hp = Math.max(1, a.hp || 0);
  if (a.status === 'lost') a.status = 'idle';
  injure(a, Math.max(2, a.inj ? a.inj.sev : 2));
  log(`${a.name}이(가) 대성당에서 높은 단계 사제의 신성력으로 되살아났다. (${INJ[a.inj.sev].name} · 성장 그대로)`, 'good');
  if (!quiet) HOOKS.toast(`${a.name} 소생 · 대성당`);
  if (!S.flags.dth85) { S.flags.dth85 = 1; queueModal({ title: '대성당 · 소생', body: ['소피아: 「미궁 안에서 쓰러진 분은 죽지 않아요. 미궁의 힘이 숨을 붙잡아 두거든요.」', '「하지만 사흘 안에 이곳으로 모셔 와야 해요. 그 뒤에는 미궁이 몸을 가져가 언데드가 되고, 그때는 누구도 되돌릴 수 없어요.」', '「되살리는 일은 높은 단계 사제님들이 하세요. 값은 받지 않아요. 다만 크게 다친 몸으로 깨어나니, 치료실에서 충분히 쉬게 해 주세요.」'] }); }
}
// 시한이 다 됐다: 언데드 — 영영 잃는다
function dth85Undead(a) {
  const p = partyOf(a.id);
  if (p) { p.members = p.members.filter(id => id !== a.id); if (p.exp && p.exp.corp85) p.exp.corp85 = p.exp.corp85.filter(id => id !== a.id); }
  for (const q of S.parties) if (q.exp && q.exp.corp85) q.exp.corp85 = q.exp.corp85.filter(id => id !== a.id);
  (S.lost85 || []).forEach(L => { L.ids = L.ids.filter(id => id !== a.id); });
  (S.fallen85 || (S.fallen85 = [])).push({ name: a.name, cls: a.cls, lv: a.lv, day: today() });
  S.advs = S.advs.filter(x => x.id !== a.id);   // 장비도 함께 잃는다
  log(`${a.name}이(가) 미궁에 삼켜져 언데드가 되었다. 다시는 돌아오지 않는다.`, 'bad');
  queueModal({ title: `${a.name}을(를) 잃었다`, body: [`${a.name}의 시체를 ${DTH85.days}일 안에 대성당으로 데려오지 못했다. 미궁이 몸을 가져가 언데드가 되었다.`, '언데드가 된 모험가는 되돌릴 수 없다. 입고 있던 장비도 함께 사라졌다. 이름은 길드 기록에 남는다.'] });
}
// 시한 흐름 · 1일 남았을 때 경고
function dth85Tick(dt) {
  for (const a of S.advs.slice()) {
    const c = a.corpse; if (!c) continue;
    c.left -= dt * (dth85Safe(a) ? DTH85.safe : 1);
    if (c.left <= DAY_SEC && !c.warn) { c.warn = 1; HOOKS.toast(`${a.name}: 언데드가 되기까지 하루 남음!`); queueModal({ title: `${a.name} · 하루 남음`, body: [`${a.name}의 시체가 하루 뒤면 언데드가 된다. 그러면 영영 잃는다.`, '대성당에서 협회 회수를 맡기거나, 다른 파티를 보내 데려오자.'] }); }
    if (c.left <= 0) dth85Undead(a);
  }
  const L = S.lost85 || [];
  for (let i = L.length - 1; i >= 0; i--) if (!L[i].ids.length && (L[i].exp <= today() || !Object.keys(L[i].bag).length && !L[i].gbag.length)) { if (Object.keys(L[i].bag).length || L[i].gbag.length) log(`${FIELDS[L[i].f].name}에 남겨 둔 ${L[i].by}의 짐을 미궁이 삼켰다.`, 'bad'); L.splice(i, 1); }
}
// 싸움이 끝났는데 쓰러진 채면 시체 → 곧장 돌아온다
function dth85Fight(p) {
  const e = p.exp; if (!dth85Out(e) || e.foes.length) return;
  const nw = teamOf(p).filter(a => a.down && !a.corpse);
  if (!nw.length || nw.length === teamOf(p).length) return;
  nw.forEach(a => dth85Make(a, e));
  if (e.mode === 'advance') recall(p, 'loss');
}
// 다른 파티가 그 칸을 지나면 시체와 짐을 데려온다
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
      log(`${p.name}이(가) ${fno(FIELDS[e.field])}-${e.stage}에서 ${ids.map(advById).filter(Boolean).map(a => a.name).join(', ')}의 시체를 찾아 들것에 실었다.`, 'good');
      HOOKS.toast(`${p.name}: 쓰러진 동료를 찾았다`);
      if (e.mode === 'advance') recall(p, 'loss');
    }
    dropOver(p, e);
  }
}
// 들것은 짐칸을 차지한다 — 원정대가 실어 가는 남의 시체
{ const _used85 = usedOf;
  usedOf = function (p) { return _used85(p) + (p.exp && p.exp.corp85 ? p.exp.corp85.length * STRETCHER : 0); };   // eslint-disable-line no-func-assign
}
{ const _sw85 = stepWorld;
  stepWorld = function (dt) {   // eslint-disable-line no-func-assign
    for (const p of S.parties) if (p.exp) { dth85Fight(p); dth85Pick(p); }
    _sw85(dt);
    dth85Tick(dt);
  };
}
// 지상 도착: 시체는 대성당으로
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
// 전멸: 협회 구조대 없음 — 시체와 짐이 그 칸에 남는다
{ const _wipe85 = wipe;
  wipe = function (p) {   // eslint-disable-line no-func-assign
    const e = p.exp; if (!dth85Out(e)) { _wipe85(p); return; }
    const F = FIELDS[e.field], team = teamOf(p);
    const L = { id: (S.lostId85 = (S.lostId85 || 0) + 1), f: e.field, st: e.stage, by: p.name, ids: team.map(a => a.id), bag: Object.assign({}, e.bag), gbag: e.gbag.slice(), exp: today() + DTH85.days };
    team.forEach(a => { a.down = true; a.hp = 0; a.status = 'lost'; a.trips++; if (!a.corpse) a.corpse = { left: DTH85.days * DAY_SEC, f: e.field, st: e.stage }; });
    (e.corp85 || []).forEach(id => L.ids.push(id));   // 실어 가던 남의 시체도 그 칸에 남는다
    (S.lost85 || (S.lost85 = [])).push(L);
    S.stats.wipes = (S.stats.wipes || 0) + 1;
    log(`${p.name}이(가) ${F.name} ${fno(F)}-${e.stage || 1}에서 전멸했다. 시체와 짐이 그 자리에 남았다.`, 'bad');
    queueModal({ title: `${p.name} 전멸`, body: [`${F.name}에서 파티가 모두 쓰러졌다. 시체와 짐은 그 자리에 남아 있다.`, `${DTH85.days}일 안에 대성당으로 데려오지 못하면 언데드가 되어 영영 잃는다. 다른 파티를 그곳으로 보내 직접 데려오거나, 대성당에서 협회 회수를 맡길 수 있다.`] });
    p.last = { got: {}, gear: 0, kills: e.kills, field: e.field, wiped: 1 };
    p.exp = null;
    changed();
  };
}
// 대성당: 잃은 동료 · 협회 회수
function dth85Cost(L) { const n = dth85Layer(L.f) - 1; return S.flags.rec85 ? { g: DTH85.rec[n], f: DTH85.fame[n] } : { g: 0, f: 0 }; }
function lostBox() {
  const L = (S.lost85 || []).filter(x => x.ids.length), fl = S.fallen85 || [];
  if (!L.length && !fl.length) return '';
  const rows = L.map(x => {
    const as = x.ids.map(advById).filter(Boolean), c = dth85Cost(x), F = FIELDS[x.f], minA = as.reduce((m, a) => (!m || a.corpse.left < m.corpse.left ? a : m), null);
    const btn = !c.g ? `<button type="button" class="btn sm gold" data-act="dth85" data-k="${x.id}">협회 회수 (첫 회 무료)</button>`
      : S.gold >= c.g ? `<button type="button" class="btn sm gold" data-act="dth85" data-k="${x.id}">협회 회수 ${fmt(c.g)}G</button>`
      : `<button type="button" class="btn sm" data-act="dth85" data-k="${x.id}" data-f="1">긴급 회수 · 명성 −${c.f}</button>`;
    return `<div class="li"><div class="grow"><span>${as.map(a => esc(a.name)).join(', ')}</span><span class="sub">${esc(F.name)} ${fno(F)}-${x.st || 1} · <span class="red-t">언데드까지 ${minA ? dth85Left(minA) : '-'}</span></span></div>${btn}</div>`;
  }).join('');
  return `<div class="card${L.length ? ' hl' : ''}"><div class="h">잃은 동료</div>${L.length ? `<div class="sub">시체를 ${DTH85.days}일 안에 대성당으로 데려오면 되살릴 수 있어요. 다른 파티가 그 칸을 지나가면 직접 데려와요.</div>${rows}` : ''}${fl.length ? `<div class="sub muted">언데드가 된 이들: ${fl.map(x => `${esc(x.name)}(Lv${x.lv})`).join(' · ')}</div>` : ''}</div>`;
}
Object.assign(ACT, { dth85: d => {
  const L = (S.lost85 || []).find(x => x.id === +d.k); if (!L || !L.ids.length) return;
  const c = dth85Cost(L);
  if (c.g && d.f !== '1') { if (S.gold < c.g) return; S.gold -= c.g; }
  else if (c.g) S.fame = Math.max(0, S.fame - c.f);
  S.flags.rec85 = 1;
  const as = L.ids.map(advById).filter(Boolean); L.ids = [];
  log(`협회 회수대가 ${as.map(a => a.name).join(', ')}의 시체를 대성당으로 옮겼다${c.g ? d.f === '1' ? ` (긴급 · 명성 −${c.f})` : ` (${fmt(c.g)}G)` : ' (첫 회 무료)'}. 짐은 그 자리에 남았다.`, 'good');
  as.forEach(a => dth85Revive(a, true));
  toast(`${as.map(a => a.name).join(', ')} 소생`);
} });
{ const _tb85 = templeBox;
  templeBox = function () { return lostBox() + _tb85(); };   // eslint-disable-line no-func-assign
}
{ const _as85 = advState;
  advState = function (a, p) { return a.corpse ? `<span class="red-t">시체 · 언데드까지 ${dth85Left(a)}</span>` : _as85(a, p); };   // eslint-disable-line no-func-assign
}
