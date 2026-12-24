import { useContext, type FC, type ReactNode } from 'react';
import { TurnedContext, turnOf } from '../../lib/turned';
import { RetypedText } from './RetypedText';

/** 使ったあと（hooks/useTurned.ts）に、一度だけ、別の言葉に変わる文。変わり方は、ものごとに違う（lib/turned.ts）。読み上げには、いつもの言葉を残す */
export const TurnedText: FC<{ id: string; now: ReactNode; children: ReactNode }> = ({ id, now, children }) => {
  if (!useContext(TurnedContext).has(id)) return children;
  const way = turnOf(id);
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="omote-turned" data-way={way} aria-hidden="true">
        {way === 'retype' && typeof now === 'string' && typeof children === 'string' ? <RetypedText from={children} to={now} /> : now}
        {way !== 'rip' && way !== 'retype' && <span className="omote-turned-old">{children}</span>}
        {way === 'pencil' && (
          <svg className="omote-turned-pencil" viewBox="0 0 100 20" preserveAspectRatio="none">
            {/* 前の言葉を消した線は、紙に残ったまま。新しい言葉は、その上から書かれている */}
            <path d="M-1 12 L9 5 L13 15 L23 4 L28 16 L38 5 L42 14 L53 4 L58 15 L68 6 L72 16 L83 4 L87 14 L101 6" />
          </svg>
        )}
      </span>
    </>
  );
};
