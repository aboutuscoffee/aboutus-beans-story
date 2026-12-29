import { useEffect, useState } from 'react';
import { withMinDelay } from './dropRipple';

const STALE_MS = 10 * 60 * 1000;

// 豆の一覧を読み込む。失敗していたら画面に戻ったとき・電波が戻ったときに自動で読み直し、
// 開きっぱなしのときも10分以上たっていれば最新の豆にする
export function useBeans(fetcher) {
  const [beans, setBeans] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let busy = false;
    let loadedAt = 0;

    const load = (first) => {
      if (busy) return;
      busy = true;
      (first ? withMinDelay(fetcher()) : fetcher())
        .then((list) => {
          if (cancelled) return;
          loadedAt = Date.now();
          setBeans(list);
          setError(false);
        })
        .catch(() => { if (!cancelled && !loadedAt) setError(true); }) // 前に読めた豆があれば、そのまま出しておく
        .finally(() => { busy = false; });
    };
    const refresh = () => {
      if (document.visibilityState === 'visible' && Date.now() - loadedAt > STALE_MS) load(false);
    };

    load(true);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [fetcher]);

  return { beans, error };
}
