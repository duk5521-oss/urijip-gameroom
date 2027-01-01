// 규칙 엔진이 준 steps를 순서대로 연출한다. 화면/소리/이펙트는 주입받는다.
// 원칙: 무슨 일이 일어났는지(큰 아이콘 + 글자 + 목소리) → 어디로 가는지(도착 칸 빛기둥) → 이동 → 도착 칸 번호(글자 + 목소리).
import { W, H, cellPos } from './layout.js';
import { T } from './timing.js';
import { LAST } from './board.js';

const ZOOM = 2.1, IN = 0.4, OUT = 0.5;
const TRAP_FX = {
  lava: { colors: ['#ff3d00', '#ffb300', '#ffe680'], shape: 'ember', flash: 'rgba(255,80,0,0.9)', shake: 20, cap: '용암 미끄럼틀!' },
  bridge: { colors: ['#8d6e63', '#c8a27a', '#5d4037'], shape: 'dust', flash: null, shake: 16, cap: '다리가 무너진다!' },
  quicksand: { colors: ['#e0b46a', '#c49a50', '#fff0c0'], shape: 'dust', flash: null, shake: 10, cap: '모래 늪!' },
  pit: { colors: ['#7c4dff', '#311b92', '#b388ff'], shape: 'spark', flash: 'rgba(40,0,80,0.9)', shake: 14, cap: '함정 구덩이!' },
};
const RIDE_FX = {
  trampoline: { c: ['#00e5ff', '#b2ff59', '#ffffff'], cap: '트램펄린 점프!', snd: 'boing' },
  vine: { c: ['#76ff03', '#ccff90', '#ffee58'], cap: '덩굴 타고 쭉!', snd: 'whoosh' },
  balloon: { c: ['#ff80ab', '#ffd740', '#80d8ff'], cap: '열기구 출발!', snd: 'whoosh' },
  cannon: { c: ['#ffab40', '#ffffff', '#ff5252'], cap: '대포 발사!', snd: 'boom' },
  elevator: { c: ['#b388ff', '#80d8ff', '#ffffff'], cap: '수정 엘리베이터!', snd: 'whoosh' },
};
// 연출이 준비된 함정·탈것 종류(테스트용)
export const FX_KINDS = [...Object.keys(TRAP_FX), ...Object.keys(RIDE_FX)];
const ITEM_FX = {
  rocket: { c: ['#ff5252', '#ffd740', '#fff'], cap: '로켓! 세 칸 앞으로!' },
  shield: { c: ['#ffd740', '#fff8e1', '#40c4ff'], cap: '황금 방패!' },
  boots: { c: ['#40c4ff', '#ffff00', '#fff'], cap: '번개 신발! 한 번 더!' },
  golddice: { c: ['#ffd54f', '#fff8e1', '#ff9800'], cap: '황금 주사위! 4, 5, 6만 나와!' },
};
const EVENT_FX = {
  quake: { color: '#ff9100', cap: '지진! 모두 두 칸 뒤로!' },
  rainbow: { color: '#69f0ae', cap: '무지개 바람! 모두 두 칸 앞으로!' },
  twister: { color: '#b388ff', cap: '회오리! 자리 바꾸기!' },
  magnet: { color: '#40c4ff', cap: '자석! 앞 친구에게 쓩!' },
  portal: { color: '#18ffff', cap: '순간이동 문! 어디로 갈까?' },
  freeze: { color: '#b3e5fc', cap: '꽁꽁 얼음! 한 번 쉬어!' },
};
const COLOR = { red: '#ff4b4b', blue: '#3d8bff', green: '#2fd37a', yellow: '#ffd23f', purple: '#b06bff', orange: '#ff9330' };

// 칸 위에 띄울 글자 높이: 맨 윗줄 근처면 잘리지 않게 칸 아래로
export function labelY(p, off, size) {
  const up = p.y - off;
  return up - size / 2 >= 24 ? up : p.y + off * 0.85;
}

