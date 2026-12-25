# 로봇 식당 다시 만들기(한 화면 주방) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development (아빠가 고른 방식). 단계는 체크박스로 표시한다.

**Goal:** 넓은 지도에서 재료를 찾던 식당을, 주문표대로 정확히 요리해야 통과하고 파츠를 받는 한 화면 주방으로 바꾼다.

**Architecture:** 음식·재료·기구 데이터는 `dishes.js`, 규칙은 DOM 없는 순수 모듈 `cook.js`에 다시 쓴다(상태 `s.kitchen`). 움직임은 지금 격자 이동(`gridmove.js`) 그대로다. 카메라는 `region.fit`이면 주방 전체가 보이게 맞춘다. 주문표와 은쟁반은 `kitchenui.js`(DOM), 기구와 손님은 `kitchendraw.js`(Canvas), 저장과 축하 흐름은 `storage.js`와 `app.js`가 맡는다.

**Tech Stack:** 정적 ES 모듈, Canvas 2D, Web Audio, localStorage. 빌드 도구 없음. 그림 다듬기는 Python(Pillow, numpy).

**Spec:** `docs/superpowers/specs/2026-12-25-robot-lab-kitchen2-design.md` (바탕: `2026-12-25-robot-lab-kitchen-design.md`)

## Global Constraints

- `.superpowers/sdd/2026-12-10-robot-lab/global-constraints.md`를 모두 따른다.
- 심해·화성·마을의 움직임, 도구, 그림, 소리, 화면은 바뀌지 않는다. 마을 작업이 `claude/robot-lab-town`에서 계속되니 마을 파일(`mail.js neighbors.js townui.js towndraw.js stampart.js dexstamp.js`)과 `regions.js`의 town은 고치지 않는다.
- 저장 키 `robot-lab-progress-v1`, `v: 1` 그대로. 음식은 `dex`·`met`의 `dish-` id.
- 재료 id 14: `dough strawberry kimchi milk banana tomato pajeon noodle egg cheese choco bread meat rice`. 기구 id 4: `pan mixer pot oven`.
- 음식 id 12와 순서: `dish-strawberry dish-kimchi dish-berrymilk dish-bananamilk dish-tomatosoup dish-pajeon dish-ramen dish-pizza dish-pasta dish-chococake dish-burger dish-friedrice`. 이름·재료·기구·열리는 때·신기한 점은 설계서 표의 글자 그대로.
- 보상: 3명 `ladle`(`kitchen-ladle`), 7명 `hook`(`kitchen-hook`), 12명 `water`(`kitchen-water`).
- 주문과 다르면 손님은 받지 않고 세지 않는다. 시간제한, 태우기, 벌점, 화내기는 없다. 글자만으로 풀어야 하는 것은 없다.
- 글자 15px 이상, 주문 카드의 재료 그림 28px 이상, 주방 한 칸 44px 이상. 크기 1366×1024, 1024×768, 768×1024, 984×1092, 812×375, 667×375, 375×812에서 넘침과 가림이 없다.
- 캔버스 `filter`는 쓰지 않는다. 땅 조각 56MB, 딱 맞는 사본 24MB 예산 안.
- 상대 경로만 쓴다. 이모지를 그림 대신 쓰지 않는다. 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. 푸시하지 않는다. `.claude/`, `.superpowers/`는 커밋하지 않는다.

## Review Focus

- 김치와 딸기를 함께 들고 반죽 팬을 여러 번 누른다 → 김치가 들어가 초록이 되면 그다음 누름은 조리이고 딸기는 손에 남는다. (Task 2)
- 집게 하나인 로봇이 주문에 없는 바나나 우유를 들었다 → 먹보 통으로 바로 안내되고, 버리면 다시 요리할 수 있다. 어떤 상태에서도 할 수 있는 일이 하나는 있다. (Task 2)
- 세 번째 손님께 드리자마자 [랩으로]를 누르거나 앱을 끈다 → 손님 수와 국자가 저장돼 있고, 다음에 들어오면 천이 걷힌다. (Task 5)
- 요리 중에 화면을 돌리거나 도감을 연다 → 주방이 새 크기에 맞고, 익던 시간은 멈췄다 이어진다. (Task 3, 4)
- 첫 판 기록이 있는 기기에서 연다 → 식당 기록만 비고 화성·심해·마을의 파츠와 도감은 그대로다. 두 번째로 열 때는 아무것도 지우지 않는다. (Task 5)

