# 로봇랩 로봇 식당(격자 이동, 손님 주문, 요리 도감) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 잠겨 있던 로봇 식당을 한 칸씩 움직이며 손님 주문을 받아 요리하고 요리 도감을 채우는 곳으로 만들어 연다.

**Architecture:** 식당만의 규칙은 새 순수 모듈 셋에 둔다: 한 칸 움직임 `gridmove.js`, 음식·손님 데이터 `dishes.js`, 주문과 요리 `cook.js`. `play.js`·`playtools.js`는 `region.grid`·`region.goal.type === 'cook'`일 때 이들에게 넘기기만 해서 심해·화성은 그대로다. 그리기는 `kitchendraw.js`, 화면 위 주문표와 길 안내는 `kitchenui.js`로 나누고 `world.js`가 잇는다. 도감 창(`dex.js`)은 지역 탭을 더해 같이 쓴다.

**Tech Stack:** 정적 ES 모듈, Canvas 2D, Web Audio, localStorage. 빌드 도구 없음. 그림 다듬기는 Python(numpy, Pillow).

**Spec:** `docs/superpowers/specs/2026-12-25-robot-lab-kitchen-design.md` (바탕: `2026-12-10-robot-lab-design.md`, `2026-12-25-robot-lab-sea-design.md`)

## Global Constraints

- `.superpowers/sdd/2026-12-10-robot-lab/global-constraints.md`를 모두 따른다.
- 심해·화성의 움직임, 도구, 그림, 소리는 바뀌지 않는다. 기존 테스트는 식당 전용이던 것 말고는 고치지 않는다.
- 저장 키는 `robot-lab-progress-v1`, `v: 1` 그대로. 음식은 `dex`·`met`에 `dish-` id로 함께 저장한다.
- 음식 id 9개와 순서: `dish-plain dish-strawberry dish-blueberry dish-cheese dish-banana dish-choco dish-kimchi dish-honey dish-pajeon`.
- 재료 id 8개: `strawberry blueberry cheese`(냉장고 방) `banana choco kimchi`(창고) `honey pajeon`(텃밭). `dish-` + 재료 id = 음식 id.
- 손님 id 6개: `bear penguin fox rabbit otter tiger`.
- 구역 id·이름·theme: `kitchen` 주방 `tile` / `fridge` 냉장고 방 `frost` / `store` 창고 `plank` / `hall` 식당 홀 `carpet` / `garden` 텃밭 `grass`.
- 상자 id·내용물·needs는 그대로: `kitchen-ladle` [['propeller']], `kitchen-hook` [['lamp']] hidden, `kitchen-water` [['legs'],['propeller']].
- 시간제한, 태우기, 벌점, "틀렸다"는 말이나 표시는 없다.
- 캔버스 `filter`는 쓰지 않는다. 땅 조각 56MB, 딱 맞는 크기 사본 24MB 예산을 넘기지 않는다.
- 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. 푸시는 하지 않는다.

## Review Focus

- 조이스틱을 누른 채 도감을 열거나 [더 요리하기] 카드가 뜬다 → 돌아왔을 때 로봇은 칸 가운데에 있고 혼자 걷지 않는다. (Task 2, 5)
- 프로펠러가 조리대 위에 떠 있을 때 버튼을 뗀다 → 떨어지거나 갇히지 않고, 내려앉을 수 있는 칸에 가면 내려온다. (Task 2)
- 두 팔 버튼을 거의 동시에 누른다 → 한 번에 하나씩 처리되고 재료나 음식이 사라지거나 두 배가 되지 않는다. (Task 3)
- 손님 셋이 모두 다른 음식을 받는다 → 셋 다 세어 미션이 끝나고, 준 음식이 도감에 들어간다. (Task 3)
- 노바가 새 음식을 설명하는 중에 세 번째 손님이 먹는다 → 하던 말을 끝까지 하고 축하로 넘어간다. 그 음식은 저장된다. (Task 5)

---

### Task 1: 그림과 녹음 자산 (컨트롤러가 직접)

