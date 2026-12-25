// 노바(AI 비서): 대사 목록과 말하기.
// 대사는 늘 말풍선(#nova .bubble)에 글자로 뜨고, 녹음이 있으면 목소리도 낸다.
// 한 번에 한 대사만 말하고, 다음 대사는 앞 대사가 끝날 때까지 줄을 선다.
import { canPlay, playVoice, stopVoice, voiceReady, isMuted } from './sound.js';
import { markSeen } from './storage.js';

// 키 → 문장. 같은 상황의 다른 말은 key.1, key.2로 둔다(say가 차례로 돌려 쓴다).
// 소리 내어 읽기 좋게 쓰고, 한 문장은 40글자 안(말풍선 두 줄)으로 한다.
export const LINES = {
  // 첫 인사, 랩 안내
  'hello': '어서 오세요, 대장님. 노바입니다. 랩 불을 켜겠습니다.',
  'hello.back': '다시 오셨군요, 대장님. 로봇은 그대로 있습니다.',
  'intro.1': '파츠를 끌어다 로봇에 붙여 보세요.',
  'intro.2': '톡 누르기만 해도 알맞은 자리에 붙습니다.',
  'intro.3': '지도에서 갈 곳을 고르고 출동을 누르세요.',

  // 미션 브리핑
  'brief.sea': '깜깜한 바닷속입니다. 빛나는 생물 셋과 보물 조개를 찾아 주세요.',
  'brief.kitchen': '로봇 식당입니다. 주문표를 보고 똑같이 요리해 주세요.',
  'brief.mars': '화성입니다. 붉은 돌 세 개를 모아 착륙선으로 가져오세요.',
  'brief.town': '강 마을입니다. 주소 카드를 보고 택배 주인을 찾아 주세요.',

  // 파츠 설명(처음 집었을 때 한 번)
  'part.core': '기본 코어입니다. 뭐든 무난하게 해내는 몸통이죠.',
  'part.tough': '튼튼한 몸통입니다. 무거운 바위도 밀어 버립니다.',
  'part.light': '가벼운 몸통입니다. 더 빠르고, 더 높이 납니다.',
  'part.wheel': '바퀴입니다. 평지에선 제일 빠르지만, 모래는 싫어하죠.',
  'part.screw': '스크루입니다. 물속에선 최고, 땅에선 엉금엉금입니다.',
  'part.propeller': '프로펠러입니다. 누르고 있으면 높이 날아오릅니다.',
  'part.tread': '무한궤도입니다. 돌밭도 모래도 씩씩하게 갑니다.',
  'part.legs': '다리입니다. 점프해서 좁은 틈을 넘습니다.',
  'part.rocket': '로켓 부스터입니다. 넓은 구덩이도 휙 건넙니다.',
  'part.claw': '집게입니다. 조개든 택배든 집어 올리죠.',
  'part.lamp': '조명입니다. 어둠 속에 숨은 것을 비춰 줍니다.',
  'part.flipper': '뒤집개입니다. 팬케이크 뒤집기는 맡겨 주세요.',
  'part.ladle': '국자입니다. 한 번만 저어도 냄비 요리가 완성됩니다.',
  'part.drill': '드릴입니다. 바위도 땅도 뚫어 버리죠.',
  'part.hook': '택배 걸이입니다. 상자를 한 번에 두 개 나릅니다.',
  'part.laser': '레이저입니다. 얼음과 덩굴을 싹둑. 멋지죠?',
  'part.rocketgun': '로켓포입니다. 바위벽은 쾅, 하늘엔 불꽃놀이.',
  'part.water': '물대포입니다. 불을 끄고, 꽃을 피웁니다.',

  // 장착 반응
  'equip': '장착 완료입니다.',
  'equip.1': '철컥. 딱 맞는군요.',
  'equip.2': '대장님, 오늘은 꽤 근사하시군요.',
  'equip.pair': '양팔에 같은 도구라니. 힘이 두 배입니다.',

  // 출동
  'launch': '출동합니다. 행운을 빕니다, 대장님.',
  'launch.1': '빛 기둥 준비 완료. 다녀오세요, 대장님.',
  'launch.noMove': '대장님, 이동 파츠가 없으면 한 걸음도 못 갑니다.',
  'warn.noTool.sea': '대장님, 조개를 집을 손이 없군요.',
  'warn.noTool.kitchen': '대장님, 재료를 집을 손이 없군요.',
  'warn.noTool.mars': '대장님, 붉은 돌을 주울 손이 없군요.',
  'warn.noTool.town': '대장님, 택배를 들 손이 없군요.',

  // 못 가는 곳 힌트(땅 종류별)
  'blocked.water': '물이에요, 대장님. 스크루로 헤엄치거나 날아서 건너세요.',
  'blocked.bridge': '물이에요, 대장님. 나무다리로 건너가 볼까요?',
  'blocked.pit': '구덩이입니다. 날거나 로켓으로 건너야겠군요.',
  'blocked.counter': '조리대가 막고 있군요. 돌아가거나 날아서 건너세요.',
  'blocked.gap': '턱이 있군요. 점프하거나 날아서 넘어 보세요.',
  'blocked.rock': '울퉁불퉁 바위입니다. 다른 길로 돌아가 볼까요?',
  'blocked.wall': '벽입니다. 다른 길을 찾아보죠.',
  'blocked.ice': '얼음이 막고 있군요. 레이저라면 녹일 수 있습니다.',
  'blocked.ice2': '두꺼운 얼음입니다. 레이저 두 개라야 녹겠군요.',
  'blocked.boulder': '바위벽입니다. 드릴이나 로켓포가 필요하겠군요.',
  'blocked.vine': '덩굴이 빽빽하군요. 레이저나 물대포를 써 보죠.',
  'blocked.grease': '미끌미끌 기름때입니다. 물대포로 씻어야겠군요.',
  'blocked.roof': '지붕입니다. 날아서 넘거나 돌아가야겠군요.',

  // 웃긴 실패와 웃긴 장면
  'funny.sea.wheel': '거품만 뽀글뽀글. 다시 조립해 볼까요, 대장님?',
  'funny.sea.propeller': '퐁! 바다 밖으로 나갔군요. 다시 조립해 볼까요, 대장님?',
  'scene.mars.screw': '모래 분수라니. 조금 느리겠군요, 대장님.',
  'scene.kitchen.screw': '엉금엉금. 물이 좀 필요하겠군요.',
  'scene.kitchen.flipfail': '음식이 천장에 붙었군요. 한 번 더 해 보죠.',

  // 상자와 새 파츠
  'box.found': '상자를 찾았습니다! 무엇이 들었을까요?',
  'box.found.1': '숨은 상자 발견. 눈이 아주 좋으시군요.',
  'newpart.tough': '새 파츠, 튼튼한 몸통입니다. 아주 듬직하군요.',
  'newpart.light': '새 파츠, 가벼운 몸통입니다. 깃털처럼 가볍습니다.',
  'newpart.tread': '새 파츠, 무한궤도입니다. 돌밭도 문제없죠.',
  'newpart.legs': '새 파츠, 다리입니다. 이제 점프도 됩니다.',
  'newpart.rocket': '새 파츠, 로켓 부스터입니다. 하늘로 휙 갑니다.',
  'newpart.ladle': '새 파츠, 국자입니다. 요리가 쉬워지겠군요.',
  'newpart.drill': '새 파츠, 드릴입니다. 이제 바위도 문제없습니다.',
  'newpart.hook': '새 파츠, 택배 걸이입니다. 상자 두 개도 거뜬하죠.',
  'newpart.laser': '새 파츠, 레이저입니다. 아주 멋지군요.',
  'newpart.rocketgun': '새 파츠, 로켓포입니다. 불꽃놀이 준비 완료.',
  'newpart.water': '새 파츠, 물대포입니다. 꽃들이 좋아하겠군요.',

  // 목표와 미션 성공
  'goal.one': '하나 성공입니다. 이 기세로 가시죠.',
  'goal.one.1': '좋습니다. 목표에 한 걸음 가까워졌군요.',
  'done.sea': '임무 완료입니다, 대장님. 훌륭한 바다 탐험가시군요.',
  'done.kitchen': '임무 완료입니다, 대장님. 손님 세 분이 활짝 웃으시는군요.',
  'done.mars': '임무 완료입니다, 대장님. 화성 탐사 대성공입니다.',
  'done.town': '배달 완료입니다, 대장님. 마을이 아주 고마워합니다.',
  'done.again': '이번에도 성공입니다. 남은 상자도 찾아보시죠, 대장님.',

  // 진짜 이런 로봇이 있어요
  'real.sea': '진짜 잠수정도 스크루로 헤엄치고 집게로 집습니다.',
  'real.kitchen': '진짜 식당에도 요리하는 로봇 팔이 있습니다.',
  'real.mars': '진짜 화성에선 로버가 바퀴로 다니며 돌을 모읍니다.',
  'real.town': '진짜 배달 드론도 프로펠러로 날아 음식과 물건을 나릅니다.',

  // 바다 생물 도감: 처음 찍었을 때와 도감 카드에서 말한다
  'dex.turtle': '바다거북입니다. 바다에 살지만 알은 모래밭에 낳습니다.',
  'dex.clownfish': '흰동가리입니다. 독이 있는 말미잘 속에 살아도 끄떡없습니다.',
  'dex.manta': '쥐가오리입니다. 넓은 지느러미로 날듯이 헤엄칩니다.',
  'dex.seahorse': '해마입니다. 아빠 해마가 배 주머니에 알을 품습니다.',
  'dex.octopus': '문어입니다. 바위 색으로 변해 감쪽같이 숨습니다.',
  'dex.atolla': '아톨라해파리입니다. 위험하면 파란 빛을 빙글빙글 켭니다.',
  'dex.spidercrab': '키다리게입니다. 다리를 쫙 펴면 작은 자동차만큼 깁니다.',
  'dex.nautilus': '앵무조개입니다. 껍데기 속 공기 방으로 둥둥 떠다닙니다.',
  'dex.tubeworm': '관벌레입니다. 입이 없고 몸속 세균이 밥을 만들어 줍니다.',
  'dex.dumbo': '덤보문어입니다. 귀처럼 생긴 지느러미를 펄럭여 헤엄칩니다.',
  'dex.vampire': '흡혈오징어입니다. 이름과 달리 피를 빨지 않습니다.',
  'dex.anglerfish': '초롱아귀입니다. 머리에 달린 초롱불로 먹이를 부릅니다.',
  'dex.giantsquid': '대왕오징어입니다. 눈이 농구공만큼 큽니다.',
  'dex.spermwhale': '향유고래입니다. 한 시간 넘게 숨을 참고 잠수합니다.',
  'dex.all': '바다 생물을 모두 찾았습니다. 정말 대단하십니다, 대장님!',
  'dex.all.kitchen': '열두 가지 요리를 모두 만드셨습니다. 최고의 요리사십니다, 대장님!',
  'dex.dish-strawberry': '딸기 팬케이크입니다. 딸기 겉에 콕콕 박힌 것이 진짜 열매입니다.',
  'dex.dish-kimchi': '김치전입니다. 김치는 소금에 절인 배추를 익혀 만듭니다.',
  'dex.dish-berrymilk': '딸기 우유입니다. 믹서 날이 돌며 회오리를 만듭니다.',
  'dex.dish-bananamilk': '바나나 우유입니다. 바나나 나무는 사실 커다란 풀입니다.',
  'dex.dish-tomatosoup': '토마토 수프입니다. 빨간색은 토마토 속 색소 덕분입니다.',
  'dex.dish-pajeon': '파전입니다. 파의 하얀 줄기 같은 곳도 사실은 잎입니다.',
  'dex.dish-ramen': '달걀 라면입니다. 달걀은 뜨거워지면 단단하게 굳습니다.',
  'dex.dish-pizza': '치즈 피자입니다. 치즈는 우유로 만듭니다.',
  'dex.dish-pasta': '토마토 스파게티입니다. 면은 밀가루로 만듭니다.',
  'dex.dish-chococake': '초콜릿 케이크입니다. 초콜릿은 카카오 열매의 씨로 만듭니다.',
  'dex.dish-burger': '햄버거입니다. 빵 속 구멍은 공기 방울 자국입니다.',
  'dex.dish-friedrice': '김치볶음밥입니다. 밥알은 벼의 씨앗입니다.',
  'dex.all.town': '우표를 모두 모으셨습니다. 마을 모두가 대장님의 친구입니다!',
  'dex.stamp-bakery': '빵집 우표입니다. 효모가 기체 방울을 만들어 빵이 부풀어 오릅니다.',
  'dex.stamp-fire': '소방서 우표입니다. 소방차는 멀리서도 눈에 잘 띄는 색입니다.',
  'dex.stamp-diving': '잠수 가게 우표입니다. 오리발은 물을 더 많이 밀어내 줍니다.',
  'dex.stamp-star': '천문대 우표입니다. 별은 낮에도 하늘에 떠 있습니다.',
  'dex.stamp-camp': '탐험 캠프 우표입니다. 나침반 바늘은 언제나 북쪽을 가리킵니다.',
  'dex.stamp-farm': '채소 가게 우표입니다. 당근은 우리가 먹는 뿌리입니다.',
  'dex.stamp-taekwondo': '태권도장 우표입니다. 태권도는 하얀 띠부터 시작합니다.',
  'dex.stamp-library': '도서관 우표입니다. 책마다 번호가 있어서 자리를 찾을 수 있습니다.',
  'dex.stamp-vet': '동물병원 우표입니다. 강아지는 발바닥으로 땀을 흘립니다.',
  'dex.stamp-duck': '아기 오리 우표입니다. 아기 오리는 처음 본 것을 엄마로 여깁니다.',
  'dex.stamp-cat': '고양이 우표입니다. 고양이는 수염으로 좁은 길을 잽니다.',
  'dex.stamp-smoke': '소방 우표입니다. 불을 보면 어른에게 알리고 일일구에 전화합니다.',

  // 식당: 주문 읽기(카드를 눌렀을 때)
  'order.dish-strawberry': '딸기 팬케이크입니다. 반죽과 딸기를 팬에 넣어 주세요.',
  'order.dish-kimchi': '김치전입니다. 반죽과 김치를 팬에 넣어 주세요.',
  'order.dish-berrymilk': '딸기 우유입니다. 딸기와 우유를 믹서에 넣어 주세요.',
  'order.dish-bananamilk': '바나나 우유입니다. 바나나와 우유를 믹서에 넣어 주세요.',
  'order.dish-tomatosoup': '토마토 수프입니다. 토마토와 우유를 냄비에 넣어 주세요.',
  'order.dish-pajeon': '파전입니다. 반죽과 파를 팬에 넣어 주세요.',
  'order.dish-ramen': '달걀 라면입니다. 면, 달걀, 파를 냄비에 넣어 주세요.',
  'order.dish-pizza': '치즈 피자입니다. 반죽, 토마토, 치즈를 오븐에 넣어 주세요.',
  'order.dish-pasta': '토마토 스파게티입니다. 면, 토마토, 치즈를 냄비에 넣어 주세요.',
  'order.dish-chococake': '초콜릿 케이크입니다. 반죽, 달걀, 초콜릿을 오븐에 넣어 주세요.',
  'order.dish-burger': '햄버거입니다. 빵, 고기, 치즈를 팬에 넣어 주세요.',
  'order.dish-friedrice': '김치볶음밥입니다. 밥, 김치, 달걀을 팬에 넣어 주세요.',
  // 식당: 요리가 틀렸을 때, 먹보 통, 손님 선물, 새 메뉴
  'cook.short': '재료가 아직 모자랍니다. 주문표를 볼까요, 대장님?',
  'cook.wrongFood': '재료가 달랐군요. 주문표를 보고 다시 해 보죠.',
  'cook.wrongTool': '기구가 달랐군요. 반짝이는 기구를 써 보시죠.',
  'serve.no': '주문표를 한 번 더 보시죠, 대장님.',
  'trash.hint': '필요 없는 음식은 먹보 통에 주세요. 뭐든 잘 먹습니다.',
  'reward.first': '손님들의 선물입니다. 새 파츠, 국자를 받으세요!',
  'reward.more': '선물이 또 도착했습니다. 이번에도 새 파츠입니다, 대장님!',
  'menu.open': '새 메뉴가 열렸습니다. 새 재료도 써 보시죠, 대장님.',
  'again.kitchen': '손님들이 아주 맛있게 드셨습니다. 훌륭하십니다, 대장님.',
  'again.town': '택배 세 개를 모두 배달했습니다. 훌륭하십니다, 대장님.',
  'clue.bakery': '시계탑 옆, 주황 지붕입니다.',
  'clue.fire': '커다란 종 옆, 빨간 지붕입니다.',
  'clue.diving': '돛단배 옆, 하늘색 지붕입니다.',
  'clue.star': '바람개비 옆, 남색 둥근 지붕입니다.',
  'clue.camp': '큰 나무 옆, 초록 천막입니다.',
  'clue.farm': '유리 온실 옆, 노란 지붕입니다.',
  'clue.taekwondo': '로봇 동상 옆, 검은 기와지붕입니다.',
  'clue.library': '해바라기 옆, 보라 지붕입니다.',
  'clue.vet': '빨랫줄 옆, 분홍 지붕입니다.',
  'wrong.home': '여기가 아니군요. 카드를 다시 볼까요, 대장님?',
  'event.duck': '아기 오리가 길을 잃었군요. 엄마는 강가에 있습니다.',
  'event.cat': '고양이가 나무에서 못 내려오고 있습니다. 도와줄까요?',
  'event.smoke': '쓰레기통에서 연기가 납니다. 물을 뿌리거나 종을 울려 주세요.',

  // 랩 복귀
  'back': '랩으로 돌아왔습니다. 수고하셨습니다, 대장님.',
  'back.1': '어서 오세요. 무사히 돌아오셨군요, 대장님.',
};
export const VOICE_KEYS = Object.keys(LINES);

