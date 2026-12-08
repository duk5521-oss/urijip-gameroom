// 별 저장과 스테이지 잠금 해제
export const STAGE_COUNT = 5;
export const PROGRESS_KEY = 'taekwon-hero-v1';

export function emptyProgress() {
  return { stars: Array(STAGE_COUNT).fill(false), bolts: Array(STAGE_COUNT).fill(0) };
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

export function allCleared(p) {
  return p.stars.every(Boolean);
}

export function loadProgress(storage) {
  try {
    const data = JSON.parse(storage.getItem(PROGRESS_KEY));
    const s = data && data.stars;
    if (Array.isArray(s) && s.length === STAGE_COUNT && s.every(v => typeof v === 'boolean')) {
      const b = data.bolts;
      const bolts = Array.isArray(b) && b.length === STAGE_COUNT && b.every(v => Number.isInteger(v) && v >= 0) ? b.slice() : Array(STAGE_COUNT).fill(0);
      return { stars: s.slice(), bolts };
    }
  } catch {}
  return emptyProgress();
}

export function saveProgress(storage, p) {
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify({ stars: p.stars, bolts: p.bolts }));
    return true;
  } catch {
    return false;
  }
}
