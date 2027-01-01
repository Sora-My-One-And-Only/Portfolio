import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { frame, cancelFrame, useSpring, useMotionValue, useMotionValueEvent } from 'motion/react';
import { createSection, useActiveSection } from './useActiveSection';
import { animateScrollTo, animateSpringScrollTo, cancelActiveSmoothScroll } from '../lib/smooth-scroll';
import { soundFX } from '../lib/sound';
import { SECTIONS, type ScrollTarget } from '../lib/navigation';
import { headerOffset, sectionStrip, sectionTop } from '../lib/section-top';
import type { WorldId } from '../lib/worlds';

const bottomFirst = ['ending', ...[...SECTIONS].reverse()] as const;
type Anchor = { id: typeof bottomFirst[number]; world: WorldId | null; top: number; margin: number; progress: number };

export function useSectionScroll(isMain: boolean, showMain: () => void, world: WorldId | null = null) {
  // 表紙 → 2 画面目の動きは、ばねで補間したスクロール量で動かす
  // 縦の位置だけを読む。使わない横幅・全長・割合を毎回測らない。
  const scrollY = useMotionValue(0);
  useEffect(() => {
    const read = () => scrollY.set(window.scrollY);
    const schedule = () => { frame.read(read); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => { window.removeEventListener('scroll', schedule); cancelFrame(read); };
  }, [scrollY]);
  const restingY = useMotionValue(0);
  const smoothScrollY = useSpring(world ? restingY : scrollY, {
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
  const [section] = useState(createSection);
  const activeNavSection = useActiveSection({ section }, !world);
  const prevEnteredMenuRef = useRef(false);
  const prevPastSecondScreenRef = useRef(false);
  /** トップページが戻ったら送る所：章と、その頭からの距離 */
  const pendingRef = useRef<{ id: ScrollTarget; past: number; left?: number } | null>(null);
  const anchor = useRef<Anchor | null>(null);
  const viewport = useRef({ width: typeof window === 'undefined' ? 0 : window.innerWidth, height: vh });
  const adjusting = useRef(false);

  const update = useEffectEvent((latestY: number) => {
    if (adjusting.current || viewport.current.width !== window.innerWidth) return;
    const height = Math.max(1, window.innerHeight);
    // 使わないヘッダーやボタンのために、世界の章を丸ごと描き直さない。
    const enteredMenu = (!world || world === 'arcane') && latestY > height * 0.48;
    if (enteredMenu !== prevEnteredMenuRef.current) {
      prevEnteredMenuRef.current = enteredMenu;
      setShowTopChrome(enteredMenu);
    }
    const pastSecondScreen = !world && latestY > height * 0.9;
    if (pastSecondScreen !== prevPastSecondScreenRef.current) {
      prevPastSecondScreenRef.current = pastSecondScreen;
      setShowBackToTop(pastSecondScreen);
    }

    // ヘッダーで強調する章を、スクロールに合わせて更新する
    if (isMain) {
      const probeY = latestY + height * 0.32;
      for (const secId of bottomFirst) {
        const el = document.getElementById(secId);
        // 設定資料集では、お礼が連絡先の見開きの中にある。別の章として測らず、連絡先に含める
        if (!el || (secId === 'ending' && el.closest('#contact'))) continue;
        // 大きな画面で章をまるごと拡大する世界（CSS の zoom）では、offsetTop が拡大する前の値になるので、掛け直す
        const zoom = el.currentCSSZoom ?? 1, top = el.offsetTop * zoom;
        if (top > probeY) continue;
        section.set(secId === 'ending' ? 'contact' : secId);
        // 回転直後はすでに新しい版面なので、変わる前の章と進み具合を持っておく。
        // scroll-margin は章が変わったときにだけ読む。
        const old = anchor.current;
        const margin = old?.id === secId && old.world === world && old.top === top
          ? old.margin : headerOffset(el);
        const range = Math.max(1, el.offsetHeight * zoom - height + margin);
        anchor.current = { world, id: secId, top, margin, progress: Math.min(1, Math.max(0, (latestY - top + margin) / range)) };
        return;
      }
      // どの章よりも上なら、表紙。前の章を強調したままにしない（専用ページから戻る途中で、章がまだないときは、変えない）
      if (document.getElementById(SECTIONS[0])) {
        section.set('');
        anchor.current = null;
      }
    }
  });
  useMotionValueEvent(scrollY, 'change', update);

  useEffect(() => {
    let frame = 0;
    const sync = () => {
      adjusting.current = false;
      anchor.current = null;
      update(window.scrollY);
    };
    const onResize = () => {
      const { width, height } = viewport.current;
      viewport.current = { width: innerWidth, height: innerHeight };
      setVh(Math.max(1, innerHeight));
      // スマホのアドレスバーの出入りでは、指で送っているページを引き戻さない。
      const changed = width !== innerWidth || (width >= 1024 && Math.abs(height - innerHeight) > 140);
      const saved = anchor.current;
      cancelAnimationFrame(frame);
      if (!isMain || !saved || saved.world !== world || (!changed && !adjusting.current)) {
        frame = requestAnimationFrame(sync);
        return;
      }
      adjusting.current = true;
      cancelActiveSmoothScroll();
      const restore = () => {
        const el = document.getElementById(saved.id), start = sectionTop(saved.id);
        if (!el || start === null) return;
        const end = el.getBoundingClientRect().bottom + window.scrollY - innerHeight;
        window.scrollTo({ top: start + Math.max(0, end - start) * saved.progress, behavior: 'instant' });
      };
      // メディアクエリが切り替わり、長い章の高さが決まったあとにもう一度合わせる。
      frame = requestAnimationFrame(() => {
        restore();
        frame = requestAnimationFrame(() => { restore(); sync(); });
      });
    };
    frame = requestAnimationFrame(sync);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      adjusting.current = false;
      cancelAnimationFrame(frame);
    };
  }, [isMain, world]);

  // AnimatePresence の退場完了後、トップが DOM に戻った時点で一度だけ復元する。
  const mainRef = useCallback((node: HTMLElement | null) => {
    const target = pendingRef.current;
    if (!node || !target) return;
    pendingRef.current = null;
    const top = sectionTop(target.id);
    if (top === null) return;
    cancelActiveSmoothScroll();
    window.scrollTo(0, top + target.past);
    if (target.left) sectionStrip(target.id)?.scrollTo({ left: target.left, behavior: 'instant' });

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

  function goTo(id: ScrollTarget, past = 0, left?: number) {
    if (!isMain) {
      pendingRef.current = { id, past, left };
      showMain();
      return;
    }
    const top = sectionTop(id);
    if (top !== null) animateScrollTo(top, undefined, () => sectionTop(id));
  }

  return {
    mainRef, smoothScrollY, vh, showBackToTop, section, activeNavSection,
    isHeaderVisible: !isMain || showTopChrome,
    scrollToSection(id: ScrollTarget) {
      soundFX.playSelect();
      section.set(id);
      goTo(id);
    },
    /** 専用ページからトップページへ戻る。past は、開いたときに見ていた所の、章の頭からの距離 */
    backToMainAt(id: ScrollTarget, past = 0, left?: number) {
      soundFX.playPageTurn('back');
      goTo(id, past, left);
    },
    handleLogoClick: () => goTo('top'),
    returnToTop() {
      section.set('');
      animateSpringScrollTo(0);
    },
  };
}

export type SectionScroll = ReturnType<typeof useSectionScroll>;