const HIDE_MS = 1200;   // 다 말한 뒤 말풍선을 치우기까지
const READY_MS = 2500;  // 목소리 준비(소리 잠금 풀기·voice.mp3 풀기)를 기다리는 최대 시간
let timeScale = 1;      // 녹음 없을 때 기다리는 시간에 곱한다(테스트용)
let queue = Promise.resolve();   // 대사 줄
let gen = 0;            // hush 할 때마다 올라간다. 줄에 선 대사는 자기 gen이 지나면 말하지 않는다
let lineup = [];        // 말하는 중이거나 줄에 선 대사 { k: 대사 키, begins: 차례가 되면 끝나는 약속, ends: 다 말하면 끝나는 약속 }
let finish = null;      // 지금 대사를 바로 끝내는 함수
let now = '';           // 지금 말풍선에 떠서 말하는 중인 대사 키
let hideTimer = 0;
const turn = {};        // 변형 돌려 쓰기 차례

export function _setTimeScale(k) { timeScale = k; }
// 노바가 말하는 중이거나 말할 대사가 남았나(잡담 대사를 쌓지 않을 때 쓴다)
export const busy = () => lineup.length > 0;
// 이 대사가 나오는 중이거나 줄 서 있으면 { begins, ends }, 아니면 null(같은 말을 두 번 하지 않을 때 쓴다)
export const coming = key => lineup.find(l => l.k === key) || null;
// 이 대사를 지금 말하는 중인가(줄만 서 있으면 아니다)
export const saying = key => now === key;

