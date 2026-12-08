/* ───────── 창 화면 ───────── */
const PANELS = {};
const qTag = g => `<span class="q q${g.q}">${QUALITY[g.q].name}</span>`;
const gImg = (g, cls = 'ico') => { const u = gearIconURL(g); return `<img class="${cls}${HR_URL.has(u) ? ' hr' : ''}" src="${u}" alt="">`; };   // 빌드 65: 디자인 그림(hr)은 부드럽게 줄인다
function statLine(st) {
  return Object.entries(st).filter(([, v]) => v !== 0).map(([k, v]) => `${STAT_NAMES[k] || k} ${PCT_STATS.includes(k) || k === 'spdPct' || k === 'cdr' ? (k === 'cdr' || k === 'ccRes' ? '-' : '+') + (Math.round(v * 1000) / 10) + '%' : (v > 0 ? '+' : '') + v}`).join(' · ');
}
const clsList = cls => (cls.includes('all') ? '모든 직업' : cls.map(c => CLASSES[c].name + (jobTier(c) === 1 ? ' 계열' : '')).join('·'));
const gearWho = b => GTYPES[b].who || clsList(GTYPES[b].cls);   // 빌드 65: 같은 계열이라도 못 입는 직업이 있으면(cx) who 글로
// 직업 특성을 글로
const TR_TXT = {
  thrown: v => `암기를 ${v}통까지 지닌다`,
  critMul: v => `치명타 피해 ×${v}`, guard: v => (v < 0 ? `받는 피해 +${Math.round(-v * 100)}%` : `받는 피해 -${Math.round(v * 100)}%`), tank: v => (v < 0 ? '적이 덜 노린다' : v >= 2 ? '적이 아주 자주 노린다' : '적이 자주 노린다'),
  lifesteal: v => `준 피해의 ${Math.round(v * 100)}% 흡혈 (싸움 ${LEECH_CAP.win}초마다 최대 HP ${Math.round(LEECH_CAP.max * 100)}%까지)`, rage: v => `체력이 줄수록 공격력 최대 +${Math.round(v * 100)}%`, pet: () => '동물 동료가 함께 공격',
  pen: v => `방어 ${Math.round(v * 100)}% 무시`, first: v => `싸움 첫 공격 ×${v}`, double: v => `${Math.round(v * 100)}% 확률로 두 번 공격`,
  luck: v => `전리품·금화 +${Math.round(v * 100)}%`, aoe: v => `마법이 다른 적에게 ${Math.round(v * 100)}% 번짐`, mdrain: v => `마법 피해의 ${Math.round(v * 100)}% 흡수 (싸움 ${LEECH_CAP.win}초마다 최대 HP ${Math.round(LEECH_CAP.max * 100)}%까지)`,
  hybrid: v => `기본 공격에 마법 피해 ${Math.round(v * 100)}%`, healPow: v => `치유량 ×${v}`, dot: v => `지속 피해 ×${v}`, bossDmg: v => `보스 피해 ×${v}`, aura: v => `파티 공격력 +${Math.round(v * 100)}%`,
  combo: v => `연계: 기본 공격을 맞힐 때마다 피해 +${Math.round(v * 100)}% (${COMBO_MAX}중첩, 빗나가거나 기절하면 끊김)`, exec: v => `처형: HP ${Math.round(EXEC_HP * 100)}% 아래 적에게 ×${v}`, cover: v => `엄호: 동료가 노려지면 ${Math.round(v * 100)}%로 대신 맞음`,
  pdrain: v => `성스러운 흡수: 마법 피해의 ${Math.round(v * 100)}%만큼 가장 다친 동료 회복`, wagon: v => `마차 짐 +${Math.round(v * 100)}%`, wagonSpd: v => `마차 속도 +${Math.round(v * 100)}%`, scout: v => `파티 이동 속도 +${Math.round(v * 100)}%`, tent: v => `야영은 텐트 (피로 회복 ×${v})`, drop: v => `전리품 +${Math.round(v * 100)}%`
};
Object.assign(TR_TXT, {
  vs: v => Object.entries(v).map(([t, x]) => `${MTYPES[t] ? MTYPES[t].name : t}에게 주는 피해 +${Math.round(x * 100)}%`).join(' · '),
  elw: v => `약점 속성 피해 +${Math.round(v * 100)}%`, immPierce: v => `면역인 적에게도 피해 ${Math.round(v * 100)}%`,
  ccRes: v => `행동 방해 시간 -${Math.round(v * 100)}%`, baImm: () => '기본 공격을 맞지 않는다 (혼자 남으면 맞는다)', subst: () => '싸움마다 쓰러질 한 방을 한 번 피한다'   // 빌드 63
});
const trText = c => Object.entries(CLASSES[c].tr || {}).map(([k, v]) => (TR_TXT[k] ? TR_TXT[k](v) : '')).filter(Boolean).join(' · ');
const tierTag = c => (jobTier(c) > 1 ? ` <span class="tag fame-t">${jobTier(c)}차</span>` : '');
// 빌드 64 룬 개편: 길드원 창에 룬으로 붙은 새 능력치를 있는 것만
function runeDerived(a, d) {
  const pc = v => Math.round(v * 1000) / 10 + '%', out = [];
  if (d.hit) out.push(['명중', '+' + pc(d.hit)]);
  if (d.bblock) out.push(['기본 공격 방어 확률', pc(d.bblock)]);
  if (d.ccRes) out.push(['행동 방해 시간', '-' + pc(d.ccRes)]);
  if (d.blindHit) out.push(['기본 공격 눈멂', pc(d.blindHit)]);
  if (d.blindRes) out.push(['눈멂 저항', pc(d.blindRes)]);
  if (d.lifesteal) out.push(['흡혈', pc(d.lifesteal) + ` · ${LEECH_CAP.win}초에 HP ${Math.round(LEECH_CAP.max * 100)}%까지`]);
  if (d.hpRegen) out.push(['초당 HP 재생', pc(d.hpRegen)]);   // 빌드 69: 신성력 숙련 · 건강함 · 직업 특성 · 도시락
  if (d.msDmg) out.push(['받는 피해', '-' + pc(d.msDmg)]);   // 빌드 69 마석: 다이아몬드 · 오팔 · 아쿠아마린 · 호박 · 흑요석
  if (d.msRefl) out.push(['반사', pc(d.msRefl)]);
  if (d.msShield) out.push(['싸움 시작 보호막', '최대 HP ' + pc(d.msShield)]);
  if (d.msEnd) out.push(['버티기', pc(d.msEnd)]);
  if (d.msHide) out.push(['노려질 확률', '-' + pc(d.msHide)]);
  const ed = RES_FAMS.map(f => [f, runeSum(a, 'd_' + f)]).filter(([, v]) => v > 0);
  if (ed.length) out.push(['속성 피해', ed.map(([f, v]) => `${RES_NAME[f]} +${Math.round(v * 100)}%`).join(' · ')]);
  return out;
}
// 빌드 64 룬 개편: 룬 하나의 무기 · 방어구 효과 (등급 값 · 넷 모두)
const runeBoth = rid => `무기 ${statLine(runeStat(rid, 'w'))} · 방어구 ${statLine(runeStat(rid, 'a'))}`;
const runeValTxt = (st, v) => statLine({ [st]: v }).slice((STAT_NAMES[st] || st).length + 1);
const runeLine = (k, side) => { const F = runeFx(k, side); return `${STAT_NAMES[F.st] || F.st} ${F.v.map(v => runeValTxt(F.st, v)).join(' / ')}`; };
// 빌드 69 장비 9칸: 룬(마름모) · 마석(네모 보석) · 원천물(봉인 — 아이템은 아직) 점
const runeDots = g => {
  const r = runeSlots(g), m = msSlots(g), s = srcSlots(g); if (!r && !m && !s) return '';
  const R = Array.from({ length: r }, (_, i) => { const id = g.runes && g.runes[i]; return id && ITEMS[id] ? `<i style="--c:${ITEMS[id].c}" class="on"></i>` : '<i></i>'; }).join('');
  const M = Array.from({ length: m }, (_, i) => { const id = g.ms && g.ms[i]; return id && ITEMS[id] ? `<i style="--c:${ITEMS[id].c}" class="ms on"></i>` : '<i class="ms"></i>'; }).join('');
  return ` <span class="runes">${R}${M ? '<b></b>' + M : ''}${s ? '<b></b>' + '<i class="src"></i>'.repeat(s) : ''}</span>`;
};
const slotCnt = g => [`룬 ${(g.runes || []).length}/${runeSlots(g)}`, msSlots(g) ? `마석 ${(g.ms || []).length}/${msSlots(g)}` : '', srcSlots(g) ? `원천물 0/${srcSlots(g)}` : ''].filter(Boolean).join(' · ');
// 장비 칸 창 맨 위: 9칸 한 줄 (열린 칸 · 끼운 것 · 아직 안 열린 칸은 여는 레어도)
function slot9Strip(g) {
  if (!runeSlots(g)) return '<div class="sub muted">화살 · 표창에는 장비 칸이 없어요.</div>';
  const q = g.q || 0, grp = [['룬', 'r'], ['마석', 'm'], ['원천물', 's']].map(([nm, k], gi) => { if (k === 'm' && !MASEOK_ON) return '';
    const cells = [0, 1, 2].map(j => {
      const i = gi * 3 + j, id = k === 'r' ? g.runes && g.runes[j] : k === 'm' ? g.ms && g.ms[j] : null;
      if (id && ITEMS[id]) return `<span class="s9 on">${iArt(id, 1)}</span>`;
      return q >= i ? `<span class="s9 open">${rqEmpty(1)}</span>` : `<span class="s9 lock" style="--c:${QUALITY[i].c}"><small>${QUALITY[i].name}</small></span>`;
    }).join('');
    return `<span class="s9g ${k}"><span class="s9h">${nm}</span><span class="s9c">${cells}</span></span>`;
  }).join('');
  return `<div class="slot9">${grp}</div>`;
}
const costStr = (s, a) => (s.passive ? '지속 효과' : s.cost.hp ? `HP ${Math.round(s.cost.hp * 100)}%` : `MP ${a ? skMp(a, s) : s.cost.mp}`);   // 빌드 69 밤: 길드원가 있으면 그 계열의 MP (마법사 · 성직자 ×MP69.caster)
const needStr = need => Object.entries(need).map(([k, q]) => { const h = S.inv[k] || 0; return `<span class="${h >= q ? '' : 'red-t'}">${ITEMS[k].name} ${h}/${q}</span>`; }).join(' · ');
const dots = (n, max) => '●'.repeat(n) + '○'.repeat(Math.max(0, max - n));
const licTag = a => { const L = LICENSE[a.rank || 0]; return `<span class="lic" style="--c:${L.c}">${L.name}</span>`; };
const injTag = a => (a.inj ? ` <span class="tag" style="color:${INJ[a.inj.sev].c}">${INJ[a.inj.sev].name}</span>` : '');
const mini = a => `<img class="ico" src="${portrait(a)}" alt="" style="width:20px;height:24px">`;
// 다친 길드원 한 줄: 치료 진행과 처치 버튼 (act: 패널은 data-act, 길드원 창은 data-mact)
function careRow(a, plan, act = 'act') {
  const I = INJ[a.inj.sev], rate = dayHeal(a, plan), days = Math.max(1, Math.ceil(injLeft(a) / rate)), done = treatedToday(a), tp = treatPreview(a);
  const b = (k, label, ok, cls = '') => `<button type="button" class="btn sm ${cls}" data-${act}="treat" data-id="${a.id}" data-k="${k}"${ok ? '' : ' disabled'}>${label}</button>`;
  const btns = [
    b('herb', `히포크리초 ${HERB_USE}개 +${HERB_PTS}`, !done && (S.inv.herb || 0) >= HERB_USE),
    S.bld.temple ? b('med', tp.med ? `${ITEMS[tp.med.k].name} +${tp.med.v}` : '약재 없음', !done && tp.med) : '',
    b('pot', tp.pot ? `${ITEMS[tp.pot.k].name} +${tp.pot.v}` : '물약 없음', !done && tp.pot),
    canOp() ? b('op', a.inj.op ? '수술 받음' : `수술 ${fmt(opCost(a))}G`, !a.inj.op && S.gold >= opCost(a), 'gold') : ''
  ].join('');
  return `<div class="li col"><div class="row">${mini(a)}<div class="grow stack"><span>${esc(a.name)} <span class="muted">${CLASSES[a.cls].name} Lv${a.lv}</span> <span class="tag" style="color:${I.c}">${I.name}</span></span><span class="sub">치료 <b data-injn="${a.id}"></b>/${a.inj.need} · 하루 ${Math.round(rate)}씩 · 약 ${days}일${done ? ' · <span class="ok-t">오늘 처치함</span>' : ''}</span></div></div>
    <div class="bar inj"><i data-inj="${a.id}"></i></div><div class="btns">${btns}</div></div>`;
}

/* 길드 랭크 */
function rankCard() {
  const r = S.rank || 0, Rk = RANKS[r], q = rankReqs();
  const head = `<div class="row"><span class="rk">${Rk.name}</span><div class="grow"><div class="h">${Rk.name}랭크 · ${Rk.title}</div><div class="sub">랭크가 오르면 새 필드와 시설, 더 많은 파티·매대·방, 거래 혜택이 열려요.</div></div></div>`;
  if (!q) return `<div class="card hl">${head}<div class="sub gold-t">가장 높은 랭크에 올랐어요.</div></div>`;
  const N = RANKS[r + 1];
  const rows = q.map(x => `<div class="row sub"><span class="grow${x.ok ? ' ok-t' : ''}">${x.ok ? '✔' : '·'} ${x.label}</span><span class="num${x.ok ? ' ok-t' : ''}">${x.flag ? (x.ok ? '완료' : '아직') : `${fmt(x.cur)}/${fmt(x.need)}${x.gold ? 'G' : ''}`}</span></div>`).join('');
  return `<div class="card${rankReady() ? ' hl' : ''}">${head}
    <div class="sec" style="margin-top:2px"><b>${N.name}랭크 「${N.title}」 심사 조건</b></div><div>${rows}</div>
    <div class="sub gold-t">오르면: ${rankGifts(r + 1).join(' · ')}</div>
    <button type="button" class="btn gold block" data-act="rankup"${rankReady() ? '' : ' disabled'}>${rankReady() ? '랭크업 심사 받기' : '조건을 모두 채우면 심사를 받을 수 있어요'}</button></div>`;
}

/* 상단 */
// 상단: 하위 메뉴 → 창
const subBtn = (id, label, sub, hl) => `<button type="button" class="subbtn${hl ? ' hl' : ''}" data-act="sub" data-id="${id}"><b>${label}</b><span class="sub">${sub}</span></button>`;
PANELS.co = () => {
  const p = dateParts(S.t), dd = S.settleDay - today(), cost = rent() + payroll(), q = rankReqs();
  const done = q ? q.filter(x => x.ok).length : 0;
  return `
  <div class="card hl">
    <div class="row"><span class="rk">${RANKS[S.rank || 0].name}</span><div class="grow"><div class="h">${esc(S.company)}${S.league && S.league.last && S.league.last.rank === 1 ? ' <small class="gold-t">이달의 길드</small>' : ''}</div><div class="sub">${RANKS[S.rank || 0].title} · 미궁도시 ${WORLD.capital} · ${p.y}년</div></div></div>
    <div class="stats"><span>길드원 <b>${living().length}/${beds()}</b></span><span>파티 <b>${regularParties().length}/${partyMax()}${raidParty() ? ' + 레이드대' : ''}</b></span><span>처치 <b>${fmt(S.stats.kills)}</b></span><span>부상 <b class="${patients().length ? 'red-t' : ''}">${patients().length}</b></span><span>던전 <b>${TIER_FIELDS.filter(f => S.fields[f].cleared).length}/${TIER_FIELDS.length}</b></span></div>
  </div>
  <div class="submenu">
    ${subBtn('co_rank', '길드 랭크', q ? `다음 ${RANKS[(S.rank || 0) + 1].name}랭크 조건 ${done}/${q.length}` : '가장 높은 랭크', rankReady())}
    ${subBtn('co_money', '월말 정산', `D-${dd} · <span class="${S.gold >= cost ? '' : 'red-t'}">${fmt(cost)}G</span>`, dd <= 3)}
    ${subBtn('co_spon', '후원', `${Object.values(S.spons).reduce((s2, v) => s2 + v, 0)}/${Object.keys(SPONSORS).length * 3}단계`)}
    ${subBtn('co_king', '왕국 교역', S.king && S.king.visit ? `<span class="gold-t">${KINGDOMS[S.king.visit.k].name} 방문 중 · D-${S.king.visit.until - today()}</span>` : '이웃 왕국 상단이 물건을 사러 와요', !!(S.king && S.king.visit))}
    ${subBtn('co_wx', '날씨', (() => { const w = wxNow(null); return `${SEASONS[w.se].name} · ${wxLabel(w)} · 예보와 원정지 날씨`; })())}
    ${subBtn('co_league', '길드 랭킹', (() => { const st = leagueStand(), my = st.findIndex(x => x.me); return `이달 ${my + 1}위 · ${fmt(leagueScore())}점 · 1위 ${esc(st[0].n)}`; })(), leagueStand()[0].me)}
    ${subBtn('dex', '도감', dexSub())}
    ${subBtn('achv', '업적', `${achvDone()}/${ACHV.length} 달성 · 돈·명성·마법사의 돌`)}
    ${subBtn('hall', '명예의 전당', `동상 ${(S.hall || []).length}/${HALL_MAX} · Lv${RETIRE_LV} 길드원 은퇴${S.advs.some(a => a.lv >= RETIRE_LV) ? ' · <span class="gold-t">은퇴할 수 있는 길드원가 있어요</span>' : ''}`, S.advs.some(a => a.lv >= RETIRE_LV))}
    ${subBtn('co_relic', '유물', `${(S.relics || []).length}/${relicFields().length}개 · 던전 공략 보상`)}
    ${subBtn('co_goal', '목표', S.flags.guildHQ ? '암살자 길드 본부 토벌 완료' : S.flags.guildDown ? '길드 지부 토벌 · 본부는 지하미궁 통로' : raidReady() ? '<span class="gold-t">길드 토벌 준비 완료</span>' : '암살자 길드 · 마왕의 봉인', raidReady() && !S.flags.guildDown)}
    ${subBtn('co_log', '소식', esc((S.log[0] && S.log[0].text) || '아직 없어요').slice(0, 22) + '…')}
    ${subBtn('co_set', '설정', `저장 코드 · v${VERSION}`)}
  </div>`;
};
PANELS.co_rank = () => rankCard();
PANELS.co_king = () => {
  const v = S.king && S.king.visit;
  const visit = v ? (() => {
    const D = KINGDOMS[v.k];
    const rows = v.order.map(o => { const have = S.inv[o.it] || 0, left = o.n - o.got, one = Math.round(ITEMS[o.it].v * v.m * festSellMul(v.k)); return `<div class="li">${iconImg(o.it)}<div class="grow"><span>${ITEMS[o.it].name} <b class="num">${o.got}/${o.n}</b></span><span class="sub">하나에 ${fmt(one)}G (기준가 ${ITEMS[o.it].v}G) · 창고 ${have}</span></div><button type="button" class="btn sm gold" data-act="kingsell" data-it="${o.it}"${left > 0 && have > 0 ? '' : ' disabled'}>${left <= 0 ? '다 채움' : have ? `${Math.min(left, have)}개 팔기` : '창고에 없음'}</button></div>`; }).join('');
    return `<div class="card hl" style="--kc:${D.c}"><div class="row"><span class="kbadge" style="background:${D.c};color:${D.c2}">${D.race}</span><div class="grow"><div class="h">${D.name} 상단</div><div class="sub">${D.desc}</div></div></div>
      <div class="sub gold-t">${festOf(v.k) ? '🎉 축제 중: 사 가는 값 두 배, 파는 물건 30% 할인 · ' : ''}${dayLabel(v.until)}까지 머물러요 (D-${v.until - today()}) · 기준가의 ${Math.round(v.m * 100 * festSellMul(v.k))}% · 지금까지 ${fmt(v.earned)}G${v.full ? ' · <span class="ok-t">주문 완료</span>' : ''}</div>
      <div class="list">${rows}</div>
      ${v.goods && v.goods.length ? `<div class="sec"><b>가져온 물건</b><span>그 나라 상단 전용 물건도 가져와요</span></div><div class="list">${v.goods.map((o, i) => `<div class="li">${iconImg(o.it)}<div class="grow"><span>${ITEMS[o.it].name} <span class="muted">· 남은 ${o.n}</span></span><span class="sub">${EXCL[o.it] ? `${ITEMS[o.it].desc}<br><span class="gold-t">전용 · ${exclEffText(o.it)}</span>` : ITEMS[o.it].recipe ? `${needTxt(FOODS[ITEMS[o.it].recipe].need)}<br><span class="gold-t">레시피 · 사면 도감 「요리」에 적혀요</span>` : `${ITEMS[o.it].veg ? '특산 채소 · 재배소에 심을 수 있어요 · ' : ''}창고 ${S.inv[o.it] || 0}`}</span></div>${ITEMS[o.it].recipe && knows(ITEMS[o.it].recipe) ? '<button type="button" class="btn sm" disabled>앎</button>' : `<button type="button" class="btn sm gold" data-act="kingbuy" data-i="${i}"${o.n > 0 && S.gold >= o.price ? '' : ' disabled'}>${o.n > 0 ? fmt(o.price) + 'G' : '다 팔림'}</button>`}${ITEMS[o.it].veg && o.n > 1 ? `<button type="button" class="btn sm" data-act="kingbuy" data-i="${i}" data-q="5"${o.n > 0 && S.gold >= o.price * Math.min(5, o.n) ? '' : ' disabled'}>×${Math.min(5, o.n)}</button>` : ''}</div>`).join('')}</div>` : ''}</div>`;
  })() : `<div class="card"><div class="sub">지금은 찾아온 왕국 상단이 없어요. ${S.king ? `${dayLabel(S.king.next)}쯤 다음 상단이 올 거예요.` : ''}</div></div>`;
  const list = KINGDOM_IDS.map(k => { const D = KINGDOMS[k], open = kingOpen(k), f = favorOf(k), t = favorTier(f), nx = FAVOR[t + 1];
    return `<div class="card${open ? '' : ' dim'}"><div class="row"><span class="kbadge" style="background:${D.c};color:${D.c2}">${D.race}</span><div class="grow"><div class="h">${D.name} <small>${FAVOR[t].name}</small></div><div class="sub">${open ? `호감 ${Math.floor(f)}${nx ? `/${nx.at}` : ''} · 값 ${Math.round(FAVOR[t].m * 100)}%` : `${FIELDS[D.need].name}에 가 보면 교역을 시작해요`}</div></div></div>
    ${open ? `<div class="sub muted">찾는 물건: ${D.wants.filter(i => ITEMS[i]).map(i => ITEMS[i].name).join(', ')}</div>` : ''}</div>`; }).join('');
  return `${visit}<div class="sec"><b>이웃 왕국</b><span>주문을 채울수록 값을 더 쳐줘요</span></div>${list}`;
};
PANELS.co_relic = () => {
  const own = S.relics || [];
  return `<div class="sub">던전을 공략하면 그 주인이 지키던 유물을 하나씩 얻어요. 유물은 길드 전체에 힘을 줘요.</div>` + relicFields().map(f => { const R = RELICS[f], on = own.includes(f);
    return `<div class="card${on ? ' hl' : ' dim'}"><div class="row"><span class="relic${on ? ' on' : ''}"></span><div class="grow"><div class="h">${on ? R.name : '???'}</div><div class="sub">${on ? R.desc : `${FIELDS[f].dungeon.name} 공략 보상`}</div></div></div></div>`; }).join('');
};
PANELS.co_money = () => {
  const dd = S.settleDay - today(), cost = rent() + payroll(), sp = dateParts(S.settleDay * DAY_SEC);
  return `<div class="sec" style="margin-top:0"><b>${sp.m}월 ${sp.d}일 정산</b><span>D-${dd}</span></div>
  <div class="card">
    ${RENT_ON ? '' : '<!--'}<div class="row"><span class="grow">암살자 길드 자릿세${rentSales() ? ` <span class="sub muted">· 기본 ${fmt(rentBase())} + 이달 상점 판매액의 3% ${fmt(rentSales())}</span>` : ''}</span><span class="num ${rent() ? 'red-t' : 'ok-t'}">${rent() ? fmt(rent()) + 'G' : '없음'}</span></div>${RENT_ON ? '' : '-->'}
    <div class="row"><span class="grow">길드원 봉급 ${living().length}명</span><span class="num">${fmt(payroll())}G</span></div>
    <div class="row"><span class="grow"><b>합계</b></span><span class="num ${S.gold >= cost ? 'ok-t' : 'red-t'}">${fmt(cost)}G</span></div>
    <div class="sub">${S.gold >= cost ? '지금 가진 돈으로 낼 수 있어요.' : '돈이 모자라요. 자릿세를 못 내면 창고가 털리고, 봉급이 두 달 밀리면 길드원가 떠나요.'} 날짜는 게임을 켜 둔 동안에만 흘러요.</div>
  </div>
  ${ledgerBox()}
  ${S.bld.temple && S.bless ? `<div class="sec"><b>대성당의 축복</b><span>다음 정산까지</span></div><div class="card hl"><div class="h">${BLESSINGS[S.bless.id].name}</div><div class="sub">${BLESSINGS[S.bless.id].desc}</div></div>` : ''}`;
};
PANELS.co_spon = () => Object.entries(SPONSORS).map(([k, P]) => {
  const t = spn(k), open = sponsorOpen(k);
  if (!open) return `<div class="card dim"><div class="h">${P.name}</div><div class="sub">${FIELDS[P.need].name}이(가) 열리면 후원할 수 있어요.</div></div>`;
  const next = t < 3 ? `<div class="row"><span class="sub grow">다음: ${P.perks[t]} · 명성 +${P.fame[t]}</span><button type="button" class="btn sm gold" data-act="sponsor" data-id="${k}"${S.gold < P.cost[t] ? ' disabled' : ''}>후원 ${fmt(P.cost[t])}G</button></div>` : '<div class="sub ok-t">모든 후원을 마쳤어요.</div>';
  return `<div class="card${t ? ' hl' : ''}"><div class="row"><div class="grow"><div class="h">${P.name} <small class="gold-t">${dots(t, 3)}</small></div><div class="sub">${P.desc}</div></div></div>
    ${t ? `<div class="sub ok-t">받는 혜택: ${P.perks.slice(0, t).join(' · ')}</div>` : ''}${next}</div>`;
}).join('');
PANELS.co_goal = () => {
  const R = GUILD_RAID, rd = S.flags.guildDown, hq = S.flags.guildHQ;   // 빌드 70: 뒷골목 은신처 = 지부(자릿세 절반) · 지하미궁 통로의 본부(자릿세 끝)
  const hqCard = !rd ? '' : hq ? '<div class="card hl"><div class="h">암살자 길드 본부 토벌 <small class="ok-t">완료</small></div><div class="sub">오물거리에 더는 자릿세가 없다. 손님도 늘었다.</div></div>'
    : `<div class="card hl"><div class="h">암살자 길드 본부</div><div class="sub">뒷골목의 검은 두건은 대역이었다. 지부가 무너져 자릿세는 절반이 됐다. 진짜 본부는 라비린토스 지하 「지하미궁 통로」(Lv120 ~ 140) 끝의 던전 — 지하수로 깊은 곳 → 옛 제국 수로(Lv100) → 지하미궁 통로 차례로 열린다. 본부를 토벌하면 자릿세가 끝난다.</div>
      <div class="stats"><span class="${S.fields.sewer && S.fields.sewer.cleared ? 'ok-t' : ''}">지하수로 깊은 곳</span><span class="${S.fields.aqueduct && S.fields.aqueduct.cleared ? 'ok-t' : ''}">옛 제국의 대저수조</span><span class="${S.fields.passage && S.fields.passage.found ? 'ok-t' : ''}">길드 본부 입구</span></div></div>`;
  const raid = rd ? '<div class="card dim"><div class="h">암살자 길드 지부 토벌 <small class="ok-t">완료</small></div><div class="sub">뒷골목 은신처(지부)를 무너뜨려 자릿세가 절반이 됐다.</div></div>' + hqCard
    : `<div class="card${raidReady() ? ' hl' : ''}"><div class="h">암살자 길드 지부 토벌</div>
      <div class="sub">매달 자릿세를 뜯어 가는 길드의 은신처(7번가 뒷골목)를 쓸어버리면 자릿세가 절반이 돼요. 은신처는 Lv28 이상 파티를 권해요. 길드의 진짜 본부는 라비린토스 지하 깊은 곳에 있어요.</div>
      <div class="stats"><span class="${S.fame >= R.fame ? 'ok-t' : ''}">명성 ${S.fame}/${R.fame}</span><span class="${living().length >= R.advs ? 'ok-t' : ''}">길드원 ${living().length}/${R.advs}명</span><span class="${spn(R.sponsor) >= R.tier ? 'ok-t' : ''}">시민회 후원 ${spn(R.sponsor)}/${R.tier}단계</span></div>
      ${raidReady() ? '<div class="sub gold-t">준비 완료! 원정 창에서 7번가 뒷골목을 목적지로 고르세요.</div>' : ''}</div>`;
  return `${raid}<div class="card dim"><div class="h">마왕의 봉인 <small>${TIER_FIELDS.filter(f => S.fields[f].cleared).length}/${TIER_FIELDS.length}</small></div><div class="sub">필드마다 10 스테이지마다 필드 보스가 있고, 1-50의 주인을 쓰러뜨리면 던전 입구가 열린다. 던전은 한 번만 공략할 수 있고, 공략하면 큰 보상과 함께 길드 랭크업 조건 하나가 채워진다.</div></div>`;
};
PANELS.co_log = () => `<div class="card"><div class="log">${S.log.slice(0, 40).map(l => `<div class="${l.kind}"><span class="d">${l.d}</span>${esc(l.text)}</div>`).join('') || '<div>아직 소식이 없어요.</div>'}</div></div>`;
PANELS.co_set = () => `<div class="card"><div class="sub">진행 상황은 이 기기에 자동 저장돼요. 앱을 닫아도 최대 ${Math.round(offlineCap() / 3600)}시간까지 원정과 판매가 계속되고, 날짜와 시각은 그대로예요.</div>
    <div class="sec"><b>저장 코드</b><span>다른 기기로 옮기기</span></div>
    <div class="sub">저장 코드를 복사·공유·파일로 두면 다른 기기나 새로 설치한 앱으로 진행 상황을 옮길 수 있어요. 코드는 압축되어 짧고, 붙여 넣을 때 앞뒤 공백이나 줄바꿈은 알아서 지워요.</div>
    <div class="btns"><button type="button" class="btn sm gold" data-act="export">저장 코드 만들기</button><button type="button" class="btn sm" data-act="import">저장 코드로 불러오기</button>${isApp() ? '<button type="button" class="btn sm" data-act="update">업데이트 확인</button>' : ''}</div>
    <div class="sec"><b>백업 슬롯</b><span>이 기기에 ${SLOT_N}개</span></div>
    <div class="sub">지금 진행 상황을 슬롯에 넣어 두고, 잘못됐을 때 되돌릴 수 있어요. 자동 저장과는 따로예요.</div>
    <div class="list">${slotRows()}</div>
    <div class="sec"><b>배속</b><span>위 「1×」 단추로 1 · 2 · 3 · 5배</span></div>
    <div class="btns">${SPEED_OPT.map(n => `<button type="button" class="btn sm${S.spdOn && S.spdOn[n] ? ' on' : ''}" data-act="spdopt" data-n="${n}">${n}배속 ${S.spdOn && S.spdOn[n] ? '켬' : '끔'}</button>`).join('')}</div>
    <div class="sub muted">켜 두면 배속 단추에 ${SPEED_OPT.map(n => n + '배').join(' · ')}도 들어가요. 빠를수록 기기가 뜨거워지고 배터리를 많이 써요.</div>
    <div class="sec"><b>소리</b><span>효과음과 배경음</span></div>
    <div class="btns"><button type="button" class="btn sm${AU.sfx ? ' on' : ''}" data-act="ausfx">효과음 ${AU.sfx ? '켬' : '끔'}</button><button type="button" class="btn sm${AU.bgm ? ' on' : ''}" data-act="aubgm">배경음 ${AU.bgm ? '켬' : '끔'}</button><span class="step"><button type="button" class="btn sm" data-act="auvol" data-d="-0.1">−</button><span>음량 ${Math.round(AU.vol * 100)}%</span><button type="button" class="btn sm" data-act="auvol" data-d="0.1">+</button></span></div>
    <div class="sub muted">배경음은 길드 앞·필드·던전·보스·투기장·마계마다 달라요. 소리는 화면을 한 번 누른 뒤부터 나요.</div>
    <div class="btns"><button type="button" class="btn sm red" data-act="reset">처음부터 다시 하기</button></div>
    <div class="sub muted">버전 ${VERSION}${BUILD_NO ? ` · 빌드 ${BUILD_NO}` : ''}</div></div>`;