---

### Task 1: 그림과 목소리 (관리자가 직접)

**Files:** Create `robot-lab/img/kitchen/*.webp`, `robot-lab/img/world/kitchen/*.webp`; Modify `robot-lab/tools/kitchen_art.py`, `robot-lab/nova.js`, `robot-lab/voice.mp3`, `robot-lab/voice.json`

**Interfaces — Produces:**
- `img/kitchen/`: `food-<재료>.webp`와 `bin-<재료>.webp` 14, `<음식 id>.webp` 12, `dish-mystery.webp`, `mixer.webp mixer-on.webp pot.webp pot-on.webp oven.webp oven-on.webp oven-open.webp`, `trash.webp trash-open.webp trash-full.webp`, `cover.webp`(선반 천), `cover-big.webp`(기구 천), `tray.webp lid.webp`
- 대사 열쇠: `brief.kitchen`(바꿈) `order.<음식 id>` 12 `dex.<음식 id>`(없는 9) `cook.short cook.wrongFood cook.wrongTool serve.no trash.hint reward.first reward.more menu.open`, 바꿈 `scene.kitchen.flipfail` `done.kitchen` `again.kitchen` `warn.noTool.kitchen` `dex.all.kitchen`; 안 쓰게 된 `where.*`와 첫 판 음식 `dex.*`는 지운다

- [ ] 그림 묶음을 ChatGPT로 만들고 잘라 저장, 눈으로 확인 → 커밋 `로봇랩: 한 화면 주방 그림`
- [ ] Task 5에서 글이 굳은 뒤 녹음 → 커밋 `로봇랩: 한 화면 주방 대사 녹음`

### Task 2: 요리 규칙

**Files:** Modify `robot-lab/dishes.js`, `robot-lab/cook.js`; Test `robot-lab/tests/cook.test.js`(새로 씀)

**Interfaces — Produces:**
- `dishes.js`: `FOODS[id] = { id, name, img, bin, open }`, `TOOLS[id] = { id, name, img, open }`, `DISHES[id] = { id, name, foods, tool, open, fact, img }`, `DISH_IDS`, `MYSTERY = 'dish-mystery'`, `STAGES = [{ at: 3, box, part }, …]`, `openAt(served) → { foods, tools, dishes }`(배열), `GUESTS`, `GUEST_IDS` 그대로. `open`은 0·3·7·12
- `newKitchen(region, { dex = [], served = 0 }, rand) → k = { devices: [{ id, x, y, tool, foods: [], state, t, stir, dish }], bins, seats, trash, hold: [{ kind: 'food'|'dish', id }], served, stage, … }`. `state`: `idle cook flip done`(팬), `idle cook done`(믹서·오븐), `idle stir done`(냄비). `stage`는 0·3·7·12
- `judge(k, device) → { dish }` | `{ short: seat, missing: [재료] }` | `{ mystery: true, why: 'food'|'tool', wrong: [재료], seat }`, `readySeat(k, device) → seat|null`(초록)
- `actionAt(s, side) → { act, at, target, i }|null`. act: `take putback swap put cook flip stir plate serve gulp refuse`
- `useKitchen(s, side)`, `tickKitchen(s, dt, ev)`, `nextTarget(s, dish)`, `capacity(s)`, `cooks(region)`, `openStage(s) → ev`(천 걷기: stage를 served에 맞추고 `{ type: 'open', foods, tools, dishes }`)
- 이벤트: `take putback swap refuse` `put{id,food}` `short{seat,missing}` `cook{id,tool,dish}` `flip{id}` `funny{kind:'flipfail'}` `stir{id,left}` `ready{id,dish}` `mystery{id,why,wrong,seat}` `plated{id,dish}` `serve{seat,dish}` `no{seat,dish}` `gulp{kind,id}` `guest{seat,guest,dish}` `dish{dish}` `goal{done,total}` `reward{at,box,part}` `complete`
- `region.goal = { type: 'cook', count: 3, needsAny: ['claw','hook'] }`, `region.stations` kind `device{tool} bin{food} seat trash`

