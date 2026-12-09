# 라이온즈 야구장 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 삼성 라이온즈 실제 선수로 한 구씩 진행하는 꽉 찬 화면 야구 게임 `lions-ballpark/`를 게임방에 추가한다.

**Architecture:** 화면과 분리된 순수 규칙 엔진(`engine.js`)이 상태를 받아 새 상태와 이벤트 목록을 돌려준다. 화면 쪽은 이벤트를 받아 SVG 다이아몬드 애니메이션, 전광판, 외침 음성, 폭죽으로 보여 준다. 규칙·확률은 브라우저 테스트 페이지(`test.html`)에서 고정 시드로 검증하고, 수천 판 자동 시뮬레이션으로 승률과 홈런 수를 맞춘다.

**Tech Stack:** 빌드 도구 없는 HTML/CSS/ES 모듈 JS(`<script type="module">`), SVG, Canvas(폭죽만), Web Audio(효과음, 음성 스프라이트 재생), localStorage. 음성은 Gemini 2.5 Pro TTS(기존 `~/Documents/taekwon-hero/indep/` 도구). node 없음 — 테스트는 브라우저에서 돈다.

**Spec:** `docs/superpowers/specs/2026-12-09-lions-ballpark-design.md` (먼저 읽을 것)

## Global Constraints

- 상대 경로만. `/`로 시작하는 경로 금지(사이트가 `/urijip-gameroom/` 아래에서 열림).
- 꽉 찬 화면, 스크롤 없음. 우선 화면: 아이패드 12.9 가로 1366×1024·세로 1024×1366, 폴드7 펼침 가로 1092×880·세로 984×1092. 그다음 휴대폰 812×375·375×812. 다크 모드에서도 잘 보일 것.
- `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">`, `<meta name="apple-mobile-web-app-capable" content="yes">`, 안전 영역(`env(safe-area-inset-*)`).
- 글꼴: `../Cafe24Ssurround.woff`. 6살 기준 글자 크고 짧게.
- 음성은 미리 녹음한 파일만(`speechSynthesis` 금지). 외침이 끝나기 전에는 다음 투구로 넘어가지 않는다.
- localStorage 접근은 모두 try/catch.
- 선수 데이터 출처: 아티팩트 "2027 삼성 뎁스 차트" slug `a627d989-dadf-41e9-ae82-8891a12125f8`(공개). 실제 사진 사용은 아빠가 결정함.
- 경기 길이: 3·5·7·9회(기본 3).
- 상황 표시(아빠 강조): 한 타석 결과·주자 이동이 끝날 때마다 "1사 1루", "2사 2, 3루", "무사 만루", "2사 주자 없음"을 전광판에 크게, 한 줄 설명과 짧은 음성으로. 야구장에서 일어나는 일이 명확하고 다이내믹하게 보일 것.
- 목표 수치: 승률 약 66%(무작위·섞어 쓰기 0.62~0.70, 어떤 버튼 하나만 고집해도 0.50~0.80), 3회 경기 삼성 홈런 평균 약 1.2개(1.0~1.4), 원정팀 홈런은 그보다 적게. 점수에 따라 몰래 확률을 바꾸는 도움 금지.
- `.claude/` 커밋 금지. 푸시(배포)는 아빠에게 묻고 한다.

## Review Focus

1. 애니메이션 도중 앱을 닫았다 열기 → 마지막으로 끝난 구 상태로 "이어 하기". 반쯤 진행된 장면이나 같은 구 두 번 적용 없음. (Task 5, Task 10에 테스트)
2. 애니메이션 중 버튼 연타 → 투구 한 번만 적용. (Task 10)
3. 깨진 저장값(JSON 아님, 버전 다름)이나 localStorage 예외 → 무시하고 새 경기. (Task 5)
4. 음성 파일 로딩 실패·아이패드 소리 잠금 → 외침이 시간 제한 뒤 끝난 것으로 처리되어 게임이 멈추지 않음. (Task 9)
5. 경기 중 화면 회전(가로↔세로) → 레이아웃 다시 맞춤, 다이아몬드 위 좌표 유지. (Task 7)

---

## 파일 구조

```
lions-ballpark/
  index.html      화면 뼈대 + CSS(레이아웃, 전광판, 버튼, 카드, 시작·종료 화면)
  data.js         선수·라인업·투수·원정팀·확률표 (고칠 곳은 여기 한 군데)
  engine.js       규칙 엔진 (DOM 없음, 순수 함수)
  calls.js        이벤트 → 외침 음성 키 목록 + 한 줄 설명, VOICE_KEYS
  storage.js      저장·불러오기·전적·설정 (try/catch)
  board.js        전광판 그리기
  field.js        SVG 다이아몬드와 애니메이션
  sound.js        음성 스프라이트 재생 + 효과음 합성
  fx.js           폭죽 캔버스
  app.js          화면 흐름(시작/경기/종료), 버튼, 저장, 이어 하기
  test.html       테스트 실행 페이지
  tests/*.test.js 테스트
  photos/*.jpg    선수 사진 14장
  voice.mp3, voice.json
  icon-192.png
~/Documents/taekwon-hero/indep/lions_voice.py   외침 녹음·검증·스프라이트 (기존 synth.py, mp3.py, check.py 재사용)
```

