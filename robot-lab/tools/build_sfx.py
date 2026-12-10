"""로봇랩 효과음 묶음(sfx.mp3 + sfx.json) 만들기.

입력: .superpowers/art/sfx/ (Kenney CC0 효과음 세 묶음, .ogg)
출력: robot-lab/sfx.mp3 (모노 44.1kHz) + robot-lab/sfx.json {묶음: [[시작, 길이], ...], _sync: 맞춤 표시 시각}

조각마다 아이용으로 손본다: 앞뒤 조용한 곳 자르기 → 너무 낮은/높은 소리 깎기(날카로운 고음 줄이기)
→ 길이 제한 → 같은 묶음끼리 크기 맞추기(꼭짓점 -1dB 넘지 않게) → 짧은 페이드.
계속 나는 소리(고리)는 끝과 처음을 겹쳐 이어 붙여 끊김 없이 돈다. 묶음에는 [고리 끝 60ms | 고리 | 고리 처음 60ms]로 적고
JSON은 가운데를 가리킨다. 그래서 고리 점이 몇 샘플 어긋나거나 MP3가 가장자리를 번지게 해도 이어지는 소리가 맞다.

맨 앞에는 재생하지 않는 "맞춤 표시"(짧은 딱 소리)를 둔다. 브라우저마다 MP3 앞쪽 지연을 다르게 처리해서,
sound.js가 디코딩한 소리에서 이 표시를 찾아 어긋난 만큼 모든 구간을 옮긴다.

실행: python robot-lab/tools/build_sfx.py   (numpy, soundfile, lameenc 필요)
"""
import json
import os
import sys

import lameenc
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
ROOT = os.path.dirname(GAME)
SRC = os.path.join(ROOT, '.superpowers', 'art', 'sfx')
SR = 44100
GAP = 0.08        # 조각 사이 무음(초)
SYNC_T = 0.05     # 맞춤 표시 자리(초)
SYNC_LEVEL = 0.4  # 맞춤 표시를 찾는 크기(sound.js와 같게)
PAD = 0.06        # 고리 앞뒤에 붙이는 이어지는 소리(초)
KBPS = 96

