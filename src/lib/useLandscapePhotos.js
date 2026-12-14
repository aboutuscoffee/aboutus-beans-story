import { useEffect, useState } from 'react';

const isPortrait = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalHeight > img.naturalWidth);
    img.onerror = () => resolve(true);
    img.src = url;
  });

// 縦長の写真は使わない（切れて見えるため）。横長と正方形だけを、元の順番のまま返す
export function useLandscapePhotos(urls) {
  const key = urls.join('|');
  const [result, setResult] = useState({ key: '', list: [] });
  useEffect(() => {
    let cancelled = false;
    Promise.all(urls.map(isPortrait)).then((flags) => {
      if (!cancelled) setResult({ key, list: urls.filter((_, i) => !flags[i]) });
    });
    return () => { cancelled = true; };
  }, [key]);
  return result.key === key ? result.list : [];
}
