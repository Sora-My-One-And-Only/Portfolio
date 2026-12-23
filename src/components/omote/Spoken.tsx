import type { CSSProperties, FC } from 'react';
import type { Slip } from '../../lib/broken-line';
import type { Mark } from '../../lib/marked-text';
import { OPEN_MS, type Spill } from '../../lib/spill';

/**
 * うさぎの台詞の表示。█ は、別の字が見えかけてから黒く塗りつぶされる。
 * spill は、言いかけて止まったあとに、黒塗りで出てくる続き。一度だけ開いて、下の言葉が見える。
 * marks の範囲は、書かれたあとに色が変わる。slips の範囲は、書き終えたあと、一瞬だけ別の言葉に化ける。
 */
export const Spoken: FC<{ text: string; marks?: readonly Mark[]; slips?: readonly Slip[]; spill?: Spill | null }> = ({ text, marks = [], slips = [], spill }) => {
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
      {spill && (
        <>
          {/^\s/.test(spill.line) && ' '}
          <span className="omote-ink" data-said={spill.open ? spill.line.trim() : undefined} style={{ '--said-for': `${OPEN_MS}ms` } as CSSProperties}>
            <span className="inline-block">{Array.from({ length: spill.bars }, (_, i) => <i key={i} className="omote-erase" />)}</span>
          </span>
        </>
      )}
    </span>
  );
};
