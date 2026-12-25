# 로봇랩 심해 탐사 + 바다 생물 도감 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 잠겨 있던 심해 지역에 그림·생물 14종·촬영·도감·물속 소리를 넣고 연다.

**Architecture:** 지역 그림은 화성처럼 `worldart.js` 목록으로 입힌다. 생물은 데이터(`creatures.js`), 움직임(`sealife.js`, DOM 없는 순수 모듈), 그리기(`creatureart.js`)로 나누고 `world.js`가 잇는다. 도감은 `dex.js` 오버레이 하나를 랩과 탐험이 같이 쓴다.

**Tech Stack:** 정적 ES 모듈, Canvas 2D, Web Audio, localStorage. 빌드 도구 없음. 그림 다듬기는 Python(numpy, Pillow).

**Spec:** `docs/superpowers/specs/2026-12-25-robot-lab-sea-design.md` (바탕: `2026-12-10-robot-lab-design.md`)

## Global Constraints

- `.superpowers/sdd/2026-12-10-robot-lab/global-constraints.md`를 모두 따른다(상대 경로, 화면 크기 6종, 글자 크기, 음성 규칙, localStorage try/catch, 전투 없음).
- 저장 키는 그대로 `robot-lab-progress-v1`, `v: 1`. 새 칸은 `dex: []`(찾은 생물 id). 옛 기록은 그대로 이어진다.
- 생물 id 14개와 순서: `turtle clownfish manta seahorse octopus atolla spidercrab nautilus tubeworm dumbo vampire anglerfish giantsquid spermwhale`.
- 생물은 다치지 않는다. 도구를 써도 놀라 피하기만 한다.
- 캔버스 `filter`는 쓰지 않는다(아이패드 사파리에서 안 된다). 색이 바뀌는 그림은 미리 만들어 둔다.
- 땅 조각 56MB, 딱 맞는 크기 사본 24MB 예산을 넘기지 않는다.
- 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. 푸시는 하지 않는다.

## Review Focus

- 옛 저장 기록(`dex` 없음, 또는 `dex`에 모르는 id) → 파츠·상자는 그대로, 모르는 id만 버린다. (Task 3)
- 두 생물이 같은 순간에 보인다 → 둘 다 찍혀 저장되고, 대사는 하나씩 끝까지 나온다. (Task 3)
- 움직이는 중에 도감을 연다 → 게임이 멈추고, 닫으면 로봇이 순간이동하거나 혼자 걷지 않는다. (Task 4)
- 생물 설명 중에 미션이 끝난다 → 하던 설명만 끝까지 말하고, 줄만 선 설명은 건너뛰고 바로 축하로 넘어간다. (Task 3, 최종 수정)
- 생물 그림 하나를 못 불러온다 → 그 생물만 이모지로 나오고 게임은 계속된다. (Task 3)

---

### Task 1: 그림과 녹음 자산 (컨트롤러가 직접)

**Files:**
- Modify: `robot-lab/tools/world_art.py` (`REGIONS["sea"]`), Create: `robot-lab/tools/creature_art.py`
- Create: `robot-lab/img/world/sea/*.webp`, `robot-lab/img/creature/*.webp`
- Modify: `robot-lab/nova.js` (대사 15줄), `robot-lab/voice.mp3`, `robot-lab/voice.json`

**Interfaces — Produces:**
- 땅 무늬 `img/world/sea/{coral,kelp,wreck,vent,trench}.webp` (512×512)
- 물체 `img/world/sea/`: `coral1 coral2 coral3 coralwall boulder ledge lavarock trenchrock debris kelp1 kelp2 kelp3 seagrass submarine shipwreck chimney clam anemone jelly crab bubbler fishes current stones peak`
- 생물 `img/creature/<id>.webp` 14장. 빛나는 셋은 `<id>-glow.webp`(빛나는 픽셀만, 같은 크기), `octopus-hide.webp`(바위 색), `tubeworm-hide.webp`(깃털 없이 관만). 모두 같은 크기로 겹쳐진다. 옆을 보는 그림은 오른쪽을 본다.
- 대사 키 `dex.<id>` 14개, `dex.all`

