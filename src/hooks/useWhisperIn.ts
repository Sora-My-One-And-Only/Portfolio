import { useEffect, useEffectEvent } from 'react';
import type { WhisperPlace } from '../content/omote/whispers';

/** 話しかける。同じ場所では 1 回だけ */
export type Whisper = (place: WhisperPlace) => void;

/** 開くときの故障（styles/omote-dread.css の 1.5 秒）が終わって、ページが見えてから話しかける */
const ENTER_MS = 1900;

/** 2 階層目のページを開いて少しすると、うさぎが話しかける。place が null のページでは黙っている */
export function useWhisperIn(place: WhisperPlace | null, whisper?: Whisper) {
  const start = useEffectEvent(() => { if (place) whisper?.(place); });
  useEffect(() => {
    if (!place) return;
    const timer = window.setTimeout(() => start(), ENTER_MS);
    return () => window.clearTimeout(timer);
  }, [place]);
}
