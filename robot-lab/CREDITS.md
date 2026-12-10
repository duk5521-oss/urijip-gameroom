# 사진 출처 (진짜 로봇 카드)

카드 사진은 위키미디어 공용(Wikimedia Commons)에서 가져왔다. 긴 변을 1200px로 줄이고 WebP로 바꾼 것 말고는 고치지 않았다.
카드 화면에는 저작자와 라이선스를 글자로만 적는다(링크를 누르면 홈 화면 앱에서 사파리로 빠져나가서). 전체 출처는 여기에 둔다.

## img/real/sea-1.webp

- 파일: Deep Discoverer (51816198671).jpg
- 저작자: NOAA Ocean Exploration & Research (https://www.flickr.com/photos/oceanexplorergov/51816198671/)
- 라이선스: CC BY-SA 2.0
- 라이선스 주소: https://creativecommons.org/licenses/by-sa/2.0/
- 원본: https://commons.wikimedia.org/wiki/File:Deep_Discoverer_(51816198671).jpg

## img/real/kitchen-1.webp

- 파일: Market 19- 19th ESC Launches Army’s First Autonomous Kitchen at Camp Walker (9386882).jpg
- 저작자: U.S. Army 19th ESC, Kailil Kendrick (https://www.dvidshub.net/image/9386882)
- 라이선스: 퍼블릭 도메인 (미국 연방 정부 저작물)
- 라이선스 주소: 없음 (퍼블릭 도메인이라 라이선스 글이 없다)
- 원본: https://commons.wikimedia.org/wiki/File:Market_19-_19th_ESC_Launches_Army%E2%80%99s_First_Autonomous_Kitchen_at_Camp_Walker_(9386882).jpg

## img/real/mars-1.webp

- 파일: Perseverance selfie, looking at WATSON (PIA24542).jpg
- 저작자: NASA/JPL-Caltech/MSSS (https://photojournal.jpl.nasa.gov/catalog/PIA24542)
- 라이선스: 퍼블릭 도메인 (NASA 저작물)
- 라이선스 주소: 없음 (퍼블릭 도메인이라 라이선스 글이 없다)
- 원본: https://commons.wikimedia.org/wiki/File:Perseverance_selfie,_looking_at_WATSON_(PIA24542).jpg

## img/real/town-1.webp

- 파일: Connect Robotics Delivery Drone.jpg
- 저작자: Eduardofamendes (본인 작품)
- 라이선스: CC BY-SA 4.0
- 라이선스 주소: https://creativecommons.org/licenses/by-sa/4.0/
- 원본: https://commons.wikimedia.org/wiki/File:Connect_Robotics_Delivery_Drone.jpg

# 효과음 출처

`sfx.mp3`(+ `sfx.json`)에 든 녹음 조각은 Kenney(www.kenney.nl)의 효과음 묶음에서 골랐다. 모두 CC0(퍼블릭 도메인)라 출처를 안 적어도 되지만 고마워서 적는다.

- Sci-fi Sounds, Impact Sounds, Interface Sounds — Kenney, CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)
- 고친 것: 앞뒤 무음 자르기, 낮은·높은 소리 깎기(날카로운 고음 줄이기), 크기 맞추기, 짧은 페이드, 계속 나는 소리는 끊김 없이 잇기, 모노 MP3로 바꾸기
- 다시 만들기: `python robot-lab/tools/build_sfx.py` (원본 .ogg는 저장소 밖 `.superpowers/art/sfx/`에 있다)
- 바람, 프로펠러, 모래, 모터 같은 계속 나는 소리 일부와 반짝이·팡파르는 Web Audio로 합성한다(`sound.js`).