- [ ] ChatGPT로 땅 무늬 5장, 물체 묶음을 받아 다듬는다. 눈으로 확인한다.
- [ ] 대사를 `LINES`에 넣고 Charon 목소리로 녹음한다. `bash robot-lab/tests/run.sh nova,sound,assets` 통과.
- [ ] 커밋: `로봇랩: 심해 그림과 바다 생물 대사 녹음`

### Task 2: 심해에 그림 입히기 + 어둠

**Files:**
- Modify: `robot-lab/worldart.js`, `robot-lab/worlddraw.js`, `robot-lab/regions.js`(필요한 만큼), `robot-lab/fx.js`(배경 물고기 그림)
- Test: `robot-lab/tests/worldart.test.js`, `robot-lab/tests/assets.test.js`

**Interfaces:**
- Consumes: Task 1 그림
- Produces: `WORLD_ART.sea`; 구역별 물체 그림 규칙 `variants: { '<칸 글자>@<theme>': ['스프라이트 이름', …] }`와 `variantOf(cfg, tile, theme, x, y) → 이름|null`(같은 칸은 늘 같은 그림, `worldart.js`에서 export); `DARK_ALPHA = 0.74`(불빛 밖 어둠, `worlddraw.js`에서 export); `cfg.pit = { rock, shade }`로 구덩이 벽·그늘 색을 지역마다 정함

- [ ] **Step 1: 실패하는 테스트**

```js
test('심해 물체 그림은 구역마다 다르고 같은 칸은 늘 같다', () => {
  const c = WORLD_ART.sea;
  const set = th => new Set([...Array(60).keys()].map(i => variantOf(c, 'r', th, i % 8, i >> 3)));
  eq([...set('coral')].sort(), ['coral1', 'coral2', 'coral3']);
  eq([...set('kelp')].sort(), ['kelp1', 'kelp2', 'kelp3']);
  eq([...set('vent')], ['lavarock']); eq([...set('trench')], ['trenchrock']); eq([...set('wreck')].sort(), ['debris', 'trenchrock']);
  eq(variantOf(c, 'r', 'coral', 3, 4), variantOf(c, 'r', 'coral', 3, 4));
  eq(variantOf(WORLD_ART.mars, 'r', 'dune', 1, 1), null);
});
test('variants에 적힌 그림은 모두 sprite에 있다', () => { for (const a of Object.values(WORLD_ART)) for (const l of Object.values(a.variants || {})) for (const n of l) ok(a.sprite[n], n); });
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh worldart` → 실패 확인
- [ ] **Step 3:** 구현. 해구는 화성 크레이터와 같은 둥근 분지 그리기를 쓰되 색은 짙은 남색(`cfg.pit`). 얼음 두 가지와 나무 상자는 화성 그림을 그대로 쓴다. 배경 물고기(`fish`)는 `fishes` 그림을 쓰고, 심해 `ambient`에서 `turtle`·`manta`는 뺀다(Task 3의 생물이 대신한다). 화성 화면은 바뀌지 않아야 한다.
- [ ] **Step 4:** 테스트 통과. `index.html?test=1&world=sea&robot=core,screw,claw,lamp`를 1366×1024, 984×1092, 812×375로 찍어 다섯 구역을 눈으로 확인한다. 네모난 경계, 떠 보이는 물체, 어두워서 안 보이는 바위가 없어야 한다.
- [ ] **Step 5:** 커밋 `로봇랩: 심해 지역에 그림 입힘, 어둠을 덜 깜깜하게`

### Task 3: 바다 생물 14종 — 데이터, 움직임, 그리기, 촬영

