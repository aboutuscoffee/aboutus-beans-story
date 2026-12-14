// 公開内容が新しくなっていたら、キャッシュを消して自動で読み込み直す。
// 言語などの設定(localStorage)は消さない。同じ版への読み込み直しは1回だけ（繰り返し防止）
async function checkForUpdate() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { id } = await res.json();
    if (!id || id === __BUILD_ID__ || sessionStorage.getItem('updated-to') === id) return;
    sessionStorage.setItem('updated-to', id);
    if ('caches' in window) await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
    const { pathname, hash } = window.location;
    const params = new URLSearchParams(window.location.search);
    params.set('v', id);
    window.location.replace(`${pathname}?${params}${hash}`);
  } catch {
    // オフラインなどで確認できないときは、そのまま表示を続ける
  }
}

export function startAutoUpdate() {
  if (import.meta.env.DEV) return;
  checkForUpdate();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate();
  });
}
