"""모험가 협회 지부 꾸미기(12-01 대표님): 협회 별 문장 간판 · 늘어진 천 배너 둘 · 종 — 픽셀랩 후보(emb · ban · bell)에서 골라 도시 그림(MZ3, 688×384)에 원래 크기로 붙임.
python deco.py <city.png 원본> <출력 city.png> [cut_city1 원본 출력 쌍]"""
import sys
from PIL import Image
EMB, BAN, BELL = 3, 7, 0
# 배너의 작은 별(더하기 꼴로 읽힘)을 지우고 팔각 별 7×7을 새로 찍는다
STAR = ["...#...",
        ".#.#.#.",
        "..###..",
        "###.###",
        "..###..",
        ".#.#.#.",
        "...#..."]
def banner():
    b = Image.open(f'ban/{BAN}.png').convert('RGBA'); px = b.load()
    # 별 자리: 위에서 6 ~ 12줄 가운데 — 금빛 칸을 천 색으로 덮고 새 별
    cloth = None
    for y in range(14, 24):
        p = px[8, y]
        if p[3] and p[0] > p[1] * 2: cloth = p; break
    for y in range(4, 14):
        for x in range(3, 13):
            p = px[x, y]
            if p[3] and p[0] > 150 and p[1] > 90: px[x, y] = cloth
    gold, hi = (214, 160, 64, 255), (255, 226, 140, 255)
    for j, row in enumerate(STAR):
        for i, ch in enumerate(row):
            if ch == '#': px[5 + i - 1 + 1 - 1, 6 + j] = hi if (i == 3 and j == 3) or (i == 3 or j == 3) and abs(i - 3) + abs(j - 3) <= 1 else gold
    # 밤 동굴 마을 불빛에 맞게 조금 어둡게(0.88)
    px2 = b.load()
    for y in range(b.height):
        for x in range(b.width):
            r, g, bb, a = px2[x, y]
            if a: px2[x, y] = (int(r * .88), int(g * .88), int(bb * .88), a)
    return b
def main(src, out, cuts=()):
    c = Image.open(src).convert('RGBA')
    emb = Image.open(f'emb/{EMB}.png').convert('RGBA'); bell = Image.open(f'bell/{BELL}.png').convert('RGBA'); ban = banner()
    places = [(ban, (256, 116)), (ban.transpose(Image.FLIP_LEFT_RIGHT), (378, 116)), (emb, (309, 113)), (bell, (403, 108))]
    for im, xy in places: c.alpha_composite(im, xy)
    c.save(out)
    for a, b in zip(cuts[::2], cuts[1::2]):   # 건물 오린 그림(cut_city1)도 새 그림에서 다시
        old = Image.open(a).convert('RGBA'); n = Image.new('RGBA', old.size)
        m = old.split()[3]; n.paste(c, (0, 0), m)
        for im, xy in places: n.alpha_composite(im, xy)
        n.save(b)
    print('ok', places and [xy for _, xy in places])
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], sys.argv[3:])