**Files:**
- Create: `robot-lab/creatures.js`, `robot-lab/sealife.js`, `robot-lab/creatureart.js`, `robot-lab/tests/creatures.test.js`
- Modify: `robot-lab/regions.js`, `robot-lab/storage.js`, `robot-lab/world.js`, `robot-lab/worlddraw.js`, `robot-lab/fx.js`(연출 `photo`), `robot-lab/app.js`, `robot-lab/nova.js`(`drain`), `robot-lab/test.html`, `robot-lab/tests/storage.test.js`

**Interfaces:**
- Consumes: Task 1 그림·대사, Task 2 `DARK_ALPHA`
- Produces:
  - `creatures.js`: `SPECIES[id] = { id, name, depth: '얕은 바다'|'깊은 바다', area: '구역 이름', fact: '한 줄', emoji, img, glow?, hide?, w(칸), sway: 'tentacle'|'swim'|'flap'|'legs'|'none', side: true|false }`, `DEX = { sea: [id 14개] }`
  - `regions.js` 심해 `life: [{ species, mode: 'still'|'roam'|'pass', x, y } 또는 { species, mode, area }]`, 미션 물건 glow1~3에 `species: 'atolla'|'vampire'|'anglerfish'`
  - `sealife.js`: `createLife(region, { rand })` → `{ list, update(dt, state, sightR) → 이벤트[] }`. 이벤트 `{ type: 'photo', species, x, y }`(생물이 보이는 반경에 새로 들어올 때마다. 한 마리당 8초에 한 번), `{ type: 'react', species }`
  - `creatureart.js`: `loadCreatureArt(base='') → Promise<Map>`, `drawCreature(ctx, c, px, py, Z, now, layer)` (`layer`: `'body'`|`'glow'`), 도감도 쓰는 `drawSpecies(ctx, id, cx, cy, w, now, o)`
  - `storage.js`: `fresh().dex = []`, `addDex(p, id) → p`(저장까지, 겹치면 그대로)
  - `nova.js`: `drain() → Promise`(지금 줄에 선 대사가 모두 끝나면 이행)
  - 앱 이벤트: 처음 찍은 생물이면 `worldEvent`가 `addDex` 후 `say('dex.<id>', { wait: false })`. 14종이 다 차는 순간 `say('dex.all')` 한 번(`seen`에 `dex.all.sea`)

자리: clownfish still (7,9, 말미잘 `anemone`과 함께, 3마리), seahorse still (6,17), octopus still (3,23), spidercrab still (28,7), nautilus still (19,10), tubeworm still (18,19), turtle·manta roam `coral`, dumbo roam `vents`, giantsquid roam `trench`, spermwhale pass `trench`(20~35초마다 세로로 천천히 지나감, 폭 7칸, 보이는 반경 대신 6칸 안이면 촬영), atolla·vampire·anglerfish는 glow1~3 자리 still.

반응(가까이 오면 한 번, 1.2초): 설계서 표의 "다가가면" 칸을 그대로 따른다. 문어는 평소 `octopus-hide`, 찍히면 원래 색으로 서서히 바뀌고 로봇이 4칸 밖으로 가면 돌아온다. 관벌레는 `tubeworm-hide`로 바뀌었다가 1.5초 뒤 나온다.

- [ ] **Step 1: 실패하는 테스트**

