/* 빌드 81 — 원정대 배치 (11-29 사용자 「원정 보내기 전에, 안전지대에서, 원정대의 배치를 수정 할 수 있음. 전투 시작 위치는 맨 앞 3자리 전위, 그다음이 중위,
   그다음이 후위, 후위보다 뒤에가 짐꾼. 짐꾼 자리를 제외한 모든 각 자리는 3자리씩임」)
   - 자리 번호 slot = 줄 × 3 + 칸 (줄 0 전위 · 1 중위 · 2 후위 / 칸 0 위 · 1 가운데 · 2 아래). 짐꾼 계열은 늘 후위 뒤 짐꾼 자리 (자리 번호 없음).
   - p.form = { 길드원 id: slot } — 길드에 있을 때(출발 전)만 바꾼다. 없거나 빠진 사람은 직업 기본 줄(전사 · 도적 전위, 궁수 · 마법사 중위, 사제 후위)의 빈칸에 넣는다.
   - 이 자리가 전투 시작 자리(view.js formSlotsWide)이고, 줄(전위 · 중위 · 후위)은 전투 계산의 posOf(맞는 빈도 · 궁수 엄호 · 사제 축복)도 정한다.
   - 원정대(p.big) · 레이드대는 예전처럼 직업 차례로 선다.
   11-29 사용자 「전위에는 전사, 도적, 중위는 궁수, 마법사, 후위는 사제」: 줄은 직업이 정한다 — 배치판에서는 그 줄 안의 칸(위 · 가운데 · 아래)만 고른다. */
const FORM_ON = p => !!p && !p.big && !isRaidParty(p);
const formCol0 = a => Math.max(0, Math.min(2, Math.floor(j1Ord(a) / 2)));   // 직업 기본 줄
function formOf(p) {
  if (!FORM_ON(p)) return null;
  const F = p.form || (p.form = {}), team = p.members.map(advById).filter(a => a && !isPorter(a)), ids = new Set(team.map(a => String(a.id))), used = new Set();
  for (const k in F) if (!ids.has(k)) delete F[k];
  team.forEach(a => { const s = F[a.id]; if (Number.isInteger(s) && s >= 0 && s < 9 && Math.floor(s / 3) === formCol0(a) && !used.has(s)) used.add(s); else delete F[a.id]; });
  team.forEach(a => {
    if (F[a.id] != null) return;
    const c = formCol0(a), r = [1, 0, 2].find(r => !used.has(c * 3 + r));   // 그 줄이 차면(넷째 — 출발 못 함, qol.js partyWhy) 자리를 안 준다
    if (r != null) { F[a.id] = c * 3 + r; used.add(c * 3 + r); }
  });
  return F;
}
const formSlotOf = a => { if (!a || isPorter(a)) return null; const p = partyOf(a.id), F = p && formOf(p); return F && F[a.id] != null ? F[a.id] : null; };
// 자리 옮기기: 빈칸이면 옮기고, 누가 있으면 서로 바꾼다
function formMove(pid, aid, slot) {
  const p = S.parties.find(x => x.id === pid), F = formOf(p), a = advById(aid);
  if (!F || p.exp || !a || isPorter(a) || F[aid] == null || !(slot >= 0 && slot < 9) || Math.floor(slot / 3) !== formCol0(a)) return;
  const o = Object.keys(F).find(k => F[k] === slot);
  if (o != null) F[o] = F[aid];
  F[aid] = slot; changed();
}
// 파티 칸(출발 전)의 배치판: 오른쪽이 앞 (전투 화면에서 파티는 오른쪽을 보고 선다)
const FORM_COL_N = ['전위', '중위', '후위'];
function formGrid(p) {
  const F = formOf(p); if (!F) return '';
  const team = teamOf(p), sel = UI.fsel && team.some(a => a.id === UI.fsel && !isPorter(a)) ? UI.fsel : null, por = team.find(isPorter);
  const byS = {}; team.forEach(a => { if (F[a.id] != null) byS[F[a.id]] = a; });
  const cell = s => { const a = byS[s]; return `<button type="button" class="fcell${a ? '' : ' empty'}${a && a.id === sel ? ' on' : ''}${sel && s !== F[sel] && Math.floor(s / 3) === formCol0(advById(sel)) ? ' tgt' : ''}" data-act="fslot" data-id="${p.id}" data-s="${s}">${a ? `<b>${esc(a.name)}</b><small>${CLASSES[a.cls].name}</small>` : '<small>빈 자리</small>'}</button>`; };
  const col = c => `<div class="fcol"><div class="fhd">${FORM_COL_N[c]}</div>${[0, 1, 2].map(r => cell(c * 3 + r)).join('')}</div>`;
  const pcol = `<div class="fcol por"><div class="fhd">짐꾼</div><div class="fcell por${por ? '' : ' empty'}">${por ? `<b>${esc(por.name)}</b><small>${CLASSES[por.cls].name}</small>` : '<small>없음</small>'}</div></div>`;
  return `<div class="sec"><b>배치</b><span>${sel ? '같은 줄에서 옮길 자리를 누르세요 (누가 있으면 서로 바꿔요)' : '길드원을 누르고 같은 줄의 옮길 자리를 누르세요 · 줄은 직업이 정해요 (전위 전사 · 도적 / 중위 궁수 · 마법사 / 후위 사제)'}</span></div>
    <div class="fgrid">${pcol}${col(2)}${col(1)}${col(0)}</div>`;
}
ACT.fslot = d => {
  const p = S.parties.find(x => x.id === +d.id), F = formOf(p), s = +d.s; if (!F || p.exp) return;
  const at = Object.keys(F).find(k => F[k] === s);
  if (UI.fsel && F[UI.fsel] != null && Math.floor(s / 3) === formCol0(advById(UI.fsel))) { if (+at !== UI.fsel) formMove(p.id, UI.fsel, s); UI.fsel = null; }
  else if (UI.fsel && at == null) { const a = advById(UI.fsel); HOOKS.toast(`${a.name}은(는) ${FORM_COL_N[formCol0(a)]}에만 설 수 있어요`); }
  else UI.fsel = at != null ? +at : null;
  renderPanel(true);
};
