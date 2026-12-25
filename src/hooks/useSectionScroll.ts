import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import { animateScrollTo, animateSpringScrollTo, cancelActiveSmoothScroll } from '../lib/smooth-scroll';
import { soundFX } from '../lib/sound';
import { SECTIONS, type ScrollTarget } from '../lib/navigation';
import { sectionTop } from '../lib/section-top';

const bottomFirst = [...SECTIONS].reverse();

export function useSectionScroll(isMain: boolean, showMain: () => void) {
  // 表紙 → 2 画面目の動きは、ばねで補間したスクロール量で動かす
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, {
    stiffness: 72,
    damping: 20,
    mass: 0.55,
    restDelta: 0.1,
  });

  const [vh, setVh] = useState<number>(() =>
    typeof window !== 'undefined' ? Math.max(1, window.innerHeight) : 900
  );
  const [showTopChrome, setShowTopChrome] = useState<boolean>(false);
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);
  const [activeNavSection, setActiveNavSection] = useState<ScrollTarget | ''>('');
  const prevEnteredMenuRef = useRef<boolean>(false);
  const prevPastSecondScreenRef = useRef<boolean>(false);
  /** トップページが戻ったら送る所：章と、その頭からの距離 */
  const pendingRef = useRef<{ id: ScrollTarget; past: number } | null>(null);

  useEffect(() => {
    const onResize = () => setVh(Math.max(1, window.innerHeight));
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useMotionValueEvent(scrollY, 'change', (latestY) => {
    const enteredMenu = latestY > vh * 0.48;
    if (enteredMenu !== prevEnteredMenuRef.current) {
      prevEnteredMenuRef.current = enteredMenu;
      setShowTopChrome(enteredMenu);
    }

    // 表紙を過ぎたら「トップへ戻る」ボタンを出す
    const pastSecondScreen = latestY > vh * 0.9;
    if (pastSecondScreen !== prevPastSecondScreenRef.current) {
      prevPastSecondScreenRef.current = pastSecondScreen;
      setShowBackToTop(pastSecondScreen);
    }

    // ヘッダーで強調する章を、スクロールに合わせて更新する
    if (isMain) {
      const probeY = latestY + vh * 0.32;
      const here = bottomFirst.find(secId => {
        const el = document.getElementById(secId);
        // 大きな画面で章をまるごと拡大する世界（CSS の zoom）では、offsetTop が拡大する前の値になるので、掛け直す
        return el && probeY >= el.offsetTop * (el.currentCSSZoom ?? 1);
      });
      // どの章よりも上なら、表紙。前の章を強調したままにしない（専用ページから戻る途中で、章がまだないときは、変えない）
      if (here || document.getElementById(SECTIONS[0])) setActiveNavSection(here ?? '');
    }
  });

  // AnimatePresence の退場完了後、トップが DOM に戻った時点で一度だけ復元する。
  const mainRef = useCallback((node: HTMLElement | null) => {
    const target = pendingRef.current;
    if (!node || !target) return;
    pendingRef.current = null;
    const top = sectionTop(target.id);
    if (top === null) return;
    cancelActiveSmoothScroll();
    window.scrollTo(0, top + target.past);

    // content-visibility: auto の仮の高さが実測値に変わった直後に位置を補正する。
    if (target.id === 'top') return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const actual = sectionTop(target.id);
        if (actual !== null) window.scrollTo(0, actual + target.past);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function goTo(id: ScrollTarget, past = 0) {
    if (!isMain) {
      pendingRef.current = { id, past };
      showMain();
      return;
    }
    const top = sectionTop(id);
    if (top !== null) animateScrollTo(top);
  }

  return {
    mainRef, smoothScrollY, vh, showBackToTop, activeNavSection,
    isHeaderVisible: !isMain || showTopChrome,
    scrollToSection(id: ScrollTarget) {
      soundFX.playSelect();
      setActiveNavSection(id);
      goTo(id);
    },
    /** 専用ページからトップページへ戻る。past は、開いたときに見ていた所の、章の頭からの距離 */
    backToMainAt(id: ScrollTarget, past = 0) {
      soundFX.playPageTurn('back');
      goTo(id, past);
    },
    handleLogoClick: () => goTo('top'),
    returnToTop() {
      setActiveNavSection('');
      animateSpringScrollTo(0);
    },
  };
}

export type SectionScroll = ReturnType<typeof useSectionScroll>;