# 묶음: 이름 → 설정
#   files: (팩, 파일 이름) 목록   max: 최대 길이(초)   (음높이는 sound.js가 재생 속도로 바꾼다)
#   hp/lp: 낮은·높은 소리 자르기(Hz)   shelf: (Hz, dB) 그 위를 깎기   fin/fout: 페이드(ms)
#   loop: (시작 초, 길이 초) 끊김 없는 고리로 만든다
SCI, IMP, UI = 'sci-fi-sounds', 'impact-sounds', 'interface-sounds'
FAM = {
    # 철컥: 파츠가 붙을 때의 묵직한 몸통 소리(무게는 재생 속도로 바꾼다)
    'clunk': dict(files=[(IMP, 'impactPlate_heavy_001'), (IMP, 'impactPlate_heavy_003'), (IMP, 'impactPlate_heavy_000')],
                  max=0.38, hp=60, lp=7000, shelf=(3500, -4), fout=60),
    # 걸쇠 "철": 금속끼리 맞닿는 또렷한 첫 소리(철-컥의 앞)
    'latch': dict(files=[(IMP, 'impactMetal_medium_001'), (IMP, 'impactMetal_medium_002'), (IMP, 'impactMetal_medium_004')],
                  max=0.12, hp=150, lp=6500, shelf=(3500, -4), fout=40),
    # 철컥 뒤의 낮은 금속 울림(꼬리)
    'ring': dict(files=[(IMP, 'impactBell_heavy_002'), (IMP, 'impactBell_heavy_003')],
                 max=0.42, hp=60, lp=2500, fout=200),
    # 금속 "딱": 철컥의 앞머리
    'metalHeavy': dict(files=[(IMP, 'impactMetal_heavy_000'), (IMP, 'impactMetal_heavy_002'), (IMP, 'impactMetal_heavy_004')],
                       max=0.18, hp=80, lp=7500, shelf=(4000, -3), fout=40),
    # 가벼운 금속 "짤깍": 팔 도구, 무한궤도 마디
    'clack': dict(files=[(IMP, 'impactMetal_light_000'), (IMP, 'impactMetal_light_001'), (IMP, 'impactMetal_light_004')],
                  max=0.2, hp=120, lp=7000, shelf=(4000, -5), fout=50),
    # 말랑한 "퉁"(낮은 몸통)
    'soft': dict(files=[(IMP, 'impactSoft_medium_000'), (IMP, 'impactSoft_medium_002'), (IMP, 'impactSoft_medium_004')],
                 max=0.16, hp=40, lp=4000, fout=40),
    # 가운데 소리 "톡"(아이패드 스피커에서도 들리게 퉁에 얹는다)
    'knock': dict(files=[(IMP, 'impactGeneric_light_000'), (IMP, 'impactGeneric_light_002'), (IMP, 'impactGeneric_light_004')],
                  max=0.14, hp=150, lp=6000, fout=40),
    # 착지 "쿵"
    'thud': dict(files=[(IMP, 'impactSoft_heavy_000'), (IMP, 'impactSoft_heavy_002')],
                 max=0.4, hp=40, lp=3000, fout=120),
    'punch': dict(files=[(IMP, 'impactPunch_medium_000'), (IMP, 'impactPunch_medium_001'), (IMP, 'impactPunch_medium_003')],
                  max=0.25, hp=70, lp=5000, fout=60),
    # 얼음이 깨지는 "쨍"
    'glassCrack': dict(files=[(IMP, 'impactGlass_light_000'), (IMP, 'impactGlass_light_002'), (IMP, 'impactGlass_light_003')],
                       max=0.12, hp=200, lp=7500, shelf=(4500, -4), fout=40),
    # 맑은 "띵"(돌 줍기, 반짝)
    'ting': dict(files=[(UI, 'glass_001'), (UI, 'glass_005'), (UI, 'glass_006')],
                 max=0.19, hp=300, lp=8000, shelf=(5000, -4), fout=50),
    # 드릴로 바위 긁기
    'mining': dict(files=[(IMP, 'impactMining_000'), (IMP, 'impactMining_002'), (IMP, 'impactMining_004')],
                   max=0.45, hp=60, lp=5000, fout=100),
    # 바위벽이 무너짐(낮게 깎아 무섭지 않게)
    'crumble': dict(files=[(SCI, 'explosionCrunch_002'), (SCI, 'explosionCrunch_004')],
                    max=0.9, hp=50, lp=2200, fout=350),
    # 홀로그램 "우웅"(들어 올리기, 불 켜기, 빛 기둥)
    'field': dict(files=[(SCI, 'forceField_000'), (SCI, 'forceField_002'), (SCI, 'forceField_003')],
                  max=0.69, hp=80, lp=6000, fout=150),
    # 레이저 "삐융"(낮고 둥근 것만)
    'laser': dict(files=[(SCI, 'laserSmall_000'), (SCI, 'laserSmall_003'), (SCI, 'laserSmall_004')],
                  max=0.42, hp=120, lp=6000, shelf=(3000, -3), fout=80),
    # 다리 발소리
    'foot': dict(files=[(IMP, 'footstep_concrete_000'), (IMP, 'footstep_concrete_003'), (IMP, 'footstep_concrete_004')],
                 max=0.12, hp=80, lp=5000, fout=30),
    # 버튼 "톡"
    'click': dict(files=[(UI, 'select_001'), (UI, 'select_002')],
                  max=0.05, hp=200, lp=7000, shelf=(4000, -4), fout=10),
    # 스위치 "딸깍"(조명)
    'switch': dict(files=[(UI, 'switch_002'), (UI, 'switch_005')],
                   max=0.14, hp=200, lp=7000, shelf=(4000, -4), fout=20),
    # 놓는 "탁"(파츠가 빠질 때)
    'drop': dict(files=[(UI, 'drop_002'), (UI, 'drop_003'), (UI, 'drop_004')],
                 max=0.11, hp=150, lp=6000, fout=30),
    # 확인 "띠링"(목표 하나, 기지에 돌 내려놓기)
    'confirm': dict(files=[(UI, 'confirmation_001'), (UI, 'confirmation_002')],
                    max=0.5, hp=150, lp=6500, shelf=(4000, -3), fout=100),
    # 올라가는 반짝(새 파츠)
    'rise': dict(files=[(UI, 'maximize_002'), (UI, 'maximize_009')],
                 max=0.26, hp=200, lp=7000, shelf=(4000, -4), fin=5, fout=60),
    # 부드러운 "봉"(불 켜기 끝)
    'bong': dict(files=[(UI, 'bong_001')], max=0.13, hp=40, lp=4000, fout=40),
    # 분사 "푸화"(로켓, 로켓포, 빛 기둥) — 높은 쉿 소리를 깎아 낮게 울리게. 고리로도 쓴다
    'thrust': dict(files=[(SCI, 'thrusterFire_003')], loop=(1.5, 1.4), hp=50, lp=2200),
    # 바퀴 모터 윙(고리)
    'motor': dict(files=[(SCI, 'spaceEngineSmall_000')], loop=(1.0, 1.5), hp=60, lp=5000),
    # 낮은 엔진 웅(무한궤도, 불 켜기, 로켓 바닥 주행) 고리
    'engine': dict(files=[(SCI, 'spaceEngineLow_004')], loop=(1.0, 1.5), hp=45, lp=3000),
}


