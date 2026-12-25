"""지역 그림(땅 무늬·물체) 만들기: 원본 그림을 키잉·자르기·채도 낮추기 해서 webp로 저장한다.

사용: python robot-lab/tools/world_art.py <지역> <원본 폴더>
  예: python robot-lab/tools/world_art.py mars .superpowers/art/raw/mars
결과: robot-lab/img/world/<지역>/*.webp, 공통 물체는 robot-lab/img/world/common/*.webp

원본(초록 #00FF00 배경, 땅 무늬만 배경 없음):
  rl-<지역>-tile_<무늬>.png     정사각 땅 무늬(이어 붙임)
  rl-<지역>-sheet_<묶음>.png    여러 물체를 격자로 한 장에(SHEETS 순서대로)
  rl-<지역>-vine_magenta.png    덩굴(초록 물체라 자홍 배경)
"""
import os
import sys
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from key import key  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "img", "world")

# 지역별: 땅 무늬 이름, 격자 묶음(가로 칸, 세로 칸, 칸마다 이름. None은 버림, "common/"은 공통 폴더)
REGIONS = {
    "mars": {
        "tiles": ["redsoil", "dune", "crater", "metal", "ice"],
        "sheets": {
            "blocks": (3, 3, ["rock", "cliff", "boulder", "ice1", "ice2", "ledge", "pit", "sample", "buried"]),
            "landmarks": (3, 2, ["lander", "radar", "solar", "mesa", "rover", "crate"]),
            "toys": (3, 3, ["rollingRock", "dustDevil", "oldProbe", "geyser", "geyserOn", "ramp", "windVent", "peak", "stones"]),
            "common": (2, 2, ["common/box", None, "common/grease", None]),   # 덩굴은 초록 위 초록이라 자홍 배경 그림을 쓴다. 힌트 돌은 안 씀
            "ambient": (2, 1, ["miniRover", "tumbleweed"]),   # 배경 생명(fx.js가 돌아다니게 한다)
        },
        "vine": "common/vine",
    },
    # 화성에 나중에 더한 그림(색이 다른 바위·수정·기지 시설·바닥 장식). 먼저 만든 그림을 다시 만들지 않게 따로 둔다
    "mars2": {
        "as": "mars",
        "tiles": ["crystal", "basesoil"],
        "sheets": {
            "rocks2": (3, 2, ["rockDark", "rockStripe", "rockCrystal", "mushroom", "cliffStripe", "rockPebble"]),
            "crystals": (3, 2, ["crystalBig", "crystalAmber", "crystalBlue", "meteorite", "lavaTube", "shards"]),
            "base_magenta": (3, 2, ["greenhouse", "containers", "charger", "lampPost", "drone", "flag"]),   # 온실 식물이 초록이라 자홍 배경
            "decals": (3, 2, ["dPad", "dTracks", "dSalt", "dPebbles", "dBlueSand", "dHazard"]),   # 바닥에 납작하게 까는 장식
        },
        "blend": 90,
    },
    "sea": {
        "tiles": ["coral", "kelp", "wreck", "vent", "trench"],
        "sheets": {
            "coral": (3, 2, ["coral1", "coral2", "coral3", "coralwall", "boulder", "ledge"]),
            "toys": (3, 3, ["jelly", "crab", "bubbler", "fishes", "clam", "anemone", "current", "stones", "peak"]),
            "rocks": (3, 2, ["submarine", "chimney", "debris", "lavarock", "trenchrock", "basalt"]),
            "kelp_magenta": (2, 2, ["kelp1", "kelp2", "kelp3", "seagrass"]),   # 초록 식물이라 자홍 배경
        },
        "blend": 90,   # 땅 무늬 끝 90px을 반대쪽 끝과 섞어 이음매를 없앤다
        "singles": {"shipwreck": "rl-sea-shipwreck.png"},
    },
    # 로봇 식당. 재료·음식·팬·손님은 kitchen_art.py
    "kitchen": {
        "tiles": ["tile", "frost", "plank", "carpet", "grass", "slick"],
        "sheets": {
            "walls": (3, 2, ["wallTile", "wallFrost", "wallShelf", "wallHall", "counter", "stove"]),
            "furniture": (3, 2, ["oven", "bigFridge", "shelfTower", "cakeTable", "table", "batter"]),
            "garden_magenta": (3, 2, ["hedge", "greenhouse", "flowerbed", "flowerbedOn", "tomato", "beehive"]),
            "toys": (3, 3, ["toaster", "pot", "dishes", "iceBlock", "crate", "mouse", "cat", "bee", "windVent"]),
            "decals": (3, 2, ["dRug", "dFlour", "dPaws", "dMat", "dFrost", "dPetals"]),
        },
        "blend_by": {"grass": 90, "slick": 90, "plank": 60},   # 네모 타일·카펫 무늬는 섞으면 칸이 어긋나서 그대로 잇는다
        "x_by": {"cakeTable": (0, 630), "table": (630, 1000)},   # 칸을 넘는 큰 물체의 가로 범위(px)
        "soft_off": {"windVent"},
        "tone_by": {"tile": (0.55, 0.88), "grass": (0.62, 0.86), "carpet": (0.8, 1.05), "slick": (0.9, 0.98)},
    },
    # 식당에 나중에 더한 소품(낮은 턱, 조리대 두 가지, 홀·창고·텃밭 꾸미기)
    "kitchen2": {
        "as": "kitchen",
        "tiles": [],
        "sheets": {"extras_magenta": (3, 3, ["ledge", "counterSink", "counterBread", "palm", "lamp", "iceCream", "barrels", "fountain", "wheelbarrow"])},
    },
    # 드론 배달 마을. 이웃과 택배 속 선물은 town_art.py, 공원 풀밭은 식당 텃밭 풀(kitchen/grass)을 같이 쓴다
    "town": {
        "tiles": ["paving", "sand", "brick", "roof", "water"],
        "sheets": {
            "houses1": (2, 2, ["bakery", "fire", "diving", "vet"]),
            "houses2_magenta": (2, 2, ["star", "camp", "farm", "elevator"]),
            "houses3": (2, 2, ["taekwondo", "library", "post", "clock"]),
            "nature_magenta": (3, 3, ["hedge", "tree", "bigTree", "catTree", "reeds", "flowerbed", "flowerbedOn", "bench", "boat"]),
            "props": (3, 3, ["wall", "fence", "lampPost", "mailShelf", None, "pinwheel", "laundry", None, "car"]),
            "surprises": (3, 3, ["duck", "duckling", "cat", "catHappy", "smokeBin", "bell", "trampoline", "pigeons", "windVent"]),
            "extras_magenta": (3, 2, ["statue", "bridgeRail", "ledge", "wallIvy", "railing", "planter"]),
            "decals_magenta": (3, 2, ["dCrosswalk", "dLeaves", "dPuddle", "dMat", "dPetals", "dChalk"]),
        },
        "blend_by": {"sand": 90, "water": 90},
        "leafy": {"bakery", "vet", "library", "clock", "post", "pinwheel"},   # 초록 배경 위에 초록 잎·날개가 있는 그림
        "soft_off": {"windVent"},
        "tone_by": {"paving": (0.8, 0.86), "roof": (0.6, 0.84), "brick": (0.72, 0.86), "sand": (0.75, 0.9), "water": (0.85, 0.92)},
    },
}

