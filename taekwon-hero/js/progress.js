// 별 저장과 스테이지 잠금 해제
export const STAGE_COUNT = 10;
export const PROGRESS_KEY = 'taekwon-hero-v1';

export function emptyProgress() {
  return { stars: Array(STAGE_COUNT).fill(false), bolts: Array(STAGE_COUNT).fill(0), seen: [] };
}

// 순서 상관없이 모든 스테이지를 고를 수 있음
export function isUnlocked(p, i) {
  return i >= 0 && i < STAGE_COUNT;
}

export function addStar(p, i) {
  const stars = p.stars.slice();
  stars[i] = true;
  return { ...p, stars };
}

export function recordBolts(p, i, n) {
  const bolts = p.bolts.slice();
  bolts[i] = Math.max(bolts[i] || 0, n);
  return { ...p, bolts };
}

// from-to(둘 다 포함) 스테이지를 다 깼는지. 안 주면 전체
export function allCleared(p, from = 0, to = STAGE_COUNT - 1) {
  return p.stars.slice(from, to + 1).every(Boolean);
}

// 스테이지 수가 달라져도 옛 기록을 그대로 이어받는다(예전 5개 기록 → 앞 5칸에 넣고 나머지는 빈칸)
export function loadProgress(storage) {
  const p = emptyProgress();
  try {
    const data = JSON.parse(storage.getItem(PROGRESS_KEY));
    if (Array.isArray(data?.stars)) p.stars = p.stars.map((_, i) => data.stars[i] === true);
    if (Array.isArray(data?.bolts)) p.bolts = p.bolts.map((_, i) => (Number.isInteger(data.bolts[i]) && data.bolts[i] >= 0 ? data.bolts[i] : 0));
    if (Array.isArray(data?.seen)) p.seen = data.seen.filter(k => typeof k === 'string');
  } catch {}
  return p;
}

export function saveProgress(storage, p) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify({ stars: p.stars, bolts: p.bolts, seen: p.seen || [] }));
    return true;
  } catch {
    return false;
  }
}