테스트 실행 방법(모든 Task 공통): 미리보기 서버 "gameroom"(python http.server, 포트 8765)에서 `http://localhost:8765/lions-ballpark/test.html?v=<숫자>`를 연다. 브라우저 도구로 `window.TEST_RESULTS`(`{pass, fail, failures:[{name,msg}]}`)를 읽는다. `document.title`도 `PASS 37` / `FAIL 2`로 바뀐다.

---

### Task 1: 뼈대, 테스트 장치, 선수 데이터

**Files:**
- Create: `lions-ballpark/test.html`, `lions-ballpark/tests/harness.js`, `lions-ballpark/tests/data.test.js`, `lions-ballpark/data.js`

**Interfaces:**
- Produces (`tests/harness.js`): `test(name: string, fn: () => void|Promise<void>)`, `eq(actual, expected, msg?)`(깊은 비교), `ok(cond, msg?)`, `near(actual, target, tol, msg?)`, `run(): Promise<void>` — 결과를 `window.TEST_RESULTS`, `document.title`, 화면 목록에 적는다.
- Produces (`data.js`):
  - `PLAYERS: Record<id, {name, num:string, pos:string, posNo:1..9|0, bats:'L'|'R', photo:string, con:1..5, pow:1..5, spd:1..5, eye:1..5}>` — 타자 9명(지명타자 `posNo:0`)
  - `LINEUP: id[9]` = `['kimjc','kimsy','parksk','diaz','choihw','leejh','kimyw','kangmh','ryujh']`
  - `PITCHERS: Record<id, {name, num, photo, stuff:1..5, control:1..5}>` — `hurado, won, choiwt, oloughlin, kimjy`
  - `STARTERS = ['hurado','won','choiwt','oloughlin']`, `CLOSER = 'kimjy'`
  - `AWAY: {name:'원정팀', batters: {num:string, con, pow, spd, eye}[9], pitcher:{stuff, control}}`
  - `POS_NAMES = {1:'투수',2:'포수',3:'1루수',4:'2루수',5:'3루수',6:'유격수',7:'좌익수',8:'중견수',9:'우익수'}`
  - `ODDS` — Task 3에서 채운다(여기서는 빈 객체로 둔다).

- [ ] **Step 1: 테스트 장치와 실패하는 데이터 테스트 작성** — `tests/data.test.js`:
  - `LINEUP 9명, 모두 PLAYERS에 있음`: `eq(LINEUP.length, 9)`, 각 id에 대해 `ok(PLAYERS[id])`
  - `수비 위치가 1~9를 빠짐없이(투수 제외 2~9) + 지명타자 1명`: `eq(LINEUP.map(id=>PLAYERS[id].posNo).sort(), [0,2,3,4,5,6,7,8,9])`
  - `디아즈는 4번, 등번호 "0", 1루수`: `eq(PLAYERS[LINEUP[3]].name,'디아즈')`, `eq(PLAYERS.diaz.num,'0')`, `eq(PLAYERS.diaz.posNo,3)`
  - `선발 4명과 마무리가 PITCHERS에 있음`
  - `원정팀 타자 9명`
  - `능력치는 1~5 정수`
- [ ] **Step 2:** `test.html` 열기 → FAIL(`data.js` 없음).
- [ ] **Step 3: `data.js` 작성.** 이름·등번호·포지션·투타는 아티팩트 JSON(`read_artifact`로 읽음)에서 그대로. 능력치는 설계 문서의 2026 기록 요약으로 정한다:
  - 디아즈·최형우: pow 5
  - 이재현·박승규: pow 4
  - 김영웅: pow 4, con 2
  - 김지찬·류지혁·김성윤: spd 5, con 4~5
  - 강민호: pow 3
  - 오러클린 등번호는 아티팩트에서 확인.
  - 원정팀은 평균 능력치를 삼성보다 약간 낮게(con·pow 평균 −0.5 정도). 정확한 값은 Task 3 조정에서 바뀔 수 있다.
- [ ] **Step 4:** 테스트 → PASS.
- [ ] **Step 5: 커밋** `git add lions-ballpark && git commit -m "라이온즈 야구장: 뼈대, 테스트 장치, 선수 데이터"`

### Task 2: 규칙 엔진 — 카운트, 아웃, 주자, 이닝, 경기 끝

**Files:**
- Create: `lions-ballpark/engine.js`, `lions-ballpark/tests/rules.test.js`

