import RouteMap from './RouteMap';
import { formatAltitude } from '../lib/text';
import { toParagraphs } from '../lib/paragraphs';
import { useLang, countryNameFor } from '../lib/lang';

function parseChips(raw) {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export default function OriginSection({ bean, farm, country, mapOnRight = false }) {
  const { lang, tr } = useLang();
  const chips = parseChips(lang === 'en' ? country?.flavor_chips_en : country?.flavor_chips);
  const terroir = lang === 'en' ? country?.terroir_en : country?.terroir;

  return (
    <section className="tight max-w-3xl mx-auto px-6 pb-10">
      <p className="text-[10px] tracking-[0.28em] mb-4" style={{ color: '#9a9080' }}>{tr('ORIGIN — 産地への旅', 'ORIGIN — The Journey')}</p>
      <div className={`flex flex-col ${mapOnRight ? 'md:flex-row-reverse' : 'md:flex-row'} gap-6 md:gap-10 md:items-center`}>
        <div className="w-full max-w-[220px] mx-auto md:mx-0 md:w-[220px] flex-shrink-0">
          <RouteMap
            countrySlug={country?.slug}
            farm={farm}
            caption={`${(farm?.location ?? country?.region ?? '').toUpperCase()}, ${countryNameFor(country, lang)?.toUpperCase() ?? ''}`}
            altitude={formatAltitude(bean.altitude)}
          />
        </div>

        <div className="flex-1">
          {country?.name && (
            <p className="font-serif-jp text-[17px] mb-3" style={{ color: '#1A181A', margin: 0 }}>
              {country.flag} {countryNameFor(country, lang)}
            </p>
          )}

          {chips.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {chips.map((chip) => (
                <span
                  key={chip}
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.02em',
                    color: '#5a4838',
                    background: 'rgba(90,72,56,0.07)',
                    border: '0.5px solid rgba(90,72,56,0.18)',
                    borderRadius: '20px',
                    padding: '4px 12px',
                  }}
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {(lang === 'en' ? [terroir] : toParagraphs(terroir)).filter(Boolean).map((p) => (
            <p key={p} className="body-text text-[13px] leading-[1.9] mt-4" style={{ color: '#5a5248' }}>
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
