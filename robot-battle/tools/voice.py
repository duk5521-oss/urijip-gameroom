"""일레븐랩스에서 한 번에 읽은 녹음(boss.mp3, move.mp3, help.mp3, say.mp3)을 lines.json 순서대로 잘라 voice.mp3와 voice.js로 묶는다.
사용: python tools/voice.py <녹음 폴더>
폴더에 없는 종류는 지금 voice.mp3에 있는 소리를 그대로 옮긴다. 문장 사이가 0.45초(보스 0.7초) 넘게 비어 있어야 한다"""
import json, pathlib, re, subprocess, sys
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent; UP = HERE.parent; R = 24000; SRC = pathlib.Path(sys.argv[1]); L = json.loads((HERE / 'lines.json').read_text())
GAP = {'boss': .7, 'move': .45, 'help': .45, 'say': .45}
FX = {'boss': f'asetrate={R}*0.84,aresample={R},atempo=1.12,bass=g=5:f=120,aecho=0.8:0.6:28|55:0.25|0.14', 'move': 'aecho=0.85:0.55:45|90:0.22|0.12', 'help': 'anull', 'say': 'anull'}
def load(p, af='anull'): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(p), '-af', f'aresample={R},{af}', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], check=True, capture_output=True).stdout, np.float32)
old = load(UP / 'voice.mp3'); was = json.loads(re.search(r'\{.*\}', (UP / 'voice.js').read_text(), re.S)[0])
def split(x, gap, want): # 덧붙인 녹음(boss-2 등)은 줄 수에 맞게 가장 긴 쉼부터 자른다
    n = R // 100; e = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, 1)); on = np.where(e > .012)[0]; d = np.diff(on); cut = np.sort(np.argsort(d)[::-1][:want - 1]) if want else np.where(d > gap * 100)[0]
    if want: print('쉼', sorted(d[cut])[:4], '다음으로 긴 쉼', sorted(np.delete(d, cut))[-3:])
    return [x[max(0, a * n - 900):b * n + n + 2600] for a, b in zip(np.r_[on[0], on[cut + 1]], np.r_[on[cut], on[-1]])]
buf = []; out = {}; pos = 0
for part, lines in L.items():
    f = SRC / f'{part}.mp3'; kind = part.split('-')[0]
    if not f.exists() and any(f'{kind}:{t}' not in was for t in lines): print('녹음 없음:', part); continue
    if f.exists(): parts = split(load(f, FX[kind]), GAP[kind], len(lines) if part != kind else 0)
    else: parts = [old[int(a * R):int((a + n) * R)] for a, n in (was[f'{kind}:{t}'] for t in lines)]
    assert len(parts) == len(lines), (kind, len(parts), len(lines))
    for t, x in zip(lines, parts):
        if f.exists(): x = np.tanh(x * ((.2 if kind in ('boss', 'move') else .14) / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)))) * .95; k = 1200; x[-k:] *= np.linspace(1, 0, k)
        out[f'{kind}:{t}'] = [round(pos / R, 3), round(len(x) / R, 3)]; gap = np.zeros(R // 4, np.float32); buf += [x, gap]; pos += len(x) + len(gap)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '56k', str(UP / 'voice.mp3')], input=np.concatenate(buf).astype(np.float32).tobytes(), check=True)
(UP / 'voice.js').write_text('// tools/voice.py가 만든다. [시작 초, 길이 초]\nconst VOICE = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n') + ';\n')
print(len(out), round(pos / R, 1), 's'); print({k: v[1] for k, v in out.items() if not k.startswith('say')})
