/* 빌드 82 — 이야기 퀘스트 (11-29 밤 대표님 「스토리 형식으로 인물들에게 받는 퀘스트 보상에 스킬 넣을 것 · 협회의 스토리형 퀘스트에도 스킬북」)
   · 인물: 회의 a4 서브스토리의 1 ~ 3층 세 사람(a15 이름 게르벤 · 실바엔 · 포르덴 → 11-29 밤 대표님 「진짜 이름처럼」으로 아르놀트 그레이 · 엘라리엔 실바노어 · 톰 하빅 → 12-02 회의 g2 · 대표님: 레나르트 그레이(펜브란 길드) · 오스윈 던릭(리오베른 길드, 엘라리엔 대신 — 의뢰 「다시 여는 채석길」)). 퀘스트 id gerben · silvaen은 저장 호환으로 그대로. a4의 「스킬북 보상 0개」는 대표님 결정으로 바뀜.
     실바엔은 a4에서 2층 원시림이었으나 지금 2층은 점토 협곡이라 협곡에서 만난다(묘목을 옮길 흙 턱을 찾는다).
   · 협회: 1막 「첫 납품」(회의 c1 · a3 — 굴턱 마을 약초 부족 → 여왕개미).
   · 원정 중 그 층 칸에 닿으면 만난다(멈추지 않음 — 원정 기록 한 줄). 단계는 길드 기록으로 보고(협회 창 「이야기」 탭) — 칸 닿기(그 땅 최고 기록) · 처치(받은 뒤 센 수) · 납품(창고에서).
   · 마지막 보고 때 스킬북 하나를 골라 받는다(+ 돈). 글은 Claude 초안 — 대표님 확인 전. */