**Interfaces:**
- Consumes: `data.js`의 `LINEUP, PLAYERS, CLOSER`
- Produces (`engine.js`), 모두 입력 상태를 바꾸지 않고 새 상태를 돌려줌(`structuredClone`):
  - `type State = {v:1, innings:3|5|7|9, inning:number, half:0|1, outs:0..2, balls:0..3, strikes:0..2, bases:[Runner|null,Runner|null,Runner|null], score:[away,home], line:[number[],number[]], hits:[number,number], hr:[number,number], order:[number,number], pitcher:string, closerIn:boolean, over:boolean, winner:0|1|null, walkoff:boolean}`
    - `half 0` = 초(원정 공격, 삼성 수비), `half 1` = 말(삼성 공격). 팀 번호 0=원정, 1=삼성(홈).
    - `Runner = {team:0|1, idx:0..8}`
  - `type Event` = 다음 중 하나:
    - `{t:'pitch', kind:'fastball'|'slider'|'curve'|'changeup', zone:boolean}`
    - `{t:'call', call:'ball'|'strike'|'swingMiss'|'foul'|'buntFoul'}`
    - `{t:'hbp'}`, `{t:'walk'}`, `{t:'strikeout', looking:boolean}`
    - `{t:'contact', type:'ground'|'fly'|'line'|'bunt', pos:1..9, hit:0|1|2|3|4}`
    - `{t:'field', pos:1..9}`, `{t:'throw', from:1..9, to:'1B'|'2B'|'3B'|'H'}`
    - `{t:'hit', bases:1|2|3|4, grand:boolean}`
    - `{t:'out', how:'ground'|'fly'|'line'|'dp'|'sacFly'|'sacBunt'|'caught', pos?:number}`
    - `{t:'run', runner:Runner, from:0|1|2|3, to:1|2|3|4}` (0=타석, 4=홈)
    - `{t:'score', team:0|1, n:number}`
    - `{t:'steal', from:1|2, ok:boolean}`
    - `{t:'side', inning, half}`, `{t:'batter', team, idx}`, `{t:'closer', id}`
    - `{t:'gameOver', winner:0|1, walkoff:boolean}`
  - `type Result = {state: State, events: Event[]}`
  - `newGame({innings, starter}): State`
  - `applyCall(s, call: 'ball'|'strike'|'swingMiss'|'foul'|'buntFoul'|'hbp'): Result`
  - `applyInPlay(s, play: {type:'ground'|'fly'|'line'|'bunt', pos:1..9, hit:0|1|2|3|4}): Result` — `hit` 0이면 아웃 처리. 병살·희생플라이·희생번트는 상황에 따라 엔진이 판단.
  - `applySteal(s, ok: boolean): Result`
  - `canSteal(s): boolean` — 말(삼성 공격) + 1루 또는 2루 주자 + 다음 베이스 비어 있음. 3루 도루 없음, 앞 주자 우선.
  - `battingTeam(s): 0|1`, `currentBatter(s): {team, idx}`
- 주자 진루(제안 규칙, 화면으로 이해 가능하게 단순하게):
  - 단타: 모두 한 베이스, 2루 주자는 홈까지(2베이스).
  - 2루타: 모두 두 베이스 이상(1루 주자는 3루).
  - 3루타·홈런: 모두 홈.
  - 볼넷·몸에 맞는 공: 밀려나는 주자만.
  - 땅볼 아웃: 2아웃 미만이고 1루 주자 있으면 병살(원정·삼성 모두, `dp` 이벤트). 아니면 타자 아웃, 주자는 밀려나는 만큼 진루.
  - 뜬공 아웃 + 3루 주자 + 2아웃 미만: 희생플라이(득점).
  - 번트 아웃(`hit:0`): 타자 아웃, 주자 한 베이스씩(희생번트).
- 이닝·경기 끝:
  - 3아웃: `side` 이벤트, 주자·카운트 초기화, 공수교대.
  - 마지막 회(또는 연장) 초가 끝났을 때 삼성이 앞서면 경기 끝(말 생략).
  - 마지막 회 이상 말에 삼성이 앞서는 순간 끝내기(`walkoff:true`).
  - 마지막 회 말이 끝나고 동점이면 연장, 아니면 경기 끝.
  - 마지막 회 초 시작 시 삼성이 앞서 있으면 `pitcher = CLOSER`, `closer` 이벤트(한 번만).
  - 득점은 `line[team][inning-1]`, `score`에 더한다. 안타는 `hits`, 홈런은 `hr`.

- [ ] **Step 1: 실패하는 규칙 테스트 작성** (`tests/rules.test.js`). 시작 상태는 `newGame({innings:3, starter:'won'})`를 변형해서 만든다:
  - `볼 4개 → 볼넷, 1루 주자 생김, 카운트 0-0`
  - `만루 볼넷 → 밀어내기 1점`: `eq(r.state.score[battingTeam], before+1)`
  - `2스트라이크 파울 → 스트라이크 그대로 2`
  - `2스트라이크 번트 파울 → 삼진`: 이벤트에 `{t:'strikeout'}` 포함, `outs+1`
  - `스트라이크 3개(루킹) → strikeout looking:true`
  - `3아웃 → 공수교대, 주자 비움, half 바뀜, side 이벤트`
  - `단타: 1루·2루 주자 → 2루 주자 홈인, 1루 주자 2루, 타자 1루`
  - `홈런 만루 → 4점, hit 이벤트 grand:true, hr 증가`
  - `1루 주자 0아웃 땅볼 → 병살, outs 2`
  - `3루 주자 1아웃 뜬공 → 희생플라이 1점, outs 2`
  - `3회 경기 3회초 끝에 삼성 리드 → 경기 끝, winner 1, 말 없음`
  - `3회말 동점에서 삼성 득점 → 즉시 끝내기 walkoff:true`
  - `3회말 끝 동점 → 4회초(연장) 시작`
  - `3회초 시작 때 삼성 리드 → 마무리 등판 closer 이벤트, pitcher==='kimjy', 한 번만`
  - `도루 성공 → 1루 주자 2루`, `도루 실패 → 주자 없어지고 outs+1`
  - `canSteal: 초에는 false, 말 1루 주자+2루 빔이면 true, 만루면 false`
  - `입력 상태를 바꾸지 않음`: `applyCall` 전후 원래 객체의 JSON 문자열이 같음
