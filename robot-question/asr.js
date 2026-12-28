// 녹음한 말이 어떤 문장인지 이 기기 안에서 판단한다 (Web Worker).
// 모델: NVIDIA NeMo stt_en_conformer_ctc_small (Apache-2.0), 실행: onnxruntime-web (MIT)
const SR = 16000, N = 512, WIN = 400, HOP = 160, MEL = 80, BLANK = 1024;

/* 소리 → 80칸 멜 스펙트럼 (NeMo와 같은 방식) */
const hz2mel = f => f < 1000 ? f * 3 / 200 : 15 + Math.log(f / 1000) * 27 / Math.log(6.4);
const mel2hz = m => m < 15 ? m * 200 / 3 : 1000 * Math.exp((m - 15) * Math.log(6.4) / 27);
const bank = (() => {
  const e = [...Array(MEL + 2)].map((_, i) => mel2hz(hz2mel(SR / 2) * i / (MEL + 1)));
  return [...Array(MEL)].map((_, m) => { const w = []; for (let k = 0; k <= N / 2; k++) { const f = k * SR / N, v = Math.min((f - e[m]) / (e[m + 1] - e[m]), (e[m + 2] - f) / (e[m + 2] - e[m + 1])); if (v > 0) w.push([k, v * 2 / (e[m + 2] - e[m])]); } return w; });
})();
const hann = Float64Array.from({ length: WIN }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / (WIN - 1)));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let L = 2; L <= N; L <<= 1) for (let k = 0; k < L / 2; k++) { const a = -2 * Math.PI * k / L, c = Math.cos(a), s = Math.sin(a);
    for (let i = k; i < N; i += L) { const j = i + L / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
}
function features(x) {
  const T = Math.floor(x.length / HOP) + 1, out = new Float32Array(MEL * T), off = (N - WIN) / 2;
  const at = i => i < 0 || i >= x.length ? 0 : x[i] - (i ? .97 * x[i - 1] : 0);
  for (let t = 0; t < T; t++) {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < WIN; i++) re[off + i] = at(t * HOP - N / 2 + off + i) * hann[i];
    fft(re, im);
    bank.forEach((w, m) => { let s = 0; for (const [k, v] of w) s += v * (re[k] * re[k] + im[k] * im[k]); out[m * T + t] = Math.log(s + 2 ** -24); });
  }
  for (let m = 0; m < MEL; m++) { const r = out.subarray(m * T, m * T + T); let a = 0, d = 0; for (const v of r) a += v; a /= T; for (const v of r) d += (v - a) ** 2; d = Math.sqrt(d / (T - 1)) + 1e-5; for (let t = 0; t < T; t++) r[t] = (r[t] - a) / d; }
  return { data: out, T };
}
function resample(x, from) { // 평균을 내며 16kHz로 줄인다
  if (from === SR) return x; const k = from / SR, n = Math.floor(x.length / k), y = new Float32Array(n);
  if (k < 1) { for (let i = 0; i < n; i++) { const a = i * k, j = Math.floor(a); y[i] = x[j] + ((x[j + 1] ?? x[j]) - x[j]) * (a - j); } return y; }
  for (let i = 0; i < n; i++) { const a = i * k, b = Math.min(x.length, a + k); let s = 0, c = 0; for (let j = Math.floor(a); j < b; j++) { s += x[j]; c++; } y[i] = s / c; } return y;
}

