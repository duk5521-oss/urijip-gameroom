// 아주 작은 브라우저 테스트 장치
const T = [];
export function test(name, fn) { T.push({ name, fn }); }
function deq(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => deq(a[k], b[k]));
}
export function eq(a, b, msg = '') {
  if (!deq(a, b)) throw new Error(`${msg} 기대 ${JSON.stringify(b)} 실제 ${JSON.stringify(a)}`);
}
export function ok(c, msg = '조건 실패') { if (!c) throw new Error(msg); }
export function near(a, t, tol, msg = '') {
  if (!(Math.abs(a - t) <= tol)) throw new Error(`${msg} ${a} 가 ${t}±${tol} 밖`);
}
export async function run() {
  const R = { pass: 0, fail: 0, failures: [] };
  const ul = document.getElementById('out');
  for (const t of T) {
    const t0 = performance.now();
    try { await t.fn(); R.pass++; ul.insertAdjacentHTML('beforeend', `<li class=p>✔ ${t.name} <small>${(performance.now()-t0|0)}ms</small></li>`); }
    catch (e) { R.fail++; R.failures.push({ name: t.name, msg: String(e && e.message || e) }); ul.insertAdjacentHTML('beforeend', `<li class=f>✘ ${t.name} — ${String(e && e.message || e)}</li>`); }
  }
  window.TEST_RESULTS = R;
  document.title = R.fail ? `FAIL ${R.fail}` : `PASS ${R.pass}`;
  const pre = document.getElementById('result');
  pre.textContent = 'RESULT ' + JSON.stringify(R);
  return R;
}