/* 시설 */
function smithyBox() {
  const maxT = GTIERS.reduce((m, T, i) => (S.bld.smithy >= T.smith ? i : m), 0);
  if (UI.smithT == null || UI.smithT > maxT) UI.smithT = maxT;
  const t = UI.smithT, q = 0, fsm = forgeSel();   // 빌드 72: 레어도는 무작위 + 대장장이 실력 (정해진 레어도 제작은 없앰 — forge72.js)
  const chips = GTIERS.map((T, i) => `<button type="button" class="btn sm${i === t ? ' on' : ''}" data-act="smithT" data-i="${i}"${S.bld.smithy >= T.smith ? '' : ' disabled'}>${T.name}</button>`).join('');
  const qchips = [0, 3, 4, 5, 6].map(k => `<button type="button" class="btn sm q${k}${k === q ? ' on' : ''}" data-act="smithQ" data-q="${k}">${k ? QUALITY[k].name : '일반 제작'}</button>`).join('');
  const B = q >= 3 ? BOSS_RECIPE[q] : null;
  const rowOf = (b, lv) => {   // 빌드 64: 2차 직업 장비는 늪지 단계부터 · 빌드 67: 2차 직업 방어구는 그 단계 칩의 착용 레벨마다 한 줄
    const g = { base: b, t, q, lv }, why = forgeGearWhy(b, t, lv, fsm), ok = !why;
    return `<div class="li">${gArt(g, 1)}<div class="grow"><span>${gearName(g)}${q ? ' ' + qTag(g) : ''} <span class="muted">· ${gearWho(b)} · Lv${gearReqLv(g)}+</span></span><span class="sub">${statLine(gearStats(g))}${isAmmo(g) ? ` · ${fmt(ammoMax(g))}${ammoUnit(g)}` : ''}</span><span class="sub">${needStr(forgeNeed(b, t))} · ${fmt(forgeGearFee(t, fsm))}G · ${hoursTxt(forgeGearH(t))}</span></div><div class="btns col"><button type="button" class="btn sm gold" data-act="smith" data-b="${b}" data-t="${t}" data-q="${q}" data-lv="${lv || 0}"${ok ? '' : ' disabled'}>제작</button>${isAmmo(g) && !q ? `<button type="button" class="btn sm" data-act="buyammo" data-b="${b}" data-t="${t}" data-lv="${lv || 0}" title="${esc(buyAmmoWhy(b, t, lv))}"${buyAmmoWhy(b, t, lv) ? ' disabled' : ''}>사기 ${fmt(ammoPrice(b, t, lv))}G</button>` : ''}</div></div>`;
  };
  const rows = CRAFT_IDS.flatMap(b => (LADDER_B[b] ? ladderSteps(t).map(L => rowOf(b, L)) : tierOk(b, t) ? [rowOf(b, 0)] : [])).join('');
  const note = B ? `<div class="sub ${S.bld.smithy >= smithLv(t, q) ? 'gold-t' : 'red-t'}">${QUALITY[q].name} 장비는 그 등급이 반드시 나와요. 보스 전용 부속품이 들고, 대장간 Lv${smithLv(t, q)}이 필요해요. ${slot9Txt(q)}.${q === 6 ? ' 신성 장비에는 레이드 몬스터의 부속품도 들어가요.' : ''}</div>`
    : '<div class="sub muted">레어도는 완성될 때 정해져요. 솜씨 좋은 대장장이일수록 좋은 레어도가 잘 나와요. 재료는 「재료 제작」에서 만든 가공 재료와 마정석이에요.</div>';
  const st = ['enh', 'mat', 'fix'].includes(UI.smithTab) ? UI.smithTab : 'make';   // 11-21 16:11 사용자 「합성탭은 빼주고」 — 장비 합성(store.js fuseBox)은 화면에서 뺌(코드는 남김)   // 빌드 64: 강화 탭은 없앴다
  const tabs = `<div class="tabs">${[['make', '장비 제작'], ['mat', '재료 제작'], ['enh', '주문서 강화'], ['fix', '수리']].map(([id, n]) => `<button type="button" class="tab${st === id ? ' on' : ''}" data-act="smithTab" data-t="${id}">${n}</button>`).join('')}</div>`;
  if (st === 'enh') return tabs + (typeof scrollBox === 'function' ? scrollBox() : enhBox());   // 빌드 78: 주문서 강화 (scroll78.js — 옛 +1 ~ +30 enhBox 대신)
  if (st === 'fix') return tabs + repairBox();   // 빌드 78: 내구도 · 숫돌 수리
  if (st === 'mat') return tabs + forgeSmithBox() + forgeMatBox();   // 빌드 72: 재료 제작 (forge72.js)
  if (st === 'fuse') return tabs + fuseBox();   // 빌드 63: 같은 레어도 9점 합성 (store.js)
  return `${tabs}${forgeSmithBox()}${typeof catPick === 'function' ? catPick() : ''}<div class="btns">${chips}</div>${note}<div class="list">${rows}</div>`;
}
function templeBox() {
  const B = S.bless && BLESSINGS[S.bless.id], hs = healers(), plan = healPlan(), pats = patients();
  const free = S.advs.filter(a => isHealer(a.cls) && !a.post && a.status === 'idle' && !a.inj);
  const hrows = hs.map(h => `<div class="li">${mini(h)}<div class="grow"><span>${esc(h.name)} <span class="muted">${CLASSES[h.cls].name} Lv${h.lv}</span></span><span class="sub">치료력 하루 +${Math.round(healPow(h))} · 환자 둘까지${SURGEONS.includes(h.cls) ? ' · 수술 가능' : ''}</span></div><button type="button" class="btn sm" data-act="post" data-id="${h.id}" data-on="0">내리기</button></div>`).join('');
  const add = hs.length < healerSlots() ? free.map(a => `<button type="button" class="pick" data-act="post" data-id="${a.id}" data-on="1"><i class="chk"></i>${mini(a)}<span class="grow">${esc(a.name)} <span class="muted">${CLASSES[a.cls].name} Lv${a.lv}${partyOf(a.id) ? ' · ' + esc(partyOf(a.id).name) + '에서 빠짐' : ''}</span></span><span class="sub num">+${Math.round(healPow(a))}/일</span></button>`).join('') : '';
  return `${B ? `<div class="sub gold-t">이번 달: ${B.name} · ${B.desc}</div>` : ''}
    <div class="sec" style="margin-top:2px"><b>치유사</b><span>${hs.length}/${healerSlots()}명</span></div>
    <div class="list">${hrows || '<div class="li"><span class="sub">성직자 계열이나 성기사를 두면 환자가 훨씬 빨리 나아요. 역병의사·명의는 수술도 해요.</span></div>'}${add}</div>
    <div class="sec"><b>환자</b><span>${pats.length}명 · 자연 치료 하루 ${Math.round(healRate())}</span></div>
    <div class="list">${pats.map(a => careRow(a, plan)).join('') || '<div class="li"><span class="sub">다친 길드원가 없어요.</span></div>'}</div>
    ${careFoot()}`;
}
const careFoot = () => `<div class="row sub"><span class="grow">히포크리초 ${S.inv.herb || 0}개 · 처치는 환자마다 하루 한 번</span><button type="button" class="btn sm" data-act="buy" data-it="herb" data-q="6"${S.gold < buyPrice('herb') * 6 ? ' disabled' : ''}>히포크리초 6개 ${buyPrice('herb') * 6}G</button><button type="button" class="btn sm${S.autoTreat ? ' on' : ''}" data-act="autotreat">자동 처치 ${S.autoTreat ? '켬' : '끔'}</button></div>`;
// 대성당이 없을 때: 여관 방에서 쉬며 약초·물약으로 응급 처치만
function innCare() {
  const pats = patients();
  if (!pats.length) return '';
  const plan = healPlan();
  return `<div class="sub red-t">다친 길드원 ${pats.length}명이 여관 방에 누워 있어요. 대성당을 지으면 하루 ${Math.round(healRate())} → ${(4 + 4) * (spn('clinic') >= 2 ? 1.5 : 1)}씩 낫고 약재·치유사·수술도 쓸 수 있어요.</div>
    <div class="list">${pats.map(a => careRow(a, plan)).join('')}</div>${careFoot()}`;
}
function towerBox() {
  const cur = S.research.cur;
  const rows = Object.entries(RESEARCH).map(([k, Rr]) => {
    const lv = rlv(k), c = researchCost(k);
    return `<div class="li"><div class="grow"><span>${Rr.name} <small class="gold-t">${dots(lv, Rr.max)}</small></span><span class="sub">${lv ? '지금: ' + Rr.desc(lv) + ' · ' : ''}${c ? '다음: ' + Rr.desc(lv + 1) : '최고 단계'}</span>${c ? `<span class="sub">${fmt(c[0])}G · ${needStr(c[1])} · ${Rr.days[lv]}일</span>` : ''}</div>${c ? `<button type="button" class="btn sm gold" data-act="research" data-id="${k}"${canResearch(k) ? '' : ' disabled'}>연구</button>` : ''}</div>`;
  }).join('');
  const crests = TIER_FIELDS.map((f, t) => 'crest_' + t).filter(k => (S.inv[k] || 0) > 0);
  const carve = crests.map(k => `<div class="li">${iconImg(k)}<div class="grow"><span>${ITEMS[k].name} <b class="num">×${S.inv[k]}</b></span><span class="sub">${RUNE_CARVE.crest}개와 ${RUNE_CARVE.fee}G로 무작위 하급 룬을 새겨요</span></div><button type="button" class="btn sm" data-act="carve" data-t="${k.split('_')[1]}"${S.inv[k] >= RUNE_CARVE.crest && S.gold >= RUNE_CARVE.fee ? '' : ' disabled'}>새기기</button></div>`).join('');
  // 빌드 64 (사용자 11-11 19:28 「각 시설에서만」): 창고 정보창에서 뺀 룬 새기기 · 옵션 재감정을 마탑으로 — 창고 · 길드원가 든 장비를 레어도 높은 것부터
  const all = gearsAll().sort((x, y) => (y.g.q || 0) - (x.g.q || 0) || y.g.t - x.g.t);
  const gRow = (x, sub, btn) => `<div class="li">${gArt(x.g, 1)}<div class="grow stack"><span>${gearName(x.g)} ${qTag(x.g)}${runeDots(x.g)}${x.owner ? ` <span class="tag">${esc(x.owner.name)}</span>` : ''}</span><span class="sub">${sub}</span></div>${btn}</div>`;
  const runeG = all.filter(x => runeSlots(x.g)).map(x => gRow(x, slotCnt(x.g), `<button type="button" class="btn sm" data-act="runewin" data-g="${x.g.id}">${msSlots(x.g) ? '룬 · 마석' : '룬 새기기'}</button>`));   // 빌드 69: 장비 9칸
  const reapG = all.filter(x => (x.g.q || 0) >= 2).map(x => { const why = reappraiseWhy(x.g); return gRow(x, `보너스 ${statLine(x.g.bonus || {}) || '없음'} · ${fmt(REAPPRAISE.fee(x.g.t))}G${ITEMS['crest_' + x.g.t] ? ` + ${ITEMS['crest_' + x.g.t].name} ${REAPPRAISE.crest}` : ''}${why ? ` · <span class="red-t">${why}</span>` : ''}`, `<button type="button" class="btn sm" data-act="reapp" data-id="${x.g.id}"${why ? ' disabled' : ''}>재감정</button>`); });
  return `${cur ? `<div class="sub gold-t">연구 중: ${RESEARCH[cur.k].name} ${rlv(cur.k) + 1}단계 · ${dayLabel(cur.done)} 완료</div>` : '<div class="sub">한 번에 하나씩 연구할 수 있어요. 연구 기간은 게임 속 날짜로 셉니다.</div>'}<div class="list">${rows}</div>
    <div class="sec"><b>룬 공방</b><span>증표로 새기기</span></div>
    <div class="list">${carve || '<div class="li"><span class="sub">필드 보스가 떨어뜨리는 「우두머리의 증표」로 룬을 새길 수 있어요.</span></div>'}</div>
    ${rfBox()}
    <details class="card"><summary><b>장비 칸 (룬)</b> <span class="muted">· ${runeG.length}점 (레어도마다 한 칸: 룬 3 · 영웅부터 마석 3 · 신성부터 원천물 3)</span></summary><div class="list">${runeG.join('') || '<div class="li"><span class="sub">룬 칸이 있는 장비가 없어요.</span></div>'}</div></details>
    <details class="card"><summary><b>옵션 재감정</b> <span class="muted">· ${reapG.length}점 (희귀부터 보너스 옵션을 다시 뽑아요)</span></summary><div class="list">${reapG.join('') || '<div class="li"><span class="sub">희귀 이상 장비가 없어요.</span></div>'}</div></details>`;
}
const BLD_INNER = { smithy: '대장간에서 장비 만들기', alchemy: '물약 만들기', temple: '치료와 치유사', tower: '마법 연구', pen: '알 품기와 펫 돌보기', stable: '말과 마차', library: '스킬북 만들기', airfield: '비행 마차와 구름섬 원정' };
const BLD_BOX = {}, BLD_SUM = {};   // 새 시설의 안쪽 창·요약 (world30.js)
function bldCard(id, full) {
  const B = BUILDINGS[id], lv = S.bld[id], max = lv >= B.max, c = B.cost[lv], need = BUILD_RANK[id] || 0;
  if (!lv && (S.rank || 0) < need) return `<div class="card dim"><div class="row"><div class="grow"><div class="h">${B.name} <small>잠김</small></div><div class="sub">${B.desc}</div></div><span class="sub muted">${RANKS[need].name}랭크에 열림</span></div></div>`;
  const fr = id === 'farm' && lv && !max ? FARM.rank[lv] : 0;   // 빌드 65: 재배소는 한 동씩 (2동 C랭크 · 3동 A랭크)
  const btn = ASSOC_BLD.includes(id) ? '<span class="sub ok-t">협회 시설 · 무료</span>' : max ? '<span class="sub muted">최고 단계</span>' : fr && (S.rank || 0) < fr ? `<span class="sub muted">${lv + 1}동: ${RANKS[fr].name}랭크에 열림</span>` : `<button type="button" class="btn sm${lv ? '' : ' gold'}" data-act="build" data-id="${id}"${S.gold < c ? ' disabled' : ''}>${id === 'farm' && lv ? `${lv + 1}동 짓기` : lv ? '확장' : '건설'} ${fmt(c)}G</button>`;
  let body = '';
  if (id === 'warehouse') body = `<div class="sub">메인 창고 ${whUsed(-1)}/${whCap(-1)}칸${lv < B.max ? ` · 다음 단계 ${whCap(-1) + WH_BLD_CAP}칸` : ''}</div>${full ? '<button type="button" class="btn block" data-act="sub" data-id="inv">창고 열기</button>' : ''}`;
  if (full && lv && id === 'smithy') body = smithyBox();
  if (full && lv && id === 'alchemy') body = `<div class="list">${RECIPES.map((r, i) => `<div class="li">${iconImg(r.out)}<div class="grow"><span>${ITEMS[r.out].name} <span class="muted">창고 ${S.inv[r.out] || 0}</span></span><span class="sub">${S.bld.alchemy >= r.lv ? needStr(r.need) + ` · ${craftFee(r)}G` : '공방 2단계 필요'}</span></div><button type="button" class="btn sm gold" data-act="craft" data-i="${i}"${canCraft(r) ? '' : ' disabled'}>만들기</button></div>`).join('')}</div>`;
  if (lv && id === 'training') body = '<div class="sub">길드원 창에서 능력치를 훈련하고, 스킬을 배우고, 전직할 수 있어요.</div>';
  if (full && lv && id === 'pen') body = penBox();
  if (!full && lv && id === 'pen') body = `<div class="sub">펫 ${S.pets.length}/${penCap()}마리 · 품는 알 ${(S.pen && S.pen.inc.length) || 0}개 · 길드에 남은 펫 ${petsAtHome().length}마리</div>`;
  if (full && lv && id === 'tower') body = towerBox();
  if (full && lv && BLD_BOX[id]) body = BLD_BOX[id]();
  if (!full && lv && BLD_SUM[id]) body = BLD_SUM[id]();
  if (id === 'temple' && (full || !lv)) body = lv ? templeBox() : innCare();
  if (id === 'shop' && lv) body = `<div class="sub">진열대 ${slotCount()}칸 · 손님 수 ×${traffic().toFixed(2)} · 진열은 창고 창에서 해요.</div>`;
  if (id === 'inn' && lv) body = `<div class="sub">방 ${living().length}/${beds()} · 길드원은 자기 방에서 자며 숙면 피로를 풀어요. 하루 ${Math.round(SLEEP.rest(lv) * DAY_SEC)}씩, 밤에는 더 빨리.</div><div class="btns"><button type="button" class="btn sm gold" data-act="advguest">선술집 손님 ${S.cands.length}명 보기 ›</button></div>`;
  const open = !full && lv && BLD_INNER[id] ? `<button type="button" class="btn sm gold" data-act="bopen" data-id="${id}">${BLD_INNER[id]} ›</button>` : '';
  const sum = !full && lv && id === 'temple' && patients().length ? `<span class="sub red-t">환자 ${patients().length}명</span>` : '';
  return `<div class="card${lv ? '' : ' dim'}"><div class="row"><div class="grow"><div class="h">${B.name} <small>${lv ? (id === 'farm' ? lv + '동' : 'Lv' + lv) : '미건설'}</small></div><div class="sub">${B.desc}${lv ? ' · 지금: ' + B.eff(lv) : ''}</div></div>${btn}</div>${body}${open || sum ? `<div class="row">${sum}<span class="grow"></span>${open}</div>` : ''}</div>`;
}
PANELS.fac = () => BUILD_ORDER.filter(id => !ASSOC_BLD.includes(id) && (SHOP_ON || id !== 'shop') && id !== 'salvage').map(id => bldCard(id, false)).join('') + `<div class="card dim"><div class="sub">대장간 · 도서관 · 대대성당 · 마탑은 미궁탑에 있는 모험가 협회 시설이에요. 처음부터 열려 있고 이용료가 없어요.</div></div>`;
PANELS.b = w => bldCard(w.b, true);
// 빌드 72: 모험가 협회 로비 (미궁탑) — 길드 랭크 심사 · 의뢰 게시판 · 길드 랭킹으로 가는 창
PANELS.assoc = () => `<div class="card"><div class="h">라비린토스 모험가 협회</div><div class="sub">오래전 이 도시에 처음 생긴 열세 길드가 뭉쳐 세운 기관. 모든 모험가 길드는 협회에 가입한다.</div></div>
  ${subBtn('co_rank', '길드 랭크 심사', `지금 ${RANKS[S.rank || 0].name}랭크 · ${RANKS[S.rank || 0].title}`)}${subBtn('req', '의뢰 게시판', `받은 의뢰 ${(S.reqs || []).length}건`)}${typeof leagueStand === 'function' ? subBtn('co_league', '길드 랭킹', '이달의 길드 순위') : ''}`;