const els = () => {
  const n = document.getElementById('nova');
  return n ? { n, b: n.querySelector('.bubble') } : null;
};
function show(text) {
  clearTimeout(hideTimer);
  const e = els(); if (!e) return;
  if (e.b) e.b.textContent = text;
  e.n.classList.add('talking');
}
function quiet(clear) {
  const e = els(); if (!e) return;
  e.n.classList.remove('talking');
  clearTimeout(hideTimer);
  if (clear) { if (e.b) e.b.textContent = ''; return; }
  hideTimer = setTimeout(() => { const x = els(); if (x && x.b) x.b.textContent = ''; }, HIDE_MS * timeScale);
}

// key, key.1, key.2 중 있는 것을 차례로. variant를 주면 그것(0 = key)
function pick(key, variant) {
  const all = [key, `${key}.1`, `${key}.2`].filter(k => k in LINES);
  if (!all.length) return null;
  if (variant != null) {
    const k = variant ? `${key}.${variant}` : key;
    return k in LINES ? k : all[0];
  }
  const i = (turn[key] || 0) % all.length;
  turn[key] = i + 1;
  return all[i];
}

// 말하기 전에 ms만큼 쉰다. hush하면 바로 끝난다
function rest(ms) {
  if (ms <= 0) return null;
  return new Promise(res => {
    const done = () => { if (finish === done) finish = null; clearTimeout(t); res(); }, t = setTimeout(done, ms);
    finish = done;
  });
}
// 대사 하나를 말한다. 끝까지 말했으면 true, hush로 끊겼거나 안 했으면 false. 절대 실패(reject)하지 않는다.
async function speak(k, g) {
  if (g !== gen) return false;
  const text = LINES[k];
  // 첫 인사처럼 소리 잠금이 막 풀리는 중이거나 voice.mp3를 아직 푸는 중이면 잠깐(최대 2.5초) 기다렸다가 말한다.
  // 그래도 안 되면 글자로 말한다(시간 규칙은 그대로). 기다리는 중에 hush하면 바로 멈춘다
  const ready = !canPlay(k) && voiceReady(k, READY_MS);
  if (ready) {
    await new Promise(res => {
      const done = () => { if (finish === done) finish = null; res(); };
      finish = done;
      ready.then(done, done);
    });
    if (g !== gen) return false;
  }
  try {
    now = k;
    show(text);
    await new Promise(res => {
      let t = 0;
      const t0 = performance.now();
      const done = () => { if (finish !== done) return; finish = null; clearTimeout(t); res(); };
      finish = done;
      // 제한 시간: 목소리가 이상해도(구간 정보가 깨졌거나 promise가 안 끝나도) 말풍선이 남지 않게
      const ms = Math.max(1500, text.length * 120) * timeScale;
      // 말하는 도중에 소리를 끄면 목소리는 바로 멎지만, 글자는 읽을 시간만큼 남긴다(안 들은 말이 지나가 버리지 않게)
      const voiced = () => {
        const left = isMuted() ? ms - (performance.now() - t0) : 0;
        if (left <= 0) done();
        else if (finish === done) { clearTimeout(t); t = setTimeout(done, left); }
      };
      if (canPlay(k)) { t = setTimeout(done, ms + 15000); playVoice(k).then(voiced, done); }
      else t = setTimeout(done, ms);
    });
  } catch { /* 화면 문제는 무시하고 끝낸다 */ }
  if (g !== gen) return false;
  now = '';
  try { quiet(false); } catch { /* 무시 */ }
  return true;
}

