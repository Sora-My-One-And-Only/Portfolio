import type { FC } from 'react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { GTA6_WORDS } from '../../../content/world-words/gta6';
import { useMedia } from '../../../hooks/useWide';
import { link, WIDE } from '../../../lib/gta6/link';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Board, Tile, Title, usePlace } from './Gta6Bits';

/** どの項目が、どの場面の升か：肩を組んだ 2 羽・向かい合って話すフラミンゴ・走ってきた車・直しているネオン */
const SCENES: Record<ProfileTopic, string> = { intro: 'duo', qa: 'flamingo', playlog: 'car', skills: 'hotel' };
const Door: FC<{ id: string; title: string; note: string; onOpen: () => void }> = ({ id, title, note, onOpen }) => {
  const on = () => { link.door = id; }, off = () => { if (link.door === id) link.door = ''; };
  return <button type="button" className="vi-tile vi-door" style={usePlace(id)} data-tile={id} data-soft onPointerEnter={on} onPointerLeave={off} onFocus={on} onBlur={off} onClick={() => { off(); onOpen(); }}><span><b>{title}</b><small>{note}</small></span></button>;
};
/** プロフィール：身分証と、四つの窓。指した窓が、ほかを押しのけて広がる */
export const Gta6About: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale], wide = useMedia(WIDE);
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  const texts = <>
    <Tile id="about" soft className="vi-wall vi-head"><Title>{c.aboutTitle}</Title><p className="vi-lead">{c.aboutLead}</p></Tile>
    <Tile id="licence" soft className="vi-licence"><p>{GTA6_WORDS[locale].card}</p><canvas data-photo aria-hidden="true" /><dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl></Tile>
  </>;
  return (
    <section id="about" className="vi-chapter vi-about">
      {!wide && texts}
      <Board n={1}>{wide && texts}{PROFILE_TOPICS.map(topic => <Door key={topic} id={SCENES[topic]} title={t.cards[topic].title} note={notes[topic]} onOpen={() => onOpenProfile(topic)} />)}</Board>
    </section>
  );
};
