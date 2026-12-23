import { useContext, type FC, type ReactNode } from 'react';
import { TurnedContext } from '../../lib/turned';

/** 使ったあと（hooks/useTurned.ts）に、一度だけ裂けて、別の言葉に変わる文。読み上げには、いつもの言葉を残す */
export const TurnedText: FC<{ id: string; now: ReactNode; children: ReactNode }> = ({ id, now, children }) => (
  useContext(TurnedContext).has(id) ? (
    <><span className="sr-only">{children}</span><span className="omote-turned" aria-hidden="true">{now}</span></>
  ) : children
);
