import { SEAMS, whereAmI } from '../scene/runner';

/**
 * 空の航海の、いまの場所。縦のスクロールを、横へ渡る動きに替える。
 * 章ごとに、しばらくとどまってから（0・1・2…）、画面 1 つ分のスクロールで次の章へ渡る。
 */
export const course = { at: 0, sails: false };

/** 横に渡れる広さがあるか。狭い画面と、動きを減らす設定の人には、ふつうの縦のページを見せる */
export const canSail = () => innerWidth >= 1100 && innerHeight >= 640 && !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** スクロールの場所から、いるはずの所を求める。次の章の頭が画面に入ってきたら、渡り始める */
export function bearing() {
  for (const [i, id] of SEAMS.entries()) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top === undefined) return null;
    if (top > 0) {
      const t = Math.max(0, 1 - top / innerHeight);
      return i + t * t * (3 - 2 * t);
    }
  }
  return SEAMS.length;
}

/** 景色が見る場所。縦のページでは、章の真ん中を見ているときに、その章の景色になる（最後の章だけは、着いたときに） */
export function sighted() {
  if (course.sails) return course.at;
  const at = whereAmI();
  return at === null ? null : Math.min(SEAMS.length, Math.max(0, at - 0.5 * (1 - at / SEAMS.length)));
}

/** スクロールに、どれくらいの速さで追いつくか（ミリ秒） */
const CATCH_UP = 130;

/** 章ごとの 1 枚（.sk-sheet）を、いまの場所に合わせて横へ動かす。片づける関数を返す */
export function sail(root: HTMLElement, onMove: (at: number) => void) {
  const page = document.documentElement;
  const sheets = [...root.querySelectorAll<HTMLElement>('.sk-sheet')];
  const born = performance.now();
  let raf = 0;
  let last = 0;
  const states: string[] = [];

  function put() {
    sheets.forEach((sheet, i) => {
      const off = i - course.at;
      const away = Math.abs(off) >= 1;
      const state = !course.sails ? 'flow' : away ? 'away' : String(off);
      if (states[i] === state) return;
      states[i] = state;
      // 離れた章は、透かして、押せなくするだけにする（visibility で隠すと、Tab でも読み上げでも、たどり着けなくなる）
      sheet.style.opacity = course.sails && away ? '0' : '';
      sheet.style.setProperty('--hit', course.sails && away ? 'none' : 'auto');
      sheet.style.transform = course.sails && !away && off ? `translate3d(${(off * 100).toFixed(3)}vw, 0, 0)` : '';
      sheet.style.setProperty('--slip', course.sails && !away ? off.toFixed(4) : '0');
      sheet.toggleAttribute('data-moored', !course.sails || Math.abs(off) < 0.5);
    });
    onMove(course.at);
  }
  function step(now: number) {
    raf = 0;
    const goal = bearing();
    if (goal === null) return;
    const delta = last ? Math.min(64, now - last) : 16;
    last = now;
    // 開いた直後に章の途中へ飛んできたとき（直接リンク・専用ページからの戻り）は、流さずに、すぐそこを見せる
    course.at = performance.now() - born < 500 ? goal : course.at + (goal - course.at) * (1 - Math.exp(-delta / CATCH_UP));
    if (Math.abs(goal - course.at) < 0.0004) course.at = goal;
    put();
    if (course.at !== goal) raf = requestAnimationFrame(step);
    else last = 0;
  }
  const wake = () => { raf ||= requestAnimationFrame(step); };
  function measure() {
    course.sails = canSail();
    page.toggleAttribute('data-sails', course.sails);
    // 章の長さが変わったあとの場所へ、すぐに合わせる
    course.at = bearing() ?? 0;
    put();
  }
  /** キーボードで先の章の部品へ移ったら、その章まで渡る */
  function follow(event: FocusEvent) {
    const i = sheets.findIndex(sheet => sheet.contains(event.target as Node));
    if (!course.sails || i < 0 || Math.abs(i - course.at) < 0.5) return;
    scrollTo({ top: i ? document.getElementById(SEAMS[i - 1])!.getBoundingClientRect().top + scrollY : 0 });
  }

  measure();
  const settle = requestAnimationFrame(measure);
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', measure);
  root.addEventListener('focusin', follow);
  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(settle);
    removeEventListener('scroll', wake);
    removeEventListener('resize', measure);
    root.removeEventListener('focusin', follow);
    course.sails = false;
    page.removeAttribute('data-sails');
  };
}
