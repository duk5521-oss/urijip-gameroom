"""로봇 식당의 재료·재료 통·음식·조리 기구·손님 그림 만들기: 원본 묶음을 배경 지우고 칸마다 잘라 webp로 저장한다.

사용: python robot-lab/tools/kitchen_art.py .superpowers/art/raw/kitchen .superpowers/art/raw/kitchen2
결과: robot-lab/img/kitchen/<이름>.webp, 벽 장식은 robot-lab/img/world/kitchen/<이름>.webp
  팬 4장, 같은 기구의 여러 모습, 손님의 wait·happy는 자리와 크기가 같다(겹쳐 바꿔 그려도 튀지 않는다)
"""
import os
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from world_art import cut  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "img", "kitchen")
WORLD = os.path.join(os.path.dirname(__file__), "..", "img", "world", "kitchen")
# 첫째 묶음에서 쓰는 칸만 이름을 적는다(None은 안 씀)
FOODS = ["strawberry", None, "cheese", "banana", "choco", "kimchi", None, "pajeon"]
DISHES = [None, "strawberry", None, None, None, None, "kimchi", None, "pajeon"]
FOODS2 = ["dough", "milk", "tomato", "noodle", "egg", "bread", "meat", "rice"]
DISHES2 = ["tomatosoup", "ramen", "pizza", "pasta", "burger", "friedrice"]
DRINKS = ["berrymilk", "bananamilk", "chococake", "mystery"]
WALL = ["window", "potRack", "clock", "spices", "hangLamp", "seatCounter"]


def cells(raw, sheet, cols, rows, pre="sheet"):
    """칸마다 (그림, 칸 안에서의 왼쪽·위 자리는 버리고 잘라 낸 그림)"""
    img = Image.open(os.path.join(raw, f"rl-kitchen-{pre}_{sheet}.png")).convert("RGB")
    cw, ch = img.width / cols, img.height / rows
    bg = "magenta" if sheet.endswith("_magenta") else "green"
    for i in range(cols * rows):
        c, r = i % cols, i // cols
        yield cut(img, (round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)), bg=bg)


def save(img, name, side, out=OUT):
    k = min(1, side / max(img.size))
    img = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    os.makedirs(out, exist_ok=True)
    img.save(os.path.join(out, name + ".webp"), "WEBP", quality=88, method=6, exact=True)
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


def on_feet(imgs):
    """같은 물건의 여러 모습: 맨 아래 5분의 1의 가운데와 바닥을 맞춘다(김이나 반짝임이 있어도 몸이 안 움직인다)"""
    mid = []
    for i in imgs:
        a = np.asarray(i.getchannel("A"))[-i.height // 5:] > 120
        xs = np.nonzero(a.any(0))[0]
        mid.append((xs[0] + xs[-1]) // 2)
    left, right = max(mid), max(i.width - m for i, m in zip(imgs, mid))
    h = max(i.height for i in imgs)
    out = []
    for i, m in zip(imgs, mid):
        b = Image.new("RGBA", (left + right, h))
        b.paste(i, (left - m, h - i.height))
        out.append(b)
    return out


def white_steam(img):
    """초록 배경이 비친 김을 흰빛으로"""
    a = np.asarray(img).astype(float).copy()
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = g > np.maximum(r, b) + 6
    a[..., :3] = np.where(green[..., None], np.maximum(g, 225)[..., None] * [0.97, 0.98, 1.0], a[..., :3])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")


def main(raw, raw2):
    for n, img in zip(FOODS, cells(raw, "foods_magenta", 4, 2)):
        if n:
            save(img, "food-" + n, 200)
    for n, img in zip(FOODS, cells(raw, "bins_magenta", 4, 2)):
        if n:
            save(img, "bin-" + n, 320)
    for n, img in zip(DISHES, cells(raw, "dishes_magenta", 3, 3)):
        if n:
            save(img, "dish-" + n, 400)
    for n, img in zip(["empty", "raw", "golden", "done"], together(list(cells(raw, "pans", 2, 2)), left=True)):
        save(img, "pan-" + n, 320)
    for sheet, names in (("guests1", ["bear", "penguin", "fox"]), ("guests2", ["rabbit", "otter", "tiger"])):
        c = list(cells(raw, sheet, 3, 2))
        for i, n in enumerate(names):
            for pose, img in zip(("wait", "happy"), together([c[i], c[i + 3]])):
                save(img, f"{n}-{pose}", 380)
    two = lambda sheet, cols, rows: list(cells(raw2, sheet, cols, rows, "sheet2"))
    for kind, sheet, names, cols, side in (("food", "foods_magenta", FOODS2, 4, 200), ("bin", "bins_magenta", FOODS2, 4, 320),
                                           ("dish", "dishes_magenta", DISHES2, 3, 400), ("dish", "drinks", DRINKS, 2, 400)):
        for n, img in zip(names, two(sheet, cols, 2)):
            save(white_steam(img) if n == "mystery" else img, f"{kind}-{n}", side)
    m = two("machines", 2, 2)
    for names, imgs, side in ((["mixer", "mixer-on"], m[:2], 380), (["pot", "pot-on"], m[2:], 380),
                              (["oven", "oven-on", "oven-open"], two("oven", 3, 1), 400),
                              (["trash", "trash-open", "trash-full"], two("trash_magenta", 3, 1), 360)):
        for n, img in zip(names, on_feet([white_steam(i) if names[0] != "trash" else i for i in imgs])):
            save(img, n, side)
    for n, img, side in zip(["cover", "cover-big", "tray", "lid"], two("tray", 2, 2), [320, 420, 600, 600]):
        save(img, n, side)
    for n, img in zip(WALL, two("wall_magenta", 3, 2)):
        save(img, n, 420, WORLD)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