def load(pack, name):
    x, sr = sf.read(os.path.join(SRC, pack, 'Audio', name + '.ogg'), always_2d=True)
    assert sr == SR, (name, sr)
    return x.mean(1)


def trim(x, db=-45):
    pk = np.abs(x).max() + 1e-12
    idx = np.where(np.abs(x) > pk * 10 ** (db / 20))[0]
    a = max(0, idx[0] - int(0.002 * SR))
    b = min(len(x), idx[-1] + int(0.01 * SR))
    return x[a:b]


def shape(x, hp=None, lp=None, shelf=None):
    """주파수 영역에서 부드럽게 깎는다(2차 버터워스 크기 곡선, 위상은 그대로)."""
    pad = 4096
    y = np.concatenate([np.zeros(pad), x, np.zeros(pad)])
    X = np.fft.rfft(y)
    f = np.fft.rfftfreq(len(y), 1 / SR)
    f[0] = 1e-3
    g = np.ones_like(f)
    if hp:
        g /= np.sqrt(1 + (hp / f) ** 4)
    if lp:
        g /= np.sqrt(1 + (f / lp) ** 4)
    if shelf:
        f0, db = shelf
        # f0/2 ~ f0 사이에서 서서히 db까지 내려간다(로그 주파수 기준)
        k = np.clip((np.log2(f) - np.log2(f0 / 2)) / 1.0, 0, 1)
        g *= 10 ** (db * k / 20)
    y = np.fft.irfft(X * g, len(y))
    return y[pad:pad + len(x)]


def fade(x, fin_ms=2, fout_ms=30):
    x = x.copy()
    a = min(len(x), int(fin_ms * SR / 1000))
    b = min(len(x), int(fout_ms * SR / 1000))
    if a:
        x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b:
        x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x


def loudness(x):
    """짧은 구간(30ms) 중 가장 큰 RMS: 짧은 효과음의 '얼마나 크게 들리나'."""
    w = int(0.03 * SR)
    if len(x) <= w:
        return np.sqrt((x ** 2).mean())
    c = np.cumsum(np.concatenate([[0], x ** 2]))
    return np.sqrt((c[w:] - c[:-w]).max() / w)


