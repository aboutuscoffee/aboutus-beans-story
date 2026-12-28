import { stripWiki } from './wikitext';

// DBの本文は固定幅テキストエリアからの流し込みで、文中に強制改行(\n)が入っている
// （段落区切りではなく単なる折り返し）ため、地の文として読ませる時は詰めて1段落にする。
// ただし \n\n（空行）は書き手が意図した本当の段落区切りなので、繋げず区切りとして残す。
export function flowText(text) {
  if (!text) return '';
  return stripWiki(text).replace(/\n{2,}/g, '　').replace(/\n/g, '');
}

// 味の名前の前に付く飾り言葉（「微かに漂うアイリス」→「アイリス」）
const TAG_PREFIX = /^(?:そして|また|奥に|仕上げに|(?:微か|かすか|ほのか)[なに](?:漂う)?|クラシックな)+/;
// 味の名前の後ろに続く説明（「チェリーのような…」「オレンジを思わせる…」「ピーチが重なり…」など）
const TAG_SUFFIX = /(?:のような|を|が|の(?!花)|な(?:風味|ニュアンス|香り)|に加え).*$/;
const TAG_SPELLING = { はちみつ: 'ハチミツ', 蜂蜜: 'ハチミツ', ダージリンティ: 'ダージリンティー' };

function toTags(phrase) {
  const tags = phrase
    .split(/[、,と]|や(?!か)/) // 「鮮やか」「爽やか」の「や」では切らない
    .map((s) => s.trim().replace(TAG_PREFIX, '').replace(TAG_SUFFIX, '').replace(/に$/, '').trim())
    .filter((s) => s && s.length <= 14 && !/で|現れ|全体|複雑|風味|ニュアンス|果実感|甘さ|深み/.test(s))
    .map((s) => TAG_SPELLING[s] ?? s);
  return [...new Set(tags)];
}

// taste_ja の「フレーバーでは、〜を感じていただけると思います」から、味の名前だけを取り出してタグにする
export function extractFlavorTags(tasteText) {
  if (!tasteText) return [];
  const sentences = flowText(tasteText).split(/[。！]/);
  const line = sentences.find((s) => s.includes('フレーバー')) ?? sentences[0];
  const until = (s) => s.split(/を(?:感じ|お楽しみ|楽し)/)[0];
  const after = line.match(/フレーバー(?:では|は|で)、?(.+)$/);
  if (after) return toTags(until(after[1]));
  const before = line.match(/^(.+)のようなフレーバー/); // 「緑茶や…のようなフレーバーも感じます」
  if (before) return toTags(before[1].split(/感じ(?:られ)?、/).pop());
  return line.includes('を感じ') ? toTags(until(line)) : [];
}

// 標高の表記ゆれ（「1700」「2450+」「1,800〜2,000m」）を揃え、単位 m が無ければ付ける
export function formatAltitude(value) {
  if (!value) return '';
  const v = String(value).trim();
  if (/m/i.test(v)) return v;
  return /\+$/.test(v) ? `${v.slice(0, -1)}m+` : `${v}m`;
}

// taste_en の「The flavor You'll find A, B, and C.」の行からフレーバー語を取り出す
// 「In the flavour, look for the bright character of …」のような説明文から拾う味の名前（長い名前を先に）
const EN_TASTES = /coffee blossom|orange blossom|white flowers?|elderflower|jasmine|chamomile|iris|rose|red currant|black currant|cassis|cranberry|strawberry|raspberry|blueberry|cherry|plum|berry|currant|yellow peach|white peach|peach|apricot|nectarine|stone fruit|tropical|mango|pineapple|lemon tea|lemon|mandarin|orange|grapefruit|apple|pear|melon|grape|Darjeeling|Ceylon tea|Assam tea|black tea|green tea|honey|brown sugar|caramel|vanilla|chocolate|cocoa|almond|hazelnut/gi;

// taste_en の「The flavor you'll find A, B, and C.」の1文だけから、味の名前を取り出す
export function extractFlavorTagsEn(tasteText) {
  const line = (tasteText || '').replace(/\s+/g, ' ').match(/\bflavou?rs?\b([^.]*)/i)?.[1];
  if (!line) return [];
  if (/look for/i.test(line)) {
    const found = (line.match(EN_TASTES) ?? []).map((s) => (s === 'Darjeeling' ? 'Darjeeling tea' : s));
    return [...new Set(found)];
  }
  const tags = line
    .replace(/^[\s:,]*(?:(?:you(?:['’]ll| will) (?:find|enjoy|notice)|notes|is|are|brings|of)[\s:,]+)*/i, '')
    .split(/\s*,\s*(?:and\s+)?|\s+and\s+|\s+with\s+/)
    .map((s) => s
      .replace(/^(?:supported by|slightly|(?:an? )?(?:subtle )?hints? of|notes of)\s+/i, '')
      .replace(/^(?:an? )?hints? of\s+/i, '')
      .replace(/^floral notes$/i, 'floral')
      .replace(/grape fruit/i, 'grapefruit')
      .trim())
    .filter((s) => s && s.split(' ').length <= 3 && !/character|sweetness|\b(?:a|the)\b/i.test(s));
  return [...new Set(tags)];
}