# 세계는 로봇보다 채도 한 단계 낮게(설계서). 숨은 파츠 상자는 눈에 띄게 그대로
TILE_COLOR, TILE_BRIGHT = 0.8, 0.92
TILE_BRIGHT_BY = {"metal": 0.8}   # 밝은 금속 바닥은 흰 로봇이 묻혀서 조금 더 어둡게
SPRITE_COLOR = 0.85
POP = {"common/box"}
# 반투명 물체(먼지 회오리·김): 초록과 섞인 픽셀을 이 색과 초록 사이 어디쯤인지로 알파를 다시 잰다
SOFT = {"dustDevil": (205, 120, 70), "geyserOn": (240, 246, 250), "windVent": (236, 242, 248), "tumbleweed": (205, 115, 60), "current": (225, 245, 255)}
BG = np.array([4, 250, 3], float)


def soft_key(img, fg):
    """초록 키잉 + 반투명 보정: 알파 = max(초록 키잉 알파, 색 fg 쪽으로 간 정도), 색은 초록을 빼고 되살린다"""
    base = key(img, crop=False)
    c = np.asarray(img.convert("RGB")).astype(float)
    F = np.array(fg, float)
    d = F - BG
    proj = np.clip(((c - BG) @ d) / (d @ d), 0, 1)
    a = np.maximum(np.asarray(base.getchannel("A")) / 255.0, proj)
    a = np.where(a < 0.08, 0, a)
    rgb = (c - (1 - a[..., None]) * BG) / np.maximum(a[..., None], 1e-3)
    rgb[..., 1] = np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) * (fg[1] / max(fg[0], fg[2])) + 8)   # 남은 초록 빼기
    out = np.dstack([rgb.clip(0, 255), a * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")
MAX_SPRITE = 560   # 긴 변 상한(px). 큰 볼거리도 화면에서 이 정도면 충분
MAX_BY = {"shipwreck": 1100}   # 9칸짜리 난파선은 크게


def tone(img, color, bright=1.0):
    a = img.getchannel("A") if img.mode == "RGBA" else None
    rgb = ImageEnhance.Color(img.convert("RGB")).enhance(color)
    if bright != 1.0:
        rgb = ImageEnhance.Brightness(rgb).enhance(bright)
    if a is None:
        return rgb
    rgb.putalpha(a)
    return rgb


def fit(img, side):
    k = side / max(img.size)
    return img if k >= 1 else img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)


def save(img, name, region):
    path = os.path.join(OUT, name + ".webp") if name.startswith("common/") else os.path.join(OUT, region, name + ".webp")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, "WEBP", quality=86, method=6, exact=True)
    print(os.path.normpath(path), img.size)


