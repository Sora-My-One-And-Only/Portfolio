import type { FC } from 'react';
import type { Slip } from '../../lib/broken-line';
import type { Mark } from '../../lib/marked-text';

/**
 * うさぎの台詞の表示。█ は、別の字が見えかけてから黒く塗りつぶされる。
 * marks の範囲は、書かれたあとに色が変わる。slips の範囲は、書き終えたあと、一瞬だけ別の言葉に化ける。
 */
export const Spoken: FC<{ text: string; marks?: readonly Mark[]; slips?: readonly Slip[] }> = ({ text, marks = [], slips = [] }) => {
  const letters = [...text];
  return (
    <span aria-hidden="true">
      {letters.map((letter, i) => {
        const slip = slips.find(({ from, to }) => i >= from && i < to);
        if (slip) {
          return i === slip.from && (
            <span key={i} className="omote-slip" data-other={letters.length >= slip.to ? slip.other : undefined}>{letters.slice(i, slip.to).join('')}</span>
          );
        }
        if (letter === '█') return <i key={i} className="omote-erase" />;
        return marks.some(([from, to]) => i >= from && i < to) ? <span key={i} className="omote-mark">{letter}</span> : letter;
      })}
    </span>
  );
};
