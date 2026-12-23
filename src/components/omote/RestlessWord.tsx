import type { CSSProperties, FC } from 'react';

/** 1 周の長さ（秒）。ばらばらの長さにして、同じ間合いで変わらないようにする */
const CYCLES = [15, 19, 13, 17, 21];

/** 明かりが割れたあとの「REPORT」。restless の文字だけが、ときどき別の姿（鏡写し・逆さ・別の書体や太さ・色）になる。動きは styles/omote-restless.css */
export const RestlessWord: FC<{ children: string; restless: string; row: number }> = ({ children, restless, row }) => (
  <span className="omote-restless">
    <span className="sr-only">{children}</span>
    {[...children].map((letter, i) => {
      if (letter !== restless) return <span key={i} aria-hidden="true">{letter}</span>;
      const seat = row * 2 + (i ? 1 : 0);
      const cycle = CYCLES[seat % CYCLES.length];
      return (
        <span key={i} aria-hidden="true" className="omote-restless-letter">
          <i data-look={seat % 3}
            // 途中から始めておくと、暗くなってすぐ、どれかが変わる。
            style={{ '--turn-cycle': `${cycle}s`, '--turn-from': `${-((seat * 4.7) % cycle).toFixed(1)}s` } as CSSProperties}>{letter}</i>
        </span>
      );
    })}
  </span>
);
