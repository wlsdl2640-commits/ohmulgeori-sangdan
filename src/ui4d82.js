/* 빌드 82 — UI 4단계: 파티 창 (11-30 대표님 「승인할게 여러 개 만들어서 시안으로」 · 회의 f4 → 12-07 대표님 A 확정)
   파티 카드(_partyCard82)를 세 묶음 탭(현황 · 개입 / 편성 · 출발 / 방침 · 비콘)으로 나눠 보여 준다. 파티 탭 · 원정대 · 레이드 · 새 파티는 원래 창 그대로.
   위쪽 「결정 대기」 띠 — 던전 입구 · 이야기를 기다리는 파티를 이름과 함께, 누르면 그 파티로. */
const UI4_G = [['now', '현황 · 개입'], ['form', '편성 · 출발'], ['pol', '방침 · 비콘']];
function ui4Split(p) {
  const html = _partyCard82(p), seg = html.split('<div class="sec"'), pick = t => seg.filter(s => s.includes(`<b>${t}</b>`)).map(s => '<div class="sec"' + s).join('');
  const go = (html.match(/<div class="btns"><button type="button" class="btn gold grow" data-act="go"[\s\S]*?<\/button><\/div>/) || [''])[0];
  const head = (seg[0].match(/<div class="row"><div class="grow"><div class="h">[\s\S]*?<\/div><\/div>/) || [''])[0];
  if (p.exp) {
    const tog = (html.match(/<div class="btns">(<button type="button" class="btn sm" data-act="recall"[\s\S]*?)?<button type="button" class="btn sm[^"]*" data-act="auto"[\s\S]*?<\/div><\/div>$/) || [''])[0];
    return { head, now: html, form: `<div class="card"><div class="sub muted">원정 중에는 파티 편성 · 목적지를 바꿀 수 없어요. 돌아오면 여기서 다음 원정을 꾸려요.</div></div>`, pol: `<div class="card">${tog || ''}</div>` + bcnBox(p) + sqPartyBox(p) };
  }
  let food = pick('도시락'); food = food.replace(go, '');
  const last = (html.match(/<div class="sub muted">지난 원정:[\s\S]*?<\/div>/) || [''])[0];
  const now = `<div class="card">${head}${last || '<div class="sub muted">아직 원정 기록이 없어요.</div>'}</div>` + sqPartyBox(p);
  const form = `<div class="card">${pick('파티원')}${pick('보급품')}${pick('목적지')}${pick('출발 거점')}${go}</div>`;
  const pol = `<div class="card">${food}</div>` + bcnBox(p);
  return { head, now, form, pol };
}
function ui4Wait() {
  const W = S.parties.filter(p => p.exp && (p.exp.wait === 'gate' || p.exp.wait === 'talk'));
  if (!W.length) return '';
  return `<div class="ui4wait"><b>결정 대기 ${W.length}</b>${W.map(p => `<button type="button" class="btn sm gold" data-act="ui4go" data-id="${p.id}">${esc(p.name)} · ${p.exp.wait === 'gate' ? '던전 입구' : `이야기 ${p.exp.talks && p.exp.talks[0] ? esc(SQ82[p.exp.talks[0].q].who.split(' ·')[0]) : ''}`}</button>`).join('')}</div>`;
}
const ui4Grp = () => (UI4_G.some(g => g[0] === UI.ui4g) ? UI.ui4g : 'now');
function ui4Tabs(G) { return `<div class="tabs ui4t">${UI4_G.map(([k, n]) => `<button type="button" class="tab${G === k ? ' on' : ''}" data-act="ui4g" data-g="${k}">${n}</button>`).join('')}</div>`; }
const _expPanel82u = PANELS.exp;
// 12-07 대표님 A 확정: 파티 탭(원정대 · 레이드 · 새 파티 그대로) 아래 파티 카드를 세 묶음 탭으로, 맨 위에 「결정 대기」 띠
PANELS.exp = () => {
  const keep = partyCard, regs = regularParties();
  partyCard = function (p) {   // eslint-disable-line no-func-assign
    if (!regs.some(x => x.id === p.id)) return keep(p);
    const G = ui4Grp(), parts = ui4Split(p);
    return ui4Tabs(G) + `<div class="ui4body">${parts[G]}</div>`;
  };
  let h; try { h = _expPanel82u(); } finally { partyCard = keep; }   // eslint-disable-line no-func-assign
  return ui4Wait() + h;
};
ACT.ui4g = d => { UI.ui4g = d.g; };
ACT.ui4go = d => { UI.expTab = +d.id || d.id; UI.ui4g = 'now'; const p = findP(UI.expTab); if (p) { S.view = p.id; if (p.exp && p.exp.wait === 'talk') openWin('battle'); } };
(function () {
  if (typeof document === 'undefined' || !document.head) return;
  const st = document.createElement('style'); st.textContent = `
.ui4wait{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;margin-bottom:6px;background:#5a2414;color:#ffe8b0;border:2px solid #c8783a;border-radius:4px;font-size:12px}
.tabs.ui4t{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0}`;
  document.head.appendChild(st);
})();
// ───────── 길드원 창 목록 카드 (회의 f4 2 → 12-07 대표님 A 간결 카드 확정) ─────────
//   카드에는 초상 · 이름 · 직업 · 레벨 · 자격증 · 차수 · 상태 · HP/MP · 장비 칸만, 스킬 나열은 뺀다
const ui4State = a => { const p = partyOf(a.id); if (a.corpse) return [a.status === 'lost' ? '쓰러짐 · 미궁에 남음' : '쓰러짐', 'red-t']; if (a.inj) return ['부상', 'red-t']; if (a.status === 'away') return [`원정 중 · ${p ? esc(p.name) : ''}`, 'gold-t']; if (a.post) return ['대성당 치유사', '']; return [p ? `대기 · ${esc(p.name)}` : '대기', 'ok-t']; };
advCard = function (a) {   // eslint-disable-line no-func-assign
  const [st, sc] = ui4State(a), nm = esc(typeof fullName82 === 'function' ? fullName82(a) : a.name), tags = `${licTag(a)}${tierTag(a.cls)}`;
  return `<button type="button" class="card advc ui4adv" data-act="advopen" data-id="${a.id}"><div class="row"><img class="por" src="${portrait(a)}" alt=""><div class="grow"><div class="h">${nm}</div><div class="sub">${CLASSES[a.cls].name} Lv${a.lv} ${tags}</div><div class="sub ${sc}">${st}</div>
    <div class="bar hp"><i data-hp="${a.id}"></i></div><div class="bar mp"><i data-mp="${a.id}"></i></div><div class="eqs">${eqIcons(a)}</div></div></div></button>`;
};
(function () {
  if (typeof document === 'undefined' || !document.head) return;
  const st = document.createElement('style'); st.textContent = `.ui4adv .eqs{margin-top:3px}`;
  document.head.appendChild(st);
})();
