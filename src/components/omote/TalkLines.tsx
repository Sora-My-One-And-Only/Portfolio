import { useState, type FC } from 'react';
import type { useRabbitTalk } from '../../hooks/useRabbitTalk';
import type { useRabbitVoice } from '../../hooks/useRabbitVoice';
import { Spoken } from './Spoken';

/**
 * 会話の枠の中の言葉。いつもの話と、途中で話しかけてきた声を、同じ場所に重ねておき、どちらを見せるかだけを切り替える
 * （styles/omote-talk.css）。作り直さないので、戻ってきたときに、黒塗りがもう一度塗られたり、打ち直されたりしない。
 * いちばん長い台詞の分まで場所を取り、台詞が替わっても、枠とうさぎが上下に動かないようにする。
 */
export const TalkLines: FC<{ talk: ReturnType<typeof useRabbitTalk>; voice: ReturnType<typeof useRabbitVoice>; speaking: boolean }> = ({ talk, voice, speaking }) => {
  // 声が一度も出ていないうちは、本文で話した言葉を、消えていく声として見せない。
  const [heard, setHeard] = useState(false);
  if (speaking && !heard) setHeard(true);
  return (
    <span className="omote-lines" data-voice={speaking}>
      {[talk.longest, talk.text, ...(speaking ? voice.all : [])].map((line, i) => <span key={i} className="invisible" aria-hidden="true">{line}</span>)}
      <span className="omote-line is-talk"><Spoken key={talk.text} text={talk.shown} marks={talk.marks} slips={talk.slips} spill={talk.spill} /></span>
      {heard && <span className="omote-line is-voice"><Spoken key={voice.lineKey} text={voice.shown} slips={voice.slips} /></span>}
    </span>
  );
};
