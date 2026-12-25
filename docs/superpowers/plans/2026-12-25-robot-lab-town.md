# 로봇랩 드론 배달(이웃 찾아 배달하기, 우표 모음, 깜짝 사건) 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 잠겨 있던 마을을 단서를 보고 이웃을 찾아 택배를 드리고 우표를 모으는 곳으로 만들어 연다.

**Architecture:** 마을만의 규칙은 순수 모듈 둘에 둔다: 이웃·우표·사건 데이터 `neighbors.js`, 택배와 깜짝 사건 `mail.js`(상태 `s.town`). 움직임은 화성과 같은 `play.js` 그대로다. `playtools.js`는 `region.goal.type === 'mail'`이면 `mail.js`에 넘기기만 한다. 그리기는 `towndraw.js`, 화면 위 주소 카드는 `townui.js`이고, 식당의 주문표와 같이 쓰는 것(할 일 그림, 화살표, 쉬면 안내, 그림 없을 때 이름)은 `guideui.js`로 뽑는다. 도감 창에는 우표 탭(`dexstamp.js`)을 더한다.

**Tech Stack:** 정적 ES 모듈, Canvas 2D, Web Audio, localStorage. 빌드 도구 없음. 그림 다듬기는 Python(numpy, Pillow).

**Spec:** `docs/superpowers/specs/2026-12-25-robot-lab-town-design.md` (바탕: `2026-12-10-robot-lab-design.md`, `2026-12-25-robot-lab-sea-design.md`, `2026-12-25-robot-lab-kitchen-design.md`)

## Global Constraints

- `.superpowers/sdd/2026-12-10-robot-lab/global-constraints.md`를 모두 따른다.
- 심해·화성·식당의 움직임, 도구, 그림, 소리, 화면은 바뀌지 않는다. 기존 테스트는 마을 전용이던 것 말고는 고치지 않는다.
- 저장 키는 `robot-lab-progress-v1`, `v: 1` 그대로. 우표는 `dex`·`met`에 `stamp-` id로 함께 저장한다.
- 집 id 9개와 순서: `bakery fire diving star camp farm taekwondo library vet`. 사건 id 3개: `duck cat smoke`. 우표 id = `stamp-` + 집 또는 사건 id, 순서는 집 9개 다음 사건 3개.
- 이웃 id: 식당의 `bear penguin fox rabbit otter tiger`와 새 `raccoon owl puppy`.
- 구역 id·이름·theme: `street` 큰길 `paving` / `river` 강가 `sand` / `park` 공원 `grass` / `alley` 골목 `brick` / `hill` 언덕 옥상 `roof`.
- 상자 id·내용물·needs는 그대로: `town-rocketgun` [['laser'],['water']], `town-light` [['propeller'],['rocket']].
- 간판 글자: 빵집, 소방서, 잠수 가게, 천문대, 탐험 캠프, 채소 가게, 태권도장, 도서관, 동물병원, 우체국. 그림에 넣지 않고 게임 글꼴로 코드가 쓴다.
- 시간제한, 벌점, 분실, "틀렸다"는 말이나 표시는 없다. 글자만으로 풀어야 하는 것은 없다(그림과 목소리가 늘 함께).
- 캔버스 `filter`는 쓰지 않는다. 땅 조각 56MB, 딱 맞는 크기 사본 24MB 예산을 넘기지 않는다.
- 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. 푸시는 하지 않는다. 식당 마무리 커밋보다 뒤에만 쌓는다.

## Review Focus

- 택배를 든 채 강이나 낮은 지붕 위를 날다가 버튼을 뗀다 → 택배를 잃지 않고, 내려앉을 수 있는 곳에서 내린다. 떠 있을 때는 드리기가 되지 않는다. (Task 3)
- 아기 오리가 따라오는 중에 엘리베이터를 타거나 강을 건너거나 도감을 연다 → 오리가 곁에 다시 나타나고 사라지지 않는다. (Task 3)
- 택배 둘을 들고 한 집 앞에서 버튼을 여러 번 누른다 → 맞는 것 하나만 건네고 다른 하나는 그대로 든다. (Task 3)
- 마지막 택배를 드리는 순간 노바가 다른 말을 하고 있거나 사건을 풀고 있다 → 우표는 바로 저장되고, 설명을 듣고 축하로 간다. (Task 5)
- 스크루 로봇이 땅에서 기어간다 → 모든 집과 사건을 25초 안에 닿고, 물 밖 어디서든 물로 돌아갈 수 있다. (Task 2)