/* 길드원 */
function eqIcons(a) { return SLOTS.filter(([s]) => slotShown(a, s)).map(([s, n]) => (a.eq[s] ? gArt(a.eq[s], 1) : `<span class="ico empty" title="${n}"></span>`)).join(''); }
function advState(a, p) {
  if (a.status === 'away') return `<span class="warn">${esc(p ? p.name : '')} 원정 중</span>`;
  if (a.inj) return `<span class="red-t">${INJ[a.inj.sev].name} · ${S.bld.temple ? '대성당에서' : '여관 방에서'} 치료 중</span>`;
  if (a.post) return '<span class="ok-t">대성당에서 환자를 돌보는 중</span>';
  if ((a.sleep || 0) >= SLEEP.block) return `<span class="warn">여관에서 자는 중${p ? ' · ' + esc(p.name) : ''}</span>`;
  return p ? `대기 · ${esc(p.name)}` : '대기 · 파티 없음';
}
function advCard(a) {
  const p = partyOf(a.id), d = derive(a);
  return `<button type="button" class="card advc" data-act="advopen" data-id="${a.id}">
    <div class="row"><img class="por" src="${portrait(a)}" alt=""><div class="grow"><div class="h">${esc(a.name)} <small>${CLASSES[a.cls].name} Lv${a.lv}</small> ${licTag(a)}${tierTag(a.cls)}${injTag(a)}${a.quit ? ' <span class="tag red-t">퇴사 예정</span>' : ''}</div><div class="sub">${advState(a, p)}</div></div><div class="eqs">${eqIcons(a)}</div></div>
    <div class="bar hp"><i data-hp="${a.id}"></i></div><div class="bar mp"><i data-mp="${a.id}"></i></div><div class="bar fat"><i data-fat="${a.id}"></i></div><div class="bar slp"><i data-slp="${a.id}"></i></div>
    ${a.inj ? `<div class="bar inj"><i data-inj="${a.id}"></i></div>` : ''}
    <div class="stats"><span>힘 <b>${d.T.str}</b></span><span>체력 <b>${d.T.vit}</b></span><span>민첩 <b>${d.T.agi}</b></span><span>지능 <b>${d.T.int}</b></span><span>명성 <b>${Math.floor(a.pf || 0)}</b></span><span>피로 <b data-fatn="${a.id}">${Math.round(a.fat || 0)}</b></span><span>숙면 <b data-slpn="${a.id}">${Math.round(a.sleep || 0)}</b></span><span class="muted">${a.skills.map(s => SKILLS[s].name).join(' · ')}</span></div>
  </button>`;
}
// 특성 칩: 이름 + 효과
const traitChips = (a, stone) => (a.traits || []).map(id => TRAITS[id] ? `<span class="trait${TRAITS[id].job ? ' job' : ''}${TRAITS[id].neg ? ' neg' : ''}" title="${esc(TRAITS[id].desc)}"><b>${TRAITS[id].name}</b> <small>${esc(TRAITS[id].desc)}${TRAITS[id].job ? ' · 직업 특성' : ''}</small>${stone && !TRAITS[id].job ? `<button type="button" class="btn xs" data-mact="stone" data-t="${id}">돌로 바꾸기</button>` : ''}</span>` : '').join('');
// 타고난 특성의 빈 자리 (3개까지). bloom이면 개화석 단추
const emptyTraitChips = (a, bloom) => { let out = ''; for (let i = innateTraits(a).length; i < TRAIT_MAX; i++) out += `<span class="trait empty"><b>빈 자리</b> <small>개화석으로 피워요</small>${bloom && !out ? '<button type="button" class="btn xs gold" data-mact="bloom">개화석 쓰기</button>' : ''}</span>`; return out; };
function candCard(c) {
  let cond = '', why = '';
  if (c.cond && c.cond.type === 'gift') { const have = S.inv[c.cond.item] || 0; cond = `<div class="row sub">${iconImg(c.cond.item)}<span class="grow">조건: ${ITEMS[c.cond.item].name} ${c.cond.qty}개 선물 (보유 ${have})</span></div>`; if (have < c.cond.qty) why = '선물이 모자라요'; }
  if (c.cond && c.cond.type === 'fame') { cond = `<div class="sub">조건: 명성 ${c.cond.min} 이상 (지금 ${S.fame})</div>`; if (S.fame < c.cond.min) why = '명성이 모자라요'; }
  if (!why && living().length >= beds()) why = '여관 방이 없어요';
  if (!why && S.gold < c.fee) why = '계약금이 모자라요';
  const C = CLASSES[c.cls], d = derive(c);
  return `<div class="card">
    <div class="row"><img class="por" src="${portrait(c)}" alt=""><div class="grow"><div class="h">${esc(c.name)} <small>${C.name} Lv${c.lv}</small> ${licTag(c)}</div><div class="sub">${C.desc}</div></div><div class="eqs">${eqIcons(c)}</div></div>
    <div class="traits">${traitChips(c)}${emptyTraitChips(c)}${wxtChip(c)}</div>
    <div class="stats"><span>힘 <b>${d.T.str}</b></span><span>체력 <b>${d.T.vit}</b></span><span>민첩 <b>${d.T.agi}</b></span><span>지능 <b>${d.T.int}</b></span><span>HP <b>${d.maxHp}</b></span><span>MP <b>${d.maxMp}</b></span><span>봉급 <b>${fmt(c.salary)}G/월</b></span></div>
    <div class="sub muted">${esc(c.bio)}</div>${cond}
    <div class="row"><span class="sub grow">${why ? `<span class="red-t">${why}</span>` : '영입할 수 있어요'}</span><button type="button" class="btn sm gold" data-act="hire" data-id="${c.id}"${why ? ' disabled' : ''}>고용 · 계약금 ${fmt(c.fee)}G</button></div>
  </div>`;
}
function jobTreeList() {
  return ['warrior', 'archer', 'rogue', 'mage', 'cleric'].map(b => `<div><b>${CLASSES[b].name}</b> → ${nextJobs(b).map(c => `${CLASSES[c].name}(${nextJobs(c).map(x => CLASSES[x].name).join('')})`).join(' · ')}</div>`).join('') + '<div class="muted">짐꾼은 짐꾼 그대로예요.</div>';
}
// 모험가 창 탭: 기본 직업 계열(2·3차 전직도 계열을 따른다) + 선술집 손님(고용 후보)
const ADV_CATS = [['warrior', '전사'], ['archer', '궁수'], ['mage', '마법사'], ['cleric', '성직자'], ['rogue', '도적'], ['porter', '짐꾼'], ['guest', '선술집']];
const advCatOf = a => jobBase(a.cls);
const advCatN = k => (k === 'guest' ? S.cands.length : living().filter(a => advCatOf(a) === k).length);
function advCatCur() {
  if (UI.advCat && ADV_CATS.some(([k]) => k === UI.advCat)) return UI.advCat;
  const first = ADV_CATS.find(([k]) => k !== 'guest' && advCatN(k) > 0);
  return first ? first[0] : 'guest';
}
const advCatBar = cur => `<div class="tabs advcat">${ADV_CATS.map(([k, n]) => { const c = advCatN(k); return `<button type="button" class="tab${cur === k ? ' on' : ''}${c ? '' : ' none'}" data-act="advcat" data-id="${k}">${n}<small>${k === 'guest' ? `손님 ${c}` : `${c}명`}</small></button>`; }).join('')}</div>`;
const ADV_GUIDE = () => `
  <details class="card"><summary>라이선스와 전직 안내</summary><div class="log">
    <div>길드원는 원정에서 몬스터를 잡고, 필드 보스와 던전을 쓰러뜨리고, 무사히 돌아올 때마다 개인 명성을 쌓아요. 레벨·개인 명성·처치 수·우두머리 처치 수·던전 공략 수가 차면 길드원 협회 심사를 받아 ${LICENSE.map(L => L.name).join(' → ')}로 올라가요 (${LICENSE_UP.map((L, i) => `${LICENSE[i + 1].name} Lv${L.lv}·명성 ${L.pf}·처치 ${fmt(L.kills)}·우두머리 ${L.bosses}${L.dungeons ? '·던전 ' + L.dungeons : ''}·${fmt(L.fee)}G`).join(', ')}). 라이선스가 오를수록 능력이 강해지고 봉급도 올라요.</div>
    <div>전투에서 기본 공격은 쿨타임 ${BASIC69.base}초가 돌면 휘두르기 시작해 ${BASIC69.exec}초 ÷ 공격 속도만에 맞혀요(공격력 ×${BASIC_MULT}). 쿨타임은 직업·전직(차수마다 ${BASIC69.tier}초)·민첩(${BASIC69.agiStep}점마다 ${BASIC69.agi}초)이 줄이고(가장 짧게 ${BASIC69.floor}초), 공격 속도(휘둘러 맞히기까지를 줄임)는 민첩·특성 「재빠름」·지속 스킬 「신속」·숙련·신속의 룬·강화 스킬로 모여요. 스킬은 저마다의 재사용 대기시간이 돌면 따로 나가고, 스킬 재사용 감소는 지속 스킬 「전술」·특성 「전술가」·시간의 룬·숙련도로 모여요. 스킬 창에서 모든 스킬의 계수·피해·확률·대기시간을 볼 수 있어요.</div>
    <div>2차 전직은 Lv${JOB_REQ[2].lv}·${LICENSE[JOB_REQ[2].rank].name} 라이선스·${fmt(JOB_REQ[2].fee)}G, 3차 전직은 Lv${JOB_REQ[3].lv}·${LICENSE[JOB_REQ[3].rank].name} 라이선스·${fmt(JOB_REQ[3].fee)}G·주인의 혼 ${JOB_REQ[3].souls}개, 4차 전직(대도·캐러밴 마스터)은 Lv${JOB_REQ[4].lv}·${LICENSE[JOB_REQ[4].rank].name} 라이선스·${fmt(JOB_REQ[4].fee)}G·주인의 혼 ${JOB_REQ[4].souls}개·${ITEMS[JOB_REQ[4].item[0]].name}이 들어요(4차는 Lv${MAX_LV4}까지 자라요). 훈련소에서 전직하면 모습도 직업에 맞게 바뀌어요. 계열마다 맨 앞 2차 직업(검투사·랑기수·정령술사·사제·암살자·음유시인)은 레벨만 맞으면 되고, 나머지는 저마다 추가 조건이 있어요.</div>
    <div>2차·3차 직업은 역할이 갈려요. 전사: 기사=탱커(도발·엄호·받는 피해 감소) · 검투사=지속딜(연계) · 광전사=한방딜(분노·처형) · 마검사=브루저(마법 검+보호막). 마법사: 네크로맨서=지속딜(저주·역병) · 마도사=한방딜(긴 쿨 큰 한 방·처형) · 정령술사=혼합(광역+치유·방어). 궁수: 랑기수=지속딜(연사·늑대) · 저격수=한방딜(선공·관통·처형) · 트래커=혼합(표식·보스). 도적: 쌍검사=지속딜(쌍단검) · 암살자=한방딜 · 소매치기=혼합(금화·연막) · 닌자=암기·회피. 성직자: 사제=치유·보호막·부활(3차) · 역병의사=재생+지속 딜 · 퇴마사=전투 사제(때리면 파티가 회복). 짐꾼(늘 맨 뒤의 서포터): 음유시인=공격 버퍼 · 마부=보호막·마차·야영 텐트 · 정찰가=디버퍼(표식·약점 간파)·이동.</div>
    <div>장치: 연계 — 기본 공격을 맞힐 때마다 피해가 쌓이고(5중첩) 빗나가거나 기절하면 끊겨요. 처형 — HP 30% 아래 적에게 더 큰 피해. 표식 — 걸린 적이 받는 피해 +20%. 보호막 — 피해를 대신 받는 임시 HP(HP 막대 위 하늘색). 엄호 — 동료가 노려지면 탱커가 대신 맞아요. 재생 — 초당 회복이 이어져요.</div>${jobTreeList()}
    <div>스킬 칸은 기본 ${MAX_SKILLS}칸이고 Lv${SKILL_SLOT_LV.join('·')}에 한 칸씩 늘어요. 최고 레벨은 ${MAX_LV}이에요.</div>
    <div>숙련은 스킬 칸과 따로 훈련소에서 배워요: ${MAST_IDS.map(k => MASTERY[k].name).join('·')}. ${MAST_TIERS.map(T => `${T.name} Lv${T.lv}${T.job > 1 ? '·' + T.job + '차 전직' : ''}`).join(' → ')}. 무기술(검술·궁술 …)은 그 무기를 들었을 때만 켜져요.</div></div></details>`;
PANELS.adv = () => {
  const cur = advCatCur(), free = Math.max(0, beds() - living().length);
  const head = `<div class="sec"><b>소속 길드원</b><span>${living().length}/${beds()}명${cur === 'guest' ? '' : ' · 눌러서 자세히'}</span></div>${advCatBar(cur)}`;
  if (cur === 'guest') return `${head}
  <div class="sec"><b>선술집 손님</b><span>이틀마다 새 손님 · 여관 빈 방 ${free}개</span></div>
  ${free ? '' : '<div class="sub red-t">여관 방이 다 찼어요. 여관을 넓히거나 길드원을 내보내야 영입할 수 있어요.</div>'}
  ${S.cands.map(candCard).join('') || '<div class="card"><div class="sub">지금은 선술집에 찾아온 모험가가 없어요. 이틀마다 새 손님이 와요.</div></div>'}`;
  const list = living().filter(a => advCatOf(a) === cur);
  return `${head}
  ${S.gear.length && S.advs.some(a => a.status === 'idle') ? '<div class="btns"><button type="button" class="btn sm gold" data-act="autoeqall">대기 중인 길드원 모두 가장 좋은 장비 끼우기</button></div>' : ''}
  ${list.map(advCard).join('') || `<div class="card"><div class="sub">${CLASSES[cur].name} 계열 길드원이 없어요. 「선술집」 탭의 손님 중에서 고용하세요.</div></div>`}
  ${ADV_GUIDE()}`;
};

