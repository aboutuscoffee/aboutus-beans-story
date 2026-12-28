import { useEffect, useState } from 'react';
import { imageInfo, isCardShape } from '../lib/beanImages';

// 数値がまだ無い豆だけで使う予備: シールカード画像のレーダーチャート部分を切り出して見せる。
// カード画像には「カードだけの縦長」と「左右に余白のある正方形」があり、チャートの位置と大きさが違う
const TALL = { backgroundSize: '204% auto', backgroundPosition: '70.6% 78.9%' };
const SQUARE = { backgroundSize: '283% auto', backgroundPosition: '61.5% 78.9%' };

export default function ChartCrop({ url }) {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setInfo(null);
    imageInfo(url).then((r) => { if (!cancelled) setInfo(r); });
    return () => { cancelled = true; };
  }, [url]);

  return (
    <div
      role="img"
      aria-label="フレーバーのレーダーチャート"
      className="w-full"
      style={{
        aspectRatio: '1.217 / 1',
        backgroundImage: info ? `url(${url})` : undefined,
        backgroundRepeat: 'no-repeat',
        ...(isCardShape(info) ? TALL : SQUARE),
      }}
    />
  );
}