---

### Task 1: 그림과 녹음 자산 (컨트롤러가 직접)

**Files:**
- Modify: `robot-lab/tools/world_art.py`(`REGIONS["town"]`), `robot-lab/tools/kitchen_art.py`(새 이웃·선물)
- Create: `robot-lab/img/world/town/*.webp`, `robot-lab/img/town/*.webp`
- Modify: `robot-lab/nova.js`(대사), `robot-lab/voice.mp3`, `robot-lab/voice.json`

**Interfaces — Produces:**
- 땅 무늬 `img/world/town/{paving,sand,grass,brick,roof,water}.webp`(512×512)
- 건물(간판 자리는 빈 판): `post clock bakery fire diving star camp farm taekwondo library vet`. 지붕 색이 서로 다르다: 빵집 주황, 소방서 빨강, 잠수 가게 하늘색, 천문대 남색 둥근 지붕, 탐험 캠프 초록 천막, 채소 가게 노랑, 태권도장 검은 기와, 도서관 보라, 동물병원 분홍
- 소품: `hedge fence tree bigTree lampPost bench mailShelf bridgeRail elevator pinwheel laundry statue boat reeds car ledge windVent trampoline fountain flowerbed flowerbedOn pigeons duck duckling catTree cat smokeBin bell crate`, 납작한 장식 `dCrosswalk dLeaves dPuddle dMat dPetals dChalk`
- `img/town/`: 이웃 `{raccoon,owl,puppy}-{wait,happy}` 6장, 선물 `gift-<집 id>` 9장, `parcel`
- 대사 키: `dex.stamp-*` 12, `dex.all.town`, `clue.<집 id>` 9, `event.duck event.cat event.smoke`, `wrong.home`, `again.town`, `blocked.roof`, 고친 `brief.town`

- [ ] 그림을 받아 다듬고 한 장에 모아 눈으로 확인한다. 커밋 `로봇랩: 마을 그림`
- [ ] Task 2가 끝나 건물 자리가 정해지면 단서 문장을 확정하고 Charon으로 녹음한다(무료 체험 크레딧 안). `bash robot-lab/tests/run.sh nova,assets` 통과. 커밋 `로봇랩: 마을 대사 녹음`

### Task 2: 마을 지도

**Files:**
- Modify: `robot-lab/regions.js`(town만), `robot-lab/tests/regions.test.js`(town에 해당하는 것만)

**Interfaces — Produces:** `REGIONS.town` — 44×28, `name: '드론 배달'`, `areas` 5개, `goal: { type: 'mail', count: 3, needsAny: ['claw','hook'] }`, 그리고
- `post: { x, y, w }`: 택배 선반(막힌 칸, 가로 w칸). 바로 아래 줄에서 집는다
- `homes: [{ id, building: landmark id, host: [x,y], far: 0|1|2 }]`: `host`는 이웃이 선 막힌 칸이고 그 아래와 양옆 가운데 둘 이상이 빈칸이다. `far`는 우체국에서 바퀴 걸음으로 가까운 셋 0, 중간 셋 1, 먼 셋 2
- `events: { duck: { at: [x,y], to: [x,y] }, cat: { tree: [x,y], tramp: 놀거리 id }, smoke: { at: [x,y], bell: [x,y] } }`
- `landmarks` kind = Task 1 건물 이름. 큰 나무·동상·배도 여기 둔다. `links`로 엘리베이터 둘(큰길 쪽 하나, 물길 옆 하나)
- 물건 `items`에는 나무 상자만 남는다. `zones`는 `home`만

