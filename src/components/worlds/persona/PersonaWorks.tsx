import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PERSONA_WORDS } from '../../../content/world-words/persona';
import { PROJECTS_DATA } from '../../../content/works';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { beaten } from '../../../lib/persona/burst';
import { FLIGHT, fly, remember, scatter } from '../../../lib/persona/flight';
import { stage, type Kind } from '../../../lib/persona/stage';
import { soundFX } from '../../../lib/sound';
import type { WorksProps } from '../props';
import { WorkActions } from '../WorkActions';
import { WorksMore } from '../WorksMore';
import { CutText, longest } from './CutText';
import { PersonaAll } from './PersonaAll';
import { PersonaCard } from './PersonaCard';
import { PersonaRabbit } from './PersonaRabbit';
import { PersonaTorn } from './PersonaTorn';

const LAST = PROJECTS_DATA.length - 1;
/** 画面に留めて、スクロールで次々に送る版面か。動きを減らす設定と、狭い画面では、押したときだけ替える */
const PINNED = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

/**
 * 作品：手札の予告状を 1 枚抜いて、投げる。刺さった所からページが裂け、作品の絵が出てくる。うしろの舞台も、同じ所から入れ替わる。
 * 広い画面では、スクロールするだけで 5 枚を順に送る。札を押す・上へ投げる・矢印でも送れる
 */
