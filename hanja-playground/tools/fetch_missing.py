import json, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import importlib.util
root = Path(sys.argv[1])
src = (Path(__file__).parent / "fetch_dict.py").read_text(encoding="utf-8")
# reuse search() and cjk without running the main loop
ns = {}
exec(src.split("missing = []")[0].replace("root = Path(sys.argv[1])", f"root = Path(r'{root}')"), ns)
search, cjk, result, out_path = ns["search"], ns["cjk"], ns["result"], ns["out_path"]
cands = result.pop("_candidates", {})
for h in cands:
    w = None
    for row in ns["data"]:
        for ww, hh in row[5]:
            if hh == h: w = ww
    items = search(h)
    hit = next((i for i in items if cjk(h) in i["hanja"] and i["head"] == w), None)
    print(h, w, "OK" if hit else "MISS", flush=True)
    if hit: result[h] = {"word": w, "def": hit["def"], "no": hit["no"]}
    time.sleep(0.6)
out_path.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
