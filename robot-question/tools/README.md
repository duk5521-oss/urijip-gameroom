# 질문 늘리는 법

1. `data.js`의 미션(`hello`, `what`, `why`)에 질문을 추가한다. `lv: 6`처럼 새 번호를 쓰면 단계가 저절로 하나 늘어난다. 한 단계에 6개 이상 넣는다.
   - 교재 미션(`book`, `abc`)은 `units`에 과 이름이 있고 `lv`가 과 번호다. 모든 과가 처음부터 열려 있다. 교재의 지문과 그림은 넣지 않는다(저장소가 공개라서).
   - 답이 정해진 질문은 정답 카드에 `1`, 아이 마음대로 답하는 질문은 `open: 1`.
   - 오답 카드는 다른 의문사의 답으로 넣는다. (Where 질문이면 "It's Daddy!" 같은 것)
   - 그림 없이도 답할 수 있는 질문은 `call: 1`을 붙이면 화상영어 놀이에도 나온다.
   - 꼬리 질문: 화상영어 놀이에서 대답에 따라 이어 묻게 하려면 `data.js`의 `FOLLOW`에 그 질문 문장을 열쇠로 갈래를 적는다. `on`은 들려야 하는 말, 마지막 갈래는 `on` 없이 어떤 대답 뒤에도 말이 되는 것으로.
   - "How many" 질문은 정답과 보기를 모두 10 이상으로 한다. 그림은 `many(개수, 한 줄 칸 수, 크기, 그림...)`로 놓는다. thirteen/thirty처럼 헷갈리는 짝은 같이 두지 않는다.
2. 그림: (`S:blue:square`, `BOT:arm`처럼 대문자로 시작하는 것은 `index.html`이 직접 그린다) `npm pack @iconify-json/fluent-emoji-flat`을 풀어서 `node tools/icons.cjs <icons.json>`
3. 음성: `pip install kokoro-onnx soundfile` 후 `python tools/voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin>`
   (모델은 github.com/thewh1teagle/kokoro-onnx 릴리스 `model-files-v1.0`). 새 문장만 새 묶음으로 만든다.
4. 아티팩트 "변신 로봇 질문 게임"에도 같은 파일을 반영한다.
