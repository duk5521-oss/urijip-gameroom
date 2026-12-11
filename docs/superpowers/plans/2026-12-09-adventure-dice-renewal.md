# 함정 모험 주사위 리뉴얼 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 판을 같은 간격의 큰 칸 지그재그로 바꾸고(가로 10×5, 세로 5×10), 배경을 차분하게 하고, 내레이션 180문장을 Gemini TTS로 새로 녹음한다.

**Architecture:**
- `layout.js`가 방향별 배치를 계산한다. `W`, `H`, `CELL`, `cellPos`를 ES 모듈 live binding(`export let`)으로 내보낸다.
- 그래서 `setLayout()`을 한 번 부르면 view·fx·director·main이 import한 값이 함께 바뀐다.
- `view.js`의 정적 판 그림은 배치가 바뀔 때 다시 만든다.
- 녹음은 라이온즈 야구장 방식(`lions_voice.py`)을 복사한 스크립트로 한다.

**Tech Stack:** 빌드 없는 바닐라 ES 모듈, canvas 2D, 헤드리스 Edge 테스트, Python + Gemini 2.5 Pro TTS + Speech-to-Text.

**Spec:** `docs/superpowers/specs/2026-12-09-adventure-dice-renewal-design.md`

## Global Constraints

- 규칙·특수칸(`board.js` LINKS/ITEMS/EVENTS/ZONES)·캐릭터·주사위·효과음·BGM은 바꾸지 않는다. 저장 키 `adventure-dice-save`와 형식도 그대로 둔다.
- 경로는 상대 경로로 쓴다. 빌드 도구는 쓰지 않는다.
- 다크 모드에서도 잘 보여야 한다. 글자는 크게.
- 칸 크기 기준:
  - 아이패드 가로 1180×820에서 칸 한 변 ≥ 80 CSS px.
  - 휴대폰 세로 412×915에서 칸 짧은 변 ≥ 44 CSS px.
- 가로 배치: 판 영역 1190×1000, HUD는 오른쪽 250. 1~10 왼→오, 11~20 오→왼 … 41~50 왼→오(50은 맨 위 오른쪽). 물결은 없다.
- 세로 배치: 5칸×10줄, 같은 지그재그 규칙. 판 폭 1190, 판 높이 = 무대 높이 − HUD 높이(HUD ≥ 450, 남는 높이는 판이 가진다).
- 칸 크기가 출발대 위치보다 우선한다.
- 내레이션이 끝나기 전에 다음으로 넘어가지 않는다(지금의 `sayAndWait`·director 대기 방식 유지).
- 연출 중(`lock.locked() || director.busy()`)에 화면이 회전하면, 끝난 뒤 새 배치를 적용한다.
- 파일 줄바꿈: adventure-dice의 js·html은 모두 CRLF다. 편집 후 CRLF를 유지한다(새 파일도 CRLF).
- 녹음: Gemini 2.5 Pro TTS, speakingRate 1.2, 키마다 여러 번 녹음해 STT가 맞는 것을 고른다. API 키는 출력하지 않는다. 끝나면 비용을 보고한다.
- 작업 브랜치는 `adventure-dice-renewal`이다. `main` 머지·푸시는 사용자 승인 후에만 한다. `.claude/`는 커밋하지 않는다.

## Review Focus

1. 길쭉한 휴대폰 세로(412×915)에서 HUD(주사위·차례·순위)가 줄어든 높이 안에 다 들어가고, 주사위를 누를 수 있다. → Task 2에 HUD 넘침 테스트.
2. 연출 중 회전 → 연출이 끝난 뒤 말·카메라가 새 배치의 올바른 칸에 있다(옛 좌표에 남지 않음). → Task 4 테스트.
3. 함정·탈것 곡선이 새 격자에서 판 밖으로 나가지 않는다(특히 세로 5열에서 크게 휘는 곡선). → Task 3에 곡선 범위 테스트.
4. 카메라 줌(`fx.zoomTo`)이 세로 배치의 새 W·H로 범위를 제한하고, 처음 배치 전 값(1440×1000)에 묶이지 않는다. → Task 2에 카메라 중심 테스트.
5. 새 녹음 voice.json에 director가 부르는 키가 빠짐없이 있다(빠지면 `sayAndWait`가 4+1초 동안 조용히 멈춘다). → Task 6 키 테스트.