```js
test('생물 14종: 순서, 글자, 그림, 대사', () => {
  eq(DEX.sea, 'turtle clownfish manta seahorse octopus atolla spidercrab nautilus tubeworm dumbo vampire anglerfish giantsquid spermwhale'.split(' '));
  for (const id of DEX.sea) { const s = SPECIES[id]; ok(s.name && s.fact.length <= 24 && ['얕은 바다', '깊은 바다'].includes(s.depth) && `dex.${id}` in LINES, id); }
  eq(new Set([...REGIONS.sea.life, ...REGIONS.sea.items].map(l => l.species).filter(Boolean)).size, 14);
});
test('제자리 생물은 처음 파츠로 볼 수 있다(조명 없이도)', () => { /* still 자리마다: 칸이 . 또는 s, screw·claw·claw 로봇의 reachable 칸 중 1.2칸 안인 것이 있다 */ });
test('같은 순간에 둘이 보이면 둘 다 찍힌다', () => { /* 두 생물 옆에 로봇: update 한 번에 photo 2개, species가 다름 */ });
test('한 마리는 8초 안에 다시 찍히지 않는다', () => { /* 0.1초씩 7.9초: photo 1개, 로봇이 나갔다 9초 뒤 돌아오면 2개 */ });
test('돌아다니는 생물은 자기 구역을 안 벗어나고 NaN이 없다', () => { /* 120초, dt 0.05 */ });
test('향유고래는 60초 안에 한 번 이상 해구를 지나간다', () => {});
test('그림이 없으면 이모지로 그린다(예외 없음)', () => {});
// storage.test.js
test('옛 기록에 dex가 없어도 이어진다', () => { /* owned·boxes 유지, dex [] */ });
test('dex의 모르는 id는 버리고 addDex는 겹치지 않는다', () => {});
```

앱 테스트(`app.test.js`): 생물 옆에 로봇을 두면 `getProgress().dex`에 들어가고, 말하는 중 `complete`가 와도 `dex.*` 대사가 `true`(끝까지)로 끝난 뒤 `done.sea`가 나온다.

- [ ] **Step 2:** `bash robot-lab/tests/run.sh creatures,storage` → 실패 확인
- [ ] **Step 3:** 구현. 물결 움직임은 그림을 가로(촉수·다리) 또는 세로(헤엄) 띠 14개로 나눠 띠마다 사인만큼 밀어 그린다. 끝으로 갈수록 크게 흔들린다. "동작 줄이기"면 흔들림을 1/3로. 빛나는 그림은 어둠을 그린 뒤 `lighter`로 덧그린다. 촬영 연출은 하얀 모서리 사진틀이 생물을 감싸며 좁아지고 짧은 섬광, 처음이면 이름표가 1.8초 뜬다. 찾은 미션 생물을 그리던 `creature()` 이모지는 새 그림으로 바꾼다.
- [ ] **Step 4:** 전체 테스트 통과. 다섯 구역에서 생물 14종이 모두 보이는 화면을 찍어 확인한다.
- [ ] **Step 5:** 커밋 `로봇랩: 바다 생물 14종과 촬영`

### Task 4: 바다 생물 도감

**Files:**
- Create: `robot-lab/dex.js`, `robot-lab/tests/dex.test.js`
- Modify: `robot-lab/index.html`(`#dex`), `robot-lab/style.css`, `robot-lab/lab.js`(위쪽 [도감] 버튼), `robot-lab/world.js`(도감 버튼, `pause(on)`), `robot-lab/app.js`, `robot-lab/test.html`, `robot-lab/tests/layoutcheck.js`

**Interfaces:**
- Consumes: `SPECIES`, `DEX`, `drawSpecies`, `loadCreatureArt`, `progress.dex`, `say`, `hush`
- Produces: `createDex(root, { getProgress }) → { open(regionId='sea') → Promise(닫힐 때), close(), isOpen() }`; `startWorld(...)` 반환값에 `pause(on)`; hook `onDex()`

- [ ] **Step 1: 실패하는 테스트**

```js
test('도감 목록: 14칸, 못 찾은 것은 이름을 숨긴다', () => { /* dex ['turtle'] → .cell 14, .cell.found 1, 글자 '1/14', 못 찾은 칸에 '?'와 구역 이름, 생물 이름은 없음 */ });
test('카드: 이름·바다 깊이·신기한 점·다시 듣기, 닫으면 대사가 멈춘다', () => {});
test('못 찾은 칸을 누르면 카드가 열리지 않는다', () => {});
test('탐험 중 도감: 여는 동안 로봇·생물이 멈추고, 닫은 뒤 첫 프레임에 튀지 않는다', () => { /* 조이스틱을 누른 채 열기 → 닫은 뒤 0.5초 동안 state.x 변화 0 */ });
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh dex` → 실패 확인
- [ ] **Step 3:** 구현. 제목 `바다 생물 도감`. 못 찾은 칸은 같은 그림을 검게 칠한 그림자(`source-in`)다. 카드 그림은 물결 배경 위에서 계속 움직인다. 목록은 가로 화면 5열, 세로 화면 3열, 휴대폰 가로 7열이고 스크롤 없이 다 보인다. 카드가 열리면 `dex.<id>`를 읽는다. 버튼 크기는 56px(휴대폰 44px) 이상이다.
- [ ] **Step 4:** 전체 테스트와 `layoutcheck` 6개 화면 크기 통과, 화면을 찍어 확인한다.
- [ ] **Step 5:** 커밋 `로봇랩: 바다 생물 도감`

