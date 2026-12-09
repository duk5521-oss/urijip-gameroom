// "진짜 이런 로봇이 있어요" 카드. 미션 성공 뒤에 나온다(이미 성공한 곳을 또 해내면 안 나온다).
// 실사 사진 한 장 + 짧은 글 + 우리 그림체 작은 반복 장면(realanim.js). 노바가 real.<id>를 다 읽으면 [닫기]가 나온다.
import { say } from './nova.js';
import { PARTS } from './parts.js';
import { startAnim } from './realanim.js';

// regionId → { title, photos: [{src, credit, license?}], text: 짧은 줄 2~3개, likeOurs: 닮은 점 한 줄, parts: 닮은 파츠, anim }
// 사진은 위키미디어 공용에서 아빠가 골랐다. license: CC BY-SA 사진의 라이선스 글 주소(출처 줄에 작은 링크로 보인다)
export const REAL = {
  sea: {
    title: '심해 잠수정 딥 디스커버러',
    photos: [{ src: 'img/real/sea-1.webp', credit: '사진: NOAA Ocean Exploration & Research, CC BY-SA 2.0', license: 'https://creativecommons.org/licenses/by-sa/2.0/' }],
    text: ['사람 대신 깊은 바다로 내려가요.', '6000미터 아래까지 갈 수 있어요.', '집게로 돌과 생물을 살살 집어요.'],
    likeOurs: '우리 로봇처럼 집게와 조명이 있어요!',
    parts: ['claw', 'lamp'],
    anim: 'rov',
  },
  kitchen: {
    title: '요리하는 로봇 팔',
    photos: [{ src: 'img/real/kitchen-1.webp', credit: '사진: U.S. Army, Kailil Kendrick (퍼블릭 도메인)' }],
    text: ['로봇 팔이 혼자서 음식을 만들어요.', '그릇을 집어 척척 옮겨요.', '대구의 군인 식당에서 일해요.'],
    likeOurs: '우리 로봇처럼 팔 끝에 집게가 있어요!',
    parts: ['claw', 'ladle'],
    anim: 'chefarm',
  },
  mars: {
    title: '퍼서비어런스와 인저뉴어티',
    photos: [{ src: 'img/real/mars-1.webp', credit: '사진: NASA/JPL-Caltech/MSSS (퍼블릭 도메인)' }],
    text: ['로버는 바퀴 여섯 개로 화성을 달려요.', '돌을 모아 작은 통에 담아요.', '헬리콥터는 2021년에 화성 하늘을 처음 날았어요.'],
    likeOurs: '우리 로봇처럼 바퀴와 프로펠러를 써요!',
    parts: ['wheel', 'propeller'],
    anim: 'rover',
  },
  town: {
    title: '배달 드론',
    photos: [{ src: 'img/real/town-1.webp', credit: '사진: Eduardofamendes, CC BY-SA 4.0', license: 'https://creativecommons.org/licenses/by-sa/4.0/' }],
    text: ['프로펠러 여섯 개로 하늘을 날아요.', '아래 통에 음식을 담아 날라요.', '산골 할아버지께 음식을 배달했어요.'],
    likeOurs: '우리 로봇처럼 프로펠러로 하늘을 날아요!',
    parts: ['propeller', 'hook'],
    anim: 'drone',
  },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 출처 한 줄. CC 라이선스 이름은 라이선스 글로 가는 작은 링크(새 탭)
function creditHTML(p) {
  const m = p.license && /CC BY[-A-Z]* [\d.]+/.exec(p.credit);
  if (!m) return esc(p.credit);
  const [a, b] = [p.credit.slice(0, m.index), p.credit.slice(m.index + m[0].length)];
  return `${esc(a)}<a href="${esc(p.license)}" target="_blank" rel="noopener noreferrer">${esc(m[0])}</a>${esc(b)}`;
}

// root(보이는 화면 칸)에 카드를 그리고, 노바가 다 읽으면 [닫기]를 보여 준다. [닫기]를 누르면 장면을 멈추고 끝난다.
// opts: images(파츠 그림 Map), nextFrame(cb)(테스트용) — 장면(startAnim)에 그대로 넘긴다
export function showCard(root, regionId, opts = {}) {
  const c = REAL[regionId];
  if (!c) return Promise.resolve();
  const p = c.photos[0];
  const icons = (c.parts || []).filter(id => PARTS[id]).map(id => `<img src="${esc(PARTS[id].img)}" alt="">`).join('');
  const box = document.createElement('div');
  box.className = 'real';
  box.innerHTML = `
<p class="kicker">진짜 이런 로봇이 있어요!</p>
<h1>${esc(c.title)}</h1>
<div class="photo"><div class="pic"><img src="${esc(p.src)}" alt="${esc(c.title)} 사진">
  <p class="credit">${creditHTML(p)}</p></div></div>
<div class="anim"><canvas aria-hidden="true"></canvas></div>
<ul>${c.text.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<p class="like">${icons ? `<span class="ic">${icons}</span>` : ''}<span>${esc(c.likeOurs)}</span></p>
<button class="close" hidden>닫기</button>`;
  root.querySelector('.real')?.remove();
  root.append(box);
  // 사진 틀은 사진 비율대로(불러오기 전에는 4:3)
  const img = box.querySelector('.photo img'), frame = box.querySelector('.photo');
  const setAr = () => { if (img.naturalWidth) frame.style.setProperty('--ar', img.naturalWidth / img.naturalHeight); };
  if (img.complete) setAr(); else img.addEventListener('load', setAr, { once: true });
  const anim = startAnim(box.querySelector('.anim canvas'), c.anim, opts);
  const close = box.querySelector('.close');
  return new Promise(resolve => {
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      anim.stop();
      box.remove();
      resolve();
    };
    say(`real.${regionId}`).then(() => {
      if (!box.isConnected) { end(); return; }
      close.hidden = false;
      close.addEventListener('click', end, { once: true });
    });
  });
}
