# 파비안 윈더벡(모험가 협회 우편배달부 — 회의 g4 추천 이름) 대화 움직임 지시 — 글자 수 확인용
SUBJ = ("a shy teenage boy mail carrier in a brown flat cap, a wine-red coat with a brass star badge and a wine-red armband, fingerless gloves, "
        "a big leather messenger bag with a paper roll and a blue bottle sticking out, a small wooden parcel crate with a paper tag, cargo trousers, boots")
POSE = ("standing facing the viewer, holding a small wooden parcel crate with a paper tag in both hands in front of his chest, "
        "the messenger bag strap running across his chest, the big messenger bag hanging at his right hip")
HEAD = ("Front-facing portrait: his chest, shoulders, hips, feet and face stay square to the viewer and never turn. "
        "The flat cap stays on his head, the big messenger bag stays hanging at his right hip with its strap across his chest, "
        "and the parcel crate stays in his hands the whole time. ")
TAIL = " Colors stay exactly as in the first frame. Calm, unhurried, continuous movement."
M = {
 'p0': "He stands in place holding the parcel crate in front of his chest and breathes slowly twice: his chest and shoulders rise and fall gently, "
       "his hair under the cap sways slightly, and he blinks once with a shy smile. His hands and feet stay where they are. The last frame matches the first frame.",
 'p1': "Holding the crate with his right hand underneath it, he lifts the paper tag on the front of the crate with his left fingers, tilts his head and reads it carefully, "
       "then nods once, lets the tag fall back against the crate and holds the crate with both hands again.",
 'p2': "He holds the parcel crate out toward the viewer with both hands, his arms stretching forward in front of his chest, with a shy, hopeful smile "
       "and a small bow of his head, then draws the crate back to his chest.",
 'p3': "Supporting the crate with his right arm against his chest, he grips the messenger bag strap on his chest with his left hand, tugs it once to straighten it, "
       "gives a small nod, then holds the crate with both hands again.",
}
if __name__ == '__main__':
    print('subj', len(SUBJ), 'pose', len(POSE))
    for k, v in M.items():
        print(k, len(HEAD + v + TAIL))
