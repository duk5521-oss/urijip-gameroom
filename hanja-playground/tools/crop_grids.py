"""grids/gridNN.png (3x3 격자) → app/pics/{한자 순번}.webp (360px). 흰 틈을 찾아서 자른다."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "app" / "pics"
OUT.mkdir(parents=True, exist_ok=True)
rows = json.loads((ROOT / "src/hanja.json").read_text(encoding="utf-8"))


def cuts(profile, n):
    """밝기 프로필에서 1/3, 2/3 근처의 가장 밝은 띠 중심을 찾는다."""
    res = []
    for frac in (1 / 3, 2 / 3):
        c = int(n * frac); lo, hi = c - n // 12, c + n // 12
        seg = profile[lo:hi]
        best = seg.max()
        idx = np.where(seg >= best - 1.5)[0] + lo
        # 가장 밝은 연속 구간의 가운데
        groups = np.split(idx, np.where(np.diff(idx) > 1)[0] + 1)
        g = max(groups, key=len)
        res.append((int(g[0]), int(g[-1])))
    return res


report = []
for g in range(17):
    im = Image.open(ROOT / "grids" / f"grid{g + 1:02d}.png").convert("RGB")
    a = np.asarray(im).astype(float).mean(axis=2)
    W, H = im.size
    (x1a, x1b), (x2a, x2b) = cuts(a.mean(axis=0), W)
    (y1a, y1b), (y2a, y2b) = cuts(a.mean(axis=1), H)
    xs = [(0, x1a), (x1b, x2a), (x2b, W)]
    ys = [(0, y1a), (y1b, y2a), (y2b, H)]
    report.append((g + 1, xs, ys))
    for k in range(9):
        idx = g * 9 + k
        if idx >= len(rows):
            break
        (l, r), (t, b) = xs[k % 3], ys[k // 3]
        pad = 6
        cell = im.crop((l + pad, t + pad, r - pad, b - pad))
        side = min(cell.size)
        cell = cell.crop(((cell.width - side) // 2, (cell.height - side) // 2,
                          (cell.width - side) // 2 + side, (cell.height - side) // 2 + side))
        cell.resize((360, 360), Image.LANCZOS).save(OUT / f"{idx}.webp", "WEBP", quality=82, method=6)

for r in report:
    print(r)
total = sum(f.stat().st_size for f in OUT.glob("*.webp"))
print("files", len(list(OUT.glob("*.webp"))), "total KB", total // 1024)
