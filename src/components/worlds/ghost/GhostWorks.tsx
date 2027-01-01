import { useRef, type FC } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { IDEA_BOOK_COPY } from '../../../content/idea-book';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { GHOST_WORDS } from '../../../content/world-words/ghost';
import { useGlide } from '../../../hooks/useGlide';
import { carry } from '../../../lib/carry';
import { LAY_MS } from '../../../lib/ghost/leafing';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { Byobu } from './Byobu';
import { GhostBand } from './GhostBand';
import { GhostTitle } from './GhostTitle';

/** 壁を払う刷毛の色。作品ごとに 1 色（青磁・鈍色・柿・藍・菫）。金屏風の前だけは、若竹。作品のページでも、同じ色を使う */
export const PIGMENTS = [[132, 172, 158], [146, 150, 152], [205, 122, 66], [104, 134, 163], [139, 116, 158], [141, 163, 104]] as const;
/** 最後に見ていた一対。作品から戻ったときに、同じ所を開いておく */
let last = 0;

/** 作品：六曲一双の屏風。横に引くと、折り目が波のように移り、真ん中の一対だけが平らに開く */
export const GhostWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = GHOST_WORDS[locale], pairs = FRONT_WORKS.length + 1;
  const area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: pairs, start: last, unit: () => (area.current?.querySelector<HTMLElement>('.gh-leaf')?.offsetWidth ?? 300) * 1.35, spring: { stiffness: 118, damping: 21, mass: 1.15 }, flick: 0.13, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index } = glide, project = FRONT_WORKS[index];

  const open: WorksProps['onOpen'] = (work, play) => {
    // 絵は、二扇にまたがっているので、1 枚につないだ写しを、次のページまで運ぶ
    const halves = area.current?.querySelectorAll<HTMLElement>('.gh-leaf[data-front] .gh-silk') ?? [];
    if (halves.length === 2) {
      const [a, b] = [halves[0].getBoundingClientRect(), halves[1].getBoundingClientRect()], place = document.createElement('div'), whole = new Image();
      whole.src = work.image;
      whole.style.cssText = 'width:100%;height:100%';
      place.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${b.right - a.left}px;height:${a.height}px`;
      place.append(whole);
      document.body.append(place);
      if (b.right - a.left > 80) carry(whole, '.gh-work-view img', { ms: LAY_MS, className: 'gh-carried' });
      place.remove();
    }
    onOpen(work, play);
  };
  const pick = (pair: number, side: number) => {
    if (pair !== index) return glide.go(pair);
    if (project) open(project);
    else if (side) onOpenIdeas();
    else onOpenList();
  };

  return (
    <section id="works" className="gh-works" ref={area}>
      <header className="gh-head">
        <GhostTitle text={c.worksTitle} locale={locale} />
        <p className="gh-lead">{c.worksLead}</p>
      </header>
      <div className="gh-screen" {...glide.bind} role="group" aria-label={c.worksTitle}>
        <GhostBand dye={PIGMENTS[index]} />
        <Byobu works={FRONT_WORKS} glide={glide} onPick={pick} doors={[
          <GhostTitle key="a" as="p" vertical text={c.viewAllWorks} locale={locale} />, <GhostTitle key="b" as="p" vertical text={IDEA_BOOK_COPY[locale].entry} locale={locale} />]} />
      </div>
      <nav className="gh-names" aria-label={c.worksTitle} data-scroll-strip>
        <button type="button" className="gh-step" onClick={() => glide.step(-1)} disabled={!index} aria-label="←"><ChevronLeft /></button>
        {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" aria-current={i === index || undefined} onClick={() => glide.go(i)}>{one.title[locale].split(/｜|: /)[0]}</button>)}
        <button type="button" aria-current={index === pairs - 1 || undefined} onClick={() => glide.go(pairs - 1)}>{words.rest}</button>
        <button type="button" className="gh-step" onClick={() => glide.step(1)} disabled={index === pairs - 1} aria-label="→"><ChevronRight /></button>
      </nav>
      <article key={index} className="gh-legend" aria-live="polite">
        {project ? <>
          <div><p className="gh-kind">{project.roleTag[locale]}</p><WorkTitle title={project.title[locale]} as="h3" /></div>
          <div><p>{project.summary[locale]}</p><WorkActions project={project} locale={locale} onOpen={open} /></div>
          <dl>{project.metrics.map(one => <div key={one.label.en}><dt>{one.label[locale]}</dt><dd>{one.value[locale]}</dd></div>)}</dl>
        </> : <>
          <div><h3><span>{words.rest}</span></h3></div>
          <div><p>{words.more}</p><WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} /></div>
        </>}
      </article>
    </section>
  );
};
