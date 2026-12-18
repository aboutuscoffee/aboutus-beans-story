import { useEffect, useState } from 'react';

// ---- 画像の情報（大きさ・明るさ）を読み込んで覚えておく ----
const cache = new Map();

function meanLuminance(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 32, 32);
    const d = ctx.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4);
  } catch {
    return null; // 取得できないときは、明るさの調整をしない
  }
}

function load(url, cors) {
  return new Promise((resolve) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight, lum: cors ? meanLuminance(img) : null });
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export function imageInfo(url) {
  if (!cache.has(url)) cache.set(url, load(url, true).then((r) => r ?? load(url, false)));
  return cache.get(url);
}

// 豆カード（シール）の縦横比は約0.72。写真と見分けるのに使う
export const isCardShape = (info) => Boolean(info) && Math.abs(info.w / info.h - 0.721) < 0.012;

// ---- 写真ごとの「写したいものの高さ」（0=一番上〜1=一番下）。縦長を横長に切り取るときの中心 ----
// 自動では、カードやカップではなく何もない部分を選んでしまうことがあったため、1枚ずつ目で見て決めている。
// 載っていない縦長写真は、真ん中(0.5)で切り取る
const PHOTO_FOCUS = {
  '1792538804334-1794729815686.jpg': 0.47,
  '1792538804334-1797499621122.jpeg': 0.48,
  '1797224147331-1797569308554.jpg': 0.68,
  '1797224147331-1797569312681.jpg': 0.5,
  '1797224147331-1797569316904.jpg': 0.7,
  '1790045507009-1793967090756.jpeg': 0.48,
  '1790045507009-1793967216973.jpeg': 0.45,
  '1756900001005-1797569340801.jpg': 0.5,
  '1756900001005-1797569354058.jpg': 0.6,
  '1795659757259-1797224009273.jpg': 0.4,
  '1797211514535-1797569482430.jpg': 0.5,
  '1792538804335-1794729973417.jpg': 0.55,
  '1795659757025-1796951332454.jpg': 0.58,
  '1795659757025-1796951338493.jpg': 0.58,
  '1792538804336-1794716872158.jpg': 0.55,
};

// レーダーチャートの図が写り込んでいる写真（数値から描く図と重なるので、本文では使わない）
const CHART_OVERLAY_PHOTOS = new Set([
  '1792538804334-1797148821637.png',
  '1790045507009-1793967115349.jpeg',
  '1795659757025-1797148777178.png',
]);

const fileOf = (url) => url.split('/').pop().split('?')[0];

function cardUrls(bean) {
  if (!bean?.card_image_url) return [];
  try {
    const arr = JSON.parse(bean.card_image_url);
    return Array.isArray(arr) ? arr.filter(Boolean) : [];
  } catch {
    return [bean.card_image_url];
  }
}

// 「味わい」のレーダーチャートが入った豆カード（2枚目）。無ければ null
export async function resolveChart(bean) {
  const cards = cardUrls(bean);
  if (cards.length > 1) return cards[1];
  const u = bean?.image_urls?.[1];
  if (!u) return null;
  return isCardShape(await imageInfo(u)) ? u : null;
}

// 縦長の写真を、写したいものが入るように 3:2 に切り取る位置（object-position の縦%）
function cropPosition(file, info) {
  const f = PHOTO_FOCUS[file] ?? 0.5;
  const v = Math.min(1, (2 / 3) * (info.w / info.h)); // 縦のうち見える割合
  return Math.max(0, Math.min(1, (f - v / 2) / (1 - v))) * 100;
}

// 本文に並べる写真: カード画像と図入りの写真を除き、縦長は切り取り位置、暗い写真は明るさを付ける
export async function resolvePhotos(bean) {
  const exclude = new Set(cardUrls(bean));
  const out = [];
  for (const url of bean?.image_urls ?? []) {
    if (!url || exclude.has(url) || CHART_OVERLAY_PHOTOS.has(fileOf(url))) continue;
    const info = await imageInfo(url);
    if (!info || isCardShape(info)) continue;
    const portrait = info.h > info.w * 1.05;
    out.push({
      url,
      portrait,
      position: portrait ? cropPosition(fileOf(url), info) : null,
      brightness: info.lum && info.lum < 95 ? Math.min(1.7, 105 / info.lum) : 1,
    });
  }
  return out;
}

export function useBeanImages(bean) {
  const id = bean?.id;
  const [state, setState] = useState({ id: null, chart: null, photos: [] });
  useEffect(() => {
    if (!bean) return;
    let cancelled = false;
    Promise.all([resolveChart(bean), resolvePhotos(bean)]).then(([chart, photos]) => {
      if (!cancelled) setState({ id, chart, photos });
    });
    return () => { cancelled = true; };
  }, [id]);
  return state.id === id ? state : { id, chart: null, photos: [], pending: true };
}

export function useChart(bean) {
  const id = bean?.id;
  const [state, setState] = useState({ id: null, chart: null });
  useEffect(() => {
    let cancelled = false;
    resolveChart(bean).then((chart) => { if (!cancelled) setState({ id, chart }); });
    return () => { cancelled = true; };
  }, [id]);
  return state.id === id ? state.chart : null;
}
