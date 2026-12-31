import type { FC } from 'react';
import { ArrowRight, BookOpen, Play } from 'lucide-react';
import type { Locale } from '../../../content/interface-copy';
import { EDITORIAL_COPY } from '../../../content/site-copy';
import { PLAY_COPY } from '../../../content/works/copy';
import { soundFX } from '../../../lib/sound';

/** 作品の見開きの終わりに置くボタン：企画書を読む（または、遊ぶ）と、作品の詳しいページへ */
export const WorkActions: FC<{ locale: Locale; pages?: number; onRead?: () => void; onPlay?: () => void; onOpen: () => void }> = ({ locale, pages = 0, onRead, onPlay, onOpen }) => (
  <div className="bk-actions">
    {onRead && pages > 0 && (
      <button type="button" className="bk-btn" data-main onMouseEnter={() => soundFX.playBlip(580)} onClick={onRead}>
        <BookOpen aria-hidden="true" />{PLAY_COPY[locale].readProposal(pages)}
      </button>
    )}
    {onPlay && (
      <button type="button" className="bk-btn" data-main onMouseEnter={() => soundFX.playBlip(580)} onClick={onPlay}>
        <Play aria-hidden="true" />{PLAY_COPY[locale].play}
      </button>
    )}
    <button type="button" className="bk-btn" onMouseEnter={() => soundFX.playBlip(620)} onClick={onOpen}>
      {EDITORIAL_COPY[locale].openSpec}<ArrowRight aria-hidden="true" />
    </button>
  </div>
);