// 대사 하나를 말한다. 앞 대사가 끝날 때까지 줄을 선다. 끝까지 말했으면 true, hush로 끊겼으면 false로 끝난다.
// wait: false면 바로 돌아온다(대사는 줄에 그대로 남아 차례가 되면 나온다).
export function say(key, opts) {
  const p = enqueue(key, opts);
  return opts && opts.wait === false ? Promise.resolve() : p;
}
// 줄에 세우고, 끝까지 말했는지(true/false)를 돌려준다
// after: 줄을 선 때부터 적어도 이만큼(ms) 지나야 말한다. when: 차례가 왔을 때 false면 말하지 않고 넘어간다(그 사이 소용없어진 말)
function enqueue(key, { variant, after = 0, when } = {}) {
  const k = pick(key, variant);
  if (!k) return Promise.resolve(false);
  const g = gen, t0 = performance.now();
  const turnOf = async () => {   // hush로 끊긴 말은 쉬지 않는다(쉬면 새로 나온 말의 finish를 덮어써 그 말이 안 끝난다)
    if (after && g === gen) await rest(after * timeScale - (performance.now() - t0));
    return g === gen && !(when && !when()) && speak(k, g);
  };
  const line = { k, begins: queue, off: false };   // off: 말하기 전에 줄에서 빠졌다
  lineup.push(line);
  queue = line.ends = queue.then(() => !line.off && turnOf()).catch(() => false).finally(() => { lineup = lineup.filter(l => l !== line); });
  return queue;
}