- [ ] **Step 2:** 테스트 → FAIL(engine.js 없음).
- [ ] **Step 3:** `engine.js`에 위 함수 구현. 판정 순서와 진루는 Interfaces의 규칙을 따른다.
- [ ] **Step 4:** 테스트 → 모두 PASS.
- [ ] **Step 5: 커밋** `"라이온즈 야구장: 규칙 엔진"`

### Task 3: 랜덤 투구, 확률표, 시뮬레이션으로 승률·홈런 맞추기

**Files:**
- Modify: `lions-ballpark/data.js`(`ODDS` 채우기), `lions-ballpark/engine.js`
- Create: `lions-ballpark/tests/odds.test.js`, `lions-ballpark/tests/sim.js`

**Interfaces:**
- Consumes: Task 2 전체
- Produces:
  - `makeRng(seed:number): () => number` — 0 이상 1 미만, mulberry32
  - `pitch(s, choice, rng): Result`
    - 초(삼성 수비): `choice ∈ 'fastball'|'slider'|'curve'|'changeup'`, 원정 타자의 반응은 rng.
    - 말(삼성 공격): `choice ∈ 'swing'|'bunt'|'take'`, 원정 투수 구종·코스는 rng.
    - 이벤트는 `pitch` → (`call` | `hbp` | `contact` → `field`/`throw`/`hit`/`out`/`run`/`score`) → 필요시 `walk`/`strikeout`/`side`/`batter`/`gameOver`.
  - `steal(s, rng): Result` — 주자 `spd`로 성공 확률, `applySteal` 호출.
  - `ODDS` 구조(값은 조정 대상):
    - `ODDS.defense[kind] = {zone, swingZone, swingOut, contactZone, contactOut, foulShare, hbp}`
    - `ODDS.offense = {swing:{...}, take:{...}, bunt:{...}}`
    - `ODDS.batted` = 타구 결과 확률. 타자 `con/pow/spd`와 투수 `stuff/control`로 가중.
    - 구종별 성격(설계 문서): 직구 스트라이크 많고 맞으면 강한 타구, 커브 헛스윙·볼 많음, 슬라이더 헛스윙·땅볼, 체인지업 뜬공·헛스윙.
  - `tests/sim.js`: `simulate({games, innings, defense:'random'|'mixed'|kind, offense:'random'|'mixed'|'swing'|'take'|'bunt', seed}) → {winRate, homeHR, awayHR, avgRuns:[a,h]}`. 삼성 쪽은 전략대로 고르고, 주자가 있으면 `mixed`/`random`에서 가끔 `steal`.

- [ ] **Step 1: 실패하는 테스트 작성** (`tests/odds.test.js`):
  - `같은 시드 → 같은 결과`: `pitch`를 두 번 같은 시드로 돌려 `eq`
  - `구종마다 결과 분포가 다름`: 고정 상태에서 커브 2000구 vs 직구 2000구 → 커브의 헛스윙 비율 > 직구 + 0.05, 직구의 인플레이 비율 > 커브
  - `기다리기는 인플레이가 없음`: `take` 2000구 → `contact` 이벤트 0
  - `번트는 장타 없음`: `bunt` 2000구 → `hit` ≥ 2 없음
  - `시뮬레이션 승률 (3회, 4000판, mixed/mixed)`: `near(winRate, 0.66, 0.04)`
  - `시뮬레이션 승률 (random/random)`: 0.62~0.70
  - `한 버튼만 고집해도 0.50~0.80`: 수비 구종 4개 × 공격 `swing`·`take`·`bunt`의 조합 7개(나머지 쪽은 mixed) 각 2000판
  - `삼성 홈런 평균 3회 경기 1.0~1.4, 원정 홈런 평균 < 삼성`
  - `9회 경기 한 판 평균 득점 합이 4~14` (너무 큰 점수 방지)
  - `7회 경기도 승률 0.60~0.72`
- [ ] **Step 2:** 테스트 → FAIL.
- [ ] **Step 3:** `makeRng`, `pitch`, `steal`과 `ODDS` 첫 값을 구현.
- [ ] **Step 4: 조정.** 시뮬레이션 테스트가 통과할 때까지 `ODDS`와 원정팀 능력치만 바꾼다. 엔진 규칙이나 점수에 따른 보정은 건드리지 않는다. 통과한 수치(승률, 홈런)를 커밋 메시지에 적는다.
- [ ] **Step 5:** 모든 테스트 → PASS.
- [ ] **Step 6: 커밋** `"라이온즈 야구장: 랜덤 투구와 확률 (승률 0.66x, 홈런 1.2x)"`

### Task 4: 외침과 한 줄 설명

**Files:**
- Create: `lions-ballpark/calls.js`, `lions-ballpark/tests/calls.test.js`

