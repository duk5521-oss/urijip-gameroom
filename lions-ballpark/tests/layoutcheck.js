// 개발용: 화면 크기별로 시작·경기·끝 화면을 재서 문제를 돌려준다(콘솔에서 import해 씀)
export async function check() {
  const out = {}, W = window, L = W.__lb;
  const sz = () => ({ docH: document.documentElement.scrollHeight - innerHeight, docW: document.documentElement.scrollWidth - innerWidth });
  const minBtn = sel => Math.min(...[...document.querySelectorAll(sel)].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect().height));
  const inside = (sel, box) => { const a = document.querySelector(sel).getBoundingClientRect(), b = document.querySelector(box).getBoundingClientRect(); return a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1; };
  const tb = document.querySelector('#title .tbox');
  out.title = { ...sz(), titleScroll: tb.scrollHeight - tb.clientHeight, minBtn: minBtn('#title button') };
  await L.newGame({ innings: 9, starter: 'won' });
  await L.setState({ ...L.getState(), inning: 7, half: 1, outs: 2, balls: 3, strikes: 2, bases: [{ team: 1, idx: 0 }, { team: 1, idx: 1 }, null], line: [[0, 1, 0, 0, 2, 0, 1], [1, 0, 0, 3, 0, 0, 0]], score: [4, 4] });
  await new Promise(r => setTimeout(r, 1100));
  const boxes = ['#board', '#fieldbox', '#card', '#msg', '#pad'].map(s => document.querySelector(s).getBoundingClientRect());
  let overlap = 0; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) overlap++; }
  out.game = { ...sz(), overlap, minBtn: minBtn('#pad button'), sitInBoard: inside('.sit', '#board'), sit: document.querySelector('.sit').textContent, padN: document.querySelectorAll('#pad button').length };
  await L.setState({ ...L.getState(), over: true, winner: 1, walkoff: true, hr: [0, 2], hits: [5, 9], score: [4, 5] });
  L.endGame();
  await new Promise(r => setTimeout(r, 300));
  const eb = document.querySelector('#end .tbox');
  out.end = { ...sz(), endScroll: eb.scrollHeight - eb.clientHeight, boardFits: eb.querySelector('.board-copy').scrollWidth <= eb.querySelector('.board-copy').clientWidth + 1, minBtn: minBtn('#end button') };
  return out;
}