**Files:**
- Modify: `robot-lab/tools/world_art.py`(`REGIONS["kitchen"]`), Create: `robot-lab/tools/kitchen_art.py`
- Create: `robot-lab/img/world/kitchen/*.webp`, `robot-lab/img/kitchen/*.webp`
- Modify: `robot-lab/nova.js`(대사), `robot-lab/voice.mp3`, `robot-lab/voice.json`

**Interfaces — Produces:**
- 땅 무늬 `img/world/kitchen/{tile,frost,plank,carpet,grass,slick}.webp`(512×512). `slick` = 미끄러운 얼음
- 물체 `img/world/kitchen/`: 벽 `wallTile wallFrost wallShelf wallHall hedge`, 조리대 `counter`, 화구 `stove`, `batter`, 식탁 `table`, 볼거리 `oven bigFridge cakeTable shelfTower greenhouse`, 놀거리 `toaster pot dishes tomato iceBlock beehive flowerbed flowerbedOn`, 배경 생명 `mouse cat bee`, 즐길거리 `ramp windVent stones current`, 나무 상자 `crate`
- `img/kitchen/`: 재료 `food-<재료 id>` 8장, 재료 통 `bin-<재료 id>` 8장, 음식 `<음식 id>` 9장, 팬 `pan-empty pan-raw pan-golden pan-done`, 손님 `<손님 id>-wait`·`<손님 id>-happy` 12장(두 장의 발밑 위치와 크기가 같다)
- 대사 키: `dex.<음식 id>` 9, `dex.all.kitchen`, `where.<재료 id>` 8, `where.plain`, `blocked.counter`, `again.kitchen`(손님 셋마다 짧은 칭찬), 고친 `brief.kitchen`

- [ ] 그림을 받아 다듬고 한 장에 모아 눈으로 확인한다.
- [ ] 대사를 `LINES`에 넣고 Charon으로 녹음한다. `bash robot-lab/tests/run.sh nova,sound,assets` 통과.
- [ ] 커밋: `로봇랩: 로봇 식당 그림과 대사 녹음`

### Task 2: 한 칸씩 움직이기

**Files:**
- Create: `robot-lab/gridmove.js`, `robot-lab/tests/gridmove.test.js`
- Modify: `robot-lab/play.js`(`step`에서 `s.region.grid`면 넘김, 필요한 도우미 export), `robot-lab/rules.js`(칸 `~`), `robot-lab/input.js`(8방향으로 자르기 전 벡터), `robot-lab/test.html`

**Interfaces — Produces:**
- `gridmove.js`: `gridStep(s, input, dt) → 이벤트[]`(play.js `step`과 같은 이벤트 이름), `gridDir(input, prev) → [dx,dy]`(상하좌우 하나 또는 [0,0]), `frontCell(s) → [x,y]`(바라보는 칸)
- 상태에 더하는 값: `s.go = null | { from:[x,y], to:[x,y], t, dur, slide }`. `s.facing`은 식당에서 늘 상하좌우 단위 벡터
- `rules.js`: `TILE`에 `'~'`(미끄러운 얼음, 땅 위). 속도는 이동 파츠마다 `.`과 같다. `reachable`은 `~`를 보통 칸처럼 센다
- `input.read()`에 `rx, ry`(-1~1, 자르지 않은 조이스틱 벡터. 키보드면 `dx, dy`와 같음)를 더한다. `dx, dy`는 그대로다
- `region.solid?: Set<string>` 같은 숨은 상태는 두지 않는다. 팬·재료 통·식탁이 선 칸은 지도에서 `#` 또는 `p`다

규칙: 빠르기는 `play.js`의 칸별 속도 계산을 그대로 쓴다. 칸 가운데에 닿는 순간 조이스틱이 눌려 있으면 남은 시간을 다음 칸으로 넘겨 멈칫하지 않는다. 방향 지키기: 지금 방향 축의 크기가 다른 축의 0.7배 이상이면 지금 방향을 지킨다. 대시는 0.6초 동안 ×1.75, 손을 떼면 가던 칸에서 멈춘다. 다리는 2칸, 로켓은 3칸(3칸째가 막히면 2칸째) 앞 칸 가운데에 내리고, 못 내리면 `bounceBack`. `p` 위에서 특수 버튼을 떼면 떠 있다가 내려앉을 수 있는 칸 가운데에서 `land`. `~`에 들어서면 `slide`로 얼음이 끝나는 첫 칸 또는 막힌 곳 앞까지 1.5배 빠르기로 간다. 떠 있으면 미끄러지지 않는다. 나무 상자는 1칸씩 밀고 처음 자리에서 1칸까지만 민다.

