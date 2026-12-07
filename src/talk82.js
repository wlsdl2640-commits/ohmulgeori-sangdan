/* 빌드 82 — 인물 대화 · 원정 퀘스트 · 인물 탭 (11-30 대표님)
   「퀘스트도 원정 출발 전 받아서 가게 · 자동 수락 설정」 「등장인물들과 모험가들이 대화하는 형식의 이벤트 — 우리 파티가 말할 때는 대화창 바로 위 왼쪽에 일러스트 상체,
   등장인물은 오른쪽에 상체 · 1차 직업별 · 등장인물 전신 일러스트」 「알게 된 인물들의 정보 · 퀘스트 · 호감도 탭 · 전체 일러스트」
   「인물과 조우하거나 스토리가 진행될 때는 작은 원정창에 표시(잠시 멈춤) — 플레이어가 들어가면 스토리나 대화가 진행」
   · 퀘스트(sq82.js SQ82)는 파티가 받는다(st.party). 파티 방침 p.qAuto(기본 켬) = 출발할 때 · 원정 중 만났을 때 저절로 받음. 처치 수는 받은 파티가 잡은 것만(st.cnt).
   · 칸 닿기 · 처치 단계는 원정 중 받은 파티가 해내면 그 자리에서 멈추고(e.wait 'talk') 작은 원정창에 「대화」 — 그 파티 창을 열면 대화가 나오고 끝나면 다시 간다.
     납품 단계는 길드에서(협회 창 이야기 탭) — 보고하면 대화가 나온다. 마지막 대화 끝에서 스킬북을 골라 받는다(길드 창고로).
   · 일러스트: data-talk82.js TALK82_ART(픽셀랩 전신 — tools/saved/talk82). 상체는 위쪽만 보이게 잘라 쓴다. 오른쪽을 보게 그렸고, 등장인물(오른쪽 자리)은 좌우를 뒤집는다.
   · 호감도 0 ~ 3: 단계 하나를 마칠 때마다 +1(최대 3). 본 대화는 인물 탭에서 다시 볼 수 있다. */
