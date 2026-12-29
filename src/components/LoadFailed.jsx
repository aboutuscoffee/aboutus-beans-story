import { useLang } from '../lib/lang';
import { reloadFresh } from '../lib/autoUpdate';

// 豆を読み込めなかったときの案内。押すとキャッシュを使わずに開き直す
export default function LoadFailed() {
  const { tr } = useLang();
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-16 text-center text-sm" style={{ color: '#5a5248' }}>
      <p>{tr('豆を読み込めませんでした。', 'The coffees could not be loaded.')}</p>
      <button type="button" onClick={reloadFresh} className="px-5 py-2 text-[12px] tracking-[0.1em]" style={{ border: '1px solid #1A181A', color: '#1A181A' }}>
        {tr('最新の状態に読み込み直す', 'Reload the latest version')}
      </button>
    </div>
  );
}