- [ ] **Step 1: 실패하는 테스트** (작은 시험 지도를 파일 안에 만든다)

```js
test('톡 밀면 한 칸, 멈추면 칸 가운데', () => { /* 0.05초 누르고 1초 놓기 → x가 정확히 1 늘고 (x-0.5)가 정수, y 그대로 */ });
test('누르고 있으면 멈칫하지 않는다: 바퀴 2초에 6.4칸(±0.1)', () => {});
test('프레임이 들쭉날쭉해도(0.008~0.05초) 칸을 건너뛰거나 벽에 들어가지 않는다', () => {});
test('비스듬히: 큰 쪽으로 가고, 45도 언저리에서 흔들어도 방향이 바뀌지 않는다', () => { eq(gridDir({ rx: 0.8, ry: 0.3 }, [0, 0]), [1, 0]); eq(gridDir({ rx: 0.6, ry: 0.7 }, [1, 0]), [1, 0]); eq(gridDir({ rx: 0.3, ry: 0.9 }, [1, 0]), [0, 1]); });
test('막힌 쪽으로 밀면 그대로 서서 그쪽을 본다', () => { /* frontCell이 막힌 칸 */ });
test('프로펠러: p를 넘는 중 버튼을 떼도 안 떨어지고, 땅 칸에서 내려온다', () => {});
test('다리 2칸, 로켓 3칸, 못 내리면 출발 칸으로', () => {});
test('얼음 ~: 끝나는 첫 칸에서 멈추고, 벽이면 앞에서 멈추고, 떠 있으면 미끄러지지 않는다', () => {});
test('움직이다 입력이 끊기고 0.1초마다 5초 → 늘 칸 가운데에서 끝난다(무작위 200번)', () => {});
test('grid가 아닌 지역은 예전과 똑같다', () => { /* 같은 입력을 준 화성: grid 분기를 타지 않는다 */ });
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh gridmove` → 실패 확인
- [ ] **Step 3:** 구현 → **Step 4:** `gridmove,play,rules,flight` 통과
- [ ] **Step 5:** 커밋 `로봇랩: 식당에서 쓸 한 칸씩 움직이기`

### Task 3: 주문과 요리 규칙, 음식 데이터, 저장

**Files:**
- Create: `robot-lab/dishes.js`, `robot-lab/cook.js`, `robot-lab/tests/cook.test.js`
- Modify: `robot-lab/play.js`(`createPlay`), `robot-lab/playtools.js`(식당이면 `cook.js`로 넘김, 옛 반죽 그릇·접시 요리 코드는 지운다), `robot-lab/creatures.js`(`DEX.kitchen`), `robot-lab/storage.js`(모르는 id 거르기에 음식 id 포함), `robot-lab/test.html`, `robot-lab/tests/{play,storage}.test.js`

