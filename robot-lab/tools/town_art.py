"""드론 배달 마을의 새 이웃·택배 속 선물 그림 만들기: 원본 묶음을 배경 지우고 칸마다 잘라 webp로 저장한다.

사용: python robot-lab/tools/town_art.py .superpowers/art/raw/town
결과: robot-lab/img/town/<이름>.webp (이웃의 wait·happy는 발밑과 크기가 같다). 건물·소품·땅은 world_art.py town
"""
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from world_art import cut  # noqa: E402
from kitchen_art import together  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "img", "town")
GIFTS = ["bakery", "fire", "diving", "star", "camp", "farm", "taekwondo", "library", "vet"]


def cells(raw, sheet, cols, rows, bg="green"):
    img = Image.open(os.path.join(raw, f"rl-town-sheet_{sheet}.png")).convert("RGB")
    cw, ch = img.width / cols, img.height / rows
    return [cut(img, (round(i % cols * cw), round(i // cols * ch), round((i % cols + 1) * cw), round((i // cols + 1) * ch)), bg=bg) for i in range(cols * rows)]


def save(img, name, side):
    k = min(1, side / max(img.size))
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6, exact=True)
    print(name, img.size)


def main(raw):
    c = cells(raw, "neighbors", 3, 2)
    for i, n in enumerate(["raccoon", "owl", "puppy"]):
        for pose, img in zip(("wait", "happy"), together([c[i], c[i + 3]])):
            save(img, f"{n}-{pose}", 380)
    for n, img in zip(GIFTS, cells(raw, "gifts", 3, 3, "flat")):
        save(img, "gift-" + n, 240)
    save(cells(raw, "props", 3, 3)[4], "parcel", 240)


if __name__ == "__main__":
    main(sys.argv[1])
