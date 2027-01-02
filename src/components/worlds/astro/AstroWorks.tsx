import { useEffect, useRef, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { ASTRO_WORDS } from '../../../content/world-words/astro';
import { useGlide } from '../../../hooks/useGlide';
import { usePinnedSteps } from '../../../hooks/usePinnedSteps';
import { useWide } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { phrase } from '../../../lib/phrase';
import { soundFX } from '../../../lib/sound';
import { cue, deck } from '../../../lib/stage/astro/deck';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { WorkTitle } from '../WorkTitle';
import { AstroSecret } from './AstroSecret';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 星球を勢いよく回したと見なす、払う速さ（px／ミリ秒）と、払った幅（画面の幅に対して） */
const [FLUNG, FAR] = [2.2, 0.2];
/** 最後に見ていた作品。作品のページから戻ったときに、同じ作品を見せる */
let last = 0;

/**
 * 作品：星球に立つ、兎の耳の携帯ゲーム機。画面に作品の絵が映り、器には、名前と説明が印刷してある。
 * スクロールするか、左右の丸いボタンを押すか、つかんで回すと、星球がひと回りして、次の作品になる。画面を押すと、跳ねて、絵が飛び出す
 */
export const AstroWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = ASTRO_WORDS[locale], many = FRONT_WORKS.length, pinned = useWide() && !calm;
  const area = useRef<HTMLElement>(null);
  const glide = useGlide({ count: many, start: last, unit: () => Math.min(700, innerWidth * 0.72), spring: { stiffness: 105, damping: 14.5, mass: 1.1 }, flick: 0.2, onTurn: i => { last = i; soundFX.playTurn(); } });
  const { index, held } = glide, project = FRONT_WORKS[index];

  useEffect(() => {
    const put = (at: number) => { deck.at = at; area.current?.style.setProperty('--at', at.toFixed(4)); };
    put(glide.at.get());
    return glide.at.on('change', put);
  }, [glide.at]);

  // 作品のページから戻ったら、画面をもう一度ともす
  useEffect(() => cue('shut'), []);

  const { hand } = usePinnedSteps(area, { count: many, index, go: glide.go, on: pinned, held });
  const swipe = useRef({ from: 0, x: 0, t: 0, fast: 0 });
  const seize = (event: PointerEvent) => { hand(); swipe.current = { from: event.clientX, x: event.clientX, t: event.timeStamp, fast: 0 }; };
  const sweep = (event: PointerEvent) => { const one = swipe.current, gone = event.timeStamp - one.t; if (!event.buttons || gone < 1) return; one.fast = one.fast * 0.5 + (event.clientX - one.x) / gone * 0.5; one.x = event.clientX; one.t = event.timeStamp; };
  /** 思いきり払ったら、星球が、ひと回り余計に回る */
  const release = (event: PointerEvent) => { const one = swipe.current; if (!calm && event.timeStamp - one.t < 60 && Math.abs(one.fast) > FLUNG && Math.abs(event.clientX - one.from) > innerWidth * FAR) cue('whirl', one.fast > 0 ? 1 : -1); };
  const pick = (i: number) => { hand(); glide.go(i); };

  const open: WorksProps['onOpen'] = (work, play) => {
    const image = area.current?.querySelector<HTMLElement>('.as-pane img') ?? null;
    if (calm) return onOpen(work, play);
    cue('burst', index);
    soundFX.playDone();
    // ゲーム機が跳ねるのを見せてから、絵を手前へ飛ばす
    window.setTimeout(() => { carry(image, '.work-stage img', { ms: 820, className: 'as-carried' }); onOpen(work, play); }, 210);
  };
  const press = (down: boolean) => (event: PointerEvent) => { if (event.button === 0) deck.pressed = down; };

  return (
    <section id="works" className="as-works" ref={area} data-pinned={pinned || undefined}>
      <div className="as-works-view" onPointerDownCapture={seize} onPointerMoveCapture={sweep} onPointerUpCapture={release} onKeyDownCapture={hand}>
        <i className="as-ball" data-seat aria-hidden="true" />
        <header className="as-head">
          <h2 className="as-title">{c.worksTitle}</h2>
          <p className="as-lead">{phrase(c.worksLead, locale)}</p>
          <WorksMore locale={locale} onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
        </header>
        <nav className="as-names" aria-label={words.names}>
          {FRONT_WORKS.map((one, i) => <button key={one.id} type="button" aria-current={i === index || undefined} onClick={() => pick(i)}>{one.title[locale].split(/｜|: /)[0]}</button>)}
        </nav>
        <div className="as-belt" {...glide.bind} role="group" aria-label={c.worksTitle}>
          <button type="button" className="as-pane" data-pin-to="pane" aria-label={project.title[locale]} onPointerDown={press(true)} onPointerUp={press(false)} onPointerLeave={press(false)} onPointerCancel={press(false)} onClick={() => open(project)}>
            <img src={project.image} alt="" draggable={false} style={{ objectPosition: project.focus }} />
          </button>
          <button type="button" className="as-arrow" data-pin-to="prev" onClick={() => pick(index - 1)} disabled={!index} aria-label={words.prev} onPointerEnter={() => { deck.over = index - 1; }} onPointerLeave={() => { deck.over = -1; }}><ChevronLeft /></button>
          <button type="button" className="as-arrow" data-pin-to="next" onClick={() => pick(index + 1)} disabled={index === many - 1} aria-label={words.next} onPointerEnter={() => { deck.over = index + 1; }} onPointerLeave={() => { deck.over = -1; }}><ChevronRight /></button>
        </div>
        <div className="as-label">
          {FRONT_WORKS.map((one, i) => (
            <article key={one.id} style={{ '--i': i } as CSSProperties} data-here={i === index || undefined} inert={i !== index}>
              <div className="as-print">
                <dl className="as-specs">{one.metrics.map(item => <div key={item.label.en}><dt>{item.label[locale]}</dt><dd>{item.value[locale]}</dd></div>)}</dl>
                <WorkTitle title={one.title[locale]} as="h3" />
              </div>
              <p className="as-summary">{phrase(one.summary[locale], locale)}</p>
              <WorkActions project={one} locale={locale} onOpen={open} />
            </article>
          ))}
        </div>
        <AstroSecret id="spin" locale={locale} />
      </div>
    </section>
  );
};
