# 빌드 82 (11-29 대표님 「일개미 1번으로」): 3층 개미굴 정원 일개미(plx73/workerant/01) · 부전나비 애벌레(plx74/bluelarva2/b/00 — 11-25 고름) 동작
#   anim74/prep.py와 같은 길 · 장 수는 11-28 규칙(공격 40 · 그 밖 24).  python prep82.py → jobs_in.json, 그다음 node run_anim.mjs 6 → python clean.py
import json, os, subprocess
from PIL import Image
TAIL = " Only this monster: no target, no other creatures, no visual effects, no blood, no sparks, no flashes, no particles, no motion trails. Keep the exact same design, size and colors."
M = [('worker', '../plx73/workerant/01.png', 1, 'a rust-red garden worker ant monster carrying a big white mushroom cap on its back', 'lunges forward and bites with its small jaws, the mushroom stays on its back', 'walks forward in place with natural six-legged steps'),
     ('larva', '../plx74/bluelarva2/b/00.png', 0, 'a plump pale blue-white butterfly caterpillar monster with black spots and short antennae', 'rears up its front body and slams down forward with a short wriggle', 'crawls forward in place with a natural wriggling caterpillar motion')]
refs = json.load(open('refs.json')) if os.path.exists('refs.json') else {}; J = []
for k, src, flip, subj, atk, mv in M:
    im = Image.open(src).convert('RGBA')
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)   # 왼쪽(파티 쪽)을 보게
    if max(im.size) < 132: c = Image.new('RGBA', (132, 132)); c.alpha_composite(im, ((132 - im.width) // 2, 132 - im.height - 6)); im = c
    p = f'first/{k}.png'; im.save(p)
    if k not in refs: refs[k] = subprocess.run(['D:/Tools/nodejs/node', 'up.mjs', p], capture_output=True, text=True).stdout.strip(); json.dump(refs, open('refs.json', 'w'), indent=0)
    ref = refs[k]; s = subj + ', pixel art, side view, facing left'
    J.append({'mon': k, 'row': 'idle', 'frames': 24, 'first': ref, 'last': ref, 'dir': 'west', 'subject': s, 'seed': 1, 'desc': 'Idle loop: breathes and moves slightly in place, natural small motion, loops back to the start pose.' + TAIL})
    J.append({'mon': k, 'row': 'walk', 'frames': 24, 'first': ref, 'last': ref, 'dir': 'west', 'subject': s, 'seed': 2, 'desc': f'Movement loop: {mv}, loops back to the start pose.' + TAIL})
    J.append({'mon': k, 'row': 'atk', 'frames': 40, 'first': ref, 'dir': 'west', 'subject': s, 'seed': 3, 'desc': f'Attack toward the left: it {atk}, then returns to the start pose and holds still for the last few frames.' + TAIL})
    print(k, ref, im.size, flush=True)
json.dump(J, open('jobs_in.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(J))
