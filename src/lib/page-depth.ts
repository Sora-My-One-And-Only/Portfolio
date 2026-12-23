/** ページのどこまで下りたか（0 = いちばん上、1 = いちばん下） */
export function pageDepth() {
  const room = document.documentElement.scrollHeight - window.innerHeight;
  return room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
}

/**
 * スクロールのたびに onChange を呼ぶ。別のタブとの行き来と、最初の操作でも呼ぶ
 * （開いた直後は音を出せないので、音を鳴らす側が、操作のたびに試せるように）。
 */
export function watchDepth(onChange: () => void) {
  onChange();
  window.addEventListener('scroll', onChange, { passive: true });
  document.addEventListener('visibilitychange', onChange);
  window.addEventListener('click', onChange);
  window.addEventListener('keydown', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    document.removeEventListener('visibilitychange', onChange);
    window.removeEventListener('click', onChange);
    window.removeEventListener('keydown', onChange);
  };
}
