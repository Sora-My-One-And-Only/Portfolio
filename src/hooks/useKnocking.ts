import { useEffect, useRef } from 'react';
import { LAUGHS } from '../lib/audio/ghost-girl';
import { preload } from '../lib/audio/samples';
import { atCover } from '../lib/omote';
import { soundFX } from '../lib/sound';

/** 笑い声が混ざるボタン。会話を進める枠は、読むたびに押すので除く。うさぎは、押すと別の音がするので除く。「戻る」は扉の音がするので除く */
const BUTTON = 'button:not(.omote-talk, .omote-rabbit-pose, [data-back])';
/** 2 階層目の中の小さなボタン（タブ・企画書のページ送りなど）。最初の 1 回で必ず笑う */
const SMALL_BUTTON = '.omote-sheet button';
/** 鍵のかかった項目 */
const SHUT = '[data-shut]';
/** 一度笑ってから、次に笑うまでに押される回数。いつ来るか読めないように、毎回選び直す（続けて押しても 45 秒は空ける） */
const nextLaugh = () => 10 + Math.floor(Math.random() * 9);

/**
 * 表版では、どこを押しても扉を叩く音にする。紙の音は、表版の間は鳴らさない（lib/sound.ts の setScene）。
 * 表紙では、選択肢などのボタンだけを叩く音にする（話を進めるたびに鳴ると、台詞を打つ音とぶつかるため）。
 * 鍵のかかった項目だけは、叩く音の代わりに、鍵が引っかかる音がする。
 * 明かりが割れたあと（haunted）のボタンは、決まっていない回数ごとに、後ろで女の子が笑う。
 */
export function useKnocking(active: boolean, haunted: boolean) {
  const untilLaugh = useRef(nextLaugh());
  const greeted = useRef(false);

  useEffect(() => {
    if (!active) return;
    if (haunted) preload(LAUGHS);
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const shut = target?.closest(SHUT);
      const button = !shut && target?.closest(BUTTON);
      const cover = !target?.closest('.omote-sheet') && atCover();
      const small = Boolean(button && button.matches(SMALL_BUTTON));
      // キーボードで押したときは座標が無いので、真ん中から鳴らす。
      const pan = event.detail ? (event.clientX / window.innerWidth) * 2 - 1 : 0;
      // 押した先の処理が済んでから鳴らす。音を切るボタンを押したときに、鳴らさないため。
      window.setTimeout(() => {
        if (shut) soundFX.playLock(pan);
        else if (button || !cover) soundFX.playKnock();
        if (!button || !haunted || cover) return;
        untilLaugh.current -= 1;
        if (small && !greeted.current) untilLaugh.current = 0;
        // 音を切っているか、間が空いていなくて鳴らせなかったときは、次に押したときへ持ち越す。
        if (untilLaugh.current > 0 || !soundFX.playLaugh()) return;
        untilLaugh.current = nextLaugh();
        if (small) greeted.current = true;
      });
    };
    // 途中で伝わるのを止める部品があるので、いちばん外側で先に受け取る。
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
  }, [active, haunted]);
}