자리 원칙:
- 칸 글자: 강과 물길 `w`, 낮은 지붕(잠수 가게, 채소 가게, 빵집, 태권도장, 동물병원)과 옥상 가장자리 `p`(프로펠러가 넘는다), 높은 건물과 담 `#`, 징검다리·낮은 담 `g`.
- 강이 위아래로 흐르고 구역마다 폭 2칸 작은 물길이 뻗는다. 모든 `host` 앞과 사건 자리는 물길에서 3칸 안쪽(옥상 두 집은 물길 옆 엘리베이터 앞이 3칸 안쪽). 다리는 강에 둘 이상, 물길마다 하나 이상.
- 걸리는 시간(칸별 실제 빠르기로 잰 가장 빠른 길): 우체국 → 모든 `host` 앞이 바퀴 15초, 스크루 25초 안쪽. 처음 세 집(`bakery fire diving`)은 바퀴 7초 안쪽이고 방향이 서로 다르다.
- 집마다 드나드는 길이 둘 이상. `host` 앞 3×2칸은 비어 있고 다른 집·놀거리·상자와 겹치지 않는다.
- 건물 위쪽(뒤)으로 로봇이 지나갈 수 있는 칸은 지붕에 2칸 넘게 가려지지 않는다.
- 놀거리 14개 이상, 구역마다 2개 이상. 볼거리 kind 6개 이상. 이동 즐길거리는 지금처럼 이동 파츠마다 하나 이상.
- 똑같은 네모 구역이 되지 않게: 강은 굽이치고, 골목은 꼬불꼬불하고, 옥상은 층이 둘이다.

- [ ] **Step 1: 테스트 바꾸기**(실패하는 것)

```js
test('마을: 집 아홉, 이웃 앞은 넓고 서로 안 겹친다', () => {});
test('마을: 모든 이동 파츠가 처음 파츠만으로 아홉 집과 세 사건 자리에 닿는다', () => {});
test('마을: 바퀴 15초, 스크루 25초 안쪽. 처음 세 집은 바퀴 7초', () => { /* 칸별 speedOn·BASE·CRAWL로 다익스트라 */ });
test('마을: 스크루는 물 밖 어디서든 물로 돌아간다', () => {});
test('마을: 프로펠러로 가면 걸어가는 길보다 30% 넘게 짧은 집이 넷 이상', () => {});
test('마을: 나무 상자를 어디로 밀어도 갇히거나 집·사건이 막히지 않는다', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh regions` → 실패 확인 → **Step 3:** 지도를 짠다 → **Step 4:** `regions,rules,play` 통과. 지도 글자와 큰 그림(칸을 색으로 칠한 PNG), 집마다 "옆에 있는 큰 볼거리"를 보고서에 적는다.
- [ ] **Step 5:** 커밋 `로봇랩: 마을 지도 새로 짜기`

### Task 3: 택배와 깜짝 사건 규칙, 우표 데이터, 저장

**Files:**
- Create: `robot-lab/neighbors.js`, `robot-lab/mail.js`, `robot-lab/tests/mail.test.js`
- Modify: `robot-lab/play.js`(`createPlay`), `robot-lab/playtools.js`(마을이면 `mail.js`로 넘김, 옛 `deliver` 목표 코드는 지운다), `robot-lab/creatures.js`(`DEX.town`), `robot-lab/storage.js`, `robot-lab/test.html`, `robot-lab/tests/{play,storage}.test.js`

**Interfaces:**
- Consumes: Task 2의 `post homes events links` 모양(시험은 파일 안의 작은 지도로 한다. Task 2를 기다리지 않는다)
- Produces:
  - `neighbors.js`: `HOMES[id] = { id, name(간판), host(이웃 id), roof: { name, color }, gift: { name, img }, clue: { text, near: landmark kind } }`, `HOME_IDS`, `HOSTS[id] = { id, name, wait, happy }`(식당 `GUESTS`를 함께 쓴다), `STAMPS[id] = { id, name, area, fact }`, `STAMP_IDS`. 이름·fact는 설계서 표의 글자 그대로
  - `mail.js`: `mails(region)`, `newTown(region, robot, dex, rand = Math.random) → t`, `s.town = t`
    - `t.parcels[] = { home, state: 'shelf'|'held'|'done', slot }`(셋), `t.served`, `t.round`, `t.news[]`(식당 `kitchen.news`와 같은 뜻: 아직 앱에 못 전한 우표)
    - `t.hosts[id] = { mood: 'wait'|'open'|'happy'|'tilt'|'away', t }`
    - `t.event = null | { id, state: 'new'|'follow'|'coming'|'done', x, y, t }`
  - `handCap(s)`: 식당 `capacity`와 같은 수(한 함수로 합친다)
  - `mailAction(s, side) → { act: 'pick'|'give'|'wrong'|'save'|'splash', target } | null`(상태를 바꾸지 않는다), `useMail(s, side) → 이벤트[]`, `tickMail(s, dt, ev)`
  - `mailTarget(s, home?) → { x, y } | null`: 화살표가 가리킬 곳. 선반에 있으면 우체국, 들었으면 그 집(다른 층이면 엘리베이터), 다 드렸으면 null
  - 이벤트: `pick{home}` `give{home,gift}` `wrong{home}` `stamp{stamp}` `parcels`(새 택배) `event{id,state}` `goal{done,total}` `complete`