export function createDirector({ fx, anim, sound, say, wait, banner = () => {} }) {
  let busy = false, toldAgain = false;   // 번개 신발·황금 주사위 대사가 이미 '한 번 더'를 말했는지
  const at = n => cellPos(n);

  async function zoomIn(n, scale = ZOOM) { const p = at(n); fx.zoomTo(p.x, p.y, scale, IN); await wait(IN); return p; }
  async function frame(a, b) {   // 출발 칸과 도착 칸이 한 화면에 들어오게
    const p = at(a), q = at(b);
    const s = Math.max(1, Math.min(ZOOM, W / (Math.abs(p.x - q.x) + 460), H / (Math.abs(p.y - q.y) + 420)));
    fx.zoomTo((p.x + q.x) / 2, (p.y + q.y) / 2, s, 0.5); await wait(0.5);
  }
  async function zoomBack() { fx.zoomOut(OUT); await wait(OUT); }
  function landed(n, color, word) {
    const q = at(n);
    fx.glowRing(q.x, q.y, color, { r1: 150, width: 14, dur: 0.9 });
    fx.burst(q.x, q.y, { count: 90, colors: [color, '#fff'], shape: 'star', speed: 320, life: 0.9, size: 7 });
    fx.text(q.x, labelY(q, 95, 84), `${n}번`, { color: '#ffe082', size: 84, dur: 1.6 });
    return say(`${word}-${n}`);
  }

  // 칸을 쭉 이어 뛴다. 닿을 때마다 효과음 + 화면 숫자(목소리로 세지 않음: 주사위 숫자는 굴린 직후 한 번만 말한다)
  async function hop(s, pl) {
    const color = COLOR[pl[s.who].color] ?? '#fff';
    await anim.hop(s.who, s.path, s.path.length * T.hop, (k, cell) => {
      const p = at(cell);
      sound('hop');
      fx.text(p.x, labelY(p, 80, 70), String(k + 1), { color: '#fff', size: 70, dur: 0.75, stroke: color });
      fx.glowRing(p.x, p.y, color, { r1: 70, width: 8, dur: 0.5 });
    });
    const end = at(s.path.at(-1));
    fx.glowRing(end.x, end.y, color, { r1: 110, width: 12, dur: 0.7 });
    await wait(0.5);
  }

  async function step(s, state, next) {
    const pl = state.players;
    switch (s.t) {
      case 'move':
        await hop(s, pl);
        break;
      case 'trap': {
        const f = TRAP_FX[s.kind], p = await zoomIn(s.from);
        sound(s.kind); const v = say('trap-' + s.kind);
        banner(s.kind, f.colors[0], 1.8, f.cap);
        fx.shake(f.shake, 0.8); if (f.flash) fx.flash(f.flash, 0.4);
        fx.burst(p.x, p.y, { count: 260, colors: f.colors, shape: f.shape, speed: 560, life: 1.4, gravity: f.shape === 'ember' ? -160 : 260, glow: f.shape !== 'dust', size: f.shape === 'dust' ? 12 : 9 });
        fx.burst(p.x, p.y, { count: 90, colors: ['#fff', f.colors[1]], shape: 'spark', speed: 700, life: 0.6, size: 6 });
        fx.glowRing(p.x, p.y, f.colors[0], { r1: 260, width: 16 }); fx.after(0.15, () => fx.glowRing(p.x, p.y, f.colors[1], { r1: 200, width: 10 }));
        await wait(0.9);
        await frame(s.from, s.to);
        const q = at(s.to); fx.beacon(q.x, q.y, f.colors[0], 2.2);
        await wait(0.3);
        await anim.slide(s.who, s.from, s.to, 1.2, s.kind);
        fx.shake(8, 0.3);
        await v; await landed(s.to, f.colors[0], 'down');
        await zoomBack();
        break;
      }
      case 'ride': {
        const r = RIDE_FX[s.kind], p = await zoomIn(s.from);
        sound(r.snd); const v = say('ride-' + s.kind);
        banner(s.kind, r.c[0], 1.8, r.cap);
        if (s.kind === 'cannon') { fx.shake(16, 0.5); fx.flash('rgba(255,220,150,0.9)', 0.3); }
        fx.burst(p.x, p.y, { count: 220, colors: r.c, shape: 'star', speed: 600, life: 1.2, size: 9 });
        fx.burst(p.x, p.y, { count: 80, colors: ['#fff'], shape: 'spark', speed: 800, life: 0.5, size: 6 });
        fx.glowRing(p.x, p.y, r.c[0], { r1: 280, width: 16 });
        await wait(0.9);
        await frame(s.from, s.to);
        const q = at(s.to); fx.beacon(q.x, q.y, r.c[0], 2.2);
        await wait(0.3);
        await anim.fly(s.who, s.from, s.to, 1.2);
        sound('sparkle');
        await v; await landed(s.to, r.c[0], 'up');
        await zoomBack();
        break;
      }
      case 'item': {
        const it = ITEM_FX[s.item], p = await zoomIn(s.at);
        sound(s.item === 'shield' ? 'shield' : 'sparkle'); const v = say('item-' + s.item);
        if (s.item === 'boots' || s.item === 'golddice') toldAgain = true;
        banner(s.item, it.c[0], 1.6, it.cap);
        fx.flash('rgba(255,255,255,0.8)', 0.2);
        fx.burst(p.x, p.y, { count: 240, colors: it.c, shape: 'star', speed: 600, life: 1.2, size: 9 });
        fx.glowRing(p.x, p.y, it.c[0], { r1: 280, width: 18 });
        anim.pulse(s.who, s.item);
        if (s.item === 'rocket' && next?.t === 'move') {
          // 로켓은 칸을 세지 않고 날아간다. 다음 move 단계를 여기서 처리
          await wait(0.8);
          const to = next.path.at(-1);
          await frame(s.at, to);
          const q = at(to); fx.beacon(q.x, q.y, it.c[0], 1.8);
          sound('whoosh');
          await anim.fly(s.who, s.at, to, 1.0);
          await v;
          const after = next.after;
          if (after === 'win' || after === 'link') { fx.glowRing(q.x, q.y, it.c[0], { r1: 120 }); }
          else await landed(to, it.c[0], 'up');
          await zoomBack();
          return 1;   // 다음 move 단계는 건너뜀
        }
        await wait(1.2); await zoomBack(); await v;
        break;
      }
      case 'block': {
        const p = await zoomIn(s.at);
        sound('shield'); const v = say('block');
        banner('shield', '#ffd740', 1.6, '방패가 막아 줬다!');
        fx.glowRing(p.x, p.y, '#ffd740', { r1: 160, width: 22, dur: 0.8 });
        fx.burst(p.x, p.y, { count: 120, colors: ['#ffd740', '#fff', '#40c4ff'], shape: 'spark', speed: 500, life: 0.8 });
        anim.pulse(s.who, 'shield-break');
        await wait(1.2); await zoomBack(); await v;
        break;
      }
      case 'event': {
        const e = EVENT_FX[s.kind];
        const v = say('event-' + s.kind);
        banner(s.kind, e.color, 1.9, e.cap);
        const moved = s.moves.filter(m => m.to !== m.from);
        if (s.kind === 'magnet' || s.kind === 'portal' || s.kind === 'freeze') {
          const p = await zoomIn(s.moves[0]?.from ?? pl[s.who].pos);
          sound(s.kind === 'freeze' ? 'shield' : 'wind');
          fx.burst(p.x, p.y, { count: 200, colors: [e.color, '#fff'], shape: s.kind === 'freeze' ? 'star' : 'spark', speed: 520, life: 1.2, size: 8 });
          fx.glowRing(p.x, p.y, e.color, { r1: 260, width: 16 });
          await wait(1.0);
          if (s.kind === 'freeze') {
            fx.flash('rgba(200,240,255,0.7)', 0.35); anim.pulse(s.who, 'freeze');
            await v; await zoomBack(); break;
          }
          if (!moved.length) { await v; await say('magnet-none'); await zoomBack(); break; }
          const m = moved[0], q = at(m.to);
          if (s.kind === 'portal') {
            // 운명의 숫자가 문 위에서 돌다가 점점 느려져 멈춘다. 결과가 나올 때까지 카메라도 도착 칸도 미리 보여 주지 않는다
            const show = (d, color, size, dur) => fx.text(p.x, labelY(p, 110, 80), d > 0 ? `+${d}` : `${d}`, { color, size, dur });
            for (const [d, t] of [[-4, 0.14], [8, 0.14], [-2, 0.16], [5, 0.2], [-4, 0.26], [3, 0.34]]) { show(d, '#80deea', 60, t + 0.02); await wait(t); }
            sound('sparkle'); show(m.to - m.from, '#ffe082', 110, 1.5);
            fx.glowRing(p.x, p.y, '#ffe082', { r1: 200, width: 14, dur: 0.8 });
            await wait(1.0);
          }
          await frame(m.from, m.to); fx.beacon(q.x, q.y, e.color, 2.2); await wait(0.3);
          if (s.kind === 'magnet') await anim.fly(m.who, m.from, m.to, 1.0);
          else await anim.warp(m.who, m.from, m.to, 0.9);
          await v; await landed(m.to, e.color, m.to < m.from ? 'down' : 'up');
          await zoomBack(); break;
        }
        if (s.kind === 'quake') {
          sound('quake'); fx.shake(28, 1.6); fx.flash('rgba(120,60,0,0.7)', 0.3);
          for (const m of s.moves) { const p = at(m.from); fx.burst(p.x, p.y, { count: 70, colors: ['#a1887f', '#6d4c41', '#d7ccc8'], shape: 'dust', speed: 320, life: 1.1, glow: false, size: 14 }); fx.burst(p.x, p.y, { count: 30, colors: ['#ffab40', '#fff'], shape: 'spark', speed: 500, life: 0.5 }); }
          await wait(1.0);
          moved.forEach(m => { const q = at(m.to); fx.text(q.x, labelY(q, 90, 64), `${m.to - m.from}`, { color: '#ff8a65', size: 64, dur: 1.6 }); fx.beacon(q.x, q.y, e.color, 1.4); });
          await Promise.all(moved.map(m => anim.slide(m.who, m.from, m.to, 0.9, 'quake')));
          s.moves.filter(m => m.blocked).forEach(m => { const p = at(m.from); fx.glowRing(p.x, p.y, '#ffd740', { r1: 110, width: 14 }); fx.text(p.x, labelY(p, 90, 48), '막았다!', { color: '#ffd740', size: 48, dur: 1.4 }); anim.pulse(m.who, 'shield-break'); });
        } else if (s.kind === 'rainbow') {
          sound('wind'); fx.flash('rgba(255,255,255,0.6)', 0.3);
          for (const m of s.moves) { const p = at(m.from); fx.burst(p.x, p.y, { count: 110, colors: ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#b388ff'], shape: 'star', speed: 420, life: 1.2, size: 8 }); }
          await wait(1.0);
          moved.forEach(m => { const q = at(m.to); fx.text(q.x, labelY(q, 90, 64), `+${m.to - m.from}`, { color: '#b9f6ca', size: 64, dur: 1.6 }); fx.beacon(q.x, q.y, e.color, 1.4); });
          await Promise.all(moved.map(m => anim.slide(m.who, m.from, m.to, 1.0, 'rainbow')));
        } else {
          sound('wind'); fx.shake(12, 1.4);
          for (const m of s.moves) { const p = at(m.from); fx.burst(p.x, p.y, { count: 160, colors: ['#b388ff', '#7c4dff', '#e1bee7'], shape: 'spark', speed: 520, life: 1.1, size: 7 }); fx.glowRing(p.x, p.y, '#b388ff', { r1: 220, width: 14 }); }
          await wait(0.8);
          s.moves.forEach(m => { const q = at(m.to); fx.beacon(q.x, q.y, e.color, 1.8); });
          await anim.swap(s.moves, 1.4);
          s.moves.forEach(m => { const q = at(m.to); fx.text(q.x, labelY(q, 95, 72), `${m.to}번`, { color: '#e1bee7', size: 72, dur: 1.6 }); });
        }
        await v; await wait(0.6);
        break;
      }
      case 'skip': {
        const p = await zoomIn(state.players[s.who].pos ?? 0, 1.6);
        sound('shield'); const v = say('frozen');
        banner('freeze', '#b3e5fc', 1.6, '꽁꽁! 이번엔 쉬어요');
        await wait(1.0);
        fx.burst(p.x, p.y - 40, { count: 160, colors: ['#e1f5fe', '#81d4fa', '#fff'], shape: 'star', speed: 480, life: 1.0, size: 7 });
        anim.pulse(s.who, 'thaw');
        await v; await zoomBack();
        break;
      }
      case 'again':
        if (!toldAgain) await say('again');
        break;
      case 'next': {
        const p = pl[s.who];
        await wait(0.7);   // 한 차례가 끝났다는 걸 느낄 틈
        await say(`turn-${p.color}-${p.char}`);
        break;
      }
      case 'win': {
        const p = pl[s.who], q = at(LAST);
        fx.zoomTo(q.x, q.y, 1.6, 0.5); await wait(0.5);
        sound('fanfare'); fx.fireworks(9); banner('trophy', '#ffd740', 2.0, '우승!');
        fx.flash('rgba(255,240,200,0.8)', 0.4);
        fx.burst(q.x, q.y, { count: 200, colors: ['#ffd740', '#fff', '#ff6e40'], shape: 'star', speed: 520, life: 1.6, size: 8 });
        await say('win-' + p.color);
        await wait(1.2); await zoomBack();
        break;
      }
    }
    return 0;
  }

  async function play(steps, state) {
    busy = true; toldAgain = false;
    try {
      for (let i = 0; i < steps.length; i++) {
        let nx = steps[i + 1];
        if (nx && nx.t === 'move') {   // 로켓 뒤 move가 함정/탈것이나 우승으로 이어지는지 미리 알려 줌
          const after = steps[i + 2];
          nx = { ...nx, after: after?.t === 'win' ? 'win' : after && (after.t === 'trap' || after.t === 'ride' || after.t === 'block') ? 'link' : null };
        }
        i += await step(steps[i], state, nx);
      }
    } finally { busy = false; }
  }
  return { play, busy: () => busy };
}
