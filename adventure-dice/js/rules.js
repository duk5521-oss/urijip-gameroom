// 한 차례를 계산해 새 상태와 연출 단계(steps)를 돌려준다. 상태는 바꾸지 않는다.
import { LAST, BOARD, isTrap } from './board.js';

const ROCKET = 3, QUAKE = 2, RAINBOW = 2;
const PORTAL = [-4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8];

export function takeTurn(state, roll, rng = Math.random, board = BOARD) {
  if (state.winner != null) return { state, steps: [] };
  const players = state.players.map(p => ({ ...p }));
  const steps = [];
  const who = state.turn;
  const me = players[who];
  if (me.gold) me.gold = false;   // 황금 주사위는 이번 굴림에 썼다

  // 함정/탈것 한 번 적용
  const link = i => {
    const p = players[i], l = board.LINKS[p.pos];
    if (!l) return;
    if (isTrap(l.kind)) {
      if (p.shield) { p.shield = false; steps.push({ t: 'block', who: i, kind: l.kind, at: p.pos }); return; }
      steps.push({ t: 'trap', who: i, kind: l.kind, from: p.pos, to: l.to });
    } else steps.push({ t: 'ride', who: i, kind: l.kind, from: p.pos, to: l.to });
    p.pos = l.to;
  };
  const walk = (i, n) => {
    const p = players[i], path = [];
    for (let k = 0; k < n && p.pos < LAST; k++) path.push(++p.pos);
    if (path.length) steps.push({ t: 'move', who: i, path });
  };
  const won = () => {
    if (me.pos < LAST) return false;
    steps.push({ t: 'win', who });
    return true;
  };

  walk(who, roll);
  let again = false;
  if (!won()) {
    const item = board.ITEMS[me.pos], ev = board.EVENTS[me.pos];
    if (item) {
      steps.push({ t: 'item', who, item, at: me.pos });
      if (item === 'rocket') { walk(who, ROCKET); if (!won()) link(who); }
      else if (item === 'shield') me.shield = true;
      else if (item === 'boots') again = true;
      else if (item === 'golddice') { me.gold = true; again = true; }
    } else if (ev) {
      const moves = [];
      if (ev === 'magnet') {
        const ahead = players.map((p, i) => i).filter(i => i !== who && players[i].pos > me.pos && players[i].pos < LAST)
          .sort((a, b) => players[a].pos - players[b].pos)[0];
        if (ahead != null) { moves.push({ who, from: me.pos, to: players[ahead].pos }); me.pos = players[ahead].pos; }
        steps.push({ t: 'event', kind: ev, who, moves });
      } else if (ev === 'portal') {
        const d = PORTAL[Math.min(PORTAL.length - 1, Math.floor(rng() * PORTAL.length))];
        const to = Math.max(1, Math.min(LAST - 1, me.pos + d));
        moves.push({ who, from: me.pos, to }); me.pos = to;
        steps.push({ t: 'event', kind: ev, who, moves });
        link(who);
      } else if (ev === 'freeze') {
        me.frozen = true;
        steps.push({ t: 'event', kind: ev, who, moves });
      } else if (ev === 'twister') {
        const others = players.map((_, i) => i).filter(i => i !== who);
        const j = others[Math.min(others.length - 1, Math.floor(rng() * others.length))];
        moves.push({ who, from: me.pos, to: players[j].pos }, { who: j, from: players[j].pos, to: me.pos });
        [me.pos, players[j].pos] = [players[j].pos, me.pos];
        steps.push({ t: 'event', kind: ev, who, moves });
      } else {
        players.forEach((p, i) => {
          if (ev === 'quake' && p.shield) { p.shield = false; moves.push({ who: i, from: p.pos, to: p.pos, blocked: true }); return; }
          const to = ev === 'quake' ? Math.max(0, p.pos - QUAKE) : Math.min(LAST - 1, p.pos + RAINBOW);
          moves.push({ who: i, from: p.pos, to }); p.pos = to;
        });
        steps.push({ t: 'event', kind: ev, who, moves });
        if (ev === 'rainbow') players.forEach((_, i) => link(i));
      }
    } else link(who);
  }

  let winner = state.winner, turn = who;
  if (steps.some(s => s.t === 'win')) winner = who;
  else if (again) steps.push({ t: 'again', who });
  else {
    turn = (who + 1) % players.length;
    // 얼어 있는 친구는 한 번 건너뛰고 녹는다
    for (let k = 0; k < players.length && players[turn].frozen; k++) {
      players[turn].frozen = false; steps.push({ t: 'skip', who: turn });
      turn = (turn + 1) % players.length;
    }
    steps.push({ t: 'next', who: turn });
  }
  return { state: { ...state, players, turn, winner }, steps };
}
