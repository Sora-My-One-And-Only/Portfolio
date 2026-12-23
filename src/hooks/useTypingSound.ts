import { useEffect, useRef, type RefObject } from 'react';
import { soundFX } from '../lib/sound';

/**
 * shown の文字が増えるたびに、打つ音を鳴らす。言いかけて消すときは、消す音にする。
 * 押されて残りをいっぺんに出したときや、別の台詞に入れ替わったときは鳴らさない。boxRef が画面の外にある間と、quiet の間も鳴らさない。
 */
export function useTypingSound(shown: string, boxRef: RefObject<HTMLElement | null>, quiet = false) {
  const before = useRef(shown);

  useEffect(() => {
    const last = before.current;
    before.current = shown;
    if (quiet) return;
    const erasing = shown.length < last.length;
    const [short, long] = erasing ? [shown, last] : [last, shown];
    if (short === long || !long.startsWith(short) || [...long].length - [...short].length !== 1) return;
    // 間や空白では、手が止まっている。
    if (!long.slice(short.length).trim() || document.hidden) return;
    // 2 階層目が上に重なっている間は、会話の枠が隠れている。
    if (document.querySelector('.omote-sheet')) return;
    const box = boxRef.current?.getBoundingClientRect();
    if (box && box.bottom > 0 && box.top < window.innerHeight) soundFX.playKey(erasing);
  }, [shown, boxRef, quiet]);
}