const CHAR82 = {
  lennart: { q: 'gerben',  name: '레나르트 그레이',    tag: '펜브란 길드 선임 궁수',           bio: '펜브란 길드의 선임 궁수. 말수가 적고 동료의 물건을 끝까지 챙긴다. 비어 있는 예비 화살통 끈을 아직 메고 다닌다.' },
  oswin:   { q: 'silvaen', name: '오스윈 던릭',        tag: '리오베른 길드 채석반 광부',       bio: '점토 협곡에서 채석하고 작업길을 보수하는 리오베른 길드의 광부. 무뚝뚝하지만 작업 순서를 꼼꼼히 따진다.' },
  tom:     { q: 'forden',  name: '톰 하빅',            tag: '굴턱 마을 버섯 채집꾼 · 3계층',     bio: '일개미가 버섯밭을 비우는 때를 아는 굴턱 마을 채집꾼. 웃음이 많고 손이 크다.' },
  hermina: { q: 'assoc1',  name: '헤르미나 블랙우드',  tag: '모험가 협회 접수원',              bio: '라비린토스 모험가 협회의 접수원. 새 길드의 첫 의뢰를 맡겼다. 서류에는 엄격하고 사람에게는 다정하다.' }
};
const CHAR_OF_Q = {}; for (const k in CHAR82) CHAR_OF_Q[CHAR82[k].q] = k;
// 인물 탭 그림: 옛 전신 그림이 없으면 정면 대기 첫 장(반 크기)
function chrArt(k, nm) {
  if (TALK82_ART[k]) return `<img class="chr-art" src="${TALK82_ART[k]}" alt="${esc(nm)} 전신">`;
  const F = typeof FRONT82_DATA !== 'undefined' && FRONT82_DATA[k]; if (!F) return '';
  return `<div class="chr-art front" role="img" aria-label="${esc(nm)} 전신" style="width:${F.w / 2}px;height:${F.h / 2}px;background-image:url(${F.src});background-size:${F.w / 2 * (F.n + 1)}px ${F.h / 2}px"></div>`;
}
// 대화: [말하는 쪽 'n'(인물) | 'p'(우리 파티), 글] — {p}는 우리 쪽 말하는 모험가 이름, {g}는 길드 이름
const TALK82 = {
  gerben: {
    meet: [['n', '잠깐. 처음 보는 길드군. 펜브란 선임 궁수 레나르트 그레이다.'], ['p', '{p}입니다. 무슨 일이세요?'], ['n', '지난 원정에서 못 돌아온 동료의 화살통이 이 밀밭 어딘가에 떨어져 있다.'], ['n', '허수아비 무리 사이를 지나갈 거라면… 눈여겨봐 다오.'], ['p', '찾아볼게요. 지나는 길이니까요.']],
    steps: [
      [['p', '레나르트 씨, 화살통을 찾았어요. 그런데 안이 비어 있어요.'], ['n', '…이빨 자국이군. 들늑대가 물어 간 거다.'], ['n', '화살은 됐다. 녀석의 활 조각이 안에 있었을 거다. 늑대 굴을 찾아 다오.']],
      [['p', '늑대 굴 앞에서 이걸 찾았어요. 부러진 활 조각이요.'], ['n', '……'], ['n', '고맙다. 들판 끝 돌무더기에 함께 묻어 주고 싶다. 같이 가 다오.']],
      [['n', '여기면 바람이 잘 지나간다. 녀석도 좋아할 거다.'], ['p', '좋은 동료였나 봐요.'], ['n', '사격 기록을 남기던 놈이었다. 길드엔 이걸 쓸 사람이 없다. 가져가라.']]] },
  silvaen: {
    meet: [['n', '어이, 거기. 리오베른 길드 채석반 오스윈 던릭이오.'], ['p', '{p}입니다. 무슨 일이세요?'], ['n', '수로 벽이 무너져 굴턱 마을에 점토를 못 보내고 있소.'], ['n', '일엔 순서가 있소. 2-8 물길부터 같이 보러 가 주겠소?'], ['p', '좋아요. 저희가 앞장설게요.']],
    steps: [
      [['p', '무너진 벽에 물길이 막혔어요. 둑엔 황소벌레가 잔뜩이고요.'], ['n', '벽은 내가 손보겠소. 먼저 수레가 오갈 둑을 비워야 하오.'], ['n', '물턱 황소벌레 열 마리를 잡아 주시오. 그래야 다음 일을 하오.']],
      [['p', '수레가 지날 둑길은 비웠어요.'], ['n', '좋소. 끌로 가장자리를 다졌으니 수레가 기울지 않을 거요.'], ['n', '마지막이오. 길드 창고에서 물자국 점토 다섯 개를 내주시오.']],
      [['n', '점토 수레가 떠났소. 굴턱 마을 수로도 곧 고칠 거요.'], ['p', '이제 굴턱 마을도 한숨 돌리겠네요.'], ['n', '…고맙소. 리오베른 길드 창고의 책이오. 한 권 고르시오.']]] },
  forden: {
    meet: [['n', '오오, 새 얼굴이구먼! 굴턱 마을에 잘 왔네. 버섯 따는 톰 하빅일세.'], ['p', '{p}입니다. 마을이 조용하네요.'], ['n', '일개미들이 채집길까지 밀려 나와 버섯 정원에 못 들어가고 있다네.'], ['n', '안쪽에서 개미가 언제 자리를 비우는지 봐 주게. 해 질 녘이 수상하네.']],
    steps: [
      [['p', '해 질 녘이면 일개미들이 알방으로 돌아가요.'], ['n', '역시! 그때를 노리면 되겠구먼. 하지만 채집길에 남은 녀석들이 문제일세.'], ['n', '길을 막은 일개미들을 좀 밀어내 주게. 다치지 않게 조심하고!']],
      [['n', '길이 뚫렸구먼! 이제 마을 사람들도 버섯을 따러 갈 수 있겠네.'], ['p', '표지를 세우면 길을 잃지 않겠네요.'], ['n', '그렇지! 정원 끝까지 새 길목 표지를 세우러 같이 가세.']],
      [['n', '여기가 끝일세. 표지 하나 더 박고…'], ['n', '굴턱 마을 채집꾼이 대대로 전한 기술서일세. 자네들이 더 잘 쓰겠네.'], ['p', '소중히 쓸게요, 톰 씨.']]] },
  assoc1: {
    meet: [['n', '{g} 여러분, 기다리고 있었어요. 접수원 헤르미나 블랙우드입니다.'], ['n', '굴턱 마을 보고예요. 약초가 제때 안 자라고 채집길에 마물이 늘었대요.'], ['n', '새 길드의 첫 납품 의뢰예요. 먼저 약초를 모아 보내 주세요.'], ['p', '맡겨 주세요.']],
    steps: [
      [['n', '약초가 굴턱 마을에 잘 닿았어요. 고마워요.'], ['n', '그런데 원인이 버섯 정원 깊은 곳에 있대요.'], ['n', '알방으로 가는 굴문을 문지기 개미가 막고 있대요.'], ['p', '그 문지기를 넘어야겠네요.']],
      [['p', '굴문을 열었어요. 안쪽에서 소리가 들려요.'], ['n', '여왕방이에요. 정원을 지키는 굴의 여왕개미…'], ['n', '조심하세요. 협회도 여러분을 믿고 있어요.']],
      [['n', '채집길이 다시 열렸대요! 협회에 「첫 납품을 마친 길드」로 기록했어요.'], ['p', '모두 함께 해낸 일이에요.'], ['n', '협회에서 드리는 보상이에요. 하나를 골라 주세요.']]] }
};
const TALK82_ART = typeof TALK82_ARTDATA !== 'undefined' ? TALK82_ARTDATA : {};
// ── 퀘스트 받기 (파티) ──
const sqFree = id => { const st = sqState()[id]; return st && !st.done && !st.party; };
function sqTake(p, id) { const st = sqState()[id]; if (!st || st.done) return ''; st.party = p.id; st.cnt = 0; changed(); return ''; }
function sqDrop(id) { const st = sqState()[id]; if (st) { st.party = null; st.cnt = 0; } changed(); }
const sqOfParty = p => Object.keys(SQ82).filter(id => { const st = sqState()[id]; return st && !st.done && st.party === p.id; });
// sq82.js 단계 판정을 파티 처치 수로
sqStepOk = function (id) {   // eslint-disable-line no-func-assign
  const Q = SQ82[id], st = sqState()[id]; if (!st || st.done || st.wait) return false; const s = Q.steps[st.s]; if (!s) return false;
  if (s.t === 'reach') return !!st.reach || (!st.party && ((S.fields[s.f] && S.fields[s.f].best) || 0) >= s.st);
  if (s.t === 'kill') return (st.cnt || 0) >= s.n;
  if (s.t === 'deliver') return (S.inv[s.it] || 0) >= s.n;
  return false;
};
sqProg = function (id) {   // eslint-disable-line no-func-assign
  const Q = SQ82[id], st = sqState()[id], s = Q.steps[st.s]; if (!s) return '';
  const who = st.party ? (findP(st.party) || {}).name : null, tk = who ? ` · ${who}이(가) 받음` : ' · 받은 파티 없음 (원정대 창에서 받기)';
  if (s.t === 'reach') return `${fno(FIELDS[s.f])}-${s.st}까지${s.t !== 'deliver' ? tk : ''}`;
  if (s.t === 'kill') return `${MONS[s.m].name} ${Math.min(s.n, st.cnt || 0)}/${s.n}${tk}`;
  return `${ITEMS[s.it].name} 창고 ${S.inv[s.it] || 0}/${s.n} · 협회에서 납품`;
};
// 만남: 원정 중이면 멈추고 대화 (sq82.js sqMeet 대신)
sqMeet = function (p, e) {   // eslint-disable-line no-func-assign
  for (const id in SQ82) { const Q = SQ82[id]; if (sqState()[id] || e.field !== Q.f || e.stage < Q.meet) continue;
    const st = sqState()[id] = { s: 0, day: today(), aff: 0, seen: [] };
    if (p.qAuto !== false) { st.party = p.id; st.cnt = 0; }
    talkQueue(p, e, id, 'meet');
    log(`${p.name}이(가) ${Q.who}을(를) 만났다. 원정 창을 열면 이야기가 이어져요.`, 'good'); }
};
function talkQueue(p, e, q, kind) {
  (e.talks = e.talks || []).push({ q, kind });
  if (e.wait !== 'gate') e.wait = 'talk';
  if (typeof HOOKS !== 'undefined' && HOOKS.toast) HOOKS.toast(`${p.name}: ${SQ82[q].who} — 이야기`);
}
// 원정 중 단계 달성 → 멈추고 대화
function talkCheck(p, e) {
  if (!e || e.area !== 'field' || e.foes.length || e.camp) return;
  for (const id of sqOfParty(p)) { const Q = SQ82[id], st = sqState()[id], s = Q.steps[st.s]; if (!s || st.wait) continue;
    let ok = false;
    if (s.t === 'reach' && e.field === s.f && e.stage >= s.st) { st.reach = 1; ok = true; }
    if (s.t === 'kill' && (st.cnt || 0) >= s.n) ok = true;
    if (ok) { st.wait = 1; talkQueue(p, e, id, 'step'); } }
}
const _kill82t = kill;
kill = function (p, e, f) {   // eslint-disable-line no-func-assign
  const r = _kill82t(p, e, f);
  if (p && f && !f.sum) for (const id of sqOfParty(p)) { const s = SQ82[id].steps[sqState()[id].s]; if (s && s.t === 'kill' && s.m === f.id) sqState()[id].cnt = (sqState()[id].cnt || 0) + 1; }
  return r;
};
const _stepExp82t = stepExp;
stepExp = function (p, dt) {   // eslint-disable-line no-func-assign
  const e = p && p.exp;
  if (e && e.wait === 'talk' && !e.foes.length) { if (!(e.talks && e.talks.length)) e.wait = null; else return; }
  const r = _stepExp82t(p, dt);
  if (p.exp && !p.exp.wait) talkCheck(p, p.exp);
  return r;
};
// 출발할 때 받을 수 있는 퀘스트를 저절로
const _startExp82t = startExp;
startExp = function (p, fid, o) {   // eslint-disable-line no-func-assign
  const r = _startExp82t(p, fid, o);
  if (p.exp && p.qAuto !== false) for (const id in SQ82) if (sqFree(id)) sqTake(p, id);
  return r;
};
// ── 대화 창 ──
const TK = { q: null, kind: null, lines: [], i: 0, p: null, done: null, fac: null };
function talkSpeaker(p) {
  const team = p ? teamOf(p).filter(a => !a.down) : S.advs.slice(0, 1);
  return team[0] || S.advs[0] || null;
}
function talkArt(key, mirror) {
  const u = TALK82_ART[key]; if (!u) return '';
  return `<img class="tk-art${mirror ? ' mir' : ''}" src="${u}" alt="">`;
}
// 12-05 새 대화 창: 정면 대기 띠(FRONT82)를 2배로 — 없으면 옛 전신 그림
const FRONT82 = typeof FRONT82_DATA !== 'undefined' ? FRONT82_DATA : {};
function talkFront(key) {
  const F = FRONT82[key];
  if (F) return `<div class="tk-fig" style="width:${F.w * 2}px;height:${F.h * 2}px;background-image:url(${F.src});background-size:${F.w * 2 * (F.n + 1)}px ${F.h * 2}px;--tk-end:-${F.w * 2 * F.n}px;animation-duration:${F.n / 10}s"></div>`;
  const u = TALK82_ART[key]; return u ? `<img class="tk-fig old" src="${u}" alt="">` : '';
}
function talkOpen(q, kind, p, onDone) {
  const Q = SQ82[q], st = sqState()[q], T = TALK82[q]; if (!T) { if (onDone) onDone(); return; }
  TK.fac = null;
  const lines = kind === 'meet' ? T.meet : (T.steps[kind] || []);
  Object.assign(TK, { q, kind, lines, i: 0, p, done: onDone, a: talkSpeaker(p) });
  if (st && st.seen && !st.seen.includes(String(kind))) st.seen.push(String(kind));
  talkDraw();
}
function talkDraw() {
  let box = document.getElementById('talk82');
  if (!box) { box = document.createElement('div'); box.id = 'talk82'; (document.getElementById('app') || document.body).appendChild(box);
    box.addEventListener('click', ev => { const b = ev.target.closest('[data-tk]'); if (!b) { talkNext(); return; } ev.stopPropagation(); if (b.dataset.tk === 'book') talkReward(b.dataset.b); else if (b.dataset.tk === 'skip') { TK.i = TK.lines.length - 1; talkNext(); } }); }
  const L = TK.lines[TK.i]; if (!L) { box.hidden = true; return; }
  const ck = TK.fac || CHAR_OF_Q[TK.q], C = TK.fac ? FAC82[TK.fac] : CHAR82[ck], a = TK.a, me = L[0] === 'p';
  // 그림 · 두 창 뼈대는 대화가 바뀔 때만 새로 — 같은 대화 안에서는 글과 앞뒤만 바꿔 창이 움직이게
  if (box.dataset.q !== TK.q + ':' + TK.kind) {
    box.dataset.q = TK.q + ':' + TK.kind;
    const myNm = a ? (typeof fullName82 === 'function' ? fullName82(a) : a.name) : '길드';
    box.innerHTML = `<div class="tk-stage">${talkFront(ck)}</div><div class="tk-boxes">
      <div class="tk-box n off"><div class="tk-name">${esc(C.name + ' · ' + C.tag)}</div><div class="tk-txt"></div><div class="tk-act"></div></div>
      <div class="tk-box p off"><div class="tk-name">${esc(myNm)}</div><div class="tk-txt"></div><div class="tk-act"></div></div></div>`;
  }
  const txt = L[1].replace(/\{p\}/g, a ? a.name : '길드').replace(/\{g\}/g, (S.company || '우리 길드'));
  const last = TK.i === TK.lines.length - 1, Q = SQ82[TK.q], st = TK.fac ? null : sqState()[TK.q], reward = !TK.fac && last && TK.kind === Q.steps.length - 1 && st && !st.done && st.s === Q.steps.length - 1;
  const on = box.querySelector(me ? '.tk-box.p' : '.tk-box.n'), off = box.querySelector(me ? '.tk-box.n' : '.tk-box.p');
  on.querySelector('.tk-txt').textContent = txt;
  on.querySelector('.tk-act').innerHTML = reward ? `<div class="tk-pick"><span>스킬북 하나를 고르세요 · ${fmt(Q.gold)}G</span>${Q.books.map(b => `<button type="button" class="btn sm gold" data-tk="book" data-b="${b}">${esc(SKILLS[b].name)} <small>${esc(skTag(b))}</small></button>`).join('')}</div>`
    : `<div class="tk-foot"><button type="button" class="btn sm" data-tk="skip">넘기기</button><span class="tk-next">${last ? '끝 ▸' : '다음 ▸'}</span></div>`;
  off.querySelector('.tk-act').innerHTML = '';
  on.classList.replace('off', 'on'); off.classList.replace('on', 'off');
  box.hidden = false;
}
function talkNext() {
  if (!TK.q) return;
  if (TK.fac) { if (TK.i < TK.lines.length - 1) { TK.i++; talkDraw(); } else talkClose(); return; }
  const Q = SQ82[TK.q], st = sqState()[TK.q], last = TK.i >= TK.lines.length - 1;
  if (last && TK.kind === Q.steps.length - 1 && st && !st.done) return;   // 마지막은 보상을 골라야 닫힌다
  if (!last) { TK.i++; talkDraw(); return; }
  talkClose();
}
function talkClose() { const box = document.getElementById('talk82'); if (box) { box.hidden = true; box.dataset.q = ''; } const f = TK.done; TK.q = null; TK.fac = null; if (f) f(); renderPanel && renderPanel(true); saveGame(); }
function talkReward(book) {
  const id = TK.q, st = sqState()[id];
  st.wait = 0; const m = sqReport(id, book);
  if (m) { say(m); return; }
  st.aff = Math.min(3, (st.aff || 0) + 1);
  talkClose();
}
// 단계 대화가 끝나면 단계를 넘긴다 (원정 중 · 납품)
function talkStepDone(id) {
  const st = sqState()[id], Q = SQ82[id]; if (!st || st.done) return;
  st.wait = 0; st.reach = 0;
  const s = Q.steps[st.s]; if (s && s.t === 'deliver') { if ((S.inv[s.it] || 0) < s.n) return; addTo(S.inv, s.it, -s.n); }
  log(`[${Q.who}] ${s.done}`, 'good');
  st.s++; st.cnt = 0; st.aff = Math.min(3, (st.aff || 0) + 1); changed();
}
// 원정 창을 열면 기다리는 대화를 차례로
function talkPlay(p) {
  const e = p && p.exp; if (!e || !e.talks || !e.talks.length || TK.q) return false;
  const t = e.talks[0], Q = SQ82[t.q], st = sqState()[t.q];
  const kind = t.kind === 'meet' ? 'meet' : st.s;
  talkOpen(t.q, kind, p, () => {
    e.talks.shift();
    if (t.kind !== 'meet' && st && !st.done && st.s < Q.steps.length - 1) talkStepDone(t.q);
    if (!e.talks.length && e.wait === 'talk') e.wait = null;
    if (e.talks.length) setTimeout(() => talkPlay(p), 200);
  });
  return true;
}
const _openWin82t = openWin;
openWin = function (id, o) {   // eslint-disable-line no-func-assign
  const r = _openWin82t(id, o);
  if (id === 'battle') { const p = typeof viewParty === 'function' ? viewParty() : null; if (p && p.exp && p.exp.wait === 'talk') setTimeout(() => talkPlay(p), 150); }
  return r;
};
const _updateOverlay82t = updateOverlay;
updateOverlay = function () {   // eslint-disable-line no-func-assign
  _updateOverlay82t();
  const p = viewParty(), B = document.getElementById('ov-b'); if (!p || !p.exp || !B) return;
  if (p.exp.wait === 'talk') { B.hidden = false; const t = p.exp.talks && p.exp.talks[0]; B.textContent = `이야기 · ${t ? SQ82[t.q].who.split(' ·')[0] : ''} — 눌러서 보기`; B.classList.add('talk'); }
  else B.classList.remove('talk');
};
// ── 길드에서 납품 보고 = 대화 → 단계 넘김 (sq82.js sqReport의 납품 단계 앞에) ──
ACT.sq82 = d => {
  const id = d.q, Q = SQ82[id], st = sqState()[id]; if (!st || st.done) return;
  if (!sqStepOk(id)) { say('아직 끝나지 않았어요.'); return; }
  if (st.s === Q.steps.length - 1) { talkOpen(id, st.s, null, null); return; }   // 마지막: 대화 끝에서 스킬북 고르기
  talkOpen(id, st.s, null, () => talkStepDone(id));
};
ACT.sqtake = d => { const p = findP(+d.p) || findP(d.p); if (p) say(sqTake(p, d.q)); };
ACT.sqdrop = d => sqDrop(d.q);
ACT.sqauto = d => { const p = findP(+d.p) || findP(d.p); if (p) { p.qAuto = p.qAuto === false; changed(); } };
ACT.talkre = d => talkOpen(d.q, d.k === 'meet' ? 'meet' : +d.k, null, null);
// ── 원정대 창: 이야기 퀘스트 받기 ──
function sqPartyBox(p) {
  const mine = sqOfParty(p), free = Object.keys(SQ82).filter(sqFree);
  if (!mine.length && !free.length) return '';
  const row = (id, own) => { const Q = SQ82[id], st = sqState()[id], s = Q.steps[st.s];
    return `<div class="li"><div class="grow stack"><span>${esc(Q.who)} <span class="muted">· ${st.s + 1}/${Q.steps.length}</span></span><span class="sub">${esc(s ? s.txt : '')}</span></div>${own ? `<button type="button" class="btn sm" data-act="sqdrop" data-q="${id}">놓기</button>` : `<button type="button" class="btn sm gold" data-act="sqtake" data-p="${p.id}" data-q="${id}">받기</button>`}</div>`; };
  return `<div class="card"><div class="sec" style="margin-top:0"><b>이야기 퀘스트</b><span>받은 ${mine.length}개</span></div>
    <div class="btns"><button type="button" class="btn sm${p.qAuto !== false ? ' on gold' : ''}" data-act="sqauto" data-p="${p.id}">자동 수락 ${p.qAuto !== false ? '켬' : '끔'}</button></div>
    <div class="list">${mine.map(id => row(id, true)).join('')}${free.map(id => row(id, false)).join('')}</div></div>`;
}
const _partyCard82t = partyCard;
partyCard = function (p) { return _partyCard82t(p) + sqPartyBox(p); };   // eslint-disable-line no-func-assign
// ── 협회 창 「인물」 탭 ──
function charBox() {
  const known = Object.keys(CHAR82).filter(k => sqState()[CHAR82[k].q]);
  if (!known.length) return '<div class="sub muted">아직 알게 된 인물이 없어요. 원정에서 만나면 여기에 적혀요.</div>';
  return known.map(k => { const C = CHAR82[k], Q = SQ82[C.q], st = sqState()[C.q], aff = st.aff || 0;
    const seen = (st.seen || []).map(s => `<button type="button" class="btn sm" data-act="talkre" data-q="${C.q}" data-k="${s}">${s === 'meet' ? '첫 만남' : `${+s + 1}단계`}</button>`).join('');
    return `<div class="card chr"><div class="row">${chrArt(k, C.name)}<div class="grow stack">
      <div class="h">${esc(C.name)} <small>${esc(C.tag)}</small></div><div class="sub">${esc(C.bio)}</div>
      <div class="sub">호감도 <b class="aff">${'♥'.repeat(aff)}${'♡'.repeat(3 - aff)}</b> · 만난 날 ${(st.day || 0) + 1}일째</div>
      <div class="sub">${st.done ? '<span class="ok-t">이야기를 마쳤어요</span>' : `퀘스트 ${st.s + 1}/${Q.steps.length} · ${esc(Q.steps[st.s].txt)}`}</div>
      ${seen ? `<div class="btns"><span class="sub muted">지난 대화</span>${seen}</div>` : ''}</div></div></div>`; }).join('');
}
ASSOC79_TABS.splice(2, 0, ['chars', '인물']);
const _assocPanel82t = PANELS.assoc;
PANELS.assoc = () => {
  if (UI.assocTab !== 'chars') return _assocPanel82t();
  UI.assocTab = 'log'; const h = _assocPanel82t(); UI.assocTab = 'chars';
  const i = h.indexOf('<div class="sec"><b>개척 일지</b>'), head = (i > 0 ? h.slice(0, i) : h).replace(/(<button type="button" class="tab) on(" data-act="as79tab" data-t="log")/, '$1$2').replace(/(<button type="button" class="tab)(" data-act="as79tab" data-t="chars")/, '$1 on$2');
  return head + `<div class="sec"><b>알게 된 인물</b><span>호감도 · 퀘스트 · 지난 대화</span></div>` + charBox();
};
// ── 모양 ──
// ── 12-05 시설 인물 대화: 미궁탑 협회 시설 넷(굴턱 마을 시설은 마을이 생기면) ──
// 대사: 팀장 초안 → 회의 g6(D:\work\ai-meeting\g6_talk_lines) 합의안 — 새 설정은 넣지 않음
const FAC82 = {
  bruno:  { bld: 'smithy',  name: '브루노 케셀른',   tag: '미궁탑 대장간 책임자', lines: [
    ['n', '어서 오게. 대장간 책임자 브루노 케셀른일세.'], ['n', '뭘 만들지 말해 주게. 약속한 날엔 꼭 내주겠네.'],
    ['p', '{p}입니다. 덕분에 원정 날짜를 잡겠네요.'], ['n', '부속품을 챙겨 오게. 나머지는 내 망치가 제때 끝내지.']] },
  isabel: { bld: 'library', name: '이사벨 로더넬',   tag: '미궁탑 도서관 기록 사서', lines: [
    ['n', '어서 오세요. 도서관 기록 사서 이사벨 로더넬이에요.'], ['n', '{g}의 원정 기록이 있어요. 길이 바뀌었나요?'],
    ['p', '지난번에 지나간 길까지 기억하세요?'], ['n', '갈림길 하나도 미리 알면 헤매지 않으니까요.']] },
  sophia: { bld: 'temple',  name: '소피아 웰도른',   tag: '미궁탑 대성당 치유사제', lines: [
    ['n', '어서 오세요. 루미너스교 치유사제 소피아 웰도른이에요.'], ['n', '다친 분을 데려오세요. 루미나의 빛 아래 끝까지 들을게요.'],
    ['p', '{p}입니다. 동료가 아픈 곳을 잘 못 짚으면요?'], ['n', '천천히 말씀하세요. 생각나는 데서부터요.']] },
  judith: { bld: 'tower',   name: '유디트 렌바르트', tag: '마탑 마법 연구관', lines: [
    ['n', '잠깐만요, 한 줄만… 됐다. 마탑 연구관 유디트 렌바르트예요.'], ['n', '룬 작업이나 장비 재감정이 필요할 때 찾아오세요.'],
    ['p', '실험 기록을 곧바로 적으시는 거예요?'], ['n', '네. 미루면 본 것과 짐작한 게 섞이거든요.']] }
};
const FAC_OF_BLD = {}; for (const k in FAC82) FAC_OF_BLD[FAC82[k].bld] = k;
function talkFac(k) {
  const F = FAC82[k]; if (!F || TK.q) return;
  Object.assign(TK, { q: 'fac:' + k, kind: 0, lines: F.lines, i: 0, p: null, done: null, fac: k, a: talkSpeaker(null) });
  (S.fac82 = S.fac82 || {})[k] = 1;
  talkDraw();
}
const _panelB82t = PANELS.b;
// 12-07 대표님 확정(「왼쪽은 건물 · 시설 창, 오른쪽에 NPC + 어울리는 뒷배경 + 대화창」): 가로 화면은 나란히, 세로 화면은 위에 NPC 장면 · 아래 시설 창
//   처음 열면 첫 대사부터, 「다음 ▸」로 넘긴다(화면 전체를 덮는 대화 창은 띄우지 않는다)
PANELS.b = w => {
  const k = FAC_OF_BLD[w.b], F = FAC82[k]; if (!F) return _panelB82t(w);
  const seen = S.fac82 && S.fac82[k]; (S.fac82 = S.fac82 || {})[k] = 1;
  if (!seen || !UI.tkl83 || UI.tkl83.k !== k) UI.tkl83 = { k, i: 0 };
  const body = _panelB82t(w), D = FRONT82_DATA[k], bg = typeof ROOM_ART !== 'undefined' && ROOM_ART[w.b] ? ROOM_ART[w.b] : '';
  const L = F.lines, i = Math.min(UI.tkl83.i, L.length - 1), ln = L[i], me = ln[0] === 'p', who = me ? (talkSpeaker(null) || {}).name || '우리 길드' : F.name;
  const txt = esc(ln[1].replace(/{p}/g, who).replace(/{g}/g, S.company || '우리 길드'));
  const fig = D ? `<div class="tkl-fig" style="background-image:url(${D.src});--fw:${D.w}px;--fh:${D.h}px;--fe:-${D.w * D.n}px"></div>` : '';
  const npc = `<div class="tkl-n" style="background-image:url(${bg})"><div class="tkl-tag"><b>${esc(F.name)}</b><span>${esc(F.tag)}</span></div>${fig}
    <div class="tkl-box${me ? ' me' : ''}"><b>${esc(me ? who : F.name)}</b><div>${txt}</div><div class="tkl-ft"><span>${i + 1} / ${L.length}</span><button type="button" class="btn sm gold" data-act="tkl83" data-k="${k}">${i + 1 < L.length ? '다음 ▸' : '처음부터'}</button></div></div></div>`;
  return `<div class="tkl"><div class="tkl-w">${body}</div>${npc}</div>`;
};
Object.assign(ACT, { fac82talk: d => talkFac(d.k), tkl83: d => { const n = FAC82[d.k].lines.length, c = UI.tkl83 && UI.tkl83.k === d.k ? UI.tkl83.i : 0; UI.tkl83 = { k: d.k, i: (c + 1) % n }; } });
(function () {
  if (typeof document === 'undefined' || !document.head) return;
  const st = document.createElement('style'); st.textContent = `.tkl{display:grid;gap:6px;min-height:100%;grid-template-columns:minmax(0,1fr)}
.tkl-w{min-width:0;overflow:auto}
.tkl-n{position:relative;order:-1;height:300px;overflow:hidden;background:#1c1610 center bottom/cover no-repeat;border:3px solid #5a3d1c;box-shadow:inset 0 0 0 2px #c9ac72;image-rendering:auto}
.tkl-tag{position:absolute;left:6px;top:6px;z-index:2;display:grid;padding:2px 8px;background:rgba(20,12,6,.78);border:2px solid #000;color:#ffe08a;font-size:12px;line-height:1.35}
.tkl-tag span{color:#e6d3a8;font-size:11px}
.tkl-fig{position:absolute;left:50%;bottom:58px;width:var(--fw);height:var(--fh);transform:translateX(-50%) scale(.9);transform-origin:50% 100%;image-rendering:pixelated;background-repeat:no-repeat;animation:tkl83 4s steps(40) infinite}
@keyframes tkl83{from{background-position:0 0}to{background-position:var(--fe) 0}}
.tkl-box{position:absolute;left:5px;right:5px;bottom:5px;z-index:3;padding:6px 9px;background:#e9d5a4;color:#3a2612;border:3px solid #5a3d1c;box-shadow:inset 0 0 0 2px #f4e6c0,3px 3px 0 rgba(0,0,0,.55);font-size:12.5px;line-height:1.5}
.tkl-box>b{display:block;color:#7a2a14;font-size:12px}.tkl-box.me>b{color:#2a4a6a}
.tkl-ft{display:flex;justify-content:space-between;align-items:center;margin-top:3px;font-size:11px;color:#7a5a3a}
.tkl-ft .btn{min-height:24px;padding:0 8px}
@media (orientation:landscape){.win:has(.tkl){width:min(860px,88%)}.tkl{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:stretch}.tkl-n{order:0;position:sticky;top:0;height:calc(100vh - 92px)}}`;
  document.head.appendChild(st);
})();
(function () {
  if (typeof document === 'undefined' || !document.head || document.getElementById('talk82css')) return;
  const st = document.createElement('style'); st.id = 'talk82css';
  st.textContent = `#talk82{position:fixed;inset:0;z-index:60;pointer-events:auto;background:linear-gradient(rgba(8,10,16,0) 30%,rgba(8,10,16,.55))}
#talk82[hidden]{display:none}
#talk82 .tk-stage{position:absolute;left:0;right:0;bottom:0;top:0;overflow:hidden;pointer-events:none}
#talk82 .tk-fig{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);image-rendering:pixelated;background-repeat:no-repeat;animation:tk82idle 4s steps(40) infinite}
#talk82 .tk-fig.old{width:min(70vw,340px);height:auto;bottom:40px;animation:none}
@keyframes tk82idle{from{background-position:0 0}to{background-position:var(--tk-end) 0}}
#talk82 .tk-boxes{position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 16px));height:150px}
#talk82 .tk-box{position:absolute;height:112px;padding:10px 14px 12px;background:#e9d5a4;color:#3a2612;border:3px solid #5a3d1c;box-shadow:inset 0 0 0 3px #f4e6c0,inset 0 0 0 5px #c9ac72,4px 4px 0 rgba(0,0,0,.55);display:grid;align-content:start;gap:4px;transition:transform .22s ease,filter .22s ease}
#talk82 .tk-box.n{left:16px;right:0;bottom:26px}
#talk82 .tk-box.p{left:0;right:16px;bottom:0}
#talk82 .tk-box.on{z-index:3;transform:translateY(-10px)}
#talk82 .tk-box.off{z-index:1;transform:translateY(6px);filter:brightness(.6) saturate(.7)}
#talk82 .tk-name{font-weight:700;font-size:15px;font-family:var(--font15);color:#7a2a14;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#talk82 .tk-box.p .tk-name{color:#2a4a6a}
#talk82 .tk-txt{font-size:15px;font-family:var(--font15);line-height:1.6}
#talk82 .tk-foot{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#7a5a3a}
#talk82 .tk-pick{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#talk82 .tk-box.on:has(.tk-pick){height:auto;min-height:112px}
@media (prefers-reduced-motion:reduce){#talk82 .tk-box{transition:none}#talk82 .tk-fig{animation:none}}
.ov-b.talk{background:#8a2a14;color:#fff4d0;cursor:pointer}
.card.chr .chr-art{width:96px;height:auto;image-rendering:pixelated;margin-right:10px;align-self:flex-start}
.card.chr .chr-art.front{flex:none;background-repeat:no-repeat}
.card.chr .aff{color:#c8304a;letter-spacing:2px}`;
  document.head.appendChild(st);
})();
if (typeof document !== 'undefined') document.addEventListener('click', ev => { if (ev.target && ev.target.id === 'ov-b' && ev.target.classList.contains('talk')) { const p = viewParty(); if (p) { if (typeof openWin === 'function') openWin('battle'); } } });