**Interfaces:**
- Consumes: `frontCell(s)`
- Produces:
  - `dishes.js`: `FOODS[id] = { id, name, area, img, bin }`, `DISHES[id] = { id, name, food: 재료 id|null, area: '냉장고 방'|'창고'|'텃밭'|null, fact, img }`, `DISH_IDS`, `GUESTS[id] = { id, name, wait, happy }`, `GUEST_IDS`. 음식 이름과 fact는 설계서 표의 글자 그대로
  - 지역 데이터 `region.stations: [{ id, kind: 'pan'|'bin'|'seat', x, y, food? }]`(1칸)
  - `cook.js`: `newKitchen(region, dex, rand = Math.random) → k`, `s.kitchen = k`
    - `k.pans[] = { id, x, y, state: 'empty'|'raw'|'golden'|'flipped'|'done', t, food: 재료 id|null }`
    - `k.seats[] = { id, x, y, guest, dish, mood: 'wait'|'eat'|'leave'|'enter', t, match }`
    - `k.hold[] = { kind: 'food'|'dish', id }`(먼저 든 것이 앞), `k.served`, `k.flipTried`
  - `capacity(s)`: 집게 하나 1, 집게 둘 또는 택배 걸이 2(최대 2)
  - `actionAt(s, side) → { act: 'take'|'putback'|'swap'|'refuse'|'pour'|'top'|'flip'|'plate'|'serve', at: [x,y], target } | null`(상태를 바꾸지 않는다. 버튼 그림과 실제 동작이 같은 함수를 쓴다)
  - `useKitchen(s, side) → 이벤트[]`, `tickKitchen(s, dt, ev)`
  - `nextTarget(s, dish?) → { x, y, act } | null`: 다음에 갈 곳. `dish`를 주면 그 주문의 재료 통(기본 팬케이크나 이미 그 재료를 들었으면 쓸 팬)
  - 이벤트: `take{food}` `putback{food}` `swap{food,old}` `refuse` `pan{id,state}` `top{id,food}` `plated{id,dish}` `serve{seat,dish,match}` `dish{dish}`(손님이 먹기 시작) `guest{seat,guest,dish}`(새 손님) `funny{kind:'flipfail'}` `goal{done,total}` `complete`

규칙:
- 바라보는 칸의 `station`에 쓴다. 거기 쓸 것이 없고 상하좌우 옆 칸 가운데 할 일이 있는 곳이 **딱 하나**면 그쪽으로 돌아서 쓴다. 떠 있거나 뛰는 중(`alt > 0`·`air`)에는 쓰지 않는다.
- 팬에서 집게·걸이: 빈 팬 → `pour` / 든 재료가 있고 `food === null`이고 빈 팬이 아님 → `top`(아직 안 드린 주문에 맞는 재료 먼저, 없으면 먼저 든 것) / `golden` → `flip`(뒤집개가 없으면 처음 한 번 `flipfail`, 팬은 `raw`로 돌아가고 재료는 남는다) / `done` → `plate`(손이 꽉 찼으면 먼저 든 재료를 돌려보냄. 음식으로 꽉 찼으면 `refuse`).
- 뒤집개: `golden`이면 `flip`. 국자: 2칸 안 빈 팬 모두 `pour`. 굽는 시간은 `COOK`(3초, 2초) 그대로.
- 재료 통: 같은 재료를 들었으면 `putback` / 자리가 있으면 `take` / 꽉 찼으면 먼저 든 재료와 `swap` / 음식만 꽉 찼으면 `refuse`.
- 식탁(기다리는 손님): 든 음식 가운데 주문과 같은 것 먼저, 없으면 먼저 든 음식을 `serve`. `served` 1 증가, `dish` 이벤트. 먹기 2.5초 → 떠나기 1초 → 새 손님 들어오기 1초.
- 손님 셋마다 `complete`. 그 뒤에도 새 손님은 계속 온다. `goalParts`는 `{ key: 'guest', done: 지난 complete 뒤로 먹은 손님 수, total: 3 }`.
- 주문 고르기: 처음 가면(도감에 음식이 하나도 없으면) 첫 세 주문은 `dish-plain dish-strawberry dish-banana`. 그다음은 도감에 없고 다른 자리에서 주문하지 않은 음식부터. 다 모았으면 아무거나(다른 자리와 겹치지 않게). 손님도 자리끼리 겹치지 않는다.
- 이 지역의 도구 가운데 레이저·드릴·로켓포·물대포·조명과 놀거리 반응은 지금 그대로다.

- [ ] **Step 1: 실패하는 테스트**

