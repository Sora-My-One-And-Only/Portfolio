import { useEffect, useRef, type CSSProperties, type FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { INK, Inked } from '../../../lib/ghost/ink';
import { CELL, strokeOut } from '../../../lib/ghost/kanji';
import { letter, lineWidth, spellable } from '../../../lib/ghost/latin';
import { spare } from '../../../lib/ghost/spare';
import { watchView } from '../../../lib/in-view';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FACES: Record<Locale, string> = { ja: '"Yuji Boku"', zh: '"Ma Shan Zheng"', en: '"Marcellus"' };
/** 字と字の間。升の大きさに対する割合 */
const PITCH = 0.93;
/** 英字の大文字の高さと、行の高さ（px）。輪の字が、上下にはみ出す分を取る */
const [CAP, LINE, PAD] = [132, 186, 16];

/** 一度書いた題字。漢字は 1 字に 0.02 秒かかり、専用ページから戻るたびに書き直すと、入れ替わりの絵が止まるので、新しいものから 12 枚だけ取っておく */
const written = new Map<string, CanvasRenderingContext2D>();
function keep(name: string, sheet: CanvasRenderingContext2D) {
  written.delete(name);
  written.set(name, sheet);
  if (written.size > 12) written.delete(written.keys().next().value!);
}

/** 英語の題を、長さのそろう所で 2 行に分ける */
function halve(text: string) {
  const words = text.split(' ');
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  return cuts.sort((a, b) => Math.max(...a.map(lineWidth)) - Math.max(...b.map(lineWidth)))[0] ?? [text];
}

/**
 * 大きな題字。日本語と中国語は、書体の字を筆の跡に直し、英語は、題名と同じ骨組みの字を、筆で書く。
 * vertical なら縦に並べる（英語は、単語ごとに行を分ける）。wrap なら、英語を 2 行に分ける。字そのものは、読み上げと検索のために、文字でも置いておく。
 */
export const GhostTitle: FC<{ text: string; locale: Locale; vertical?: boolean; wrap?: boolean; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; ink?: readonly number[] }> = ({ text, locale, vertical = false, wrap = false, as: Tag = 'h2', className = '', delay = 0, ink = INK }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLHeadingElement>(null);
  const latin = spellable(text), chars = [...text.replace(/\s/g, '')];
  const lines = latin ? (vertical ? text.split(' ') : wrap ? halve(text) : [text]) : [];
  const [w, h] = latin
    ? [Math.ceil(Math.max(...lines.map(lineWidth)) * CAP) + PAD * 2, lines.length * LINE]
    : vertical ? [CELL, Math.ceil((chars.length * PITCH + 1 - PITCH) * CELL)] : [Math.ceil((chars.length * PITCH + 1 - PITCH) * CELL), CELL];

  useEffect(() => {
    const canvas = ref.current!;
    const name = [text, locale, vertical, wrap].join('|');
    let gone = false, raf = 0, timer = 0, sheet: Inked | null = null, seen = false, begun = false;
    const write = () => {
      // ページを離れる瞬間は、片付けより先に、要素が消えていることがある
      if (!sheet || !seen || gone || !root.current) return;
      root.current.dataset.inked = '';
      const from = performance.now() + (calm ? 0 : delay), long = 520 + Math.min(1500, chars.length * 170);
      const step = (now: number) => {
        const share = calm ? 1 : (now - from) / long;
        sheet!.to(share);
        if (share < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const draw = async () => {
      const back = document.createElement('canvas');
      [back.width, back.height] = [w, h];
      const ctx = back.getContext('2d', { willReadFrequently: true })!;
      if (latin) lines.forEach((line, i) => letter(ctx, line, PAD, i * LINE + (LINE - CAP) / 2, CAP, [i / lines.length, (i + 1) / lines.length], 3 + i * 7));
      else {
        await document.fonts.load(`${CELL}px ${FACES[locale]}`, text);
        for (const [i, char] of chars.entries()) {
          if (gone) return null;
          const glyph = strokeOut(char, `${FACES[locale]}, serif`, { seed: i * 3 + char.charCodeAt(0) % 11, dry: [0.34, 0.62, 0.5, 0.78][i % 4], when: [i / chars.length, (i + 1) / chars.length], upright: !vertical });
          ctx.drawImage(glyph, vertical ? 0 : i * CELL * PITCH, vertical ? i * CELL * PITCH : 0);
          // 1 字ずつ、画面を止めないように休みながら作る。まだ見えていない題字は、もっとゆっくりでいい
          await new Promise(next => { timer = window.setTimeout(next, seen ? 0 : 50); });
        }
      }
      return ctx;
    };
    const make = async () => {
      if (begun || gone) return;
      begun = true;
      const drawn = written.get(name) ?? await draw();
      if (!drawn || gone) return;
      keep(name, drawn);
      [canvas.width, canvas.height] = [w, h];
      sheet = new Inked(drawn, canvas.getContext('2d')!, [ink]);
      write();
    };
    spare(() => void make());
    const view = watchView(entry => { if (entry.isIntersecting && !seen) { seen = true; void make(); write(); } }, { threshold: 0.3 });
    view.observe(canvas);
    return () => { gone = true; cancelAnimationFrame(raf); clearTimeout(timer); view.disconnect(); };
  }, [text, locale, vertical, wrap, delay]);

  return (
    <Tag ref={root} className={`gh-title ${className}`} data-upright={vertical && !latin ? '' : undefined} data-latin={latin ? '' : undefined}>
      <span>{text}</span>
      <canvas ref={ref} aria-hidden="true" style={{ '--w': w / (latin ? CAP : CELL), '--h': h / (latin ? CAP : CELL) } as CSSProperties} />
    </Tag>
  );
};