규칙은 설계서 "요리 순서"가 기준이고 다음을 못 박는다.
- 팬 `cook` 3초 → `flip`(누를 때까지 기다림) → 뒤집으면 1초 뒤 `done`. 뒤집개가 없으면 처음 한 번 `flipfail`(다시 `cook`, 재료는 그대로). 믹서 1.5초, 오븐 3초, 냄비 젓기 3번(국자를 끼면 1번). 수수께끼 요리도 같은 동작을 거친 뒤 `ready` 대신 `mystery`.
- `serve`의 `dish` 이벤트 뒤에 `goal`, 3·7·12명째면 `reward`, 3명째면 `complete`를 이 차례로 다음 tick에 낸다. `served`는 저장된 값에서 이어 센다. `complete`는 3명째 한 번만.
- 닫힌 재료·기구는 `actionAt`이 `null`이고 주문에 나오지 않는다. 열린 음식 수가 세 자리보다 많으니 주문은 겹치지 않는다. 처음 셋은 `dish-strawberry dish-berrymilk dish-kimchi`. 그 뒤로는 도감에 없는 열린 음식 먼저, 다음은 방금 드린 음식이 아닌 것.
- 국자는 냄비, 뒤집개는 팬에만 쓰는 도구다. 집게·걸이는 모든 일을 한다.
- `nextTarget`: 드릴 음식 → 버릴 것으로 손이 꽉 참(먹보 통) → 뒤집기·젓기·담기 → 초록 기구 조리 → 든 재료 넣기 → 다음 재료. 화살표만 따라가면 언제나 손님이 채워진다.

- [ ] **Step 1:** 시험(이름 그대로): `차림표: 12가지, 기구와 재료 묶음이 모두 다르다`, `단계마다 열리는 것이 설계서 표와 같다`, `한 번에 하나씩, 주문에 맞는 재료부터 넣는다`, `초록이면 재료를 들고 있어도 조리한다`, `이미 든 재료는 넣지 않는다`, `모자라면 시작하지 않고 빠진 재료를 알린다`, `다른 재료나 기구면 수수께끼 요리와 까닭`, `주문과 다르면 받지 않고 세지 않는다`, `먹보 통: 차례, 주문에 맞는 음식은 안 먹는다`, `팬·냄비·믹서·오븐의 마무리와 파츠 도움`, `3·7·12명째 보상과 complete 차례, 이어 세기`, `닫힌 재료는 주문에 없다`, `화살표만 따라가면 집게 하나·둘·걸이·뒤집개·국자 로봇 모두 15명을 채운다(씨앗 200)`, `아무 버튼이나 눌러도(무작위 3000번) 할 일이 없는 상태가 없다`
- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** `bash robot-lab/tests/run.sh cook` 통과(지도와 화면 시험은 Task 3·4까지 실패해도 된다. 보고서에 적는다)
- [ ] **Step 5:** 커밋 `로봇랩: 정확히 만들어야 통과하는 요리 규칙`

### Task 3: 한 화면 지도와 카메라

**Files:** Modify `robot-lab/regions.js`(kitchen), `robot-lab/world.js`(resize·aimCamera), `robot-lab/rules.js`(보상 파츠), `robot-lab/lab.js`(파츠 수 표시); Test `robot-lab/tests/{regions,gridmove,rules}.test.js`

**Interfaces:**
- Consumes: Task 2 stations 모양, `STAGES`
- Produces: `region.fit = true`(카메라가 지도 전체를 담는다), `region.rewards = [{ id, part, at }]`(boxes는 `[]`), `region.areas` 하나(`tile`), stations 23~25개, `toys` 3개(`toaster dishes cat`), `v.fit = { x, y, w, h }`(주방이 놓인 화면 px)

- 지도 가로 12칸, 세로 7~8칸. 재료 14와 먹보 통은 벽을 따라, 팬 2와 냄비는 가운데 섬, 믹서·오븐은 위쪽. 손님 셋은 아래쪽 식탁. 처음 열리는 재료 다섯과 믹서는 서로 가깝다. 화면 구석(조이스틱·버튼 자리)에 닿는 칸에는 station이 없다.
- 카메라: 주문표(위)와 조종 버튼을 뺀 자리에 전체가 들어가게 칸 크기를 정하고 멈춰 둔다. 칸이 44px보다 작아지면 44px로 두고 가로로만 따라간다. 날아올라도 줌을 바꾸지 않는다.
- `unlockOrder`는 rewards를 언제나 얻을 수 있는 것으로 센다. 랩의 지역 버튼은 rewards도 상자처럼 `받은 수/3`으로 센다.