**Interfaces:**
- Consumes: `Event`, `POS_NAMES`, `PLAYERS`, `LINEUP`, `PITCHERS`
- Produces:
  - `describe(events: Event[], s: State): {calls: string[], msg: string}` — `calls`는 차례로 재생할 음성 키, `msg`는 화면 한 줄(짧게, 이유 포함).
  - `situation(s: State): string` — `"무사 주자 없음"`, `"1사 1루"`, `"2사 2, 3루"`, `"1사 1, 3루"`, `"무사 만루"`. 3아웃·경기 끝이면 `''`.
  - `situationCalls(s): string[]` — 예 `['1사', '1루']`, `['무사', '만루']`, `['2사', '주자 없음']`. 3아웃이면 `[]`.
  - `describe`는 타석이 끝났거나(안타·아웃·볼넷 등) 주자가 움직였을 때(도루 등) `calls` 끝에 `situationCalls`를 붙이고 `msg` 끝에 상황을 붙인다. 단순 볼·스트라이크에는 붙이지 않는다.
  - `introCalls(team, idx): string[]` — 삼성: `['4번 타자', '디아즈']`, 원정: `['원정팀', '4번 타자']`
  - `pitcherCalls(id): string[]` — 선발 `['선발 투수', '원태인']`, 마무리 `['마무리 투수', '김재윤']`
  - `VOICE_KEYS: string[]` — 녹음해야 할 모든 키. 키 = 화면에 보이는 그대로의 한국어. 목록:
    - 판정: `스트라이크!`, `볼!`, `파울!`, `헛스윙!`, `삼진 아웃!`, `볼넷!`, `몸에 맞는 공!`
    - 결과: `안타!`, `2루타!`, `3루타!`, `홈런!`, `만루 홈런!`, `아웃!`, `세이프!`, `병살!`, `희생 플라이!`, `희생 번트!`, `번트 안타!`, `도루 성공!`, `도루 실패!`
    - 흐름: `플레이 볼!`, `공수 교대!`, `연장전!`, `끝내기!`, `경기 끝!`, `삼성 라이온즈 승리!`, `원정팀 승리!`
    - 수비수 9명 × {`땅볼!`, `뜬공!`, `라인드라이브!`}: 예 `유격수 땅볼!`, `중견수 뜬공!`, `3루수 라인드라이브!`
    - 상황: `무사`, `1사`, `2사`, `주자 없음`, `1루`, `2루`, `3루`, `1, 2루`, `1, 3루`, `2, 3루`, `만루`
    - 소개: `1번 타자`~`9번 타자`, `원정팀`, `선발 투수`, `마무리 투수`, 타자 9명과 투수 5명 이름
- 예시 매핑:
  - 유격수 땅볼 아웃 → `calls ['유격수 땅볼!','아웃!']`, `msg '유격수 땅볼! 1루에서 아웃'`
  - 볼 4개 → `['볼!','볼넷!']`, `'볼 4개! 볼넷, 1루로 걸어가요'`
  - 2스트라이크 파울 → `['파울!']`, `'파울! 스트라이크가 2개라 그대로예요'`
  - 3아웃 → 끝에 `'공수 교대!'`, `msg`에 `'아웃 3개! 공수교대'`

- [ ] **Step 1: 실패하는 테스트 작성:**
  - `유격수 땅볼 아웃 → calls`: 위 예시 그대로
  - `볼넷`, `2스트라이크 파울`, `3아웃 공수교대`, `만루 홈런 → '만루 홈런!'(홈런! 대신)`, `끝내기 → '끝내기!'와 '삼성 라이온즈 승리!'`
  - `모든 calls 키가 VOICE_KEYS에 있음`: Task 3의 `simulate`로 200판 이벤트를 모아 `describe`를 돌리고, 나온 모든 키가 `VOICE_KEYS`에 포함
  - `situation: 1아웃 1루 → '1사 1루', 2아웃 2·3루 → '2사 2, 3루', 0아웃 만루 → '무사 만루', 2아웃 빈 루 → '2사 주자 없음'`
  - `단타 후 calls 끝이 situationCalls`, `볼 하나에는 상황 없음`
  - `msg는 30자 이하`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** `calls.js` 구현.
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `"라이온즈 야구장: 외침과 설명"`

### Task 5: 저장, 이어 하기, 전적

**Files:**
- Create: `lions-ballpark/storage.js`, `lions-ballpark/tests/storage.test.js`

**Interfaces:**
- Produces (키 접두사 `lions.`):
  - `saveGame(s: State): void`, `loadGame(): State|null`, `clearGame(): void`
    - `loadGame`은 JSON 깨짐, `v !== 1`, `over === true`, 필수 필드 없음이면 `null`.
  - `getRecord(): {w, l, hr}`, `addResult(winner: 0|1, samsungHR: number): void`
  - `getPrefs(): {innings:3|5|7|9, starter:string}`(기본 `{innings:3, starter:'hurado'}`), `setPrefs(p): void`
  - 모든 localStorage 접근 try/catch. 예외가 나면 저장은 조용히 실패하고 읽기는 기본값.
  - 테스트용 `_setBackend(obj|null)`: getItem/setItem/removeItem을 가진 가짜 저장소로 바꿔 끼운다.
- [ ] **Step 1: 실패하는 테스트 작성:**
  - `저장 후 불러오기 → 같은 상태(eq)`
  - `깨진 JSON → null`
  - `v:2 → null`
  - `끝난 경기 → null`
  - `setItem이 throw → saveGame은 예외 없이 끝남`
  - `getItem이 throw → loadGame null, getRecord {w:0,l:0,hr:0}`
  - `addResult 두 번 → 전적 누적`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현.
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `"라이온즈 야구장: 저장과 전적"`

### Task 6: 선수 사진과 외침 녹음