---

### Task 1: 테스트 장치와 새 배치 모듈

**Files:**
- Create: `adventure-dice/test.html`, `adventure-dice/tests/harness.js`, `adventure-dice/tests/run.sh`, `adventure-dice/tests/layout.test.js`
- Modify: `adventure-dice/js/layout.js` (전체 재작성)

**Interfaces:**
- Produces (`layout.js`):
  - `export let W, H` — 현재 월드 크기. 가로 1440×1000, 세로 1190×boardH.
  - `export let CELL` — `{ w, h }`, 칸(둥근 네모) 크기(월드 단위).
  - `export let CELL_R` — `Math.min(CELL.w, CELL.h) / 2`. 기존 호출부 호환용.
  - `export let PORT` — 현재 세로 배치인지.
  - `export function setLayout(port: boolean, stageH: number): void` — 배치를 다시 계산한다. 가로면 stageH를 무시한다.
  - `export function cellPos(n: number): {x, y}` — 0은 출발대, 1~50은 칸 중심.
  - `export function boardRect(): {x, y, w, h}` — 칸이 놓이는 영역.
  - `export function fit(vw, vh)` — 지금의 반환값에 `hudH` 추가(세로일 때 HUD 높이, 가로는 0).
  - `fanOffsets(k)` — 반지름을 `CELL_R * 0.5` 기준으로.
  - 모듈 로드 시 기본은 `setLayout(false)`.

- [ ] **Step 1: 테스트 장치를 복사한다.**
  - `lions-ballpark/tests/harness.js`와 `run.sh`를 adventure-dice로 복사한다.
  - `run.sh`의 URL은 `adventure-dice/test.html`로 바꾼다.
  - `test.html`은 라이온즈와 같은 구조로 만들고, ALL 목록은 `['layout']`로 시작한다.
- [ ] **Step 2: `tests/layout.test.js`를 쓴다.** 세 화면을 돌며 `fit(vw,vh)` → `setLayout(f.port, f.h)`로 검사한다. 화면은 `[1180,820]`(가로), `[820,1180]`(아이패드 세로), `[412,915]`(휴대폰 세로).

  | 테스트 | 확인할 것 |
  |---|---|
  | `'가로·세로 배치: 1~50 이웃 칸 간격이 모두 DX 또는 DY'` | 연속한 두 칸의 거리가 같은 줄이면 일정한 DX, 꺾이는 곳이면 일정한 DY (±0.5) |
  | `'칸끼리 겹치지 않고 판 영역 안'` | 칸 사각형(CELL.w×CELL.h)이 서로 겹치지 않고 `boardRect()` 안에 들어감 |
  | `'출발대는 어떤 칸과도 겹치지 않음'` | `cellPos(0)` 주변 90×90 사각형이 칸과 겹치지 않음 |
  | `'지그재그 방향'` | 가로: `cellPos(1).x < cellPos(10).x`, `cellPos(11).x > cellPos(20).x`, 50은 41보다 오른쪽이고 가장 위. 세로: 5칸마다 방향이 바뀌고 50이 가장 위 |
  | `'칸 크기 기준'` | 화면 칸 크기 = `CELL × f.scale`. 1180×820에서 min ≥ 80, 412×915에서 min ≥ 44 |
  | `'세로 판 높이 = 무대 높이 − HUD'` | `f.hudH >= 450`이고 `H === f.h - f.hudH` |

- [ ] **Step 3: 테스트를 돌려 실패를 확인한다.**
  - Run: `bash adventure-dice/tests/run.sh layout` (미리보기 서버 8765가 켜져 있어야 함)
  - Expected: FAIL — `setLayout`/`boardRect`가 없어서 import 오류 또는 실패.
- [ ] **Step 4: `layout.js`를 새로 쓴다.**
  - 가로: 판 1190×1000, 10열×5줄.
  - 세로: 판 1190×(f.h − hudH), 5열×10줄.
  - `hudH`: `max(450, f.h − 1600)`. 세로 판 높이가 1600을 넘지 않게 해서 칸이 너무 납작하게 길어지지 않게 한다.
  - 칸 = 간격의 약 0.88~0.9. 출발대는 1번 칸 아래 또는 옆 여백에 둔다.