```js
test('음식 9가지: 순서, 이름, 신기한 점', () => { eq(DEX.kitchen, DISH_IDS); /* 이름·fact 24자 이하, 재료 8개와 짝이 맞음 */ });
test('처음 파츠(집게+뒤집개)로 딸기 팬케이크 한 장을 끝까지', () => { /* take → pour → top → 3초 → flip → 2초 → plate → serve(match true) → dish 이벤트 */ });
test('팬 앞 순서: 노릇하거나 다 익어도 든 재료부터 올린다', () => { /* golden+strawberry → 'top', done+strawberry+food null → 'top', done+food 있음 → 'plate' 그리고 재료는 돌아감 */ });
test('다른 음식도 받아 주고 똑같이 센다', () => { /* match false 셋 → served 3, complete 1번 */ });
test('손: 집게 1, 집게 둘 2, 걸이 2 / 둘 들고 셋째 통 → 먼저 든 재료와 바꿈 / 같은 통 → 도로 넣음 / 음식만 꽉 → refuse', () => {});
test('두 팔을 같은 프레임에 눌러도 재료·음식 수가 맞는다', () => { /* 무작위 3000번 누르기: hold+pans+드린 수의 음식이 늘거나 사라지지 않음 */ });
test('뒤집개가 없으면 처음 한 번만 천장에 붙고 재료는 팬에 남는다', () => {});
test('국자는 가까운 빈 팬 둘에 한꺼번에', () => {});
test('첫 주문은 기본·딸기·바나나, 그다음은 도감에 없는 것부터, 자리끼리 안 겹침', () => {});
test('네 번째 손님부터도 계속 오고 6명째에 complete가 또 온다', () => {});
test('actionAt은 상태를 바꾸지 않고, useKitchen은 늘 actionAt과 같은 일을 한다', () => {});
test('nextTarget: 빈손이면 재료 통, 재료를 들었으면 팬, 음식을 들었으면 손님', () => {});
// storage.test.js
test('옛 기록(생물만 있는 dex)이 그대로 이어지고 dish-도 저장된다. 모르는 dish-는 버린다', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh cook,storage` → 실패 확인
- [ ] **Step 3:** 구현 → **Step 4:** `cook,storage,play,creatures,dex` 통과(식당의 옛 요리 규칙을 시험하던 것은 새 규칙으로 바꾼다)
- [ ] **Step 5:** 커밋 `로봇랩: 손님 주문과 요리 규칙`

### Task 4: 식당 지도

**Files:**
- Modify: `robot-lab/regions.js`(kitchen만), `robot-lab/tests/regions.test.js`(kitchen에 해당하는 것만)

**Interfaces:**
- Consumes: 칸 `~`, `region.stations`, `gridStep`
- Produces: `REGIONS.kitchen` — `grid: true`, 40×26, `stations`(팬 2, 재료 통 8, 식탁 3), `areas` 5개(Global Constraints의 id·이름·theme), `store`에 `dark: true`, `landmarks`(kind: `oven bigFridge shelfTower cakeTable greenhouse`), `toys`(kind: `toaster pot dishes tomato iceBlock beehive flowerbed`), `fun`, `ambient`(`mouse` store, `cat` hall, `bee` garden), `goal: { type: 'cook', count: 3, needsAny: ['claw','hook'] }`. 물건 `items`에는 나무 상자만 남는다. `zones`는 `home`만

자리 원칙:
- 출발은 주방. 팬 2개는 나란하지 않고 한 칸 띄워 같은 화면에 보인다. 팬 앞에 서면 두 팬과 가장 가까운 재료 통 가는 문이 보인다.
- 식탁 3개는 홀에 서로 4칸 안. 주방에서 홀까지 걸어서 10칸 안팎.
- 딸기는 냉장고 방 문에서 가깝고(주방 팬에서 14칸 안), 바나나도 창고 문에서 가깝다. 나머지는 방 안쪽. 가장 먼 재료도 팬에서 26칸 안.
- 창고는 선반 미로지만 막다른 길은 3칸을 넘지 않는다.
- 방마다 드나드는 길 둘 이상, 방 사이 통로 폭 2칸 이상(격자로 방향 바꾸기 쉽게).
- 긴 조리대 `p`가 주방과 홀 사이에 있어 프로펠러가 넘는다. 다리·로켓·물대포로 열리는 지름길이 하나 더 있다(기존 "지름길" 검사).

- [ ] **Step 1: 테스트 바꾸기** — `mustReach`·`targets`가 `stations`는 "그 칸의 상하좌우 옆 칸 가운데 하나에 닿으면 됨"으로 보게 하고, 필수 길 검사에서는 `~`를 벽으로 친다. 식당 볼거리·놀거리 종류 목록과 `SOLUTIONS.kitchen = [bot('wheel','claw','flipper'), bot('propeller','claw','lamp'), bot('screw','claw','flipper')]`. 새 테스트:

