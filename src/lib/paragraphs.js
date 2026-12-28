import { stripWiki } from './wikitext';

// 日本語の本文を、画面で読みやすい段落に分ける。
// ・空行と、文の終わりでの改行は、書き手が意図した区切りとして残す
// ・文の途中の改行は、入力欄の幅で折り返しただけなので、つなげる
// ・スマホで5行前後（1行およそ25文字）を超える段落は、文の切れ目で分ける
// ・1〜2行にしかならない短い段落は、前後とつなげる
const MAX = 120;
const SHORT = 26;
const JOIN = 45; // これより短い段落は、前後とつなげる
const JOIN_MAX = 140;

export function toSentences(text) {
  return (text.match(/[^。！？]+[。！？]*[」』）]*/g) ?? []).map((s) => s.trim()).filter(Boolean);
}

const lengthOf = (sentences) => sentences.reduce((n, s) => n + s.length, 0);

// 書き手の区切りごとに、文の配列にする
export function authorGroups(text) {
  return stripWiki(text || '')
    .replace(/\r/g, '')
    .replace(/([。！？」』）])[ \t　]*\n+/g, '$1\n\n')
    .split(/\n[ \t　]*\n+/)
    .map((g) => toSentences(g.replace(/\s*\n\s*/g, '')))
    .filter((g) => g.length > 0);
}

// 長い段落を、なるべく同じくらいの長さになるように文の切れ目で分ける
function splitLong(sentences) {
  const total = lengthOf(sentences);
  if (total <= MAX || sentences.length === 1) return [sentences];
  let best = 1;
  let bestGap = Infinity;
  const parts = Math.ceil(total / MAX);
  const goal = total / parts;
  for (let i = 1; i < sentences.length; i++) {
    const gap = Math.abs(lengthOf(sentences.slice(0, i)) - goal);
    if (gap < bestGap) { bestGap = gap; best = i; }
  }
  const head = sentences.slice(0, best);
  const rest = sentences.slice(best);
  if (lengthOf(head) < SHORT || lengthOf(rest) < SHORT) return [sentences];
  return [head, ...splitLong(rest)];
}

export function groupsToParagraphs(groups, join = JOIN) {
  const out = [];
  for (const part of groups.flatMap(splitLong)) {
    const prev = out[out.length - 1];
    if (prev && (lengthOf(part) < join || lengthOf(prev) < join) && lengthOf(prev) + lengthOf(part) <= JOIN_MAX) prev.push(...part);
    else out.push([...part]);
  }
  // 最後に1〜2行だけ残るのを避ける
  if (out.length > 1 && lengthOf(out[out.length - 1]) < JOIN && lengthOf(out[out.length - 2]) <= JOIN_MAX) {
    const last = out.pop();
    out[out.length - 1].push(...last);
  }
  return out.map((s) => s.join(''));
}

export const toParagraphs = (text) => groupsToParagraphs(authorGroups(text));
