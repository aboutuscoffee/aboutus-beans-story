// 豆カードの裏面に書かれているフレーバー（カード画像から書き写したもの。順番もカードのまま）。
// 「英語:日本語」を並べる。明らかな綴り違いだけ直してある（casiss→cassis、らいむ→ライム など）。
// ここに無い豆は taste_ja / taste_en の文章から取り出す（text.js）。
const CARD_NOTES = {
  1756900001007: 'jasmine:ジャスミン, coffee blossom:コーヒーブロッサム, lemon:レモン, cherry:チェリー, black tea:紅茶, honey:ハチミツ, smooth mouth feel:スムース', // Danche
  1797224147331: 'coffee blossom:コーヒーブロッサム, lemon:レモン, cherry:チェリー, black tea:紅茶, brown sugar:ブラウンシュガー, honey:ハチミツ, smooth mouth feel:スムース', // Chelbessa
  1790045507009: 'muscat:マスカット, white peach:白桃, slightly floral:微かにフローラル, apricot:アプリコット, yogurt:ヨーグルト, honey:ハチミツ, sweet after:スイートアフター', // Nigussie Natural 2026
  1796057356987: 'hint of orange:微かにオレンジ, apple:りんご, almond:アーモンド, darjeeling tea:ダージリンティ, brown sugar:ブラウンシュガー, smooth mouth feel:スムース', // Finca Las Flores
  1792664720320: 'rose:ローズ, rose wine:ロゼワイン, mikan:みかん, cherry:チェリー, cranberry:クランベリー, honey:ハチミツ, hint of vanilla:微かにバニラ, round mouth feel:ラウンド', // Flying Pumas Jaguar
  1756900001005: 'red currant:レッドカラント, cassis:カシス, plum:プラム, black tea:ブラックティ, hint of tomato:微かにトマト, brown sugar:ブラウンシュガー, smooth mouth feel:ラウンド', // Thunguri
  11: 'floral:フローラル, red grape:赤ぶどう, aromatic:アロマティック, kyoho grape:巨峰, honey:ハチミツ, smooth:スムース, long finish:ロングフィニッシュ', // Alo Village Yabai
  1795659757259: 'hint of iris:微かにアイリス, plum:プラム, berry:ベリー, currant:カラント, honey:ハチミツ, nuts:ナッツ, smooth mouth feel:スムース', // Sol Naciente Los Eucaliptos
  1795659757025: 'orange:オレンジ, darjeeling tea:ダージリンティ, hint of floral:微かにフローラル, stone fruit:ストーンフルーツ, brown sugar:ブラウンシュガー, nuts:ナッツ, smooth mouth feel:スムース', // Imperio Rojo El Higueronal
  1792538804334: 'red currant:レッドカラント, plum:プラム, loquat:ビワ, hint of tropical:微かにトロピカル, almond:アーモンド, brown sugar:ブラウンシュガー, syrupy:シロップのよう', // El Origen
  1795940804155: 'cranberry:クランベリー, cherry:チェリー, ceylon tea:セイロンティ, honey:ハチミツ, hazelnuts:ヘーゼルナッツ, round mouth feel:ラウンド', // Mil Cumbres
  1797211514535: 'strawberry:ストロベリー, cranberry:クランベリー, yellow peach:イエローピーチ, hint of tropical:微かにトロピカル, honey:ハチミツ, soft chocolate:チョコレート, round mouth feel:ラウンド', // Gogogu
  1796028278253: 'jasmine:ジャスミン, elderflower:エルダーフラワー, orange:オレンジ, lemon tea:レモンティ, cherry:チェリー, honey:ハチミツ, smooth mouth feel:スムース', // Strasilova Estate
  1792664720659: 'white flower:白い花, ramune soda:ラムネ, mikan:みかん, cherry:チェリー, honey:ハチミツ, hint of vanilla:微かにバニラ, round mouth feel:ラウンド', // Flying Pumas Hummingbird
  1792538804336: 'red currant:レッドカラント, hint of cassis:微かにカシス, plum:プラム, black tea:ブラックティ, orange:オレンジ, brown sugar:ブラウンシュガー, smooth mouth feel:ラウンド', // Kagunyu AA
  1784704071728: 'mandarin orange:マンダリンオレンジ, red currant:レッドカラント, brown spice:ブラウンスパイス, darjeeling tea:ダージリンティ, brown sugar:ブラウンシュガー, juicy:ジューシー, smooth mouth feel:スムース', // La Maravilla Parainema
  1790043794526: 'floral:フローラル, melon:メロン, watermelon:スイカ, orange:オレンジ, honey:ハチミツ, brown sugar:ブラウンシュガー, smooth:スムース', // finca Milan
  15: 'jasmine:ジャスミン, hint of orange blossom:オレンジブロッサム, orange:オレンジ, nectarine:ネクタリン, honey:ハチミツ, brown spice:ブラウンスパイス, round mouth feel:ラウンド', // ALO Village White Honey
  14: 'jasmine:ジャスミン, slightly camomile:微かにカモミール, green tea:緑茶, white grapefruit:白いグレープフルーツ, stone fruit:ストーンフルーツ, almond:アーモンド, brown sugar:ブラウンシュガー, smooth mouth feel:スムース', // El Pinal
  1784878971543: 'camomile:カモミール, jasmine:ジャスミン, bergamot:ベルガモット, cherry:チェリー, stone fruit:ストーンフルーツ, honey:ハチミツ, smooth mouth feel:スムース, bright:明るい', // Gesha Village SURMA Honey
  1784704071727: 'guava:グアバ, apple cider:アップルサイダー, lime:ライム, plum:プラム, brown sugar:ブラウンシュガー, smooth mouth feel:スムース', // Marquesa Sidra CM
  1756900001006: 'jasmine:ジャスミン, white flower:ホワイトフラワー, lemon:レモン, cherry:チェリー, honey:ハチミツ, smooth mouth feel:スムース', // El Pergamino
  18: 'red currant:レッドカラント, plum:プラム, hint of cassis:微かにカシス, assam tea:アッサムティ, citrus:シトラス, brown sugar:ブラウンシュガー, round mouth feel:ラウンド', // Kii AB Washed
  1792538804340: 'raspberry candy:ラズベリーキャンディ, classical pinot noir:クラシック ピノ・ノワール, strawberry:ストロベリー, honey:ハチミツ, round:ラウンド, super long after:スーパーロングアフター', // Campo Hermoso "Raspberry"
  8: 'jasmine:ジャスミン, hint of camomile:微かにカモミール, cherry:チェリー, apple:りんご, honey:ハチミツ, vanilla:バニラ, smooth mouth feel:スムース, clean:クリーン', // Don Eduardo illumination
  16: 'cranberry:クランベリー, cherry:チェリー, hint of cassis:微かにカシス, honey:ハチミツ, smooth:スムース, sweet finish:甘い余韻', // Simbi CWS
  1792538804342: 'jasmine tea:ジャスミンティ, white grape:白ぶどう, cider:サイダー, citrus:シトラス, stone fruit:ストーンフルーツ, honey:ハチミツ, round mouth feel:ラウンド', // Campo Hermoso "Sidra Washed"
  2: 'lemon:レモン, yellow peach:黄桃, slightly floral:微かにフローラル, brown sugar:ブラウンシュガー, vanilla:バニラ, smooth:スムース', // Tamiru Tadesse Chilaka
  1785120605640: 'jasmine:ジャスミン, honeysuckle:ハニーサックル, bergamot:ベルガモット, stone fruit:ストーンフルーツ, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Lerida Estate
  1756900001001: 'floral:フローラル, plum:プラム, apple:りんご, slightly honey:微かにハチミツ, juicy:ジューシー, brown sugar:ブラウンシュガー, smooth:スムース', // Fortunato Arenas Anampa
  1792538804338: 'cider:サイダー, iris:アイリス, cherry:チェリー, apple:リンゴ, honey:ハチミツ, smooth mouth feel:スムース', // Campo Hermoso "Honey Bio Terma"
  20: 'fresh orange:オレンジ, floral:フローラル, cherry:チェリー, honey:ハチミツ, juicy:ジューシー, smooth mouth feel:スムース', // La Terraza
  25: 'violet:ヴィオラ, hint of rose:微かにローズ, pineapple:パイナップル, grape:ぶどう, plum:プラム, honey:ハチミツ, cacao nibs:カカオニブ, round mouth feel:ラウンド', // Don Eduardo Estate Symmetry
  24: 'guava:グアバ, star fruit:スターフルーツ, hint of watermelon:微かにスイカ, citrus:シトラス, cane sugar:ケーンシュガー, slightly honey:微かにハチミツ, round mouth feel:ラウンド', // Aroma Nativo Papayo
  9: 'tropical:トロピカル, ripe orange:完熟オレンジ, nectarine:ネクタリン, red currant:レッドカラント, honey:ハチミツ, chocolate:チョコレート, round mouth feel:ラウンド', // Los Nogales Pink Bourbon
  21: 'blueberry:ブルーベリー, dried strawberry:ドライいちご, cherry:チェリー, citrus:シトラス, honey:ハチミツ, chocolate:チョコレート, smooth:スムース', // Dula Mazoria
  23: 'berry:ベリー, delaware:デラウェア, yellow peach:黄桃, cacao nibs:カカオニブ, honey:ハチミツ, smooth:スムース, long sweet:ロングスイート', // ALO Coffee Hadessa
  1788582358319: 'floral:フローラル, grapefruit:グレープフルーツ, stone fruit:ストーンフルーツ, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Finca Llavicocha
  10: 'tropical:トロピカル, cherry:チェリー, cantaloupe:カンタロープ, orange:オレンジ, honey:ハチミツ, round mouth feel:ラウンド', // Los Nogales Caturra
  13: 'hint of jasmine:ジャスミン, rose water:ローズウォーター, grapefruit:グレープフルーツ, yellow peach:黄桃, brown sugar:ブラウンシュガー, juicy:ジューシー, smooth mouth feel:スムース', // Bona JH Washed
  7: 'white flower:白い花, jasmine:ジャスミン, lemon:レモン, black tea:紅茶, stone fruit:ストーンフルーツ, honey:ハチミツ, smooth mouth feel:スムース, bright:明るい', // Gesha Village SURMA Natural
  19: 'lavender:ラベンダー, floral:フローラル, berry:ベリー, plum:プラム, orange:オレンジ, honey:ハチミツ, round mouth feel:ラウンド', // Los Nogales Orange Bourbon
  12: 'muscat:マスカット, white peach:白桃, slightly floral:微かにフローラル, apricot:アプリコット, yogurt:ヨーグルト, honey:ハチミツ, sweet after:スイートアフター', // Nigussei Gemeda Mude Natural 2026
  6: 'honeysuckle:ハニーサックル, hyuganatsu:日向夏, stone fruit:ストーンフルーツ, honey:ハチミツ, syrupy & round:シロップ&ラウンド, clean:クリーン, long sweet:ロングスイート', // San Isidro Labrador
  1782057214049: 'floral:フローラル, mango:マンゴー, yogurt:ヨーグルト, orange:オレンジ, peach:ピーチ, honey:ハチミツ, round mouth feel:ラウンド, long after:ロングアフター', // Marquesa Special Experimental
  1756900001004: 'jasmine:ジャスミン, elderflower:エルダーフラワー, ripe grapefruit:熟したグレープフルーツ, stone fruit:ストーンフルーツ, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Finca La Noria
  5: 'violet:ヴィオラ, floral:フローラル, sangria:サングリア, plum:プラム, blood orange:ブラッドオレンジ, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Flying Pumas White-Faced
  3: 'gardenia:ガーデニア, orange blossom:オレンジブロッサム, peach:ピーチ, grapefruit:グレープフルーツ, hint of cantaloupe:微かにカンタロープ, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Esmeralda Mario
  4: 'jasmine:ジャスミン, orange:オレンジ, apple:りんご, berry:ベリー, plum:プラム, honey:ハチミツ, smooth mouth feel:スムース, clean:クリーン', // Esmeralda Reina
  1788502404909: 'jasmine:ジャスミン, floral:フローラル, orange:オレンジ, yuzu:柚子, yellow peach:黄桃, brown spice:ブラウンスパイス, honey:ハチミツ, smooth:スムース', // Alo Village "Infinity"
  1792538804335: 'floral:フローラル, black tea:紅茶, orange:オレンジ, plum:プラム, brown sugar:ブラウンシュガー, round:ラウンド', // Finca Tres Cedros
  1787549045658: 'floral:フローラル, red grape:赤ぶどう, rose:ローズ, yellow peach:黄桃, honey:ハチミツ, smooth:スムース, long finish:ロングフィニッシュ', // Alo Village Cold River
  1756900001002: 'grapefruit:グレープフルーツ, assam tea:アッサムティ, pear:梨, stone fruit:ストーンフルーツ, brown sugar:ブラウンシュガー, smooth mouth feel:スムース', // Gicumbi Nova
  1787626773943: 'coffee blossom:コーヒーブロッサム, floral:フローラル, orange marmalade:オレンジマーマレード, peach:ピーチ, apple soda:アップルソーダ, honey:ハチミツ, smooth mouth feel:スムース', // Finca Alto Bambito
  22: 'cherry:チェリー, yellow peach:黄桃, berry:ベリー, slightly floral:微かにフローラル, round:ラウンド, sweet after:甘い余韻', // Wene Mariwo
  1782609010003: 'yellow peach:黄桃, grapefruit:グレープフルーツ, hint of berry:微かにベリー, slightly floral:微かにフローラル, brown sugar:ブラウンシュガー, vanilla:バニラ, smooth:スムース', // Nigussie Gemeda Washed
  1793940665082: 'perfume:パフューム, dried flower:ドライフラワー, plum:プラム, blood orange:ブラッドオレンジ, chocolate:チョコレート, honey:ハチミツ, smooth:スムース, long finish:ロングフィニッシュ', // Floral Symphony
  1792664719343: 'cherry:チェリー, pear:梨, tropical:トロピカル, slightly honey:ハチミツ, hazelnuts:ヘーゼルナッツ, round mouth feel:ラウンド', // Aborigen
  1792538804337: 'watermelon:スイカ, bubble gum:バブルガム, nectarine:ネクタリン, chocolate:チョコレート, honey:ハチミツ, smooth mouth feel:スムース', // Campo Hermoso "BH Amber Bloom"
  1792538804341: 'sangria:サングリア, pineapple:パイナップル, red apple:赤りんご, peach:ピーチ, honey:ハチミツ, smooth mouth feel:スムース', // Campo Hermoso "Honey Sangria"
  1792538804339: 'perfume:パフューム, violet:ヴィオラ, dried rose:ドライローズ, red grape:赤ぶどう, berry:ベリー, plum:プラム, honey:ハチミツ, smooth mouth feel:スムース', // Campo Hermoso "WH Mosto Lactic"
  1788502256910: 'red currant:レッドカラント, plum:プラム, pomelo:ポメロ, honey:ハチミツ, brown sugar:ブラウンシュガー, round mouth feel:ラウンド', // Alejandro Males
};

export function cardNotes(beanId, lang) {
  return CARD_NOTES[beanId]?.split(', ').map((note) => note.split(':')[lang === 'en' ? 0 : 1]) ?? null;
}
