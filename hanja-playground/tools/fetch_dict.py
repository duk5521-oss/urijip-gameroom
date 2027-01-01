"""표준국어대사전 검색 결과에서 단어별 첫 뜻풀이를 가져온다 (키 없이 공개 검색 페이지 사용)."""
import html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

root = Path(sys.argv[1])
data = json.loads((root / "src/hanja.json").read_text(encoding="utf-8"))
out_path = root / "src/dict.json"
result = json.loads(out_path.read_text(encoding="utf-8")) if out_path.exists() else {}

words = []
for row in data:
    for w, h in row[5]:
        if h not in [x[1] for x in words]:
            words.append((w, h))

cjk = lambda s: "".join(ch for ch in s if "一" <= ch <= "鿿" or "豈" <= ch <= "﫿")
tag = re.compile(r"<[^>]+>")

def search(word):
    url = "https://stdict.korean.go.kr/search/searchResult.do?pageSize=20&searchKeyword=" + urllib.parse.quote(word)
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    page = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
    items = []
    for li in re.findall(r"<li>\s*<span class=\"wb_chk\">(.*?)</li>", page, re.S):
        m_no = re.search(r"wordNo=(\d+)", li)
        m_h = re.search(r'hanja_font">\((.*?)\)</span>', li, re.S)
        m_w = re.search(r'class="t_blue1">(.*?)</a>', li, re.S)
        m_d = re.search(r'class="dataLine">(.*?)</font>', li, re.S)
        if not (m_no and m_w and m_d):
            continue
        head = html.unescape(tag.sub("", re.sub(r"<sup>.*?</sup>", "", m_w.group(1)))).strip()
        items.append({
            "no": m_no.group(1),
            "head": re.sub(r"[-^\s]", "", head),
            "hanja": cjk(html.unescape(m_h.group(1))) if m_h else "",
            "def": html.unescape(tag.sub("", m_d.group(1))).strip(),
        })
    return items

missing = []
for w, h in words:
    if h in result:
        continue
    try:
        items = search(w)
    except Exception as e:
        print("ERR", w, e, flush=True)
        missing.append(h)
        continue
    hit = next((i for i in items if i["hanja"] == cjk(h) and i["head"] == w), None)
    if hit:
        result[h] = {"word": w, "def": hit["def"], "no": hit["no"]}
    else:
        missing.append(h)
        result.setdefault("_candidates", {})[h] = items[:4]
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")
    time.sleep(0.6)

print("total", len(words), "missing", len(missing))
print(" ".join(missing))