/* 숙련 (초급·중급·상급) 줄: 스킬 창 */
const MAST_COL = ['#6a6458', '#c8884a', '#c8d0d8', '#f0c24a', '#e8f0ff'];   // 안 배움 · 초급(동) · 중급(은) · 상급(금) · 달인(백금 — 빌드 65)
function mastIconURL(k, t) {
  const key = 'm:' + k + ':' + t; if (ICON_URL[key]) return ICON_URL[key];
  const [c, x] = mkCanvas(10, 10); drawIcon(x, { icon: MASTERY[k].icon, c: MAST_COL[t] || MAST_COL[0] });
  return (ICON_URL[key] = c.toDataURL());
}
const mastPips = t => `<span class="mpips">${MAST_TIERS.map((_, i) => `<i class="${i < t ? 'on t' + t : ''}"></i>`).join('')}</span>`;   // 그림과 같이: 배운 점은 모두 지금 단계 색
function mastRows(a, idle) {
  return MAST_IDS.filter(k => canMast(a, k)).map(k => {
    const M = MASTERY[k], t = mastTier(a, k), nx = MAST_TIERS[t], why = nx ? mastWhy(a, k) : '', on = mastOn(a, k);
    const cond = M.w ? `${mastCond(k)}${t ? (on ? ' · <span class="ok-t">켜짐</span>' : ' · <span class="red-t">꺼짐</span>') : ''}` : '늘 켜짐';
    const now = t ? `지금 ${mastFxText(M.fx[t - 1])}` : '아직 배우지 않았어요';
    return `<div class="li col${t && !on ? ' dim' : ''}"><div class="row">${mastIco(k, t)}<div class="grow stack"><span>${mastName(k, t)} ${mastPips(t)}</span><span class="sub gold-t">${cond}</span><span class="sub">${M.desc}</span><span class="sub">${now}${nx ? ` <span class="muted">→ ${nx.name}: ${mastFxText(M.fx[t])}</span>` : ''}</span>${why ? `<span class="sub muted">다음 단계: ${esc(why)}</span>` : ''}</div>${nx ? `<button type="button" class="btn sm gold" data-mact="mast" data-k="${k}" title="${esc(why)}"${why ? ' disabled' : ''}>${nx.name} ${fmt(nx.fee)}G</button>` : `<span class="tag gold-t">${MAST_TIERS[MAST_MAX - 1].name}</span>`}</div></div>`;
  }).join('');
}
/* 길드원 상세 창 */
// 마차 칸 (빌드 65, 사용자 11-11 00:34 「짐꾼 계열 장비 칸에 마차 칸 · 캐러밴마스터는 마차 칸 둘」): 짐꾼 계열이 끌고 가는 그 파티의 마차.
// 마차 · 말 · 강화는 마구간에서 파티마다 고르고(p.wagon · p.wagon2), 말이 끄는 마차는 마부 계열만 — 그냥 짐꾼 · 음유시인 · 정찰가는 손수레만
function wagonSlotRows(a) {
  if (!isPorter(a)) return '';
  const p = partyOf(a.id), cl = chainOf(a.cls).includes('coachman'), cm = chainOf(a.cls).includes('caravanmaster');
  const btn = p && S.bld.stable ? `<button type="button" class="btn sm" data-act="bopen" data-id="stable" data-p="${p.id}">마구간 ›</button>` : '';
  const row = (n, q, live, note) => `<div class="li col"><div class="row"><span class="ico empty"></span><div class="grow stack"><span>${n} · ${q && q.wagon ? rigName(q) : '<span class="muted">비어 있음</span>'}</span><span class="sub">${note}</span></div>${btn}</div></div>`;
  if (!p) return row('마차', null, 0, '<span class="muted">파티에 넣으면 그 파티의 마차를 몰아요.' + (cl ? '' : ' 말이 끄는 마차는 마부 계열(마부 · 코네스토가 · 캐러밴 마스터)만 — 지금은 손수레만.') + '</span>');
  const W1 = p.wagon && WAGONS[p.wagon], why1 = W1 ? wagonWhy(p) : '';
  let note1 = W1 ? `짐 +${rigCap(p) || 0} · 이동 ×${rigSpd(p).toFixed(2)}${horseOf(p) ? ` · 끄는 ${horseOf(p).petName ? `펫 ${esc(horseOf(p).petName)}` : horseOf(p).name}` : ''}` : '마구간에서 마차를 마련해요.';
  if (W1 && W1.horse && !cl) note1 += ' · <span class="red-t">말이 끄는 마차는 마부 계열이 몰아요 — 그냥 짐꾼은 손수레만</span>';
  else if (why1) note1 += ` · <span class="red-t">${why1}</span>`;
  let out = row('마차', p, !why1, note1);
  if (cm || p.wagon2) {
    const q = rig2(p), why2 = q.wagon ? wagonWhy(q) : '';
    const note2 = q.wagon ? `짐 +${rigCap(q) || 0} · 이동 ×${rigSpd(q).toFixed(2)}${horseOf(q) ? ` · 끄는 ${horseOf(q).petName ? `펫 ${esc(horseOf(q).petName)}` : horseOf(q).name}` : ''} · 짐은 더하고 행렬은 느린 마차에 맞춘다${why2 ? ` · <span class="red-t">${why2}</span>` : rig2Live(p) ? '' : ' · <span class="red-t">첫째 마차가 굴러가야 함께 가요</span>'}` : '캐러밴 마스터는 마차를 두 대까지 — 마구간에서 둘째 마차를 마련해요.';
    out += row('마차 2', q, !why2, note2);
  }
  return out;
}
function advDetail(a) {
  const d = derive(a), G = gearSum(a), idle = a.status === 'idle', canTr = S.bld.training && idle && trainedTotal(a) < trainCap(a);
  const stats = STATS.map(([k, n]) => `<div class="li flat"><span class="grow">${n} <b class="num">${d.T[k]}</b> <span class="sub muted">· 기본 ${a.st[k]}${a.tr[k] ? ` · 훈련 +${a.tr[k]}` : ''}${G[k] ? ` · 장비 ${G[k] > 0 ? '+' : ''}${G[k]}` : ''}</span></span>${S.bld.training ? `<button type="button" class="btn sm" data-mact="train" data-k="${k}"${canTr && S.gold >= trainCost(a) ? '' : ' disabled'}>+1 · ${fmt(trainCost(a))}G</button>` : ''}</div>`).join('');
  const derived = [['HP', `${Math.ceil(a.hp)}/${d.maxHp}`], ['MP', `${Math.ceil(a.mp)}/${d.maxMp}`], ['피로', `${Math.round(a.fat || 0)}/100`], ['숙면 피로', `${Math.round(a.sleep || 0)}/100`], ['공격', d.atk.toFixed(1)], ['마법', d.matk.toFixed(1)], ['방어', d.def.toFixed(1)], ['회피', Math.round(d.eva * 1000) / 10 + '%' + (d.eva >= CAP.eva ? ' (상한)' : '')], ['치명', Math.round(d.crit * 1000) / 10 + '%' + (d.critOver ? ' (상한)' : '')], ['치명 피해', '×' + ((TR(a).critMul || 1.75) + (d.critDmg || 0)).toFixed(2)], ['방어 확률', Math.round(d.block * 100) + '%'], ['반격', Math.round(d.counter * 100) + '%'], ['연타', Math.round(Math.min(CAP.double, (TR(a).double || 0) + d.double) * 100) + '%'], ['기본 공격 쿨타임', basicCd(a, d, null).toFixed(1) + '초'], ['공격 속도', '×' + d.aspd.toFixed(2)], ['기본 공격', (basicCd(a, d, null) + basicExec(a, d)).toFixed(1) + '초마다'], ['스킬 재사용', '-' + Math.round(d.cdr * 100) + '%'], ['마법 저항', Math.round((d.mres || 0) * 100) + '%'], ['속성 저항', Object.entries(d.res || {}).map(([f, v]) => `${RES_NAME[f]} ${Math.round(v * 100)}%`).join(' · ') || '없음'], ['이동속도', d.move.toFixed(1)], ['짐', d.carry]]
    .concat(runeDerived(a, d))   // 빌드 64 룬 개편: 룬으로 붙은 새 능력치 (있을 때만)
    .map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('');
  const spdB = speedBreakdown(a);
  const slots = SLOTS.filter(([s]) => slotShown(a, s)).map(([s, n]) => {   // 빌드 65: 하의 · 신발 칸은 입을 장비가 있는 직업만 (data-armor65.js slotShown)
    const g = a.eq[s], two = s === 'off' && twoHand(a.eq.weapon);   // 빌드 64: 대검(두 손)을 들면 부장비 칸은 쓸 수 없다
    const pool = two ? [] : S.gear.filter(x => GTYPES[x.base].slot === s && gearFits(a, x) && (!g || gearScore(x) >= gearScore(g))).sort((x, y) => gearScore(y) - gearScore(x)).slice(0, 4);
    return `<div class="li col"><div class="row">${g ? gArt(g, 1) : '<span class="ico empty"></span>'}<div class="grow stack"><span>${n} · ${g ? gearName(g) + ' ' + qTag(g) : `<span class="${s === 'ammo' && needsArrows(a) ? 'red-t' : 'muted'}">비어 있음${s === 'ammo' && needsArrows(a) ? ' · 화살이 없으면 기본 공격을 못 해요' : two ? ` · ${jo(GTYPES[a.eq.weapon.base].name, '을', '를')} 두 손으로 들어요` : ''}</span>`}</span>${g ? `<span class="sub">${statLine(gearStats(g))}${isAmmo(g) ? ` · <b class="${ammoLeft(g, a) ? '' : 'red-t'}">${ammoTag(g, a)}</b>` : ''}</span>` : ''}</div>${g && idle ? `<button type="button" class="btn sm" data-mact="uneq" data-s="${s}">빼기</button>` : ''}</div>
      ${g && runeSlots(g) ? `<div class="row sub"><span class="grow">${slotCnt(g)}${runeDots(g)}</span>${idle ? `<button type="button" class="btn sm" data-mact="rune" data-g="${g.id}">${msSlots(g) ? '룬 · 마석' : '룬 끼우기'}</button>` : ''}</div>` : ''}
      ${idle ? pool.map(x => `<div class="row sub swap">${gImg(x)}<span class="grow">${gearName(x)} ${qTag(x)} · ${statLine(gearStats(x))}${isAmmo(x) ? ` · ${fmt(ammoMax(x, a))}${ammoUnit(x)}` : ''}</span><button type="button" class="btn sm" data-mact="eq" data-g="${x.id}">끼우기</button></div>`).join('') : ''}</div>`;
  }).join('');
  const basicRow = `<div class="li basic"><div class="grow stack"><span>기본 공격 <span class="muted">· ${basicIsMagic(a) ? '마법' : CLASSES[a.cls].act === 'arrow' || shootsArrows(a) ? '사격' : '근접'} · 스킬과 상관없이 따로 나가요</span></span><span class="sub"><span class="sk-spec">${basicSpec(a).join(' · ')}</span></span></div></div>`;
  // 빌드 68 (사용자 11-13 14:14 「전사(공통) · 검투사부터 · 챔피언부터 칸을 나눠서 · 배우고 나서도 검투사 스킬인지 챔피언 스킬인지」): 배운 스킬 · 배울 스킬북 · 스킬 목록을 직업 칸으로 (data-skjob68.js skSecs)
  const learnedRow = id => { const s = SKILLS[id], lv = skLv(a, id), why = skillUpWhy(a, id), off = a.skoff && a.skoff[id], pri = a.skpri && a.skpri[id];
    const up = lv < SK_LV_MAX ? `<button type="button" class="btn sm gold" data-mact="skup" data-s="${id}" title="${esc(why)}"${why ? ' disabled' : ''}>Lv${lv + 1} · ${skillNeedsBook(id, a) ? '책 1 + ' : ''}${fmt(skillUpCost(id, lv + 1, a))}G</button>` : '<span class="tag gold-t">최고</span>';
    const tog = `<button type="button" class="btn sm${off ? '' : ' on'}" data-mact="skoff" data-s="${id}">${off ? '끼우기' : '빼기'}</button>` + (s.passive ? '' : `<button type="button" class="btn sm${pri ? ' on' : ''}" data-mact="skpri" data-s="${id}"${off ? ' disabled' : ''}>${pri ? '★ 우선' : '우선'}</button>`);   // 빌드 82: 배운 스킬은 잃지 않고 끼우기 · 빼기
    // 빌드 83: 스킬 창 목록 = 접는 줄(네모 그림 · 이름 · Lv · 숙련 눈금 · 재사용, 누르면 설명 · 단추) — 12-07 대표님 B안
    const ml = smLv(a, id), mx = ml >= SM_MAX ? ' max' : '', ico = `<span class="skq${mx}"><img src="${sqIcoURL(id)}" alt=""></span>`, pips = `<span class="skq-m${mx}">숙련 ${hskPips(ml)}</span>`;
    return `<details class="li col skqd${off ? ' dim' : ''}"><summary class="row">${ico}<span class="grow stack"><span><b>${s.name}</b> <span class="tag${lv > 1 ? ' gold-t' : ''}">Lv${lv}</span>${pri ? ' <span class="gold-t">★</span>' : ''}${off ? ' <span class="red-t">빼 둠</span>' : ''}</span>${pips}</span><span class="muted skq-c">${s.cd ? `${s.cd}초` : '지속'}</span></summary><div class="sub">${skChip(id)} ${costStr(s, a)}${s.cd ? ` · 재사용 ${s.cd}초` : ''}${off ? ' · <span class="red-t">빼 둠 (칸 밖)</span>' : pri ? ' · <span class="gold-t">우선 사용</span>' : ''}</div><div class="sub">${s.desc}</div><div class="sub">${skillSpecLine(id, a)}</div>${why && lv < SK_LV_MAX ? `<div class="sub muted">다음 단계: ${esc(why)}</div>` : ''}<div class="btns">${up}${tog}</div></details>`; };
  const learned = basicRow + skSecs(a, a.skills).map(({ sec, ids }) => skSecHead(a, sec, 'have', `${ids.length}개`) + ids.map(learnedRow).join('')).join('');
  const books = Object.keys(S.inv).filter(k => ITEMS[k].book && S.inv[k] > 0 && !a.skills.includes(ITEMS[k].book) && canLearn(a, ITEMS[k].book));
  const room = true, chain = chainOf(a.cls), mastList = mastRows(a, idle);
  const bookRow = id => { const k = 'book_' + id, s = SKILLS[id]; return `<div class="li">${skIco(id)}<div class="grow stack"><span>${s.name} ${skChip(id)} <span class="muted">· ${costStr(s, a)} · Lv${s.lv} · ${iconImg(k, 'pi')} 스킬북${S.inv[k] > 1 ? ` ${S.inv[k]}권` : ''}</span></span><span class="sub">${s.desc}</span><span class="sub">${skillSpecLine(id)}</span></div><button type="button" class="btn sm gold" data-mact="learn" data-s="${id}"${S.bld.training && idle && room && S.gold >= learnFee(s) ? '' : ' disabled'}>배우기 ${fmt(learnFee(s))}G</button></div>`; };
  // 빌드 82: 교관 수업 — 차수마다 3개 · 스킬북 없이 (skill82.js)
  const trainRows = sk82Trainer(a).filter(([id]) => SKILLS[id] && !a.skills.includes(id)).map(([id, c]) => { const s = SKILLS[id], fee = sk82TierFee(c), low = a.lv < s.lv, ok = S.bld.training && idle && !low && S.gold >= fee;
    return `<div class="li${low ? ' dim' : ''}">${skIco(id)}<div class="grow stack"><span>${s.name} ${skChip(id)} <span class="muted">· ${costStr(s, a)} · Lv${s.lv} · ${CLASSES[c].name} 교관</span></span><span class="sub">${s.desc}</span><span class="sub">${skillSpecLine(id)}</span></div><button type="button" class="btn sm gold" data-mact="learn" data-s="${id}"${ok ? '' : ' disabled'}>${low ? `Lv${s.lv}부터` : `배우기 ${fmt(fee)}G`}</button></div>`; }).join('');
  const learnable = skSecs(a, books.map(k => ITEMS[k].book).sort((x, y) => SKILLS[x].lv - SKILLS[y].lv)).map(({ sec, ids }) => skSecHead(a, sec, 'learn', `${ids.length}개`) + ids.map(bookRow).join('')).join('');
  // 스킬 목록: 직업 칸마다 접는 카드 — 배움 · 직업 기본 · n차 전직 뒤 · 스킬북 있음 · 스킬북 필요 (빌드 63의 「고유 스킬 · 스킬북이 더 있어요」 목록도 여기로 합쳤다)
  const listRow = id => { const s = SKILLS[id], has = a.skills.includes(id), inn = isInnate(id), bk = S.inv['book_' + id] || 0, gate = s.tier && jobTier(a.cls) < s.tier, low = a.lv < s.lv;
    const st = has ? '배움' : inn ? '직업 기본 스킬' : gate ? `${s.tier}차 전직 뒤` : bk ? `스킬북 있음 · 창고 ${bk}권${low ? ` · Lv${s.lv}부터` : ''}` : `${s.own ? '고유 · ' : ''}스킬북 필요`;
    return `<div class="${has ? 'ok-t' : bk && !gate && !low ? 'gold-t' : low || gate ? 'muted' : ''}">Lv${s.lv} ${s.name} · ${costStr(s)} · ${st}<div class="sub muted">${skillSpec(id).join(' · ')}${!has && !inn ? ` · ${bookFromText(id)}` : ''}</div></div>`; };
  const lists = skSecs(a, SKILL_IDS.filter(id => chain.some(c => SKILLS[id].cls.includes(c)) || SKILLS[id].cls.includes('all')).sort((x, y) => SKILLS[x].lv - SKILLS[y].lv)).map(({ sec, ids }) => {
    const got = ids.filter(id => a.skills.includes(id)).length, bk = ids.filter(id => !a.skills.includes(id) && (S.inv['book_' + id] || 0) > 0).length, [n, sub] = skSecName(a, sec, 'learn');
    return `<details class="card skl t${sec.t}"><summary><b>${n}</b> <span class="muted">· ${sub} · ${ids.length}개 · 배움 ${got}</span>${bk ? ` <span class="gold-t">· 스킬북 있음 ${bk}</span>` : ''}</summary><div class="log">${ids.map(listRow).join('')}</div></details>`; }).join('');
  const L = LICENSE[a.rank || 0], Ln = licNext(a);
  const licR = licReqs(a), licOk = licR.every(r => r.ok);
  const lic = Ln ? `<div class="li"><div class="grow stack"><span>다음: ${LICENSE[a.rank + 1].name} <span class="muted">· 능력 ×${LICENSE[a.rank + 1].mul}</span></span><span class="sub">${licR.map(r => `<span class="${r.ok ? 'ok-t' : 'red-t'}">${r.label} ${fmt(r.cur)}/${fmt(r.need)}</span>`).join(' · ')} · <span class="${S.gold >= Ln.fee ? '' : 'red-t'}">심사비 ${fmt(Ln.fee)}G</span></span><span class="sub muted">우두머리·주인 처치는 필드 보스(1-10·20·30·40·50)와 던전 주인을 함께 센 수예요. 던전·레이드 공략은 던전 주인을 처음 쓰러뜨리거나 레이드를 끝냈을 때예요.</span></div><button type="button" class="btn sm gold" data-mact="lic"${idle && licOk && S.gold >= Ln.fee ? '' : ' disabled'}>심사</button></div>` : '<div class="li"><span class="sub gold-t">가장 높은 라이선스예요.</span></div>';
  const promo = nextJobs(a.cls).map(c => { const why = promoWhy(a, c), Q = JOB_REQ[jobTier(c)]; return `<div class="li job"><img class="por" src="${portrait(Object.assign({}, a, { cls: c }))}" alt=""><div class="grow"><span>${CLASSES[c].name} <span class="muted">· ${jobTier(c)}차 · 기본 스킬 ${SKILLS[CLASSES[c].innate].name}</span></span><span class="sub">${CLASSES[c].desc}</span><span class="sub gold-t">${trText(c)}</span>${jobReqText(c) ? `<span class="sub muted">추가 조건: ${jobReqText(c)}</span>` : ''}${why ? `<span class="sub red-t">${why}</span>` : ''}</div><button type="button" class="btn sm gold" data-mact="promo" data-c="${c}"${why ? ' disabled' : ''}>전직 ${fmt(Q.fee)}G</button></div>`; }).join('');
  const post = isHealer(a.cls) && S.bld.temple ? `<div class="li"><div class="grow"><span>대성당 치유사</span><span class="sub">${a.post ? '대성당에서 환자를 돌보고 있어요. 원정에는 나가지 않아요.' : `대성당에 두면 환자를 하루 +${Math.round(healPow(a))}씩 치료해요.${SURGEONS.includes(a.cls) ? ' 수술도 해요.' : ''}`}</span></div><button type="button" class="btn sm${a.post ? '' : ' gold'}" data-mact="post"${idle && !a.inj && (a.post || healers().length < healerSlots()) ? '' : ' disabled'}>${a.post ? '내리기' : `배치 ${healers().length}/${healerSlots()}`}</button></div>` : '';
  const tab = UI.advTab || 'sum';
  const tabs = [['sum', '개요'], ['stat', '능력치'], ['job', '전직'], ['skill', '스킬'], ['gear', '장비'], ['etc', '관리']];
  const bar = `<div class="tabs adv">${tabs.map(([id, n]) => `<button type="button" class="tab${tab === id ? ' on' : ''}" data-mact="atab" data-t="${id}">${n}</button>`).join('')}</div>`;
  const notes = `${idle ? '' : '<div class="sub red-t">원정 중에는 보기만 할 수 있어요.</div>'}
    ${a.inj ? `<div class="sec"><b>부상</b><span>${S.bld.temple ? '대성당' : '여관 방'}에서 치료 중</span></div><div class="list">${careRow(a, healPlan(), 'mact')}</div>` : ''}
    ${(a.sleep || 0) >= SLEEP.block ? `<div class="sub warn">숙면 피로 ${Math.round(a.sleep)} · ${SLEEP.block} 아래로 내려갈 때까지 여관에서 자야 원정에 나갈 수 있어요.</div>` : ''}`;
  let body = '';
  if (tab === 'sum') body = `
    <div class="card"><div class="h">${esc(typeof fullName82 === 'function' ? fullName82(a) : a.name)} <span class="muted">· ${CLASSES[a.cls].name} Lv${a.lv}</span>${tierTag(a.cls)} ${licTag(a)}${injTag(a)}</div>${trText(a.cls) ? `<div class="sub gold-t">${trText(a.cls)}</div>` : ''}<div class="sub">${a.lv >= lvCap(a) ? '최고 레벨' : `경험치 ${fmt(a.exp)}/${fmt(expNeed(a.lv))}`} · 봉급 ${fmt(a.salary)}G/월 · 처치 ${a.kills || 0} · 개인 명성 ${Math.floor(a.pf || 0)}</div></div>
    <div class="sec"><b>특성</b><span>타고난 ${innateTraits(a).length}/${TRAIT_MAX}${(S.inv.wizstone || 0) ? ` · 마법사의 돌 ${S.inv.wizstone}개` : ''}${(S.inv.bloomstone || 0) ? ` · 개화석 ${S.inv.bloomstone}개` : ''}</span></div>
    <div class="traits">${traitChips(a, idle && (S.inv.wizstone || 0) > 0)}${emptyTraitChips(a, idle && (S.inv.bloomstone || 0) > 0)}</div>
    ${a.wxt ? `<div class="sec"><b>날씨 특성</b><span>길드원마다 하나 · 타고난 특성과 따로</span></div><div class="traits">${wxtChip(a)}</div>` : ''}
    ${rideKind(a) ? `<div class="sec"><b>탈것</b><span>${esc(rideName(a))}</span></div><div class="sub muted">${esc(rideData(a).desc)} · 전투에서는 맨 뒷줄에서 ${rideKind(a) === 'wyv' ? '떠 있는 와이번 위에서' : '늑대를 타고'} 쏜다.</div>` : ''}
    <div class="sub muted">마법사의 돌은 타고난 특성 하나를 다른 것으로 바꾸고, 개화석은 빈 자리에 새 특성을 피워요. 둘 다 필드의 우두머리·주인, 던전 주인, 레이드 등수 보상에서 나와요.</div>
    ${notes}
    <div class="sec"><b>길드원 라이선스</b><span>지금 ${L.name}${L.mul > 1 ? ` · 능력 ×${L.mul}` : ''}</span></div>
    <div class="list">${lic}</div>
    <div class="sub muted">${esc(a.bio)}</div>`;
  else if (tab === 'stat') body = `
    <div class="sec" style="margin-top:0"><b>능력치</b><span>${S.bld.training ? `훈련 ${trainedTotal(a)}/${trainCap(a)}번` : '훈련소를 지으면 훈련할 수 있어요'}</span></div>
    <div class="list">${stats}</div>
    <div class="stats boxed">${derived}</div>
    <div class="sub muted">기본 공격 쿨타임 ${BASIC69.base}초: ${spdB.cut} (가장 짧게 ${BASIC69.floor}초) → 쿨타임이 돌면 휘두르기 시작해 ${BASIC69.exec}초 ÷ 공격 속도(${spdB.spd} · 강화 스킬은 싸움 중에)만에 맞혀요(${basicIsMagic(a) ? `마법 공격력 ×${BASIC_MAGIC}` : `공격력 ×${BASIC_MULT}`}). 스킬 재사용 감소: ${spdB.cdr}. 숙련도가 오르면 그 스킬의 재사용도 ${Math.round(SM_CD * 100)}%씩 줄어요.</div>${notes}`;
  else if (tab === 'job') body = `
    <div class="sec" style="margin-top:0"><b>직업 특성</b><span>변하지 않아요 · 전직하면 더해질 수 있어요</span></div><div class="card">${job1Html(a)}</div>
    ${promo ? `<div class="sec" style="margin-top:0"><b>${jobTier(a.cls) + 1}차 전직</b><span>${jobTier(a.cls) === 1 ? '하나를 골라요 · 되돌릴 수 없어요' : '훈련소에서'}</span></div><div class="list">${promo}</div>` : `<div class="sub muted" style="margin-top:0">${jobTier(a.cls) >= 3 ? '3차 직업의 끝이에요. 아래에서 각성할 수 있어요.' : '더 전직할 수 없어요.'}</div>`}
    <details class="card"><summary>전직 길 안내</summary><div class="log">${jobTreeList()}<div class="muted">계열마다 맨 앞 2차 직업은 레벨만 맞으면 되고, 나머지는 저마다 추가 조건이 있어요. 2차 Lv${JOB_REQ[2].lv}·${LICENSE[JOB_REQ[2].rank].name} 라이선스·${fmt(JOB_REQ[2].fee)}G, 3차 Lv${JOB_REQ[3].lv}·${LICENSE[JOB_REQ[3].rank].name} 라이선스·${fmt(JOB_REQ[3].fee)}G.</div></div></details>${notes}`;
  else if (tab === 'skill') body = `
    <div class="sec" style="margin-top:0"><b>스킬</b><span>끼움 ${skEquipped(a).length}/${skillSlots(a)}칸 · 배운 스킬 ${a.skills.length}개${SKILL_SLOT_LV.find(l => a.lv < l) ? ` · Lv${SKILL_SLOT_LV.find(l => a.lv < l)}에 한 칸 더` : ''}</span></div>
    <div class="sub muted">스킬은 저마다의 재사용 대기시간이 돌면 바로 나가고, 기본 공격은 그와 상관없이 쿨타임(${BASIC69.base}초 − 쿨타임 감소)이 돌 때마다 휘둘러 ${BASIC69.exec}초 ÷ 공격 속도만에 맞혀요. 피해는 방어 0인 적 기준이고 실제로는 적의 방어력만큼 줄어요. 스킬 레벨은 Lv${SK_LV_MAX}까지, 단계마다 위력 +${Math.round(SK_LV_POW * 100)}%·재사용 -${Math.round(SK_LV_CD * 100)}% (책이 있는 스킬은 같은 책 한 권 더). 「빼기」는 칸에서 빼 두어(배운 건 그대로) 쓰지 않고, 「우선」은 먼저 써요.</div>
    <div class="list">${learned}</div>
    ${mastList ? `<div class="sec"><b>숙련</b><span>스킬 칸과 따로 · ${S.bld.training ? '훈련소에서 한 단계씩' : '훈련소가 필요해요'}</span></div><div class="sub muted">${MAST_TIERS.map(T => `${T.name} Lv${T.lv}${T.job > 1 ? '·' + T.job + '차 전직' : ''}·${fmt(T.fee)}G`).join(' → ')}. 무기술은 그 무기를 들었을 때만 켜지고, 지식·방패·운반 숙련은 늘 켜져 있어요. 「가장 좋은 장비 끼우기」는 숙련한 무기를 조금 더 쳐줘요.</div><div class="list">${mastList}</div>` : ''}
    ${trainRows ? `<div class="sec"><b>교관 수업</b><span>${S.bld.training ? '훈련소에서 · 스킬북 없이' : '훈련소가 필요해요'} · 차수마다 3개</span></div><div class="list">${trainRows}</div>` : ''}
    ${learnable ? `<div class="sec"><b>배울 수 있는 스킬북</b><span>${S.bld.training ? '훈련소에서 배워요' : '훈련소가 필요해요'} · 스킬 ${books.length}개</span></div><div class="list">${learnable}</div>` : ''}
    <div class="sec"><b>스킬 목록</b><span>${chain.slice().reverse().map(c => CLASSES[c].name).join(' → ')} · 칸을 눌러 펼쳐요</span></div>
    ${lists}
    <div class="sub muted">기본 스킬 2개는 영입 · 전직 때 받고, 차수마다 3개는 교관에게 배워요. 나머지는 스킬마다 정해진 몬스터가 스킬북을 떨어뜨려요(스킬 목록에 어느 몬스터인지 나와요). 배운 스킬은 잃지 않아요 — 칸에는 끼운 스킬만 들어가요. 2차부터의 직업 스킬은 그 직업과 그 뒤 직업(검투사 → 챔피언처럼)이 배워요.</div>${notes}`;
  else if (tab === 'gear') { body = `
    <div class="sec" style="margin-top:0"><b>장비</b>${idle ? '<button type="button" class="btn sm" data-mact="autoeq">가장 좋은 장비 끼우기</button>' : ''}</div>
    <div class="list">${slots}${wagonSlotRows(a)}</div>
    <div class="sub muted">합성은 대장간에서, 룬 새기기 · 희귀 이상 장비의 옵션 재감정은 마탑에서 해요.</div>${notes}`; }
  else body = `
    ${post ? `<div class="sec" style="margin-top:0"><b>대성당</b><span>치유사 배치</span></div><div class="list">${post}</div>` : ''}
    <div class="sec"><b>이력</b><span>${CLASSES[a.cls].name} Lv${a.lv}</span></div>
    <div class="card"><div class="sub">${esc(a.bio)}</div><div class="stats"><span>처치 <b>${fmt(a.kills || 0)}</b></span><span>개인 명성 <b>${Math.floor(a.pf || 0)}</b></span><span>봉급 <b>${fmt(salaryOf(a))}G/월</b></span><span>훈련 <b>${trainedTotal(a)}</b>번</span></div></div>
    ${a.lv >= RETIRE_LV ? `<div class="sec"><b>은퇴</b><span>명예의 전당</span></div><div class="row"><span class="sub grow">Lv${a.lv}이에요. 명예의 전당에 동상을 세우고 은퇴시킬 수 있어요.</span><button type="button" class="btn sm gold" data-act="sub" data-id="hall">전당 열기</button></div>` : ''}
    ${idle ? '<div class="btns"><button type="button" class="btn sm red" data-mact="fire">내보내기</button></div>' : ''}${notes}`;
  return bar + body;
}
function openAdv(aid) { if (advById(aid)) openWin('advd', { aid }); }
PANELS.advd = w => { const a = advById(w.aid); if (!a) return '<div class="card"><div class="sub">길드를 떠난 길드원예요.</div></div>'; heroStart(); return `<section data-part="hero" class="part">${heroPanel(a)}</section><section data-part="det" class="part">${UI.heroDet === false ? '<div class="sub muted center">돋보기를 누르면 능력치·장비·스킬을 자세히 볼 수 있어요.</div>' : advDetail(a)}</section>`; };
function advAct(aid, b) {
  const k = b.dataset.mact, x = advById(aid);
  if (!x) return;
  if (heroAct(aid, b)) return;
  if (k === 'atab') { UI.advTab = b.dataset.t; renderPanel(true); return; }
  let m = '';
  if (k === 'train') m = trainStat(aid, b.dataset.k);
  if (k === 'eq') m = equip(aid, +b.dataset.g);
  if (k === 'uneq') m = unequip(aid, b.dataset.s);
  if (k === 'autoeq') m = autoEquip(aid);
  if (k === 'learn') m = learnSkill(aid, b.dataset.s);
  if (k === 'forget') forgetSkill(aid, b.dataset.s);
  if (k === 'skup') m = skillUp(aid, b.dataset.s);
  if (k === 'mast') m = learnMast(aid, b.dataset.k);
  if (k === 'skoff') m = skillToggle(aid, b.dataset.s, 'off');
  if (k === 'skpri') m = skillToggle(aid, b.dataset.s, 'pri');
  if (k === 'lic') m = licenseUp(aid);
  if (k === 'promo') { const c = b.dataset.c; confirmBox('전직', `${x.name}을(를) ${CLASSES[c].name}(으)로 전직시킬까요? ${fmt(JOB_REQ[jobTier(c)].fee)}G가 들고, 되돌릴 수 없어요.`, '전직', () => { say(promote(aid, c)); renderPanel(true); updateHud(); saveGame(); }, false); return; }
  if (k === 'rune') { openWin('rune', { gid: +b.dataset.g }); return; }
  if (k === 'stone') { const t = b.dataset.t; confirmBox('마법사의 돌', `${x.name}의 「${TRAITS[t].name}」을(를) 무작위 다른 특성으로 바꿀까요? 마법사의 돌 1개를 써요.`, '바꾸기', () => { say(useStone(aid, t)); renderPanel(true); saveGame(); }, false); return; }
  if (k === 'bloom') { confirmBox('개화석', `${x.name}에게 새 특성을 피울까요? 무작위로 하나가 생기고 개화석 1개를 써요. (타고난 특성 ${innateTraits(x).length}/${TRAIT_MAX})`, '피우기', () => { say(useBloom(aid)); renderPanel(true); saveGame(); }, false); return; }
  if (k === 'treat') m = treat(aid, b.dataset.k);
  if (k === 'post') m = postHealer(aid, !x.post);
  if (k === 'fire') { confirmBox('길드원 내보내기', `${x.name}을(를) 내보낼까요? 끼고 있던 장비는 창고로 돌아와요.`, '내보내기', () => { const r = fire(aid); say(r); if (!r) backWin(); renderPanel(true); saveGame(); }, true); return; }
  say(m);
}

