import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll, useSpring, useMotionValueEvent } from 'motion/react';
import { animateScrollTo, animateSpringScrollTo, cancelActiveSmoothScroll } from '../lib/smooth-scroll';
import { soundFX } from '../lib/sound';
import { SECTIONS, type ScrollTarget } from '../lib/navigation';

/** 章の頭を、画面の上の端からどれだけ下げて止めるか。表版は、章の上の余白を通り越して中身を画面に収めるので、余白とヘッダーの高さから決めた値（styles/omote-fit.css の scroll-margin-top。ふつうは負になる）を読む。ゲームの世界のページ（.world）も、枠の形が違うので同じように読む */
const headerOffset = (section: HTMLElement) => (section.closest('.omote, .world') ? parseFloat(getComputedStyle(section).scrollMarginTop) : 56);
const bottomFirst = [...SECTIONS].reverse();

function sectionTop(id: ScrollTarget | 'ending') {
  if (id === 'top') return 0;
  const el = document.getElementById(id);
  return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset(el)) : null;
}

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
  const pendingScrollIdRef = useRef<ScrollTarget | null>(null);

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
      for (const secId of bottomFirst) {
        const el = document.getElementById(secId);
        if (el && probeY >= el.offsetTop) {
          setActiveNavSection((prev) => (prev === secId ? prev : secId));
          break;
        }
      }
    }
  });

  // AnimatePresence の退場完了後、トップが DOM に戻った時点で一度だけ復元する。
  const mainRef = useCallback((node: HTMLElement | null) => {
    const target = pendingScrollIdRef.current;
    if (!node || !target) return;
    pendingScrollIdRef.current = null;
    const top = sectionTop(target);
    if (top === null) return;
    cancelActiveSmoothScroll();
    window.scrollTo(0, top);

    // content-visibility: auto の仮の高さが実測値に変わった直後に位置を補正する。
    if (target === 'top') return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const actual = sectionTop(target);
        if (actual !== null) window.scrollTo(0, actual);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function goTo(id: ScrollTarget) {
    if (!isMain) {
      pendingScrollIdRef.current = id;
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
    backToMainAt(id: ScrollTarget) {
      soundFX.playPageTurn();
      goTo(id);
    },
    handleLogoClick: () => goTo('top'),
    /** 動きを付けずに、章の頭に立たせる。まだその章がなければ、ページができたときに立たせる */
    landAt(id: ScrollTarget) {
      const top = sectionTop(id);
      if (top === null) pendingScrollIdRef.current = id;
      else window.scrollTo(0, top);
    },
    returnToTop() {
      setActiveNavSection('');
      animateSpringScrollTo(0);
    },
  };
}

export type SectionScroll = ReturnType<typeof useSectionScroll>;
