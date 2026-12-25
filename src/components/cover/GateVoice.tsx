import { useRef, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { useCurtain } from '../../hooks/useCurtain';
import { useGateVoice } from '../../hooks/useGateVoice';
import { useTypingSound } from '../../hooks/useTypingSound';
import { useLanding } from '../../lib/passage/landing';
import { StudioMark } from '../common/StudioMark';

/**
 * 入口に着いた人へ、うさぎが話しかける言葉。左下の隅（狭い画面では、いちばん下）に、うさぎの顔の付いた会話の枠を出し、1 文字ずつ話して、話し終えると枠ごと消える。
 * 何を話すかは content/gate-voice.ts、いつ話すかは hooks/useGateVoice.ts。
 */
export const GateVoice: FC<{ locale: Locale; hushed: boolean }> = ({ locale, hushed }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const covered = useCurtain('mark');
  const flying = useLanding();
  const { lines, text, shown, open, present } = useGateVoice(locale, !covered && !flying, hushed);
  useTypingSound(shown, ref, !open);
  return (
    <div className="cover-voice" data-open={present || undefined}>
      <span role="status" className="sr-only">{open && text}</span>
      <div className="cover-voice-box" aria-hidden="true">
        <StudioMark frameless className="cover-voice-face" />
        <div className="cover-voice-lines">
          {lines.map(line => <p key={line} className="invisible">{line}</p>)}
          {/* まだ書いていない分も、見えないまま置いておき、書いている途中で、行がずれないようにする */}
          <p ref={ref} className="cover-voice-line" data-open={open || undefined}>{shown}<span className="invisible">{text.slice(shown.length)}</span></p>
        </div>
      </div>
    </div>
  );
};