/* 원정 */
// 길드원 한 줄 (초상·이름·직업·HP)
// 원정 카드: 화살·표창 남은 수 (궁수는 0이면 빨갛게)
function ammoBrief(a) {
  const out = [];
  if (needsArrows(a)) { const g = a.eq.ammo, n = g ? ammoLeft(g, a) : 0; out.push(`<span class="${n ? (n < ammoMax(g, a) * 0.2 ? 'gold-t' : '') : 'red-t'}">${g && GTYPES[g.base].el ? GTYPES[g.base].name : '화살'} ${fmt(n)}발</span>`); }
  const sh = a.eq && a.eq.off; if (isAmmo(sh)) { const n = ammoLeft(sh, a); out.push(`<span class="${n ? (n < ammoMax(sh, a) * 0.2 ? 'gold-t' : '') : 'red-t'}">암기 ${fmt(n)}개</span>`); }   // 빌드 39: 적으면 금색, 0이면 빨강
  const bo = a.eq && a.eq.bolt; if (isAmmo(bo) && sh && GTYPES[sh.base] && GTYPES[sh.base].xbow) { const n = ammoLeft(bo, a); out.push(`<span class="${n ? (n < ammoMax(bo, a) * 0.2 ? 'gold-t' : '') : 'red-t'}">볼트 ${fmt(n)}발</span>`); }   // 빌드 65: 손목 석궁의 볼트
  return out.length ? ' · ' + out.join(' · ') : '';
}
function memberRow(a, btns) {
  const d = derive(a), why = cantGo(a) ? (a.inj ? INJ[a.inj.sev].name : a.post ? '대성당 근무' : (a.sleep || 0) >= SLEEP.block ? '자는 중' : '') : '';
  return `<div class="li mrow tap" data-act="advopen" data-id="${a.id}" role="button" tabindex="0" aria-label="${esc(a.name)} 정보"><img class="por" src="${portrait(a)}" alt=""><div class="grow stack"><span>${esc(a.name)} <span class="muted">${CLASSES[a.cls].name} Lv${a.lv}</span> <span class="mrow-i" aria-hidden="true">정보 ›</span>${why ? ` <span class="red-t">${why}</span>` : ''}</span><span class="sub">HP ${pct(a.hp, d.maxHp)}% · MP ${pct(a.mp, d.maxMp)}%${(a.fat || 0) > 0 ? ` · 피로 ${Math.round(a.fat)}` : ''}${ammoBrief(a)}</span></div><div class="btns">${btns}</div></div>`;
}
// 어느 파티에도 없는 길드원: 파티에 넣는 단추가 파티마다 하나씩
function freeList(forP) {
  const free = S.advs.filter(a => a.status === 'idle' && !partyOf(a.id) && !a.post);
  const open = forP ? [forP] : S.parties.filter(p => !p.exp);
  const rows = free.map(a => memberRow(a, open.map(p => `<button type="button" class="btn sm${forP ? ' gold' : ''}" data-act="member" data-id="${p.id}" data-a="${a.id}">${forP ? '넣기' : esc(p.name) + '에'}</button>`).join('') || '<span class="sub muted">넣을 파티 없음</span>')).join('');
  return `<div class="sec"><b>대기 중인 길드원</b><span>${free.length}명 · ${forP ? '이 파티에 넣어요' : '파티에 넣어 원정을 보내요'}</span></div>
    <div class="list free">${rows || '<div class="sub muted">모두 파티에 들어가 있어요.</div>'}</div>`;
}
// 대형: 출발할 때 근접 → 원거리 → 짐꾼·마법사·치유사 순으로 선다
const formTag = a => `<span class="tag muted">${POS_NAME[posOf(a)]}</span>`;
function partyCard(p) {
  const e = p.exp, on = S.view === p.id;
  const head = `<div class="row"><div class="grow"><div class="h">${esc(p.name)} <small>${p.members.length}명 · 전투원 ${fightersOf(p).length}/${fighterCap(p)} · 짐꾼 ${portersOf(p).length}/${porterCap(p)}${p.raidOnly ? ' · 레이드 전용' : ''}</small></div><div class="sub" data-pst="${p.id}"></div></div>${on ? '<span class="tag gold-t">화면에 표시 중</span>' : `<button type="button" class="btn sm" data-act="view" data-id="${p.id}">화면 보기</button>`}</div>`;
  const DM = { ask: '멈추고 묻기', enter: '바로 들어가기', skip: '지나가기' };
  const toggles = `<button type="button" class="btn sm${p.auto ? ' on' : ''}" data-act="auto" data-id="${p.id}">짐 차면 복귀 ${p.auto ? '켬' : '끔'}</button><button type="button" class="btn sm${p.safe ? ' on' : ''}" data-act="safe" data-id="${p.id}">위험하면 복귀 ${p.safe ? '켬' : '끔'}</button><button type="button" class="btn sm${p.campNight !== false ? ' on' : ''}" data-act="camp" data-id="${p.id}">밤에는 야영 ${p.campNight !== false ? '켬' : '끔'}</button><button type="button" class="btn sm${p.repeat ? ' on' : ''}" data-act="repeat" data-id="${p.id}">돌아오면 다시 출발 ${p.repeat ? '켬' : '끔'}</button><button type="button" class="btn sm${p.autoBuy ? ' on' : ''}" data-act="autobuy" data-id="${p.id}">보급품 모자라면 사기 ${p.autoBuy ? '켬' : '끔'}</button><button type="button" class="btn sm on" data-act="dmode" data-id="${p.id}">던전 앞에서: ${DM[p.dmode || 'ask']}</button>`;
  if (e) {
    const team = teamOf(p), F = FIELDS[e.field];
    const gate = e.wait === 'gate';
    return `<div class="card${on || gate ? ' hl' : ''}">${head}
      <div class="sub" data-pwhere="${p.id}"></div>
      ${(() => { const w = wxNow(e); if (w.indoor) return ''; const weak = teamOf(p).filter(a => wxtHits(a, w, foodFx(e))); return `<div class="row sub">${wxImg(w)}<span class="grow"><span class="${wxTCls(w)}">${wxLabel(w)}</span> · ${wxFxText(w, p)}${weak.length ? ` · <span class="red-t">이 날씨에 약함: ${weak.map(a => esc(a.name)).join('·')} -10% 더</span>` : ''}</span></div>`; })()}
      ${foodOf(e) ? `<div class="sub gold-t">도시락 ${FOODS[foodOf(e)].name} · ${foodFxText(FOODS[foodOf(e)].fx)}</div>` : ''}
      ${e.bstIds && e.bstIds.length ? `<div class="sub gold-t">휴대품 ${e.bstIds.filter(x => EXCL[x]).map(x => EXCL[x].name).join(' · ')} · ${foodFxText(e.bst)}</div>` : ''}
      ${e.area === 'trade' ? `<div class="sub">${e.leg === 'back' ? `${KINGDOMS[e.trade.k].name}에서 ${g$(e.trade.sold || 0)}에 팔고 돌아오는 중` : `교역품 ${Object.values(e.cargo || {}).reduce((t, q) => t + q, 0)}개를 싣고 ${KINGDOMS[e.trade.k].name}(으)로`}</div>` : ''}
      <div class="bar big load"><i data-prog="${p.id}"></i></div>
      ${petOfParty(p) ? `<div class="row sub"><img class="peti" src="${monIconURL(petLook(petOfParty(p)))}" alt=""><span class="grow">펫 ${esc(petOfParty(p).name)} <span class="muted">· ${petOfParty(p).stage ? PETS[petOfParty(p).kind].evo : PETS[petOfParty(p).kind].name} Lv${petOfParty(p).lv} · ${PET_ACT_NAME[PETS[petOfParty(p).kind].act]}</span></span></div>` : ''}
      ${gate ? `<div class="card special"><div class="h">${F.dungeon.name} 입구</div><div class="sub">몬스터 Lv${dungeonLv(F, 1)}~${dungeonLv(F, DUNGEON_FLOORS)}, 주인 Lv${dungeonBossLv(F)}. 파티 평균 Lv${Math.round(avgLvOf(p))}.</div><div class="btns"><button type="button" class="btn sm gold" data-act="gate" data-id="${p.id}" data-c="enter">들어가기</button><button type="button" class="btn sm" data-act="gate" data-id="${p.id}" data-c="skip">지나가기</button></div></div>` : ''}
      ${team.map(a => `<div class="row"><span class="sub" style="width:7.5em">${esc(a.name)} <span class="muted">Lv${a.lv}</span></span><div class="grow">${a.down ? `<span class="sub red-t">${a.corpse ? '시체 · 언데드까지 ' + dth85Left(a) : '쓰러짐 · 들것에 실려 가는 중'}${a.inj ? ' (' + INJ[a.inj.sev].name + ')' : ''}</span>` : `<div class="bar hp"><i data-hp="${a.id}"></i></div><div class="bar mp"><i data-mp="${a.id}"></i></div><div class="bar fat"><i data-fat="${a.id}"></i></div><div class="bar slp"><i data-slp="${a.id}"></i></div>`}</div></div>`).join('')}
      <div class="row sub"><span class="grow">짐 <b data-load="${p.id}"></b> · 처치 <b data-kills="${p.id}"></b>${p.wagon ? ` · ${rigName(p)}` : ''}${F.treasure ? ` · 상자 ${e.chests || 0}` : ''}</span><span data-sup="${p.id}"></span></div>
      <div class="btns">${e.mode === 'advance' ? `<button type="button" class="btn sm" data-act="recall" data-id="${p.id}">복귀</button>` : ''}${toggles}</div></div>`;
  }
  const dest = partyDest(p), DF = FIELDS[dest];   // 빌드 69: 레이드는 파티 목적지로 두지 않는다 (레이드 탭에서 넷 이상 함께)
  const team = teamOf(p), block = team.map(cantGo).filter(Boolean);
  const cps = checkpoints(dest), st = cps.includes(p.start) ? p.start : 1;
  const cap = capOf(p), supW = wOf(p.sup);
  const fast = team.length ? team.slice().sort((x, y) => derive(y).move - derive(x).move)[0] : null;
  const tired = team.filter(a => (a.fat || 0) > FATIGUE.depart);
  const wagonList = S.bld.stable ? '' : ['cart'].map(w => { const W = WAGONS[w], own = p.wagon === w, back = wagonBack(p); return `<div class="li${own ? ' on' : ''}"><div class="grow"><span>${W.name} <span class="muted">짐 +${W.cap} · 이동 ×${W.spd}</span></span><span class="sub muted">${W.desc}</span></div>${own ? '<span class="tag gold-t">쓰는 중</span>' : `<button type="button" class="btn sm" data-act="wagon" data-id="${p.id}" data-w="${w}"${S.gold + back >= W.cost ? '' : ' disabled'}>${fmt(W.cost - back)}G</button>`}</div>`; }).join('');
  const hurt = team.some(a => a.hp < derive(a).maxHp * 0.7);
  const avg = Math.round(avgLvOf(p));
  const demon = DEMON_IDS, skyIds = SKY_IDS, dtab = 'base';   // 빌드 72 (11-20 15:50 사용자 「필드, 마계, 하늘, 교역 등은 전부 없애도 되는 탭」): 목적지 탭을 없앰 — 미궁 계층만. 마계 · 하늘은 나중에 미궁의 계층으로 들어온다
  const openR = S.raid ? S.raid.list.filter(r => !r.done) : [];
  const raids = dtab === 'base' && openR.length ? `<button type="button" class="fbtn raid giant" data-act="exptab" data-id="raid"><span>레이드 · ${openR.map(r => RAIDS[r.id].name).join(' · ')}</span><small>Lv${openR.map(r => RAIDS[r.id].lv).join(' · ')} · 「레이드」 탭에서 풀파티 ${RAID_MIN_PARTIES}개 이상을 함께 보내요</small></button>` : '';   // 빌드 69
  const fieldIds = dtab === 'trade' || dtab === 'raid' ? [] : dtab === 'demon' ? demon : dtab === 'sky' ? skyIds : ALL_FIELDS.filter(f => !demon.includes(f) && !skyIds.includes(f) && !FIELDS[f].hidden && inScope(f) && (f !== 'alley' || isUnlocked('alley')));   // 11-21 17:27 사용자 「추가되지 않은 계층을 옛 이름들 붙여서 보여주면 안되고」: 시험 구간 밖의 땅은 목록에서 뺀다
  const fields = fieldIds.filter(fid => !isLab(fid) || fid === LAB_IDS()[0]).map(fid => {
    const F = FIELDS[fid], ok = isUnlocked(fid), fs = S.fields[fid];
    if (isLab(fid)) return `<button type="button" class="fbtn${isLab(dest) ? ' on' : ''}" data-act="dest" data-id="${p.id}" data-f="${fid}"><span>미궁</span><small>늘 1계층 필드 1-1부터 · 최종 도달 필드 ${labBestTxt()}</small></button>`;   // 빌드 72
    const nb = [1, 2, 3, 4, 5].filter(k => fs.boss && fs.boss[k]).length;
    const sub = F.raid ? '암살자 길드 지부 토벌 · Lv28+ 권장' : ok ? `Lv${F.lv}~${fieldLv(F, FIELD_STAGES)} · 최고 ${F.no}-${fs.best || 0} · ${fs.cleared ? '던전★' : fs.found ? '던전 열림' : `보스 ${nb}/5`}${F.region === 'sky' ? (wagonFly(p) ? ` · ${rigName(p)}` : ' · 비행 마차 필요') : ''}` : (F.unlock || `길드 ${RANKS[Math.min(F.no - 1, RANKS.length - 1)].name}랭크에 열림`);
    return `<button type="button" class="fbtn${dest === fid ? ' on' : ''}${F.raid ? ' raid' : ''}${F.demon ? ' demon' : ''}${F.frontier ? ' front' : ''}${F.under ? ' under' : ''}${F.region === 'sky' ? ' skyf' : ''}" data-act="dest" data-id="${p.id}" data-f="${fid}"${ok ? '' : ' disabled'}><span>${F.raid ? F.name : `${F.no}계층 · ${F.name}`}</span><small>${sub}</small></button>`;
  }).join('') + (dtab === 'trade' ? tradeDestButtons(p, dest) : '') + (dtab === 'base' && !p.raidOnly && inScope('treasure') ? (() => { const n = S.inv.tmap || 0, T = FIELDS.treasure; return `<button type="button" class="fbtn treasure${dest === 'treasure' ? ' on' : ''}" data-act="dest" data-id="${p.id}" data-f="treasure"${n ? '' : ' disabled'}><span>${T.name}</span><small>${n ? `보물 지도 ${n}장 · 파티 Lv${avg} 기준 ${TREASURE_FLOORS}층 · 상자와 수호자` : '보물 지도가 있어야 가요 (우두머리 4%·주인 8%)'}</small></button>`; })() : '');
  const destTabs = `<div class="tabs dest"><button type="button" class="tab${dtab === 'base' ? ' on' : ''}" data-act="desttab" data-t="base">필드</button><button type="button" class="tab${dtab === 'demon' ? ' on' : ''}" data-act="desttab" data-t="demon">${DEMON_NAME}${isUnlocked('swamp') ? '' : ' <small>잠김</small>'}</button><button type="button" class="tab${dtab === 'sky' ? ' on' : ''}" data-act="desttab" data-t="sky">${SKY_NAME}${isUnlocked('sky') ? '' : ' <small>잠김</small>'}</button><button type="button" class="tab${dtab === 'trade' ? ' on' : ''}" data-act="desttab" data-t="trade">교역</button></div>`;
  const last = p.last ? `<div class="sub muted">지난 원정: ${FIELDS[p.last.field] ? FIELDS[p.last.field].name : '?'}, 처치 ${p.last.kills}마리, 부속품 ${Object.values(p.last.got).reduce((s, q) => s + q, 0)}개${p.last.gear ? `, 장비 ${p.last.gear}개` : ''}</div>${p.last.stats && Object.keys(p.last.stats).length ? `<details class="card"><summary>지난 원정 전투 통계 <span class="muted">준 피해 · 받은 피해 · 치유 · 스킬 비중</span></summary><div class="bstats">${bstatRows(p.last.stats, p.last.names)}</div></details>` : ''}` : '';
  return `<div class="card${on ? ' hl' : ''}">${head}
    <div class="sec" style="margin-top:2px"><b>파티원</b><span>${team.length ? `${team.length}명 · 출발하면 앞줄·가운데·뒷줄 순` : '아래 대기 목록에서 넣어요'}</span></div>
    ${team.length ? '<div class="sub muted">전위가 적의 공격을 가장 자주 받고, 후위로 갈수록 덜 받아요. 짐꾼은 늘 후위 뒤에 서요.</div>' : ''}
    <div class="list members">${team.slice().sort((x, y) => formRank(x.cls) - formRank(y.cls)).map(a => memberRow(a, `${formTag(a)}<button type="button" class="btn sm" data-act="member" data-id="${p.id}" data-a="${a.id}">빼기</button>`)).join('') || '<div class="sub muted">아직 아무도 없어요. 아래 대기 목록에서 길드원를 넣어 주세요.</div>'}</div>
    ${team.length ? formGrid(p) : ''}
    ${freeList(p)}
    ${S.bld.pen || S.pets.length ? petRow(p) : ''}
    <div class="sec"><b>보급품</b><span>물약과 치료 소모품 · 가져간 것만 써요</span></div>
    ${SUPPLY_IDS.filter(k => (S.inv[k] || 0) > 0 || (p.sup[k] || 0) > 0 || k === 'pot_s').map(k => `<div class="row">${iconImg(k)}<span class="grow sub">${ITEMS[k].name} <span class="muted">창고 ${S.inv[k] || 0}</span></span><span class="step"><button type="button" class="btn sm" data-act="sup" data-id="${p.id}" data-it="${k}" data-d="-1">−</button><span>${p.sup[k] || 0}</span><button type="button" class="btn sm" data-act="sup" data-id="${p.id}" data-it="${k}" data-d="1">+</button></span></div>`).join('')}
    <div class="sec"><b>목적지</b><span>파티 평균 Lv${avg}</span></div>
    <div class="fields">${fields}${raids}</div>
    ${dtab === 'demon' && !isUnlocked('swamp') ? '<div class="sub muted">마계는 사라크 사막의 왕릉을 공략하면 열려요. 늪지대 → 메마른 땅 → 백작의 성 차례로 열려요.</div>' : ''}
    ${dtab === 'sky' ? `<div class="sub muted">${isUnlocked('sky') ? `구름섬은 비행 마차(비행장에서 제작)에 그리핀·와이번·페가수스를 맨 파티만 가요. ${wagonFly(p) ? `이 파티: ${rigName(p)} ✓` : `이 파티: ${p.wagon ? rigName(p) : '마차 없음'} ✗`}` : '구름섬은 세계수의 심장을 공략하고 비행장을 지으면 열려요. 비행 마차에 그리핀·와이번·페가수스를 매야 날아갈 수 있어요.'}</div>` : ''}
    ${dtab === 'trade' ? (DF.trade ? tradeInfo(p, dest) : '<div class="sub muted">교역: 말이 끄는 마차에 그 나라가 원하는 물건을 창고에서 싣고 가서 다 팔고, 그 나라 특산물을 싸게 사 와요. 위에서 나라를 골라요.</div>') : ''}
    ${DF.raid || DF.giant || DF.trade ? '' : `<div class="sec"><b>출발 거점</b><span>필드 보스를 쓰러뜨린 구간 다음부터</span></div><div class="btns">${[1, 11, 21, 31, 41].map(x => `<button type="button" class="btn sm${x === st ? ' on' : ''}" data-act="start" data-id="${p.id}" data-s="${x}"${cps.includes(x) ? '' : ' disabled'}>${DF.no}-${x} <span class="muted">Lv${fieldLv(DF, x)}</span></button>`).join('')}</div>`}
    <div class="sub">짐 한도 ${cap} · 물약이 ${supW} 차지${fast ? ` · 이동속도 ${(moveOf(p)).toFixed(1)} (가장 민첩한 ${esc(fast.name)} 기준${wagonOf(p) ? ', 마차 포함' : ''}${scoutMove(p) ? `, 정찰가 +${Math.round(scoutMove(p) * 100)}%` : ''})` : ''}${tentOf(p) > 1 ? ` · 야영은 텐트 (피로 회복 ×${tentOf(p)})` : ''}</div>
    ${wagonWhy(p) ? `<div class="sub red-t">${rigName(p)}: ${wagonWhy(p)}.</div>` : coachOf(p) && wagonOf(p) ? `<div class="sub ok-t">마부 ${esc(coachOf(p).name)}이(가) ${rigName(p)}을(를) 몰아요 · 마차 짐 +${Math.round((TR(coachOf(p)).wagon || 0) * 100)}%${TR(coachOf(p)).wagonSpd ? ` · 마차 속도 +${Math.round(TR(coachOf(p)).wagonSpd * 100)}%` : ''}</div>` : ''}
    ${!portersOf(p).length ? '<div class="sub red-t">짐꾼 계열이 없으면 갈무리를 못 해서 마정석과 부속품을 얻지 못해요.</div>' : ''}${portersOf(p).length > porterCap(p) ? '<div class="sub red-t">짐꾼 계열은 파티당 한 명만 넣을 수 있어요. 한 명을 빼야 출발해요.</div>' : ''}
    ${p.raidOnly ? '' : `<div class="row sub"><span class="grow">마차 · ${p.wagon ? `${rigName(p)} (짐 +${wagonCap(p) || WAGONS[p.wagon].cap} · 이동 ×${wagonSpd(p).toFixed(2)}${wagonWhy(p) ? ', 못 끎' : ''})${horseOf(p) ? ` · 끄는 ${horseOf(p).petName ? `펫 ${esc(horseOf(p).petName)}(${horseOf(p).name})` : horseOf(p).name}` : ''}` : '없음'}${rig2Name(p) ? ` · 둘째 ${rig2Name(p)}${rig2Live(p) ? '' : ' (못 끎)'}` : ''}</span>${S.bld.stable ? `<button type="button" class="btn sm" data-act="bopen" data-id="stable" data-p="${p.id}">마구간 ›</button>` : ''}</div>`}
    ${S.bld.stable || p.raidOnly ? '' : `<details class="card"><summary>마차 · 손수레만 살 수 있어요 · 말이 끄는 마차는 마구간에서</summary><div class="sub muted">손수레는 파티가 직접 끌어요. 짐수레부터는 마구간을 짓고 말을 매야 하고, 짐꾼 계열이 파티에 있어야 끌어요.</div><div class="list">${wagonList}</div></details>`}
    ${hurt ? '<div class="sub red-t">다친 길드원가 있어요. 길드에 두면 체력이 서서히 차요.</div>' : ''}
    ${tired.length ? `<div class="sub warn">${tired.map(a => esc(a.name)).join(', ')}이(가) 지쳐 있어요. 길드에서 쉬면 피로가 풀려요.</div>` : ''}
    ${block.length ? `<div class="sub red-t">${block.map(esc).join('<br>')}</div>` : ''}
    <div class="sec"><b>도시락</b><span>출발할 때 하나를 들고 가요 · 원정 내내</span></div>
    ${foodPick(p)}
    ${last}
    ${partyWhy(p) ? `<div class="sub red-t">${partyWhy(p)}</div>` : ''}
    <div class="btns">${toggles}</div>${repeatChips(p)}
    ${presetBox(p)}
    <div class="btns"><button type="button" class="btn gold grow" data-act="go" data-id="${p.id}"${team.length && !block.length && isUnlocked(dest) && !partyWhy(p) ? '' : ' disabled'}>${DF.giant ? `${DF.name} 레이드 도전` : DF.trade ? `${KINGDOMS[DF.trade].name}(으)로 교역 출발` : `${DF.name}${DF.raid ? '' : ` ${DF.no}-${st}`}(으)로 출발`}</button><button type="button" class="btn" data-act="delparty" data-id="${p.id}">파티 삭제</button></div>
  </div>`;
}
function raidCard(r, full, send) {
  const R = RAIDS[r.id], st = raidStand(r), my = st.findIndex(x => x.me), dd = S.settleDay - today();
  const state = r.done === 1 ? '<span class="ok-t">쓰러짐</span>' : r.done === 2 ? '<span class="muted">떠남</span>' : `D-${dd} · 남은 HP ${pct(r.hp, r.max)}%`;
  const rows = (r.final || st.map(x => ({ n: x.n, d: Math.round(x.d), me: x.me }))).slice(0, full ? 8 : 3).map((x, i) => `<div class="row sub${x.me ? ' gold-t' : ''}"><span class="rkn">${i + 1}</span><span class="grow">${esc(x.n)}</span><span class="num">${fmt(x.d)}</span></div>`).join('');
  const mine = r.me > 0 ? `우리 길드 ${my + 1}위 · ${fmt(r.me)}` : '아직 도전하지 않았어요';
  return `<div class="card raidc" style="--rc:${R.c}"><div class="row"><span class="rbadge">Lv${R.lv}</span><div class="grow"><div class="h">${R.name}</div><div class="sub">${state} · ${mine}</div></div>${full ? '' : `<button type="button" class="btn sm" data-act="raidopen" data-id="${r.id}">순위</button>`}</div>
    <div class="bar big raid"><i style="width:${pct(r.hp, r.max)}%"></i></div>${rows}
    ${full ? `<div class="sub muted">${R.desc}</div>` : ''}${send ? raidSendRows(r) : ''}</div>`;
}
// 레이드 탭에서 보내기 (빌드 69): 전투원이 다 찬 파티를 RAID_MIN_PARTIES(4)개 이상 골라 함께 — 레이드 원정대
function raidSendRows(r) {
  const R = RAIDS[r.id], need = R.lv - RAID_GAP;
  if (r.done) return '';
  const sel = raidSelOf(r.id), regs = regularParties();
  const rows = regs.map(p => {
    const why = raidPartyWhy(p, r.id), on = sel.includes(p.id);
    return `<div class="row sub rsend${on ? ' on' : ''}"><button type="button" class="btn sm rchk${on ? ' on' : ''}" data-act="raidsel" data-r="${r.id}" data-id="${p.id}"${why && !on ? ' disabled' : ''} aria-pressed="${on ? 'true' : 'false'}" aria-label="${esc(p.name)} 고르기">${on ? '✓' : ''}</button><span class="grow">${esc(p.name)} <span class="muted">· 전투원 ${fightersOf(p).length}/${PARTY_FIGHTERS}${portersOf(p).length ? ' · 짐꾼 1' : ''} · 평균 Lv${Math.round(avgLvOf(p))}</span>${why ? `<br><span class="red-t">${esc(why)}</span>` : ''}</span></div>`;
  }).join('');
  const gw = raidGroupWhy(r.id), okN = regs.filter(p => !raidPartyWhy(p, r.id)).length;
  const note = okN < RAID_MIN_PARTIES ? `<div class="sub red-t">지금 갈 수 있는 파티가 ${okN}개예요. 전투원 ${PARTY_FIGHTERS}명이 다 찬 평균 Lv${need}+ 파티가 ${RAID_MIN_PARTIES}개 있어야 해요.</div>`
    : gw && sel.length >= RAID_MIN_PARTIES ? `<div class="sub red-t">${esc(gw)}</div>` : sel.length < RAID_MIN_PARTIES ? `<div class="sub muted">${RAID_MIN_PARTIES}개 이상 고르면 함께 출발해요. 가장 느린 파티 빠르기로 같이 걸어가요.</div>` : '';
  return `<div class="sec" style="margin-top:6px"><b>레이드 원정대 꾸리기</b><span>전투원 ${PARTY_FIGHTERS}명이 다 찬 파티 ${RAID_MIN_PARTIES}개 이상 · 평균 Lv${need}+</span></div>${rows || '<div class="sub muted">파티가 없어요. 「+ 새 파티」로 만들어요.</div>'}
    <div class="btns"><button type="button" class="btn sm" data-act="raidall" data-r="${r.id}"${okN ? '' : ' disabled'}>갈 수 있는 파티 모두 (${Math.min(okN, RAID_MAX_PARTIES)})</button><button type="button" class="btn sm gold grow" data-act="raidgo" data-r="${r.id}"${gw ? ' disabled' : ''}>고른 ${sel.length}개 파티로 도전</button></div>${note}${raidSky(r.id) ? `<div class="sub ${S.bld.airfield ? 'ok-t' : 'red-t'}">구름섬 하늘 · 비행장의 레이드 비행선이 파티들을 태워 가요${S.bld.airfield ? '' : ' — 비행장이 없어요'}</div>` : ''}`;
}
// 나가 있는 레이드 원정대 (탭 맨 위)
function raidGroupsBox() {
  const seen = new Set(), out = [];
  for (const p of S.parties) { const e = p.exp; if (!e || !e.grp || seen.has(e.grp)) continue; seen.add(e.grp); const ps = raidGroup(e.grp), R = RAIDS[e.raid], rec = raidRec(e.raid);
    const st = ps.some(q => q.exp.foes.length) ? '싸우는 중' : ps.every(q => q.exp.mode === 'return') ? '돌아오는 중' : '가는 중';
    out.push(`<div class="card raidc" style="--rc:${R ? R.c : '#c0392b'}"><div class="row"><span class="rbadge">${ps.length}</span><div class="grow"><div class="h">레이드 원정대 · ${R ? R.name : '?'}</div><div class="sub">${st} · ${ps.map(q => esc(q.name)).join(' · ')}${rec ? ` · 남은 HP ${pct(rec.hp, rec.max)}%` : ''}</div></div><button type="button" class="btn sm" data-act="raidback" data-g="${e.grp}"${ps.some(q => q.exp.mode === 'advance') ? '' : ' disabled'}>모두 복귀</button></div></div>`); }
  return out.length ? `<div class="sec" style="margin-top:0"><b>나가 있는 레이드 원정대</b><span>작은 창을 밀면 네 칸</span></div>${out.join('')}` : '';
}
PANELS.raid = w => {
  const r = raidRec(w.r);
  if (!r) return '<div class="card"><div class="sub">이번 달 레이드가 아니에요.</div></div>';
  const R = RAIDS[r.id];
  const rew = RAID_REWARD.map((W, i) => `<div class="row sub"><span class="rkn">${i < 3 ? i + 1 + '위' : '참가'}</span><span class="grow">${fmt(Math.round(raidGold(R.lv) * W.gold))}G · 명성 ${W.fame} · 부속품 ${W.part}${W.heart ? ' · ' + ITEMS['rh_' + r.id].name : ''}${W.gear ? ` · ${QUALITY[W.gear].name} 장비` : ''}${W.rune >= 0 ? ` · ${RUNE_LV[W.rune]} 룬` : ''}${STONE_DROP.bloomstone.raidN[i] ? ` · 개화석 ${STONE_DROP.bloomstone.raidN[i]}` : ''} · 마법사의 돌 ${stonePct(STONE_DROP.wizstone.raidP[i])}</span></div>`).join('');
  return `${raidCard(r, true)}
    <div class="sec"><b>순위 보상</b><span>달이 바뀌기 전에 쓰러뜨려야 보상을 다 받아요</span></div><div class="card">${rew}</div>
    <div class="sub">파티 창의 「레이드」 탭에서 전투원 ${PARTY_FIGHTERS}명이 다 찬 파티 ${RAID_MIN_PARTIES}개 이상(평균 Lv${R.lv - RAID_GAP}+)을 골라 함께 보내요. 파티마다 한 번에 ${RAID_FIGHT}초 동안 싸우고 물러나요. 다른 길드와 왕국 파티는 날마다 몬스터를 두드려요.${R.sky ? ' 베히모스는 구름섬 하늘에 있어 비행장의 레이드 비행선이 파티들을 태워 가요.' : ''}</div>`;
};
PANELS.rune = w => {   // 빌드 69: 장비 칸 창 — 룬 · 마석 · 원천물 9칸
  const f = findGear(w.gid);
  if (!f) return '<div class="card"><div class="sub">장비를 찾을 수 없어요.</div></div>';
  const g = f.g, n = runeSlots(g), nm = msSlots(g), ns = srcSlots(g), idle = !f.a || f.a.status === 'idle';
  const side = runeSide(g), sideNm = side === 'w' ? '무기' : '방어구';   // 빌드 64: 무기에는 무기 효과, 나머지 칸에는 방어구 효과
  const cur = (g.runes || []).map((rid, i) => `<div class="li">${iconImg(rid)}<div class="grow"><span>${ITEMS[rid].name}</span><span class="sub">${statLine(runeStat(rid, side))}</span></div><button type="button" class="btn sm" data-act="runeout" data-g="${g.id}" data-i="${i}"${idle && S.gold >= RUNE_OUT[ITEMS[rid].rune[1]] ? '' : ' disabled'}>빼기 ${fmt(RUNE_OUT[ITEMS[rid].rune[1]])}G</button></div>`).join('');
  const inv = Object.keys(S.inv).filter(k => ITEMS[k] && ITEMS[k].rune && S.inv[k] > 0).sort((x, y) => ITEMS[y].v - ITEMS[x].v);
  const add = inv.map(k => `<div class="li">${iconImg(k)}<div class="grow"><span>${ITEMS[k].name} <b class="num">×${S.inv[k]}</b></span><span class="sub">${sideNm}: ${statLine(runeStat(k, side))} <span class="muted">· ${side === 'w' ? '방어구' : '무기'}에는 ${statLine(runeStat(k, side === 'w' ? 'a' : 'w'))}</span></span></div><button type="button" class="btn sm gold" data-act="runein" data-g="${g.id}" data-it="${k}"${idle && (g.runes || []).length < n ? '' : ' disabled'}>끼우기</button></div>`).join('');
  // 마석: 이 길드원(또는 창고 장비)에게 지금 붙은 몫과 상한
  const MC = f.a ? msCounts(f.a) : {}, now = k => (f.a ? ` <span class="muted">· ${esc(f.a.name)} 지금 ${MASEOK[k].kind} ${MC[k] || 0}개 = ${msPct(msVal(MC, k))}${(MC[k] || 0) * MASEOK[k].v >= MASEOK[k].cap - 1e-9 ? ' (상한)' : ''}</span>` : '');
  const msCur = (g.ms || []).map((id, i) => !ITEMS[id] ? '' : `<div class="li">${iconImg(id)}<div class="grow"><span>${ITEMS[id].name} ${gradeTag(3)}</span><span class="sub">${MASEOK[msKey(id)].eff}${now(msKey(id))}</span></div><button type="button" class="btn sm" data-act="msout" data-g="${g.id}" data-i="${i}"${idle && S.gold >= MASEOK_OUT ? '' : ' disabled'}>빼기 ${fmt(MASEOK_OUT)}G</button></div>`).join('');
  const msInv = MASEOK_IDS.map(k => 'ms_' + k).filter(id => S.inv[id] > 0);
  const msAdd = msInv.map(id => { const k = msKey(id); return `<div class="li">${iconImg(id)}<div class="grow"><span>${ITEMS[id].name} <b class="num">×${S.inv[id]}</b></span><span class="sub">${MASEOK[k].eff} · 합쳐서 ${MASEOK[k].capT}까지${now(k)}</span></div><button type="button" class="btn sm gold" data-act="msin" data-g="${g.id}" data-it="${id}"${idle && nm && (g.ms || []).length < nm ? '' : ' disabled'}>끼우기</button></div>`; }).join('');
  const msSec = !MASEOK_ON ? '' : nm
    ? `<div class="sec"><b>끼운 마석</b><span>${(g.ms || []).length}/${nm}칸 · 빼면 창고로</span></div><div class="list">${msCur || '<div class="li"><span class="sub">끼운 마석이 없어요.</span></div>'}</div>
      <div class="sec"><b>창고의 마석</b><span>모두 영웅 등급 · 길드원마다 효과를 더해요</span></div><div class="list">${msAdd || '<div class="li"><span class="sub">마석이 없어요. 마석은 지하미궁에서만 아주 드물게 나와요 (지하미궁은 아직 열리지 않았어요).</span></div>'}</div>`
    : `<div class="sec"><b>마석</b><span>영웅 장비부터</span></div><div class="card"><div class="sub">마석 칸은 영웅 장비부터 열려요 (영웅 1 · 전설 2 · 신화부터 3칸). ${msInv.length ? `창고에 마석 ${msInv.reduce((t, id) => t + S.inv[id], 0)}개가 있어요.` : ''}</div></div>`;
  const srcSec = `<div class="sec"><b>원천물</b><span>${ns ? `${ns}칸 열림` : '신성 장비부터'}</span></div><div class="card"><div class="sub">${ns ? '이 장비에는 원천물 칸이 열려 있어요. ' : '원천물 칸은 신성 장비부터 열려요 (신성 1 · 우주 2 · 창조 3칸). '}원천물은 아직 없어요 — 강하고 특별한 몬스터가 아주 드물게 남길 예정이에요.</div></div>`;
  return `<div class="card hl"><div class="row">${gArt(g, 2)}<div class="grow"><div class="h">${gearName(g)} ${qTag(g)}</div><div class="sub">${statLine(gearStats(g))}</div><div class="sub">${f.a ? `${esc(f.a.name)}이(가) 쓰는 중` : '창고에 보관 중'} · ${slotCnt(g)}</div><div class="sub muted">${side === 'w' ? '무기라 룬의 「무기」 효과(때리는 쪽)가 붙어요.' : '무기가 아니라 룬의 「방어구」 효과(막는 쪽)가 붙어요.'}</div></div></div>${slot9Strip(g)}</div>
    ${idle ? '' : '<div class="sub red-t">원정 중인 길드원의 장비는 돌아온 뒤에 바꿀 수 있어요.</div>'}
    <div class="sec"><b>끼운 룬</b><span>${(g.runes || []).length}/${n}칸 · 빼면 창고로</span></div><div class="list">${cur || '<div class="li"><span class="sub">끼운 룬이 없어요.</span></div>'}</div>
    <div class="sec"><b>창고의 룬</b><span>마탑에서 새기고 합성해요</span></div><div class="list">${add || '<div class="li"><span class="sub">룬이 없어요. 필드 보스와 던전, 레이드에서 얻거나 마탑에서 새겨요.</span></div>'}</div>
    ${msSec}${srcSec}`;
};
PANELS.exp = () => {
  const regs = regularParties(), ids = regs.map(p => p.id);
  let tab = UI.expTab;
  if (tab !== 'raid' && tab !== 'big' && !ids.includes(tab)) tab = ids.includes(S.view) ? S.view : ids[0] || 'raid';
  UI.expTab = tab; const top = winTop(); if (top && top.id === 'exp') top.tab = tab;
  const tabTxt = p => (p.exp ? esc(whereStr(p.exp)) : p.members.length ? `대기 · ${p.members.length}명` : '비어 있음');
  const rgOut = S.parties.some(p => p.exp && p.exp.grp), openN = S.raid ? S.raid.list.filter(r => !r.done).length : 0;
  const bar = `<div class="tabs exp">${regs.map(p => `<button type="button" class="tab${tab === p.id ? ' on' : ''}" data-act="exptab" data-id="${p.id}">${esc(p.name)}<small>${tabTxt(p)}</small></button>`).join('')}<button type="button" class="tab raidt${tab === 'big' ? ' on' : ''}" data-act="exptab" data-id="big">원정대<small>${bigParty() ? tabTxt(bigParty()) : '꾸리지 않음'}</small></button>${regs.length < partyMax() ? '<button type="button" class="tab add" data-act="newparty">+ 새 파티</button>' : ''}${TEST_SCOPE ? '' : `<button type="button" class="tab raidt${tab === 'raid' ? ' on' : ''}" data-act="exptab" data-id="raid">레이드<small>${rgOut ? '나가 있음' : openN ? `${openN}개 · Lv${RAIDS[S.raid.list.find(r => !r.done).id].lv}+` : '없음'}</small></button>`}</div>`;
  if (tab === 'big') {   // 빌드 72: 원정대 — 더 멀리 가기 위한 큰 파티
    const bp = bigParty(), info = `<div class="card"><div class="h">원정대</div><div class="sub">더 멀리 가야 할 때 꾸리는 큰 파티예요. 전투원 ${BIG.fighters}명과 짐꾼 계열 ${BIG.porters}명, 모두 ${BIG.fighters + BIG.porters}명이 함께 떠나요.</div>${bp ? `<div class="sub">${bigChecks(bp).map(([t, ok]) => `<span class="${ok ? 'ok-t' : 'red-t'}">${ok ? '✓' : '✗'} ${t}</span>`).join('<br>')}</div>` : '<button type="button" class="btn gold block" data-act="newbig">원정대 꾸리기</button>'}</div>`;
    return `${bar}${info}${bp ? partyCard(bp) : ''}`;
  }
  if (tab === 'raid') {
    return `${bar}${raidGroupsBox()}<div class="sec"${rgOut ? '' : ' style="margin-top:0"'}><b>이번 달 레이드</b><span>${S.raid ? `D-${S.settleDay - today()} · 풀파티 ${RAID_MIN_PARTIES}개 이상 함께` : '없음'}</span></div>${S.raid ? S.raid.list.map(r => raidCard(r, false, true)).join('') : '<div class="card"><div class="sub">이번 달 레이드가 없어요.</div></div>'}${S.parties.length ? '' : '<div class="sub muted">파티를 먼저 만들어 주세요.</div>'}`;
  }
  const p = regs.find(x => x.id === tab);
  if (!p) return `${bar}<div class="card"><div class="sub">파티가 없어요. 「+ 새 파티」를 눌러 만들고 길드원를 넣어 주세요.</div></div>`;
  const allBtns = regs.length > 1 ? `<div class="btns"><button type="button" class="btn sm" data-act="allgo"${regs.some(x => !x.exp && x.members.length) ? '' : ' disabled'}>대기 파티 모두 출발</button><button type="button" class="btn sm" data-act="allback"${S.parties.some(x => x.exp && x.exp.mode === 'advance') ? '' : ' disabled'}>원정 파티 모두 복귀</button></div>` : '';
  const bst = boostLine() ? `<div class="sub gold-t">꺼내 둔 원정 휴대품 · ${boostLine()} — 다음에 떠나는 원정마다 하나씩 써요</div>` : '';
  return `${bar}${allBtns}${bst}${partyCard(p)}${regs.length >= partyMax() ? `<div class="sub muted">파티는 ${partyMax()}개까지${partyMax() >= PARTY_MAX[PARTY_MAX.length - 1] ? '' : ' · 길드 랭크가 오르면 더 만들 수 있어요'}.</div>` : ''}`;
};

