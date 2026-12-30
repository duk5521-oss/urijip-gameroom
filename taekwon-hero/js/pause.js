// 일시정지: 게임의 시계를 통째로 멈춤. 게임 파일들은 평소처럼 requestAnimationFrame, performance.now, setTimeout을 쓰면 됨.
// 다른 파일보다 먼저 불러와 installClock()을 해야 함
export function installClock(w = window) {
  const p = w.performance, raf = w.requestAnimationFrame.bind(w), caf = w.cancelAnimationFrame.bind(w), st = w.setTimeout.bind(w), ct = w.clearTimeout.bind(w), ci = w.clearInterval.bind(w), real = p.now.bind(p);
  const back = { requestAnimationFrame: w.requestAnimationFrame, cancelAnimationFrame: w.cancelAnimationFrame, setTimeout: w.setTimeout, clearTimeout: w.clearTimeout, setInterval: w.setInterval, clearInterval: w.clearInterval };
  let off = 0, at = null, id = 1e9; const frames = new Map(), timers = new Map();      // off: 지금까지 쉰 시간, at: 멈춘 때
  const now = () => (at ?? real()) - off;
  const ask = f => { f.r = raf(ts => { frames.delete(f.id); f.cb(Math.max(ts - off, f.min)); }); };
  const arm = t => { t.r = st(() => { if (t.every === null) timers.delete(t.id); else { t.due = now() + t.every; arm(t); } t.cb(...t.args); }, Math.max(0, t.due - now())); };
  const add = (cb, ms, args, every) => { const t = { id: ++id, cb, args, due: now() + (+ms || 0), every }; timers.set(t.id, t); if (at === null) arm(t); return t.id; };
  const drop = n => { const t = timers.get(n); if (t) { ct(t.r); timers.delete(n); } else { ct(n); ci(n); } };
  w.requestAnimationFrame = cb => { const f = { id: ++id, cb, min: now() }; frames.set(f.id, f); if (at === null) ask(f); return f.id; };
  w.cancelAnimationFrame = n => { const f = frames.get(n); if (f) { caf(f.r); frames.delete(n); } else caf(n); };
  w.setTimeout = (cb, ms, ...a) => add(cb, ms, a, null); w.setInterval = (cb, ms, ...a) => add(cb, ms, a, Math.max(4, +ms || 0)); w.clearTimeout = drop; w.clearInterval = drop;
  p.now = now;
  return {
    paused: () => at !== null,
    pause() { if (at !== null) return; at = real(); for (const f of frames.values()) caf(f.r); for (const t of timers.values()) ct(t.r); },
    resume() { if (at === null) return; off += real() - at; at = null; for (const f of frames.values()) ask(f); for (const t of timers.values()) arm(t); },
    // 멈춘 채로 화면만 한 번 다시 그림(기기를 돌렸을 때)
    redraw() { if (at === null) return; raf(() => { if (at === null) return; const all = [...frames.values()]; frames.clear(); for (const f of all) f.cb(now()); }); },
    uninstall() { Object.assign(w, back); delete p.now; },
  };
}
