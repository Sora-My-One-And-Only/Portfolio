import { useEffect, useMemo, useState } from 'react';
import { typingSteps } from '../lib/typing';

/** 台詞を打ち出す。lineKey が変わるたびに最初から打ち直す。instant では打つ動きを見せない。paused の間は、書きかけのまま手を止める */
export function useTyping(lineKey: string, say: string, draft: string | undefined, instant: boolean, paused = false) {
  const key = `${lineKey}|${say}`;
  const steps = useMemo(() => typingSteps(say, draft), [say, draft]);
  const [state, setState] = useState({ key, step: 0 });
  if (state.key !== key) setState({ key, step: 0 });

  const last = steps.length - 1;
  const step = instant ? last : state.key === key ? Math.min(state.step, last) : 0;
  const done = step >= last;

  useEffect(() => {
    if (done || paused) return;
    const timer = window.setTimeout(() => setState({ key, step: step + 1 }), steps[step].wait);
    return () => window.clearTimeout(timer);
  }, [done, paused, key, step, steps]);

  return { shown: steps[step].shown, done, finish: () => setState({ key, step: last }) };
}
