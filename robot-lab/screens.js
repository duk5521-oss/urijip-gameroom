// 화면 바꾸기와 화면 위에 잠깐 뜨는 것들: 출동 빛 기둥, 경고 창, 첫 안내 손가락.
// 흐름(언제 무엇을 띄울지)은 app.js가 정한다. 여기는 보이고 숨기기만 한다.
import { PARTS } from './parts.js';

const SCREENS = ['lab', 'world', 'funny', 'card'];

export function createScreens() {
  const $ = id => document.getElementById(id);
  const el = Object.fromEntries(SCREENS.map(k => [k, $(k)]));
  const warn = $('warn'), pillar = $('pillar');
  let pillarTimer = 0, cur = 'lab';

  // 노바(빛 고리 + 말풍선)를 보이는 화면으로 옮긴다(노바는 #nova를 id로 찾는다)
  function moveNova(name) {
    const n = $('nova');
    if (!n) return;
    if (name === 'lab') el.lab.querySelector('#stage').before(n);
    else el[name].append(n);
  }

  function show(name) {
    closeWarn();
    clearHints();
    cur = name;
    for (const k of SCREENS) el[k].hidden = k !== name;
    el.lab.classList.remove('launching');
    if (pillar.className === 'up') pillar.className = '';   // 빛 기둥이 남아 화면이 하얗게 막히지 않게
    moveNova(name);
  }

  // ── 경고 창: 필요한 도구 그림 + [다시 조립] [그래도 출동](대사가 끝나야 버튼이 나온다). 노바도 창 위로 옮긴다 ──
  function openWarn(owned, needs) {
    const have = needs.filter(id => owned.includes(id));
    const list = (have.length ? have : needs).filter(id => PARTS[id]);
    warn.querySelector('.need').innerHTML = list.map(id =>
      `<span class="tool"><img src="${PARTS[id].img}" alt=""><b>${PARTS[id].name}</b></span>`).join('<i>또는</i>');
    warn.querySelector('.acts').hidden = true;
    warn.hidden = false;
    const n = $('nova');
    if (n) warn.append(n);
  }
  const warnActs = () => { warn.querySelector('.acts').hidden = false; };
  function closeWarn() {
    warn.hidden = true;
    if ($('nova') && $('nova').parentElement === warn) moveNova(cur);
  }
  const warnOpen = () => !warn.hidden;

  // ── 출동 빛 기둥: 랩의 로봇이 빛을 타고 솟구친다(ms) → 탐험 지역에 빛이 걷히며 착지 ──
  function pillarUp(ms) {
    el.lab.classList.remove('launching'); void el.lab.offsetWidth;
    el.lab.classList.add('launching');
    clearTimeout(pillarTimer);
    pillar.className = 'up';
    pillar.style.setProperty('--ms', `${ms}ms`);
  }
  function pillarDown() {
    pillar.className = 'down';
    clearTimeout(pillarTimer);
    pillarTimer = setTimeout(() => { pillar.className = ''; }, 800);
  }

  // ── 첫 안내 손가락: from에서 to로 끌거나(to 없으면 from을 톡톡) ──
  // 화면이 돌거나 크기가 바뀌면 같은 곳을 다시 가리킨다
  let lastHint = null;
  window.addEventListener('resize', () => { if (lastHint) hint(...lastHint); });
  function hint(from, to) {
    clearHints();
    // 가리킬 진열대 칸이 안 보이면(세로 화면의 다른 탭) 그 탭 버튼을 가리킨다
    if (from && !from.getClientRects().length && from.closest('.shelf')) from = el.lab.querySelector(`.tab[data-tab="${from.closest('.shelf').dataset.kind}"]`);
    if (!from || !from.getClientRects().length) return;
    lastHint = [from, to];
    const h = document.createElement('div');
    h.className = 'hint';
    h.innerHTML = '<i class="ring"></i><span>👆</span>';
    document.body.append(h);
    const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [x0, y0] = c(from), [x1, y1] = to ? c(to) : [x0, y0];
    const at = (x, y, s = 1) => ({ transform: `translate(${x}px, ${y}px) scale(${s})` });
    const frames = to
      ? [{ ...at(x0, y0), opacity: 0 }, { ...at(x0, y0), opacity: 1, offset: 0.15 }, { ...at(x1, y1), opacity: 1, offset: 0.75 }, { ...at(x1, y1), opacity: 0 }]
      : [at(x0, y0), { ...at(x0, y0, 0.82), offset: 0.3 }, at(x0, y0), { ...at(x0, y0, 0.82), offset: 0.75 }, at(x0, y0)];
    try { h.animate(frames, { duration: to ? 1700 : 1200, iterations: Infinity, easing: 'ease-in-out' }); }
    catch { Object.assign(h.style, at(x1, y1)); }
  }
  function clearHints() { lastHint = null; for (const h of document.querySelectorAll('.hint')) h.remove(); }

  // 웃긴 장면 위쪽에 지역 이름
  function where(region) { el.funny.querySelector('.where').textContent = `${region.emoji} ${region.name}`; }

  return { el, show, openWarn, warnActs, closeWarn, warnOpen, pillarUp, pillarDown, hint, clearHints, where };
}
