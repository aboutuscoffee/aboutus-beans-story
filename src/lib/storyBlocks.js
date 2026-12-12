import { flowText } from './text';
import { tasteFor } from './curatedTaste';

// description_ja は「農園 → ロット → 味わい」の順で書かれていることが多いため、
// 「今回/このコーヒー」などロットの話に切り替わる文を境に前後を分ける。
const LOT_MARKER = /今回|このコーヒー|このロット|このお豆/;

function toSentences(text) {
  return (text.match(/[^。！？]+[。！？]?/g) ?? []).map((s) => s.trim()).filter(Boolean);
}

function toParagraphs(sentences) {
  if (sentences.length === 0) return [];
  const per = sentences.length <= 3 ? sentences.length : 2;
  const out = [];
  for (let i = 0; i < sentences.length; i += per) out.push(sentences.slice(i, i + per).join(''));
  return out;
}

// 用語解説(terms)の本文を段落に整える。「【フレーバーの特性】」のような内部向けの見出し記号は取り除く
export function termParagraphs(body) {
  return (body || '')
    .replace(/\[\[([^|\]]+)\|\w+:[\w-]+\]\]/g, '$1')
    .replace(/【[^】]*】\n?/g, '')
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, '').trim())
    .filter(Boolean);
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
  const sentences = toSentences(flowText(bean.description_ja || farm?.overview || ''));

  let farmSentences = sentences;
  let lotSentences = [];
  if (sentences.length > 1) {
    let split = sentences.findIndex((s, i) => i >= 1 && LOT_MARKER.test(s));
    if (split === -1) split = Math.ceil(sentences.length / 2);
    farmSentences = sentences.slice(0, split);
    lotSentences = sentences.slice(split);
  }

  const tasteSentences = toSentences(tasteFor(bean));

  return [
    { key: 'farm', eyebrow: 'THE FARM — 農園について', paragraphs: toParagraphs(farmSentences) },
    { key: 'lot', eyebrow: 'THE LOT — このロットについて', paragraphs: toParagraphs(lotSentences) },
    { key: 'taste', eyebrow: 'THE CUP — 味わい', paragraphs: toParagraphs(tasteSentences) },
  ].filter((b) => b.paragraphs.length > 0);
}
