import { authorGroups, groupsToParagraphs, toParagraphs } from './paragraphs';
import { tasteFor } from './curatedTaste';

// description_ja は「農園 → ロット → 味わい」の順で書かれていることが多いため、
// 「今回/このコーヒー」などロットの話に切り替わる文を境に前後を分ける。
// 文の途中に出てくるだけの「このコーヒーには…」などは境目にしない
const LOT_MARKER = /^.{0,25}(今回|このコーヒー|このロット|このお豆)/;

const TASTE_JOIN = 200; // 味わいは「アロマ」「酸味」など1項目ずつの短い文なので、入るだけまとめる
const FARM_MIN = 45; // 「農園について」が1〜2行だけにならないための最低文字数
const size = (groups) => groups.flat().join('').length;

// 農園の話とロットの話の境目をさがす。書き手の段落の頭を優先し、無ければ段落の途中の文で分ける
function splitFarmAndLot(groups) {
  const okAt = (farm, lot) => size(farm) >= FARM_MIN && size(lot) >= FARM_MIN;
  for (let i = 1; i < groups.length; i++) {
    const [farm, lot] = [groups.slice(0, i), groups.slice(i)];
    if (LOT_MARKER.test(groups[i][0]) && okAt(farm, lot)) return [farm, lot];
  }
  for (let i = 0; i < groups.length; i++) {
    for (let j = 1; j < groups[i].length; j++) {
      if (!LOT_MARKER.test(groups[i][j])) continue;
      const farm = [...groups.slice(0, i), groups[i].slice(0, j)];
      const lot = [groups[i].slice(j), ...groups.slice(i + 1)];
      if (okAt(farm, lot)) return [farm, lot];
    }
  }
  // 目印が無いときは、半分に近い段落の切れ目
  let best = null;
  for (let i = 1; i < groups.length; i++) {
    const [farm, lot] = [groups.slice(0, i), groups.slice(i)];
    const gap = Math.abs(size(farm) - size(lot));
    if (okAt(farm, lot) && (!best || gap < best.gap)) best = { gap, parts: [farm, lot] };
  }
  if (best) return best.parts;
  if (groups.length === 1 && groups[0].length > 1) {
    const half = Math.ceil(groups[0].length / 2);
    const [farm, lot] = [[groups[0].slice(0, half)], [groups[0].slice(half)]];
    if (okAt(farm, lot)) return [farm, lot];
  }
  return [groups, []];
}

// 用語解説(terms)の本文を段落に整える。「【フレーバーの特性】」のような内部向けの見出し記号は取り除く
export function termParagraphs(body) {
  return toParagraphs((body || '').replace(/【[^】]*】\n?/g, ''));
}

const LOT_MARKER_EN = /\b(this (lot|coffee|year|harvest)|the lot|the coffee)\b/i;

function toSentencesEn(text) {
  return (text || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
}

function toParagraphsEn(sentences) {
  if (sentences.length === 0) return [];
  const per = sentences.length <= 3 ? sentences.length : 2;
  const out = [];
  for (let i = 0; i < sentences.length; i += per) out.push(sentences.slice(i, i + per).join(' '));
  return out;
}

// 英語版: description_en / taste_en（豆プロファイルで入力済みのもの）から作る。無ければ null を返し、呼び出し側が日本語にフォールバックする
function buildStoryBlocksEn(bean) {
  if (!bean.description_en && !bean.taste_en) return null;
  const sentences = toSentencesEn(bean.description_en);
  let farmS = sentences;
  let lotS = [];
  if (sentences.length > 1) {
    let split = sentences.findIndex((s, i) => i >= 1 && LOT_MARKER_EN.test(s));
    if (split === -1) split = Math.ceil(sentences.length / 2);
    farmS = sentences.slice(0, split);
    lotS = sentences.slice(split);
  }
  const tasteS = (bean.taste_en || '').split('\n').map((s) => s.trim().replace(/^The (\w+) (?=You)/i, (_, k) => `${k[0].toUpperCase()}${k.slice(1)}: `)).filter(Boolean);
  return [
    { key: 'farm', eyebrow: 'THE FARM', paragraphs: toParagraphsEn(farmS) },
    { key: 'lot', eyebrow: 'THE LOT', paragraphs: toParagraphsEn(lotS) },
    { key: 'taste', eyebrow: 'THE CUP', paragraphs: tasteS.length ? [tasteS.join(' ')] : [] },
  ].filter((b) => b.paragraphs.length > 0);
}

export function buildStoryBlocks(bean, farm, lang = 'ja') {
  if (lang === 'en') {
    const en = buildStoryBlocksEn(bean);
    if (en && en.length) return en;
  }
  const [farmGroups, lotGroups] = splitFarmAndLot(authorGroups(bean.description_ja || farm?.overview || ''));

  return [
    { key: 'farm', eyebrow: 'THE FARM — 農園について', paragraphs: groupsToParagraphs(farmGroups) },
    { key: 'lot', eyebrow: 'THE LOT — このロットについて', paragraphs: groupsToParagraphs(lotGroups) },
    { key: 'taste', eyebrow: 'THE CUP — 味わい', paragraphs: groupsToParagraphs(authorGroups(tasteFor(bean)), TASTE_JOIN) },
  ].filter((b) => b.paragraphs.length > 0);
}
