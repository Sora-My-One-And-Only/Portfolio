import { useEffect, useState, type FC } from 'react';
import { isCalm } from '../../lib/omote';

/** 1 文字を消す・書く間隔（ミリ秒） */
const STEP_MS = 70;

/** だれかが後ろから 1 文字ずつ消して、別の言葉を打ち直す。音はしない。途中で、少し迷う */
export const RetypedText: FC<{ from: string; to: string }> = ({ from, to }) => {
  const [old, next] = [[...from], [...to]];
  const [step, setStep] = useState(() => (isCalm() ? Infinity : 0));
  const done = step >= old.length + next.length;
  useEffect(() => {
    if (done) return;
    const pause = step === old.length ? 620 : step === old.length + Math.ceil(next.length / 2) ? 380 : STEP_MS;
    const timer = window.setTimeout(() => setStep(now => now + 1), pause);
    return () => window.clearTimeout(timer);
  }, [step, done, old.length, next.length]);
  if (done) return to;
  return <>{step < old.length ? old.slice(0, old.length - step).join('') : next.slice(0, step - old.length).join('')}<span className="omote-turned-caret" /></>;
};