- [ ] **Step 5: 테스트를 돌려 통과를 확인한다.** Run: 위와 같음. Expected: `pass=6 fail=0`.
- [ ] **Step 6: 커밋한다.** `git add adventure-dice/test.html adventure-dice/tests adventure-dice/js/layout.js` → "함정 모험 주사위: 같은 간격 지그재그 배치(가로 10×5, 세로 5×10)"

> 이 단계에서는 화면이 아직 옛 그림 그대로이고 W·H 사용처가 맞지 않을 수 있다. Task 2에서 맞춘다.

### Task 2: 화면 맞추기(main·fx·HUD)를 새 배치에 연결

**Files:**
- Modify: `adventure-dice/js/main.js` (`resize`, 렌더 루프의 dpr/카메라, 디버그 훅)
- Modify: `adventure-dice/js/fx.js` (카메라 초기값과 범위)
- Modify: `adventure-dice/index.html` (세로 HUD 높이·`.tall` 규칙)
- Test: `adventure-dice/tests/app.test.js` (새로 만들고 test.html ALL에 추가)

**Interfaces:**
- Consumes: `fit`, `setLayout`, `W`, `H`, `PORT` (Task 1)
- Produces:
  - `fx.resetCamera(): void` — 카메라를 `{x: W/2, y: H/2, scale: 1}`로.
  - `window.__ad = { layout(): {W, H, port}, busy(): boolean, ready: boolean }` — 테스트용 훅. 항상 둔다.
  - `main.js`의 `applyLayout(f)` — `setLayout(f.port, f.h)`를 부르고, 캔버스 크기를 W·H로 맞추고, `view.rebuild()`(Task 3)·`fx.resetCamera()`를 부른다.

- [ ] **Step 1: `tests/app.test.js`를 쓴다.** 라이온즈 `app.test.js`처럼 iframe으로 `index.html`을 연다. 저장된 게임을 넣어 두고 "이어서 하기"로 게임 화면까지 간다.

  | 테스트 | 확인할 것 |
  |---|---|
  | `'iframe 412×915: 세로 배치, 캔버스 폭 1190, HUD가 넘치지 않음'` | `__ad.layout().port === true`, `W === 1190`. `#hud`의 모든 자식이 HUD 박스 안에 있음(getBoundingClientRect). `#roll`(주사위 버튼)이 보이고 크기 > 0 |
  | `'iframe 1180×820: 가로 배치 1440×1000'` | 가로 배치와 크기 확인 |
  | `'세로 배치 후 카메라 중심 = (W/2, H/2)'` | `fx.camera()`를 훅으로 노출하거나 `__ad.camera()`로 확인 |

- [ ] **Step 2: 실패를 확인한다.** Run: `bash adventure-dice/tests/run.sh app`. Expected: FAIL (`__ad` 없음).
- [ ] **Step 3: 구현한다.**
  - `resize()`는 `fit`을 쓴다.
    - HUD 높이는 `f.hudH`로 한다.
    - `.tall`은 `f.hudH >= 540`일 때만 붙인다. HUD 안 요소 zoom은 HUD 높이 안에 들어가는 만큼만 둔다.
  - 캔버스 CSS 크기는 W×H로 한다(세로에서 1190 폭).
  - 렌더 루프는 이미 W·H를 import해 쓰므로 live binding으로 따라온다.
  - fx 카메라는 `resetCamera`를 부를 때 현재 W·H로 다시 중심을 잡는다.
  - 타이틀 화면의 `images.map` 그림은 지금처럼 W×H를 꽉 채운다.
- [ ] **Step 4: 통과를 확인한다.** Run: `bash adventure-dice/tests/run.sh layout,app`. Expected: 모두 pass.
- [ ] **Step 5: 커밋한다.** "함정 모험 주사위: 세로 화면에서 판이 화면을 넉넉히 쓰도록"

### Task 3: 차분한 배경과 큰 칸 그리기

