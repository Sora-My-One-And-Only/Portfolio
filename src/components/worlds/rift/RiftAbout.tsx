import { useEffect, useRef, useState, type FC } from 'react';
import skillQ from '../../../assets/textures/rift/skill-q.webp';
import skillW from '../../../assets/textures/rift/skill-w.webp';
import skillE from '../../../assets/textures/rift/skill-e.webp';
import skillR from '../../../assets/textures/rift/skill-r.webp';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS } from '../../../content/profile';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { soundFX } from '../../../lib/sound';
import { StudioMark } from '../../common/StudioMark';
import { CardPreview } from '../../profile/ProfileCards';
import type { AboutProps } from '../props';
import { RiftTitle } from './RiftTitle';

const KEYS = ['Q', 'W', 'E', 'R'];
const ICONS = [skillQ, skillW, skillE, skillR];

/** プロフィール：左に召喚士の垂れ幕、右に 4 つのスキル。Q・W・E・R のキーでも選べて、説明が上に開く */
export const RiftAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale];
  const t = PROFILE_COPY[locale];
  const section = useRef<HTMLElement>(null);
  const [cast, setCast] = useState(0);
  const topic = PROFILE_TOPICS[cast];

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const i = KEYS.indexOf(event.key.toUpperCase());
      if (i < 0 || event.repeat || event.ctrlKey || event.metaKey || event.altKey || (event.target as HTMLElement).closest?.('input, textarea')) return;
      // この章を見ている間だけ、キーに答える
      const box = section.current!.getBoundingClientRect();
      if (box.top > innerHeight * 0.5 || box.bottom < innerHeight * 0.5) return;
      soundFX.playTurn();
      setCast(i);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, []);

  return (
    <section ref={section} id="about" className="rf-section rf-about">
      <div className="rf-banner">
        <span className="rf-crest" aria-hidden="true"><StudioMark frameless /></span>
        <dl>
          {getSummaryRows(locale).map(row => (
            <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>
          ))}
        </dl>
      </div>
      <div className="rf-who">
        <RiftTitle>{c.aboutTitle}</RiftTitle>
        <p className="rf-lead">{c.aboutLead}</p>
        <div key={topic} className="rf-tooltip rf-frame">
          <h3>{t.cards[topic].title}<kbd aria-hidden="true">{KEYS[cast]}</kbd></h3>
          <p>{t.cards[topic].lead}</p>
          <div aria-hidden="true"><CardPreview topic={topic} locale={locale} /></div>
        </div>
        <div className="rf-skills">
          {PROFILE_TOPICS.map((one, i) => (
            <button key={one} type="button" data-on={i === cast || undefined} onPointerEnter={() => setCast(i)} onFocus={() => setCast(i)} onClick={() => onOpenProfile(one)}>
              <b aria-hidden="true"><img src={ICONS[i]} alt="" /><kbd>{KEYS[i]}</kbd></b><span>{t.cards[one].title}</span>
            </button>
          ))}
          <i className="rf-bar" aria-hidden="true" /><i className="rf-bar rf-mana" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