def seam(a):
    """이음매 차이 / 안쪽 이웃 차이(1에 가까울수록 이음매가 안 보임)"""
    a = np.asarray(a.convert("RGB")).astype(float)
    inner = (np.abs(np.diff(a, axis=1)).mean() + np.abs(np.diff(a, axis=0)).mean()) / 2
    edge = (np.abs(a[:, 0] - a[:, -1]).mean() + np.abs(a[0] - a[-1]).mean()) / 2
    return edge / inner


def deolive(img):
    """바닥 장식의 흙 테두리에 비친 초록 빼기: 붉은 기가 있는 픽셀은 초록이 붉은색의 0.74배를 못 넘게"""
    a = np.array(img).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    warm = np.maximum(r, g) > b * 1.55
    a[..., 0] = np.where(warm, np.maximum(r, g * 0.95), r)
    a[..., 1] = np.where(warm, np.minimum(g, a[..., 0] * 0.74), g)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


# 바닥 장식 가장자리를 안쪽으로 스러지게 하는 폭(px, 원본 크기에서). 없는 것(자갈·철판)은 그대로
FEATHER = {"dPad": 7, "dTracks": 16, "dSalt": 16, "dBlueSand": 24}


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def feather(img, name):
    """테두리(초록이 비친 자리)를 지우며 안쪽으로 부드럽게 스러지게 한다. 크기는 그대로.
    바퀴 자국은 양 끝을 길게(이어 붙이는 자리), 위아래 흙도 넓게 흐려서 자국만 땅에 남긴다"""
    r = FEATHER.get(name)
    if not r:
        return img
    a = np.array(img).astype(float)
    pad = np.pad(a[..., 3], r * 3)
    soft = np.asarray(Image.fromarray(pad.astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)[r * 3:-r * 3, r * 3:-r * 3] / 255
    k = smooth((soft - 0.6) / 0.38)
    if name == "dTracks":
        h, w = k.shape
        x, y = np.arange(w) / w, np.arange(h) / h
        k = k * smooth(np.minimum(x, 1 - x) / 0.3)[None, :] * smooth(np.minimum((y - 0.06) / 0.2, (0.96 - y) / 0.2))[:, None]
    a[..., 3] *= k
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA")


def seamless(img, m):
    """양끝 m px을 서로 겹쳐 섞어 이어 붙여도 줄이 안 보이게(그림은 m만큼 작아진다)"""
    a = np.asarray(img.convert("RGB")).astype(float)
    k = np.linspace(0, 1, m)
    k = k * k * (3 - 2 * k)
    for ax in (0, 1):
        a = np.moveaxis(a, ax, 0)
        n = len(a) - m
        w = k[:, None, None]
        head = a[:m] * w + a[n:] * (1 - w)
        a = np.moveaxis(np.concatenate([head, a[m:n]]), 0, ax)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def components(mask):
    """8방향으로 이어진 덩어리 번호(0은 빈 곳)와 덩어리 수. mask는 작은 bool 배열"""
    lab = np.zeros(mask.shape, int)
    n = 0
    h, w = mask.shape
    for y0, x0 in zip(*np.nonzero(mask)):
        if lab[y0, x0]:
            continue
        n += 1
        lab[y0, x0] = n
        stack = [(y0, x0)]
        while stack:
            y, x = stack.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not lab[yy, xx]:
                        lab[yy, xx] = n
                        stack.append((yy, xx))
    return lab, n


def flat_key(img):
    """초록 배경 위 초록 잎·날개도 살리는 키잉: 아주 진한 배경 초록만 지우고, 초록 빼기는 배경에 닿은 가장자리 3px에만"""
    c = np.asarray(img.convert("RGB")).astype(float)
    ex = c[..., 1] - np.maximum(c[..., 0], c[..., 2])
    a = 1 - np.clip((ex - 110) / 100, 0, 1)
    near = np.asarray(Image.fromarray(((a < 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))) > 0
    lim = np.maximum(c[..., 0], c[..., 2])
    out = c.copy()
    out[..., 1] = np.where(near, np.minimum(c[..., 1], lim + 6), c[..., 1])
    return Image.fromarray(np.dstack([out, a * 255]).clip(0, 255).astype(np.uint8), "RGBA")


def cut(sheet, box, fg=None, margin=64, step=4, bg="green"):
    """격자 칸(box)의 물체: 칸보다 넓게 잘라 키잉하고, 무게중심이 칸 안에 있는 덩어리만 남긴다
    (물체가 칸 끝을 살짝 넘어도 잘리지 않고, 옆 칸 물체 조각은 빠진다)"""
    x0, y0, x1, y1 = box
    ex = (max(0, x0 - margin), max(0, y0 - margin), min(sheet.width, x1 + margin), min(sheet.height, y1 + margin))
    img = flat_key(sheet.crop(ex)) if bg == "flat" else soft_key(sheet.crop(ex), fg) if fg else key(sheet.crop(ex), bg, crop=False)
    a = np.asarray(img.getchannel("A"))
    h, w = a.shape
    small = a[: h - h % step, : w - w % step].reshape(h // step, step, w // step, step).max(axis=(1, 3)) > 40
    lab, n = components(small)
    keep = np.zeros(small.shape, bool)
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        cx, cy = ex[0] + (xs.mean() + 0.5) * step, ex[1] + (ys.mean() + 0.5) * step
        if x0 <= cx < x1 and y0 <= cy < y1:
            keep |= lab == i
    # 남길 덩어리를 한 칸 넓혀(가장자리 반투명 픽셀 보존) 원래 크기로
    grow = keep.copy()
    grow[1:] |= keep[:-1]; grow[:-1] |= keep[1:]; grow[:, 1:] |= grow[:, :-1].copy(); grow[:, :-1] |= grow[:, 1:].copy()
    full = np.zeros((h, w), bool)
    full[: grow.shape[0] * step, : grow.shape[1] * step] = grow.repeat(step, 0).repeat(step, 1)
    out = np.asarray(img).copy()
    out[..., 3] = np.where(full, out[..., 3], 0)
    img = Image.fromarray(out, "RGBA")
    return img.crop(img.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())


def plain_wood(img):
    """밀 수 있는 상자: 숨은 파츠 상자(주황·하늘색 빛)와 헷갈리지 않게 수수한 나무·올리브색으로.
    하늘색 빛줄은 꺼진 회색 홈으로, 주황 나무와 노란 손잡이는 누런 올리브 나무색으로 바꾼다"""
    a = img.getchannel("A")
    hsv = np.asarray(img.convert("RGB").convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1], hsv[..., 2]
    cyan = (h > 150) & (h < 230) & (s > 60)
    warm = (h < 70) | (h > 340)
    h2 = np.where(warm, 38, h)                       # 주황·노랑 → 올리브빛 나무
    s2 = np.where(cyan, s * 0.15, s * 0.6)
    v2 = np.where(cyan, v * 0.45, np.where(warm, v * 0.7, v * 0.88))
    out = np.dstack([h2 * 255 / 360, s2, v2]).clip(0, 255).astype(np.uint8)
    rgb = Image.fromarray(out, "HSV").convert("RGB")
    rgb.putalpha(a)
    return rgb


def ice_steam(img):
    """솟는 간헐천: 김 기둥의 민트빛(초록 키잉 흔적)과 보라 테두리를 흰빛·얼음 파랑으로. 붉은 바위(따뜻한 색)는 그대로"""
    a = img.getchannel("A")
    hsv = np.asarray(img.convert("RGB").convert("HSV")).astype(float)
    h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1], hsv[..., 2]
    cold = (h > 70) & (h < 340)
    h2 = np.where(cold, 200, h)
    s2 = np.where(cold, np.minimum(s * 0.35, 40), s)
    v2 = np.where(cold, np.maximum(v, 200), v)
    out = np.dstack([h2 * 255 / 360, s2, v2]).clip(0, 255).astype(np.uint8)
    rgb = Image.fromarray(out, "HSV").convert("RGB")
    rgb.putalpha(a)
    return rgb


# 이름별 색 고치기. crate는 색을 직접 정해서 채도 낮추기(tone)를 건너뛴다
RECOLOR = {"crate": plain_wood, "geyserOn": ice_steam}
OWN_TONE = {"crate"}


def sprite(img, name, region):
    if name in RECOLOR:
        img = RECOLOR[name](img)
    if name not in POP and name not in OWN_TONE:
        img = tone(img, SPRITE_COLOR)
    save(fit(img, MAX_BY.get(name, MAX_SPRITE)), name, region)


def red_carpet(img):
    """청록 카펫을 붉은 카펫으로(금빛 무늬는 그대로)"""
    hsv = np.asarray(img.convert("RGB").convert("HSV")).astype(float)
    h = hsv[..., 0] * 360 / 255
    teal = (h > 150) & (h < 260)
    out = np.dstack([np.where(teal, 354, h) * 255 / 360, np.where(teal, hsv[..., 1] * 0.78, hsv[..., 1]), np.where(teal, hsv[..., 2] * 1.45, hsv[..., 2])])
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), "HSV").convert("RGB")


