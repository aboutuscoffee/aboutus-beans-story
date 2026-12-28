import { useEffect, useState } from 'react';

// ---- 画像の情報（大きさ・明るさ）を読み込んで覚えておく ----
const cache = new Map();

function measure(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 32, 32);
    const d = ctx.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    let edge = 255; // 左右の端のうち、いちばん暗いところ
    for (let i = 0; i < d.length; i += 4) {
      const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
      sum += y;
      const col = (i / 4) % 32;
      if (col === 0 || col === 31) edge = Math.min(edge, y);
    }
    return { lum: sum / (d.length / 4), edge };
  } catch {
    return { lum: null, edge: null }; // 取得できないときは、明るさの調整をしない
  }
}

function load(url, cors) {
  return new Promise((resolve) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight, ...(cors ? measure(img) : { lum: null, edge: null }) });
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

// 左右に白い余白のある正方形のカード画像（以前の豆は、写真の欄にこの形で入っている）
const isPaddedCard = (info) => Boolean(info) && Math.abs(info.w / info.h - 1) < 0.06 && info.edge > 225;
const isCard = (info) => isCardShape(info) || isPaddedCard(info);

// ---- 写真ごとの「写したいものの高さ」（0=一番上〜1=一番下）。縦長を横長に切り取るときの中心 ----
// 自動では、カードやカップではなく何もない部分を選んでしまうことがあったため、1枚ずつ目で見て決めている。
// 載っていない縦長写真は、真ん中(0.5)で切り取る
const PHOTO_FOCUS = {
  '1792538804334-1794729815686.jpg': 0.47,
  '1792538804334-1797499621122.jpeg': 0.48,
  '1797224147331-1797569308554.jpg': 0.68,
  '1797224147331-1797569312681.jpg': 0.62,
  '1797224147331-1797569316904.jpg': 0.7,
  '1790045507009-1793967090756.jpeg': 0.48,
  '1790045507009-1793967216973.jpeg': 0.45,
  '1756900001005-1797569340801.jpg': 0.5,
  '1756900001005-1797569354058.jpg': 0.6,
  '1795659757259-1797224009273.jpg': 0.4,
  '1797211514535-1797569482430.jpg': 0.5,
  '1792538804335-1794729973417.jpg': 0.52,
  '1795659757025-1796951332454.jpg': 0.58,
  '1795659757025-1796951338493.jpg': 0.58,
  '1792538804336-1794716872158.jpg': 0.55,
  '11-1798105731443.jpg': 0.42,
  '1796028278253-1797732556814.jpg': 0.53,
  '1796028278253-1797732560614.jpg': 0.53,
  '1796057356987-1797732587930.jpg': 0.56,
  '1796057356987-1797732591505.jpg': 0.6,
  '1756900001001-1788850072090.jpg': 0.45,
  '1756900001002-1788850112365.jpg': 0.68,
  '1784704071727-1788168758438.jpg': 0.66,
  '1788582358319-1789093597964.jpeg': 0.6,
  '1788582358319-1789093602446.jpeg': 0.6,
  '1790043794526-1790401813020.jpg': 0.78,
  '1790043794526-1790401830846.jpg': 0.55,
  '19-1784527066957.jpeg': 0.46,
  '22-1787406641502.jpeg': 0.76,
  '24-17947295153N.jpg': 0.47,
  '6-2.jpeg': 0.67,
  // 上に図、下に果物・カップ・袋が写っている写真は、図の入らない下半分を使う
  '10-1786962550399.jpeg': 1,
  '1784704071727-1788859480349.jpeg': 1,
  '1784704071728-1786011296065.jpeg': 1,
  '1785120605640-1788258204245.jpeg': 1,
  '18-1784537705265.jpeg': 1,
  '19-1784527055369.jpeg': 1,
  '20-1786962884602.jpeg': 1,
  '21-1786962674252.jpeg': 1,
  '22-1787406517895.jpeg': 1,
  '25-1786962486716.jpeg': 1,
  '8-1786962463200.jpeg': 1,
  '9-1784609128803.png': 1,
};

// レーダーチャートの図が写り込んでいる写真（数値から描く図と重なるので、本文では使わない）
const CHART_OVERLAY_PHOTOS = new Set([
  '1792538804334-1797148821637.png',
  '1790045507009-1793967115349.jpeg',
  '1795659757025-1797148777178.png',
  '1796057356987-1798362469301.png',
  '1756900001001-1791638040889.png',
  '1756900001002-1789785729431.jpeg',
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
  return isCard(await imageInfo(u)) ? u : null;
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
    if (!info || isCard(info)) continue;
    const portrait = info.h > info.w * 0.9; // 縦長と正方形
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
