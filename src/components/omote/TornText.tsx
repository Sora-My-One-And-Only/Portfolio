import { useEffect, useRef, useState, type FC } from 'react';
import { isCalm } from '../../lib/omote';

/** 乱れの 1 コマの長さ */
const STEP_MS = 46;
/** 別の言葉が出るようになる段階 */
const SLIP_FROM = 3;

/**
 * 映像の信号が乱れたように、横の帯ごとに裂け、色がずれる文章。level（0〜6）が上がるほど、激しく、間を置かずに起きる。
 * 後半では、乱れた一瞬だけ、言うつもりのなかった言葉（slips）が混ざる。
 */
export const TornText: FC<{ text: string; level: number; slips: readonly string[] }> = ({ text, level, slips }) => {
  const noise = useRef<SVGFETurbulenceElement>(null);
  const tear = useRef<SVGFEDisplacementMapElement>(null);
  const red = useRef<SVGFEOffsetElement>(null);
  const cyan = useRef<SVGFEOffsetElement>(null);
  const [slip, setSlip] = useState('');

  useEffect(() => {
    if (!level) return;
    const shape = (amount: number, split: number) => {
      noise.current?.setAttribute('seed', String(Math.floor(Math.random() * 999)));
      noise.current?.setAttribute('baseFrequency', `0.001 ${(0.02 + Math.random() * 0.09).toFixed(3)}`);
      tear.current?.setAttribute('scale', amount.toFixed(1));
      red.current?.setAttribute('dx', (-split).toFixed(1));
      cyan.current?.setAttribute('dx', split.toFixed(1));
    };
    const rest = () => shape(level * 1.5, level * 0.28);
    rest();
    if (isCalm()) return;

    let timer = 0;
    const burst = (left: number) => {
      if (left <= 0) {
        setSlip('');
        rest();
        timer = window.setTimeout(() => burst(3 + Math.floor(Math.random() * (2 + level))), (2600 / level) * (0.5 + Math.random()));
        return;
      }
      const strength = Math.random();
      shape(12 + level * 20 * strength, 1 + level * 1.3 * strength);
      const slipping = level >= SLIP_FROM && Math.random() < 0.05 * (level - 1);
      setSlip(slipping ? slips[Math.floor(Math.random() * slips.length)] : '');
      // 別の言葉は、読み取れるぎりぎりの長さだけ見せる。
      timer = window.setTimeout(() => burst(left - 1), slipping ? STEP_MS * 3 : STEP_MS);
    };
    burst(5 + level);
    return () => {
      window.clearTimeout(timer);
      setSlip('');
    };
  }, [level, text, slips]);

  return (
    <span className="relative inline-block" aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <filter id="omote-torn" x="-20%" y="-30%" width="140%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence ref={noise} type="fractalNoise" baseFrequency="0.001 0.05" numOctaves="2" result="noise" />
          {/* 横方向だけを、いくつかの決まった幅でずらす。真ん中の値（0.5）は動かない */}
          <feColorMatrix in="noise" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 1" />
          <feComponentTransfer result="bands"><feFuncR type="discrete" tableValues="0 0.1 0.25 0.4 0.5 0.5 0.6 0.75 0.9 1" /></feComponentTransfer>
          <feDisplacementMap ref={tear} in="SourceGraphic" in2="bands" scale="0" xChannelSelector="R" yChannelSelector="G" result="torn" />
          <feFlood floodColor="var(--glitch-red)" floodOpacity="0.85" /><feComposite in2="torn" operator="in" />
          <feOffset ref={red} dx="0" result="red" />
          <feFlood floodColor="var(--glitch-cyan)" floodOpacity="0.7" /><feComposite in2="torn" operator="in" />
          <feOffset ref={cyan} dx="0" result="cyan" />
          <feMerge><feMergeNode in="red" /><feMergeNode in="cyan" /><feMergeNode in="torn" /></feMerge>
        </filter>
      </svg>
      <span className="block text-balance" style={level ? { filter: 'url(#omote-torn)' } : undefined}>
        <span className={slip ? 'invisible' : undefined}>{text}</span>
        {slip && <span className="absolute inset-0 grid place-items-center text-[1.35em] whitespace-nowrap text-[var(--c-accent)]">{slip}</span>}
      </span>
    </span>
  );
};
