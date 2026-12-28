import { useEffect, useId, useState } from 'react';
import { CHART_AXES, CHART_MAX, chartValues } from '../lib/chart';
import { chartHsl } from '../lib/chartColor';
import { useLang } from '../lib/lang';

const R = 92;
const RINGS = [1, 2, 3, 4, 5];
const FALLBACK = { h: 32, s: 0.25, l: 0.5 }; // 色が読み取れないときは、ページの茶色

// 色相と明るさはカードに忠実に、鮮やかさだけを抑える
const tone = ({ h, s, l }, dl = 0) =>
  `hsl(${Math.round(h)}, ${Math.round(Math.min(s, 1) * 52)}%, ${Math.round(Math.min(0.78, Math.max(0.3, l)) * 100 + dl)}%)`;

const f = (n) => n.toFixed(1);

// 角をほんの少し丸めた多角形
function softPath(points, k = 0.045) {
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const n = points.length;
  return points.map((p, i) => {
    const a = mix(p, points[(i + n - 1) % n], k);
    const b = mix(p, points[(i + 1) % n], k);
    return `${i ? 'L' : 'M'}${f(a[0])},${f(a[1])} Q${f(p[0])},${f(p[1])} ${f(b[0])},${f(b[1])}`;
  }).join(' ') + 'Z';
}

// 味わいのレーダーチャート。カードの画像は使わず、数値から水彩のにじみのように描く。
// mini は「似た豆」の一覧用で、文字を出さない
export default function FlavorChart({ bean, chartUrl = null, mini = false }) {
  const { lang } = useLang();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [color, setColor] = useState(null);

  useEffect(() => {
    let cancelled = false;
    chartHsl(bean, chartUrl).then((c) => { if (!cancelled) setColor(c ?? FALLBACK); });
    return () => { cancelled = true; };
  }, [bean?.id, chartUrl]);

  const values = chartValues(bean);
  if (!values) return null;
  const c = color ?? FALLBACK;

  const axes = CHART_AXES.map((a, i) => ({ ...a, value: values[i] })).filter((a) => a.value != null);
  const at = (i, r) => {
    const t = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
    return [Math.cos(t) * r, Math.sin(t) * r];
  };
  const shape = softPath(axes.map((a, i) => at(i, (R * a.value) / CHART_MAX)));
  const [vx, vy] = mini ? [146, 120] : [168, 138];

  return (
    <svg
      viewBox={`${-vx} ${-vy} ${vx * 2} ${vy * 2}`}
      className="block w-full h-auto mx-auto"
      style={{ maxWidth: mini ? undefined : 380 }}
      role="img"
      aria-label={axes.map((a) => `${lang === 'en' ? a.en : a.ja} ${a.value}`).join(', ')}
    >
      <defs>
        {/* 絵の具が縁にたまるように、外側ほど濃く */}
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx="-10" cy="-14" r={R * 1.06}>
          <stop offset="0%" stopColor={tone(c, 8)} stopOpacity="0.3" />
          <stop offset="62%" stopColor={tone(c, 3)} stopOpacity="0.5" />
          <stop offset="100%" stopColor={tone(c)} stopOpacity="0.8" />
        </radialGradient>
        <filter id={`${id}w`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
      </defs>

      {RINGS.map((n) => (
        <circle key={n} r={(R * n) / CHART_MAX} fill="none" stroke="#6b5a45" strokeOpacity={n === CHART_MAX ? 0.42 : 0.17} strokeWidth={n === CHART_MAX ? 0.6 : 0.5} />
      ))}
      {axes.map((a, i) => {
        const [x, y] = at(i, R);
        return <line key={a.key} x2={x} y2={y} stroke="#6b5a45" strokeOpacity="0.17" strokeWidth="0.5" />;
      })}

      <g style={{ mixBlendMode: 'multiply', transition: 'opacity .6s' }} opacity={color ? 1 : 0}>
        <path d={shape} fill={tone(c, 6)} fillOpacity="0.3" filter={`url(#${id}w)`} transform="rotate(3) scale(1.03)" />
        <path d={shape} fill={`url(#${id}g)`} />
      </g>
      {axes.map((a, i) => {
        const [x, y] = at(i, (R * a.value) / CHART_MAX);
        return <circle key={a.key} cx={x} cy={y} r="1.5" fill="#4a4038" fillOpacity="0.75" />;
      })}

      {!mini && axes.map((a, i) => {
        const [x, y] = at(i, R + 13);
        const side = Math.abs(x) < 5 ? 'middle' : x > 0 ? 'start' : 'end';
        const top = y < -R;
        const base = side === 'middle' ? (top ? (lang === 'en' ? -2 : -12) : 9) : lang === 'en' ? 4 : -1;
        return (
          <g key={a.key} textAnchor={side}>
            <text x={x} y={y + base} fontSize="13" fill="#4a4038" letterSpacing="0.03em" style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 500 }}>
              {a.en}
            </text>
            {lang !== 'en' && (
              <text x={x} y={y + base + 11.5} fontSize="8" fill="#9a9080" letterSpacing="0.08em" style={{ fontFamily: "'Noto Serif JP', serif" }}>
                {a.ja}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