const SQ82 = {
  gerben: { who: '레나르트 그레이', tag: '펜브란 길드 선임 궁수', f: 'plains', meet: 4, intro: '말수가 적고 동료의 물건을 끝까지 챙기는 펜브란 길드의 선임 궁수. 밀밭 어딘가에 세상을 떠난 동료의 화살통이 있다고 한다.',
    steps: [
      { t: 'reach', f: 'plains', st: 12, txt: '허수아비 무리가 서 있는 밀밭 안쪽에서 동료의 화살통을 찾아 달라고 한다.', done: '화살통은 찾았지만 안이 비어 있다. 들늑대가 물어 간 자국이 남았다.' },
      { t: 'kill', m: 'wolf', n: 15, txt: '화살통을 물어 간 들늑대 무리를 쫓아내 달라고 한다.', done: '늑대 굴 앞에서 부러진 활 조각을 찾았다. 레나르트는 한참 말이 없었다.' },
      { t: 'reach', f: 'plains', st: 20, txt: '활 조각을 들판 끝 돌무더기에 함께 묻으러 가자고 한다.', done: '돌무더기 앞에서 레나르트가 동료가 남긴 사격 기록을 건넸다. 「우리 길드엔 이제 쓸 사람이 없어서.」' }],
    gold: 2000, books: ['double', 'flasharrow', 'scatterarrow'] },
  silvaen: { who: '오스윈 던릭', tag: '리오베른 길드 채석반 광부', f: 'canyon', meet: 3, intro: '무뚝뚝하지만 작업 순서를 꼼꼼히 따지는 리오베른 길드 채석반 광부. 수로 벽이 무너져 굴턱 마을로 보수용 점토를 보내던 길이 끊겼다. 「다시 여는 채석길」',
    steps: [
      { t: 'reach', f: 'canyon', st: 8, txt: '무너진 수로 구간이 시작되는 2-8까지 가서 막힌 물길을 살펴 달라고 한다.', done: '무너진 수로 벽 아래로 물길이 막혀 있다. 수레가 다니던 둑에는 황소벌레가 자리를 잡았다.' },
      { t: 'kill', m: 'canyon_bank_beetle', n: 10, txt: '수레가 돌아올 길을 막은 물턱 황소벌레를 쫓아 달라고 한다.', done: '둑길이 비었다. 오스윈이 끌로 둑 가장자리를 다시 다졌다.' },
      { t: 'deliver', it: 'canyon_watermarked_clay', n: 5, txt: '굴턱 마을 수로 보수에 쓸 물자국 점토 5개를 길드 창고에서 보내 달라고 한다.', done: '점토 수레가 굴턱 마을로 떠났다. 오스윈이 리오베른 길드 창고에서 꺼내 온 책 한 권을 내밀었다.' }],
    gold: 3000, books: ['iceprison', 'massheal', 'chain'] },
  forden: { who: '톰 하빅', tag: '굴턱 마을 버섯 채집꾼', f: 'antnest', meet: 1, intro: '일개미가 버섯밭을 비우는 때를 아는 굴턱 마을 채집꾼. 일개미가 채집길까지 밀려 나와 버섯을 따러 들어가지 못하고 있다.',
    steps: [
      { t: 'reach', f: 'antnest', st: 6, txt: '버섯 정원(3-6)까지 들어가 일개미가 언제 비우는지 살펴 달라고 한다.', done: '해 질 녘이면 일개미가 알방으로 돌아간다는 것을 알았다.' },
      { t: 'kill', m: 'ant_worker', n: 20, txt: '채집길을 막은 일개미를 밀어내 달라고 한다.', done: '채집길이 열렸다. 톰이 길목 표지를 새로 세웠다.' },
      { t: 'reach', f: 'antnest', st: 12, txt: '버섯 정원 끝(3-12)까지 새 길목 표지를 함께 세우러 가자고 한다.', done: '표지 끝에 톰이 굴턱 마을 사람들이 대대로 물려 온 채집꾼의 기술서를 묶어 두었다.' }],
    gold: 4000, books: ['earthsplit', 'voltstab', 'avalanche'] },
  assoc1: { who: '모험가 협회 · 1막 「첫 납품」', tag: '협회 이야기', f: 'antnest', meet: 1, assoc: 1, intro: '굴턱 마을에서 약초가 제때 자라지 않고 채집길에 마물이 늘었다는 보고가 협회에 올라왔다. 새 길드의 첫 납품 의뢰다.',
    steps: [
      { t: 'deliver', it: 'herb', n: 10, txt: '굴턱 마을에 보낼 약초 10묶음을 납품해 달라.', done: '약초가 굴턱 마을에 닿았다. 마을 사람들이 원인을 버섯 정원 깊은 곳에서 찾았다.' },
      { t: 'kill', m: 'ant_gatekeeper', n: 1, txt: '알방으로 가는 굴문을 막은 문지기 개미를 물리쳐 달라.', done: '굴문이 열렸다. 그 너머 여왕방에서 소리가 들린다.' },
      { t: 'kill', m: 'ant_queen', n: 1, txt: '정원을 지키는 굴의 여왕개미를 쓰러뜨려 채집길을 되찾아 달라.', done: '채집길이 돌아왔다. 협회가 첫 납품을 마친 길드로 기록했다.' }],
    gold: 10000, books: ['shockwave', 'meteor', 'greatheal', 'tripleshot', 'deadlyvenom', 'avalanche'] }
};
const sqState = () => S.sq82 || (S.sq82 = {});
const sqKills = m => dexState().kills[m] || 0;
function sqStepOk(id) {
  const Q = SQ82[id], st = sqState()[id]; if (!st || st.done) return false; const s = Q.steps[st.s]; if (!s) return false;
  if (s.t === 'reach') return ((S.fields[s.f] && S.fields[s.f].best) || 0) >= s.st;
  if (s.t === 'kill') return sqKills(s.m) - (st.base || 0) >= s.n;
  if (s.t === 'deliver') return (S.inv[s.it] || 0) >= s.n;
  return false;
}
function sqProg(id) {
  const Q = SQ82[id], st = sqState()[id], s = Q.steps[st.s]; if (!s) return '';
  if (s.t === 'reach') return `${fno(FIELDS[s.f])}-${s.st}까지 (지금 ${(S.fields[s.f] && S.fields[s.f].best) || 0})`;
  if (s.t === 'kill') return `${MONS[s.m].name} ${Math.min(s.n, sqKills(s.m) - (st.base || 0))}/${s.n}`;
  return `${ITEMS[s.it].name} 창고 ${S.inv[s.it] || 0}/${s.n}`;
}
function sqMeet(p, e) {   // 원정 중 그 층 칸에 닿으면 만남
  for (const id in SQ82) { const Q = SQ82[id]; if (sqState()[id] || e.field !== Q.f || e.stage < Q.meet) continue;
    sqState()[id] = { s: 0, base: Q.steps[0].t === 'kill' ? sqKills(Q.steps[0].m) : 0, day: today() };
    log(Q.assoc ? `협회에서 새 이야기 의뢰가 왔다: ${Q.who}. (협회 창 · 이야기)` : `${p.name}이(가) ${FIELDS[Q.f].name}에서 ${Q.who}(${Q.tag})을(를) 만났다. 귀환하면 협회 창 「이야기」에서 이어 가요.`, 'good');
    if (typeof HOOKS !== 'undefined' && HOOKS.toast) HOOKS.toast(Q.assoc ? `협회 이야기: ${Q.who}` : `${Q.who}을(를) 만났다`); }
}
function sqReport(id, book) {
  const Q = SQ82[id], st = sqState()[id]; if (!Q || !st || st.done) return '';
  if (!sqStepOk(id)) return '아직 끝나지 않았어요.';
  const s = Q.steps[st.s], last = st.s === Q.steps.length - 1;
  if (last && !Q.books.includes(book)) return '받을 스킬북을 골라요.';
  if (last && !roomItem('book_' + book, s.t === 'deliver' && (S.inv[s.it] || 0) === s.n ? 1 : 0)) return WH_FULL;
  if (s.t === 'deliver') addTo(S.inv, s.it, -s.n);
  log(`[${Q.who}] ${s.done}`, 'good');
  if (last) { st.done = 1; S.gold += Q.gold; addTo(S.inv, 'book_' + book, 1); S.fame += 2;
    queueModal({ title: `${Q.who} — 이야기 끝`, body: [s.done, `보상: 스킬북 「${SKILLS[book].name}」 · ${fmt(Q.gold)}G · 명성 +2`, skJobLine(book)] }); }
  else { st.s++; const n = Q.steps[st.s]; st.base = n.t === 'kill' ? sqKills(n.m) : 0; }
  changed(); return '';
}
function sqBox() {
  const rows = Object.keys(SQ82).map(id => { const Q = SQ82[id], st = sqState()[id];
    if (!st) return `<div class="card dim"><div class="h">${Q.assoc ? Q.who : '???'} <small>${FIELDS[Q.f].name}</small></div><div class="sub muted">${Q.assoc ? `${FIELDS[Q.f].name}(${fno(FIELDS[Q.f])}계층)에 처음 들어가면 의뢰가 와요.` : `${fno(FIELDS[Q.f])}계층 ${FIELDS[Q.f].name}에서 만날 수 있는 사람이 있다고 한다.`}</div></div>`;
    const head = `<div class="h">${esc(Q.who)} <small>${esc(Q.tag)}</small></div><div class="sub">${esc(Q.intro)}</div>`;
    if (st.done) return `<div class="card">${head}<div class="sub ok-t">이야기를 마쳤어요. ${esc(Q.steps[Q.steps.length - 1].done)}</div></div>`;
    const s = Q.steps[st.s], ok = sqStepOk(id), last = st.s === Q.steps.length - 1;
    const btn = last ? `<div class="sub">마지막 보상 — 스킬북 하나를 골라요 · ${fmt(Q.gold)}G</div><div class="btns">${Q.books.map(b => `<button type="button" class="btn sm${ok ? ' gold' : ''}" data-act="sq82" data-q="${id}" data-b="${b}"${ok ? '' : ' disabled'}>${SKILLS[b].name} <span class="muted">(${esc(skTag(b))})</span></button>`).join('')}</div>`
      : `<div class="btns"><button type="button" class="btn sm${ok ? ' gold' : ''}" data-act="sq82" data-q="${id}"${ok ? '' : ' disabled'}>${s.t === 'deliver' ? '납품하기' : '보고하기'}</button></div>`;
    return `<div class="card">${head}<div class="sub"><b>${st.s + 1}/${Q.steps.length}</b> · ${esc(s.txt)}</div><div class="sub ${ok ? 'ok-t' : 'muted'}">${sqProg(id)}</div>${btn}</div>`; }).join('');
  return `<div class="sec"><b>이야기 퀘스트</b><span>인물 · 협회 · 끝나면 스킬북</span></div><div class="sub muted">원정 중 만난 사람들과 협회의 이야기 의뢰예요. 단계마다 보고하고, 마지막에 스킬북 하나를 골라 받아요.</div>${rows}`;
}
ASSOC79_TABS.splice(1, 0, ['story', '이야기']);
const _assocPanel82 = PANELS.assoc;
PANELS.assoc = () => {
  if (UI.assocTab !== 'story') return _assocPanel82();
  const h = _assocPanel82(), i = h.indexOf('<div class="sec"><b>개척 일지</b>');
  return (i > 0 ? h.slice(0, i) : h) + sqBox();
};
ACT.sq82 = d => say(sqReport(d.q, d.b));
const _stageClear82s = stageClear;
stageClear = function (p, e) { if (e && e.area === 'field') sqMeet(p, e); return _stageClear82s(p, e); };   // eslint-disable-line no-func-assign
