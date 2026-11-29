/* 빌드 82 — 궁수 새 스킬 「산탄 화살」 (11-29 대표님 「섬광화살 3번이미지는 산탄화살이라는 이름으로 새스킬 만들기(맞는 순간 저렇게 터지는 화살)」)
   효과 그림 = 궁수 효과 시안 섬광 화살 ③(tools/saved/gpt70/pixellab72/arc_v2/fx/flash_c) → export_fx81.py archer.scatterarrow.
   맨 앞 적에게 박히는 순간 터져, 그 뒤의 적까지 파편을 맞힌다(tgt 'pierce' — core.js pierceFoes). 스킬북은 data-store.js BOOK_POOL이 만든다.
   수치는 내 판단(대표님 확인 전): 화살비(Lv17)와 관통 사격(Lv30) 사이 Lv24 · 두 적 × 1.35배 — 관통 사격(모든 적 1.4배 · 9초)보다 좁고 조금 약하다. */
SKILLS.scatterarrow = { name: '산탄 화살', cls: ['archer'], lv: 24, cost: { mp: 13 }, cd: 8, kind: 'dmg', mult: 1.35, tgt: 'pierce', fx: 'arrow',
  desc: '맞는 순간 터지는 화살. 앞의 적과 그 뒤의 적이 터지는 파편을 맞는다.' };
if (!SKILL_IDS.includes('scatterarrow')) SKILL_IDS.push('scatterarrow');
if (!BOOK_IDS.includes('scatterarrow')) BOOK_IDS.push('scatterarrow');
// 첫 조합 스킬 「독비」 (회의 f1 합의안 — 마탑 조합 독화살 + 화살비, skill82.js SK82_RECIPE) — 드랍 · 교관에는 없다(s.recipe)
//   모든 적에게 화살비 피해의 60% + 3초 중독 (화살비보다 재사용 +4초). 맞는 효과는 화살비 그림을 같이 쓴다(fx81.js).
SKILLS.poisonrain = { name: '독비', cls: ['archer'], lv: 20, cost: { mp: 18 }, cd: 14, kind: 'dmg', mult: 0.72, tgt: 'all', fx: 'arrow', recipe: ['poisonarrow', 'rain'],
  sta: { k: 'poison', p: 1, d: 3, m: 0.6 }, desc: '독을 바른 화살을 비처럼 퍼붓는다. 모든 적이 맞고 3초 동안 중독된다.' };
if (!SKILL_IDS.includes('poisonrain')) SKILL_IDS.push('poisonrain');
