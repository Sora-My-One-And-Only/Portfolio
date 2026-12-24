import type { FC } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Locale } from '../../content/interface-copy';
import { EXTENDED_COPY } from '../../content/section-copy';
import { WORLD_COPY } from '../../content/worlds';

/** お礼の章に置くボタン：先頭へ戻る・標志の画面へ戻る */
export const WorldEndingActions: FC<{ locale: Locale; onTop: () => void; onLeave: () => void }> = ({ locale, onTop, onLeave }) => (
  <div className="world-actions">
    <button type="button" className="btn-3d-primary" onClick={onTop}><ArrowUp className="h-4 w-4" strokeWidth={1.8} />{EXTENDED_COPY[locale].replayBtn}</button>
    <button type="button" className="btn-3d-secondary" onClick={onLeave}>{WORLD_COPY[locale].leave}</button>
  </div>
);
