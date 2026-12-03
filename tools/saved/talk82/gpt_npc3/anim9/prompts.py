# 마법사(여, 우리 모험가 1차) 대화 움직임 지시 — 글자 수 확인용
SUBJ = ("an elf woman mage with a long silver braid and violet eyes, a tall blue pointed hat with a white feather and a gold buckle, "
        "a blue robe and hooded cape with pale rune trim, a leather satchel with two potion bottles, brown boots, "
        "a tall wooden staff topped with a purple orb in a gold diamond frame")
POSE = ("standing facing the viewer with a gentle smile, her right hand touching the brim of her hat, her left hand holding the tall staff upright "
        "at her left side, the satchel with two potion bottles at her right hip")
HEAD = ("Front-facing portrait: her chest, shoulders, hips, feet and face stay square to the viewer and never turn. "
        "The pointed hat stays on her head, the satchel with its potion bottles stays at her right hip and the staff stays in her left hand the whole time. ")
TAIL = " Colors stay exactly as in the first frame. Calm, unhurried, continuous movement."
M = {
 'z0': "She stands in place and breathes slowly twice: her chest and shoulders rise and fall gently, her silver braid and the feather on her hat sway slightly, "
       "and she blinks once with a gentle smile. Her right hand stays at the hat brim, her left hand keeps holding the staff upright, and her feet never move. "
       "The last frame matches the first frame.",
 'z1': "Keeping her right hand at the hat brim, she lifts the staff a little with her left hand; the purple orb on top glows brighter with a soft violet light "
       "and a few tiny sparkles, then the glow fades and she lowers the staff back to where it was.",
 'z2': "She tugs the brim of her hat down a little with her right hand and gives a playful wink with a small nod, then pushes the brim back up to where it was, "
       "her left hand keeping the staff upright.",
 'z3': "She lowers her right hand from the hat brim to the satchel at her right hip, pulls out a small red potion bottle, holds it up in front of her chest "
       "and gives it a little shake with a knowing smile, then puts the same bottle back into the satchel and raises her right hand back to the hat brim.",
}
if __name__ == '__main__':
    print('subj', len(SUBJ), 'pose', len(POSE))
    for k, v in M.items():
        print(k, len(HEAD + v + TAIL))
