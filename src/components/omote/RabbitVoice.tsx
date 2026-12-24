import { useState, type FC } from 'react';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import { StudioMark } from '../common/StudioMark';
import { Spoken } from './Spoken';

/**
 * 本文の上に飛び出してきて、話し終えると消える、うさぎの台詞の枠。
 * onCover の間は出さない（会話の枠の中で話す。TalkLines）。表紙へ戻ったときに、ぷつりと消えないよう、部品は置いたままにして、消える動きを見せる。
 */
export const RabbitVoice: FC<{ voice: ReturnType<typeof useRabbitVoice>; onCover: boolean }> = ({ voice: { open, text, shown, slips, all, lineKey }, onCover }) => {
  const here = Boolean(open) && !onCover;
  /** この枠で、いちばん最近話した言葉があるか。表紙で話した声が終わったときは、ここでは消える動きをしない */
  const [used, setUsed] = useState(false);
  if (here && !used) setUsed(true);
  if (open && onCover && used) setUsed(false);
  return (
    <div className="omote-voice" data-open={here || (used ? false : undefined)}>
      <StudioMark className="w-10 h-10 shrink-0" />
      <span role="status" className="sr-only">{here && text.replace(/█+/g, '—')}</span>
      {/* いちばん長い台詞の分だけ場所を取り、打っている途中や、次の台詞に移ったときに、枠の大きさが変わらないようにする */}
      <span aria-hidden="true" className="grid *:[grid-area:1/1]">
        {all.map((line, i) => <span key={i} className="invisible">{line}</span>)}
        <Spoken key={lineKey} text={shown} slips={slips} />
      </span>
    </div>
  );
};
