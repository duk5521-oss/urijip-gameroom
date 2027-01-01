"""src/*.json → app/data.js + app/audio/*.mp3 (InJoon 음성, 이미 있는 파일은 건너뜀)."""
import asyncio, json, re, sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
AUDIO = APP / "audio"
AUDIO.mkdir(parents=True, exist_ok=True)
VOICE, RATE = "ko-KR-InJoonNeural", "-10%"

rows = json.loads((ROOT / "src/hanja.json").read_text(encoding="utf-8"))
dic = json.loads((ROOT / "src/dict.json").read_text(encoding="utf-8"))
easy = json.loads((ROOT / "src/easy.json").read_text(encoding="utf-8"))


def clean_def(text):
    text = re.sub(r"『[^』]*』\s*", "", text)
    text = re.split(r"[≒=]", text)[0].strip()
    first = re.match(r"(.+?[.])(\s|$)", text)
    if first and len(text) > 70:
        text = first.group(1)
    return text


TTS_FIX = {"2×1=2처럼": "이 일은 이처럼", "'十'처럼": "열 십 자처럼", "a, b, c": "에이, 비, 씨",
           "'육월'이 아니라 '유월'": "육월이 아니라 유월", "'십월'이 아니라 '시월'": "십월이 아니라 시월"}


def tts_text(s):
    for a, b in TTS_FIX.items():
        s = s.replace(a, b)
    return s


words, word_index, jobs, problems = [], {}, {}, []
chars = []
for i, (grade, ch, hun, eum, alt, ws) in enumerate(rows):
    w_ids = []
    for w, h in ws:
        if h not in word_index:
            if h not in dic or h not in easy:
                problems.append(h)
                continue
            word_index[h] = len(words)
            words.append({"w": w, "h": h, "d": clean_def(dic[h]["def"]), "e": easy[h], "no": dic[h]["no"]})
            jobs[f"w{word_index[h]}"] = f"{w}. {tts_text(easy[h])}"
        w_ids.append(word_index[h])
    chars.append({"g": grade, "c": ch, "hun": hun, "eum": eum, "alt": alt, "w": w_ids})
    jobs[f"c{i}"] = f"{hun} {eum}." + (f" {alt}." if alt else "")

extra = set(easy) - set(word_index)
if problems or extra:
    sys.exit(f"missing: {problems} unused easy: {sorted(extra)}")

PHRASES = {
    "q": "어떤 한자일까요? 찾아보세요!",
    "ok0": "딩동댕! 정답이에요!",
    "ok1": "와, 정말 잘했어요!",
    "ok2": "맞았어요! 최고예요!",
    "no0": "앗, 다시 한번 찾아볼까요?",
    "no1": "괜찮아요. 천천히 다시 골라 봐요.",
    "done": "모든 문제를 풀었어요! 정말 멋져요!",
    "hi": "안녕! 오늘은 어떤 한자를 만나 볼까?",
}
jobs.update(PHRASES)

(APP / "data.js").write_text(
    "// 한국어문회 급수 배정 한자 8급·7급Ⅱ·7급 (150자). 뜻풀이: 표준국어대사전(국립국어원).\n"
    "window.HANJA_DATA = " + json.dumps({"chars": chars, "words": words}, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8")
print("chars", len(chars), "words", len(words), "audio jobs", len(jobs))


async def make(key, text, sem):
    out = AUDIO / f"{key}.mp3"
    if out.exists() and out.stat().st_size > 1000:
        return
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(out))
                return
            except Exception as e:  # 네트워크 일시 오류 재시도
                await asyncio.sleep(2 + attempt * 3)
        print("FAILED", key, text)


async def main():
    sem = asyncio.Semaphore(5)
    await asyncio.gather(*(make(k, t, sem) for k, t in jobs.items()))

asyncio.run(main())
print("audio files", len(list(AUDIO.glob("*.mp3"))))
