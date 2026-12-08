// 그림 미리 불러오기: 다 불러오거나(실패 포함) 제한 시간이 지나면 끝난다.
export function loadImages(names, { make = () => new Image(), url = n => `assets/img/${n}.webp`, cache = {}, timeout = 6000 } = {}) {
  const jobs = names.map(n => {
    if (cache[n]) return cache[n].ready;
    const im = make();
    const ready = new Promise(ok => { im.onload = ok; im.onerror = ok; });
    im.src = url(n);
    cache[n] = { im, ready };
    return ready;
  });
  return Promise.race([Promise.all(jobs), new Promise(ok => setTimeout(ok, timeout))])
    .then(() => Object.fromEntries(names.map(n => [n, cache[n].im])));
}
