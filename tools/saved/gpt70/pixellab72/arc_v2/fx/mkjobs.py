# 궁수 1차 스킬 효과 시안 — 도적 1차(rog_v1/fx/jobs_in.json) 부탁 글 형식 그대로. 직업 색 묶음: 바람빛 흰 청록 · 잎 초록 · 따뜻한 호박색
import json
STY = 'upload:4e9bc801-419c-4c93-b15b-0025d0ababf3'
ART = (" Detailed 16-bit pixel art in the same art style and palette mood as the reference swamp monster: solid parts (arrow shafts, feathers, leaves, dust, pebbles) have bold dark outlines and 3-4 step shading; glowing energy parts are bright with a hot near-white core fading to saturated color, crisp stepped pixel edges, no blur. Layered composition: a bright core shape, secondary shapes, and small scattered particles. No crosses, no star symbols, no religious symbols, no letters or runes. Only the effect: no characters, no people, no silhouettes, no creatures, no bow, no hands, no text, transparent background.")
V = {
 '_a': " Restrained version: compact size, fewer particles, small glow core, muted leaf green, pale wind-white and soft amber colors, clean readable shape.",
 '':   "",
 '_c': " Flashy version: bigger and brighter, extra layered secondary wind arcs, more feathers and particles, strong hot white core with vivid leaf green, wind teal and golden amber gradient, rich trailing particles, but still crisp pixel art.",
 '_d': " Ultimate version: huge and spectacular, filling most of the frame, three layered stages, many wind streaks, feathers and leaf particles, strong hot white core with vivid saturated green, teal and gold gradient, afterimage streaks, still crisp pixel art.",
}
S = {
 'shoot':  "a single arrow in flight to the right: a slim wooden arrow with green feather fletching and a steel tip, a thin pale wind streak trailing behind it, two tiny curling air wisps.",
 'aimed':  "a precise aimed arrow shot flying to the right: a slim arrow wrapped in a tight spiral of pale green wind, a bright amber glint flash at the arrowhead, a long straight thin focus line trailing behind.",
 'double': "two arrows flying to the right one after another, slightly offset in height, each with a short pale green wind streak trail, small air puffs between them.",
 'poison': "a poison arrow flying to the right: a slim arrow with a sickly green dripping venom-coated tip, a trail of small toxic green bubbles and drops falling below it, faint purple-green mist.",
 'rain':   "a volley of many arrows falling diagonally from the upper left down to the ground on the right, each arrow with a thin pale streak, small dust puffs where they hit the ground, a flat area on the ground.",
 'pierce': "a piercing shot flying to the right: a long straight lance of bright wind energy with an arrow at its tip, two spiral air rings wrapped around the shaft, a sharp conical shockwave in front, small sparks.",
 'triple': "three arrows flying to the right in a narrow fan spread, upper, middle and lower, each with a short pale green wind streak trail, a small burst of air at the point where they split.",
 'storm':  "a storm of arrows: a swirling gust of green-white wind in the sky raining many glowing arrows straight down onto the ground, leaves whirling in the wind, a wide ring of dust on the ground.",
 'flash':  "a flash arrow impact: a bright blinding burst of golden-white light exploding at an arrowhead, short radiating light rays, a round glare halo, small sparkling motes drifting out.",
 'hit':    "an arrow impact hit spark: a small sharp burst where an arrow strikes, splintered wood chips and torn green feathers flying back, a short white impact flash and a puff of pale dust.",
}
J = []; seed = 2101
for k, s in S.items():
    for v, vt in V.items():
        J.append({'key': k + v, 'tool': 'create_image_pro', 'n': 1, 'args': {
            'description': "Game skill effect sprite, side view: " + s + vt + ART,
            'width': 256, 'height': 144, 'no_background': True, 'style_image_url': STY, 'seed': seed}}); seed += 1
json.dump(J, open('jobs_in.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(J))
