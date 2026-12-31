// 그림 여러 장을 한꺼번에 불러온다. 하나가 끝없이 안 와도(404가 아니라 멈춤) 화면이 기다리다 갇히지 않게 한다.
// 포기는 "모두 합친 시간"이 아니라 "아무 그림도 새로 안 온 시간"으로 정한다. 느린 휴대폰 통신이라도 하나씩 오고 있으면 기다린다.
// 파츠·지역·생물이 같은 회선을 나눠 쓰므로, 어느 묶음에서든 하나 오면 모두의 시계를 다시 잰다.
const STALL = 6000;
let stall = STALL, beat = 0;
export function _setStall(ms = STALL) { stall = ms; }   // 테스트용

const AGAIN = [300, 1200];   // 받다가 끊기면(onerror) 이만큼(ms) 쉬었다 다시 받는다. 다 써도 안 되면 없는 그림으로 본다
const got = new Map(), coming = new Map();   // 주소 → 온 그림 / 오는 중인 약속(그림, 404면 null)
function load(src) {
  if (got.has(src)) return Promise.resolve(got.get(src));
  if (!coming.has(src)) {
    const p = new Promise(res => {
      const ask = n => {
        const img = new Image();
        // 오자마자 미리 풀기(decode)를 시작한다: 첫 프레임에 몰리지 않게. 풀기는 기다리지 않는다(헤드리스에서 안 끝나기도 함)
        img.onload = () => { if (img.decode) img.decode().catch(() => {}); got.set(src, img); res(img); };
        img.onerror = () => { if (n < AGAIN.length) setTimeout(ask, AGAIN[n], n + 1); else res(null); };
        img.src = src;
      };
      ask(0);
    }).then(img => { beat = performance.now(); if (coming.get(src) === p) coming.delete(src); return img; });
    coming.set(src, p);
  }
  return coming.get(src);
}

// each(주소, 그림): 그림이 올 때마다(포기한 뒤 늦게 와도) 부른다. 돌려주는 것:
//  - ready: 다 왔거나 더 안 기다리기로 하면 끝난다(모두 받았으면 true). 포기한 그림은 다음에 부르면 다시 받는다
//  - all: 늦은 것까지 모두 끝나면 끝난다(끝없이 안 오면 안 끝난다)
export function loadImages(srcs, each) {
  const left = new Set(srcs);
  beat = performance.now();
  const all = Promise.all([...left].map(async src => {
    const img = await load(src);
    left.delete(src);
    if (img && each) each(src, img);
    return !!img;
  })).then(a => a.every(Boolean));
  const ready = new Promise(res => {
    let timer = 0;
    const look = () => {
      const more = beat + stall - performance.now();
      if (more > 0) { timer = setTimeout(look, more); return; }
      for (const src of left) coming.delete(src);
      res(false);
    };
    look();
    all.then(whole => { clearTimeout(timer); res(whole); });
  });
  return { ready, all };
}
