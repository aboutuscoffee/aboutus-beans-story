// 豆ごとに写真を指定したい場合のオーバーライド（今は指定なし）。縦長の写真は切れて見えるので指定しない
export const CURATED_IMAGES = {};

// ヒーローに実写写真を指定している豆は写真を全面表示、それ以外（シールカード1枚の豆）は水彩のヒーローにする
export function heroIsPhoto(bean) {
  return Boolean(CURATED_IMAGES[bean.id]?.hero);
}

export function heroImageFor(bean) {
  return CURATED_IMAGES[bean.id]?.hero ?? cardThumbFor(bean);
}

// 内部管理アプリの「カード写真」2枚（#1=表、#2=レーダーチャート入りシールカード）。無ければ image_urls で代用
export function cardImagesFor(bean) {
  if (bean.card_image_url) {
    try {
      const arr = JSON.parse(bean.card_image_url);
      if (Array.isArray(arr) && arr.some(Boolean)) return arr;
    } catch {
      return [bean.card_image_url];
    }
  }
  return bean.image_urls ?? [];
}

// 豆カードのサムネイル。内部管理アプリの一覧と同じく、カード写真#1を使う
export function cardThumbFor(bean) {
  return cardImagesFor(bean)[0] || null;
}
