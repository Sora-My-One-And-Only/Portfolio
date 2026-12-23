import { useEffect, useRef, useState } from 'react';
import { claimOmen } from '../lib/omens';
import type { OmoteView } from './useOmoteSheet';

/** 作品をいくつ開いたら、1 つ増えるか */
const OPENED = 2;
/** カードが横に 2 枚以上並ぶ幅。空いている所に増えるので、ほかの並びが動かない */
const WIDE = 640;

/** 作品の一覧を隠している間に、一覧に 1 つ増やしておく。戻ってきた人が、数の違いに気づくかどうかは分からない */
export function useExtraWork(view: OmoteView | null) {
  const [here, setHere] = useState(false);
  const opened = useRef(0);
  useEffect(() => {
    if (!view) return;
    if (view.kind === 'work') opened.current += 1;
    // 次に何かを開いたら、見られないうちに片づける。
    setHere(view.kind === 'work' && opened.current >= OPENED && window.innerWidth >= WIDE && claimOmen('extra'));
  }, [view]);
  return { here, clear: () => setHere(false) };
}
