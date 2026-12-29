import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fetchWorldLand, geometryToPath } from '../lib/worldGeo';
import { COUNTRY_GEO } from '../lib/countryGeo';
import { extractFlavorTags, formatAltitude } from '../lib/text';
import { useLang } from '../lib/lang';
import { playRippleTransition } from '../lib/rippleTransition';
import { cardThumbFor } from '../lib/curatedImages';
import StoreBadges from './StoreBadges';
import { prefersReducedMotion } from '../lib/dropRipple';

const SEA = '#eceae6';
const LAND = '#d8d4cc';
const LAND_LINE = '#bbb5aa';
const AUTO_OPEN_MS = 2000;
const LINES = [[0, 0.6, '赤道'], [23.44, 0.4], [-23.44, 0.4]];

// 等長方形図法（経度・緯度をそのままviewBox座標へ）
const px = (lng) => (lng + 100) * 4;
const py = (lat) => (55 - lat) * 4;
const projectFn = (lng, lat) => ({ x: px(lng), y: py(lat) });

const W0 = 372;
const MAPH = 262;
const RATIO = MAPH / W0;
const WORLD_VB = { x: 20, y: 56, w: 640 };

const cardImage = cardThumbFor;

function mainlandBBox(geometry) {
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const ring = polys.map((p) => p[0]).reduce((a, b) => (b.length > a.length ? b : a));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [lng, lat] of ring) {
    x0 = Math.min(x0, px(lng)); x1 = Math.max(x1, px(lng));
    y0 = Math.min(y0, py(lat)); y1 = Math.max(y1, py(lat));
  }
  return [x0, y0, x1, y1];
}

function groupByCountry(beans) {
  const map = {};
  beans.forEach((b) => {
    const slug = b.country?.slug ?? 'other';
    const geo = COUNTRY_GEO[slug];
    const lat = b.lat ?? geo?.fallbackLat ?? geo?.capitalLat ?? null;
    const lng = b.lng ?? geo?.fallbackLng ?? geo?.capitalLng ?? null;
    if (lat == null || lng == null) return;
    const item = { ...b, slug, x: px(lng), y: py(lat), tags: extractFlavorTags(b.bean.taste_ja) };
    (map[slug] ??= { slug, name: b.country?.name ?? '', en: geo?.atlasName ?? b.country?.name ?? '', flag: b.country?.flag ?? '', list: [] }).list.push(item);
  });
  const groups = Object.values(map).map((c) => ({
    ...c,
    x: c.list.reduce((a, b) => a + b.x, 0) / c.list.length,
    y: c.list.reduce((a, b) => a + b.y, 0) / c.list.length,
  }));
  groups.sort((a, b) => a.x - b.x);
  return groups;
}

// 近接する点を少しだけ押し合って、重ならないようにする
function spreadBubbles(groups, u) {
  const items = groups.map((c) => ({ c, ox: c.x, oy: c.y, x: c.x, y: c.y, r: 6 * u }));
  for (let it = 0; it < 80; it++) {
    for (const a of items) for (const b of items) {
      if (a === b) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, need = a.r + b.r + 4 * u;
      if (d < need) {
        const p = (need - d) / 2;
        a.x -= (dx / d) * p; a.y -= (dy / d) * p; b.x += (dx / d) * p; b.y += (dy / d) * p;
      }
    }
  }
  return items;
}

// ピックアップ中の国の丸だけ、ロゴの3方向（上・左下・右下）から細い輪が一定間隔で広がる。読み込み中の波紋と同じ動き
const RIPPLE_T = 7.2;
const RIPPLE_N = 3;
function BubbleRipples({ x, y, r, u }) {
  if (prefersReducedMotion()) return null;
  const d = r * 0.68;
  const sources = [
    [x, y - d],
    [x - d * 0.87, y + d * 0.5],
    [x + d * 0.87, y + d * 0.5],
  ];
  const spacing = RIPPLE_T / RIPPLE_N;
  return (
    <g pointerEvents="none">
      {sources.flatMap(([cx, cy], i) =>
        Array.from({ length: RIPPLE_N }, (_, k) => {
          const begin = `${(k * spacing + (i * spacing) / 3).toFixed(2)}s`;
          return (
            <circle key={`${i}-${k}`} cx={cx} cy={cy} r="0" fill="none" stroke="#6b5a45" strokeWidth={0.9 * u} opacity="0">
              <animate attributeName="r" from="0" to={r * 1.6} dur={`${RIPPLE_T}s`} begin={begin} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0.6;0" keyTimes="0;0.1;1" dur={`${RIPPLE_T}s`} begin={begin} repeatCount="indefinite" />
            </circle>
          );
        })
      )}
    </g>
  );
}

