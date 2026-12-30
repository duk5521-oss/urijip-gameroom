# 질문 늘리는 법

1. `data.js`의 미션(`hello`, `what`, `why`)에 질문을 추가한다. `lv: 6`처럼 새 번호를 쓰면 단계가 저절로 하나 늘어난다. 한 단계에 6개 이상 넣는다.
   - 교재 미션(`book`, `abc`)은 `units`에 과 이름이 있고 `lv`가 과 번호다. 모든 과가 처음부터 열려 있다. 교재의 지문과 그림은 넣지 않는다(저장소가 공개라서).
   - 한 카드에 그림 둘: `'robot+kite'`처럼 +로 잇는다.
   - 답이 정해진 질문은 정답 카드에 `1`, 아이 마음대로 답하는 질문은 `open: 1`.
   - 오답 카드는 다른 의문사의 답으로 넣는다. (Where 질문이면 "It's Daddy!" 같은 것)
   - 그림 없이도 답할 수 있는 질문은 `call: 1`을 붙이면 화상영어 놀이에도 나온다.
   - 꼬리 질문: 화상영어 놀이에서 대답에 따라 이어 묻게 하려면 `data.js`의 `FOLLOW`에 그 질문 문장을 열쇠로 갈래를 적는다. `on`은 들려야 하는 말, 마지막 갈래는 `on` 없이 어떤 대답 뒤에도 말이 되는 것으로.
   - "How many" 질문은 정답과 보기를 모두 10 이상으로 한다. 그림은 `many(개수, 한 줄 칸 수, 크기, 그림...)`로 놓는다. thirteen/thirty처럼 헷갈리는 짝은 같이 두지 않는다.
2. 그림: (`S:blue:square`, `BOT:arm`처럼 대문자로 시작하는 것은 `index.html`이 직접 그린다) `npm pack @iconify-json/fluent-emoji-flat`을 풀어서 `node tools/icons.cjs <icons.json>`
3. 음성: `pip install kokoro-onnx soundfile` 후 `python tools/voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin>`
   (모델은 github.com/thewh1teagle/kokoro-onnx 릴리스 `model-files-v1.0`). 새 문장만 새 묶음으로 만든다.
4. 아티팩트 "변신 로봇 질문 게임"에도 같은 파일을 반영한다.

# 3D 로봇과 상점

- `robot3d.js`는 `tools/3d/src/`를 묶은 결과다. 직접 고치지 말고 소스를 고친 뒤 저장소 밖 폴더에서 다시 묶는다:
  `mkdir /tmp/b && cd /tmp/b && npm i three@0.188 esbuild && cp <저장소>/robot-question/tools/3d/build.mjs . && node build.mjs <저장소>/robot-question/tools/3d`
- 소스: `kit.js`(도형, 재질, 단계별 색 `LV`), `robot.js`(로봇 뼈대, 얼굴), `car/dino/tiger/truck/rocket.js`(변신 조각), `gear.js`(상점 물건 모양), `engine.js`(게임이 쓰는 `window.R3`)
- 상점 물건 늘리기: `data.js`의 `SHOP`에 한 줄(이름표, 한글, 영어, 상 개수), `gear.js`에 같은 이름표로 모양을 더하고 다시 묶은 뒤 `tools/voice.py`로 영어 이름 음성을 만든다. 값만 바꿀 때는 `data.js`만 고치면 된다.
- 단계(`lv`)가 늘면 `kit.js`의 `LV`에 그 로봇의 색을 한 줄 더한다. 없으면 처음 색부터 다시 쓴다.
- 산 물건은 `save.gear = { own: [이름표], wear: { 로봇: { 자리: 이름표 } } }`에 저장된다. 이름표를 바꾸면 산 물건이 사라지니 바꾸지 않는다.
- 3D를 못 쓰는 기기에서는 예전 그림 로봇이 나오고 상점 단추가 숨는다.
