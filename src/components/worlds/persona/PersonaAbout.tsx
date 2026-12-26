import { useRef, useState, type FC } from 'react';
import { ArrowRight } from 'lucide-react';
import { getSummaryRows } from '../../../content/personal-rows';
import { PROFILE_COPY, PROFILE_TOPICS, type ProfileTopic } from '../../../content/profile';
import { INTERESTS } from '../../../content/profile/interests';
import { PROFILE_QA } from '../../../content/profile/qa';
import { DESIGN_SKILLS } from '../../../content/profile/skills';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { jitter } from '../../../lib/persona/letters';
import type { Spot } from '../../../lib/persona/burst';
import { allPlayHours } from '../../../lib/playlog/statistics';
import type { AboutProps } from '../props';
import { CutText } from './CutText';
import { PersonaWords } from './PersonaWords';
import { useArrived } from './useArrived';

/** 星の頂点（箱に対する割合）。長い 4 本の角に、言葉が 1 つずつ乗る */
const STAR: Spot[] = [[0, 0.24], [0.37, 0.3], [0.45, 0.01], [0.585, 0.285], [1, 0.19], [0.715, 0.445], [0.9, 0.5], [0.7, 0.57], [0.985, 0.8], [0.615, 0.715], [0.56, 0.99], [0.42, 0.72], [0.02, 0.83], [0.295, 0.575], [0.1, 0.52], [0.285, 0.45]];
/** 角ごとの、先・付け根の上・付け根の下 */
const ARMS: [Spot, Spot, Spot][] = [[[-0.03, 0.225], [0.4, 0.2], [0.27, 0.5]], [[1.035, 0.17], [0.72, 0.5], [0.57, 0.2]], [[-0.02, 0.86], [0.26, 0.53], [0.44, 0.79]], [[1.02, 0.83], [0.6, 0.79], [0.74, 0.5]]];
const MID: Spot = [0.5, 0.51];

/** 選んだ角を、真ん中から先まで、まるごと赤い紙で覆う */
const arm = (i: number, [w, h]: [number, number], seed: number, fat = 1, thin = 1): Spot[] => {
  const [tip, a, b] = ARMS[i], mid: Spot = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], grow = (p: Spot, k: number): Spot => [mid[0] + (p[0] - mid[0]) * k, mid[1] + (p[1] - mid[1]) * k];
  const core: Spot = [MID[0] + (MID[0] - mid[0]) * 0.1, MID[1]];
  return [grow(tip, fat * 1.02), grow(a, thin < 1 ? 0.3 : fat), core, grow(b, thin < 1 ? 0.3 : fat)].map(([x, y], n) => [(x + jitter(seed, n) * 0.012) * w, (y + jitter(seed, n + 9) * 0.014) * h]);
};

/**
 * プロフィール：表紙にかぶさってくる白い紙。左に自己紹介と素性、右に、能力の星。
 * 星の 4 本の角が、くわしい話の入口で、真ん中の数字は、選んだ話のほんとうの数（趣味・問い・遊んだ時間・できること）
 */
export const PersonaAbout: FC<AboutProps> = ({ locale, onOpenProfile }) => {
  const c = EDITORIAL_COPY[locale], t = PROFILE_COPY[locale];
  const ref = useRef<HTMLElement>(null), here = useArrived(ref, 0.3), [at, setAt] = useState(0);
  const counts: Record<ProfileTopic, [string, string]> = { intro: [String(INTERESTS.length), t.interests], qa: [String(PROFILE_QA.length), 'Q&A'], playlog: [String(allPlayHours), t.hoursUnit], skills: [String(DESIGN_SKILLS.length), t.designSkills] };
  const topic = PROFILE_TOPICS[at], [many, unit] = counts[topic];
  const words = PROFILE_TOPICS.map((id, i) => ({ id, label: t.cards[id].title, open: () => onOpenProfile(id), taper: (i % 2 ? [1.3, 0.62] : [0.62, 1.3]) as [number, number] }));
  return (
    <section id="about" ref={ref} className="ps-sheet ps-about" data-here={here || undefined}>
      <i className="ps-tear" aria-hidden="true" />
      <div className="ps-about-me">
        {here ? <CutText as="h2" text={c.aboutTitle} locale={locale} seed={2} /> : <h2 className="ps-cut"><span className="sr-only">{c.aboutTitle}</span></h2>}
        <p>{c.aboutLead}</p>
        <dl>{getSummaryRows(locale).map(row => <div key={row.key}><dt>{row.label}</dt><dd>{row.value}{row.sub && <small>{row.sub}</small>}</dd></div>)}</dl>
      </div>
      <div className="ps-star">
        <svg className="ps-star-black" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={STAR.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')} />
        </svg>
        {here && <PersonaWords className="ps-star-words" words={words} at={at} onAt={setAt} locale={locale} shape={arm} />}
        <div className="ps-star-core" aria-hidden="true">{here && <><CutText key={many} text={many} locale="en" seed={at * 5} /><span>{unit}</span></>}</div>
        <p className="ps-star-note"><span>{t.cards[topic].lead}</span><button type="button" onClick={() => onOpenProfile(topic)}>{t.openCard}<ArrowRight aria-hidden="true" /></button></p>
      </div>
    </section>
  );
};