### Task 5: 물속 소리

**Files:**
- Modify: `robot-lab/sound.js`, `robot-lab/world.js`(`moveLoop`), `robot-lab/tools/sfxboard.html`
- Test: `robot-lab/tests/sound.test.js`

**Interfaces:**
- Produces: `AMB.sea`, 고리 `screwWater`, 효과음 `shutter`, `page`, `whale`; `moveLoop(move, speed, fly, tile, lp, medium)` — `medium === 'water'`이고 스크루면 `'screwWater'`

- [ ] **Step 1: 실패하는 테스트**

```js
test('물속 스크루는 물속 소리, 땅 위는 부르르륵', () => { const lp = {}; eq(moveLoop('screw', 1, 0, '.', lp, 'water'), 'screwWater'); ok(lp.gain > 0.3 && lp.rate <= 1.25); eq(moveLoop('screw', 0.5, 0, '.', lp, 'land'), 'screw'); });
test('심해 배경 소리와 새 효과음', () => { /* ambient('sea') → _state().ambient 'sea'; sfx('shutter'|'page'|'whale') 예외 없이 played 증가 */ });
```

- [ ] **Step 2:** `bash robot-lab/tests/run.sh sound` → 실패 확인
- [ ] **Step 3:** 구현. 물속 스크루의 최고 빠르기는 `rules.js` 물속 속도에 맞춘다. 배경은 낮은 울림과 4~9초마다 보글거림, 화성 바람과 비슷한 크기. `whale`은 90→220→120Hz로 천천히 휘는 낮은 울음 2.5초. 촬영은 `shutter`, 도감 열기·카드는 `page`, 고래가 나타날 때 `whale`.
- [ ] **Step 4:** 테스트 통과(기존 겹침 최대 크기 시험 포함).
- [ ] **Step 5:** 커밋 `로봇랩: 물속 소리(스크루·배경·셔터·고래)`

### Task 6: 심해 열기와 전체 점검

**Files:**
- Modify: `robot-lab/regions.js`(`OPEN_REGIONS = ['mars', 'sea']`), `games.js`(설명 `파츠를 끼워 나만의 로봇을 만들고 화성과 깊은 바다로 출동해요.`), `robot-lab/CREDITS.md`(필요하면)
- Test: `robot-lab/tests/regions.test.js`, `robot-lab/tests/app.test.js`

- [ ] **Step 1: 실패하는 테스트**

```js
test('화성과 심해만 열려 있고, 두 곳 상자 6개를 모두 열 수 있다', () => { eq(OPEN_REGIONS, ['mars', 'sea']); /* unlockOrder를 두 지역으로만 돌려 상자 6개 */ });
test('처음 파츠(스크루·집게·조명)로 심해 미션을 끝까지 한다', () => { /* 생물 셋 → 조개 → 기지 → complete */ });
```

- [ ] **Step 2:** 실패 확인 → **Step 3:** 구현 → **Step 4:** 전체 테스트, 6개 화면 크기, 실제 앱에서 출동→촬영→조개→성공 카드→랩까지 한 번 해 본다. 캔버스 메모리가 화성보다 크게 늘지 않는지 `_artStats`로 확인한다.
- [ ] **Step 5:** 커밋 `로봇랩: 심해 탐사 열기`. 푸시는 아빠에게 묻고 한다.

