# 보스전 고치는 법

규칙: 영어로 말하면 공격, 길게 말할수록 세다(1단계 낱말, 2단계 짧은 문장, 3단계 긴 문장). 아이 로봇은 맞지 않는다. 막히면 힌트를 두 번 주고 그래도 막히면 약한 공격으로 이어 간다.

- 질문과 답: `index.html`의 `DUEL`(질문 하나에 답 셋, 짧은 것부터), 마지막 외침 `FINAL`, 세기 `DMG`, 필살기 이름 `NAMES`. 그림 이름은 `robot-question/data.js`와 같다.
- 질문 순서: 이 기기에서 덜 나온 질문부터 나온다(`robot-battle` 기록의 `used`). 전부 한 번씩 나온 뒤에야 다시 나온다.
- 보스: 넷(King Crusher, Mega Shark, Thunder Dragon, Ice Scorpion)이 덜 만난 순서로 나온다. 이름과 목소리 빠르기는 `index.html`의 `BOSSES`, 색과 모양은 `tools/3d/src/boss.js`의 `BOSS`와 `LOOK`, 멀리서 하는 공격은 `battle.js`의 `HAZARD`(불, 물, 벼락, 얼음). 싸움터는 `tools/3d/src/maps.js`의 `MAPS`(보스와 같은 이름: 밤 도시, 폭풍 바다, 화산, 얼음 계곡). 보스를 늘리면 넷 다 넣고 이름 소리("I am ...! Let's fight!")를 `lines.json`에 더한다. 녹음이 없으면 "Let's fight!"만 들린다.
- 음성: 일레븐랩스(elevenlabs.io, 모델 eleven_v4)로 `lines.json`의 한 종류를 한 번에 읽히고(문장 사이에 `[long pause]`) `boss.mp3`, `move.mp3`, `help.mp3`, `say.mp3`로 받아 `python voice.py <폴더>`로 자르고 묶는다. 폴더에 없는 종류는 지금 소리를 그대로 둔다. 문장을 덧붙일 때는 `boss-2`, `say-2`처럼 새 묶음으로 넣고 그 이름의 mp3만 새로 만든다(이런 묶음은 문장 사이에 ` ... `만 넣어도 줄 수에 맞게 잘린다). 자른 뒤 `node test/play.mjs rec`로 문장이 맞게 잘렸는지 본다. `voice.js`에 없는 문장은 소리가 안 난다.
  - 목소리: 보스 Callum(낮게 바꿈), 필살기 외침 Harry, 도움말 Jessica. `say`(따라 말할 답)는 Liam. 무료 등급이라 첫 화면의 출처 표시를 지우지 않는다.
- 싸움터: 하늘 셰이더, 바닥, 둘레 물건, 공기(비, 불씨, 눈), 무너질 때 효과로 되어 있다. 처음 쓸 때 한 번 만들고 계속 쓴다. 첫 화면에서 다음 보스의 싸움터를 미리 보여 준다(`B3.map`). 가운데 반지름 25 안에는 물건을 두지 않는다.
- 소리 크기: `sound.js` 맨 위의 `MAIN`(효과음과 음악 전체), `MUSIC`, `TALK`(말하는 동안 줄이는 정도), `VOX`(목소리). 목소리가 늘 가장 커야 한다. 고친 뒤 `node tools/test/loud.mjs`로 잰다.
- 방어: 보스가 힘을 모으며 "What will you do?" 하고 물으면(`B3.menace`) 말한 행동을 로봇이 그대로 한다(`B3.defend`). 행동은 `index.html`의 `ACTS`(jump, run, block, fly, kick)이고 덜 한 행동부터 셋을 보여 준다. 낱말만 말해도 막고, 문장으로 말하면 반격(보스 체력 6)까지 한다. 막히면 힌트를 두 번 주고 그래도 막히면 그 행동을 해 준다. 단어 인식이 준비되기 전에는 하나만 보여 준다. 행동을 늘리려면 `ACTS`에 비슷하게 들리는 말까지 적고, `battle.js`의 `defend`에 움직임을, `lines.json`에 "I will ...!"을 더한다.
- 장비 공격: 질문 게임 상점의 방패는 1단계, 무기는 2단계, 날개는 3단계 공격을 바꾸고 친구는 먼저 세 발을 쏜다. 장비가 없으면 기본 공격이다. 새 장비를 늘리면 `tools/3d/src/arms.js`의 `KIND`에 성질(번개, 불, 물 등)을 적고, 영어 이름을 `lines.json`의 `move`에 넣어 외침을 녹음한다.
- 3D: `battle3d.js`는 묶은 결과라 직접 고치지 않는다. 소스를 고친 뒤 저장소 밖에서 다시 묶는다:
  `mkdir /tmp/b && cd /tmp/b && npm i three@0.188 esbuild && cp <저장소>/robot-battle/tools/3d/build.mjs . && node build.mjs <저장소>/robot-battle/tools/3d`
  - `battle.js`: 싸움터, 카메라, 공격 동작 / `arms.js`: 장비 공격 / `boss.js`: 악당 모양 / `fx.js`: 빛, 폭발, 잔상, 화면 효과 / `sound.js`: 효과음과 음악
  - 로봇 모양은 `robot-question/tools/3d/src`에서 가져온다. 거기를 고쳤으면 여기도 다시 묶는다.
- 점검: `node test/play.mjs mic 1180 820 /tmp`(가짜 마이크로 한 판), `tap`(마이크 없이 카드), 앞에 `GEAR='{"arm":"hammer"}'`를 붙이면 장비를 끼고 싸우고, `BOSS=shark`를 붙이면 상대를 정한다, `quiet`(아무 말 안 할 때), `rec`(인식 정확도). `node test/mic.mjs`는 마이크 답이 늦거나 거절되거나 화면이 새로 열려도 출동이 되는지 본다.