**Files:**
- Modify: `adventure-dice/js/view.js` (`buildStatic`, `drawIcons`의 아이콘·배지 크기, `linkCurve` 휘는 정도, `rebuild` 추가)
- Test: `adventure-dice/tests/view.test.js` (ALL에 추가)

**Interfaces:**
- Consumes: `W`, `H`, `CELL`, `CELL_R`, `cellPos`, `boardRect`, `PORT` (Task 1)
- Produces:
  - `view.rebuild(): void` — 정적 판 캔버스를 현재 배치로 다시 만든다. `applyLayout`(Task 2)이 부른다.
  - `linkCurve(from, to)`는 시그니처를 유지한다.

- [ ] **Step 1: `tests/view.test.js`를 쓴다.**

  | 테스트 | 확인할 것 |
  |---|---|
  | `'모든 함정·탈것 곡선이 판 영역 안 (가로·세로)'` | LINKS마다 `linkCurve` 위 41점이 `boardRect()`에서 20 이상 벗어나지 않음 |
  | `'배경이 칸보다 어둡고 차분함'` | `view` 정적 캔버스에서 칸 사이 배경 픽셀(아무 칸에도 안 걸린 점 50개)의 평균 밝기가 칸 중심 픽셀 평균 밝기의 0.45 이하. 배경 픽셀의 밝기 표준편차가 40 이하(0~255) |
  | `'rebuild 뒤 정적 캔버스 크기 = W×H'` | 세로 배치로 바꾸고 rebuild하면 크기가 W×H |

  `view`는 테스트에서 `createView(document.createElement('canvas'), images, fakeFx)`로 만든다. 이미지는 `img/*.webp`를 불러서 넘긴다.
- [ ] **Step 2: 실패를 확인한다.** Run: `bash adventure-dice/tests/run.sh view`. Expected: FAIL. 배경 밝기 조건과 `rebuild` 없음.
- [ ] **Step 3: 구현한다.**
  - **배경**
    - 아래→위로 정글 `#16301f`, 동굴 `#1e1b3a`, 화산 `#3a1a14`, 하늘 `#14223f` 근처의 어둡고 채도 낮은 색을 쓴다.
    - 각 구역 띠는 그 구역 칸들의 y 범위를 따르고, 경계는 그라데이션으로 섞는다.
    - `map.webp`는 globalAlpha 0.12 안팎으로 깔거나 빼서 테스트 기준을 맞춘다.
  - **길:** 이웃 칸 사이를 굵은 옅은 띠로 잇는다.
  - **칸**
    - 둥근 네모(모서리 반지름 ≈ 0.22×min(w,h))에 거의 불투명한 밝은 돌색을 쓴다.
    - 구역 색 테두리 4~6을 두르고, 번호는 `800 ${0.42*min}px` 이상으로 쓴다.
  - **아이콘·배지**
    - 아이콘은 `min(CELL.w, CELL.h) * 0.95`로 그린다.
    - 번호 배지는 칸 아래쪽 안에 들어가게 키운다(글자 ≥ 22).
  - **곡선:** 판 밖으로 나가면 bend를 줄인다.
  - `rebuild`는 `staticLayer = buildStatic()`이다.
- [ ] **Step 4: 통과를 확인한다.** Run: `bash adventure-dice/tests/run.sh`. Expected: 전부 pass.
- [ ] **Step 5: 눈으로 확인한다.**
  - 미리보기 브라우저에서 1180×820, 820×1180, 412×915 다크 모드로 게임 화면 스크린샷을 찍는다.
  - 확인할 것: 번호가 읽히는지, 배경이 칸보다 튀지 않는지, 화살표가 번호를 가리지 않는지.
  - 어색하면 색·bend를 조정하고 테스트를 다시 돌린다.
- [ ] **Step 6: 커밋한다.** "함정 모험 주사위: 차분한 구역 색 배경, 크고 또렷한 칸"

### Task 4: 연출 중 회전은 연출이 끝난 뒤 적용

**Files:**
- Modify: `adventure-dice/js/main.js` (`resize`, 굴림 끝 `finally`, 시작 연출 끝)
- Test: `adventure-dice/tests/app.test.js`에 추가