### Task 7: 화성을 더 다채롭게

아빠 요청(2026-12-25): "화성도 조금 더 다채로워지면 좋겠는데". 지금은 돌(r)과 절벽(#)이 한 가지 그림이고, 기지 바닥이 같은 철판 반복이라 단조롭다. 미션·길·상자 위치는 그대로 두고 색과 볼거리, 건드리는 놀거리를 늘린다.

**Files:**
- Modify: `robot-lab/regions.js`(mars만), `robot-lab/worldart.js`(mars 설정), `robot-lab/worlddraw.js`, `robot-lab/toys` 처리가 있는 곳(`playtools.js`/`fx.js`), `robot-lab/sound.js`
- Test: `robot-lab/tests/{regions,worldart,assets,sound}.test.js`

**그림(이미 있음):** `robot-lab/img/world/mars/`의 새 파일 26개. 땅 무늬 `basesoil crystal`, 바위 `rockDark rockStripe rockCrystal rockPebble mushroom cliffStripe`, 수정 `crystalBig crystalAmber crystalBlue shards`, 볼거리 `meteorite lavaTube greenhouse containers charger lampPost drone flag`, 바닥 장식(납작) `dPad dTracks dSalt dPebbles dBlueSand dHazard`.

- [ ] **바위 여러 가지:** 돌(r)은 구역마다 정해진 그림 몇 가지 중 칸 좌표로 정해 고른다(그릴 때마다 바뀌지 않게). 기지 `rock rockPebble`, 모래 언덕 `rockStripe mushroom`, 크레이터 `rockDark rock`, 붉은 평원 `rock rockStripe rockPebble`, 수정 골짜기 `rockCrystal rockDark`. 절벽(#)은 `cliff cliffStripe`를 섞는다. 테스트: 같은 칸은 항상 같은 그림, 구역마다 두 가지 넘게 나온다.
- [ ] **기지:** 철판은 착륙선과 home 둘레(대략 x 0~7, y 1~7)만 남기고 나머지 기지 바닥은 `basesoil`. 착륙선 아래 `dPad`, 철판 가장자리에 `dHazard` 몇 개. 볼거리로 온실(3칸 폭), 화물 상자 더미, 충전소, 가로등 2개, 깃발.
- [ ] **수정 골짜기(새 구역 `crystal`, 이름 '수정 골짜기'):** 지금 얼음 구역의 아래쪽(x 30~43, y 14~27). 바닥 `crystal`, 큰 보라 수정(3칸 폭), 노란 수정, 파란 수정, 바닥에 `shards`. 얼음 덩어리(i)는 얼음 그림 그대로 둔다(노바 힌트가 얼음이라고 말한다).
- [ ] **그 밖의 볼거리:** 크레이터 둘레에 운석, 붉은 평원에 용암 동굴 입구와 소금 땅(`dSalt`), 모래 언덕에 푸른 모래(`dBlueSand`), 기지에서 나가는 바퀴 자국(`dTracks`), 자갈(`dPebbles`)을 드문드문.
- [ ] **놀거리 3가지:** 수정(건드리면 맑은 음이 하나씩 다르게 울리고 반짝임), 드론(떠올랐다가 내려앉음), 충전소(로봇에 번개가 번쩍하고 기운이 나는 연출). 소리는 `sound.js`에서 합성(`chime`은 음 높이를 받는다).
- [ ] **지키는 것:** 시작점에서 샘플 3개·상자 3개·home까지 닿는 길이 파츠 조합마다 그대로다(기존 regions 테스트 통과). 큰 볼거리는 로봇이 못 지나가는 칸(#)이거나 길을 막지 않는 장식이다. 바닥 장식은 걷는 데 영향이 없다. 흰 로봇과 붉은 샘플이 새 바닥에서도 잘 보인다. 심해 화면은 그대로다.
- [ ] Commit: `로봇랩: 화성을 더 다채롭게(수정 골짜기·온실·여러 바위)`
