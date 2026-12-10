/**
 * 言語を切り替えるときの演出。今の文字をぼかして消し、言語を入れ替えてから、新しい文字をぼかしから浮かび上がらせる。
 * 見た目は styles/locale-transition.css（html に locale-out / locale-in を付けて切り替える）。
 * 動きを減らす設定の人には演出なしで、すぐに切り替える。
 */

/** 消えるまでの時間（styles/locale-transition.css の locale-out と合わせる） */
const OUT_MS = 140;
/** 浮かび上がるまでの時間（styles/locale-transition.css の locale-in と合わせる） */
const IN_MS = 420;

let inTimer = 0;

export function runLocaleTransition(apply: () => void) {
  const root = document.documentElement;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }

  window.clearTimeout(inTimer);
  root.classList.remove('locale-in');
  root.classList.add('locale-out');

  window.setTimeout(() => {
    apply();
    // React が新しい言語で描き終えた次のフレームで、浮かび上がる側へ切り替える
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        root.classList.remove('locale-out');
        root.classList.add('locale-in');
        inTimer = window.setTimeout(() => root.classList.remove('locale-in'), IN_MS);
      })
    );
  }, OUT_MS);
}
