import type { FC } from 'react';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import { StudioMark } from '../common/StudioMark';
import { Spoken } from './Spoken';

/** 本文の上に飛び出してきて、話し終えると消える、うさぎの台詞の枠 */
export const RabbitVoice: FC<{ voice: ReturnType<typeof useRabbitVoice> }> = ({ voice: { open, text, shown, slips } }) => (
  <div className="omote-voice" data-open={open}>
    <StudioMark className="w-10 h-10 shrink-0" />
    <span role="status" className="sr-only">{open && text.replace(/█+/g, '—')}</span>
    {/* 残りの文字も見えないまま置いておき、打っている途中で枠の幅が変わらないようにする */}
    <span aria-hidden="true"><Spoken key={text} text={shown} slips={slips} /><span className="invisible">{[...text].slice([...shown].length).join('')}</span></span>
  </div>
);
