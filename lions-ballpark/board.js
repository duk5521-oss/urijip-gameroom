// 전광판과 타자·투수 카드 그리기
import { PLAYERS, LINEUP, PITCHERS, AWAY } from './data.js';
import { situation } from './calls.js';

const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderBoard(el, s) {
  const cols = Math.max(s.innings, s.inning, s.line[0].length);
  const head = Array.from({ length: cols }, (_, i) => `<th class="inn${i + 1 > s.innings ? ' ex' : ''}">${i + 1}</th>`).join('');
  const row = (t, cls, name) => {
    const cells = Array.from({ length: cols }, (_, i) => {
      const v = s.line[t][i];
      const now = !s.over && s.half === t && s.inning === i + 1;
      return `<td class="inn${now ? ' now' : ''}">${v == null ? '' : v}</td>`;
    }).join('');
    const bat = !s.over && s.half === t;
    return `<tr class="${cls}${bat ? ' bat' : ''}"><th class="team">${name}</th>${cells}<td class="r">${s.score[t]}</td><td class="h">${s.hits[t]}</td></tr>`;
  };
  const lights = (cls, label, n, on) =>
    `<div class="${cls}"><span>${label}</span>${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('')}</div>`;
  const sit = situation(s);
  const base = (i, x, y) => `<rect class="${s.bases[i] ? 'on' : ''}" x="${x}" y="${y}" width="15" height="15" transform="rotate(45 ${x + 7.5} ${y + 7.5})"/>`;
  const inningText = s.over ? '경기 끝' : `${s.inning}회${s.half ? '말' : '초'}`;
  el.innerHTML = `
  <table class="ls"><thead><tr><th class="team"></th>${head}<th class="r">R</th><th class="h">H</th></tr></thead>
  <tbody>${row(0, 'away', '원정')}${row(1, 'home', '삼성')}</tbody></table>
  <div class="cnt">
    <div class="inning">${inningText}<b>${s.over ? '' : s.half ? '▼' : '▲'}</b></div>
    <div class="bso">${lights('b', 'B', 3, s.balls)}${lights('s', 'S', 2, s.strikes)}${lights('o', 'O', 2, s.outs)}</div>
    <svg class="mini" viewBox="0 0 60 44" aria-hidden="true">${base(1, 22.5, 2)}${base(2, 4, 20)}${base(0, 41, 20)}</svg>
    <div class="sit">${esc(sit)}</div>
  </div>`;
  if (el.dataset.sit !== undefined && el.dataset.sit !== sit) {
    const d = el.querySelector('.sit'); d.classList.add('flash');
  }
  el.dataset.sit = sit;
  el.setAttribute('aria-label', `${inningText}, 원정 ${s.score[0]} 삼성 ${s.score[1]}, 볼 ${s.balls} 스트라이크 ${s.strikes} 아웃 ${s.outs}, ${sit}`);
}

export function renderCard(el, s) {
  const idx = s.order[s.half];
  let batter;
  if (s.half === 1) {
    const p = PLAYERS[LINEUP[idx]];
    batter = `<div class="batter home"><img src="${p.photo}" alt=""><div class="who"><span class="order">${idx + 1}번 타자</span><span class="name">${esc(p.name)}</span><span class="meta"><b class="num">${p.num}</b>${esc(p.pos)} · ${p.bats === 'L' ? '좌타' : '우타'}</span></div></div>`;
  } else {
    const b = AWAY.batters[idx];
    batter = `<div class="batter away"><div class="sil" aria-hidden="true"><b>${b.num}</b></div><div class="who"><span class="order">${idx + 1}번 타자</span><span class="name">원정팀</span><span class="meta">회색 유니폼 ${b.num}번 · ${b.bats === 'L' ? '좌타' : '우타'}</span></div></div>`;
  }
  // 이번 경기 이전 타석 결과
  const done = (s.pa && s.pa[s.half] && s.pa[s.half][idx]) || [];
  const GOOD = ['안타', '2루타', '3루타', '번트 안타', '볼넷', '몸에 맞는 공'];
  const today = `<div class="today">오늘 ${done.length ? done.map(x => `<i class="${x === '홈런' ? 'good hr' : GOOD.includes(x) ? 'good' : ''}">${esc(x)}</i>`).join('') : '<i class="first">첫 타석</i>'}</div>`;
  batter = batter.replace(/<\/div><\/div>$/, `${today}</div></div>`);
  let pitcher;
  if (s.half === 0) {
    const p = PITCHERS[s.pitcher];
    pitcher = `<div class="pitcher home"><img src="${p.photo}" alt=""><span>${p.role === '마무리' ? '마무리' : '투수'} ${esc(p.name)}${p.num ? ` <b class="num">${p.num}</b>` : ''}</span></div>`;
  } else {
    pitcher = `<div class="pitcher away"><div class="sil sm" aria-hidden="true"></div><span>원정팀 투수</span></div>`;
  }
  el.innerHTML = batter + pitcher;
}