/* 문장이 소리와 얼마나 맞는지 (CTC). 0에 가까울수록 잘 맞는다 */
let vocab, ids;
function setVocab(v) { vocab = v; ids = new Map(v.map((s, i) => [s, i])); }
const clean = s => s.toLowerCase().replace(/[^a-z' ]/g, '').trim();
function pieces(text) { // 가능한 토막 나누기 중 짧은 것들
  const s = '▁' + clean(text).replace(/ +/g, '▁'), memo = {};
  const go = i => { if (i === s.length) return [[]]; if (memo[i]) return memo[i]; let r = [];
    for (let j = Math.min(s.length, i + 12); j > i; j--) { const id = ids.get(s.slice(i, j)); if (id !== undefined && id) for (const t of go(j)) r.push([id, ...t]); }
    return memo[i] = r.sort((a, b) => a.length - b.length).slice(0, 10); };
  return go(0);
}
const add = (a, b) => a === -Infinity ? b : b === -Infinity ? a : Math.max(a, b) + Math.log1p(Math.exp(-Math.abs(a - b)));
function ctc(lp, T, y) {
  const S = 2 * y.length + 1, lab = i => i & 1 ? y[i >> 1] : BLANK; let p = new Float64Array(S).fill(-Infinity); p[0] = lp[BLANK]; p[1] = lp[y[0]];
  for (let t = 1; t < T; t++) { const c = new Float64Array(S); for (let i = 0; i < S; i++) { let v = p[i]; if (i) v = add(v, p[i - 1]); if (i > 1 && i & 1 && lab(i) !== lab(i - 2)) v = add(v, p[i - 2]); c[i] = v + lp[t * 1025 + lab(i)]; } p = c; }
  return add(p[S - 1], p[S - 2]);
}
function greedy(lp, T) { let s = 0, last = -1, out = ''; for (let t = 0; t < T; t++) { let b = 0; for (let i = 1; i < 1025; i++) if (lp[t * 1025 + i] > lp[t * 1025 + b]) b = i; s += lp[t * 1025 + b]; if (b !== last && b !== BLANK) out += vocab[b]; last = b; } return { s, text: out.replace(/▁/g, ' ').trim() }; }
/* 한국 아이가 흔히 바꿔 내는 소리도 인정한다: th→s/d, f→p, v→b, z→j, r→l */
const korean = l => { const s = clean(l); return [...new Set([s, s.replace(/th(?=[eia]\w*\b)/g, 'd').replace(/th/g, 's'), s.replace(/th/g, 's').replace(/f/g, 'p').replace(/v/g, 'b').replace(/zz?/g, 'j').replace(/\br/g, 'l')])]; };
/* parts: 같은 녹음을 원래 높이와 낮춘 높이로 인식한 결과. 문장마다 가장 잘 맞는 쪽을 쓴다 */
function rate(parts, lines) {
  const g = parts.map(([lp, T]) => greedy(lp, T));
  const scores = lines.map(l => Math.max(...korean(l).flatMap((v, k) => parts.map(([lp, T], j) => (Math.max(...pieces(v).map(y => ctc(lp, T, y))) - g[j].s) / v.replace(/ /g, '').length - (k ? .3 : 0)))));
  const m = parts.map(([, T], j) => g[j].s / T), b = m.indexOf(Math.max(...m)); return { text: g[b].text, scores };
}
/* 짧게 핵심만 말한 것도 인정한다: "At the zoo!" → "zoo" */
const short = l => { const s = clean(l); return s === "i'm the king" ? 'me' : s.replace(/ is the king$/, '').replace(/^(yes|no) .*/, '$1').replace(/ please$/, '').replace(/^because (they're|it's his|it's my|it's|she's|he's|i love) /, '').replace(/^(i'm|it's an|it's a|it's|it was|it|in the|in my|in|at the|at|on the|the|by|i went to the|i went to|i like|i love|i feel|i ate an|i ate|i|an|a) /, ''); };
/* 판정: 3 문장이 맞게 들림, 2 비슷하거나 확실하지 않음, 1 다른 말을 한 것이 분명함. 애매하면 아이 편을 든다 */
function verdict(full, brief, other) {
  const a = Math.max(...full), want = Math.max(a, ...brief), no = Math.max(-Infinity, ...other);
  return a > -1.8 && a >= no - .5 ? 3 : no > -.8 && no > want + .8 ? 1 : 2;
}
function decide(parts, want, other) {
  const has = d => want.some(w => clean(w).includes(clean(d)) || clean(d).includes(short(w)));
  const no = [...other, ...DECOYS.filter(d => !has(d))], br = want.map(short), r = rate(parts, [...want, ...br, ...no]), n = want.length;
  return { text: r.text, level: verdict(r.scores.slice(0, n), r.scores.slice(n, 2 * n), r.scores.slice(2 * n)) };
}
/* 꼬리 질문 고르기: 갈래마다 가장 잘 맞는 말을 견준다. 또렷하지 않거나 둘이 비슷하면 -1 */
function fork(parts, forks) {
  const flat = forks.flatMap((on, i) => on.map(l => [l, i])); if (!flat.length) return -1;
  const r = rate(parts, flat.map(f => f[0])), best = forks.map((_, i) => Math.max(-Infinity, ...r.scores.filter((_, k) => flat[k][1] === i)));
  const top = best.indexOf(Math.max(...best)), next = Math.max(-Infinity, ...best.filter((_, i) => i !== top));
  return best[top] > -1.3 && best[top] - next > .4 ? top : -1;
}
const DECOYS = ['Banana', 'Hello', 'I like it', 'Blue car', 'Open the door', 'Mommy', 'One two three', 'Good morning', 'What is it', 'Come here'];
const PITCH = [1, 1.22];

/* 작업자: 게임에서 {pcm, rate, want, other}를 받고 {level, text}를 돌려준다 */
const inWorker = typeof WorkerGlobalScope !== 'undefined';
if (inWorker) {
  const FILES = [['ort-wasm.wasm', 11210254], ['model-1.bin', 23209927], ['model-2.bin', 23209927]], ALL = FILES.reduce((s, f) => s + f[1], 0);
  let got = 0, store = null;
  async function load(name) { // 처음 한 번만 내려받고 기기에 보관한다
    const hit = await store?.match(name).catch(() => null);
    const r = hit || await fetch(name); if (!r.ok) throw Error(name + ' ' + r.status);
    const chunks = [], rd = r.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; postMessage({ progress: Math.min(1, got / ALL) }); }
    const buf = new Uint8Array(await new Blob(chunks).arrayBuffer());
    if (!hit) await store?.put(name, new Response(buf)).catch(() => {});
    return buf;
  }
  const ready = (async () => {
    try { store = await caches.open('robot-voice-1'); } catch {}
    const ort = await import('./ort.wasm.bundle.min.mjs');
    const [wasm, m1, m2] = await Promise.all(FILES.map(f => load(f[0])));
    setVocab(await (await fetch('tokens.json')).json());
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm;
    const model = new Uint8Array(m1.length + m2.length); model.set(m1); model.set(m2, m1.length);
    const ses = await ort.InferenceSession.create(model, { executionProviders: ['wasm'] });
    postMessage({ ready: true });
    return async ({ pcm, rate: from, want, other, forks }) => {
      const x = resample(pcm, from), pad = new Float32Array(x.length + 6400); pad.set(x, 3200); const parts = [];
      for (const p of PITCH) { const F = features(resample(pad, SR / p));
        const r = await ses.run({ audio_signal: new ort.Tensor('float32', F.data, [1, MEL, F.T]), length: new ort.Tensor('int64', BigInt64Array.of(BigInt(F.T)), [1]) });
        parts.push([r.logprobs.data, r.logprobs.dims[1]]); }
      return { ...decide(parts, want, other), branch: forks ? fork(parts, forks) : -1 };
    };
  })();
  ready.catch(e => postMessage({ failed: String(e) }));
  onmessage = async e => { try { postMessage({ id: e.data.id, ...await (await ready)(e.data) }); } catch (x) { postMessage({ id: e.data.id, level: 0, text: '', error: String(x) }); } };
}