**Interfaces:**
- Consumes: `applyLayout(f)` (Task 2), `lock.locked()`, `director.busy()`
- Produces: `pendingFit` — 바쁠 때 들어온 resize를 담아 두고, `lock.release()` 직후 `flushLayout()`이 적용한다.

- [ ] **Step 1: 테스트를 쓴다.** `'굴리는 중에 회전하면 끝난 뒤 세로 배치로, 말은 새 칸 위치에'`
  - 가로 iframe에서 주사위를 굴린다(`#roll` 클릭).
  - 바쁜 동안 iframe을 412×915로 바꾸고 `__ad.layout().port === false`를 확인한다.
  - `busy()`가 false가 될 때까지 기다린다.
  - `port === true`를 확인한다.
  - 현재 차례 말의 표시 위치가 `cellPos(state.players[i].pos)` ± 30 안에 있는지 확인한다. 훅 `__ad.piece(i)`로 view의 표시 위치를 노출한다.
- [ ] **Step 2: 실패를 확인한다.** Run: `bash adventure-dice/tests/run.sh app`. Expected: FAIL (바쁜 중에 바로 바뀜, 또는 `piece` 없음).
- [ ] **Step 3: 구현한다.**
  - `resize()`: 바쁘면 `pendingFit = f`만 저장한다(무대 CSS scale·위치는 바로 갱신해도 된다). 아니면 `applyLayout(f)`.
  - `lock.release()` 뒤에는 `flushLayout()`을 부른다. `flushLayout()`은 pending이 있으면 적용하고, view에 말 위치를 다시 잡게 한다(`view.snap()`이나 기존 `setState` 재호출).
- [ ] **Step 4: 통과를 확인한다.** Run: `bash adventure-dice/tests/run.sh`. Expected: 전부 pass.
- [ ] **Step 5: 커밋한다.** "함정 모험 주사위: 연출 중 화면을 돌려도 끝난 뒤 새 배치로"

### Task 5: 목소리 후보 녹음 → 사용자 선택 (사용자 확인 지점)

**Files:**
- Create: `~/Documents/taekwon-hero/indep/adventure_voice.py` (`lions_voice.py`를 복사해서 수정)
- Create: `~/Documents/taekwon-hero/indep/adventure_say.json` (다듬은 문장)
- Create (게임 저장소에는 넣지 않음): 후보 샘플 mp3 3개

**Interfaces:**
- Produces:
  - `adventure_voice.py [--sample VOICE ...] [--new] [KEY ...]`
    - 키와 기본 문장은 `~/Documents/taekwon-hero/adventure-voice/lines.json`에서 읽는다.
    - `adventure_say.json`에 같은 키가 있으면 그 문장으로 바꿔 읽는다.
    - 결과는 `adventure-dice/assets/voice.mp3`와 `voice.json`(키 → `[시작초, 길이초]`, 기존 형식과 같음)이다.
  - `PROMPT = "어린이 모험 보드게임 진행자처럼 밝고 신나게 말하세요."` (한 줄. 길면 지시문을 소리 내어 읽어 버린다)

- [ ] **Step 1: `adventure_say.json`을 쓴다.**
  - `go`: "모험 시작! 오십 번 구름 성 트로피를 먼저 잡는 친구가 이겨!"
  - `frozen`: "꽁꽁 얼어서 이번엔 쉬어! 이제 얼음이 녹았다!"
  - `magnet-none`: "앞에 친구가 없네! 그대로 있자!"
- [ ] **Step 2: 스크립트를 만든다.** `lions_voice.py`를 복사해 경로·키 목록·SAY 파일·PROMPT를 바꾸고 `--sample` 모드를 더한다.
  - `--sample`은 `title`, `trap-lava`, `turn-red-dino` 3줄을 목소리마다 녹음해 `adventure_build/sample-<voice>.mp3` 하나로 이어 붙인다.
  - 라이온즈 전용 '아웃' 탈락 규칙은 뺀다.
- [ ] **Step 3: 후보 3개를 녹음한다.**
  - Run: `PYTHONIOENCODING=utf-8 python adventure_voice.py --sample Sulafat Puck Laomedeia`
  - Expected: mp3 3개가 생기고, STT 받아쓰기가 출력된다.
