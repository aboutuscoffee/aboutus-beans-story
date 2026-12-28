import { CHART_DATA } from './chartData';

// レーダーチャートの6項目（上から時計回り）
export const CHART_AXES = [
  { key: 'score_flavor', en: 'Flavor', ja: 'フレーバー' },
  { key: 'score_aroma', en: 'Aroma', ja: 'アロマ' },
  { key: 'score_mouthfeel', en: 'Mouthfeel', ja: '口当たり' },
  { key: 'score_sweetness', en: 'Sweetness', ja: '甘さ' },
  { key: 'score_acidity', en: 'Acidity', ja: '酸味' },
  { key: 'score_aftertaste', en: 'Aftertaste', ja: '後味' },
];
export const CHART_MAX = 5;

// 描くための数値。プロファイルアプリの入力を優先し、無ければカードから読み取った値を使う。どちらも無ければ null
export function chartValues(bean) {
  const db = CHART_AXES.map((a) => bean?.[a.key]);
  if (db.every((v) => v != null)) return db.map(Number);
  return CHART_DATA[bean?.id]?.values ?? null;
}

export const chartColorHex = (bean) => CHART_DATA[bean?.id]?.color ?? null;