// 国の目印は数字を出さず、小さく光る点にする。選んでいる国はあたたかい灯りの色、ほかは茶色
function GlowDot({ x, y, u, on, delay }) {
  const still = prefersReducedMotion();
  const halo = on ? [14, 19] : [8, 12];
  const fade = on ? '0.6;1;0.6' : '0.25;0.75;0.25';
  return (
    <g>
      <circle cx={x} cy={y} r={halo[0] * u} fill={`url(#${on ? 'glow-on' : 'glow-off'})`} opacity={on ? 0.9 : 0.6}>
        {!still && (
          <>
            <animate attributeName="r" values={`${halo[0] * u};${halo[1] * u};${halo[0] * u}`} dur="3.2s" begin={`${delay}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values={fade} dur="3.2s" begin={`${delay}s`} repeatCount="indefinite" />
          </>
        )}
      </circle>
      <circle cx={x} cy={y} r={(on ? 5.5 : 4) * u} fill={on ? '#b8864a' : '#6b5a45'} />
    </g>
  );
}

const STORE_FILTERS = [
  { key: '', ja: 'すべて', en: 'All' },
  { key: '二条', ja: '二条', en: 'Nijo' },
  { key: '伏見', ja: '伏見', en: 'Fushimi' },
];

function savedStore() {
  try { return sessionStorage.getItem('store') || ''; } catch { return ''; }
}

export default function HomeMap({ beans }) {
  const { lang, tr } = useLang();
  const [picked, setStore] = useState(savedStore);
  // 前に選んだ店舗の豆がなくなっていたら「すべて」を出す
  const store = beans.some((b) => b.bean.stores?.includes(picked)) ? picked : '';
  const shown = useMemo(() => (store ? beans.filter((b) => b.bean.stores?.includes(store)) : beans), [beans, store]);
  const navigate = useNavigate();
  const [autoId, setAutoId] = useState(null);
  const autoTimer = useRef(0);
  const mapBoxRef = useRef(null);

  function cancelAuto() {
    clearTimeout(autoTimer.current);
    setAutoId(null);
  }
  const groups = useMemo(() => groupByCountry(shown), [shown]);
  const bySlug = useMemo(() => Object.fromEntries(groups.map((c) => [c.slug, c])), [groups]);
  const ordered = useMemo(() => groups.flatMap((c) => c.list), [groups]);

  const [world, setWorld] = useState(null); // { all: path, countries: { slug: { d, bbox } } }
  const [vb, setVb] = useState(WORLD_VB);
  const [mode, setMode] = useState('world');
  const [curSlug, setCurSlug] = useState(null);
  const [selId, setSelId] = useState(null);
  const [centerSlug, setCenterSlug] = useState(null);
  const vbRef = useRef(WORLD_VB);
  const animRef = useRef(0);
  const stripRef = useRef(null);
  const rowRefs = useRef({});

  useEffect(() => {
    fetchWorldLand()
      .then((geo) => {
        const countries = {};
        const slugByAtlas = Object.fromEntries(Object.entries(COUNTRY_GEO).map(([slug, g]) => [g.atlasName, slug]));
        geo.features.forEach((f) => {
          const slug = slugByAtlas[f.properties.name];
          if (slug) countries[slug] = { d: geometryToPath(f.geometry, projectFn), bbox: mainlandBBox(f.geometry) };
        });
        setWorld({ all: geo.features.map((f) => geometryToPath(f.geometry, projectFn)).filter(Boolean), countries });
      })
      .catch(() => setWorld({ all: [], countries: {} }));
  }, []);

  useEffect(() => () => { cancelAnimationFrame(animRef.current); clearTimeout(autoTimer.current); }, []);

  function tweenTo(to, ms = 700) {
    cancelAnimationFrame(animRef.current);
    const from = vbRef.current;
    let t0 = null;
    const step = (ts) => {
      if (t0 === null) t0 = ts;
      const p = Math.min((ts - t0) / ms, 1);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const next = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e };
      vbRef.current = next;
      setVb(next);
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  }

  function enterCountry(slug, id = null) {
    cancelAuto();
    if (id) {
      setAutoId(id);
      autoTimer.current = setTimeout(() => {
        setAutoId(null);
        const el = document.querySelector(`[data-pin-id="${id}"]`);
        const r = (el ?? mapBoxRef.current)?.getBoundingClientRect();
        const x = r ? r.left + r.width / 2 : window.innerWidth / 2;
        const y = r ? r.top + r.height / 2 : window.innerHeight / 3;
        playRippleTransition(x, y, () => navigate(`/beans/${id}`));
      }, AUTO_OPEN_MS);
    }
    const c = bySlug[slug];
    const cp = world?.countries[slug];
    const b = cp ? cp.bbox : [c.x - 10, c.y - 10, c.x + 10, c.y + 10];
    const w = Math.max((b[2] - b[0]) * 1.5, ((b[3] - b[1]) * 1.5) / RATIO, 44);
    setMode('country');
    setCurSlug(slug);
    setSelId(id);
    setCenterSlug(null);
    tweenTo({ x: (b[0] + b[2]) / 2 - w / 2, y: (b[1] + b[3]) / 2 - (w * RATIO) / 2, w });
  }

  function enterWorld() {
    cancelAuto();
    setMode('world');
    setCurSlug(null);
    setSelId(null);
    tweenTo(WORLD_VB);
  }

  function chooseStore(key) {
    setStore(key);
    try { sessionStorage.setItem('store', key); } catch { /* 保存できなくても絞り込みは動く */ }
    if (mode !== 'world') enterWorld();
    stripRef.current?.scrollTo({ left: 0 });
  }

  function selectBean(id, scrollToRow) {
    cancelAuto();
    setSelId(id);
    if (scrollToRow) rowRefs.current[id]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // 横スクロールの帯: 真ん中にあるカードの国の丸を強調する
  function markCenter() {
    const strip = stripRef.current;
    if (!strip) return;
    const rect = strip.getBoundingClientRect();
    const mid = rect.left + rect.width / 2;
    let best = null, bd = Infinity;
    strip.querySelectorAll('[data-slug]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - mid);
      if (d < bd) { bd = d; best = el; }
    });
    if (best) setCenterSlug(best.dataset.slug);
  }

  useEffect(() => {
    if (mode === 'world') {
      const t = setTimeout(markCenter, 30);
      return () => clearTimeout(t);
    }
  }, [mode, ordered]);

  const u = vb.w / W0;
  const bubbleItems = useMemo(() => (mode === 'world' ? spreadBubbles(groups, u) : []), [mode, groups, u]);
  const cur = curSlug ? bySlug[curSlug] : null;
  const hl = curSlug ? world?.countries[curSlug] : null;

  return (
    <div>
      <div className="flex justify-center gap-2 pb-3" role="group" aria-label={tr('店舗で絞り込む', 'Filter by shop')}>
        {STORE_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={store === f.key}
            onClick={() => chooseStore(f.key)}
            className="rounded-full px-4 py-[5px] font-serif-jp text-[11px] tracking-[0.12em]"
            style={{
              background: store === f.key ? '#6b5a45' : 'transparent',
              color: store === f.key ? '#faf9f6' : '#6b5a45',
              border: '.5px solid rgba(107,90,69,.4)',
            }}
          >
            {tr(f.ja, f.en)}
          </button>
        ))}
      </div>
      <div ref={mapBoxRef} className="relative overflow-hidden" style={{ aspectRatio: `${W0} / ${MAPH}`, background: SEA }}>
        <svg
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.w * RATIO}`}
          preserveAspectRatio="xMidYMid slice"
          className="block w-full h-full"
        >
          <defs>
            {[['glow-on', '#e0a552'], ['glow-off', '#8a7050']].map(([id, color]) => (
              <radialGradient key={id} id={id}>
                <stop offset="0%" stopColor={color} stopOpacity="0.85" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          <rect x="-300" y="-300" width="1800" height="1200" fill={SEA} />
          {world?.all.map((d, i) => (
            <path key={i} d={d} fill={LAND} stroke={LAND_LINE} strokeWidth="0.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
          {LINES.map(([lat, w]) => (
            <line key={lat} x1="-300" x2="1500" y1={py(lat)} y2={py(lat)} stroke="#8a7a55" strokeOpacity="0.45" strokeWidth={w} vectorEffect="non-scaling-stroke" strokeDasharray={lat === 0 ? undefined : '4 4'} />
          ))}
          {hl && <path d={hl.d} fill="#efe0b8" stroke="#a8996f" strokeWidth="0.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}

          {bubbleItems.map((p, i) => {
            const on = centerSlug === p.c.slug;
            return (
              <g
                key={p.c.slug}
                style={{ cursor: 'pointer', opacity: centerSlug && !on ? 0.8 : 1 }}
                onClick={() => enterCountry(p.c.slug)}
              >
                <circle cx={p.x} cy={p.y} r={16 * u} fill="transparent" />
                {on && <BubbleRipples key={p.c.slug} x={p.x} y={p.y} r={18 * u} u={u} />}
                <GlowDot x={p.x} y={p.y} u={u} on={on} delay={(i % 5) * 0.5} />
                {on && <text
                  x={Math.max(p.x, vb.x + 30 * u)}
                  y={p.y - 13 * u}
                  textAnchor="middle"
                  fontSize={8.5 * u}
                  fill="#4a4038"
                  stroke="rgba(250,249,246,.85)"
                  strokeWidth={2.4 * u}
                  paintOrder="stroke"
                  letterSpacing={0.5 * u}
                  style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 500 }}
                >
                  {p.c.en}
                </text>}
              </g>
            );
          })}

          {mode === 'country' && cur && cur.list.map((b, i) => {
            const r = 9 * u;
            const close = cur.list.some((o) => o !== b && Math.hypot(o.x - b.x, o.y - b.y) < r * 1.5);
            const a = (i / cur.list.length) * Math.PI * 2 - Math.PI / 2;
            const d = close ? r * 1.3 : 0;
            const x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d;
            const on = selId === b.bean.id;
            const below = close && i % 2 === 1;
            return (
              <g
                key={b.bean.id}
                data-pin-id={b.bean.id}
                style={{ cursor: 'pointer', opacity: on || !selId ? 1 : 0.55 }}
                onClick={() => selectBean(b.bean.id, true)}
              >
                <circle cx={x} cy={y} r={r * 2.2} fill="transparent" />
                {on && <circle cx={x} cy={y} r={r * 1.9} fill="none" stroke="#6b5a45" strokeOpacity="0.55" strokeWidth={0.5 * u} />}
                <circle cx={x} cy={y} r={r * (on ? 0.9 : 0.65)} fill="#6b5a45" opacity="0.85" stroke="rgba(250,249,246,.8)" strokeWidth={0.8 * u} />
                <text
                  x={x}
                  y={below ? y + r * 3.1 : y - r * 1.9}
                  textAnchor="middle"
                  fontSize={9 * u}
                  fill="#4a4038"
                  stroke="rgba(250,249,246,.85)"
                  strokeWidth={2.4 * u}
                  paintOrder="stroke"
                  letterSpacing={0.4 * u}
                  style={{ fontFamily: "'Cormorant Garamond', 'Noto Serif JP', serif", fontWeight: on ? 600 : 500 }}
                >
                  {b.bean.name.slice(0, 24)}
                </text>
              </g>
            );
          })}
        </svg>

        {autoId && (
          <div className="absolute left-0 right-0 bottom-0" style={{ height: 2, background: 'rgba(107,90,69,.15)' }}>
            <div className="auto-open-bar" style={{ height: '100%', background: '#6b5a45', animationDuration: `${AUTO_OPEN_MS}ms` }} />
          </div>
        )}

        {mode === 'country' && cur && (
          <>
            <button
              type="button"
              onClick={enterWorld}
              className="absolute left-2.5 top-2.5 rounded-full px-3.5 py-1.5 font-serif-jp text-[10px] tracking-[0.1em]"
              style={{ background: 'rgba(250,249,246,.82)', color: '#4a4038', backdropFilter: 'blur(4px)' }}
            >
              {tr('← 世界', '← World')}
            </button>
            <div className="absolute right-2.5 top-2.5 rounded-full px-3 py-1.5 font-serif-jp text-[10px] tracking-[0.1em]" style={{ background: 'rgba(250,249,246,.82)', color: '#4a4038', backdropFilter: 'blur(4px)' }}>
              {lang === 'en' ? cur.en : cur.name}　{cur.list.length}
            </div>
          </>
        )}
      </div>

      {mode === 'world' && (
        <div className="pb-8">
          <div className="flex items-baseline justify-between px-[18px] pt-3.5 pb-1.5">
            <p className="font-serif-jp text-[15px]">{tr(`いま飲める${ordered.length}銘柄`, `${ordered.length} coffees now serving`)}</p>
            <p className="text-[11px] tracking-[0.08em]" style={{ color: '#9a9080' }}>{tr('← 横にスワイプ →', '← swipe →')}</p>
          </div>
          <div
            ref={stripRef}
            onScroll={() => {
              clearTimeout(stripRef.current?._t);
              if (stripRef.current) stripRef.current._t = setTimeout(markCenter, 70);
            }}
            className="flex gap-3 overflow-x-auto px-4 pt-2 pb-4"
            style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}
          >
            {ordered.map((b) => {
              
              return (
                <button
                  key={b.bean.id}
                  type="button"
                  data-slug={b.slug}
                  onClick={() => enterCountry(b.slug, b.bean.id)}
                  className="relative flex-none p-0 border-0 bg-transparent"
                  style={{ width: 164, scrollSnapAlign: 'center' }}
                  aria-label={b.bean.name}
                >
                  {cardImage(b.bean) && (
                    <img
                      src={cardImage(b.bean)}
                      alt=""
                      loading="lazy"
                      className="block rounded-[10px] object-cover"
                      style={{ width: 164, height: 228, background: '#e8e6e1', boxShadow: '0 6px 18px rgba(26,24,26,.16)' }}
                    />
                  )}
                  <StoreBadges bean={b.bean} className="absolute right-2 top-2" />
                </button>
              );
            })}
          </div>
          <p className="px-[18px] text-[11px]" style={{ color: '#8a8070' }}>{tr('光かカードをタップすると、その国へ寄ります。', 'Tap a light or a card to zoom into the country.')}</p>
        </div>
      )}

      {mode === 'country' && cur && (
        <div className="pb-8">
          <div className="flex items-baseline gap-2.5 px-[18px] pt-[18px] pb-1.5">
            <p className="font-serif-jp text-[15px]">{lang === 'en' ? cur.en : cur.name}</p>
            <p className="text-[11px] tracking-[0.1em]" style={{ color: '#9a9080' }}>{tr(`${cur.list.length}銘柄`, `${cur.list.length} coffees`)}</p>
          </div>
          {cur.list.map((b) => (
            <Link
              key={b.bean.id}
              ref={(el) => { rowRefs.current[b.bean.id] = el; }}
              to={`/beans/${b.bean.id}`}
              onMouseEnter={() => setSelId(b.bean.id)}
              className="flex items-center justify-between gap-3 px-[18px] py-[13px] transition-colors"
              style={{ borderTop: '.5px solid #e8e6e1', background: selId === b.bean.id ? '#efede9' : 'transparent' }}
            >
              <span className="flex items-center gap-[13px] min-w-0">
                {cardImage(b.bean) && (
                  <img
                    src={cardImage(b.bean)}
                    alt=""
                    loading="lazy"
                    className="flex-none rounded-[5px] object-cover"
                    style={{ width: 48, height: 66, background: '#e8e6e1', boxShadow: '0 2px 8px rgba(26,24,26,.16)' }}
                  />
                )}
                <span className="min-w-0">
                  <span className="block font-serif-jp text-[14px] leading-[1.45]">{b.bean.name}</span>
                  {Array.isArray(b.bean.stores) && b.bean.stores.length > 0 && (
                    <span className="block mt-1"><StoreBadges bean={b.bean} /></span>
                  )}
                  <span className="block mt-[3px] text-[11px]" style={{ color: '#8a8070' }}>
                    {(b.tags.length ? b.tags : ['—']).slice(0, 3).join('・')}
                    {b.bean.altitude ? `　${tr('標高', 'Alt.')} ${formatAltitude(b.bean.altitude)}` : ''}
                  </span>
                </span>
              </span>
              <span style={{ color: '#b9ae9a', fontSize: 18 }}>›</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
