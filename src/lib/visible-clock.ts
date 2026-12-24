/** ページが見えていた間だけ進む時計（ミリ秒）。別のタブにいた時間を「ここを見ていた」と数えないために使う */
let hiddenFor = 0;
let hiddenAt: number | null = null;
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt ??= performance.now();
    else if (hiddenAt !== null) {
      hiddenFor += performance.now() - hiddenAt;
      hiddenAt = null;
    }
  });
}
export const visibleNow = () => (hiddenAt ?? performance.now()) - hiddenFor;