규칙:
- 선반이나 이웃에서 1.2칸 안, 땅에 있을 때(`alt === 0`, `air` 없음) 집게·걸이로 `pick`·`give`한다. 바라보는 방향은 보지 않고 가까운 것을 고른다. 선반에서는 왼쪽 것이 아니라 로봇에서 가까운 칸의 택배를 든다. 손이 꽉 찼으면 `null`.
- `give`: 그 집 택배를 들었으면 건넨다. 아니면 `wrong`(이웃 `tilt` 1.2초, 택배는 그대로). `mood: 'open'` 1.2초 → `happy` 2초 → `wait`. `stamp` 이벤트는 `open`이 끝날 때 나온다. 기다리는 동안 떠나거나 랩으로 가도 우표는 남는다(`news`).
- 셋째 `stamp`와 같은 `step`에 `complete`. 3초 뒤 `parcels`로 새 택배 셋. `goalParts`는 `{ key: 'parcel', done, total: 3 }`.
- 고르기: 도감에 우표가 하나도 없으면 `bakery fire diving`. 다음부터 우표 없는 집을 먼저, 그 안에서 `far` 0·1·2를 하나씩(모자라면 있는 것으로). 스크루면 `far` 대신 물길에서 가까운 순서. 우표 없는 집이 셋보다 적으면 다 받은 집으로 채운다. 셋은 늘 서로 다른 집이다.
- 집게로 택배를 땅에 내려놓거나 뒤집개로 치는 일은 없다(택배는 `items`에 넣지 않는다).
- 사건: 도감에 `stamp-duck`이 없으면 첫 `give` 뒤 `duck`. 그다음은 `parcels`마다, 떠 있는 사건이 없을 때 우표 없는 사건부터 하나(다 있으면 돌아가며). 안 푼 사건은 남는다. 푼 뒤에는 `done` 3초 뒤 사라진다.
  - `duck`: 1.2칸 안에 가면 `follow`. 로봇 뒤 0.9칸을 따라오고 4칸 넘게 벌어지거나 `link`를 타면 로봇 곁으로 폴짝 온다. 엄마 자리 `to` 2칸 안에 가면 `done`.
  - `cat`: 나무 1.5칸 안에서 `alt ≥ 0.5`(프로펠러)이거나, 1.2칸 안에서 집게·걸이(`save`), 또는 `tramp` 놀거리에 닿으면 `done`.
  - `smoke`: 물대포를 1.5칸 안에서 쏘면(`splash`) `done`. 또는 종 0.8칸 안에 가면 `coming`: 곰이 2.5초 동안 달려와 끄고 `done`, 곰은 2초 뒤 돌아간다. 그동안 소방서의 `mood`는 `away`고 `give`는 `null`이다.
  - `done`이 되는 순간 그 사건의 `stamp` 이벤트.

- [ ] **Step 1: 실패하는 테스트**

