"""data.js에 새로 생긴 문장만 읽어서 새 음성 묶음(voice-N.mp3)을 만들고 voice.js에 구간을 적는다.
사용: python tools/voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin>
이미 있는 음성은 건드리지 않는다. 단계마다 묶음을 나눠서 게임이 필요한 것만 내려받게 한다."""
import json, pathlib, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = pathlib.Path(__file__).resolve().parent.parent
R = 24000
SPEED = {'t': .88, 's': .68, 'k': .85}  # t 선생님, s 천천히, k 답 문장

def node(js): return json.loads(subprocess.run(['node', '-e', js], capture_output=True, check=True, text=True).stdout)

data = node(f"const s=require('fs').readFileSync({json.dumps(str(HERE / 'data.js'))},'utf8');console.log(JSON.stringify(new Function(s+';return[...MISSIONS,{{follow:allAsks(Object.values(FOLLOW).flat()),shop:Object.values(SHOP).flatMap(s=>s[1].map(i=>i[2]))}}]')()))")
head, body = (HERE / 'voice.js').read_text().split('const VOICE = ')
voice = json.loads(body.strip().rstrip(';'))

todo = {}  # 단계 -> 문장
def want(lv, key):
    if key not in voice and not any(key in t for t in todo.values()): todo.setdefault(lv, []).append(key)
# 교재 미션(units가 있는 것)은 과마다 따로 묶는다
for lv, q in sorted((((i if m.get('units') else 0, q.get('lv', 1)), q) for i, m in enumerate(data[:-1]) for q in m['qs']), key=lambda x: x[0]):
    want(lv, 't:' + q['q']); want(lv, 's:' + q['q'])
    if q.get('intro'): want(lv, 't:' + q['intro'])
    for a in q['a']:
        if a[1] != 'AGE': want(lv, 'k:' + a[1])
for f in data[-1]['follow']:  # 꼬리 질문은 한 묶음
    for key in ['t:' + f['say'], 't:' + f['q'], 's:' + f['q'], *('k:' + a[1] for a in f['a'])]: want((99, 0), key)
for key in ['t:What do you want?', *('k:' + n + '!' for n in data[-1]['shop'])]: want((98, 0), key)  # 상점 물건 이름은 한 묶음
if len(sum(todo.values(), [])) < 40 or list(todo) == [(98, 0)]: todo = {(100, 0): sum((todo[k] for k in sorted(todo)), [])} if todo else {}  # 조금만 늘렸으면 한 묶음으로
if not todo: sys.exit('새 문장이 없음')

tts = Kokoro(sys.argv[1], sys.argv[2])
def say(key):
    x, _ = tts.create(key[2:], voice='af_heart', speed=SPEED[key[0]], lang='en-us')
    x = np.asarray(x, np.float32).flatten(); on = np.where(np.abs(x) > .012)[0]
    x = x[max(0, on[0] - 900):on[-1] + 2400]
    return np.tanh(x * (.13 / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)))) * .95

pack = max([v[2] if len(v) > 2 else 1 for v in voice.values()])
for lv in sorted(todo):
    pack += 1; pos = 0; buf = []
    for key in todo[lv]:
        a = say(key); voice[key] = [round(pos / R, 3), round(len(a) / R, 3), pack]
        gap = np.zeros(R // 4, np.float32); buf += [a, gap]; pos += len(a) + len(gap)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, np.concatenate(buf), R)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-b:a', '48k', str(HERE / f'voice-{pack}.mp3')], check=True)
    print(f'voice-{pack}.mp3: {'추가분' if lv[0] == 100 else '꼬리 질문' if lv[0] == 99 else f'{lv[1]}단계'}, 문장 {len(todo[lv])}개, {pos / R:.0f}초', flush=True)
(HERE / 'voice.js').write_text('// [시작 초, 길이 초, 묶음]. 묶음이 없으면 voice.mp3, N이면 voice-N.mp3. t 선생님, s 천천히, h 로봇, k 답 문장\nconst VOICE = ' + json.dumps(voice, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n') + ';\n')
