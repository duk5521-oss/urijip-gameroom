// 태권 격파: 송판을 탭하면 히어로가 날아 차고, 송판이 쪼개져 날아간다. 한 번만.
export function mountBreak(el, { say, sfx, onDone, img = n => `assets/img/${n}.webp` }) {
  const chips = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, d = 90 + (i * 37) % 80;
    return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d - 40)}px;--r:${(i * 73) % 360}deg"></i>`;
  }).join('');
  el.innerHTML = `<div class="break">
    <div class="bk-stage">
      <img class="bk-hero" src="${img('hero-stand')}" alt="">
      <button class="bk-target" type="button" aria-label="송판 격파">
        <span class="bk-board"><img class="half l" src="${img('board')}" alt=""><img class="half r" src="${img('board')}" alt=""></span>
        <span class="bk-burst"></span><span class="bk-chips">${chips}</span>
      </button>
    </div>
    <p class="tip">송판을 탁! 눌러요</p></div>`;
  const root = el.querySelector('.break'), hero = el.querySelector('.bk-hero');
  let done = false; const timers = [];
  el.querySelector('.bk-target').addEventListener('pointerdown', e => {
    e.preventDefault();
    if (done) return; done = true;
    root.classList.add('go'); hero.src = img('hero-kick');                 // 날아 차기
    timers.push(setTimeout(() => { root.classList.add('smash'); sfx('smash'); }, 280));
    timers.push(setTimeout(() => { hero.src = img('hero-cheer'); root.classList.add('cheer'); }, 950));
    say('break').then(() => timers.push(setTimeout(onDone, 700)));
  });
  return { destroy() { timers.forEach(clearTimeout); el.innerHTML = ''; } };
}