```js
test('이웃 아홉과 우표 열둘: 순서, 이름, 신기한 점', () => { eq(DEX.town, STAMP_IDS); /* 12개, fact 24자 이하 */ });
test('들고 → 드리고 → 우표, 셋이면 complete 한 번, 3초 뒤 새 택배 셋', () => {});
test('다른 집이면 갸웃하고 택배는 그대로', () => {});
test('둘을 들고 여러 번 눌러도 맞는 것 하나만 건넨다', () => {});
test('떠 있거나 뛰는 중에는 집거나 드리지 않는다. 날다가 내려와도 택배가 그대로다', () => {});
test('고르기: 처음 셋, 그다음 우표 없는 집 먼저, 멀고 가까운 곳 섞기, 스크루는 물길 가까운 순', () => {});
test('아기 오리: 따라오고, 엘리베이터와 강을 건너도 곁에 있고, 엄마에게 가면 우표', () => {});
test('고양이: 프로펠러·집게·트램펄린 어느 것으로도', () => {});
test('연기: 물대포로 끄거나 종을 울린다. 곰이 없는 동안 소방서 택배는 기다린다', () => {});
test('사건은 한 번에 하나, 안 풀어도 배달은 끝까지', () => {});
test('무작위 5000번: 택배는 늘 셋이고 사라지거나 늘지 않는다', () => {});
test('mailAction은 상태를 바꾸지 않고 useMail과 늘 같다', () => {});
// storage.test.js
test('stamp-도 저장된다. 모르는 stamp-는 버린다. 옛 기록이 그대로 이어진다', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh mail,storage` → 실패 확인 → **Step 3:** 구현 → **Step 4:** `mail,storage,play,cook,creatures,dex` 통과
- [ ] **Step 5:** 커밋 `로봇랩: 택배와 깜짝 사건 규칙`

### Task 4: 우표 모음

**Files:**
- Create: `robot-lab/dexstamp.js`, `robot-lab/stampart.js`
- Modify: `robot-lab/dex.js`(`KINDS.town`), `robot-lab/style.css`, `robot-lab/app.js`(`openDex`의 탭 고르기만), `robot-lab/tests/{dex.test.js,layoutcheck.js}`

**Interfaces:**
- Consumes: `STAMPS`, `HOMES`, `HOSTS`, Task 1 그림
- Produces: `stampart.js`: `loadStampArt(base='') → Promise<Map>`, `drawStamp(ctx, id, cx, cy, w, { art, on, tilt = 0, now })`(톱니 테두리 + 건물 + 이웃. `on`이 아니면 빈 테두리와 `?`). 창 제목 `우표 모음`, 탭 글자 `우표`. 카드: 우표를 만지면 반짝이며 기운다

- [ ] **Step 1: 실패하는 테스트**

