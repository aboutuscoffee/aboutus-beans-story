import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error('Supabase 環境変数が設定されていません。.env を確認してください。');
}

const TIMEOUT_MS = 10000;

// 読み込みは端末のキャッシュを使わず、つながらない・返事がないときは2回までやり直す
async function freshFetch(input, init = {}) {
  if ((init.method ?? 'GET') !== 'GET') return fetch(input, init);
  for (let left = 2; ; left--) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(input, { ...init, cache: 'no-store', signal: ctrl.signal });
      if (res.status < 500 || !left) return res;
    } catch (e) {
      if (!left) throw e;
    } finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, 800));
  }
}

export const supabase = createClient(url, key, { global: { fetch: freshFetch } });
