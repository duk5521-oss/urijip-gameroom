// "진짜 이런 로봇이 있어요" 카드. 미션 성공 뒤에 나온다.
// 지금은 자리만 잡아 둔 것: 실사 사진(photos)과 우리 그림체 애니메이션(anim)은 Task 13이 채운다.
import { say } from './nova.js';
import { REGIONS } from './regions.js';

// regionId → { title, photos: [{src, credit}], text: 한두 문장, likeOurs: 닮은 점 한 줄, anim }
export const REAL = {
  sea: {
    title: '심해 잠수정 (ROV)',
    photos: [],
    text: ['사람 대신 깊은 바다에 내려가요.', '집게로 바닷속 돌과 생물을 집어요.'],
    likeOurs: '대장님 로봇의 스크루처럼, 프로펠러로 물속을 다녀요.',
    anim: 'rov',
  },
  kitchen: {
    title: '요리 로봇 팔',
    photos: [],
    text: ['진짜 식당에서 음식을 만들어요.', '뒤집개로 척척 뒤집어요.'],
    likeOurs: '대장님 로봇처럼, 팔에 도구를 바꿔 끼워요.',
    anim: 'chefarm',
  },
  mars: {
    title: '퍼서비어런스와 인저뉴어티',
    photos: [],
    text: ['로버는 바퀴로 화성을 다니며 돌을 모아요.', '작은 헬리콥터는 화성 하늘을 날았어요.'],
    likeOurs: '대장님 로봇처럼, 바퀴와 프로펠러를 써요.',
    anim: 'rover',
  },
  town: {
    title: '배달 드론',
    photos: [],
    text: ['프로펠러로 날아서 택배를 날라요.', '집 앞에 살짝 내려놓고 가요.'],
    likeOurs: '대장님 로봇의 프로펠러처럼, 하늘을 날아요.',
    anim: 'drone',
  },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// root(보이는 화면 칸)에 카드를 그리고, 노바가 다 읽으면 [닫기]를 보여 준다. [닫기]를 누르면 끝난다.
export function showCard(root, regionId) {
  const c = REAL[regionId], r = REGIONS[regionId];
  if (!c) return Promise.resolve();
  const photos = c.photos.map(p => `<figure><img src="${esc(p.src)}" alt=""><figcaption>${esc(p.credit)}</figcaption></figure>`).join('');
  const box = document.createElement('div');
  box.className = 'real';
  box.innerHTML = `
<p class="kicker">진짜 이런 로봇이 있어요!</p>
<h1>${esc(c.title)}</h1>
<div class="show">${photos ? `<div class="photos">${photos}</div>` : ''}
  <div class="anim" data-anim="${c.anim}"><span>${r ? r.emoji : '🤖'}</span></div></div>
<ul>${c.text.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="like">🤝 ${esc(c.likeOurs)}</p>
<button class="close" hidden>닫기</button>`;
  root.querySelector('.real')?.remove();
  root.append(box);
  const close = box.querySelector('.close');
  return new Promise(resolve => {
    say(`real.${regionId}`).then(() => {
      if (!box.isConnected) { resolve(); return; }
      close.hidden = false;
      close.addEventListener('click', () => { box.remove(); resolve(); }, { once: true });
    });
  });
}