- [ ] **Step 1:** 시험: `모든 station은 바로 옆에 설 칸이 있고 처음 로봇 셋(바퀴·스크루·프로펠러)이 다 닿는다`, `어느 재료에서 어느 기구까지도 12걸음 안`, `섬을 도는 길이 둘`, `여섯 크기에서 station이 조종 버튼과 주문표에 가리지 않는다`, `칸은 44px 이상, 좁으면 가로로만 따라간다`, `화면을 돌리면 다시 맞는다`, `보상 파츠로 모든 파츠를 얻는다`, `다른 지역 카메라는 전과 같다`. 식당에만 해당하던 옛 지도 검사(놀거리 12, 큰 볼거리, 상자, 어두운 창고)는 식당을 빼고 다른 지역에는 그대로 둔다
- [ ] **Step 2~4:** 실패 확인 → 구현 → `regions,rules,gridmove,play,cook` 통과
- [ ] **Step 5:** 커밋 `로봇랩: 한 화면 주방 지도와 카메라`

### Task 4: 주문표와 조리 화면

**Files:** Modify `robot-lab/kitchenui.js`, `robot-lab/kitchendraw.js`, `robot-lab/worldart.js`(kitchen), `robot-lab/worlddraw.js`, `robot-lab/roomdraw.js`, `robot-lab/fx.js`, `robot-lab/style.css`; Test `robot-lab/tests/{kitchen,worldart,assets,fx}.test.js`, `robot-lab/tests/layoutcheck.js`

**Interfaces:**
- Consumes: Task 1 그림 이름, Task 2 상태·이벤트, Task 3 `v.fit`
- Produces: `createKitchenUi(root, state, { onHint }) → { update, arrow, bump, wrong(seat, foods, tool), reward({ part, dishes }) → Promise, destroy }`, 주문 카드 `.order`(얼굴, 음식, 재료 그림들, 기구 그림, `준비됨`), 남은 접시 표시 `.plates`(다음 파츠 그림자와 접시 칸), 은쟁반 `.tray`(뚜껑 열림 → 파츠 → 이름)

- 카드를 누르면 `onHint(dish)`와 함께 그 재료 선반과 기구가 4초 반짝인다. 틀렸을 때 튀는 것은 `short`·`no`·`mystery` 이벤트로 움직인다. 재료가 틀렸으면 틀린 재료 그림이 기구에서 크게 튀어나온다.
- 기구마다 상태가 눈에 보인다: 넣은 재료 그림, 초록 빛, 익는 모습, 뒤집을 때와 저을 때의 표시, 다 된 음식. 팬케이크 반죽 그림은 `dough`가 든 음식에만.
- 닫힌 선반은 `cover`, 닫힌 기구는 `cover-big`. `open` 이벤트에 하나씩 휙 걷힌다. 먹보 통은 입을 벌리고 삼키고 배가 부르다 돌아온다. 손님은 받지 않을 때 고개를 젓는다(화난 얼굴은 아님).
- 조명을 끼면 첫째 주문의 재료 선반이 늘 은은하게 빛난다.
- 벽 너머 창과 김, 매달린 냄비로 살아 있게 한다. 옛 식당에만 쓰던 그림과 코드(서리, 카펫, 어두운 창고 등)는 마을이 쓰는 것을 뺀 나머지를 지운다. 바퀴 자국처럼 다른 지역이 쓰는 것은 둔다.

- [ ] **Step 1:** 시험: 카드에 재료와 기구가 주문과 같다 / 누르면 onHint와 4초 빛 / 초록일 때만 준비됨 / short·no·mystery가 맞는 카드와 그림을 움직인다 / 모든 상태를 그림이 있을 때와 없을 때 오류 없이 그린다 / 은쟁반 Promise는 끝나야 풀리고 destroy하면 바로 풀린다 / 안 쓰는 그림 파일이 없다
- [ ] **Step 2~4:** 실패 확인 → 구현 → 관련 시험과 `layoutcheck kitchen` 일곱 크기. 화면을 찍어 눈으로 본다
- [ ] **Step 5:** 커밋 `로봇랩: 주문표와 조리 화면`