/* 창고: 빌드 63부터 store.js (메인 창고 + 창고 1~10 · 창고 정리 · 직업별 장비 칸) */
// 상점 진열대 탭
function invStands() {
  const sold = S.sold.day === today() ? S.sold : { n: 0, g: 0 };
  const slots = S.shop.slots.slice(0, slotCount()).map((s, i) => {
    if (!s) return `<div class="card dim"><div class="row"><span class="grow sub">${i + 1}번 진열대 · 비어 있음</span><button type="button" class="btn sm" data-act="slot" data-i="${i}">물건 고르기</button></div></div>`;
    const q = stockOf(s.item), gk = isGearKey(s.item);
    const [, b, t] = gk ? s.item.split(':') : [];
    const name = gk ? gearNameOf(b, t) : ITEMS[s.item].name;
    const icon = gk ? gImg({ base: b, t: +t }, 'ico lg') : iconImg(s.item, 'ico lg');
    const base = gk ? (gearsOfKey(s.item)[0] ? gearValue(gearsOfKey(s.item)[0]) : gearValue({ base: b, t: +t, q: 0 })) : ITEMS[s.item].v;
    return `<div class="card"><div class="row">${icon}<div class="grow"><div class="h">${name}</div><div class="sub">${q ? `재고 ${q}개` : '<span class="red-t">품절 · 창고에 들어오면 다시 팔려요</span>'}</div></div><button type="button" class="btn sm" data-act="unslot" data-i="${i}">내리기</button></div>
      <div class="btns">${TIERS.map((T, k) => `<button type="button" class="btn sm${s.tier === k ? ' on' : ''}" data-act="tier" data-i="${i}" data-t="${k}">${T.name} ${fmt(Math.round(base * T.m))}G</button>`).join('')}</div></div>`;
  }).join('');
  return `<div class="sec" style="margin-top:0"><b>상점 진열대</b><span>오늘 ${sold.n}개 · ${fmt(sold.g)}G 판매</span></div>
  <div class="sub">진열한 부속품과 장비는 손님이 조금씩 사 가요. 비싸게 걸수록 천천히 팔려요.</div>${slots}`;
}
// 고른 물건의 설명과 단추
function invDetail(k, rate) {
  const I = ITEMS[k], q = S.inv[k] || 0, cat = itemCat(k), one = Math.round(I.v * rate);
  let desc = I.desc || '', extra = '', btns = '', jobl = '';
  if (cat === 'mat') {
    const from = typeof itemFrom === 'function' ? itemFrom(k) : [];
    desc = desc || (from.length ? `떨어뜨리는 몬스터: ${from.join(', ')}` : I.boss === 1 ? '우두머리(필드 보스)가 남긴다' : I.boss === 2 ? '필드의 주인이 남긴다' : I.boss === 3 ? '던전 주인이 남긴다' : I.raid ? '레이드 등수 보상' : '');
    const mats = GTIERS.filter(T => T.mats.includes(k)).map(T => T.name), wants = KINGDOM_IDS.filter(x => KINGDOMS[x].wants.includes(k)).map(x => KINGDOMS[x].name.replace(/ .*/, ''));
    extra = [mats.length ? `장비 재료 (${mats.join('·')})` : '', wants.length ? `사 가는 왕국: ${wants.join(', ')}` : '', I.med ? `약재 처방 +${I.med * MED_MUL}` : ''].filter(Boolean).join(' · ');
  } else if (cat === 'herb') {
    const where = herbFields(k);
    extra = [where.length ? `자라는 곳: ${where.join(', ')}` : '', RECIPES.filter(r => r.need[k]).map(r => ITEMS[r.out].name).length ? `조제: ${RECIPES.filter(r => r.need[k]).map(r => ITEMS[r.out].name).join(', ')}` : '', k === 'herb' ? `부상 처치 ${HERB_USE}개 +${HERB_PTS}` : ''].filter(Boolean).join(' · ');
  } else if (cat === 'sup' && I.egg) {
    desc = I.desc; extra = `${FIELDS[PETS[I.egg].field] ? FIELDS[PETS[I.egg].field].name : PETS[I.egg].where || ''}의 우두머리·던전 주인이 남겨요 · 길드에 두면 ${petHomeText(I.egg)}`;
    btns += `<button type="button" class="btn sm gold" data-act="bopen" data-id="pen">사육장에서 품기</button>`;
  } else if (cat === 'sup' && I.excl) {   // 빌드 63: 상단 전용 물건
    const X = EXCL[k], why = exclWhy(k);
    desc = I.desc; extra = `<span class="gold-t">${EXCL_SHOP[X.shop]} 전용</span> · ${exclEffText(k)}${X.bst && S.boost && S.boost[k] ? ` · 꺼내 둔 것 원정 ${S.boost[k]}번` : ''}`;
    btns += `<button type="button" class="btn sm gold" data-act="useexcl" data-it="${k}"${why ? ' disabled' : ''}>${X.bst ? '꺼내 두기 (다음 원정부터)' : '쓰기'}</button>`;
  } else if (cat === 'sup' && I.use) {
    desc = I.desc; extra = `${stoneFromText(k)} · 길드원 창의 특성에서 써요`;
  } else if (cat === 'sup') {
    desc = I.heal ? `HP ${Math.round(potionHeal(k))} 회복 (기본 ${I.heal}) · 다친 동료에게 저절로 써요` : I.mana ? `MP ${I.mana} 회복 · 마나가 바닥난 시전자에게 저절로 써요` : `${cureName(I.cure)} 치료 · ${I.desc || ''}`;
    const r = RECIPES.find(x => x.out === k);
    extra = r ? `연금술 공방 조제: ${Object.entries(r.need).map(([m, n]) => `${ITEMS[m].name} ${n}`).join(' · ')} · ${r.fee}G${S.bld.alchemy < r.lv ? ` (공방 ${r.lv}단계)` : ''}` : '';
    if (I.buy) btns += `<button type="button" class="btn sm gold" data-act="buy" data-it="${k}" data-q="1"${S.gold < buyPrice(k) ? ' disabled' : ''}>사기 ${buyPrice(k)}G</button><button type="button" class="btn sm gold" data-act="buy" data-it="${k}" data-q="5"${S.gold < buyPrice(k) * 5 ? ' disabled' : ''}>5개 ${buyPrice(k) * 5}G</button>`;
    if (r) btns += `<button type="button" class="btn sm" data-act="bopen" data-id="alchemy">공방에서 만들기</button>`;
  } else if (cat === 'book' && I.btier != null) {
    desc = I.desc; extra = `나오는 곳: ${TIER_BOOK_SRC[I.btier]}`;
  } else if (cat === 'book') {
    const s = SKILLS[I.book];   // 빌드 68: 계열 · 직업(몇 차)을 이름 바로 아래 한 줄로 (data-skjob68.js)
    jobl = skJobLine(I.book);
    desc = `${s.desc} · ${costStr(s)}<br>${skillSpecLine(I.book)}`; extra = `${skWhoTxt(I.book)}<br>${bookFromText(I.book)} · 길드원 창 → 스킬에서 배워요 (수업료 ${learnFee(s)}G)`;
  } else if (cat === 'rune' && I.maseok) { desc = I.desc; extra = `${msEffTxt(I.maseok)} · 영웅 이상 장비의 마석 칸(영웅 1 · 전설 2 · 신화부터 3칸)에 끼워요 — 마탑 「장비 칸」 · 길드원 창 장비 탭 · 지하미궁에서만 아주 드물게 나와요`; }   // 빌드 69 마석
  else if (cat === 'rune') extra = `${runeBoth(k)} · 마탑에서 장비에 새기고, 같은 단계 룬 ${RUNE_FUSE.n}개를 합성해 한 단계 위로${I.rune[1] >= RUNE_TOP ? ' (최상급)' : ''}`;   // 빌드 64 룬 개편: 무기 · 방어구 두 효과
  else if (cat === 'food' && I.dish) { const F = FOODS[I.dish]; desc = `${F.desc} · ${foodFxText(F.fx)}`; extra = `파티 창에서 파티 도시락으로 골라요 · 주방 ${F.lv}단계: ${needStr(F.need)}`; if (S.bld.kitchen) btns += `<button type="button" class="btn sm" data-act="bopen" data-id="kitchen">주방에서 만들기</button>`; }
  else if (cat === 'food') { const uses = FOOD_IDS.filter(id => FOODS[id].need[k]).map(id => FOODS[id].name); extra = uses.length ? `들어가는 요리: ${uses.join(', ')}` : ''; if (KITCHEN_BUY[k] && S.bld.kitchen) btns += `<button type="button" class="btn sm gold" data-act="fbuy" data-k="${k}" data-n="5"${S.gold < KITCHEN_BUY[k] * 5 ? ' disabled' : ''}>주방에서 5개 ${KITCHEN_BUY[k] * 5}G</button>`; }
  if (I.trade) extra = `${KINGDOMS[I.trade].name} 특산물(교역품) · 그 나라에서 ${g$(tradeBuyPrice(I.trade, k))}에 산다${extra ? ' · ' + extra : ''}`;
  if (q > 0) btns += `<button type="button" class="btn sm" data-act="sell" data-it="${k}" data-q="1">협회에 팔기 ${one}G</button>${q > 1 ? `<button type="button" class="btn sm" data-act="sell" data-it="${k}" data-q="${q}">모두 ${fmt(one * q)}G</button>` : ''}`;
  if (cat === 'mat' || cat === 'herb') { const AS = S.autoSell || {}, on = AS[k] != null; btns += `<button type="button" class="btn sm${on ? ' on' : ''}" data-act="autosell" data-it="${k}">자동 판매 ${on ? '켬' : '끔'}</button>${on ? `<span class="step"><button type="button" class="btn sm" data-act="autokeep" data-it="${k}" data-d="-10">−</button><span>${AS[k]}개 남김</span><button type="button" class="btn sm" data-act="autokeep" data-it="${k}" data-d="10">+</button></span>` : ''}`; }
  return `<div class="card hl idet"><div class="row">${iArt(k, 2)}<div class="grow stack"><span>${I.name} ${gradeTag(itemGrade(k))} <b class="num">×${q}</b> <span class="muted">· 무게 ${I.w} · 기준가 ${I.v}G</span></span>${jobl}${desc ? `<span class="sub">${desc}</span>` : ''}${extra ? `<span class="sub muted">${extra}</span>` : ''}</div></div>${I.btier != null ? tierBookBox(k) : ''}${btns ? `<div class="btns">${btns}</div>` : ''}</div>`;
}

