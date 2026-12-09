// 라이온즈 야구장 — 화면 흐름: 시작 화면 → 한 구씩 경기 → 끝 화면
import { newGame, pitch, steal, canSteal, makeRng } from './engine.js';
import { PITCHERS, STARTERS, PLAYERS, LINEUP } from './data.js';
import { describe, introCalls, pitcherCalls } from './calls.js';
import { renderBoard, renderCard } from './board.js';
import { initField, playEvents, setRunners } from './field.js';
import { initSound, unlock, say, sfx, setMuted, isMuted, setQuietMs } from './sound.js';
import { fireworks, confettiRain } from './fx.js';
import { saveGame, loadGame, clearGame, getRecord, addResult, getPrefs, setPrefs } from './storage.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const TEST = Q.has('test');
const T = TEST ? 0.03 : 1;                       // 시간 배율(테스트 모드는 빠르게)
const sleep = ms => new Promise(r => setTimeout(r, ms * T));
const rng = makeRng(TEST ? +(Q.get('seed') || 1) : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
const errors = [];
addEventListener('error', e => errors.push(String(e.message || e)));
addEventListener('unhandledrejection', e => errors.push(String(e.reason && e.reason.message || e.reason)));

let state = null, busy = false, pitches = 0;
let gameId = 0;   // 시작 화면·새 경기마다 바뀜. 끝난 장면이 새 경기를 건드리지 않게 확인용
const els = { board: $('#board'), card: $('#card'), msg: $('#msg'), pad: $('#pad'), fx: $('#fx'), title: $('#title'), end: $('#end'), banner: $('#banner') };

if (TEST) { setMuted(true, false); setQuietMs(5); }
initField($('#field'));
if (!TEST) initSound();

// ---------- 버튼 ----------
const DEF = [['fastball', '직구', '빠르고 곧게'], ['slider', '슬라이더', '옆으로 휘어요'], ['curve', '커브', '크게 떨어져요'], ['changeup', '체인지업', '느리게 속여요']];
const OFF = [['swing', '스윙!', '힘껏 치기'], ['bunt', '번트', '살짝 대기'], ['take', '기다리기', '공 보기']];

function setPad(on) {
  if (!state || state.over) { els.pad.innerHTML = ''; return; }
  const list = state.half === 0 ? DEF : canSteal(state) ? [...OFF, ['steal', '도루', '다음 베이스로!']] : OFF;
  const key = list.map(x => x[0]).join();
  if (els.pad.dataset.key !== key) {
    els.pad.dataset.key = key; els.pad.dataset.n = list.length;
    els.pad.innerHTML = list.map(([a, t, d]) => `<button data-act="${a}" class="${a === 'steal' ? 'steal' : ''}">${t}<small>${d}</small></button>`).join('');
  }
  els.pad.querySelectorAll('button').forEach(b => { b.disabled = !on; });
}
els.pad.addEventListener('click', e => { const b = e.target.closest('button[data-act]'); if (b && !b.disabled) { unlock(); act(b.dataset.act); } });

const msg = t => { els.msg.textContent = t; };
function render() { renderBoard(els.board, state); renderCard(els.card, state); }

async function banner(html, cls = '', ms = 1600) {
  els.banner.className = cls; els.banner.innerHTML = html; els.banner.hidden = false;
  await sleep(ms); els.banner.hidden = true;
}

// ---------- 한 구 ----------
async function act(choice) {
  if (busy || !state || state.over) return false;
  const prev = state;
  const r = choice === 'steal' ? steal(prev, rng) : pitch(prev, choice, rng);
  if (!r.events.length) return false;
  busy = true; setPad(false);
  state = r.state; pitches++;
  if (state.over) { clearGame(); addResult(state.winner, state.hr[1]); } else saveGame(state);  // 애니메이션 전에 저장
  const id = gameId;
  try { await show(prev, r); } catch (e) { errors.push(String(e && e.message || e)); if (id === gameId) { render(); setRunners(state); } }
  if (id !== gameId) return true;   // 그사이 '다시 하기'·'처음으로'로 다른 화면이 됨
  busy = false;
  if (state && !state.over) setPad(true);
  return true;
}

// 득점이 나면 전광판 점수를 한 점씩 올린다
async function tickScore(prev, s) {
  const t = prev.half, runs = s.score[t] - prev.score[t];
  for (let i = 1; i < runs + 1; i++) {
    const tmp = { ...s, score: [...s.score], line: [s.line[0].slice(), s.line[1].slice()] };
    tmp.score[t] = prev.score[t] + i;
    tmp.line[t][prev.inning - 1] = s.line[t][prev.inning - 1] - (runs - i);
    renderBoard(els.board, tmp);
    els.board.querySelector(`tr.${t ? 'home' : 'away'} td.r`)?.classList.add('bump');
    sfx('firework');
    await sleep(380);
  }
}

async function show(prev, r) {
  const ev = r.events, d = describe(ev, r.state, prev);
  const contact = ev.find(e => e.t === 'contact'), hr = ev.find(e => e.t === 'hit' && e.bases === 4);
  if (contact) setTimeout(() => sfx('bat'), 480 * T); else setTimeout(() => sfx('mitt'), 450 * T);
  await playEvents(ev, r.state, { fast: TEST });
  msg(d.msg);
  let fw = null;
  if (hr) { sfx('bigCheer'); fw = fireworks(els.fx, { bursts: hr.grand ? 5 : 3, big: hr.grand || r.state.walkoff, fast: TEST }); }
  else if (ev.some(e => e.t === 'hit')) sfx('cheer');
  await tickScore(prev, r.state);
  renderBoard(els.board, r.state);
  await say(d.calls);
  if (fw) await fw;
  const closer = ev.find(e => e.t === 'closer'), side = ev.find(e => e.t === 'side');
  if (r.state.over) { await endGame(); return; }
  renderCard(els.card, r.state);
  if (side) {
    if (side.half === 1) sfx('organ');
    await banner(`${side.inning}회${side.half ? '말' : '초'} ${side.half ? '삼성 공격!' : '삼성 수비!'}`, '', 1300);
  }
  if (closer) {
    const p = PITCHERS[closer.id];
    msg(`마무리 투수 ${p.name} 등판!`);
    const b = banner(`<img src="${p.photo}" alt="">마무리 ${p.name} 등판!`, 'closer', 1800);
    await Promise.all([b, say(pitcherCalls(closer.id))]);
  }
  if (ev.some(e => e.t === 'batter')) await introBatter();
}

async function introBatter() {
  const { half: t, order } = state, idx = order[t];
  const calls = introCalls(t, idx);
  if (t === 1) msg(`${idx + 1}번 타자 ${PLAYERS[LINEUP[idx]].name}`);   // 원정 타자는 소개하지 않음(앞 상황 설명을 그대로 둠)
  els.card.classList.remove('enter'); void els.card.offsetWidth; els.card.classList.add('enter');
  await say(calls);
}

// ---------- 시작·끝 ----------
let prefs = getPrefs();
function showTitle() {
  gameId++;
  state = null; busy = false; els.end.hidden = true;
  const rec = getRecord(), saved = loadGame();
  const starterBtns = STARTERS.map(id => `<button data-starter="${id}" aria-pressed="${prefs.starter === id}"><img src="${PITCHERS[id].photo}" alt="">${PITCHERS[id].name}</button>`).join('');
  const innBtns = [3, 5, 7, 9].map(n => `<button data-innings="${n}" aria-pressed="${prefs.innings === n}">${n}회</button>`).join('');
  els.title.innerHTML = `<div class="tbox">
    <h1>라이온즈 야구장</h1>
    <p class="rec">우리 전적 ${rec.w}승 ${rec.l}패 · 삼성 홈런 ${rec.hr}개</p>
    <button id="resume" class="big alt"${saved ? '' : ' hidden'}>이어 하기${saved ? `<small>${saved.inning}회${saved.half ? '말' : '초'} 원정 ${saved.score[0]} : 삼성 ${saved.score[1]}</small>` : ''}</button>
    <h2>선발 투수</h2><div class="choices starters">${starterBtns}</div>
    <h2>몇 회까지 할까요?</h2><div class="choices inns">${innBtns}</div>
    <button id="play" class="big">${saved ? '새 경기 ' : ''}플레이 볼!</button>
    <a href="../baseball-class/index.html">야구 규칙 그림책 보기</a>
  </div>`;
  els.title.hidden = false;
  setPad(false);
}
els.title.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  unlock();
  if (b.dataset.starter) { prefs.starter = b.dataset.starter; setPrefs(prefs); els.title.querySelectorAll('[data-starter]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (b.dataset.innings) { prefs.innings = +b.dataset.innings; setPrefs(prefs); els.title.querySelectorAll('[data-innings]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (b.id === 'play') startGame(newGame({ innings: prefs.innings, starter: prefs.starter }), true);
  else if (b.id === 'resume') { const s = loadGame(); if (s) startGame(s, false); }
});

async function startGame(s, fresh) {
  const id = ++gameId;
  busy = true;
  els.title.hidden = true; els.end.hidden = true;
  state = s; els.pad.dataset.key = '';
  try {
    setRunners(s); render(); setPad(false);
    if (fresh) {
      saveGame(s);
      msg('플레이 볼!');
      await say(['플레이 볼!']);
      msg(`선발 투수 ${PITCHERS[s.pitcher].name}`);
      await say(pitcherCalls(s.pitcher));
    }
    await introBatter();
  } catch (e) {
    // 시작하다 문제가 생기면 저장을 지우고 시작 화면으로(멈춘 채 두지 않음)
    errors.push(String(e && e.message || e));
    clearGame();
    if (id === gameId) showTitle();
    return;
  }
  if (id !== gameId) return;
  busy = false; setPad(true);
}

async function endGame() {
  const s = state, win = s.winner === 1;
  setPad(false);
  const copy = document.createElement('div'); copy.className = 'board-copy'; renderBoard(copy, s);
  els.end.innerHTML = `<div class="tbox">
    <p class="result">${s.walkoff ? '끝내기! ' : ''}${win ? '삼성 라이온즈 승리!' : '원정팀 승리'}</p>
    <div class="board-copy">${copy.innerHTML}</div>
    <p>이번 경기 삼성 홈런 ${s.hr[1]}개 · 안타 ${s.hits[1]}개</p>
    <p class="rec">우리 전적 ${getRecord().w}승 ${getRecord().l}패</p>
    <button id="again" class="big">다시 하기</button>
  </div>`;
  els.end.hidden = false;
  if (win) {
    if (s.walkoff) await fireworks(els.fx, { bursts: 6, big: true, fast: TEST });
    await confettiRain(els.fx, { fast: TEST });
  }
}
els.end.addEventListener('click', e => { if (e.target.closest('#again')) showTitle(); });

// ---------- 도구 ----------
function muteIcon() { $('#mute').textContent = isMuted() ? '🔇' : '🔊'; $('#mute').setAttribute('aria-label', isMuted() ? '소리 켜기' : '소리 끄기'); }
$('#mute').addEventListener('click', () => { unlock(); setMuted(!isMuted()); muteIcon(); });
$('#home').addEventListener('click', () => { if (!busy) showTitle(); });
muteIcon();

showTitle();

// 테스트용 손잡이
window.__lb = {
  ready: true, errors, act, endGame,
  getState: () => state, isBusy: () => busy, pitches: () => pitches,
  newGame: opts => startGame(newGame(opts), true),
  setState: async s => { state = s; els.pad.dataset.key = ''; setRunners(s); render(); setPad(true); },
  idle: async () => { for (let i = 0; i < 2000 && busy; i++) await new Promise(r => setTimeout(r, 10)); },
};