- [ ] **Step 4: 멈추고 사용자에게 고르게 한다.**
  - 3개 파일을 `SendUserFile`로 보내고 어느 목소리로 할지 묻는다.
  - 답을 받기 전에는 Task 6으로 넘어가지 않는다.
  - 답(목소리 이름)은 ledger에 기록한다.

### Task 6: 내레이션 180문장 전체 녹음

**Files:**
- Modify: `adventure-dice/assets/voice.mp3`, `adventure-dice/assets/voice.json`
- Test: `adventure-dice/tests/voice.test.js` (ALL에 추가)

**Interfaces:**
- Consumes: Task 5의 `adventure_voice.py`, 사용자가 고른 목소리.

- [ ] **Step 1: `tests/voice.test.js`를 쓴다.** `'voice.json에 게임이 부르는 키가 모두 있고 길이가 0.2~8초'`
  - 기대 키는 다음을 합친 것이다.
    - `game.js`의 COLORS×CHARS로 만든 `turn-<color>-<char>` 36개
    - `win-<color>` 6개
    - `n1`~`n6`
    - `up-1`~`up-50`, `down-1`~`down-50`
    - 고정 키: `title, pick-count, pick-1..6, go, resume, trap-lava/bridge/quicksand/pit, ride-trampoline/vine/balloon/cannon, item-rocket/shield/boots/golddice, block, event-quake/rainbow/twister/magnet/portal/freeze, magnet-none, frozen, again`
  - 합계는 180개다. 기대 키가 모두 있고, 길이가 0.2 이상 8 이하인지 확인한다.
- [ ] **Step 2: 지금 파일로 통과하는지 확인한다.** Run: `bash adventure-dice/tests/run.sh voice`. Expected: PASS. 녹음 교체 후에도 지켜야 할 회귀 테스트다.
- [ ] **Step 3: director에서 대사 길이를 고정값으로 가정한 대기가 있는지 확인한다.**
  - `grep -n "wait(" adventure-dice/js/director.js`
  - 대사 뒤에 고정 `wait(n)`만 있고 대사를 `await`하지 않는 곳이 있으면, 대사를 기다리도록 고친다. 없으면 ledger에 "없음"을 기록한다.
- [ ] **Step 4: 전체를 녹음한다.**
  - Run: `PYTHONIOENCODING=utf-8 python adventure_voice.py` (백그라운드 실행)
  - Expected: 180키 모두 선택되고, STT가 정확히 맞지 않은 키 목록이 출력된다.
- [ ] **Step 5: STT가 정확하지 않은 키를 다시 녹음한다.**
  - 숫자 표기(예: "십이"→"12")나 띄어쓰기 차이만 있으면 허용한다.
  - 진짜 틀린 키는 키를 지정해 10 takes로 다시 녹음한다.
- [ ] **Step 6: 테스트를 확인한다.** Run: `bash adventure-dice/tests/run.sh`. Expected: 전부 pass.
- [ ] **Step 7: 커밋한다.** `voice.mp3`·`voice.json`·`tests/voice.test.js`·`test.html` → "함정 모험 주사위: 내레이션을 Gemini 목소리로 새로 녹음"
  - 비용(대략 문자 수×단가)을 기록해 최종 보고에 넣는다.

### Task 7: 실제 화면에서 한 판 확인

- [ ] **Step 1: 미리보기 브라우저에서 확인한다.**
  - 1180×820·820×1180·412×915 다크 모드에서 새 게임 2인을 시작한다.
  - 주사위를 몇 번 굴려 함정·탈것·아이템이 새 판에서 맞는 칸으로 움직이는지 확인한다. `localStorage` 세이브로 특수칸 바로 앞에 말을 두고 시작해도 된다.
  - 이어 하기(옛 세이브)도 확인한다.
- [ ] **Step 2: 콘솔 오류가 없는지 확인한다.** (`read_console_messages`, onlyErrors)
- [ ] **Step 3: 끝낸다.** 뷰포트를 desktop으로 되돌리고, 전체 테스트를 돌리고, 최종 리뷰를 받고, 사용자에게 한국어로 보고한다(비용 포함). `main` 반영은 사용자에게 묻는다.
