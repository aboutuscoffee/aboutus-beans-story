// 動きを減らす設定かどうか
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// 読み込み演出をしっかり見せるため、最低でもこの時間は待つ
export const withMinDelay = (promise, ms = 2000) =>
  Promise.all([promise, new Promise((r) => setTimeout(r, ms))]).then(([v]) => v);
