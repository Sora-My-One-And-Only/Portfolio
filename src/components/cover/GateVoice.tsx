import { useRef, type FC } from 'react';
import type { Locale } from '../../content/interface-copy';
import { useCurtain } from '../../hooks/useCurtain';
import { useGateVoice } from '../../hooks/useGateVoice';
import { useTypingSound } from '../../hooks/useTypingSound';
import { useLanding } from '../../lib/passage/landing';

/**
 * 入口に着いた人へ、うさぎが話しかける言葉。標志のすぐ下に、枠を付けずに 1 文字ずつ出し、話し終えると消える。
 * 何を話すかは content/gate-voice.ts、いつ話すかは hooks/useGateVoice.ts。
 */
export const GateVoice: FC<{ locale: Locale; hushed: boolean }> = ({ locale, hushed }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const covered = useCurtain('mark');
  const flying = useLanding();
  const { text, shown, open } = useGateVoice(locale, !covered && !flying, hushed);
  useTypingSound(shown, ref, !open);
  return (
    <div className="cover-voice" data-open={open || undefined}>
      <span role="status" className="sr-only">{open && text}</span>
      {/* まだ書いていない分も、見えないまま置いておき、書いている途中で、行や真ん中がずれないようにする */}
      <p ref={ref} aria-hidden="true">{shown}<span className="invisible">{text.slice(shown.length)}</span></p>
    </div>
  );
};
