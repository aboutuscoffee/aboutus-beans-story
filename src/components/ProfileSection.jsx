import { flowText, extractFlavorTags, extractFlavorTagsEn, formatAltitude } from '../lib/text';
import { cardNotes } from '../lib/cardNotes';
import { flavorTagStyle } from '../lib/flavorColors';
import Accordion from './Accordion';
import { useLang, countryNameFor, nameFor } from '../lib/lang';

function SpecRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between py-3" style={{ borderBottom: '0.5px solid #E0DCD6' }}>
      <span className="text-[11px] tracking-[0.1em]" style={{ color: '#9a9080' }}>{label}</span>
      <span className="text-[13px] text-right ml-6" style={{ color: '#2C1917' }}>{value}</span>
    </div>
  );
}

export default function ProfileSection({ bean, farm, process }) {
  const { lang, tr } = useLang();
  const tags = cardNotes(bean.id, lang) ?? (lang === 'en' ? extractFlavorTagsEn(bean.taste_en) : extractFlavorTags(bean.taste_ja));

  return (
    <section className="max-w-2xl mx-auto px-6 pb-14">
      {tags.length > 0 && (
        <>
        <p className="text-[10px] tracking-[0.28em] mb-4" style={{ color: '#9a9080' }}>{tr('FLAVOR NOTES — フレーバーノート', 'FLAVOR NOTES')}</p>
        <div className="flex flex-wrap gap-2 mb-8">
          {tags.map((tag) => (
            <span
              key={tag}
              className="font-serif-jp"
              style={{
                fontSize: '13px',
                ...flavorTagStyle(tag),
                borderRadius: '20px',
                padding: '6px 16px',
              }}
            >
              {tag}
            </span>
          ))}
        </div>
        </>
      )}

      <div style={{ borderBottom: '0.5px solid #D0C8BE' }}>
        <Accordion title={tr('産地情報', 'Origin')}>
          <SpecRow label={tr('産地', 'Country')} value={lang === 'en' ? countryNameFor({ slug: farm?.country_slug, name: farm?.country_name }, lang) : farm?.country_name} />
          <SpecRow label={tr('地域・農園', 'Region / Farm')} value={farm?.location ?? farm?.name} />
          <SpecRow label={tr('生産者', 'Producer')} value={bean.producer} />
          <SpecRow label={tr('標高', 'Altitude')} value={formatAltitude(bean.altitude)} />
        </Accordion>
        <Accordion title={tr('品種・精製方法', 'Variety & Process')}>
          <SpecRow label={tr('品種', 'Variety')} value={nameFor(flowText(bean.variety), lang)} />
          <SpecRow label={tr('精製方法', 'Process')} value={process?.name} />
        </Accordion>
      </div>
    </section>
  );
}
