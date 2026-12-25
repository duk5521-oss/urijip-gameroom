"""로봇 식당의 재료·재료 통·음식·팬·손님 그림 만들기: 원본 묶음을 배경 지우고 칸마다 잘라 webp로 저장한다.

사용: python robot-lab/tools/kitchen_art.py .superpowers/art/raw/kitchen
결과: robot-lab/img/kitchen/<이름>.webp
  팬 4장은 모두 같은 자리·크기, 손님의 wait·happy는 발밑과 크기가 같다(겹쳐 바꿔 그려도 튀지 않는다)
"""
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from world_art import cut  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "img", "kitchen")
FOODS = ["strawberry", "blueberry", "cheese", "banana", "choco", "kimchi", "honey", "pajeon"]
DISHES = ["plain", "strawberry", "blueberry", "cheese", "banana", "choco", "kimchi", "honey", "pajeon"]


def cells(raw, sheet, cols, rows):
    """칸마다 (그림, 칸 안에서의 왼쪽·위 자리는 버리고 잘라 낸 그림)"""
    img = Image.open(os.path.join(raw, f"rl-kitchen-sheet_{sheet}.png")).convert("RGB")
    cw, ch = img.width / cols, img.height / rows
    bg = "magenta" if sheet.endswith("_magenta") else "green"
    for i in range(cols * rows):
        c, r = i % cols, i // cols
        yield cut(img, (round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)), bg=bg)


def save(img, name, side):
    k = min(1, side / max(img.size))
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6, exact=True)
    print(name, img.size)


def together(imgs, left=False):
    """같은 크기 판에 발밑을 맞춰(가로는 가운데 또는 왼쪽) 올린다"""
    w, h = max(i.width for i in imgs), max(i.height for i in imgs)
    out = []
    for i in imgs:
        b = Image.new("RGBA", (w, h))
        b.paste(i, (0 if left else (w - i.width) // 2, h - i.height))
        out.append(b)
    return out


def main(raw):
    for n, img in zip(FOODS, cells(raw, "foods_magenta", 4, 2)):
        save(img, "food-" + n, 200)
    for n, img in zip(FOODS, cells(raw, "bins_magenta", 4, 2)):
        save(img, "bin-" + n, 320)
    for n, img in zip(DISHES, cells(raw, "dishes_magenta", 3, 3)):
        save(img, "dish-" + n, 400)
    for n, img in zip(["empty", "raw", "golden", "done"], together(list(cells(raw, "pans", 2, 2)), left=True)):
        save(img, "pan-" + n, 320)
    for sheet, names in (("guests1", ["bear", "penguin", "fox"]), ("guests2", ["rabbit", "otter", "tiger"])):
        c = list(cells(raw, sheet, 3, 2))
        for i, n in enumerate(names):
            for pose, img in zip(("wait", "happy"), together([c[i], c[i + 3]])):
                save(img, f"{n}-{pose}", 380)


if __name__ == "__main__":
    main(sys.argv[1])
