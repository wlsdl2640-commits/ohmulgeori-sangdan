# 전사(남, 우리 모험가 1차) 대화 대기 지시 — 글자 수 확인용. 기본 그림 w0 = warrior_sw3 3-6(오른손을 폼멜에) 1/3
SUBJ = ("a human warrior with brown hair under a round steel helmet with a wide riveted brim, a red scarf, a cream shirt under a brown leather vest, "
        "brown leather gloves, a short sword with a round steel pommel in a brown leather scabbard at his right hip, a round wooden shield with a steel rim")
POSE = ("standing facing the viewer with a calm smile, his right hand resting on the pommel of the sword sheathed at his right hip, "
        "his left arm holding the round wooden shield at his left side")
HEAD = ("Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn. "
        "The steel helmet stays on his head, the sheathed sword stays at his right hip under his right hand and the shield stays on his left arm the whole time. ")
TAIL = " Colors stay exactly as in the first frame. Calm, unhurried, continuous movement."
M = {
 'w0': "He stands in place and breathes slowly twice: his chest and shoulders rise and fall gently, the loose end of his red scarf sways slightly, "
       "and he blinks once with a calm smile. His right hand stays resting on the sword pommel, his left arm keeps the shield still, and his feet never move. "
       "The last frame matches the first frame.",
}
if __name__ == '__main__':
    print('subj', len(SUBJ), 'pose', len(POSE))
    for k, v in M.items():
        print(k, len(HEAD + v + TAIL))
