"""효과음 데모 MP3 만들기 + 효과음 크기 재기.

헤드리스 Edge로 robot-lab/tools/sfxdemo.html을 열면, 게임과 같은 sound.js로 장면을 OfflineAudioContext에 렌더해
WAV를 이 스크립트의 작은 서버로 보낸다(POST /__out/<이름>). 받은 WAV를 MP3로 바꾸고, 효과음마다 크기를 표로 보여 준다.

실행: python robot-lab/tools/render_demos.py [--out 폴더] [--levels]
  --out: 데모 MP3를 둘 폴더(기본 .superpowers/sdd/2026-12-10-robot-lab)
  --levels: 효과음마다 크기·밝기 표를 출력
"""
import argparse
import http.server
import json
import os
import subprocess
import tempfile
import threading
import time

import lameenc
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'


def serve(outdir, got):
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k):
            super().__init__(*a, directory=ROOT, **k)

        def log_message(self, *a):
            pass

        def do_POST(self):
            name = os.path.basename(self.path)
            data = self.rfile.read(int(self.headers.get('Content-Length', 0)))
            with open(os.path.join(outdir, name), 'wb') as f:
                f.write(data)
            got.append(name)
            self.send_response(200)
            self.end_headers()

    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def to_mp3(wav, mp3, kbps=128):
    x, sr = sf.read(wav, dtype='int16')
    enc = lameenc.Encoder()
    enc.set_bit_rate(kbps)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    with open(mp3, 'wb') as f:
        f.write(enc.encode(x.tobytes()) + enc.flush())


def loudest(x, sr):
    """가장 큰 30ms 구간의 RMS."""
    w = int(0.03 * sr)
    c = np.cumsum(np.concatenate([[0], x ** 2]))
    return np.sqrt((c[w:] - c[:-w]).max() / w) if len(x) > w else 0


def metrics(x, sr):
    """꼭짓점 dB, 가장 큰 30ms dB, 아이패드 스피커 어림(300Hz 아래를 뺀 가장 큰 30ms) dB, 6kHz 위 에너지 비율."""
    pk = np.abs(x).max() + 1e-12
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / sr)
    f[0] = 1e-3
    pad = np.fft.irfft(X / np.sqrt(1 + (300 / f) ** 4), len(x))
    spec = np.abs(X) ** 2
    hi = spec[f > 6000].sum() / (spec.sum() + 1e-12)
    db = lambda v: 20 * np.log10(v + 1e-12)
    return db(pk), db(loudest(x, sr)), db(loudest(pad, sr)), hi


def snap_metrics(x, sr):
    """철컥 무게 재기: 크기, 아이패드 어림, 무게 중심 주파수, 낮은 소리 비율, 울림 길이(가장 큰 곳에서 -30dB까지)."""
    _, loud, ipad, _ = metrics(x, sr)
    spec = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / sr)
    tot = spec.sum() + 1e-12
    cen = (spec * f).sum() / tot
    w = int(0.01 * sr)
    env = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, mode='same'))
    k = int(np.argmax(env))
    below = np.where(env[k:] < env[k] * 10 ** (-30 / 20))[0]
    tail = (below[0] if len(below) else len(env) - k) / sr * 1000
    band = lambda a, b: 100 * spec[(f >= a) & (f < b)].sum() / tot
    low_db = 10 * np.log10(2 * spec[(f >= 60) & (f <= 120)].sum() / len(x) ** 2 + 1e-12)   # 60~120Hz 평균 세기(dBFS)
    return loud, ipad, cen, band(0, 150), band(60, 120), low_db, band(150, 400), band(2000, sr), tail


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, '.superpowers', 'sdd', '2026-12-10-robot-lab'))
    ap.add_argument('--levels', action='store_true')
    a = ap.parse_args()
    tmp = tempfile.mkdtemp(prefix='rl-sfx-')
    got = []
    srv = serve(tmp, got)
    url = f'http://127.0.0.1:{srv.server_address[1]}/robot-lab/tools/sfxdemo.html?scene=all'
    prof = tempfile.mkdtemp(prefix='rl-edge-')
    p = subprocess.Popen([EDGE, '--headless=new', '--disable-gpu', '--no-first-run', f'--user-data-dir={prof}', url],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        t0 = time.time()
        while 'done' not in got and 'error' not in got and time.time() - t0 < 180:
            time.sleep(0.2)
    finally:
        p.kill()
        srv.shutdown()
    if 'error' in got:
        raise SystemExit(open(os.path.join(tmp, 'error'), encoding='utf-8').read())
    if 'done' not in got:
        raise SystemExit('시간 초과: ' + ', '.join(got))
    os.makedirs(a.out, exist_ok=True)
    for n in ('lab', 'mars', 'fly', 'snap'):
        w = os.path.join(tmp, f'demo-{n}.wav')
        out = os.path.join(a.out, f'sfx-demo-{n}.mp3')
        to_mp3(w, out)
        x, sr = sf.read(w)
        pk, loud, ipad, hi = metrics(x, sr)
        print(f'{out}  {len(x) / sr:.1f}s  {os.path.getsize(out) // 1024}KB  peak {pk:.1f}dB  loudest30ms {loud:.1f}dB  ipad {ipad:.1f}dB')
    if a.levels:
        meta = json.load(open(os.path.join(tmp, 'levels.json'), encoding='utf-8'))
        xs = {m: sf.read(os.path.join(tmp, f'levels-{m}.wav')) for m in ('sprite', 'synth')}
        print(f'{"이름":10s} | 녹음: peak   loud   ipad hi6k | 합성: peak   loud   ipad hi6k')
        for i, n in enumerate(meta['names']):
            row = []
            for m in ('sprite', 'synth'):
                x, sr = xs[m]
                seg = x[int(i * meta['step'] * sr):int((i * meta['step'] + 2.2) * sr)]
                row.append('%6.1f %6.1f %6.1f %4.2f' % metrics(seg, sr))
            print(f'{n:10s} | {row[0]} | {row[1]}')
        x, sr = sf.read(os.path.join(tmp, 'levels-loops.wav'))
        for i, n in enumerate(meta['loops']):
            seg = x[int((i * 1.6 + 0.5) * sr):int((i * 1.6 + 1.5) * sr)]
            rms = np.sqrt((seg ** 2).mean()) + 1e-12
            print(f'고리 {n:9s} RMS {20 * np.log10(rms):6.1f}dB (빠르기 1, 크기 1)')
        x, sr = sf.read(os.path.join(tmp, 'levels-snaps.wav'))
        names = json.load(open(os.path.join(tmp, 'levels-snaps.json'), encoding='utf-8'))
        print('철컥(snap)      loud   ipad  centroid  <150Hz 60-120Hz 60-120dB 150-400Hz  >2kHz  꼬리(-30dB)')
        for i, n in enumerate(names):
            print(f'  {n:12s} ' + '%6.1f %6.1f %7.0fHz %6.1f%% %6.1f%% %7.1f %7.1f%% %6.2f%% %7.0fms' % snap_metrics(x[i * sr:(i + 1) * sr], sr))


if __name__ == '__main__':
    main()
