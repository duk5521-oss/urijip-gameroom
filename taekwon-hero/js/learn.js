// 과학 카드: 관문을 통과한 뒤 방금 쓴 원리를 그림 장면과 음성으로 짧게 설명한다.
// 장면마다 최소 MIN_SCENE_MS는 보여 준다(소리를 꺼도 그림 애니메이션은 끝까지 보이게).
export const MIN_SCENE_MS = 4500;
const realWait = ms => new Promise(r => setTimeout(r, ms));
const realNow = () => performance.now();      // 일시정지하면 함께 멈추는 시계
export async function playScenes(scenes, { say, show, cancelled, wait = realWait, now = realNow }) {
  for (let i = 0; i < scenes.length; i++) {
    if (cancelled()) return 'cancelled';
    const t0 = now();
    show(i);
    await say(scenes[i].voice);
    if (cancelled()) return 'cancelled';
    await wait(Math.max(500, MIN_SCENE_MS - (now() - t0)));
  }
  return cancelled() ? 'cancelled' : 'done';
}

export function mountLearn(el, { title, scenes, say, onDone, img = n => `assets/img/${n}.webp` }) {
  el.innerHTML = `<div class="learn">
    <div class="learn-top"><h2>${title}</h2><button class="replay" type="button" aria-label="다시 듣기">↺ 다시 듣기</button></div>
    <div class="learn-scene"></div>
    <p class="learn-cap" aria-live="polite"></p>
    <div class="learn-bottom">
      <div class="learn-dots">${scenes.map(() => '<i></i>').join('')}</div>
      <button class="go-break" type="button" disabled>설명 듣는 중...</button>
    </div>
  </div>`;
  const box = el.querySelector('.learn-scene'), cap = el.querySelector('.learn-cap'), dots = [...el.querySelectorAll('.learn-dots i')];
  let run = 0, left = false;
  const show = i => {
    box.innerHTML = scenes[i].svg(img);
    cap.textContent = scenes[i].text || '';                    // 읽어 주는 말을 글자로도
    cap.style.animation = 'none'; void cap.offsetWidth; cap.style.animation = '';
    dots.forEach((d, k) => d.classList.toggle('on', k <= i));
  };
  function start() {
    const my = ++run;
    playScenes(scenes, { say, show, cancelled: () => left || my !== run })
      .then(r => { if (r === 'done' && !left) unlock(); });
  }
  const btn = el.querySelector('.go-break');
  let heard = false;   // 한 번 끝까지 들으면 그다음부터는 언제든 넘어갈 수 있음
  function unlock() { heard = true; btn.disabled = false; btn.textContent = '격파하러 가기!'; btn.classList.add('pulse'); }
  el.querySelector('.replay').addEventListener('click', () => { btn.classList.remove('pulse'); start(); });
  btn.addEventListener('click', () => { if (left || !heard) return; left = true; onDone(); });
  start();
  return { destroy() { left = true; el.innerHTML = ''; } };
}