```js
test('식당: 팬 2, 재료 통 8가지, 식탁 3이 막힌 칸에 있고 바로 옆에 설 수 있다', () => {});
test('식당: 재료까지 거리(걸음)', () => { /* 팬 옆 칸 → 딸기·바나나 ≤14, 나머지 ≤26, 팬 → 식탁 ≤14 */ });
test('식당: 얼음 어디에 들어가도 gridStep으로 다시 나올 수 있다', () => { /* ~ 칸마다 네 방향으로 미끄러진 끝 칸들을 이어, ~가 아닌 칸에 닿음 */ });
test('식당: 방마다 드나드는 길이 둘 이상', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh regions` → 실패 확인
- [ ] **Step 3:** 지도를 짠다 → **Step 4:** `regions,rules,play,gridmove,cook` 통과. 지도 글자를 보고서에 그대로 붙이고 구역마다 한 줄로 설명한다.
- [ ] **Step 5:** 커밋 `로봇랩: 로봇 식당 지도 새로 짜기`

### Task 5: 식당 화면 — 주문표, 버튼 그림, 길 안내, 끝난 다음

**Files:**
- Create: `robot-lab/kitchendraw.js`, `robot-lab/kitchenui.js`, `robot-lab/tests/kitchen.test.js`
- Modify: `robot-lab/world.js`, `robot-lab/worlddraw.js`(부르는 곳만), `robot-lab/fx.js`(새 이벤트 연출), `robot-lab/app.js`, `robot-lab/cards.js`, `robot-lab/screens.js`, `robot-lab/style.css`, `robot-lab/index.html`(필요하면), `robot-lab/test.html`, `robot-lab/tests/{app,layoutcheck}`

**Interfaces:**
- Consumes: `actionAt`, `nextTarget`, `frontCell`, `s.kitchen`, `DISHES/FOODS/GUESTS`, Task 1 그림·대사
- Produces:
  - `kitchendraw.js`: `loadKitchenArt(base='') → Promise<Map>`, `kitchenParts(ctx, s, v, art, sx, sy, Z, now, dpr) → [[정렬 y, 그리기], …]`(팬·재료 통·식탁·손님·말풍선. worlddraw가 `list`에 더한다), `drawFront(ctx, s, sx, sy, Z, now)`(바라보는 칸 빛, 땅 바로 위), `drawHold(ctx, s, …)`(든 것), `drawDish(ctx, id, cx, cy, w, now)`(도감도 씀)
  - `kitchenui.js`: `createKitchenUi(root, state, { onHint(dish) }) → { update(now, busy), arrow() → { x, y } | null, destroy() }`: 위쪽 주문표 세 칸(손님 얼굴 + 음식 그림, 준 칸은 ✔), 도구 버튼 위 할 일 그림, 10초 쉬면 안내
  - `world.js` hook `onHint(dish)`. `showCard(root, id, { actions: [[값, 글자], …] }) → Promise<값>`(없으면 지금처럼 [닫기])
  - `app.js`: 음식 이벤트 `dish` → 처음이면 `addDex` + 설명, 아니면 `metAgain`(생물과 같은 함수). `show('card', { keep: true })`는 탐험을 멈춘 채 남긴다