```js
test('우표 탭: 12칸, 못 받은 것은 빈 테두리와 ?와 구역 이름, 이름은 숨김', () => {});
test('마을에서 열면 우표부터, 랩에서는 마지막에 모은 쪽부터', () => {});
test('열두 장을 다 모으면 dex.all.town을 한 번만', () => {});
test('우표를 만지면 기울어진다', () => {});
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 전체 테스트, `layoutcheck` 6개 크기에서 탭 셋이 넘치지 않음 → **Step 5:** 커밋 `로봇랩: 우표 모음`

### Task 5: 마을 화면 — 주소 카드, 배달 연출, 길 안내, 끝난 다음

**Files:**
- Create: `robot-lab/guideui.js`(식당과 같이 쓰는 것), `robot-lab/townui.js`, `robot-lab/towndraw.js`, `robot-lab/tests/town.test.js`, `robot-lab/tests/apptown.test.js`
- Modify: `robot-lab/kitchenui.js`(뽑아낸 것을 부르기만), `robot-lab/world.js`, `robot-lab/worlddraw.js`(부르는 곳만), `robot-lab/fx.js`(새 이벤트), `robot-lab/app.js`, `robot-lab/style.css`, `robot-lab/test.html`, `robot-lab/tests/layoutcheck.js`

**Interfaces:**
- Consumes: `mailAction mailTarget s.town HOMES HOSTS STAMPS drawStamp`, 대사 키
- Produces:
  - `townui.js`: `createTownUi(root, state, { onHint(home) }) → { update(now, busy), arrow(), bump(), destroy() }`(식당 `createKitchenUi`와 같은 모양). `world.js`는 둘 가운데 하나를 `ui`로 쓴다
  - `towndraw.js`: `loadTownArt(base='')`, `townParts(ctx, s, v, art, sx, sy, Z, now, dpr) → [[정렬 y, 그리기], …]`(선반, 이웃, 든 택배, 선물, 오리·고양이·연기·곰), `drawSigns(...)`(간판)
  - `app.js`: `cooks(region)`으로 갈라지던 끝난 다음 흐름을 `endless(region)`(식당과 마을)으로. 카드 버튼은 마을에서 [더 배달하기]·[랩으로]. `isNew`·`discover`·`metAgain`이 우표도 다룬다

동작:
- 주소 카드(위쪽 세 장, 진짜 `<button>`, 56px 이상, 한글 aria-label): 단서 그림(볼거리 그림 + 지붕 색을 칠한 지붕 모양) + 짧은 단서 글. 휴대폰 가로(812×375)에서는 글을 접고 든 카드만 글을 보인다. 든 카드는 빛나고, 드리면 ✔.
- `pick` → 카드가 가운데로 크게 떴다가(1.6초) 제자리로 가고 노바가 `clue.<집>`. 크게 뜬 동안에도 조종된다.
- 카드를 누르면: 아직 안 들은 단서면 읽어 준다. 들은 단서면 읽어 주면서 화살표 4초. 선반에 있으면 화살표가 우체국. 든 지 30초가 지나면 화살표가 한 번 4초 뜬다. 노바가 말하는 중에는 새로 말하지 않고 화살표만.
- 건물 3칸 안에 가면 간판이 커진다(글자 최소 22px, 어두운 테두리). 처음 가 보는 화면에서도 간판은 늘 보인다.
- `wrong` → 이웃이 갸웃하고 손을 흔든다. `wrong.home`은 세 번에 한 번만 말한다.
- `give` → 상자 뚜껑이 튀고 선물이 커지며 튀어나온다 → `stamp` → 우표가 화면 가운데 쾅 찍힌다(1.6초, 이름 함께). 처음이거나 다시 설명할 차례면 노바 설명.
- 사건: 생기면 그 자리에 느낌표, 노바가 `event.<id>` 한 번. 화면 밖이면 가장자리에 작은 느낌표. 풀면 하트와 우표.
- 건물 뒤에 로봇이 있으면 그 건물만 0.45까지 비친다. 떠 있는 로봇은 낮은 지붕 위로 보인다.
- 처음 깬 뒤·이미 깬 뒤의 흐름, 축하 중 새 우표 저장과 설명 미루기는 식당과 같은 코드로 한다(베끼지 않는다).
- `blocked`: 낮은 지붕 `p`면 `blocked.roof`, 선반·이웃이 선 칸이면 말도 소리도 없다.

- [ ] **Step 1: 실패하는 테스트**

```js
test('주소 카드 세 장: 들면 빛나고 드리면 ✔, 새 택배가 오면 바뀐다', () => {});
test('카드 첫 번째는 단서만, 두 번째는 화살표까지. 선반에 있으면 우체국을 가리킨다', () => {});
test('30초 못 찾으면 화살표가 한 번. 노바는 재촉하지 않는다', () => {});
test('할 일 그림이 mailAction과 같다(없으면 숨김)', () => {});
test('식당 화면은 전과 똑같다(guideui로 뽑은 뒤에도 kitchen 테스트 그대로 통과)', () => {});
// apptown.test.js
test('첫 성공: 셋째 우표 설명을 끝까지 → 축하 → 카드 → [더 배달하기]면 같은 마을이 이어진다', () => {});
test('축하하는 동안 푼 사건의 우표도 저장되고, 설명은 이어 할 때', () => {});
test('드리자마자 [랩으로] → 우표가 남아 있다', () => {});
test('이미 깬 마을: 셋마다 again.town, 카드 없음', () => {});
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh town,apptown` → 실패 확인 → **Step 3:** 구현
- [ ] **Step 4:** 전체 테스트, `layoutcheck`에 마을을 더해 1366×1024, 1024×1366, 1092×880, 984×1092, 812×375, 375×812에서 넘침·겹침 0. 카드·배달·우표·사건·안내 화면을 찍어 눈으로 본다.
- [ ] **Step 5:** 커밋 `로봇랩: 마을 화면(주소 카드, 배달, 깜짝 사건)`

### Task 6: 마을에 그림 입히기

**Files:**
- Modify: `robot-lab/worldart.js`(`WORLD_ART.town`), `robot-lab/worlddraw.js`, `robot-lab/regions.js`(town 장식만), `robot-lab/fx.js`(배경 생명·놀거리), `robot-lab/tests/{worldart,assets}.test.js`

**Interfaces:**
- Consumes: Task 1 그림, Task 2 지도, Task 5 `townParts drawSigns`
- Produces: `WORLD_ART.town`. 물 `w`는 이어진 한 덩어리로, 둥근 물가와 흐르는 물결로 그린다. 배경 생명 `pigeon duck car cat`: 차는 정해진 길만 천천히 오가고 로봇 2칸 앞에서 멈춘다(로봇을 막거나 밀지 않는다)

- [ ] **Step 1:** 테스트: 다섯 구역 땅이 다르고, 마을 물체의 모든 kind에 sprite가 있고(이모지 0), 막혀 보이는 것은 막힌 칸에만 있고, 물가가 칸 모양으로 각지지 않는다(물 경계 꺾임 각 검사는 식당 얼음과 같은 방법).
- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현. 땅 경계는 야외답게 자연스럽게 굽는다(`wander`), 골목 담과 울타리는 이어진 한 덩어리. 옥상은 난간과 그림자로 높아 보이고 노을빛이 돈다. 다리는 난간이 있어 물 위로 떠 보인다.
- [ ] **Step 4:** 전체 테스트. 구역마다 1366×1024, 984×1092, 812×375로 찍어 눈으로 본다. 심해·화성·식당이 전과 같은지 견준다. 메모리 예산 안.
- [ ] **Step 5:** 커밋 `로봇랩: 마을에 그림 입힘`

### Task 7: 마을 소리

**Files:**
- Modify: `robot-lab/sound.js`, `robot-lab/world.js`(`eventSound`만), `robot-lab/tools/sfxboard.html`, `robot-lab/tests/sound.test.js`

**Interfaces — Produces:** `AMB.town`(새소리와 잔잔한 강물), 효과음 `unwrap stampHit pigeon quack lift bell douse`. 연결: `give`→`doorbell` 다음 `unwrap`, `stamp`→`stampHit`(처음이면 `chime`도), `link`→`lift`(마을만), 오리 `follow`→`quack`, 종→`bell`, 연기 끔→`douse`, 비둘기 놀거리→`pigeon`, 이웃 기뻐함→`yum`과 같은 결의 소리

- [ ] **Step 1: 실패하는 테스트** — 이름마다 예외 없이 `played`가 늘고 `ambient('town')`이 돈다. 겹침 최대 크기 시험에 마을 조합(배경+프로펠러+우표+비둘기)을 더한다.
- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 통과 → **Step 5:** 커밋 `로봇랩: 마을 소리`

### Task 8: 마을 열기와 전체 점검

**Files:**
- Modify: `robot-lab/regions.js`(`OPEN_REGIONS`에 `town`), `games.js`(설명 `파츠를 끼워 나만의 로봇을 만들고 화성, 바다, 식당, 마을로 출동해요.`), `robot-lab/tests/{regions,apptown}.test.js`

- [ ] **Step 1: 실패하는 테스트**

```js
test('네 지역이 모두 열려 있고 상자를 모두 열 수 있다', () => {});
test('처음 파츠로 조이스틱과 버튼만으로 첫 배달 셋을 끝낸다(바퀴, 프로펠러, 스크루)', () => {});
test('이동 파츠 여섯 가지로 열두 우표를 모두 모을 수 있다', () => {});
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 전체 테스트, 6개 화면 크기, 진짜 시간으로 출동→배달 셋→카드→더 배달하기→사건→우표 모음→랩까지 해 보고 콘솔 오류 0과 헤맨 곳을 적는다.
- [ ] **Step 5:** 커밋 `로봇랩: 드론 배달 마을 열기`. 푸시는 아빠에게 묻고 한다.
