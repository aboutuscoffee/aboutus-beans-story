// 古い画面が端末に残らないようにする。
// ・開いたとき／画面に戻ったとき：公開中の番号(version.json)と違えば、新しい版に切り替える
// ・リロードしたとき：端末に残っている入り口のページも取り直す（キャッシュクリア）
// 言語や店舗の設定は消さない。同じ住所(github.io)の他のアプリの保存データにも触らない。
const KEY = 'updated-to';
const RETRY_MS = 60 * 1000; // 切り替えても古いままだったとき、次に試すまでの間隔（繰り返し防止）

// 入り口のページを、端末のキャッシュを使わずに取り直して置きかえる
const refreshEntry = () => fetch(import.meta.env.BASE_URL, { cache: 'reload' }).catch(() => {});

// キャッシュを使わずに開き直す（いま見ているページはそのまま）
export async function reloadFresh() {
  await Promise.race([refreshEntry(), new Promise((r) => setTimeout(r, 4000))]);
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  params.set('v', Date.now());
  window.location.replace(`${pathname}?${params}${hash}`);
}

async function checkForUpdate() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const { id } = await res.json();
    if (!id || id === __BUILD_ID__) return;
    const [lastId, lastAt] = (sessionStorage.getItem(KEY) ?? '').split('|');
    if (lastId === id && Date.now() - Number(lastAt) < RETRY_MS) return;
    sessionStorage.setItem(KEY, `${id}|${Date.now()}`);
    await reloadFresh();
  } catch {
    // オフラインなどで確認できないときは、そのまま表示を続ける
  }
}

export function startAutoUpdate() {
  if (import.meta.env.DEV) return;
  if (performance.getEntriesByType?.('navigation')[0]?.type === 'reload') refreshEntry();
  checkForUpdate();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate();
  });
  // 「戻る」で前の画面がそのまま復元されたとき
  window.addEventListener('pageshow', (e) => { if (e.persisted) checkForUpdate(); });
}