/* 의뢰 */
PANELS.req = () => `
  <div class="sec"><b>모험가 협회 의뢰</b><span>날마다 06:00에 새 의뢰</span></div>
  ${typeof rumorBox === 'function' ? rumorBox() : ''}
  <div class="card"><div class="sub">협회 의뢰로 전달하면 길드 명성이 그냥 팔 때의 2배예요. 그 부속품을 얻어 온 길드원들은 개인 명성을 얻어요(부속품 등급이 높을수록 많이, 의뢰가 판매보다 많이).</div></div>
  <div class="card${autoReqOn() ? ' hl' : ''}"><div class="row"><div class="grow stack"><span>의뢰품 자동 전달 <span class="tag ${autoReqOn() ? 'ok-t' : 'muted'}">${autoReqOn() ? '켬' : '끔'}</span></span><span class="sub">창고에 의뢰품이 다 있으면 파티가 돌아올 때와 날이 바뀔 때 저절로 전달해요. 장비 의뢰는 일반·고급의 강화 안 한 것만 내주고, 좋은 장비뿐이면 직접 전달해야 해요.</span></div><button type="button" class="btn sm${autoReqOn() ? ' on' : ''}" data-act="autoreq">${autoReqOn() ? '끄기' : '켜기'}</button></div></div>
  ${S.reqs.map(r => { const have = reqHave(r), ok = have >= r.qty, dd = r.due - today();
    const icon = r.gear ? gImg({ base: r.gear.split(':')[0], t: +r.gear.split(':')[1] }, 'ico lg') : iconImg(r.item, 'ico lg');
    return `<div class="card${ok ? ' hl' : ''}${r.special ? ' special' : ''}">
    <div class="row"><div class="grow"><div class="h">${esc(r.client)}${r.special ? ' <span class="tag gold-t">특별</span>' : ''}</div><div class="sub">기한 <span class="${dd <= 1 ? 'red-t' : ''}">D-${dd}</span></div></div><div class="sub num"><span class="gold-t">${fmt(r.reward)}G</span> · <span class="fame-t">명성 +${r.fame}</span></div></div>
    <div class="row">${icon}<span class="grow">${reqName(r)} ${r.qty}개${r.gear ? ' <span class="muted">(품질 상관없음)</span>' : ''} <span class="sub ${ok ? 'ok-t' : 'muted'}">보유 ${have}</span></span><button type="button" class="btn sm gold" data-act="fulfill" data-id="${r.id}"${ok ? '' : ' disabled'}>전달하기</button></div>
  </div>`; }).join('') || '<div class="card"><div class="sub">지금은 의뢰가 없어요.</div></div>'}
  <div class="sub muted">의뢰를 끝내면 협회에 파는 것보다 많이 받고 명성도 올라요. 대장간을 지으면 장비 주문도 들어오고, 후원을 늘리면 특별 의뢰가 와요.</div>`;

