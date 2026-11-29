/* 빌드 82 — 2 · 3층 마물육 새 요리 6종 (회의 f2 고를 것 5 — 투표 GPT · 제미나이 모두 B 「층마다 3종」 · 아침 확인)
   food72.js와 같은 꼴로 FOODS · 도시락 · 레시피를 만든다(cook68.js가 솥 재료를 뽑기 전에 — build.py에서 food72 다음). 이름 · 재료 · 효과는 Claude 초안. */
const FOOD82D = {
  /* ── 2층 점토 협곡 ── */
  lizard_skewer: ['도마뱀 꼬리 꼬치',     'skewer', 1, { mm_canyon_ledge_lizard: 2, salt: 1 },                         { atk: 0.04, def: 0.04 },  '#c87a4a', '흙턱 도마뱀 꼬리살을 소금에 구운 협곡 꼬치.'],
  toad_tang:     ['두꺼비 된장탕',         'tang',   1, { mm_canyon_pool_toad: 2, mm_canyon_slab_toad: 1, doenjang: 1 }, { hp: 0.1 },              '#9a6a3a', '두꺼비 뒷다리를 된장에 푹 끓인 탕. 든든하다.'],
  otter_grill:   ['수달 갈비 후추구이',    'grill',  1, { mm_canyon_bank_otter: 2, pepper: 1 },                          { atk: 0.07 },             '#a84a2a', '둑발 수달 갈비를 후추에 재워 구웠다.'],
  /* ── 3층 개미굴 ── */
  honey_dango:   ['꿀단지 경단',           'bake',   1, { mm_ant_honeypot: 2, mm_scarecrow: 1, sugar: 1 },               { regen: 0.003, sleep: 0.15 }, '#f0c060', '꿀단지개미 꿀배로 단맛을 낸 벼 경단. 굴턱 마을 간식.'],
  antlion_stir:  ['개미귀신 매운 볶음',    'stir',   1, { mm_ant_antlion: 2, oil: 1, chilipow: 1 },                      { atk: 0.08 },             '#c8301a', '개미귀신 살을 고춧가루에 볶았다. 맵고 질기다.'],
  aphid_ade:     ['진딧물 단물 에이드',    'drink',  1, { mm_ant_aphids: 2, sugar: 1 },                                  { matk: 0.08, luck: 0.05 }, '#b8e070', '진딧물 단물 알갱이를 물에 풀어 달게 만든 음료.']
};
Object.entries(FOOD82D).forEach(([id, [name, kind, lv, need, fx, c, desc]]) => {
  if (FOODS[id]) return;
  FOODS[id] = { name, kind, lv, need, fee: 0, c, fx, desc }; FOOD_IDS.push(id);
  ITEMS['food_' + id] = { name, v: Math.round(40 + vOfNeed(need) * 1.2), w: 1, icon: 'potion', c, dish: id, g: Math.min(4, lv), desc: `원정 도시락 [${FOOD_KIND[kind]}]. ${desc}` };
  ITEMS['rcp_' + id] = { name: `${name} 레시피`, v: 0, w: 0, icon: 'book', c: '#e8d8b0', recipe: id, g: 3, desc: `사면 바로 도감 「요리」에 적힌다 — ${needTxt(need)}` };
  RECIPE_OF[needKey(need)] = id;
});
