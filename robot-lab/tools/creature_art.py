"""바다 생물 그림 만들기: 원본 묶음을 배경 지우고 한 마리씩 webp로 저장한다.

사용: python robot-lab/tools/creature_art.py .superpowers/art/raw/sea
결과: robot-lab/img/creature/<id>.webp
  <id>-glow.webp     스스로 빛나는 픽셀만(어둠 위에 더해 그린다). 본그림과 같은 크기
  octopus-hide.webp  바위인 척하는 색
  tubeworm-hide.webp 붉은 깃털이 관 속으로 들어간 모습
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from key import key  # noqa: E402
from world_art import components  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "img", "creature")
SHEETS = [
    ("rl-sea-animals1.png", "green", 2, ["anglerfish", "atolla", "dumbo", "vampire"]),
    ("rl-sea-animals2_magenta.png", "magenta", 2, ["turtle", "seahorse", "nautilus", "spermwhale"]),
    ("rl-sea-animals3.png", "green", 2, ["clownfish", "manta", "octopus", "spidercrab", "tubeworm", "giantsquid"]),
]
GLOW = {"anglerfish", "atolla", "vampire"}
STEP = 4


def split(path, bg, rows, names):
    """배경을 지우고 큰 덩어리를 names 수만큼 골라, 줄 → 왼쪽부터 차례로 이름 붙인다(칸 경계를 넘어도 안 잘림)"""
    a = np.array(key(path, bg, False))
    H, W = a.shape[:2]
    h, w = H // STEP, W // STEP
    small = (a[: h * STEP, : w * STEP, 3] > 90).reshape(h, STEP, w, STEP).any(axis=(1, 3))
    lab, n = components(small)
    info = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        info.append((i, len(ys), ys.mean(), xs.mean()))
    big = sorted(info, key=lambda t: -t[1])[: len(names)]
    big.sort(key=lambda t: (int(t[2] * rows / h), t[3]))
    for name, (i, *_rest) in zip(names, big):
        keep = lab == i
        for _ in range(2):   # 가장자리 반투명 픽셀까지
            g = keep.copy()
            g[1:] |= keep[:-1]; g[:-1] |= keep[1:]; g[:, 1:] |= keep[:, :-1]; g[:, :-1] |= keep[:, 1:]
            keep = g & ((lab == i) | (lab == 0))
        full = np.zeros((H, W), bool)
        full[: h * STEP, : w * STEP] = keep.repeat(STEP, 0).repeat(STEP, 1)
        b = a.copy()
        b[..., 3] = np.where(full, b[..., 3], 0)
        img = Image.fromarray(b, "RGBA")
        yield name, img.crop(img.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())


def glow(img):
    a = np.asarray(img).astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = np.clip((b - r - 45) / 60, 0, 1) * np.clip((b - 140) / 60, 0, 1) + np.clip((np.minimum(g, b) - 225) / 25, 0, 1) * (b >= r)
    m = (np.clip(m, 0, 1) * (al > 200) * 255).astype(np.uint8)
    # 점점이 튀는 테두리는 빼고, 한 픽셀쯤 부드럽게
    m = Image.fromarray(m).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.fromarray(a[..., :3].astype(np.uint8), "RGB").convert("RGBA")
    out.putalpha(m)
    return out


def rocky(img):
    """바위 색으로: 밝기 무늬만 남기고 청회색으로"""
    a = np.asarray(img).astype(float)
    y = a[..., :3] @ [0.3, 0.59, 0.11] / 255
    y = np.clip((y - 0.45) * 0.75 + 0.42, 0, 1)[..., None]
    rgb = np.array([88, 112, 122]) * y * 1.75
    return Image.fromarray(np.dstack([rgb.clip(0, 255), a[..., 3]]).astype(np.uint8), "RGBA")


def tucked(img):
    """붉은 깃털만 지운다(관은 그대로)"""
    a = np.array(img)
    r, g, b = (a[..., i].astype(float) for i in range(3))
    m = (r > 70) & (r > g * 1.55) & (r > b * 1.45) & (a[..., 3] > 60)
    lab, n = components(m)
    size = np.bincount(lab.ravel(), minlength=n + 1)
    m &= np.isin(lab, [i for i in range(1, n + 1) if size[i] > 400])   # 큰 깃털 덩어리만(관·바위의 붉은 점은 둔다)
    red = Image.fromarray((255 * m).astype(np.uint8))
    red = np.asarray(red.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))).astype(float) / 255
    a[..., 3] = (a[..., 3] * (1 - red)).astype(np.uint8)
    # 깃털 끝의 검은 테두리: 가는 선을 깎아 내고 남은 큰 덩어리(관과 바위) 둘레만 남긴다
    core = np.asarray(Image.fromarray(a[..., 3]).filter(ImageFilter.MinFilter(9))) > 120
    lab, n = components(core)
    size = np.bincount(lab.ravel(), minlength=n + 1)
    big = np.isin(lab, [i for i in range(1, n + 1) if size[i] > 150])
    near = np.asarray(Image.fromarray((big * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1))).astype(float) / 255
    a[..., 3] = (a[..., 3] * near).astype(np.uint8)
    return Image.fromarray(a, "RGBA")


def save(img, name):
    img.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6, exact=True)
    print(name, img.size)


def main(raw):
    os.makedirs(OUT, exist_ok=True)
    for file, bg, rows, names in SHEETS:
        for name, img in split(os.path.join(raw, file), bg, rows, names):
            save(img, name)
            if name in GLOW:
                save(glow(img), name + "-glow")
            if name == "octopus":
                save(rocky(img), "octopus-hide")
            if name == "tubeworm":
                save(tucked(img), "tubeworm-hide")


if __name__ == "__main__":
    main(sys.argv[1])
