"""초록 배경 그림 키잉 + 임시 그림 만들기.

사용:
  python key.py in.png out.png [--webp]
  python key.py --convert in.png out.webp   (이미 투명한 RGBA 그림을 다시 키잉하지 않고 webp로만 바꿈)
  python key.py --placeholder <id> out.webp [--label 글자] [--size 가로 세로] [--webp]
--webp: 품질 88, 투명 유지.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def key(src, bg="green", crop=True):
    """src: 파일 경로나 PIL 그림. bg: 'green'(#00FF00) 또는 'magenta'(#FF00FF, 초록 물체용). crop: 물체 둘레로 자르기."""
    im = src if isinstance(src, Image.Image) else Image.open(src)
    im = np.asarray(im.convert("RGB")).astype(np.float32)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    if bg == "magenta":
        mag = np.minimum(r, b) - g                 # 자홍이 얼마나 우세한가
        alpha = np.clip(1 - (mag - 18) / 50, 0, 1)
        spill = np.clip(mag, 0, None) * 0.85       # 자홍 번짐 줄이기
        r, b, g2 = r - spill, b - spill, g
    else:
        green = g - np.maximum(r, b)                   # 초록이 얼마나 우세한가
        alpha = np.clip(1 - (green - 18) / 50, 0, 1)   # >68 완전 투명, <18 완전 불투명
        g2 = np.where(green > 0, np.maximum(r, b) + np.clip(green, 0, None) * 0.15, g)  # 초록 번짐 줄이기
    out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    if not crop:
        return img
    return img.crop(img.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())


def find_font(size):
    for f in ("C:/Windows/Fonts/malgunbd.ttf", "C:/Windows/Fonts/malgun.ttf"):
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def placeholder(label, size=(320, 320)):
    w, h = size
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    m = int(min(w, h) * 0.06)
    d.rounded_rectangle([m, m, w - m, h - m], radius=int(min(w, h) * 0.2),
                        fill=(150, 156, 166, 255), outline=(90, 96, 106, 255), width=max(4, m // 2))
    f = find_font(int(min(w, h) * 0.5))
    d.text((w / 2, h / 2), label, font=f, fill=(245, 247, 250, 255), anchor="mm")
    return img


def save(img, path, webp):
    if webp:
        img.convert("RGBA").save(path, "WEBP", quality=88, method=6, exact=True)
    else:
        img.save(path)
    print(path, img.size)


def main(a):
    webp = "--webp" in a
    a = [x for x in a if x != "--webp"]
    if a and a[0] == "--convert":
        save(Image.open(a[1]).convert("RGBA"), a[2], True)
    elif a and a[0] == "--placeholder":
        pid, out = a[1], a[2]
        label = a[a.index("--label") + 1] if "--label" in a else pid[:1]
        size = (int(a[a.index("--size") + 1]), int(a[a.index("--size") + 2])) if "--size" in a else (320, 320)
        save(placeholder(label, size), out, webp)
    else:
        save(key(a[0]), a[1], webp)


if __name__ == "__main__":
    main(sys.argv[1:])