export const PersonaWorks: FC<WorksProps> = ({ locale, onOpen, onOpenList, onOpenIdeas }) => {
  const c = EDITORIAL_COPY[locale], words = PERSONA_WORDS[locale], pinned = useMedia(PINNED);
  const section = useRef<HTMLElement>(null), hold = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null);
  /** at は投げた札、shown は、もう刺さって、絵が出ている札 */
  const [at, setAt] = useState(0), [shown, setShown] = useState<{ i: number; from: [number, number] | null; under?: number }>({ i: 0, from: null });
  const drag = useRef<{ x: number; y: number; at: number; moved: boolean } | null>(null);
  /** 見せた作品。5 つそろうと、手札に 6 枚目（うさぎ）が混ざる */
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([0])), [joker, setJoker] = useState<'hand' | 'thrown' | 'open'>('hand');
  const cards = () => hold.current!.querySelectorAll<HTMLElement>('.ps-card');

  const send = useEffectEvent((i: number) => {
    if (i === at) return;
    remember(cards());
    setJoker('hand');
    setAt(i);
  });
  useEffect(() => {
    if (!pinned) return;
    const read = () => {
      const box = section.current?.getBoundingClientRect();
      if (box) send(Math.round(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight))) * LAST));
    };
    read();
    addEventListener('scroll', read, { passive: true });
    return () => removeEventListener('scroll', read);
  }, [pinned]);
  /** 札を選ぶ。留めた版面では、その札の所までスクロールを送る（いま見ている札を決めるのは、いつもスクロールの位置だけ） */
  const go = (i: number) => {
    const next = Math.min(LAST, Math.max(0, i)), box = section.current!.getBoundingClientRect();
    if (pinned) scrollTo({ top: scrollY + box.top + next / LAST * (box.height - innerHeight), behavior: 'instant' });
    else if (next !== at) { remember(cards()); setJoker('hand'); setAt(next); }
  };

  const before = useRef(0);
  useLayoutEffect(() => {
    if (before.current === at) return;
    before.current = at;
    const card = hold.current!.querySelector<HTMLElement>(`.ps-card[data-i="${at}"]`)!, box = view.current!.getBoundingClientRect(), near = box.bottom > 0 && box.top < innerHeight;
    const calm = !fly(card) || !near;
    const land = () => {
      const spot = card.getBoundingClientRect(), [x, y] = [spot.left + spot.width / 2, spot.top + spot.height / 2];
      stage.turn(at as Kind, x / innerWidth, y / innerHeight);
      setSeen(old => (old.has(at) ? old : new Set(old).add(at)));
      setShown(old => (calm ? { i: at, from: null } : { i: at, from: [Math.min(1, Math.max(0, (x - box.left) / box.width)), Math.min(1, Math.max(0, (y - box.top) / box.height))], under: old.i }));
      if (calm) return;
      scatter(hold.current!, x, y);
      soundFX.playTurn();
      // 新しい絵が開ききるまでは、前の絵を下に残しておく（先に消すと、裂け目の向こうが、からっぽに見える）
      window.setTimeout(() => setShown(now => (now.i === at ? { ...now, under: undefined } : now)), 460);
    };
    if (calm) { land(); return; }
    const timer = window.setTimeout(land, FLIGHT);
    return () => clearTimeout(timer);
  }, [at]);

  // 6 枚目を投げると、5 作まとめての 1 枚が開く
  useLayoutEffect(() => {
    if (joker !== 'thrown') return;
    const card = hold.current!.querySelector<HTMLElement>('.ps-card[data-joker]')!, flew = fly(card);
    const timer = window.setTimeout(() => {
      const spot = card.getBoundingClientRect(), [x, y] = [spot.left + spot.width / 2, spot.top + spot.height / 2];
      setJoker('open');
      stage.turn(2, x / innerWidth, y / innerHeight);
      if (flew) scatter(hold.current!, x, y, 22);
      soundFX.playDone();
    }, flew ? FLIGHT : 0);
    return () => clearTimeout(timer);
  }, [joker]);
  /** まとめての 1 枚から、作品を 1 つ選ぶ */
  const pick = (i: number) => {
    if (i !== at) { go(i); return; }
    setJoker('hand');
    stage.turn(at as Kind, 0.5, 0.5);
  };
  const open: WorksProps['onOpen'] = (one, play) => {
    if (!play) carry(view.current!.querySelector('.ps-torn:last-of-type img'), '.work-stage > .relative > img', { ms: 700, ease: beaten, className: 'ps-carried' });
    onOpen(one, play);
  };

  const grab = (i: number) => ({
    onPointerDown(event: PointerEvent<HTMLButtonElement>) { if (event.button || i === at) return; drag.current = { x: event.clientX, y: event.clientY, at: i, moved: false }; },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      const one = drag.current;
      if (one?.at !== i || event.pointerType === 'touch') return;
      const [dx, dy] = [event.clientX - one.x, event.clientY - one.y];
      if (!one.moved && Math.hypot(dx, dy) < 6) return;
      if (!one.moved) { one.moved = true; event.currentTarget.setPointerCapture(event.pointerId); }
      event.currentTarget.style.setProperty('--dx', `${dx}px`);
      event.currentTarget.style.setProperty('--dy', `${dy}px`);
      event.currentTarget.dataset.held = '';
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      const one = drag.current, card = event.currentTarget;
      if (one?.at !== i || !one.moved) return;
      const thrown = one.y - event.clientY > 46;
      if (thrown) go(i);
      delete card.dataset.held;
      card.style.removeProperty('--dx');
      card.style.removeProperty('--dy');
    },
    onClick() { const moved = drag.current?.moved; drag.current = null; if (!moved) go(i); },
  });

  const project = PROJECTS_DATA[shown.i], [name, subtitle] = project.title[locale].split(/｜|: /);
  return (
    <section id="works" ref={section} className="ps-stage ps-works" data-kind={shown.i}>
      <div className="ps-rail"><div className="ps-hold" ref={hold}>
        <h2 className="ps-works-name"><CutText text={c.worksTitle} locale={locale} seed={6} quiet /></h2>
        <div className="ps-view" ref={view}>
          {[shown.under, shown.i].map((i, over) => i !== undefined && (over || i !== shown.i) && <PersonaTorn key={i} src={PROJECTS_DATA[i].image} focus={PROJECTS_DATA[i].focus} alt={PROJECTS_DATA[i].title[locale]} seed={i * 17 + 3} from={over ? shown.from : null} />)}
          {joker === 'open' && <PersonaAll locale={locale} onPick={pick} />}
        </div>
        <article className="ps-info" key={project.id} data-fresh={shown.from ? '' : undefined}>
          <span className="ps-info-kind">{project.roleTag[locale]}</span>
          <h3 style={{ '--many': longest(name) } as CSSProperties}><CutText text={name} locale={locale} seed={shown.i * 5 + 1} />{subtitle && <small>{subtitle}</small>}</h3>
          <p>{project.summary[locale]}</p>
          <dl>{project.metrics.map(one => <div key={one.label[locale]}><dt>{one.label[locale]}</dt><dd>{one.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="ps-hand" role="group" aria-label={words.deck}>
          {PROJECTS_DATA.map((one, i) => (
            <button key={one.id} type="button" className="ps-card" data-i={i} data-sent={i === at || undefined} style={{ '--i': i - LAST / 2 } as CSSProperties} aria-current={i === at ? 'true' : undefined} aria-label={one.title[locale]} {...grab(i)}>
              <PersonaCard name={one.title[locale].split(/｜|: /)[0]} kind={i} locale={locale} />
            </button>
          ))}
          {seen.size === PROJECTS_DATA.length && (
            <button type="button" className="ps-card" data-joker data-sent={joker !== 'hand' || undefined} style={{ '--i': 0 } as CSSProperties} aria-label={words.sixth} disabled={joker !== 'hand'} onClick={() => { remember(cards()); setJoker('thrown'); }}>
              <span className="ps-card-turn"><span className="ps-card-face"><PersonaRabbit bare /></span><span className="ps-card-back" aria-hidden="true"><PersonaRabbit /></span></span>
            </button>
          )}
          <button type="button" className="ps-step" data-way="prev" aria-label={words.prev} disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeft /></button>
          <button type="button" className="ps-step" data-way="next" aria-label={words.next} disabled={at === LAST} onClick={() => go(at + 1)}><ChevronRight /></button>
        </div>
        <WorksMore locale={locale} className="ps-more" onOpenList={onOpenList} onOpenIdeas={onOpenIdeas} />
      </div></div>
    </section>
  );
};