**Files:**
- Create: `lions-ballpark/photos/{kimjc,kimsy,parksk,diaz,choihw,leejh,kimyw,kangmh,ryujh,hurado,won,choiwt,oloughlin,kimjy}.jpg`, `lions-ballpark/voice.mp3`, `lions-ballpark/voice.json`, `~/Documents/taekwon-hero/indep/lions_voice.py`, `lions-ballpark/tests/assets.test.js`

**Interfaces:**
- Consumes: `VOICE_KEYS`(Task 4). 녹음 목록은 `calls.js`에서 읽는다. 파이썬에서 정규식으로 배열을 뽑거나 `test.html`에서 JSON으로 내보내 복사.
- Produces: `voice.json` = `{ "<키>": [startSec, durSec], ... }`, `voice.mp3` 한 파일.

- [ ] **Step 1: 실패하는 테스트 작성** (`assets.test.js`):
  - `모든 VOICE_KEYS가 voice.json에 있음`
  - `voice.json 구간이 겹치지 않고 voice.mp3 길이 안에 있음`: `decodeAudioData`로 확인
  - `사진 14장이 모두 로드됨`: `naturalWidth > 0`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3: 사진 가져오기.**
  - claude-artifacts 도구로 아티팩트 파일 목록을 보고 14장을 내려받는다.
  - 받은 파일은 빈 새 폴더에 둔다.
  - Pillow로 열리는지 확인한 뒤 긴 변 400px 이하 JPEG로 `photos/`에 저장한다.
- [ ] **Step 4: 녹음.** `lions_voice.py`가 기존 `synth.py`(모델 `gemini-2.5-pro-tts`, 1.2배), `mp3.py`, `check.py`, `dice.py`의 받아쓰기 함수를 재사용한다.
  - 목소리: 남자 하나, 예 `Charon` 또는 `Fenrir`. 지시는 한 줄 `"야구장 장내 아나운서, 힘차고 신나게."`
  - 키마다 여러 번 녹음하고, `latest_long` 받아쓰기가 키 글자(공백·문장부호 무시)와 같은 것 중 길이가 적당한 것을 고른다.
  - 한 단어 외침은 잘리기 쉬웠다(주사위 "여섯!" 사례). 받아쓰기가 끝까지 실패하는 키는 키 글자는 그대로 두고 녹음 지시만 바꿔("길게 끌며 외치듯") 다시 시도한다. 그래도 안 되면 그 키를 보고한다.
  - 무음 0.4초 간격으로 이어 `voice.mp3`, `voice.json`(끝에 0.2초 여유)을 만든다.
  - 생성한 음성 총 길이로 비용을 계산해 남긴다(출력 100만 토큰당 20달러, 초당 25토큰).
- [ ] **Step 5:** 테스트 → PASS.
- [ ] **Step 6: 커밋** `"라이온즈 야구장: 선수 사진과 외침 음성"`(커밋 메시지에 녹음 비용)

### Task 7: 화면 레이아웃과 전광판

**Files:**
- Create: `lions-ballpark/index.html`(뼈대 + CSS), `lions-ballpark/board.js`, `lions-ballpark/tests/board.test.js`

**Interfaces:**
- Consumes: `State`, `PLAYERS`, `PITCHERS`, `AWAY`
- Produces:
  - DOM 영역 id: `#board`(전광판), `#field`(SVG 자리), `#card`(타자·투수 카드), `#pad`(버튼), `#msg`(한 줄 설명), `#title`(시작 화면), `#end`(종료 화면), `#fx`(폭죽 캔버스, 맨 위, `pointer-events:none`)
  - `renderBoard(el: HTMLElement, s: State): void`
    - 회별 점수표: 열은 `max(innings, 진행 중인 회)`. 아직 안 한 칸은 빈칸, 공격 중인 칸은 깜박. R, H. 팀 이름 `원정`·`삼성`.
    - B 초록 3, S 노랑 2, O 빨강 2 불.
    - **상황 글자** `situation(s)`를 전광판에 크게(예: "1사 1루"), 바뀌면 반짝.
    - 주자 미니 다이아몬드, 현재 회·초말.
  - `renderCard(el, s): void` — 지금 타자(삼성이면 사진·이름·등번호·포지션·타순, 원정이면 회색 실루엣과 등번호)와 지금 투수 작은 줄.
  - 레이아웃:
    - 가로(가로세로비 ≥ 1.15): 위 전광판 띠, 왼쪽·가운데 큰 다이아몬드, 오른쪽 세로 단에 카드와 버튼.
    - 세로: 위 전광판, 가운데 다이아몬드, 카드 한 줄, 아래 버튼 줄.
    - `100dvh`, `grid`, 크기는 `clamp`와 컨테이너 단위. 회전하면 다시 맞춘다.

