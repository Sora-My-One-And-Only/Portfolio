import type { CSSProperties, FC } from 'react';

/** 1 周の長さ（秒）。ばらばらの長さにして、同じ間合いで変わらないようにする */
const CYCLES = [15, 19, 13, 17, 21];
/** 明かりがある間は、この倍の長さにして、一瞬だけ変える */
const RARE = 6;

/** 記事の一覧の「REPORT」。restless の文字だけが、ときどき別の姿（鏡写し・逆さ・別の書体や太さ・色）になる。rare（明かりがある間）は、ごくたまに、一瞬だけ。動きは styles/omote-restless.css */
export const RestlessWord: FC<{ children: string; restless: string; row: number; rare: boolean }> = ({ children, restless, row, rare }) => (
  <span className="omote-restless" data-rare={rare}>
    <span className="sr-only">{children}</span>
    {[...children].map((letter, i) => {
      if (letter !== restless) return <span key={i} aria-hidden="true">{letter}</span>;
      const seat = row * 2 + (i ? 1 : 0);
      const cycle = CYCLES[seat % CYCLES.length] * (rare ? RARE : 1);
      return (
        <span key={i} aria-hidden="true" className="omote-restless-letter">
          <i data-look={seat % 3}
            // 途中から、ばらばらに始めておくと、いつ見ても、しばらくすればどれかが変わる。
            style={{ '--turn-cycle': `${cycle}s`, '--turn-from': `${(-((seat * 0.382) % 1) * cycle).toFixed(1)}s` } as CSSProperties}>{letter}</i>
        </span>
      );
    })}
  </span>
);
