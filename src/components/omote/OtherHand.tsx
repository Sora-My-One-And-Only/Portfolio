import { useRef, type FC } from 'react';
import { useOtherHand } from '../../hooks/useOtherHand';
import { ARROW_PATH } from '../../lib/cursor-shape';
import { PEN_BOX, STROKES, strokePath } from '../../lib/pen';

/** 「メールを送る」を何度も押すと出てくる、だれかのマウスと、その書いた文字。動かし方は hooks/useOtherHand.ts、見た目は styles/omote-cursor.css */
export const OtherHand: FC<{ active: boolean; /** 代わりに書くことになった回数 */ offers: number; onOffer: () => void; /** 書き始める前に、表紙まで逃げた。話せたら true を返す */ onFled: () => boolean }> = ({ active, offers, onOffer, onFled }) => {
  const board = useRef<HTMLDivElement>(null);
  useOtherHand(board, active, offers, onOffer, onFled);
  return (
    <div ref={board} className="other-hand" aria-hidden="true" style={{ aspectRatio: `${PEN_BOX.width} / ${PEN_BOX.height}` }}>
      <svg viewBox={`0 0 ${PEN_BOX.width} ${PEN_BOX.height}`} className="w-full h-full overflow-visible">
        {STROKES.map((stroke, i) => <path key={i} data-stroke d={strokePath(stroke)} pathLength={1} />)}
      </svg>
      <svg className="second-cursor" width="18" height="22" viewBox="0 0 18 22">
        <path d={ARROW_PATH} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
