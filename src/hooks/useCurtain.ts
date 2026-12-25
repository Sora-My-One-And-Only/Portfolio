import { useEffect, useState } from 'react';
import { curtain } from '../lib/curtain';

/** 幕切れの絵が、入口のこの部分を、まだ覆っているか（lib/curtain.ts） */
export function useCurtain(part: Parameters<typeof curtain.covers>[0]) {
  const [down, setDown] = useState(() => curtain.covers(part));
  useEffect(() => {
    if (!curtain.covers(part)) setDown(false);
    return curtain.onRaise(part, () => setDown(false));
  }, [part]);
  return down;
}