### Task 5: 저장, 파츠 보상, 도감, 흐름

**Files:** Modify `robot-lab/storage.js`, `robot-lab/app.js`, `robot-lab/world.js`, `robot-lab/creatures.js`(DEX.kitchen), `robot-lab/dexdish.js`, `robot-lab/nova.js`(글만), `robot-lab/regions.js`(OPEN_REGIONS); Test `robot-lab/tests/{storage,dex,appkitchen,app,nova}.test.js`

**Interfaces:**
- Consumes: Task 2 이벤트·`openStage`, Task 4 `reward`, `region.rewards`
- Produces: `progress.served`(정수), `addServed(p) → p`, `reward(p, { box, part }) → p`(openBox와 같은 기록), `DEX.kitchen = DISH_IDS`

- 드리는 순간 바로 저장한다: `served + 1`, 도감, 보상 파츠를 한 번에.
- `raw.served`가 없는 기록은 한 번만 비운다: `missions.kitchen`, `kitchen-*` 상자, `ladle hook water` 파츠, `dish-*` 도감·met, `seen`의 `newpart.ladle/hook/water`·`dex.all.kitchen`. 비운 뒤에는 `served: 0`을 저장한다. 다른 값은 그대로.
- 차례: 3명째는 음식 설명 → 축하 → 은쟁반 → 진짜 로봇 카드 → 버튼 → [더 요리하기]면 천 걷기. 7·12명째는 음식 설명 → 은쟁반 → 천 걷기(조종은 잠시 멈춤). 이미 가진 파츠면 은쟁반 대신 축하와 천 걷기만. 들어올 때 `stage`가 `served`보다 낮으면 천부터 걷는다. 말이 끝나기 전에 넘어가지 않는다.
- 12명 뒤로 다섯 명마다 `again.kitchen`. `cook.short`·`serve.no`는 세 번에 한 번만. `cook.wrongFood`·`cook.wrongTool`은 늘. `trash.hint`는 처음 한 번(`seen`).
- 도감의 음식 카드는 재료 있는 곳 대신 재료와 기구 그림을 보인다. 못 만든 음식은 그림자와 "?"만.

- [ ] **Step 1:** 시험: 비우기(첫 판 기록·새 기록·다른 지역·두 번째 열기) / 드리자마자 끄기 / 3·7·12명째 차례와 말 순서 / 이미 가진 파츠 / 카드 뒤 [더 요리하기]와 [랩으로] / 랩에서 새 파츠 소개 / 다시 들어오면 이어 세기 / 도감 12칸과 축하
- [ ] **Step 2~4:** 실패 확인 → 구현 → `storage,dex,nova`, `app,appflow`, `appsea,appkitchen,apptown` 통과
- [ ] **Step 5:** 커밋 `로봇랩: 식당 파츠 보상과 새 메뉴 열기`

### Task 6: 소리

**Files:** Modify `robot-lab/sound.js`, `robot-lab/world.js`(소리 연결), `robot-lab/tools/sfxboard.html`; Test `robot-lab/tests/{sound,nova}.test.js`

- 새 소리: `mixer`(윙 1.5초), `bubble`(냄비, 젓기마다), `ding`(오븐), `poof`(수수께끼), `gulp`(꿀꺽과 트림), `whisk`(천 걷힘), `lid`(은쟁반 뚜껑). `put`은 그릇에 담기는 가벼운 소리, `short`·`no`는 혼내지 않는 갸웃 소리. 지글지글 고리는 익는 팬이 있을 때만. 배경은 지금 식당 것.
- [ ] 시험(크기 범위, 끝 뚝 소리, 연결 이름, 떠나면 멈춤) → 구현 → 커밋 `로봇랩: 한 화면 주방 소리`

### Task 7: 전체 확인

**Files:** Modify `games.js`(필요하면), 시험

- [ ] 마을 가지의 마지막 커밋을 합친다. 음성은 두 쪽 열쇠가 모두 있는지 확인한다.
- [ ] 모든 시험(묶음 나란히), layoutcheck 전 지역, 진짜 시간으로 처음부터 12명까지 실플레이(1366×1024, 812×375, 375×812), 메모리 예산. 커밋 `로봇랩: 한 화면 주방 열기`