// 아직 안 한 말이면 한 번만 말한다(파츠 첫 설명). 끝까지 말한 뒤에만 seen에 더해 기기에 저장한다
// (hush로 끊기면 저장하지 않아 다음에 다시 말한다). 말하는 중에 또 부르면 겹쳐 말하지 않는다.
// getProgress/setProgress로 부르는 쪽의 progress를 늘 최신으로 유지한다.
const onceBusy = new Set();
export async function sayOnce(key, getProgress, setProgress) {
  const p0 = getProgress();
  if (!(key in LINES) || !p0 || p0.seen.includes(key) || onceBusy.has(key)) return false;
  onceBusy.add(key);
  try {
    if (!(await enqueue(key, { variant: 0 }))) return false;
    const p = getProgress();
    if (p) setProgress(markSeen(p, key));
    return true;
  } finally { onceBusy.delete(key); }
}

// 차례를 기다리는 대사를 줄에서 모두 뺀다(빠진 대사의 say는 false로 끝난다). 지금 하는 말은 끝까지 한다.
// 맨 앞 대사는 차례가 온 것이라 아직 말풍선이 안 떴어도(방금 줄 섰거나, 앞말이 막 끝났거나, 목소리를 기다리는 중) 남긴다
export function dropWaiting() {
  for (const l of lineup.slice(1)) l.off = true;
  lineup = lineup.slice(0, 1);
}

// 줄에 선 대사가 모두 끝나면 이행한다(기다리는 사이 더 줄 선 것까지). hush로 끊겨도 바로 끝난다
export async function drain() {
  while (busy()) await queue;
}

// 줄과 지금 대사를 멈춘다(화면을 떠날 때)
export function hush() {
  gen++;
  lineup = []; now = '';
  queue = Promise.resolve();
  stopVoice();
  if (finish) finish();
  quiet(true);
}