- [ ] **Step 1: 실패하는 테스트 작성** (`board.test.js`, 화면에 붙이지 않은 div 사용):
  - `3회 경기 시작 → 점수표 칸 3개 + R + H`
  - `연장 4회 → 칸 4개`
  - `B2 S1 O2 → 켜진 불 개수 2/1/2`
  - `1아웃 1루 → 전광판에 '1사 1루' 글자`
  - `삼성 타석 카드에 사진 img와 이름`
  - `원정 타석 카드에 img 없음`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** `index.html` 뼈대·CSS와 `board.js` 구현. 시작·종료 화면은 자리만 만든다(내용은 Task 10).
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5: 화면 확인.** `index.html?v=N`을 1366×1024, 1024×1366, 1092×880, 984×1092, 812×375, 375×812에서 연다. 각 크기에서 아래를 확인한다:
  - 스크롤이 생기지 않음: `document.scrollingElement.scrollHeight <= innerHeight + 1`, 가로도 같게
  - 영역끼리 겹치지 않음: `#board,#field,#card,#pad`의 `getBoundingClientRect` 비교
  - 버튼 높이 ≥ 56px(휴대폰 ≥ 48px)
  - 스크린샷 한 장씩
  - 다크 모드(`colorScheme:'dark'`)에서도 확인
  - Review Focus 5: 가로에서 세로로 바꾼 뒤 다시 위 검사를 통과
- [ ] **Step 6: 커밋** `"라이온즈 야구장: 화면과 전광판"`

### Task 8: 다이아몬드 애니메이션

**Files:**
- Create: `lions-ballpark/field.js`, `lions-ballpark/tests/field.test.js`

**Interfaces:**
- Consumes: `Event`, `State`, `POS_NAMES`
- Produces:
  - `initField(svg: SVGSVGElement): void`
    - viewBox `0 0 1000 1000`. 위에서 본 야구장: 잔디, 흙, 베이스, 담장, 관중석 띠.
    - 수비수 9명 점: 각 `data-pos`와 이름표.
    - 주자 토큰: 삼성 파랑, 원정 회색.
  - `FIELD_POS: Record<1..9, [x,y]>`, `BASE_POS: {H,1B,2B,3B}`
  - `playEvents(events: Event[], s: State, opts?:{fast?:boolean}): Promise<void>`
    - `pitch`: 투수에서 홈으로 공. 구종별 궤적이 다르게 보임(커브는 크게 휨).
    - `contact`: 타구가 `pos` 쪽으로. 땅볼 낮게 튐, 뜬공 크게 포물선, 홈런은 담장 밖.
    - `field`: 그 수비수 불 켜짐, 이름표 크게.
    - `throw`: 송구 선.
    - `run`: 주자가 베이스를 차례로 밟음.
    - `out`/`hit`: 베이스 위 "아웃"/"세이프" 표시.
    - `steal`: 주자 달리기와 포수 송구.
  - `setRunners(s: State): void` — 애니메이션 없이 주자를 상태대로 놓기(이어 하기, 회 시작).
  - 시간: 평범한 투구 + 판정은 1.2~2초, 타구 장면은 3초 안쪽, 홈런만 길게(Task 9에서 축하 이어붙임). `opts.fast`면 모든 시간을 1/10(테스트용).

- [ ] **Step 1: 실패하는 테스트 작성:**
  - `initField 후 수비수 9명`: `[data-pos]` 9개
  - `run 이벤트 후 주자 토큰이 목적 베이스 좌표 근처(±5)`
  - `setRunners(만루) → 토큰 3개`
  - `field 이벤트 → 해당 수비수 .lit`
  - 모두 `fast:true`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현(SVG 요소 + Web Animations API 또는 requestAnimationFrame).
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5:** 아이패드 가로 크기에서 땅볼 아웃, 2루타, 홈런, 도루 실패 장면 스크린샷을 찍어 위치가 맞는지 본다.
- [ ] **Step 6: 커밋** `"라이온즈 야구장: 다이아몬드 애니메이션"`

### Task 9: 소리와 폭죽

**Files:**
- Create: `lions-ballpark/sound.js`, `lions-ballpark/fx.js`, `lions-ballpark/tests/sound.test.js`

**Interfaces:**
- Produces (`sound.js`):
  - `initSound(): Promise<void>` — `voice.json`·`voice.mp3`를 불러오고 디코드. 실패해도 resolve.
  - `unlock(): void` — 첫 터치 때 AudioContext resume.
  - `say(keys: string[]): Promise<void>` — 차례로 재생, 하나가 끝나야 다음. 키마다 `(dur+1.5)초` 제한 시간 뒤에는 끝난 것으로 처리. 음소거면 키당 0.4초 쉬고 끝.
  - `sfx(name: 'bat'|'mitt'|'cheer'|'bigCheer'|'firework'|'organ'): void` — Web Audio 합성.
  - `setMuted(b)`, `isMuted()`
- Produces (`fx.js`):
  - `fireworks(canvas: HTMLCanvasElement, {bursts:number, big?:boolean}): Promise<void>` — 홈런 3번 터짐, 만루 홈런·끝내기는 `big`(더 많고 금색 섞임), 약 2.5~4초. reduced-motion이면 짧게.
  - `confettiRain(canvas)` — 삼성 승리 화면용.
- [ ] **Step 1: 실패하는 테스트 작성:**
  - `voice.json 없이(가짜 fetch 실패) initSound → resolve`
  - `say(['홈런!'])가 오디오 디코드 실패 상태에서도 제한 시간 안에 resolve` (Review Focus 4)
  - `음소거 say(3개) → 약 1.2초 안에 resolve`
  - `fireworks bursts:3 → Promise resolve`(fast 옵션 또는 짧은 시간 확인)
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현.
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5: 커밋** `"라이온즈 야구장: 소리와 폭죽"`

