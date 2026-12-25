import type { CSSProperties, FC } from 'react';
import { PIECES, type Piece } from '../../../lib/scene/kratos-pieces';

/** 壁の彫り物の置き場所。絵は、この場所と大きさに合わせて、うしろの壁（lib/scene/kratos-wall.ts）が彫る。lit で光が灯り、over は大蛇の胴の上に重ねる */
export const Relief: FC<{ piece: Piece; className?: string; lit?: boolean; over?: boolean; style?: CSSProperties }> = ({ piece, className = '', lit, over, style }) => (
  <i aria-hidden="true" className={`kr-relief ${className}`} data-relief={piece} data-lit={lit ? '' : undefined} data-over={over ? '' : undefined} style={{ aspectRatio: `${PIECES[piece][4] - 2} / ${PIECES[piece][5] - 2}`, ...style }} />
);
