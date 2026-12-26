import { useEffect, useRef, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PROJECTS_DATA } from '../../../content/works';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { useGlide } from '../../../hooks/useGlide';
import { useWide } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { soundFX } from '../../../lib/sound';
import { cue, deck } from '../../../lib/stage/astro/deck';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { AstroSecret } from './AstroSecret';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 手で替えたあと、スクロールの位置をその作品に合わせている間（ミリ秒） */
const SETTLES_MS = 900;
/** 星球を勢いよく回したと見なす、払う速さ（px／ミリ秒）と、払った幅（画面の幅に対して） */
const [FLUNG, FAR] = [2.2, 0.2];
/** 最後に見ていた作品。作品のページから戻ったときに、同じカプセルを見せる */
let last = 0;

/**
 * 作品：星球の上に並んだ、5 つのカプセル。スクロールすると、星球が横に転がって、次のカプセルが来る（つかんで回しても、同じ）。
 * 胸の画面に作品の絵がともり、足もとの地面に、名前と説明が印刷してある。押すと、つぶれて、殻がはじけて、絵が飛び出す
 */
export const AstroWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = ASTRO_WORDS[locale], many = PROJECTS_DATA.length, pinned = useWide() && !calm;
  const area = useRef<HTMLElement>(null), byHand = useRef(-9999), want = useRef(last);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(700, innerWidth * 0.72), spring: { stiffness: 105, damping: 14.5, mass: 1.1 }, flick: 0.2, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index, held } = glide, project = PROJECTS_DATA[index];

  useEffect(() => {
    const put = (at: number) => { deck.at = at; area.current?.style.setProperty('--at', at.toFixed(4)); };
    put(glide.at.get());
    return glide.at.on('change', put);
  }, [glide.at]);

  // 作品のページから戻ったら、開いたままの殻を、上から落として閉じる
  useEffect(() => cue('shut'), []);

  // 章を画面に留めている間は、スクロールした分だけ、次のカプセルへ転がす
  const { go } = glide;
  useEffect(() => {
    if (!pinned) return;
    const read = () => {
      const box = area.current?.getBoundingClientRect();
      if (!box) return;
      const long = box.height - innerHeight;
      if (performance.now() - byHand.current < SETTLES_MS || box.top > innerHeight * 0.5 || box.bottom < innerHeight * 0.5) return;
      const next = Math.round(Math.min(1, Math.max(0, -box.top / long)) * (many - 1));
      if (next !== want.current) { want.current = next; go(next); }
    };
    const wheel = () => { byHand.current = -9999; };
    addEventListener('scroll', read, { passive: true });
    addEventListener('wheel', wheel, { passive: true });
    return () => { removeEventListener('scroll', read); removeEventListener('wheel', wheel); };
  }, [pinned, many, go]);
  // 手で替えたときは、スクロールの位置のほうを、こっそり合わせる
  useEffect(() => {
    if (!pinned || held || index === want.current || performance.now() - byHand.current > SETTLES_MS) return;
    want.current = index;
    const box = area.current!, { top } = box.getBoundingClientRect(), long = box.offsetHeight - innerHeight;
    if (top <= 1 && top >= -long - 1) scrollTo({ top: scrollY + top + long * index / (many - 1), behavior: 'instant' });
  }, [pinned, held, index, many]);
  const swipe = useRef({ from: 0, x: 0, t: 0, fast: 0 });
  const hand = () => { byHand.current = performance.now(); };
  const seize = (event: PointerEvent) => { hand(); swipe.current = { from: event.clientX, x: event.clientX, t: event.timeStamp, fast: 0 }; };
  const sweep = (event: PointerEvent) => { const one = swipe.current, gone = event.timeStamp - one.t; if (!event.buttons || gone < 1) return; one.fast = one.fast * 0.5 + (event.clientX - one.x) / gone * 0.5; one.x = event.clientX; one.t = event.timeStamp; };
  /** 思いきり払ったら、星球が、ひと回り余計に回る */
  const release = (event: PointerEvent) => { const one = swipe.current; if (!calm && event.timeStamp - one.t < 60 && Math.abs(one.fast) > FLUNG && Math.abs(event.clientX - one.from) > innerWidth * FAR) cue('whirl', one.fast > 0 ? 1 : -1); };
  const pick = (i: number) => { hand(); glide.go(i); };

  const open: WorksProps['onOpen'] = (work, play) => {
    const image = area.current?.querySelector<HTMLElement>('[data-pane] img') ?? null;
    if (calm) return onOpen(work, play);
    cue('burst', index);
    soundFX.playDone();
    // 殻がはじけるのを見せてから、絵を手前へ飛ばす
    window.setTimeout(() => { carry(image, '.work-stage img', { ms: 820, className: 'as-carried' }); onOpen(work, play); }, 210);
  };
  const press = (down: boolean) => (event: PointerEvent) => { if (event.button === 0) deck.pressed = down; };

  return (
    <section id="works" className="as-works" ref={area} data-pinned={pinned || undefined}>
      <div className="as-works-view" onPointerDownCapture={seize} onPointerMoveCapture={sweep} onPointerUpCapture={release} onKeyDownCapture={hand}>
        <i className="as-ball" data-seat aria-hidden="true" />
        <header className="as-head">
          <h2 className="as-title">{c.worksTitle}</h2>
          <p className="as-lead">{c.worksLead}</p>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </header>
        <nav className="as-names" aria-label={words.names}>
          {PROJECTS_DATA.map((one, i) => <button key={one.id} type="button" aria-current={i === index || undefined} onClick={() => pick(i)}>{one.title[locale].split(/｜|: /)[0]}</button>)}
        </nav>
        <div className="as-belt" {...glide.bind} role="group" aria-label={c.worksTitle}>
          <button type="button" className="as-pane" data-pane aria-label={project.title[locale]} onPointerDown={press(true)} onPointerUp={press(false)} onPointerLeave={press(false)} onPointerCancel={press(false)} onClick={() => open(project)}>
            <img src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} />
          </button>
          <button type="button" className="as-arrow" data-way="prev" onClick={() => pick(index - 1)} disabled={!index} aria-label={words.prev} onPointerEnter={() => { deck.over = index - 1; }} onPointerLeave={() => { deck.over = -1; }}><ChevronLeft /></button>
          <button type="button" className="as-arrow" data-way="next" onClick={() => pick(index + 1)} disabled={index === many - 1} aria-label={words.next} onPointerEnter={() => { deck.over = index + 1; }} onPointerLeave={() => { deck.over = -1; }}><ChevronRight /></button>
        </div>
        <div className="as-ground">
          {PROJECTS_DATA.map((one, i) => (
            <article key={one.id} style={{ '--i': i } as CSSProperties} data-here={i === index || undefined} inert={i !== index}>
              <p className="as-kind">{one.roleTag[locale]}</p>
              <WorkTitle title={one.title[locale]} as="h3" />
              <p className="as-summary">{one.summary[locale]}</p>
              <dl>{one.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
              <WorkActions project={one} locale={locale} onOpen={open} />
            </article>
          ))}
        </div>
        <AstroSecret id="spin" locale={locale} />
      </div>
    </section>
  );
};
