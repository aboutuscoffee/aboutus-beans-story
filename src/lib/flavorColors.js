// フレーバーノートのタグの色。おろし表（aboutus-wholesale の src/lib/flavorColors.js）でお店が決めた色を元に、
// 漆喰の白のページになじむよう、少しくすませて使う（2026-12-29 ユーザーが選んだ案B）

// [背景, 文字]（おろし表の元の色）
const COLORS = {
  floral: ['#fbf3c8', '#8a6d0c'], // 薄い黄色
  citrus: ['#fde2c4', '#b55a0c'], // オレンジ
  berry: ['#fbdde5', '#b03a59'], // 赤〜ピンク
  wine: ['#dfcdec', '#5b2f7d'], // 紫
  stone: ['#fcdccb', '#b25634'], // ピーチ色
  fruit: ['#e4f0d4', '#4c7428'], // 黄緑
  tea: ['#d9ede4', '#2c6a53'], // 緑
  sweet: ['#f5e3c4', '#8a5516'], // 琥珀色
  choco: ['#e8dccf', '#6a4630'], // 茶色
  appleRed: ['#f3c3c1', '#a3161f'],
  deepRed: ['#e6b0b8', '#7a0f22'],
  aqua: ['#d2f0f3', '#1f7782'],
  lilac: ['#f3eaf8', '#8b67a8'],
  paleBlue: ['#e2e9fb', '#3b5ea8'],
  yellow: ['#fbe7a1', '#7f5c00'],
  deepYellow: ['#f5d35a', '#5f4300'],
  palePink: ['#fde8ef', '#b4577a'],
};
const OTHER = ['#e8e2d6', '#6b5a45']; // 口当たりや余韻（スムース・ラウンド・クリーンなど）と、どの系統にも当てはまらない味

// 上から順に、名前に含まれる言葉で判定する（個別に色が決まっている味ほど上に置く）
const RULES = [
  ['deepYellow', ['レモンティ', 'lemon tea']],
  ['tea', ['緑茶', 'ハーブ', 'ミント', 'ジャスミンティ', 'green tea', 'jasmine tea', 'herb', 'mint']],
  ['sweet', ['ブラックティ', '紅茶', 'アールグレイ', 'ダージリン', 'アッサム', 'セイロン', 'black tea', 'earl grey', 'darjeeling', 'assam', 'ceylon']],
  ['aqua', ['ラムネ', 'バブルガム', 'ramune', 'bubble gum']],
  ['paleBlue', ['アイリス', 'iris']],
  ['wine', ['ピノ', 'サングリア', 'レーズン', 'ヨーグルト', 'いちじく', '赤ぶどう', '巨峰', 'デラウェア', 'pinot', 'sangria', 'raisin', 'yogurt', 'yoghurt', 'fig', 'red grape', 'kyoho', 'delaware']],
  ['lilac', ['ローズ', 'ロゼ', 'パフューム', 'バラ', 'ビオラ', 'ヴィオラ', 'すみれ', 'ラベンダー', 'rose', 'violet', 'viola', 'lavender', 'perfume']],
  ['citrus', ['ブラッドオレンジ', 'blood orange']],
  ['floral', ['フローラル', '花', 'フラワー', 'ブロッサム', 'ジャスミン', 'カモミール', 'ガーデニア', 'ハニーサックル', 'ベルガモット', 'マスカット', 'ライチ', 'floral', 'flower', 'blossom', 'jasmine', 'camomile', 'chamomile', 'gardenia', 'honeysuckle', 'bergamot', 'muscat', 'lychee']],
  ['floral', ['レモン', 'ゆず', '柚子', 'グレープフルーツ', 'ポメロ', 'チェリー', 'lemon', 'yuzu', 'grapefruit', 'pomelo', 'cherry']],
  ['citrus', ['オレンジ', 'みかん', 'マンダリン', 'シトラス', 'ライム', '日向夏', 'びわ', 'ビワ', 'ジューシー', 'orange', 'mandarin', 'citrus', 'lime', 'loquat', 'mikan', 'hyuganatsu', 'juicy']],
  ['berry', ['レッドカラント', 'red currant']],
  ['deepRed', ['カシス', 'カラント', 'cassis', 'currant']],
  ['berry', ['ベリー', 'いちご', 'イチゴ', 'プラム', 'berry', 'berries', 'plum']],
  ['yellow', ['ハチミツ', 'はちみつ', 'パイナップル', 'ネクタリン', 'ストーンフルーツ', 'honey', 'pineapple', 'nectarine', 'stone fruit']],
  ['stone', ['ピーチ', '桃', 'アプリコット', 'トロピカル', 'マンゴー', 'グアバ', 'パッション', 'スターフルーツ', 'peach', 'apricot', 'tropical', 'mango', 'guava', 'passion', 'star fruit', 'starfruit']],
  ['fruit', ['アップルサイダー', 'アップルソーダ', '青りんご', '青リンゴ', 'apple cider', 'apple soda', 'green apple']],
  ['appleRed', ['りんご', 'リンゴ', 'アップル', 'apple']],
  ['fruit', ['メロン', 'スイカ', 'カンタロープ', 'ネクタロープ', '梨', 'キウイ', 'ぶどう', 'サイダー', 'melon', 'cantaloupe', 'pear', 'kiwi', 'grape', 'cider']],
  ['sweet', ['シュガー', 'キャラメル', 'バニラ', 'シロップ', 'キャンディ', 'sugar', 'caramel', 'vanilla', 'syrup', 'candy']],
  ['choco', ['チョコ', 'カカオ', 'ナッツ', 'アーモンド', 'スパイス', 'choco', 'cacao', 'cocoa', 'nut', 'almond', 'spice']],
  ['appleRed', ['トマト', 'tomato']],
  ['floral', ['明るい', 'bright']],
  ['palePink', ['スイートアフター', 'ロングスイート', '甘い', 'sweet']], // 余韻の甘さ
];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, k) => {
  const to = rgb(b);
  return `rgb(${rgb(a).map((n, i) => Math.round(n * (1 - k) + to[i] * k)).join(', ')})`;
};

export function flavorTagStyle(name) {
  const n = String(name).toLowerCase();
  const id = RULES.find(([, words]) => words.some((w) => n.includes(w)))?.[0];
  const [bg, text] = COLORS[id] ?? OTHER;
  return { background: mix(bg, '#ece8df', 0.38), color: mix(text, '#4a4038', 0.4) };
}
