# 마르타 펜로크 대화 움직임 지시(픽셀랩 animate_image_pixminimax) — 글자 수 확인용
SUBJ = ("a young woman cargo manager with a short auburn bob and a pencil tucked in her hair, a white shirt with rolled sleeves under a wine-red vest "
        "with a brass star badge, a wine-red armband, brown leather gloves, a rolled parchment cargo list, a leather satchel, brown cargo trousers, laced boots")
POSE = ("standing facing the viewer, her right hand holding a tall rolled parchment scroll upright against her right shoulder, her left hand gripping "
        "the satchel strap in front of her chest, the satchel at her left hip, a small blue mana lantern and cargo tags hanging from her belt")
HEAD = ("Front-facing portrait: her chest, shoulders, hips, feet and face stay square to the viewer and never turn. "
        "The leather satchel stays hanging at her left hip, the small blue mana lantern stays on the front of her belt, the cargo tags stay hanging at her right hip "
        "and the pencil stays tucked in her hair the whole time. ")
TAIL = " Colors stay exactly as in the first frame. Calm, unhurried, continuous movement."
M = {
 'm0': "She stands in place holding the rolled scroll and the satchel strap and breathes slowly twice: her chest and shoulders rise and fall gently, "
       "her short hair sways slightly, and she blinks once with a calm, confident look. Her hands stay where they are and her feet never move. The last frame matches the first frame.",
 'm1': "She brings the rolled parchment scroll down in front of her chest, takes its lower end in her left hand and unrolls it downward to read the cargo list, "
       "runs her eyes down it and gives one short nod, then rolls it back up, holds it upright against her right shoulder again and grips the satchel strap with her left hand as at the start.",
 'm2': "Keeping the scroll upright in her right hand, she lets go of the satchel strap and raises her left hand palm up in front of her chest, "
       "bouncing it slightly twice as if weighing a heavy load, with one eyebrow raised in a skeptical look, then grips the satchel strap again.",
 'm3': "Keeping the scroll upright in her right hand, she lets go of the satchel strap, raises her left hand beside her left shoulder in front of her body "
       "and jerks her thumb out to her left side, pointing sideways with a brisk nod, then lowers her hand and grips the satchel strap again.",
}
if __name__ == '__main__':
    print('subj', len(SUBJ), 'pose', len(POSE))
    for k, v in M.items():
        print(k, len(HEAD + v + TAIL))

# 2차: 무게 가늠 — 1차 m2a(47)는 인물 전체가 21칸 미끄러짐, m2b(13)는 팔을 옆으로 내미는 설명 몸짓, m2c(29)는 1.3초 멈춤 뒤 손이 한 장에 튀어 오름 → 손을 오므려 위아래로 두 번
M['m4'] = ("Keeping the scroll upright in her right hand, she lets go of the satchel strap, cups her left hand palm up in front of her chest "
           "and slowly moves it up and down twice as if feeling the weight of an invisible heavy parcel, one eyebrow raised in a skeptical look, "
           "then grips the satchel strap again.")
