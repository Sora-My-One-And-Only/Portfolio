import { useEffect, useEffectEvent, useState } from 'react';
import type { ProfileTopic } from '../content/profile';
import { isCalm } from '../lib/omote';
import { soundFX } from '../lib/sound';

/** 表版の 2 階層目。profile：自己紹介（intro は「尋ね人」） / work：作品 / article：ゲーム分析の記事 */
export type OmoteView =
  | { kind: 'profile'; topic: ProfileTopic }
  | { kind: 'work'; id: string }
  | { kind: 'article'; index: number };

/** 戻るとき、画面が真っ暗になって 2 階層目を外すまで（styles/omote-dread.css の omote-uncensor と合わせる） */
const LEAVE_MS = 330;

const viewIn = (state: unknown) => (state as { omoteView?: OmoteView } | null)?.omoteView ?? null;

/**
 * 表版の 2 階層目を開く・閉じる。
 * 履歴を 1 つ積んでおき、ブラウザの「戻る」でも表版の外へ出ずに元の場所へ戻れるようにする。
 * URL は変えない（里版への直接リンクと区別が付かなくなるため）。
 */
export function useOmoteSheet() {
  const [view, setView] = useState<OmoteView | null>(null);
  /** 戻る途中で、まだ見えているページ */
  const [leaving, setLeaving] = useState<OmoteView | null>(null);
  /** 戻った回数。戻るたびに故障を最初から見せるため */
  const [left, setLeft] = useState(0);

  const show = useEffectEvent((next: OmoteView | null) => {
    if (next || view) soundFX.playDoor(Boolean(next));
    if (!next && view) {
      if (!isCalm()) setLeaving(view);
      setLeft(count => count + 1);
    } else setLeaving(null);
    setView(next);
  });

  useEffect(() => {
    // 開いたまま再読み込みすると、履歴の記録だけが残る。消さないと、次に「戻る」を押したとき前のページが開いてしまう。
    if (viewIn(history.state)) history.replaceState(null, '');
    // 画面の「戻る」もブラウザの「戻る」もここを通るので、どちらでも同じように故障する。
    const onPop = (event: PopStateEvent) => show(viewIn(event.state));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setLeaving(null), LEAVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  return {
    view,
    /** いま描くページ（戻る途中も含む） */
    drawn: view ?? leaving,
    left,
    open(next: OmoteView) {
      soundFX.playDoor(true);
      history.pushState({ omoteView: next }, '');
      setLeaving(null);
      setView(next);
    },
    close: () => history.back(),
  };
}
