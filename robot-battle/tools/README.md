# 보스전 고치는 법

규칙: 영어로 말하면 공격, 길게 말할수록 세다(1단계 낱말, 2단계 짧은 문장, 3단계 긴 문장). 아이 로봇은 맞지 않는다. 막히면 힌트를 두 번 주고 그래도 막히면 약한 공격으로 이어 간다.

- 질문과 답: `index.html`의 `DUEL`(질문 하나에 답 셋, 짧은 것부터), 마지막 외침 `FINAL`, 세기 `DMG`, 필살기 이름 `NAMES`. 그림 이름은 `robot-question/data.js`와 같다.
- 음성: 새 문장은 `lines.json`에도 넣고 `python voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin>`으로 다시 만든다(모델 받는 곳은 `robot-question/tools/README.md`). `voice.js`에 없는 문장은 소리가 안 난다.
- 3D: `battle3d.js`는 묶은 결과라 직접 고치지 않는다. 소스를 고친 뒤 저장소 밖에서 다시 묶는다:
  `mkdir /tmp/b && cd /tmp/b && npm i three@0.188 esbuild && cp <저장소>/robot-battle/tools/3d/build.mjs . && node build.mjs <저장소>/robot-battle/tools/3d`
  - `battle.js`: 싸움터, 카메라, 공격 동작 / `boss.js`: 악당 모양 / `fx.js`: 빛, 폭발, 잔상, 화면 효과 / `sound.js`: 효과음과 음악
  - 로봇 모양은 `robot-question/tools/3d/src`에서 가져온다. 거기를 고쳤으면 여기도 다시 묶는다.
- 점검: `node test/play.mjs mic 1180 820 /tmp`(가짜 마이크로 한 판), `tap`(마이크 없이 카드), `quiet`(아무 말 안 할 때), `rec`(인식 정확도). `node test/mic.mjs`는 마이크 답이 늦거나 거절되거나 화면이 새로 열려도 출동이 되는지 본다.
