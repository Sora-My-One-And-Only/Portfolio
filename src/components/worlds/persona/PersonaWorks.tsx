import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FRONT_WORKS } from '../../../content/front-page';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PERSONA_WORDS } from '../../../content/world-words/persona';
import { useMedia } from '../../../hooks/useWide';
import { carry } from '../../../lib/carry';
import { watchWheel } from '../../../lib/glide-input';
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

const LAST = FRONT_WORKS.length - 1;
// 狭い画面ではスクロール位置から札を復元できない。詳細を開く直前の札を覚える。
let kept = 0;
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
  const [at, setAt] = useState(kept), [shown, setShown] = useState<{ i: number; from: [number, number] | null; under?: number }>({ i: kept, from: null });
  const drag = useRef<{ x: number; y: number; at: number; id: number; moved: boolean } | null>(null);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  /** 見せた作品。5 つそろうと、手札に 6 枚目（うさぎ）が混ざる */
  const [seen, setSeen] = useState<ReadonlySet<number>>(new Set([kept])), [joker, setJoker] = useState<'hand' | 'thrown' | 'open'>('hand');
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
    addEventListener('resize', read);
    return () => {
      removeEventListener('scroll', read);
      removeEventListener('resize', read);
    };
  }, [pinned]);
  /** 札を選ぶ。留めた版面では、その札の所までスクロールを送る（いま見ている札を決めるのは、いつもスクロールの位置だけ） */
  const go = (i: number) => {
    const next = Math.min(LAST, Math.max(0, i)), box = section.current!.getBoundingClientRect();
    if (pinned) scrollTo({ top: scrollY + box.top + next / LAST * (box.height - innerHeight), behavior: 'instant' });
    else if (next !== at) { remember(cards()); setJoker('hand'); setAt(next); }
  };

  const nextCard = useEffectEvent((by: number) => go(at + by));
  useEffect(() => watchWheel(hold.current!, nextCard), []);

  const before = useRef(at);
  useLayoutEffect(() => {
    if (before.current === at) {
      if (stage.to !== at) stage.turn(at as Kind, 0.5, 0.5, -1e6);
      return;
    }
    before.current = at;
    const card = hold.current!.querySelector<HTMLElement>(`.ps-card[data-i="${at}"]`)!, box = view.current!.getBoundingClientRect(), near = box.bottom > 0 && box.top < innerHeight;
    const calm = !fly(card) || !near;
    const land = () => {
      kept = at;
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

  // 縦に払ったときはページに任せる。横に動き始めたら絵や手札の下のボタンを押さない。
  const slide = {
    onPointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.pointerType !== 'touch' || joker !== 'hand') return;
      swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    },
    onPointerMove(event: PointerEvent) {
      const one = swipe.current;
      if (!one || one.id !== event.pointerId) return;
      const dx = Math.abs(event.clientX - one.x), dy = Math.abs(event.clientY - one.y);
      if (dy > dx && dy > 8) swipe.current = null;
      else if (dx > 8 && !event.currentTarget.hasPointerCapture(one.id)) event.currentTarget.setPointerCapture(one.id);
    },
    onPointerUp(event: PointerEvent) {
      const one = swipe.current;
      if (!one || one.id !== event.pointerId) return;
      swipe.current = null;
      const dx = one.x - event.clientX;
      if (Math.abs(dx) > Math.max(38, Math.abs(one.y - event.clientY))) go(at + Math.sign(dx));
    },
    onPointerCancel() { swipe.current = null; },
  };
  const resetCard = (card: HTMLButtonElement) => {
    delete card.dataset.held;
    card.style.removeProperty('--dx');
    card.style.removeProperty('--dy');
  };
  const grab = (i: number) => ({
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (event.button || !event.isPrimary || event.pointerType === 'touch' || i === at) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, at: i, id: event.pointerId, moved: false };
    },
    onPointerMove(event: PointerEvent<HTMLButtonElement>) {
      const one = drag.current;
      if (one?.at !== i || one.id !== event.pointerId) return;
      const [dx, dy] = [event.clientX - one.x, event.clientY - one.y];
      if (!one.moved && Math.hypot(dx, dy) < 6) return;
      one.moved = true;
      event.currentTarget.style.setProperty('--dx', `${dx}px`);
      event.currentTarget.style.setProperty('--dy', `${dy}px`);
      event.currentTarget.dataset.held = '';
    },
    onPointerUp(event: PointerEvent<HTMLButtonElement>) {
      const one = drag.current, card = event.currentTarget;
      if (one?.at !== i || one.id !== event.pointerId || !one.moved) return;
      const thrown = one.y - event.clientY > 46;
      if (thrown) go(i);
      resetCard(card);
    },
    onPointerCancel(event: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.id !== event.pointerId) return;
      drag.current = null;
      resetCard(event.currentTarget);
    },
    onClick() { const moved = drag.current?.moved; drag.current = null; if (!moved) go(i); },
  });

  const project = FRONT_WORKS[shown.i], [name, subtitle] = project.title[locale].split(/｜|: /);
  return (
    <section id="works" ref={section} className="ps-stage ps-works" data-kind={shown.i}>
      <div className="ps-rail"><div className="ps-hold" ref={hold}>
        <h2 className="ps-works-name"><CutText text={c.worksTitle} locale={locale} seed={6} quiet /></h2>
        <div className="ps-view" ref={view} {...slide}>
          {[shown.under, shown.i].map((i, over) => i !== undefined && (over || i !== shown.i) && <PersonaTorn key={i} src={FRONT_WORKS[i].image} focus={FRONT_WORKS[i].focus} alt={FRONT_WORKS[i].title[locale]} seed={i * 17 + 3} from={over ? shown.from : null} />)}
          {joker === 'open' && <PersonaAll locale={locale} onPick={pick} />}
        </div>
        <article className="ps-info" key={project.id} data-fresh={shown.from ? '' : undefined}>
          <span className="ps-info-kind">{project.roleTag[locale]}</span>
          <h3 style={{ '--many': longest(name) } as CSSProperties}><CutText text={name} locale={locale} seed={shown.i * 5 + 1} />{subtitle && <small>{subtitle}</small>}</h3>
          <p>{project.summary[locale]}</p>
          <dl>{project.metrics.map(one => <div key={one.label[locale]}><dt>{one.label[locale]}</dt><dd>{one.value[locale]}</dd></div>)}</dl>
          <WorkActions project={project} locale={locale} onOpen={open} />
        </article>
        <div className="ps-hand" role="group" aria-label={words.deck} {...slide}>
          {FRONT_WORKS.map((one, i) => (
            <button key={one.id} type="button" className="ps-card" data-i={i} data-sent={i === at || undefined} style={{ '--i': i - LAST / 2 } as CSSProperties} aria-current={i === at ? 'true' : undefined} aria-label={one.title[locale]} {...grab(i)}>
              <PersonaCard name={one.title[locale].split(/｜|: /)[0]} kind={i} locale={locale} />
            </button>
          ))}
          {seen.size === FRONT_WORKS.length && (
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
