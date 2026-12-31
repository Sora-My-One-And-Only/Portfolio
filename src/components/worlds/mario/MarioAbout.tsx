import { useEffect, useRef, type FC } from 'react';
import hotel from '../../../assets/scenes/mario/hotel.webp';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { link } from '../../../lib/mario/link';
import { flat } from '../../../lib/mario/plan';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { Photo, Seat, Side, Title } from './MarioBits';

/** プロフィール：宿の前で待っている、旅行かばん。革に貼った 4 枚の札が、4 つの入口 */
export const MarioAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const cards = useRef<HTMLDivElement>(null);
  // 景色が届くまでは、かばんの来る場所に、札だけを置いておく（場面が描き始めると、そちらの決めた場所が勝つ）
  useEffect(() => {
    const el = cards.current, seat = el?.closest('section')?.querySelector<HTMLElement>('[data-place="case"]'), page = seat?.closest<HTMLElement>('.mo-in');
    if (!el || !seat || !page) return;
    const watch = new ResizeObserver(() => { const r = flat(seat, page); el.style.setProperty('--at', `${(r.x + (r.w - el.offsetWidth) / 2).toFixed(1)}px, ${(r.y + (r.h - el.offsetHeight) * 0.74).toFixed(1)}px`); });
    [seat, page, el].forEach(one => watch.observe(one)); return () => watch.disconnect();
  }, []);
  const notes: Record<ProfileTopic, string> = { intro: `${INTERESTS.length} ${t.interests}`, qa: `${PROFILE_QA.length}`, playlog: `${allPlayHours} ${t.hoursUnit}`, skills: `${DESIGN_SKILLS.length}` };
  return (
    <Side id="about" over={<div ref={cards} className="mo-stickers" data-glue="case">{PROFILE_TOPICS.map((topic, i) => {
      const point = () => { link.topic = i; }, leave = () => { if (link.topic === i) link.topic = -1; };
      return <button key={topic} type="button" className="mo-sticker" data-kind={topic} onPointerEnter={point} onPointerLeave={leave} onFocus={point} onBlur={leave} onClick={() => onOpenProfile(topic)}><span><b>{t.cards[topic].title}</b><small>{notes[topic]}</small></span></button>;
    })}</div>}>
      <Photo name="hotel" src={hotel} size={[1500, 1200]} />
      <Title>{c.aboutTitle}</Title>
      <p className="mo-lead mo-about-lead">{c.aboutLead}</p>
      <dl className="mo-ticket">{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      <Seat name="case" />
    </Side>
  );
};
