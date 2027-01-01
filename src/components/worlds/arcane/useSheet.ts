import { useEffect, type RefObject } from 'react';
import { watchNotes } from '../../../lib/scene/arcane-notes';
import { flooded } from '../../../lib/scene/arcane-paper';
import { CHAPTERS, WIDE, home, poseOf, sheet, strength } from '../../../lib/scene/arcane-sheet';

/** 紙が止まったとみなすまで（ミリ秒） */
const REST_MS = 160;
/** 放たれた色が、章の文字のあたりまで届くころ（0〜1） */
const REACHED = 0.43;

/**
 * 章の部品を、うしろの紙と一緒に動かす。どの章も、紙の上の決まった場所と向きに書いてあって、紙を回すと、次の章がまっすぐになる。
 * 部品には、いまの章（data-here）・一度でも着いたか（data-seen。文字が書かれていく合図）を付ける
 */
export function useSheet(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = root.current!, stages = CHAPTERS.map(id => page.querySelector<HTMLElement>(`#${id} > .ac-stage`)), off = watchNotes(page);
    let previousWide: boolean | undefined;
    let raf = 0, before = '', movedAt = 0, free = false;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      // 遠ざかって、放たれた色が届いたら、章の文字も、線と同じように白く残る（縦に流れる画面では、章の文字は紙の上のままなので、変えない）
      if (free !== (WIDE.matches && flooded() > REACHED)) page.toggleAttribute('data-free', free = !free);
      const now = sheet(), key = [now.at, now.x, now.y, now.turn, now.unit, now.wide, innerHeight, now.tops].join();
      if (key === before) {
        // 遠ざかって止まったら、小さくなった大きさで描き直させる（大きな絵を 5 分の 1 に縮めたままだと、細い字がちぎれる）
        if (movedAt && time - movedAt > REST_MS) { movedAt = 0; if (now.wide && now.at > 4.9) stages.slice(0, 5).forEach(stage => { if (stage) stage.style.willChange = ''; }); }
        return;
      }
      before = key;
      movedAt = time;
      stages.forEach((stage, i) => {
        if (!stage) return;
        stage.toggleAttribute('data-here', Math.round(now.at) === i);
        if (!stage.hasAttribute('data-seen') && (now.tops ? now.tops[i] < innerHeight * 0.84 : now.at > i - 0.45)) stage.setAttribute('data-seen', '');
        if (!now.wide && previousWide === false) return;
        // ちょうどその章にいるときは、変形を外す（文字がいちばんくっきり出る）
        const own = home(i), still = !now.wide || (now.unit === own.unit && now.turn === own.turn && now.x === own.x);
        stage.style.transform = still ? '' : poseOf(i, now);
        // 紙が回る間は、章を 1 枚の絵のまま動かす（そうしないと、ブラウザが 1 コマごとに、章の文字をぜんぶ描き直して、つかえる）
        stage.style.willChange = now.wide ? 'transform' : '';
        const far = now.wide ? strength(i, now) : 1;
        stage.style.opacity = far < 1 ? far.toFixed(3) : '';
      });
      // 表紙の両脇の書きこみは、作品と連絡先の区画の上にある。表紙を離れたら、消えていく
      previousWide = now.wide;
      stages[0]?.toggleAttribute('data-near', !now.wide || (now.at < 0.3 && (now.leap?.done ?? 1) > 0.75));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); off(); };
  }, [root]);
}