### Task 10: 게임 흐름 — 시작, 경기, 이어 하기, 끝

**Files:**
- Create: `lions-ballpark/app.js`, `lions-ballpark/tests/app.test.js`
- Modify: `lions-ballpark/index.html`(시작·종료 화면 내용, 버튼)

**Interfaces:**
- Consumes: 모든 이전 Task
- Produces:
  - 시작 화면:
    - 제목, 통산 전적(승·패·홈런)
    - "이어 하기"(저장 있을 때만), "새 경기"
    - 선발 투수 4명 사진 카드 고르기, 경기 길이 3·5·7·9
    - "플레이 볼!" → `unlock()`, `say(['플레이 볼!'])`, 첫 타자 소개
  - 경기 버튼(`#pad`):
    - 초(삼성 수비): `직구`, `슬라이더`, `커브`, `체인지업`(구종 그림)
    - 말(삼성 공격): `스윙!`, `번트`, `기다리기`, 그리고 `canSteal`일 때만 `도루`
    - 소리 켜기/끄기, 처음으로
  - 한 구 처리 `async function act(choice)`:
    1. 바쁨이면 무시(연타 방지), 버튼 잠금
    2. `pitch`/`steal` → `{state, events}`
    3. **곧바로 `saveGame(state)`** — 애니메이션 전에 저장해서, 닫았다 열면 끝난 구 상태로 이어짐
    4. `playEvents`와 `say(describe(...).calls)`
    5. 홈런이면 `fireworks` + `sfx('bigCheer')` + 점수 한 칸씩 올리기, `#msg` 갱신
    6. `renderBoard`/`renderCard`
    7. 새 타자면 소개(`introCalls`), `closer` 이벤트면 마무리 등장 연출(카드 크게 + `pitcherCalls`), `side`면 공수교대 띠
    8. 버튼 다시 켬
  - 끝:
    - `gameOver`: `clearGame()`, `addResult`
    - 종료 화면: 최종 점수표, 승리 팀, 이번 경기 삼성 홈런 수, "다시 하기"
    - 삼성 승리면 `confettiRain` + 끝내기면 큰 폭죽
  - 이어 하기: `loadGame()` → `setRunners`, `renderBoard`, `renderCard`, 그 타자 소개부터
  - 테스트용 훅: `window.__lb = {act, getState, isBusy}`
- [ ] **Step 1: 실패하는 테스트 작성** (`app.test.js`는 `index.html?test=1`을 iframe으로 열고 `__lb`로 조작, 음소거·fast 모드):
  - `연타: act('swing') 두 번 연달아 → 투구 한 번만 반영`(투구 수 또는 이벤트 수로 확인, Review Focus 2)
  - `act 직후(애니메이션 끝나기 전) 저장된 상태 == act 결과 상태`(Review Focus 1)
  - `iframe 새로 열기 → "이어 하기" 보임 → 누르면 같은 점수·회·카운트`
  - `초에는 구종 버튼 4개, 말에는 스윙·번트·기다리기, 주자 1루면 도루 보임`
  - `자동으로 한 판 끝까지(mixed 전략, fast) → 종료 화면, 콘솔 에러 0, 저장 지워짐, 전적 +1`
- [ ] **Step 2:** FAIL 확인.
- [ ] **Step 3:** 구현.
- [ ] **Step 4:** PASS 확인.
- [ ] **Step 5: 실제 화면으로 한 판.** 아이패드 가로 크기, 소리 켠 채로 직접 눌러 3회 경기를 끝까지 한다. 확인할 것:
  - 외침이 끝나기 전 버튼이 다시 켜지지 않음
  - 홈런 폭죽
  - 마무리 등장
  - 공수교대
  - 끝내기(나올 때까지 시드를 바꿔 자동 진행으로 재현)
- [ ] **Step 6: 커밋** `"라이온즈 야구장: 게임 흐름, 이어 하기"`

### Task 11: 게임방 연결과 마무리 점검

**Files:**
- Modify: `games.js`, `baseball-class/index.html`(링크 한 줄만)
- Create: `lions-ballpark/icon-192.png`

**Interfaces:**
- Produces:
  - `games.js` 줄: `{slug:"lions-ballpark", title:"라이온즈 야구장", description:"삼성 라이온즈 선수들과 한 구씩 진짜 야구 경기를 해요.", type:"야구 경기", color:"#dbe8ff"}`
  - 꼬마 야구 교실 상단 링크 `<a href="../lions-ballpark/index.html">⚾ 라이온즈 야구장</a>`, 야구장 시작 화면에 `<a href="../baseball-class/index.html">규칙 그림책</a>`
- [ ] **Step 1:** 아이콘 192×192 PNG를 Pillow로 그린다(라이온즈 파랑 바탕, 야구공, 아이패드 홈 화면에서 또렷하게).
- [ ] **Step 2:** `games.js`와 링크를 추가한다.
- [ ] **Step 3: 전체 점검.**
  - `test.html` 모든 테스트 PASS
  - 게임방 첫 화면에 카드 보임
  - 여섯 화면 크기 × 라이트·다크에서 시작 화면, 경기 화면, 종료 화면 스크린샷
  - 콘솔 에러 0
- [ ] **Step 4: 커밋** `"라이온즈 야구장 추가"`. 푸시는 하지 않고 아빠에게 배포 여부를 묻는다.
