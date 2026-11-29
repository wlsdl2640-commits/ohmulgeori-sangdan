/* 빌드 82 — 협회 부속품 자동 판매 · 창고 설정창 (11-30 대표님 「협회로 부속품 자동판매 기능 만들어 두자. 창고에서 설정 가능하게 — 창고 안 설정창에 따로 설정 공간」)
   · 원정대가 돌아오면(arrive → econ.js autoSellRun) 켜 둔 부속품을 남길 수만 남기고 모험가 협회에 판다 — 예전의 물건마다 켜기(S.autoSell[k] = 남길 수)는 그대로.
   · 새로: 「모든 부속품 자동 판매」(S.autoSellAll) — 켜면 부속품 칸의 물건(의뢰품 표시 · 보스 부속품 · 교역품 · 알 · 보관 표시 빼고)을 모두 판다. 물건마다 빼기(S.autoSellNo[k]) · 남길 수.
   · 협회 의뢰 몫 남기기(S.autoSellReq, 기본 켬): 걸려 있는 협회 의뢰에 필요한 만큼은 팔지 않는다.
   · 창고 창 위쪽 「⚙ 자동 판매 설정」 → 설정 화면(UI.invSet) · 「창고로 돌아가기」. */
const autoSellOk = k => ITEMS[k] && itemCat(k) === 'mat' && !ITEMS[k].keep && !ITEMS[k].boss && !ITEMS[k].trade && !k.startsWith('egg_') && k !== 'tmap';
const reqNeed82 = k => (S.autoSellReq !== false ? (S.reqs || []).filter(r => r.item === k).reduce((s, r) => s + (r.qty || 0), 0) : 0);
function autoSellPlan() {   // [k, 팔 수, 값]
  const A = S.autoSell || {}, No = S.autoSellNo || {}, out = [];
  const keys = new Set([...Object.keys(A), ...(S.autoSellAll ? Object.keys(S.inv).filter(autoSellOk) : [])]);
  for (const k of keys) {
    if (!ITEMS[k] || No[k]) continue; if (!S.autoSellAll && A[k] == null) continue;
    const keep = Math.max(A[k] || 0, reqNeed82(k)), q = (S.inv[k] || 0) - keep; if (q > 0) out.push([k, q, Math.round(guildV(k) * q)]);
  }
  return out;
}
autoSellRun = function (who) {   // eslint-disable-line no-func-assign
  let total = 0, n = 0;
  for (const [k, q, g] of autoSellPlan()) { assocFame(k, q, S.inv[k] || 0, false); addTo(S.inv, k, -q); S.gold += g; S.stats.earned += g; total += g; n += q; }
  if (n) { log(`자동 판매${who ? `(${who})` : ''}: 부속품 ${n}개를 모험가 협회에 ${g$(total)}에 팔았다.`); S.stats.autoG = (S.stats.autoG || 0) + total; }
};
function autoSellBox() {
  const all = !!S.autoSellAll, req = S.autoSellReq !== false, A = S.autoSell || {}, No = S.autoSellNo || {};
  const mats = Object.keys(S.inv).filter(k => (S.inv[k] || 0) > 0 && autoSellOk(k)).concat(Object.keys(A).filter(k => ITEMS[k] && !(S.inv[k] > 0)))
    .filter((k, i, L) => L.indexOf(k) === i).sort((x, y) => (ITEMS[x].name < ITEMS[y].name ? -1 : 1));
  const plan = autoSellPlan(), pv = plan.reduce((s, x) => s + x[2], 0), pn = plan.reduce((s, x) => s + x[1], 0);
  const rows = mats.map(k => { const on = all ? !No[k] : A[k] != null, keep = A[k] || 0, rq = reqNeed82(k);
    return `<div class="li${on ? '' : ' dim'}">${iconImg(k)}<div class="grow stack"><span>${ITEMS[k].name} <span class="muted">· 창고 ${S.inv[k] || 0} · 하나 ${g$(Math.round(guildV(k)))}</span></span><span class="sub">${on ? `남길 수 ${keep}${rq ? ` · 의뢰 몫 ${rq} 남김` : ''}` : '팔지 않음'}</span></div>
      <div class="btns"><button type="button" class="btn sm" data-act="as82k" data-it="${k}" data-d="-5"${on ? '' : ' disabled'}>−5</button><button type="button" class="btn sm" data-act="as82k" data-it="${k}" data-d="5"${on ? '' : ' disabled'}>+5</button><button type="button" class="btn sm${on ? ' gold' : ''}" data-act="as82t" data-it="${k}">${on ? '판매 켬' : '판매 끔'}</button></div></div>`; }).join('');
  return `<div class="card"><div class="row"><div class="grow"><div class="h">자동 판매 설정</div><div class="sub">원정대가 돌아올 때 켜 둔 부속품을 남길 수만 남기고 모험가 협회에 팔아요.</div></div><button type="button" class="btn sm" data-act="as82back">창고로 돌아가기</button></div>
    <div class="btns"><button type="button" class="btn sm${all ? ' on gold' : ''}" data-act="as82all">모든 부속품 자동 판매 ${all ? '켬' : '끔'}</button><button type="button" class="btn sm${req ? ' on gold' : ''}" data-act="as82req">협회 의뢰 몫 남기기 ${req ? '켬' : '끔'}</button></div>
    <div class="sub muted">의뢰품 표시 · 보스 부속품 · 교역품 · 알은 팔지 않아요. 지금 돌아오면 ${pn}개 · 약 ${g$(pv)}.</div></div>
    <div class="list">${rows || '<div class="li"><span class="sub muted">창고에 부속품이 없어요.</span></div>'}</div>`;
}
Object.assign(ACT, {
  as82open: () => { UI.invSet = 1; },
  as82back: () => { UI.invSet = 0; },
  as82all: () => { S.autoSellAll = !S.autoSellAll; changed(); },
  as82req: () => { S.autoSellReq = S.autoSellReq === false; changed(); },
  as82t: d => { const k = d.it; S.autoSell = S.autoSell || {}; S.autoSellNo = S.autoSellNo || {};
    if (S.autoSellAll) { if (S.autoSellNo[k]) delete S.autoSellNo[k]; else S.autoSellNo[k] = 1; }
    else if (S.autoSell[k] != null) delete S.autoSell[k]; else S.autoSell[k] = 0;
    changed(); },
  as82k: d => { S.autoSell = S.autoSell || {}; S.autoSell[d.it] = Math.max(0, (S.autoSell[d.it] || 0) + (+d.d)); changed(); }
});
const _invPanel82 = PANELS.inv;
PANELS.inv = () => {
  if (UI.invSet) return autoSellBox();
  const on = S.autoSellAll || Object.keys(S.autoSell || {}).length;
  return `<div class="btns" style="justify-content:flex-end;margin-bottom:4px"><button type="button" class="btn sm${on ? ' gold' : ''}" data-act="as82open">⚙ 자동 판매 설정${on ? ' · 켬' : ''}</button></div>` + _invPanel82();
};
