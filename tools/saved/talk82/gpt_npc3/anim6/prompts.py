# 톰 하빅 대화 움직임 지시(픽셀랩 animate_image_pixminimax) — 글자 수 확인용
SUBJ = ("a stocky bearded mushroom forager in a frayed straw hat with a brown band, a bushy brown beard, an olive shirt under a patched brown vest, "
        "leather gloves, a big wicker basket on his back heaped with red, orange and blue spotted mushrooms, a sickle in his belt, patched olive trousers, brown boots")
POSE = ("standing facing the viewer with a warm closed-mouth smile, both gloved hands folded together in front of his belly, the wicker basket on his back "
        "sticking out past both shoulders, the sickle tucked in his belt at his left hip with its blade curving down")
HEAD = ("Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn. "
        "The straw hat stays on his head, the big wicker basket stays on his back heaped with mushrooms, and the sickle stays tucked in his belt at his left hip the whole time. ")
TAIL = " Colors stay exactly as in the first frame. Calm, unhurried, continuous movement."
M = {
 't0': "He stands in place with his gloved hands folded in front of his belly and breathes slowly twice: his chest and shoulders rise and fall gently, "
       "his bushy beard shifts slightly, and he blinks once, keeping his warm closed-mouth smile. His hands stay folded and his feet never move. The last frame matches the first frame.",
 't1': "He unfolds his hands, reaches his right hand up over his right shoulder into the basket and picks one big red mushroom with white spots, "
       "brings it down in front of his chest and holds it up with both gloved hands to show it to the viewer with a proud smile, "
       "then reaches back up over his right shoulder, puts the same mushroom back into the basket, and folds his hands in front of his belly again. "
       "The basket stays heaped with mushrooms the whole time.",
 't2': "He unfolds his hands, raises his right hand up beside his head on his own right side with the big gloved palm open toward the viewer "
       "and waves it from side to side three times with a friendly grin, then lowers it and folds his hands in front of his belly again. "
       "His left hand stays resting in front of his belly.",
 't3': "He tilts his head back a little and laughs heartily with his mouth open, his shoulders shaking, while he pats his round belly twice with both gloved hands, "
       "then his laugh settles back into a warm closed-mouth smile and he folds his hands in front of his belly again.",
}
if __name__ == '__main__':
    print('subj', len(SUBJ), 'pose', len(POSE))
    for k, v in M.items():
        print(k, len(HEAD + v + TAIL))

# 2차: 버섯 꺼내기 — 1차(t1a · t1b · t1c)는 손을 어깨 너머 뒤로 뻗을 때 셋 다 몸이 3/4으로 돎 → 손을 「귀 옆으로 곧게 위로」, 버섯 더미는 「머리 옆으로 솟아 있음」
M['t4'] = ("Without turning his body, he unfolds his hands and raises his right hand straight up beside his right ear, where the heap of mushrooms pokes up out of the basket next to his head, "
           "and plucks one big red mushroom with white spots from the top of the heap. He brings it down in front of his chest and holds it up with both gloved hands to show it to the viewer with a proud grin, "
           "then raises it straight back up beside his right ear, sets it back on top of the heap, and folds his hands in front of his belly again. The basket stays heaped with mushrooms the whole time.")

# 3차: 바구니로 손을 뻗으면(1차 · 2차 여섯 벌) 모두 몸이 3/4으로 돎 → 손이 몸 앞에만 머무는 두 가지
M['t5'] = ("He unfolds his hands, pulls a small red mushroom with white spots out of the flap pocket on the lower front of his vest below his belt on his right side, "
           "holds it up in front of his chest with both gloved hands to show it to the viewer with a proud grin, then tucks the same mushroom back into the same vest pocket "
           "and folds his hands in front of his belly again. His hands stay in front of his body and the flap pocket stays on his vest the whole time.")
M['t6'] = ("He unfolds his hands, hooks both thumbs under the two leather shoulder straps on his chest and hitches the heavy basket up on his back with a little bounce of his shoulders, "
           "so the heap of mushrooms on top jiggles, and grins proudly at the viewer; then he lets go of the straps and folds his hands in front of his belly again.")
