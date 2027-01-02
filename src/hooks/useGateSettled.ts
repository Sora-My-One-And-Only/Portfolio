import { useEffect, useState } from 'react';
import { useLanding } from '../lib/passage/landing';
import { useCurtain } from './useCurtain';

/** 標志が落ち着いてから、まわりのボタンを出す（ミリ秒） */
const APPEARS_MS = 1500;

/** 宇宙の入口で、真ん中の標志が、もう落ち着いたか。幕切れや、世界から戻る絵がかかっている間は、まだ落ち着いていない */
export function useGateSettled() {
  const covered = useCurtain('mark');
  const flying = useLanding();
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (covered || flying) return;
    const timer = window.setTimeout(() => setSettled(true), APPEARS_MS);
    return () => window.clearTimeout(timer);
  }, [covered, flying]);
  return settled && !covered && !flying;
}