동작:
- 처음 깬 뒤 카드에 [더 요리하기]·[랩으로]. [더 요리하기] → 멈춰 둔 같은 `state`로 이어지고 입력은 놓은 상태에서 시작, `finale` 풀림. [랩으로] → `show('lab')` + `revealNew`. 이미 깬 곳에서는 손님 셋마다 `again.kitchen` 한마디만.
- 주문표를 누르면 `where.<재료 id>`(기본은 `where.plain`)를 말하고 화살표가 4초 뜬다. 화살표는 로봇 둘레 0.9칸에서 목표 쪽을 가리키고, 목표가 화면 안이면 목표 위에서 통통 튄다.
- 조이스틱·버튼을 10초 동안 안 누르고 노바가 조용하면 `nextTarget`이 반짝이고 화살표가 뜬다. 움직이면 사라진다.
- `store`(`dark: true` 구역)는 그 구역 위에만 어둠을 덮는다. 로봇 둘레 1.8칸(조명이면 지금 `sight` 값)은 밝다. 재료 통은 어둠 속에서도 희미한 빛이 난다. 방을 드나들 때 어둠 가장자리가 칸 모양으로 뚝 끊기지 않게 0.6칸 번진다.
- `blocked` 대사는 식당에서 `p`면 `blocked.counter`, 팬·재료 통·식탁이 있는 칸이면 말도 소리도 없다.
- 새 음식은 접시 그림과 이름이 크게 1.8초 뜬다(생물 이름표와 같은 모양). 주문과 같으면 폭죽, 다르면 손님이 0.6초 갸웃한 뒤 기뻐한다.

- [ ] **Step 1: 실패하는 테스트**

```js
test('주문표: 세 칸에 손님과 음식, 드리면 바뀐다', () => {});
test('주문표를 누르면 그 재료 있는 곳을 말하고 화살표가 재료 통을 가리킨다', () => {});
test('도구 버튼의 할 일 그림이 actionAt과 같다(없으면 숨김)', () => {});
test('10초 쉬면 안내, 움직이면 사라짐. 노바가 말하는 중에는 안 뜸', () => {});
// app.test.js
test('첫 성공: 설명을 끝까지 → 축하 → 카드 → [더 요리하기]면 같은 state로 이어지고 새 음식이 도감에 들어간다', () => {});
test('[랩으로]면 랩으로 가고 새 파츠를 소개한다', () => {});
test('이미 깬 식당: 손님 셋마다 again.kitchen, 카드 없음', () => {});
test('화성·심해의 카드는 예전처럼 [닫기] 하나', () => {});
test('조이스틱을 누른 채 카드가 떴다가 이어 하면 로봇이 칸 가운데에 서 있고 혼자 걷지 않는다', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh kitchen,app` → 실패 확인 → **Step 3:** 구현
- [ ] **Step 4:** 전체 테스트, `layoutcheck`에 식당 화면을 더해 1366×1024, 1024×1366, 1092×880, 984×1092, 812×375, 375×812에서 넘침·겹침 0. 주문·굽기·드리기·새 음식 이름표·안내 화살표·어두운 창고 화면을 찍어 눈으로 본다.
- [ ] **Step 5:** 커밋 `로봇랩: 식당 화면(주문표, 길 안내, 더 요리하기)`

### Task 6: 요리 도감

**Files:**
- Modify: `robot-lab/dex.js`, `robot-lab/style.css`, `robot-lab/app.js`(`dex.open`), `robot-lab/tests/{dex.test.js,layoutcheck.js}`

**Interfaces:**
- Consumes: `DEX.kitchen`, `DISHES`, `drawDish`, `loadKitchenArt`
- Produces: `dex.open(regionId)`는 그 지역 탭부터 연다(도감이 없는 지역·랩이면 `sea`). 창 안 탭 `바다 생물`·`요리`. `aria-label`과 제목 `요리 도감`

- [ ] **Step 1: 실패하는 테스트**

