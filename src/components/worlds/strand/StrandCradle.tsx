import { useEffect, useRef, useState, type CSSProperties, type FC, type PointerEvent } from 'react';
import { ThumbsUp } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { STRAND_WORDS } from '../../../content/world-words/strand';
import { pod } from '../../../lib/holo/pod';
import { rabbit } from '../../../lib/holo/shapes';
import { soundFX } from '../../../lib/sound';
import { calm } from '../../../lib/stage/egg';
import { useFigure } from './useFigure';
import '../../../styles/world-strand-eggs.css';

type Look = 'rabbit' | 'asleep' | 'pleased';
const SHAPES = { rabbit, asleep: pod(false), pleased: pod(true) };
const PITCHES = { rabbit: 0.04, asleep: 0.04, pleased: 0.04 };
/** あやしたとみなす、続けて左右へ振った回数・その間（ミリ秒）・1 度に動かす幅（px） */
const [ROCKS, WITHIN_MS, WIDE] = [3, 1700, 16];
/** 形が組み替わりきるまでと、あやすのをやめてから、もとのうさぎへ戻るまで（ミリ秒） */
const [FORMS_MS, SLEEPS_MS] = [1300, 6500];
const LIKES = 7;

/**
 * お礼の立体映像。つかんで回せるうさぎに、彩蛋が隠れている：左右に続けて揺すると、赤ちゃんを運ぶカプセルに変わり、
 * そのままあやすと、中の小さなうさぎが目をさまして、親指を立てる。キーボードでは Enter を続けて押す
 */
export const StrandCradle: FC<{ locale: Locale }> = ({ locale }) => {
  const { canvas, figure, broken } = useFigure(SHAPES, PITCHES, 'rabbit');
  const look = useRef<Look>('rabbit');
  const [since, laughed] = [useRef(0), useRef(0)];
  const rocks = useRef<number[]>([]);
  const held = useRef<{ x: number; y: number; edge: number; way: number; moved: boolean } | null>(null);
  const timer = useRef(0);
  const [cheers, setCheers] = useState(0);

  useEffect(() => {
    // カプセルの形は、ひまな間に作っておく（揺すった瞬間に作ると、少し止まる）
    const later = window.setTimeout(() => { figure.current?.prepare('asleep'); figure.current?.prepare('pleased'); }, 4000);
    return () => { window.clearTimeout(later); window.clearTimeout(timer.current); };
  }, [figure]);

  const become = (next: Look) => {
    look.current = next;
    since.current = performance.now();
    rocks.current = [];
    figure.current?.show(next);
    if (next !== 'rabbit') figure.current?.tip(0);
    if (next !== 'pleased') soundFX.playEgg('holo', { level: next === 'asleep' ? 1 : 0.5 });
  };
  /** 1 度、向きが返った */
  const rocked = () => {
    const now = performance.now();
    rocks.current = [...rocks.current.filter(at => now - at < WITHIN_MS), now];
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (look.current !== 'rabbit') become('rabbit'); }, SLEEPS_MS);
    if (look.current === 'rabbit') {
      if (rocks.current.length >= ROCKS) become('asleep');
      return;
    }
    soundFX.playEgg('rock', { level: 0.8, vary: 0.12 });
    if (now - since.current < FORMS_MS || rocks.current.length < 2 || now - laughed.current < 2600) return;
    laughed.current = now;
    if (look.current === 'asleep') become('pleased');
    soundFX.playEgg('giggle', { wait: 0.25 });
    for (let i = 0; i < LIKES; i++) soundFX.playEgg('like', { wait: 0.5 + i * 0.11, level: 0.6, rate: 0.95 + i * 0.05, vary: 0.02 });
    setCheers(count => count + 1);
  };
  const swing = (dx: number, dy = 0) => {
    if (look.current === 'rabbit') figure.current?.turn(dx, dy);
    else if (!calm) figure.current?.tip(dx);
  };
  const nudge = () => { swing(rocks.current.length % 2 ? -22 : 22); rocked(); };

  const move = (event: PointerEvent) => {
    const hand = held.current;
    if (!hand) return;
    const x = event.clientX;
    swing(x - hand.x, event.clientY - hand.y);
    [hand.x, hand.y] = [x, event.clientY];
    // 行きすぎた所から、WIDE だけ戻ったら、向きが返ったとみなす
    const off = x - hand.edge;
    if (!hand.way) { if (Math.abs(off) > WIDE) [hand.way, hand.edge, hand.moved] = [Math.sign(off), x, true]; }
    else if (off * hand.way > 0) hand.edge = x;
    else if (Math.abs(off) > WIDE) { [hand.way, hand.edge] = [-hand.way, x]; rocked(); }
  };

  if (broken) return null;
  return (
    <div className="st-cradle">
      <canvas
        ref={canvas} className="st-figure" role="button" tabIndex={0} data-quiet aria-label={STRAND_WORDS[locale].figure}
        onPointerEnter={() => soundFX.prepareEggs(['holo', 'rock', 'giggle', 'like'])}
        onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); held.current = { x: event.clientX, y: event.clientY, edge: event.clientX, way: 0, moved: false }; }}
        onPointerMove={move}
        onPointerUp={() => { const hand = held.current; held.current = null; if (hand && !hand.moved) nudge(); }}
        onPointerCancel={() => { held.current = null; }}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); nudge(); } }}
      />
      {cheers > 0 && (
        <span key={cheers} className="st-likes" aria-hidden="true">
          {Array.from({ length: LIKES }, (_, i) => <ThumbsUp key={i} fill="currentColor" strokeWidth={0} style={{ '--i': i, '--x': `${Math.round(Math.sin(i * 2.4) * 74)}px` } as CSSProperties} />)}
        </span>
      )}
    </div>
  );
};
