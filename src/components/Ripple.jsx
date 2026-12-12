import { prefersReducedMotion } from '../lib/dropRipple';

// 読み込み中の演出。ロゴを上・左下・右下の3つに分け、それぞれがバラバラに揺れて、順に静まってロゴになる。
const T = 6; // 1周の秒数
const LOGO_W = 550;
const LOGO_H = 526;
const VW = 240;
const VH = (LOGO_H * VW) / LOGO_W;
const OY = (240 - VH) / 2;
const CX = VW / 2;
const CY = OY + VH * 0.55;

const sector = (a0, a1) => {
  const pts = [[CX, CY]];
  for (let k = 0; k <= 6; k++) {
    const a = ((a0 + ((a1 - a0) * k) / 6) * Math.PI) / 180;
    pts.push([CX + 260 * Math.cos(a), CY + 260 * Math.sin(a)]);
  }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
};
const SECTORS = [
  { a: [-150, -30], seed: 3, fx: 0.012, fy: 0.06, scale: '45;8;0;0;45', kt: '0;0.25;0.4;0.82;1' },
  { a: [90, 210], seed: 11, fx: 0.022, fy: 0.035, scale: '55;30;0;0;55', kt: '0;0.36;0.55;0.82;1' },
  { a: [-30, 90], seed: 27, fx: 0.016, fy: 0.05, scale: '38;40;0;0;38', kt: '0;0.2;0.68;0.82;1' },
];
const KT = '0;0.69;0.72;0.83;0.85;1';

export default function Ripple({ label, className = '', style }) {
  const still = prefersReducedMotion();
  const src = `${import.meta.env.BASE_URL}logo-emblem.png`;
  const logo = <image href={src} x="0" y={OY} width={VW} height={VH} />;
  return (
    <div className={`flex flex-col items-center justify-center ${className}`} style={style} role="status" aria-label={label}>
      <svg viewBox="0 0 240 240" width="130" height="130" aria-hidden="true" style={{ overflow: 'visible' }}>
        {still ? (
          logo
        ) : (
          <>
            <defs>
              {SECTORS.map((s, i) => (
                <clipPath id={`rl-s${i}`} key={`c${i}`}>
                  <polygon points={sector(...s.a)} />
                </clipPath>
              ))}
              {SECTORS.map((s, i) => (
                <filter id={`rl-w${i}`} key={`f${i}`} x="-30%" y="-30%" width="160%" height="160%">
                  <feTurbulence type="fractalNoise" baseFrequency={`${s.fx} ${s.fy}`} numOctaves="1" seed={s.seed} result="n">
                    <animate attributeName="baseFrequency" values={`${s.fx} ${s.fy};${(s.fx * 1.5).toFixed(4)} ${(s.fy * 0.7).toFixed(4)};${s.fx} ${s.fy}`} keyTimes="0;0.5;1" dur={`${T}s`} repeatCount="indefinite" />
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" in2="n" xChannelSelector="R" yChannelSelector="G" scale={s.scale.split(';')[0]}>
                    <animate attributeName="scale" values={s.scale} keyTimes={s.kt} dur={`${T}s`} repeatCount="indefinite" />
                  </feDisplacementMap>
                </filter>
              ))}
            </defs>
            <g opacity="0">
              <animate attributeName="opacity" values="0;0.9;1;1;0" keyTimes="0;0.22;0.55;0.84;1" dur={`${T}s`} repeatCount="indefinite" />
              <g>
                <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={KT} dur={`${T}s`} repeatCount="indefinite" />
                {SECTORS.map((s, i) => (
                  <g key={i} clipPath={`url(#rl-s${i})`}>
                    <g filter={`url(#rl-w${i})`}>{logo}</g>
                  </g>
                ))}
              </g>
              <g opacity="0">
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={KT} dur={`${T}s`} repeatCount="indefinite" />
                {logo}
              </g>
            </g>
          </>
        )}
      </svg>
      {label && <p className="mt-2 font-display text-[12px] tracking-[0.24em]" style={{ color: '#9a9080' }}>{label}</p>}
    </div>
  );
}
