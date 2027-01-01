# 우리집 게임방

6살 아들(과 친구들)이 아이패드·휴대폰으로 하는 게임 모음 사이트. 빌드 도구 없이 정적 파일(HTML/JS/이미지/오디오)만 쓴다.

## 구조

- `index.html` : 게임방 첫 화면. `games.js`의 `window.IPAD_GAMES` 목록을 읽어 카드로 보여 준다.
- `games.js` : 게임 목록. 새 게임은 폴더를 만들고 여기에 한 줄 추가한다.
- `<게임-slug>/index.html` : 게임마다 폴더 하나. 각 폴더에 `icon-192.png`.
- `Cafe24Ssurround.woff`, `icon-192.png` : 공용 글꼴·아이콘.

경로는 모두 상대 경로로 쓴다. 사이트가 `https://duk5521-oss.github.io/urijip-gameroom/` 아래에서 열리므로 `/`로 시작하는 절대 경로를 쓰면 깨진다.

## 배포

- `main` 브랜치에 푸시하면 GitHub Pages가 자동으로 배포한다. 따로 할 일 없음.
- 넷리파이(urijip-gameroom)는 배포할 때마다 크레딧이 들어서 더 이상 기본 배포처가 아니다.
- Claude 아티팩트 "우리집 게임방"은 이 저장소와 자동으로 맞춰지지 않는다. 아티팩트를 고쳤다면 저장소에도 반영해야 한다.

## 게임 만들 때 지킬 것

- 아이패드와 휴대폰 둘 다, 가로·세로 둘 다 잘 보여야 한다.
- 브라우저를 다크 모드로 쓴다. 다크 모드에서도 글자와 화면이 잘 보여야 한다.
- 나레이션·대사가 끝나기 전에는 다음 화면으로 넘어가지 않는다.
- 과학 설명 같은 학습 내용은 말로만 하지 않고 글자와 애니메이션을 함께 보여 준다.
- 나레이션은 미리 녹음한 음성 파일을 쓴다(기기 내장 음성은 쓰지 않음). 인물 목소리는 남녀를 구분한다.
- 도감 같은 진행 기록은 기기(localStorage)에 저장해 다시 열 때 불러온다. localStorage 접근은 try/catch로 감싼다.
- 아이패드 사파리 "홈 화면에 추가"로 전체화면 웹앱처럼 쓴다.
- 6살 기준으로 글자는 크고 짧게. 너무 유치하지 않게, 이펙트는 시원하게.

## 알아둘 것

- `hanja-playground`의 음성은 속도 -10% 최신본이다(2027-01-01에 교체). 한자·낱말 자료와 만드는 스크립트는 `hanja-playground/tools/README.md`에 있다.
- 루트 `index.html` 맨 앞에 아티팩트에서 붙은 래퍼 HTML이 한 줄 들어 있다. 동작에는 문제없지만 정리해도 된다.
- 큰 음성은 게임별로 `voice.mp3` 한 파일 + `voice.json`(구간 정보)으로 묶어 쓴다.
- `robot-question`은 Claude 아티팩트 "변신 로봇 질문 게임"을 옮긴 것이다. 두 곳이 자동으로 맞춰지지 않으니 고치면 양쪽에 반영한다. `model-1.bin`, `model-2.bin`은 말한 단어를 기기 안에서 알아듣는 모델(약 46MB)이고 마이크를 켤 때만 내려받는다.
- `robot-question`은 로봇마다 단계(`data.js`의 `lv`)가 있다. 질문을 늘리려면 새 `lv`를 추가하고 `robot-question/tools/README.md`대로 그림과 음성을 만든다.
- `robot-question`의 마이크: 한 번 누르면 녹음되고 말이 끝나면 저절로 멈춘다(꾹 누르기 아님). 초록색은 소리가 실제로 들어올 때만 켠다. 판정은 아이 편으로 너그럽게 한다.
- `robot-question`의 `book`, `abc` 미션은 화상영어 교재의 과 순서에 맞춘 것이다. 저장소가 공개라서 교재 파일·그림·지문은 넣지 않는다.
- `robot-question`의 로봇은 3D다(`robot3d.js`, three.js 포함 0.85MB). 소스는 `robot-question/tools/3d/src`, 다시 묶는 법과 상점 물건 늘리는 법은 `robot-question/tools/README.md`. 상점에서 사면 모은 상이 실제로 줄어든다.
- `chess-teacher`는 Claude 아티팩트 "체스 선생님"을 옮긴 것이다. 두 곳이 자동으로 맞춰지지 않으니 고치면 양쪽에 반영한다. 게임방 쪽만 다른 점: `three.min.js`를 폴더 안에 둠, 홈 화면 앱용 meta, "게임방으로" 버튼. 목소리는 `voice.js`에 화면 문장 그대로를 열쇠로 넣어 두었으니, 안내 문장을 고치면 그 문장은 소리가 안 난다(다시 녹음 필요).
- `robot-battle`(변신 로봇 보스전)은 별도 게임이 아니라 `robot-question` 안의 미니게임이다. `games.js`에 넣지 않는다(따로 두면 영어 몰입이 떨어짐). 질문 한 판을 끝내면 입장권(`robot-questions` 기록의 `tickets`, 최대 3장)이 생기고 보스를 이기면 한 장을 쓴다. `robot-question`의 `data.js`, `icons.js`, 마이크, 음성 인식 모델과 모은 상을 같이 쓴다. `robot-question` 쪽 파일을 옮기거나 이름을 바꾸면 여기도 깨진다. 3D는 `robot-battle/battle3d.js`(소스 `robot-battle/tools/3d/src`, 로봇 모양은 `robot-question/tools/3d/src`를 가져다 씀), 고치는 법은 `robot-battle/tools/README.md`. 보스는 넷이 저마다 다른 싸움터(`tools/3d/src/maps.js`)에서 덜 만난 순서로, 질문은 덜 나온 것부터 나온다. 보스의 공격도 영어로 막는다: "What will you do?"에 "I will jump!"처럼 말하면 말한 대로 움직이고, 문장으로 말하면 반격까지 한다. 아이 로봇은 맞지 않는다. 막히면 힌트를 주고 다시 기회를 준다. 질문 게임 상점에서 산 장비가 그대로 필살기가 된다(방패 1단계, 무기 2단계, 날개 3단계). 상점에 장비를 늘리면 여기 `tools/3d/src/arms.js`와 외침 녹음도 같이 늘린다.