def make_loop(x, start, length, xf=0.15):
    a, n, m = int(start * SR), int(length * SR), int(xf * SR)
    seg = x[a:a + n + m]
    out = seg[:n].copy()
    t = np.linspace(0, np.pi / 2, m)
    out[:m] = seg[:m] * np.sin(t) + seg[n:n + m] * np.cos(t)   # 끝(seg[n:])이 처음으로 자연스럽게 이어진다
    return out


def build_family(name, c):
    outs = []
    for pack, fn in c['files']:
        x = load(pack, fn)
        if 'loop' in c:
            y = shape(x, c.get('hp'), c.get('lp'), c.get('shelf'))
            y = make_loop(y, *c['loop'])
        else:
            y = trim(x)
            y = shape(y, c.get('hp'), c.get('lp'), c.get('shelf'))
            if c.get('max'):
                y = y[:int(c['max'] * SR)]
            y = fade(y, c.get('fin', 2), c.get('fout', 30))
        outs.append((fn, y))
    # 같은 묶음은 같은 크기로(가장 작게 맞출 수 있는 크기에), 꼭짓점은 -1dB 아래로
    peak = 10 ** (-1 / 20)
    level = min(loudness(y) * peak / (np.abs(y).max() + 1e-12) for _, y in outs)
    res = []
    for fn, y in outs:
        k = min(level / (loudness(y) + 1e-12), peak / (np.abs(y).max() + 1e-12))
        res.append((fn, y * k))
    return res


def sync_mark():
    n = int(0.004 * SR)
    t = np.arange(n) / SR
    return 0.8 * np.sin(2 * np.pi * 1000 * t) * np.hanning(n)


def main():
    pcm = [np.zeros(int(SYNC_T * SR)), sync_mark(), np.zeros(int(0.1 * SR))]
    pos = sum(len(p) for p in pcm)
    seg, rows = {'_sync': SYNC_T}, []
    for name, c in FAM.items():
        seg[name] = []
        for fn, y in build_family(name, c):
            rows.append((name, fn, len(y) / SR, 20 * np.log10(np.abs(y).max() + 1e-12), 20 * np.log10(loudness(y) + 1e-12)))
            if 'loop' in c:
                p = int(PAD * SR)
                y = np.concatenate([y[-p:], y, y[:p]])   # 고리 점 양쪽이 이어지는 소리가 되게
                seg[name].append([round((pos + p) / SR, 6), round((len(y) - 2 * p) / SR, 6)])
            else:
                seg[name].append([round(pos / SR, 6), round(len(y) / SR, 6)])
            pcm += [y, np.zeros(int(GAP * SR))]
            pos += len(y) + int(GAP * SR)
    pcm.append(np.zeros(int(0.3 * SR)))   # 끝: 디코더 꼬리
    x = np.concatenate(pcm)
    x = np.clip(x, -1, 1)
    # 맞춤 표시: 처음으로 0.4를 넘는 샘플 시각(sound.js가 디코딩한 소리에서 같은 기준으로 찾는다)
    seg['_sync'] = round(int(np.argmax(np.abs(x) > SYNC_LEVEL)) / SR, 6)
    enc = lameenc.Encoder()
    enc.set_bit_rate(KBPS)
    enc.set_in_sample_rate(SR)
    enc.set_channels(1)
    enc.set_quality(2)
    mp3 = enc.encode((x * 32767).astype(np.int16).tobytes()) + enc.flush()
    with open(os.path.join(GAME, 'sfx.mp3'), 'wb') as f:
        f.write(mp3)
    with open(os.path.join(GAME, 'sfx.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(seg, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    if '-v' in sys.argv:
        for r in rows:
            print(f'{r[0]:11s} {r[1]:26s} {r[2]:5.2f}s peak {r[3]:5.1f}dB loud {r[4]:6.1f}dB')
    print(f'sfx.mp3 {len(mp3) / 1024:.0f} KB, {len(x) / SR:.1f} s, {sum(len(v) for k, v in seg.items() if k != "_sync")} 조각')


if __name__ == '__main__':
    main()
