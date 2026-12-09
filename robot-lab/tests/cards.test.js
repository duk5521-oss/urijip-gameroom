// 진짜 로봇 카드: [닫기]는 노바 대사가 끝난 뒤에, 닫으면 애니메이션 반복이 멈춘다. 사진 넘기기. 장면 네 가지.
import { test, eq, ok } from './harness.js';
import { REAL, showCard } from '../cards.js';
import { ANIMS, startAnim } from '../realanim.js';
import { LINES, hush, _setTimeScale } from '../nova.js';
import { loadPartImages } from '../robotview.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const images = loadPartImages();

// 테스트 문서에 카드 자리와 가짜 노바(말풍선)를 붙인다
function stage(w = 1024, h = 768) {
  document.getElementById('nova')?.remove();
  document.getElementById('card-test')?.remove();
  const root = document.createElement('div');
  root.id = 'card-test';
  root.style.cssText = `position:fixed;left:-3000px;top:0;width:${w}px;height:${h}px`;
  root.innerHTML = '<div id="nova"><div class="orb"></div><div class="bubble"></div></div>';
  document.body.append(root);
  return root;
}
// 헤드리스(가상 시간)에서는 requestAnimationFrame이 안 돌아 setTimeout으로 프레임을 센다
function frames() {
  const f = { n: 0 };
  f.next = cb => setTimeout(() => { f.n++; cb(performance.now()); }, 16);
  return f;
}

test('[닫기]는 노바 대사(real.지역)가 끝난 뒤에 나옴', async () => {
  hush(); _setTimeScale(0.05);
  const root = stage(), f = frames();
  const done = showCard(root, 'mars', { images: await images, nextFrame: f.next });
  const close = root.querySelector('.real .close');
  ok(close && close.hidden, '[닫기]가 처음부터 보임');
  await sleep(20);
  eq(root.querySelector('#nova .bubble').textContent, LINES['real.mars']);
  ok(close.hidden, '대사 중에 [닫기]가 보임');
  for (let i = 0; i < 300 && close.hidden; i++) await sleep(10);
  ok(!close.hidden, '대사가 끝나도 [닫기]가 안 나옴');
  close.click();
  await done;
  _setTimeScale(1);
});

test('[닫기]를 누르면 카드가 닫히고 애니메이션 반복이 멈춤', async () => {
  hush(); _setTimeScale(0.02);
  const root = stage(), f = frames();
  let resolved = false;
  const done = showCard(root, 'sea', { images: await images, nextFrame: f.next }).then(() => { resolved = true; });
  const close = root.querySelector('.real .close');
  for (let i = 0; i < 300 && close.hidden; i++) await sleep(10);
  ok(f.n > 3, `애니메이션이 안 돎(${f.n}프레임)`);
  ok(!resolved, '[닫기] 전에 끝남');
  close.click();
  await done;
  ok(!root.querySelector('.real'), '카드가 남음');
  const n = f.n;
  await sleep(200);
  ok(f.n <= n + 1, `닫은 뒤에도 프레임이 돎(${n} → ${f.n})`);
  _setTimeScale(1);
});

test('사진 한 장과 출처 한 줄(CC BY-SA면 라이선스 링크, 퍼블릭 도메인이면 링크 없음)', async () => {
  hush(); _setTimeScale(0.02);
  for (const id of ['town', 'mars']) {
    const root = stage(), f = frames();
    const done = showCard(root, id, { images: await images, nextFrame: f.next });
    const card = root.querySelector('.real');
    const imgs = card.querySelectorAll('.photo img');
    eq(imgs.length, 1, `${id} 사진 수`);
    eq(imgs[0].getAttribute('src'), REAL[id].photos[0].src);
    eq(card.querySelector('.credit').textContent, REAL[id].photos[0].credit);
    const a = card.querySelector('.credit a');
    if (REAL[id].photos[0].license) {
      ok(a && a.target === '_blank' && a.rel.includes('noopener'), `${id} 라이선스 링크`);
      eq(a.getAttribute('href'), REAL[id].photos[0].license);
    } else ok(!a, `${id} 링크가 있음`);
    hush();
    card.remove();
    await done;
  }
  _setTimeScale(1);
});

test('장면 네 가지가 모두 그려지고 움직임', async () => {
  const imgs = await images;
  eq(Object.keys(ANIMS).sort(), ['chefarm', 'drone', 'rov', 'rover']);
  for (const c of Object.values(REAL)) ok(ANIMS[c.anim], c.anim);
  for (const kind of Object.keys(ANIMS)) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:-3000px;top:0;width:300px;height:300px';
    const cv = document.createElement('canvas');
    cv.style.cssText = 'width:100%;height:100%;display:block';
    box.append(cv); document.body.append(box);
    const a = startAnim(cv, kind, { images: imgs, nextFrame: () => {} });
    const p = ANIMS[kind].period;
    ok(p >= 2 && p <= 4, `${kind} 한 바퀴 ${p}초`);
    const snap = t => { a.draw(t); return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; };
    const s1 = snap(0.2), s2 = snap(p * 0.55);
    let diff = 0;
    for (let i = 0; i < s1.length; i += 16) if (Math.abs(s1[i] - s2[i]) > 24) diff++;
    ok(diff > 200, `${kind} 장면이 안 움직임(${diff})`);
    a.stop(); box.remove();
  }
});

test('동작 줄이기: 한 장면만 그리고 반복하지 않음', async () => {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-3000px;top:0;width:200px;height:200px';
  const cv = document.createElement('canvas');
  cv.style.cssText = 'width:100%;height:100%;display:block';
  box.append(cv); document.body.append(box);
  let n = 0;
  const a = startAnim(cv, 'rover', { images: await images, reduced: true, nextFrame: () => { n++; } });
  await sleep(50);
  eq(n, 0, '반복 프레임을 부름');
  ok(cv.width > 0 && cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data[3] > 0, '한 장면도 안 그림');
  a.stop(); box.remove();
});
