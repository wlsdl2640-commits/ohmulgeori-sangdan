/* 빌드 82 — UI 4단계 시안: 파티 창 (11-30 대표님 「승인할게 여러 개 만들어서 시안으로」 · 회의 f4)
   게임에는 꺼 둠 — window.UI4D = 'A' | 'B' | 'C'일 때만 원정대 창을 새 배치로 그린다(시안 찍기용). 내용은 지금 파티 카드(_partyCard82)를 묶음별로 나눠 다시 놓는다.
   A = 세 묶음 탭(현황 · 개입 / 편성 · 출발 / 방침 · 비콘) — 회의 추천
   B = 왼쪽 파티 목록 + 오른쪽 고른 파티(세 묶음 탭) — 넓은 화면 두 칸 · 좁으면 목록 → 상세 한 화면씩
   C = 한 화면 + 접기(현황은 펼침 · 나머지는 접음)
   공통: 위쪽 「결정 대기」 띠 — 던전 입구 · 이야기를 기다리는 파티를 이름과 함께, 누르면 그 파티로. 넓은 화면은 창을 화면 7 ~ 8할로(body.ui4w). */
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
function ui4Summary(p, on) {
  const e = p.exp, team = teamOf(p), hp = team.length ? team.reduce((s, a) => s + Math.max(0, a.hp) / Math.max(1, derive(a).maxHp), 0) / team.length : 0;
  const st = e ? whereStr(e) : team.length ? `대기 · ${team.length}명` : '비어 있음', wait = e && (e.wait === 'gate' || e.wait === 'talk');
  return `<button type="button" class="ui4p${on ? ' on' : ''}${wait ? ' wait' : ''}" data-act="exptab" data-id="${p.id}"><span class="n">${esc(p.name)}${wait ? ' <i>!</i>' : ''}</span><span class="s">${esc(st)}</span>
    <span class="hpb"><i style="width:${Math.round(hp * 100)}%"></i></span><span class="s">${team.map(a => esc(a.name)).join(' · ') || '—'}${e ? ` · 짐 ${usedOf(p)}/${capOf(p)}` : ''}</span></button>`;
}
const _expPanel82u = PANELS.exp;
PANELS.exp = () => {
  const V0 = typeof window !== 'undefined' && window.UI4D;
  if (!V0) return _expPanel82u();
  const regs = regularParties(); let tab = UI.expTab; if (!regs.some(p => p.id === tab)) tab = regs.some(p => p.id === S.view) ? S.view : regs[0] && regs[0].id;
  UI.expTab = tab; const p = findP(tab); if (!p) return _expPanel82u();
  const G = ui4Grp(), parts = ui4Split(p), wait = ui4Wait();
  if (V0 === 'A') {
    const bar = `<div class="tabs exp">${regs.map(x => `<button type="button" class="tab${tab === x.id ? ' on' : ''}" data-act="exptab" data-id="${x.id}">${esc(x.name)}<small>${x.exp ? esc(whereStr(x.exp)) : `대기 · ${x.members.length}명`}</small></button>`).join('')}</div>`;
    return wait + bar + ui4Tabs(G) + `<div class="ui4body">${parts[G]}</div>`;
  }
  if (V0 === 'B') {
    const list = `<div class="ui4list"><div class="sec" style="margin-top:0"><b>파티</b><span>${regs.length}개</span></div>${regs.map(x => ui4Summary(x, x.id === tab)).join('')}</div>`;
    const det = `<div class="ui4det"><button type="button" class="btn sm ui4back" data-act="ui4list">‹ 파티 목록</button>${ui4Tabs(G)}<div class="ui4body">${parts[G]}</div></div>`;
    return wait + `<div class="ui4two${UI.ui4det ? ' det' : ''}">${list}${det}</div>`;
  }
  // C: 한 화면 + 접기
  const sec = (k, n, open) => `<details class="card ui4c"${open ? ' open' : ''}><summary><b>${n}</b></summary>${parts[k]}</details>`;
  const bar = `<div class="tabs exp">${regs.map(x => `<button type="button" class="tab${tab === x.id ? ' on' : ''}" data-act="exptab" data-id="${x.id}">${esc(x.name)}<small>${x.exp ? esc(whereStr(x.exp)) : `대기 · ${x.members.length}명`}</small></button>`).join('')}</div>`;
  return wait + bar + sec('now', '현황 · 개입', true) + sec('form', '편성 · 출발', !p.exp) + sec('pol', '방침 · 비콘', false);
};
ACT.ui4g = d => { UI.ui4g = d.g; };
ACT.ui4list = () => { UI.ui4det = 0; };
const _expTab82u = ACT.exptab; ACT.exptab = d => { if (typeof window !== 'undefined' && window.UI4D === 'B') UI.ui4det = 1; return _expTab82u(d); };
ACT.ui4go = d => { UI.expTab = +d.id || d.id; UI.ui4g = 'now'; const p = findP(UI.expTab); if (p) { S.view = p.id; if (p.exp && p.exp.wait === 'talk') openWin('battle'); } };
(function () {
  if (typeof document === 'undefined' || !document.head) return;
  const st = document.createElement('style'); st.textContent = `
.ui4wait{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;margin-bottom:6px;background:#5a2414;color:#ffe8b0;border:2px solid #c8783a;border-radius:4px;font-size:12px}
.tabs.ui4t{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:6px 0}
.ui4two{display:grid;grid-template-columns:1fr;gap:10px}
.ui4two .ui4det{display:none}.ui4two.det .ui4list{display:none}.ui4two.det .ui4det{display:block}
.ui4p{display:grid;gap:2px;width:100%;text-align:left;margin-bottom:6px;padding:8px 10px;border:2px solid #6a4428;border-radius:4px;background:#2a2018;color:#f2dca4;cursor:pointer}
.ui4p.on{border-color:#e8b84a;background:#3a2a1a}.ui4p.wait{box-shadow:inset 4px 0 0 #c8402a}
.ui4p .n{font-weight:700}.ui4p .n i{color:#ff7a5a;font-style:normal}.ui4p .s{font-size:12px;opacity:.85}
.ui4p .hpb{height:5px;background:#1a1410;border-radius:2px;overflow:hidden}.ui4p .hpb i{display:block;height:100%;background:#5ac85a}
details.ui4c>summary{cursor:pointer;font-size:15px;font-family:var(--font15);padding:4px 0}
body.ui4w .win{width:min(1100px,78%)!important}
body.ui4w .ui4two{grid-template-columns:minmax(220px,30%) 1fr}
body.ui4w .ui4two .ui4list,body.ui4w .ui4two .ui4det{display:block}
body.ui4w .ui4back{display:none}
@media (orientation:landscape){body.ui4w #app{max-width:none!important}}
@media (max-height:460px){body.ui4w .win{width:100%!important}
 body.ui4w .ui4wait{padding:2px 6px;margin-bottom:4px;font-size:12px} body.ui4w .ui4wait .btn{min-height:24px;padding:1px 8px}
 body.ui4w .tabs.ui4t{margin:3px 0} body.ui4w .tabs.ui4t .tab,body.ui4w .tabs.exp .tab{min-height:26px;padding:2px 6px;font-size:12px}
 body.ui4w .tabs.exp .tab small{display:inline;margin-left:4px} body.ui4w .ui4two{grid-template-columns:minmax(200px,32%) 1fr} body.ui4w .ui4back{display:none}
 body.ui4w .ui4two .ui4list,body.ui4w .ui4two .ui4det{display:block}}`;
  document.head.appendChild(st);
})();
// ───────── 길드원 창 목록 카드 시안 (회의 f4 2 — 카드에는 초상 · 이름 · 직업 · 레벨 · 자격증 · 차수 · 상태 · 장비 칸만, 스킬 나열은 뺀다) ─────────
//   window.UI4D_ADV = 'A' 간결 카드 한 줄씩 · 'B' 카드 격자(넓으면 3 ~ 4칸, 좁으면 2칸) · 'C' 표 한 줄
const ui4State = a => { const p = partyOf(a.id); if (a.inj) return ['부상', 'red-t']; if (a.status === 'away') return [`원정 중 · ${p ? esc(p.name) : ''}`, 'gold-t']; if (a.post) return ['대성당 치유사', '']; return [p ? `대기 · ${esc(p.name)}` : '대기', 'ok-t']; };
const _advCard82u = advCard;
advCard = function (a) {   // eslint-disable-line no-func-assign
  const V0 = typeof window !== 'undefined' && window.UI4D_ADV; if (!V0) return _advCard82u(a);
  const [st, sc] = ui4State(a), nm = esc(typeof fullName82 === 'function' ? fullName82(a) : a.name), tags = `${licTag(a)}${tierTag(a.cls)}`;
  if (V0 === 'C') return `<button type="button" class="ui4row" data-act="advopen" data-id="${a.id}"><img class="por" src="${portrait(a)}" alt=""><span class="n">${nm}</span><span class="c">${CLASSES[a.cls].name} Lv${a.lv}</span><span class="t">${tags}</span><span class="st ${sc}">${st}</span><span class="b"><span class="bar hp"><i data-hp="${a.id}"></i></span><span class="bar fat"><i data-fat="${a.id}"></i></span></span></button>`;
  const body = `<div class="h">${nm}</div><div class="sub">${CLASSES[a.cls].name} Lv${a.lv} ${tags}</div><div class="sub ${sc}">${st}</div>
    <div class="bar hp"><i data-hp="${a.id}"></i></div><div class="bar mp"><i data-mp="${a.id}"></i></div><div class="eqs">${eqIcons(a)}</div>`;
  if (V0 === 'B') return `<div class="card ui4tile" role="button" tabindex="0" data-act="advopen" data-id="${a.id}"><img class="por" src="${portrait(a)}" alt="">${body}</div><!--ui4t-->`;
  return `<button type="button" class="card advc ui4adv" data-act="advopen" data-id="${a.id}"><div class="row"><img class="por" src="${portrait(a)}" alt=""><div class="grow">${body}</div></div></button>`;
};
(function () {
  if (typeof document === 'undefined' || !document.head) return;
  const st = document.createElement('style'); st.textContent = `
.ui4tile .por{width:64px;height:64px}.ui4tile .bar{width:100%}.ui4tile .eqs{justify-content:center}
.ui4row{display:grid;grid-template-columns:36px minmax(90px,1.3fr) 1fr auto 1fr 90px;align-items:center;gap:8px;width:100%;padding:4px 8px;margin-bottom:3px;background:#2a2018;border:1px solid #6a4428;border-radius:3px;color:#f2dca4;text-align:left;cursor:pointer;font-size:12px}
.ui4row .por{width:32px;height:32px}.ui4row .n{font-weight:700}.ui4row .b{display:grid;gap:2px}
.ui4adv .eqs{margin-top:3px}`;
  document.head.appendChild(st);
})();
// 격자 시안(B): 카드들을 격자 상자로 감싼다 (패널 안쪽이 한 칸 그리드라 inline 카드가 흐르지 않음)
const _advPanel82u = PANELS.adv;
PANELS.adv = () => {
  const h = _advPanel82u(); if (typeof window === 'undefined' || window.UI4D_ADV !== 'B') return h;
  const i = h.indexOf('<div class="card ui4tile"'), M = '<!--ui4t-->', j = h.lastIndexOf(M); if (i < 0) return h;
  return h.slice(0, i) + '<div class="ui4grid">' + h.slice(i, j + M.length) + '</div>' + h.slice(j + M.length);
};
(function () { if (typeof document === 'undefined' || !document.head) return; const st = document.createElement('style');
  st.textContent = `.ui4grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;justify-items:stretch}.ui4grid .card.ui4tile{display:grid!important;justify-self:stretch!important;justify-items:center;text-align:center;width:auto!important;box-sizing:border-box;margin:0!important;cursor:pointer}body.ui4w .ui4grid{grid-template-columns:repeat(4,minmax(0,1fr))}@media (max-height:460px){body.ui4w .ui4grid{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
  document.head.appendChild(st); })();