/* ───────── 그리기 ───────── */
function renderPanel(force) {
  if (!S) return;
  const top = winTop();
  if (!top) return;
  if (UI.hold && !force) return;
  const html = (PANELS[top.id] || (() => ''))(top), key = top.id + ':' + (top.b || '') + ':' + (top.aid || '') + ':' + (top.tab || '') + ':' + UI.stack.length;
  if (force || html !== UI.html) {
    // 같은 창을 다시 그릴 때는 펼쳐 둔 목록을 그대로 둔다
    const box = $('panel-in'), open = key === UI.winKey ? [...box.querySelectorAll('details')].map(d => d.open) : [];
    if (!(key === UI.winKey && !force && patchParts(box, html))) { box.innerHTML = html; UI.parts = Object.fromEntries([...box.children].filter(e => e.dataset.part).map(e => [e.dataset.part, e.outerHTML])); }
    UI.html = html; UI.winKey = key;
    box.querySelectorAll('details').forEach((d, i) => { if (open[i]) d.open = true; });
    if (top.id === 'advd') $('win-title').textContent = winTitle(top);
  }
  live();
}
// 조각(data-part)으로 나뉜 창은 바뀐 조각만 갈아 끼운다 (애니메이션 캔버스·가로 스크롤을 지킨다). 못 하면 false
function patchParts(box, html) {
  const olds = [...box.children].filter(e => e.dataset.part);
  if (!olds.length || olds.length !== box.children.length) return false;
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  const news = [...tpl.content.children].filter(e => e.dataset.part);
  if (news.length !== tpl.content.children.length || news.length !== olds.length || news.some((e, i) => e.dataset.part !== olds[i].dataset.part)) return false;
  // 살아 있는 조각은 그 사이 바뀌었을 수 있으니(캔버스 크기 등) 지난번 글자와 견준다
  const was = UI.parts || {}, now = {};
  news.forEach((e, i) => { const h = e.outerHTML; now[e.dataset.part] = h; if (h !== was[e.dataset.part]) olds[i].replaceWith(e); });
  UI.parts = now;
  return true;
}
function live() { liveIn($('panel-in')); if (UI.modal) liveIn($('m-body')); }
function liveIn(box) {
  if (!box) return;
  const D = {};
  const dOf = a => D[a.id] || (D[a.id] = derive(a));
  box.querySelectorAll('[data-hp]').forEach(el => { const a = advById(+el.dataset.hp); if (!a) return; const mx = dOf(a).maxHp; el.style.width = pct(a.hp, mx) + '%'; el.classList.toggle('low', a.hp < mx * 0.35); });
  box.querySelectorAll('[data-mp]').forEach(el => { const a = advById(+el.dataset.mp); if (a) el.style.width = pct(a.mp, dOf(a).maxMp) + '%'; });
  box.querySelectorAll('[data-pst]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.pst); if (p) el.textContent = expStatus(p); });
  box.querySelectorAll('[data-pwhere]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.pwhere); if (p && p.exp) el.textContent = whereStr(p.exp); });
  box.querySelectorAll('[data-prog]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.prog); if (p && p.exp) { const e = p.exp, k = e.stage - 1 + e.pos / STAGE_LEN; el.style.width = (e.area === 'dungeon' ? pct(k, DUNGEON_FLOORS) : pct(k, fstages(FIELDS[e.field]))) + '%'; } });
  box.querySelectorAll('[data-fat]').forEach(el => { const a = advById(+el.dataset.fat); if (a) { el.style.width = Math.round(a.fat || 0) + '%'; el.classList.toggle('low', (a.fat || 0) >= 85); } });
  box.querySelectorAll('[data-fatn]').forEach(el => { const a = advById(+el.dataset.fatn); if (a) el.textContent = Math.round(a.fat || 0); });
  box.querySelectorAll('[data-slp]').forEach(el => { const a = advById(+el.dataset.slp); if (a) { el.style.width = Math.round(a.sleep || 0) + '%'; el.classList.toggle('low', (a.sleep || 0) >= SLEEP.block); } });
  box.querySelectorAll('[data-slpn]').forEach(el => { const a = advById(+el.dataset.slpn); if (a) el.textContent = Math.round(a.sleep || 0); });
  box.querySelectorAll('[data-inj]').forEach(el => { const a = advById(+el.dataset.inj); if (a && a.inj) el.style.width = pct(a.inj.done, a.inj.need) + '%'; });
  box.querySelectorAll('[data-injn]').forEach(el => { const a = advById(+el.dataset.injn); if (a && a.inj) el.textContent = Math.floor(a.inj.done); });
  box.querySelectorAll('[data-load]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.load); if (p) el.textContent = `${usedOf(p)}/${capOf(p)}`; });
  box.querySelectorAll('[data-kills]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.kills); if (p && p.exp) el.textContent = p.exp.kills; });
  box.querySelectorAll('[data-sup]').forEach(el => { const p = S.parties.find(x => x.id === +el.dataset.sup); if (p && p.exp) el.textContent = `물약 ${wOf(p.exp.sup)}개 남음${p.exp.gbag.length ? ` · 장비 ${p.exp.gbag.length}` : ''}`; });
}

/* ───────── 누르기 ───────── */
const findP = id => S.parties.find(p => p.id === +id);
const ACT = {
  build: d => say(upgrade(d.id)),
  sponsor: d => say(sponsor(d.id)),
  smithT: d => { UI.smithT = +d.i; },
  smithTab: d => { UI.smithTab = d.t; const top = winTop(); if (top) top.tab = d.t; renderPanel(true); },
  reapp: d => { const r = gearAnyById(+d.id); if (!r) return; const g = r.g; confirmBox('옵션 재감정', `「${gearName(g)}」의 보너스 옵션(${statLine(g.bonus || {}) || '없음'})을 다시 뽑을까요? ${fmt(REAPPRAISE.fee(g.t))}G${ITEMS['crest_' + g.t] ? `와 ${ITEMS['crest_' + g.t].name} ${REAPPRAISE.crest}개` : ''}가 들고, 더 나빠질 수도 있어요.`, '재감정', () => { say(reappraise(+d.id)); renderPanel(true); saveGame(); }, false); },
  buyammo: d => { const r = buyAmmo(d.b, +d.t, +d.lv || 0); say(r || `${+d.lv ? gearName({ base: d.b, t: +d.t, lv: +d.lv }) : gearNameOf(d.b, d.t)}을(를) 샀어요`); },
  smithQ: d => { UI.smithQ = +d.q; },
  kingsell: d => say(kingSell(d.it)),
  raidopen: d => openWin('raid', { r: d.id }),
  runewin: d => openWin('rune', { gid: +d.g }),
  runein: d => say(runeIn(+d.g, d.it)),
  runeout: d => say(runeOut(+d.g, +d.i)),
  msin: d => say(msIn(+d.g, d.it)),     // 빌드 69 마석
  msout: d => say(msOut(+d.g, +d.i)),
  carve: d => { const r = runeCarve(+d.t); say(r && ITEMS[r] ? `${ITEMS[r].name}을(를) 새겼어요` : r); },
  craft: d => say(craft(+d.i) || '물약을 만들었어요'),
  research: d => say(startResearch(d.id)),
  hire: d => say(hire(+d.id) || '영입했어요'),
  advopen: d => openAdv(+d.id),
  view: d => { S.view = +d.id; renderChips(); },
  sub: d => openWin(d.id),
  bopen: d => { if (d.p) UI.stableP = +d.p; openWin('b', { b: d.id }); if (BLD_FLOOR[d.id]) hqGo(BLD_FLOOR[d.id], true); },
  member: d => toggleMember(+d.id, +d.a),
  mapopen: d => { UI.mapP = +d.id; openWin('map'); },
  desttab: d => { UI.destTab = d.t; renderPanel(true); },
  sup: d => setSup(+d.id, d.it, +d.d),
  dest: d => { const p = findP(d.id); if (p) p.dest = d.f; },
  go: d => { const p = findP(d.id); if (!p) return; const m = startExp(p, partyDest(p)); if (m) say(m); else { S.view = p.id; renderChips(); say(`${p.name} 출발!`); } },
  // 빌드 69: 레이드는 파티 넷 이상을 골라 함께 (qol.js raidLaunch)
  raidsel: d => { const L = raidSelOf(d.r), id = +d.id, i = L.indexOf(id); if (i >= 0) L.splice(i, 1); else { const p = findP(id), why = p && raidPartyWhy(p, d.r); if (!p) return; if (why) { say(`${p.name}: ${why}`); return; } if (L.length >= RAID_MAX_PARTIES) { say(`한 번에 ${RAID_MAX_PARTIES}개 파티까지예요.`); return; } L.push(id); } renderPanel(true); },
  raidall: d => { UI.raidSel = UI.raidSel || {}; UI.raidSel[d.r] = regularParties().filter(p => !raidPartyWhy(p, d.r)).slice(0, RAID_MAX_PARTIES).map(p => p.id); renderPanel(true); },
  raidgo: d => { UI.raidLast = null; const m = raidLaunch(d.r); if (UI.raidLast) { renderChips(); say(`레이드 원정대 출발!${m ? ` (${m})` : ''} 작은 원정 창을 옆으로 밀면 레이드 원정대 창이 나와요.`); } else if (m) say(m); renderPanel(true); },
  raidback: d => { const ps = raidGroup(d.g); ps.forEach(p => recall(p, 'order')); if (ps.length) say(`레이드 원정대 ${ps.length}개 파티에 복귀 명령을 내렸어요.`); renderPanel(true); },
  recall: d => { const p = findP(d.id); if (p) recall(p, 'order'); },
  gate: d => { const p = findP(d.id); if (p) { gateChoice(p, d.c); S.view = p.id; } },
  wagon: d => say(buyWagon(+d.id, d.w, +d.s || 1)),
  camp: d => { const p = findP(d.id); if (p) p.campNight = p.campNight === false; },
  dmode: d => { const p = findP(d.id); if (p) p.dmode = { ask: 'enter', enter: 'skip', skip: 'ask' }[p.dmode || 'ask']; },
  rankup: () => say(rankUp()),
  treat: d => say(treat(+d.id, d.k)),
  post: d => say(postHealer(+d.id, d.on === '1')),
  autotreat: () => { S.autoTreat = !S.autoTreat; },
  start: d => { const p = findP(d.id); if (p) p.start = +d.s; },
  auto: d => { const p = findP(d.id); if (p) p.auto = !p.auto; },
  safe: d => { const p = findP(d.id); if (p) p.safe = !p.safe; },
  repeat: d => { const p = findP(d.id); if (p) p.repeat = !p.repeat; },
  newparty: () => { const r = createParty(); if (typeof r === 'string') say(r); else if (r && r.id) UI.expTab = r.id; else { const last = S.parties[S.parties.length - 1]; if (last) UI.expTab = last.id; } },
  newbig: () => { bigCreate(); UI.expTab = 'big'; const top = winTop(); if (top) top.tab = 'big'; },
  exptab: d => { UI.expTab = d.id === 'raid' || d.id === 'big' ? d.id : +d.id; const top = winTop(); if (top) top.tab = UI.expTab; renderPanel(true); $('panel') && ($('panel').scrollTop = 0); },
  delparty: d => { const p = findP(d.id); if (p) confirmBox('파티 삭제', `${p.name}을(를) 지울까요? 길드원는 길드에 남아요.`, '삭제', () => { deleteParty(p.id); renderPanel(true); renderChips(); }, true); },
  sell: d => sellGuild(d.it, +d.q),
  advcat: d => { UI.advCat = d.id; const top = winTop(); if (top) top.tab = d.id; renderPanel(true); $('panel') && ($('panel').scrollTop = 0); },
  advguest: () => { UI.advCat = 'guest'; openWin('adv'); },
  invtab: d => { UI.invTab = d.id; UI.invSel = null; UI.whPick = []; const top = winTop(); if (top) top.tab = d.id; renderPanel(true); },
  ausfx: () => { auSet('sfx', !AU.sfx); renderPanel(true); },
  aubgm: () => { auSet('bgm', !AU.bgm); renderPanel(true); },
  auvol: d => { auSet('vol', Math.max(0, Math.min(1, Math.round((AU.vol + (+d.d)) * 10) / 10))); sfx('coin'); renderPanel(true); },
  autosell: d => { S.autoSell = S.autoSell || {}; if (S.autoSell[d.it] != null) delete S.autoSell[d.it]; else S.autoSell[d.it] = 0; changed(); renderPanel(true); },
  autokeep: d => { S.autoSell = S.autoSell || {}; S.autoSell[d.it] = Math.max(0, (S.autoSell[d.it] || 0) + (+d.d)); changed(); renderPanel(true); },
  autobuy: d => { const p = findP(d.id); if (p) { p.autoBuy = !p.autoBuy; renderPanel(true); } },
  hatch: d => say(hatch(d.k)),
  feed: d => say(feed(+d.id, d.it)),
  release: d => { const pt = petById(+d.id); if (pt) confirmBox('놓아주기', `${pt.name}을(를) 들판에 놓아줄까요? 되돌릴 수 없어요.`, '놓아주기', () => { say(releasePet(+d.id)); renderPanel(true); }, true); },
  setpet: d => { const m = setPartyPet(+d.id, +d.pet); if (m) say(m); renderPanel(true); },
  unpet: d => { setPartyPet(+d.id, 0); renderPanel(true); },
  invsel: d => { UI.invSel = d.id; renderPanel(true); },
  sellgear: d => sellGear(+d.id),
  buy: d => say(buy(d.it, +d.q)),
  slot: d => pickForSlot(+d.i),
  unslot: d => setSlot(+d.i, null),
  tier: d => { const s = S.shop.slots[+d.i]; if (s) { s.tier = +d.t; changed(); } },
  fulfill: d => say(fulfill(+d.id)),
  autoreq: () => { S.autoReq = !autoReqOn(); if (S.autoReq) { const n = autoFulfill(); if (n) say(`의뢰 ${n}개를 바로 전달했어요.`); } },
  export: () => openExport(),
  import: () => openImport(),
  slotsave: d => { const i = +d.i; if (slotInfo(i)) confirmBox('슬롯 덮어쓰기', `슬롯 ${i}의 저장을 지금 진행 상황으로 바꿀까요?`, '저장', () => { say(slotSave(i) || `슬롯 ${i}에 저장했어요`); renderPanel(true); }, false); else say(slotSave(i) || `슬롯 ${i}에 저장했어요`); },
  slotload: d => { const i = +d.i, o = slotInfo(i); if (!o) return; confirmBox('슬롯 불러오기', `지금 진행 상황을 슬롯 ${i}(${o.sum})으로 바꿀까요? 되돌릴 수 없어요.`, '불러오기', () => { const r = slotLoad(i); if (r) say(r); renderPanel(true); renderChips(); updateHud(); }, true); },
  slotclear: d => { const i = +d.i; confirmBox('슬롯 비우기', `슬롯 ${i}을(를) 비울까요?`, '비우기', () => { slotClear(i); renderPanel(true); }, true); },
  spdopt: d => { const n = +d.n; S.spdOn = S.spdOn || {}; S.spdOn[n] = S.spdOn[n] ? 0 : 1; if (!speedList().includes(S.speed)) S.speed = 5; renderSpeed(); saveGame(); },
  update: () => checkUpdate(true),
  reset: () => confirmBox('처음부터 다시', '저장된 진행 상황이 모두 지워져요. 되돌릴 수 없어요.', '모두 지우기', () => { closeWins(); resetGame(); showTitle(); }, true)
};
function pickForSlot(i) {
  const used = S.shop.slots.filter(Boolean).map(s => s.item);
  const parts = Object.keys(S.inv).filter(k => !ITEMS[k].potion && !ITEMS[k].book && ITEMS[k].btier == null && S.inv[k] > 0 && !used.includes(k));
  const gks = [...new Set(S.gear.map(g => `g:${g.base}:${g.t}`))].filter(k => !used.includes(k));
  if (!parts.length && !gks.length) { say('진열할 물건이 없어요'); return; }
  const rows = parts.map(k => `<button type="button" class="pick" data-slotpick="${k}">${iconImg(k)}<span class="grow">${ITEMS[k].name} <span class="muted">×${S.inv[k]}</span></span><span class="sub">정가 ${Math.round(ITEMS[k].v * TIERS[1].m)}G</span></button>`)
    .concat(gks.map(k => { const [, b, t] = k.split(':'), g = gearsOfKey(k)[0]; return `<button type="button" class="pick" data-slotpick="${k}">${gImg(g)}<span class="grow">${gearName(g)} <span class="muted">×${gearsOfKey(k).length}</span></span><span class="sub">정가 ${fmt(Math.round(gearValue(g) * TIERS[1].m))}G</span></button>`; })).join('');
  openModal(`${i + 1}번 진열대`, `<div class="list">${rows}</div>`, [{ label: '닫기' }]);
  $('m-body').onclick = e => { const b = e.target.closest('[data-slotpick]'); if (!b) return; setSlot(i, b.dataset.slotpick, 1); $('m-body').onclick = null; closeModal(); renderPanel(true); };
}

const ACT_SFX = { sell: 'coin', sellgear: 'coin', buy: 'buy', bmbuy: 'buy', arbuy: 'buy', kingbuy: 'buy', merbuy: 'buy', kingsell: 'coin', craft: 'pot', smith: 'forge', buyammo: 'buy', enhance: 'forge', build: 'forge', hatch: 'buff', feed: 'pot', go: 'open', wavego: 'warn', retire: 'win', train: 'buff', learn: 'buff', promo: 'win', stone: 'buff', fulfill: 'coin', dest: 'ui', desttab: 'ui', invtab: 'ui', dextab: 'ui' };
function bindUI() {
  $('panel-in').addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-mact]');
    if (!b || b.disabled || !S) return;
    if (b.dataset.mact) { const top = winTop(); if (top && top.id === 'advd') advAct(top.aid, b); sfx(ACT_SFX[b.dataset.mact] || 'ui'); }
    else { ACT[b.dataset.act](b.dataset); sfx(ACT_SFX[b.dataset.act] || 'ui'); }
    achvTick();
    renderPanel(true); renderChips(); updateHud(); renderFloors(); saveGame();
  });
  $('menu').addEventListener('click', e => {   // 빌드 63: 메뉴 하나 → 메뉴판
    if (!S) return;
    if (e.target.closest('#menu-btn')) { menuBoard(); return; }
    const sub = e.target.closest('[data-sub]'); if (sub) { menuBoard(false); menuSub(sub.dataset.sub); return; }
    const b = e.target.closest('[data-open]'); if (b) { menuBoard(false); menuGo(b.dataset.open); }
  });
  document.addEventListener('pointerdown', e => { if (!$('menu-board').hidden && !e.target.closest('#menu')) menuBoard(false); }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('menu-board').hidden) { e.stopPropagation(); menuBoard(false); } }, true);
  $('win-back').addEventListener('click', backWin);
  $('win-x').addEventListener('click', closeWins);
  $('zonebar').addEventListener('click', e => { const b = e.target.closest('[data-zone]'); if (b && S) { sfx('open'); hqZone(b.dataset.zone); renderFloors(); } });   // 빌드 72: 구역 단추
  // 장소 판: 화살표 → 옆 장소, 가운데 이름 판 → 그 시설 창
  $('placebar').addEventListener('click', e => {
    if (!S) return;
    const b = e.target.closest('[data-go]');
    if (b && !b.disabled) { hqGo(b.dataset.go); renderFloors(); return; }
    const w = e.target.closest('[data-pwin]');
    if (w && FLOOR_INFO[w.dataset.pwin]) hqOpen({ win: FLOOR_INFO[w.dataset.pwin].win });
  });
  // 작은 창: 누르면 전투 창 · 빌드 69: 레이드 원정대가 나가 있으면 옆으로 밀어 레이드 원정대 창 (점을 눌러도)
  const pip = $('pip'); let pd = null;
  const pipReset = () => { pd = null; pip.style.transform = ''; pip.classList.remove('drag'); };
  pip.addEventListener('pointerdown', ev => { if (ev.target.closest('.pdot') || (ev.pointerType === 'mouse' && ev.button !== 0)) return; pd = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, drag: false }; });
  pip.addEventListener('pointermove', ev => {
    if (!pd || ev.pointerId !== pd.id) return;
    const dx = ev.clientX - pd.x, dy = ev.clientY - pd.y;
    if (!pd.drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2 && S && raidPipGroup().length) { pd.drag = true; try { pip.setPointerCapture(ev.pointerId); } catch (_) {} pip.classList.add('drag'); }
    if (pd.drag) pip.style.transform = `translateX(${Math.round(Math.max(-48, Math.min(48, dx * 0.5)))}px)`;
  });
  pip.addEventListener('pointerup', ev => { if (!pd || ev.pointerId !== pd.id) return; const dx = ev.clientX - pd.x, was = pd.drag; pipReset(); if (!was) return; RP.swiped = performance.now(); if (dx < -36) setPipPage(1, -1); else if (dx > 36) setPipPage(0, 1); });
  pip.addEventListener('pointercancel', pipReset);
  pip.addEventListener('click', ev => {
    if (!S) return;
    const dot = ev.target.closest('.pdot');
    if (dot) { ev.stopPropagation(); const pg = +dot.dataset.pg; setPipPage(pg, pg ? -1 : 1); return; }
    if (performance.now() - RP.swiped < 450) return;   // 밀어 넘긴 손가락은 누르기가 아니다
    if (pipRaidOn()) { const i = raidPipHit(ev), ps = raidPipGroup(); if (i >= 0 && ps[i]) { S.view = ps[i].id; renderChips(); } }
    openBattle();
  });
  pip.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && S) { e.preventDefault(); openBattle(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && S && raidPipGroup().length) { e.preventDefault(); const pg = e.key === 'ArrowRight' ? 1 : 0; setPipPage(pg, pg ? -1 : 1); }
  });
  // 전투 창: 뒤로·닫기, 복귀·던전 입구 단추
  $('bw-back').addEventListener('click', backWin);
  $('bw-x').addEventListener('click', backWin);
  $('bw-close').addEventListener('click', backWin);
  // 빌드 66 (사용자 「여기서 길드원를 눌러도 정보가 안 나오잖아」): 전투 창 그림에서 길드원를 누르면 그 길드원 창
  $('bcv').addEventListener('click', e => {
    if (!S || !V.hitA) return;
    const r = $('bcv').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * AW, y = BW_Y + (e.clientY - r.top) / r.height * BW_H;
    let best = null, bd = 1e9;
    for (const [id, ax, ay, ru] of V.hitA) {
      if (x < ax - 14 || x > ax + 14 || y < ay - 38 + ru || y > ay + 6) continue;
      const d = Math.abs(x - ax) + Math.abs(y - (ay - 15 + ru / 2)); if (d < bd) { bd = d; best = id; }
    }
    if (best != null && advById(best)) { sfx('open'); openAdv(best); }
  });
  $('bw-stats').addEventListener('click', () => { V.bstats = !V.bstats; $('bw-stats').classList.toggle('on', V.bstats); $('bw-stats').textContent = V.bstats ? '기록' : '통계'; renderBattle(); });
  $('bwin').addEventListener('click', e => {
    const v = e.target.closest('[data-view]');
    if (v && S) { S.view = +v.dataset.view; V.bdrawn = 0; V.bparty = -1; $('bw-log').textContent = ''; renderChips(); renderBattle(); return; }
    const b = e.target.closest('[data-act]');
    if (!b || b.disabled || !S) return;
    ACT[b.dataset.act](b.dataset);
    renderBattle(); renderChips(); updateHud(); saveGame();
  });
  // 본부 화면: 누르면 그 자리의 것, 옆으로 밀면 장소 이동 (왼쪽으로 밀면 오른쪽 장소)
  const hq = $('hq');
  let p0 = null;
  hq.addEventListener('pointerdown', e => { p0 = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  hq.addEventListener('pointerup', e => {
    if (!p0 || !S) return;
    const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
    p0 = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) { hqStep(dx < 0 ? 1 : -1); renderFloors(); return; }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) hqOpen(hqHit(e.clientX, e.clientY));
  });
  hq.addEventListener('pointercancel', () => { p0 = null; });
  const panel = $('panel');
  panel.addEventListener('pointerdown', () => { UI.hold = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => panel.addEventListener(t, () => setTimeout(() => { UI.hold = false; }, 180)));
  $('pchips').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; S.view = +b.dataset.view; renderChips(); { const vp = viewParty(); if (RP.page === 1 && !(vp && vp.exp && vp.exp.grp)) setPipPage(0, 1); } const top = winTop(); if (top && top.id === 'exp') renderPanel(true); });   // 빌드 69: 레이드 원정대가 아닌 파티를 고르면 원정대 창으로
  const mb = $('m-box');
  mb.addEventListener('pointerdown', () => { UI.mhold = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => mb.addEventListener(t, () => setTimeout(() => { UI.mhold = false; }, 180)));
  $('modal').addEventListener('click', e => { if (e.target === $('modal') && $('m-btns').children.length === 1) closeModal(); });
  document.addEventListener('keydown', e => {
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && S && !UI.modal && !winTop() && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) { hqStep(e.key === 'ArrowRight' ? 1 : -1); renderFloors(); return; }   // PC: 화살표 키로 장소 넘기기
    if (e.key !== 'Escape') return; if (UI.modal) { if ($('m-btns').children.length === 1) closeModal(); } else if (winTop()) backWin();
  });
  $('speed').addEventListener('click', () => { if (!S) return; const L = speedList(), i = L.indexOf(S.speed); setSpeed(L[(i + 1) % L.length]); });
  $('t-import').addEventListener('click', () => openImport(() => { $('title-scr').hidden = true; cancelAnimationFrame(titleRaf); startGame(); }));
  $('t-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('t-name').value.trim()) { $('t-err').hidden = false; $('t-name').focus(); return; }   // 빌드 72: 신청서에 길드 이름을 적어야 한다
    newGame($('t-name').value);
    $('title-scr').hidden = true;
    cancelAnimationFrame(titleRaf);
    saveGame();
    startGame();
  });
}

/* ───────── 펫: 사육장 창과 파티 칸 ───────── */
const petIcon = pet => `<img class="peti" src="${monIconURL(petLook(pet))}" alt="">`;
const PETQ_URL = {};
function petQURL(pet) {   // 빌드 65: 펫 레어도 칸에 넣을 20×20 그림 (새끼 모습)
  const k = pet.kind; if (PETQ_URL[k]) return PETQ_URL[k];
  const id = petLook({ kind: k, stage: 0 }), s = PXU[id] ? pxuSprite(id, 'idle', 0) : pxMonSprite(PXM[id] || PXG[id] ? id : 'rat', 0), [c, x] = mkCanvas(20, 20);
  const z = Math.min(1, 20 / s.w, 20 / s.h); x.imageSmoothingEnabled = false;
  x.drawImage(s.cv, Math.round((20 - s.w * z) / 2), Math.round(20 - s.h * z - (s.h * z < 19 ? 1 : 0)), Math.round(s.w * z), Math.round(s.h * z));
  return (PETQ_URL[k] = keepCv(c));
}
const petQCell = pet => { const q = pet.q || 0; return `<span class="cell rq${q}" style="width:60px;height:60px;flex:none">${rqArt(petQURL(pet), q, 2)}</span>`; };
const petQName = pet => { const q = pet.q || 0; return `<b style="color:${QUALITY[q].c}">${QUALITY[q].name}</b>`; };
function petCard(pet, inParty) {
  const K = PETS[pet.kind], party = S.parties.find(x => x.pet === pet.id), need = petNeed(pet.lv), fedToday = pet.fed === today();
  const feeds = K.likes.map(it => `<button type="button" class="btn sm" data-act="feed" data-id="${pet.id}" data-it="${it}"${fedToday || !(S.inv[it] || 0) ? ' disabled' : ''}>${ITEMS[it].name} <span class="muted">${S.inv[it] || 0}</span></button>`).join('');
  return `<div class="card petc"><div class="row">${petQCell(pet)}<div class="grow stack"><span>${petQName(pet)} ${esc(pet.name)} <span class="muted">· ${pet.stage ? K.evo : K.name} Lv${pet.lv}/${PET_MAX_LV}${pet.lv >= PET_MAX_LV ? ' (최고)' : ''}</span>${pet.trait ? ` <span class="tag gold-t" title="${PET_TRAITS[pet.trait].desc}">${PET_TRAITS[pet.trait].name}</span>` : ''}</span><span class="sub">${PET_ACT_NAME[K.act]} · ${K.desc}${pet.stage ? '' : ` · Lv${PET_EVO_LV}에 ${K.evo}(으)로 진화`}</span><span class="sub muted">${party ? `${esc(party.name)}과 함께${party.exp ? ' 원정 중' : ''}` : `길드에서 ${petHomeText(pet.kind, pet)}`} · 처치 ${fmt(pet.kills || 0)}</span></div></div>
    <div class="row sub"><span style="width:4em">경험치</span><div class="bar grow"><i style="width:${pet.lv >= PET_MAX_LV ? 100 : Math.round(pet.exp / need * 100)}%"></i></div><span class="num">${pet.lv >= PET_MAX_LV ? '—' : `${fmt(pet.exp)}/${fmt(need)}`}</span></div>
    <div class="row sub"><span style="width:4em">호감도</span><div class="bar grow aff"><i style="width:${Math.round((pet.aff || 0) / PET_AFF_MAX * 100)}%"></i></div><span class="num">${pet.aff || 0}/${PET_AFF_MAX}${pet.trait ? '' : ' · 가득 차면 특성'}</span></div>
    <div class="row wrap"><span class="sub muted">먹이 · 펫 레벨은 먹이로만:</span>${feeds}${party && party.exp ? '' : `<button type="button" class="btn sm" data-act="release" data-id="${pet.id}">놓아주기</button>`}</div></div>`;
}
function penBox() {
  const P = petState(), eggs = Object.keys(S.inv).filter(k => ITEMS[k] && ITEMS[k].egg && S.inv[k] > 0);
  const inc = P.inc.map(x => `<div class="li">${iconImg('egg_' + x.kind)}<div class="grow stack"><span>${ITEMS['egg_' + x.kind].name}${x.lucky ? ' <span class="gold-t">우두머리 알</span>' : ''}</span><span class="sub">${x.done - today() <= 0 ? '곧 판정해요' : `D-${x.done - today()} · 새벽에 판정 (유정란이면 태어나요)`}</span></div></div>`).join('');
  const lad = PEN_HATCH.map((h, i) => `<span class="pen-lad${i + 1 === S.bld.pen ? ' on' : i + 1 < S.bld.pen ? ' past' : ''}">Lv${i + 1}<br>${Math.round(h * 100)}%</span>`).join('');
  const eggRows = eggs.map(k => { const why = hatchWhy(ITEMS[k].egg); return `<div class="li">${iconImg(k)}<div class="grow stack"><span>${ITEMS[k].name} <b class="num">×${S.inv[k]}</b></span><span class="sub">${PETS[ITEMS[k].egg].desc}</span>${why ? `<span class="sub red-t">${why}</span>` : ''}</div><button type="button" class="btn sm gold" data-act="hatch" data-k="${ITEMS[k].egg}"${why ? ' disabled' : ''}>품기</button></div>`; }).join('');
  const home = petsAtHome();
  return `<div class="sub">펫 ${S.pets.length}/${penCap()}마리 · 한 번에 ${S.bld.pen}개 품기 · ${PET_HATCH_DAYS}일 뒤 판정. 알은 필드 우두머리와 던전 주인이 드물게 남겨요.</div>
    <div class="pen-ladder">${lad}</div><div class="sub muted">유정란일 확률 ${Math.round(PEN_FERTILE * 100)}% · 유정란이 깨어날 확률 = 위 부화 확률(사육장 레벨) · 무정란이거나 실패하면 요리 재료 「무정란」 · 태어날 때 레어도가 정해져요 (우두머리 · 둥지 알은 두 번 굴려 좋은 쪽)</div>
    <div class="sec"><b>품는 알</b><span>${P.inc.length}/${S.bld.pen}</span></div><div class="list">${inc || '<div class="sub muted">품고 있는 알이 없어요.</div>'}</div>
    <div class="sec"><b>창고의 알</b><span>${eggs.length}종</span></div><div class="list">${eggRows || '<div class="sub muted">알이 없어요. 필드 보스를 잡아 보세요.</div>'}</div>
    <div class="sec"><b>펫</b><span>길드에 남은 ${home.length}마리는 ${home.length ? home.map(x => petHomeText(x.kind)).filter((v, i, a) => a.indexOf(v) === i).join(', ') : '효과 없음'}</span></div>
    ${S.pets.map(pt => petCard(pt)).join('') || '<div class="card"><div class="sub muted">아직 펫이 없어요.</div></div>'}`;
}
function petRow(p) {
  const pet = petOfParty(p), free = S.pets.filter(x => !S.parties.some(q => q.pet === x.id));
  return `<div class="sec"><b>펫</b><span>파티마다 한 마리 · 길드에 남으면 집에서 돕는다</span></div>
    ${pet ? `<div class="li">${petIcon(pet)}<div class="grow stack"><span>${esc(pet.name)} <span class="muted">· ${pet.stage ? PETS[pet.kind].evo : PETS[pet.kind].name} Lv${pet.lv}</span></span><span class="sub">${PET_ACT_NAME[PETS[pet.kind].act]} · ${PETS[pet.kind].desc}</span></div><button type="button" class="btn sm" data-act="unpet" data-id="${p.id}">빼기</button></div>` : '<div class="sub muted">함께 가는 펫이 없어요.</div>'}
    ${free.length ? `<div class="btns">${free.map(x => `<button type="button" class="btn sm" data-act="setpet" data-id="${p.id}" data-pet="${x.id}">${petIcon(x)} ${esc(x.name)} Lv${x.lv}</button>`).join('')}</div>` : ''}`;
}

/* ───────── 수입 그래프: 최근 14일 수입·지출 ───────── */
function ledgerRows() {
  const L = (S.ledger || []).slice(), k = today();
  L.push({ day: k + 1, gold: S.gold, earned: S.stats.earned || 0, now: 1 });
  const out = [];
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; const inc = Math.max(0, b.earned - a.earned), net = b.gold - a.gold; out.push({ day: a.day, inc, out: Math.max(0, inc - net), net, now: !!b.now }); }
  return out.slice(-14);
}
function ledgerChartURL(rows) {
  const W = 352, H = 110, [cv, g] = mkCanvas(W, H);
  R(g, 0, 0, W, H, '#121620');
  const mx = Math.max(1, ...rows.map(r => Math.max(r.inc, r.out))), base = 92, n = rows.length, bw = Math.floor((W - 24) / Math.max(n, 7)), left = 18;
  for (let i = 1; i <= 3; i++) { const y = base - Math.round(i / 3 * 70); R(g, left, y, W - left - 4, 1, '#1e2634'); }
  rows.forEach((r, i) => {
    const x = left + i * bw, hi = Math.round(r.inc / mx * 70), ho = Math.round(r.out / mx * 70);
    R(g, x + 2, base - hi, Math.max(2, Math.floor(bw / 2) - 2), hi, r.now ? '#9ad8a0' : '#7bd36a');
    R(g, x + 2 + Math.floor(bw / 2), base - ho, Math.max(2, Math.floor(bw / 2) - 3), ho, r.now ? '#f08a8a' : '#e0503f');
    const p = dateParts(r.day * DAY_SEC); g.fillStyle = '#747d8e'; g.font = '12px Galmuri11, sans-serif'; g.fillText(`${p.d}`, x + 3, H - 6);
  });
  R(g, left, base, W - left - 4, 1, '#46526a');
  g.fillStyle = '#747d8e'; g.font = '12px Galmuri11, sans-serif'; g.fillText(fmt(mx), 2, 24); g.fillText('0', 6, base + 3);
  return cv.toDataURL();
}
function ledgerBox() {
  const rows = ledgerRows();
  if (!rows.length) return '';
  const inc = rows.reduce((s, r) => s + r.inc, 0), out = rows.reduce((s, r) => s + r.out, 0), net = rows.reduce((s, r) => s + r.net, 0);
  return `<div class="sec"><b>수입과 지출</b><span>최근 ${rows.length}일</span></div><div class="card"><img class="chart" src="${ledgerChartURL(rows)}" alt="수입 그래프"><div class="row sub"><span class="grow"><span class="ok-t">■</span> 수입 ${fmt(inc)}G · <span class="red-t">■</span> 지출 ${fmt(out)}G</span><span class="num ${net >= 0 ? 'ok-t' : 'red-t'}">순 ${net >= 0 ? '+' : ''}${fmt(net)}G</span></div><div class="sub muted">하루 평균 ${fmt(Math.round(inc / rows.length))}G 벌고 ${fmt(Math.round(out / rows.length))}G 써요${(S.stats.autoG || 0) ? ` · 자동 판매로 지금까지 ${fmt(S.stats.autoG)}G` : ''}. 마지막 막대는 오늘(진행 중).</div></div>`;
}