TILE_RECOLOR = {"carpet": red_carpet}


def main(region, raw):
    cfg = REGIONS[region]
    region = cfg.get("as", region)
    for t in cfg["tiles"]:
        img = Image.open(os.path.join(raw, f"rl-{region}-tile_{t}.png"))
        blend = cfg.get("blend_by", {}).get(t, cfg.get("blend"))
        if blend:
            img = seamless(img, blend)
        print(f"  {t} 이음매 {seam(img):.2f}")
        if t in TILE_RECOLOR:
            img = TILE_RECOLOR[t](img)
        color, bright = cfg.get("tone_by", {}).get(t, (TILE_COLOR, TILE_BRIGHT_BY.get(t, TILE_BRIGHT)))
        save(tone(img, color, bright).resize((512, 512), Image.LANCZOS), t, region)
    for sheet, (cols, rows, names) in cfg["sheets"].items():
        img = Image.open(os.path.join(raw, f"rl-{region}-sheet_{sheet}.png")).convert("RGB")
        cw, ch = img.width / cols, img.height / rows
        for i, name in enumerate(names):
            if not name:
                continue
            c, r = i % cols, i // cols
            x0, x1 = cfg.get("x_by", {}).get(name, (round(c * cw), round((c + 1) * cw)))
            box = (x0, round(r * ch), x1, round((r + 1) * ch))
            piece = cut(img, box, None if name in cfg.get("soft_off", ()) else SOFT.get(name), bg="magenta" if sheet.endswith("_magenta") else "flat" if name in cfg.get("leafy", ()) else "green")
            sprite(feather(deolive(piece), name) if sheet == "decals" else piece, name, region)
    for name, file in cfg.get("singles", {}).items():
        sprite(key(os.path.join(raw, file)), name, region)
    if cfg.get("vine"):
        sprite(key(os.path.join(raw, f"rl-{region}-vine_magenta.png"), "magenta"), cfg["vine"], region)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