```js
test('요리 탭: 9칸, 못 만든 것은 그림자와 ?와 재료 있는 곳, 이름은 숨김', () => { /* 기본 팬케이크의 곳은 '주방' */ });
test('탭을 바꾸면 하던 카드 대사가 멈추고 목록이 바뀐다', () => {});
test('식당에서 열면 요리부터, 심해·랩에서는 바다 생물부터', () => {});
test('아홉 가지를 다 모으면 dex.all.kitchen을 한 번만', () => {});
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현. 음식 카드 배경은 물속 대신 따뜻한 나무 식탁이고 김이 오른다. 만지면 음식이 통 튄다. 바다 생물 쪽 모습은 탭이 생긴 것 말고는 그대로다.
- [ ] **Step 4:** 전체 테스트와 `layoutcheck` 6개 크기 → **Step 5:** 커밋 `로봇랩: 요리 도감`

### Task 7: 지도에 그림 입히기

**Files:**
- Modify: `robot-lab/worldart.js`(`WORLD_ART.kitchen`), `robot-lab/worlddraw.js`, `robot-lab/regions.js`(장식 `decals`·`art`만), `robot-lab/fx.js`(배경 생명·놀거리 반응), `robot-lab/tests/{worldart,assets}.test.js`

**Interfaces:**
- Consumes: Task 1 그림, Task 4 지도, Task 5 `kitchenParts`
- Produces: `WORLD_ART.kitchen`(벽은 `'#@<theme>'` variants로 방마다 다름, `wander: 0`: 방 경계는 곧은 문지방이다)

- [ ] **Step 1:** 테스트: 다섯 구역 벽 그림이 다르고, `~`에 `slick` 무늬가 깔리고, 이모지로 그려지는 식당 물체가 하나도 없다(`toys`·`landmarks`·`stations`·`ambient`·`fun` kind마다 sprite가 있음).
- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현. 이어진 벽·조리대는 한 덩어리로 보이게 윗면을 잇고 모서리는 둥글게, 앞면 두께와 바닥 그림자를 준다. 밝은 타일 위에서도 흰 로봇이 보인다. 텃밭은 햇살이 비친다. 냉장고 방은 바닥에 하얀 김이 흐른다.
- [ ] **Step 4:** 전체 테스트. 다섯 구역을 1366×1024, 984×1092, 812×375로 찍어 눈으로 확인한다. 화성·심해 화면이 전과 같은지 같은 자리에서 찍어 견준다. `_artStats`로 메모리가 예산 안인지 본다.
- [ ] **Step 5:** 커밋 `로봇랩: 로봇 식당에 그림 입힘`

### Task 8: 식당 소리

**Files:**
- Modify: `robot-lab/sound.js`, `robot-lab/world.js`(`eventSound`, 지글지글 고리), `robot-lab/tools/sfxboard.html`, `robot-lab/tests/sound.test.js`

**Interfaces — Produces:** `AMB.kitchen`(낮은 환풍기 + 4~10초마다 멀리 달그락), 고리 `sizzle`(가까운 팬이 `raw`·`flipped`일 때, 멀수록 작게), 효과음 `pour flip plate doorbell yum slide`. 연결: `pan raw`→`pour`, `flip`→`flip`, `plated`→`plate`, `guest`→`doorbell`, 먹고 기뻐할 때 `yum`, `~` 미끄러짐→`slide`, 새 음식→`shutter` 대신 `chime`

- [ ] **Step 1: 실패하는 테스트** — 이름마다 예외 없이 `played`가 늘고, `ambient('kitchen')`, `sizzle` 고리가 굽는 동안만 켜지고 도감을 열면 멈춘다. 기존 겹침 최대 크기 시험에 식당 조합(배경+바퀴+지글지글+종)을 더한다.
- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 통과 → **Step 5:** 커밋 `로봇랩: 식당 소리`

### Task 9: 식당 열기와 전체 점검

**Files:**
- Modify: `robot-lab/regions.js`(`OPEN_REGIONS = ['mars', 'sea', 'kitchen']`), `games.js`(설명 `파츠를 끼워 나만의 로봇을 만들고 화성, 깊은 바다, 로봇 식당으로 출동해요.`), `robot-lab/tests/{regions,app}.test.js`, `robot-lab/CREDITS.md`(필요하면)

- [ ] **Step 1: 실패하는 테스트**

```js
test('화성·심해·식당이 열려 있고, 세 곳 상자 9개를 모두 열 수 있다', () => {});
test('처음 파츠(바퀴·집게·뒤집개)로 식당 미션을 조이스틱과 버튼만으로 끝까지 한다', () => { /* 실제 입력 → 손님 셋 → complete → 카드 */ });
test('처음 파츠 조합들로 아홉 음식을 모두 만들어 도감을 채울 수 있다', () => {});
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 전체 테스트, 6개 화면 크기, 진짜 시간으로 출동→주문→드리기→카드→더 요리하기→랩까지 한 번 해 보고 콘솔 오류 0을 확인한다.
- [ ] **Step 5:** 커밋 `로봇랩: 로봇 식당 열기`. 푸시는 아빠에게 묻고 한다.
