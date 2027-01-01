# 한자 놀이터 만드는 재료

게임 실행에는 필요 없고, 한자나 낱말을 고치거나 늘릴 때만 쓴다.

- `src/hanja.json` : 급수별 한자 150자와 낱말
- `src/easy.json` : 6살용 쉬운 뜻
- `src/dict.json` : 표준국어대사전(국립국어원) 뜻풀이
- `src/pictures.json`, `src/grid_prompts.*` : 그림 프롬프트
- `build_data.py` : `data.js`와 음성(edge-tts, ko-KR-InJoonNeural, 속도 -10%)을 만든다
- `crop_grids.py` : 3x3 격자 그림을 `pics/*.webp`로 자른다

스크립트는 원래 작업 폴더 구조(`src`, `tools`, `app`, `grids`가 나란히 있음)를 기준으로 한다. 여기서 돌리려면 그 구조로 풀어 놓고 실행한다.