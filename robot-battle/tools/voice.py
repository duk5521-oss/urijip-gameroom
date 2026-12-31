"""lines.json의 대사를 읽어 voice.mp3와 voice.js를 새로 만든다.
사용: python tools/voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin>
boss 보스(낮게 바꾼 남자 목소리), say 아이가 따라 할 답, help 도와주는 목소리"""
import json, pathlib, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
HERE = pathlib.Path(__file__).resolve().parent; R = 24000
tts = Kokoro(sys.argv[1], sys.argv[2]); L = json.loads((HERE / 'lines.json').read_text()); buf = []; out = {}; pos = 0
def deep(x):
    with tempfile.TemporaryDirectory() as d:
        sf.write(d + '/a.wav', x, R)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', d + '/a.wav', '-af', f'asetrate={R}*0.8,aresample={R},atempo=1.12,bass=g=5:f=130,aecho=0.8:0.6:28|55:0.28|0.16', d + '/b.wav'], check=True)
        return sf.read(d + '/b.wav', dtype='float32')[0]
for kind, voice, speed in [('boss', 'am_fenrir', .92), ('say', 'af_heart', .82), ('help', 'af_heart', .95)]:
    for t in L[kind]:
        x = np.asarray(tts.create(t, voice=voice, speed=speed, lang='en-us')[0], np.float32).flatten()
        if kind == 'boss': x = deep(x)
        on = np.where(np.abs(x) > .012)[0]; x = x[max(0, on[0] - 900):on[-1] + 2400]
        x = np.tanh(x * ((.17 if kind == 'boss' else .13) / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)))) * .95
        out[f'{kind}:{t}'] = [round(pos / R, 3), round(len(x) / R, 3)]; gap = np.zeros(R // 4, np.float32); buf += [x, gap]; pos += len(x) + len(gap)
with tempfile.NamedTemporaryFile(suffix='.wav') as f:
    sf.write(f.name, np.concatenate(buf), R)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-b:a', '56k', str(HERE.parent / 'voice.mp3')], check=True)
(HERE.parent / 'voice.js').write_text('// tools/voice.py가 만든다. [시작 초, 길이 초]\nconst VOICE = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n') + ';\n')
print(len(out), pos / R)
